import Fastify, { type FastifyReply } from 'fastify';
import fastifyStatic from '@fastify/static';
import rateLimit from '@fastify/rate-limit';
import pg from 'pg';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { avatarUrl, cookie, discordUser, newState, parseCookies, signSession, verifySession, type Session } from './auth.ts';
import { finishRaid, migrate, newSave, RAID_MAX_SHARE, raidLayout, startRaid, type Save } from '../src/economy.ts';
import { isValidSave, keepServerFields } from './saveSchema.ts';
import { applyAction, parseAction } from './actions.ts';
import { withLock } from './lock.ts';
import { isOnline, touch } from './presence.ts';

interface User { id: string; name: string; avatar: string }
interface Store {
  get(id: string): Promise<unknown | null>;
  put(id: string, data: unknown): Promise<void>;
  getUser(id: string): Promise<User | null>;
  upsertUser(u: User): Promise<void>;
  listPlayers(): Promise<User[]>; // Discord accounts that have a save
  getSessionVersion(id: string): Promise<number | null>; // null = no such user
  revokeSessions(id: string): Promise<void>; // logout: every token made so far stops working
}

async function postgresStore(url: string): Promise<Store> {
  const pool = new pg.Pool({ connectionString: url });
  pool.on('error', err => console.error('postgres idle client error', err)); // a dropped connection must not crash the server
  await pool.query(`CREATE TABLE IF NOT EXISTS saves (
    id TEXT PRIMARY KEY, data JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
  await pool.query(`CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, avatar TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(), last_login TIMESTAMPTZ NOT NULL DEFAULT now())`);
  await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS session_version INTEGER NOT NULL DEFAULT 0');
  return {
    async get(id) {
      const r = await pool.query('SELECT data FROM saves WHERE id = $1', [id]);
      return r.rows[0]?.data ?? null;
    },
    async put(id, data) {
      await pool.query(
        `INSERT INTO saves (id, data) VALUES ($1, $2)
         ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`,
        [id, JSON.stringify(data)],
      );
    },
    async getUser(id) {
      const r = await pool.query('SELECT id, name, avatar FROM users WHERE id = $1', [id]);
      return r.rows[0] ?? null;
    },
    async upsertUser(u) {
      await pool.query(
        `INSERT INTO users (id, name, avatar) VALUES ($1, $2, $3)
         ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, avatar = EXCLUDED.avatar, last_login = now()`,
        [u.id, u.name, u.avatar],
      );
    },
    async listPlayers() {
      return (await pool.query(`SELECT u.id, u.name, u.avatar FROM users u
        WHERE EXISTS (SELECT 1 FROM saves s WHERE s.id = 'd-' || u.id) ORDER BY u.name`)).rows;
    },
    async getSessionVersion(id) {
      const r = await pool.query('SELECT session_version FROM users WHERE id = $1', [id]);
      return r.rows[0]?.session_version ?? null;
    },
    async revokeSessions(id) {
      await pool.query('UPDATE users SET session_version = session_version + 1 WHERE id = $1', [id]);
    },
  };
}

// Local fallback when DATABASE_URL is absent: one JSON file per player in .data/
async function fileStore(dir: string): Promise<Store> {
  await mkdir(dir, { recursive: true });
  const userRecord = (id: string) => files.get(`user-${id}`) as Promise<(User & { sessionVersion?: number }) | null>;
  const files: Store = {
    async get(id) {
      try { return JSON.parse(await readFile(join(dir, `${id}.json`), 'utf8')); }
      catch { return null; }
    },
    async put(id, data) { await writeFile(join(dir, `${id}.json`), JSON.stringify(data)); },
    // the stored user also carries sessionVersion: only the fields of User leave this store
    async getUser(id) { const u = await userRecord(id); return u && { id: u.id, name: u.name, avatar: u.avatar }; },
    async upsertUser(u) { await files.put(`user-${u.id}`, { ...u, sessionVersion: (await userRecord(u.id))?.sessionVersion ?? 0 }); },
    async listPlayers() {
      const out: User[] = [];
      for (const f of await readdir(dir)) {
        const m = /^user-(.+)\.json$/.exec(f);
        if (m && await files.get(`d-${m[1]}`)) out.push((await files.getUser(m[1]))!);
      }
      return out;
    },
    async getSessionVersion(id) { const u = await userRecord(id); return u ? (u.sessionVersion ?? 0) : null; }, // users saved before the field had none
    async revokeSessions(id) {
      const u = await userRecord(id);
      if (u) await files.put(`user-${id}`, { ...u, sessionVersion: (u.sessionVersion ?? 0) + 1 });
    },
  };
  return files;
}

const url = process.env.DATABASE_URL;
const store = url ? await postgresStore(url) : await fileStore(join(process.cwd(), '.data'));
if (!url) console.warn('DATABASE_URL absent : sauvegardes dans .data/ (perdues à chaque redéploiement sur Railway)');

// trust only the direct peer (Railway's proxy): the client IP is then the last X-Forwarded-For entry, which a client cannot fake
const app = Fastify({ logger: true, bodyLimit: 256 * 1024, trustProxy: (_addr, hop) => hop === 0 });
const ACTION_LIMIT = { max: 120, timeWindow: '1 minute' }; // a player's clicks
const BATTLE_LIMIT = { max: 30, timeWindow: '1 minute' }; // opening and ending raids

const ID = /^[A-Za-z0-9-]{8,64}$/; // ids are client-generated UUIDs; this also blocks path traversal in fileStore
// Attacks in progress, by victim id. shortcut: in memory, so a restart ends them early and several server instances would not share them; the raid report or the timeout ends them too.
const attacks = new Map<string, { by: string; byUid: string; from: number; until: number }>();
const ATTACK_DELAY_MS = 15_000; // after the base is opened, the attack starts this long later, troops or not
const ATTACK_MS = 120_000; // a battle lasts 90 s; the margin covers a slow connection
const underAttack = (uid: string) => { const a = attacks.get(uid); const now = Date.now(); return !!a && a.from <= now && now < a.until; };

app.get('/api/health', async () => ({ ok: true, storage: url ? 'postgres' : 'file', discord: !!discord }));

// ---- Discord login (enabled when the three DISCORD_* variables are set)
const env = process.env;
const discord = env.DISCORD_CLIENT_ID && env.DISCORD_CLIENT_SECRET && env.DISCORD_REDIRECT_URI
  ? { id: env.DISCORD_CLIENT_ID, secret: env.DISCORD_CLIENT_SECRET, redirect: env.DISCORD_REDIRECT_URI } : null;
const sessionSecret = env.SESSION_SECRET ?? '';
if (discord && sessionSecret.length < 32) throw new Error('SESSION_SECRET (32 caractères minimum) est requis quand la connexion Discord est activée');
const secure = discord?.redirect.startsWith('https://') ?? false;
// Guest saves (no Discord login) are open to anyone who knows their id, so they are off unless ALLOW_GUEST=1 (local play only).
const guestAllowed = !discord && env.ALLOW_GUEST === '1';
if (!discord && !guestAllowed) console.warn('Connexion Discord désactivée et ALLOW_GUEST absent : le jeu sans compte est refusé');
const SESSION_DAYS = 30;
const readSession = (req: { headers: { cookie?: string } }): Session | null =>
  discord ? verifySession(parseCookies(req.headers.cookie).croco_session, sessionSecret) : null;
// the signed token is valid only while its version is the user's current one (logout raises it), and not while the village is attacked
const sessionOf = async (req: { headers: { cookie?: string } }): Promise<Session | null> => {
  const s = readSession(req);
  if (!s || (await store.getSessionVersion(s.uid)) !== s.v || underAttack(s.uid)) return null;
  touch(s.uid);
  return s;
};
const saveKey = (uid: string) => `d-${uid}`; // a Discord account's save id
// Limit per logged-in player, or per IP without a login. shortcut: counters in memory, per instance (like the lock); share them in the database if several instances run.
await app.register(rateLimit, { global: true, max: 600, timeWindow: '1 minute', keyGenerator: req => readSession(req)?.uid ?? req.ip });

app.get('/auth/discord', async (_req, reply) => {
  if (!discord) return reply.code(404).send({ error: 'discord login disabled' });
  const state = newState(); // anti-CSRF: must come back unchanged in the callback
  reply.header('set-cookie', cookie('croco_oauth_state', state, 600, secure));
  const q = new URLSearchParams({ client_id: discord.id, redirect_uri: discord.redirect, response_type: 'code', scope: 'identify', state });
  return reply.redirect(`https://discord.com/oauth2/authorize?${q}`);
});

app.get<{ Querystring: { code?: string; state?: string } }>('/auth/discord/callback', async (req, reply) => {
  if (!discord) return reply.code(404).send({ error: 'discord login disabled' });
  const { code, state } = req.query;
  // no state cookie = the player started the login on another address than DISCORD_REDIRECT_URI, or cookies are blocked
  if (!code || !state || state !== parseCookies(req.headers.cookie).croco_oauth_state) return reply.redirect('/?login=state');
  try {
    const u = await discordUser(code, discord);
    if (underAttack(u.id)) return reply.redirect('/?login=attacked'); // no session until the attack is over
    await store.upsertUser({ id: u.id, name: u.global_name || u.username, avatar: avatarUrl(u) });
    const token = signSession({ uid: u.id, exp: Date.now() + SESSION_DAYS * 86_400_000, v: (await store.getSessionVersion(u.id)) ?? 0 }, sessionSecret);
    reply.header('set-cookie', [cookie('croco_session', token, SESSION_DAYS * 86_400, secure), cookie('croco_oauth_state', '', 0, secure)]);
    return reply.redirect('/?login=ok');
  } catch (e) {
    req.log.error(e, 'discord login failed');
    return reply.redirect('/?login=discord');
  }
});

// Logout ends the login everywhere: every session of this account stops working, not only this browser's.
app.post('/auth/logout', async (req, reply) => {
  const s = await sessionOf(req);
  if (s) await store.revokeSessions(s.uid);
  reply.header('set-cookie', cookie('croco_session', '', 0, secure));
  return { ok: true };
});

app.get('/api/me', async (req, reply) => {
  reply.header('cache-control', 'no-store');
  if (!discord) return { authEnabled: false };
  const held = readSession(req);
  const s = await sessionOf(req);
  return { authEnabled: true, loginHost: new URL(discord.redirect).host, user: s ? await store.getUser(s.uid) : null, attacked: !s && !!held && underAttack(held.uid) };
});

// Save of the logged-in Discord account
app.get('/api/save', async (req, reply) => {
  const s = await sessionOf(req);
  if (!s) return reply.code(401).send({ error: 'not logged in' });
  const data = await store.get(saveKey(s.uid));
  return data ? data : reply.code(404).send({ error: 'not found' });
});

/** Runs a village action on the stored save and returns the new save. Refused actions change nothing. */
// Callers hold withLock on the save key, so the read and the write below cannot interleave with another request.
async function runAction(key: string, body: unknown, reply: FastifyReply) {
  const a = parseAction(body);
  if (!a) return reply.code(400).send({ error: 'bad action' });
  const stored = await store.get(key) as Save | null;
  if (!stored) return reply.code(404).send({ error: 'not found' });
  const save = migrate(stored);
  const { ok, got } = applyAction(save, a, Date.now());
  if (!ok) return reply.code(409).send({ error: 'refused' });
  await store.put(key, save);
  return { save, got };
}

// A new village for this account or browser (the first login or a first visit). Refused when a save already exists.
async function createSave(key: string, reply: FastifyReply) {
  if (await store.get(key)) return reply.code(409).send({ error: 'save exists' });
  await store.put(key, newSave(Date.now()));
  return { ok: true };
}

app.post('/api/save/new', async (req, reply) => {
  const s = await sessionOf(req);
  if (!s) return reply.code(401).send({ error: 'not logged in' });
  return withLock([saveKey(s.uid)], () => createSave(saveKey(s.uid), reply));
});

app.post('/api/save/action', { config: { rateLimit: ACTION_LIMIT } }, async (req, reply) => {
  const s = await sessionOf(req);
  if (!s) return reply.code(401).send({ error: 'not logged in' });
  return withLock([saveKey(s.uid)], () => runAction(saveKey(s.uid), req.body, reply));
});

// Other players, for PvP. Only the names and the building layout are public: no troops or stars.
// The base endpoint also gives the gold and chicken, which an attacker can steal.
app.get('/api/players', async (req, reply) => {
  const s = await sessionOf(req);
  if (!s) return reply.code(401).send({ error: 'not logged in' });
  reply.header('cache-control', 'no-store');
  return (await store.listPlayers()).filter(p => p.id !== s.uid).map(p => ({ ...p, online: isOnline(p.id) })); // a connected player cannot be attacked
});

app.get<{ Params: { uid: string } }>('/api/players/:uid/base', async (req, reply) => {
  const s = await sessionOf(req);
  if (!s) return reply.code(401).send({ error: 'not logged in' });
  const { uid } = req.params;
  if (!ID.test(uid) || uid === s.uid) return reply.code(400).send({ error: 'bad id' });
  const user = await store.getUser(uid);
  const save = await store.get(saveKey(uid)) as { gold?: number; chicken?: number; emerald?: number; raidShieldUntil?: number; buildings?: { id: number; type: string; x: number; y: number; level: number; readyAt: number; collectedAt: number }[] } | null;
  if (!user || !Array.isArray(save?.buildings)) return reply.code(404).send({ error: 'not found' });
  reply.header('cache-control', 'no-store');
  const seen = (n?: number) => Math.floor((n ?? 0) * RAID_MAX_SHARE); // the attacker sees only the share that can be stolen
  return { name: user.name, online: isOnline(uid), raidShieldUntil: save.raidShieldUntil ?? 0, gold: seen(save.gold), chicken: seen(save.chicken), emerald: seen(save.emerald), layout: raidLayout(migrate(save as Save), Date.now()) };
});

// The attacker opens another player's base: the server keeps its layout, loot and battle seed, and plays the battle from them at the end.
app.post<{ Params: { uid: string } }>('/api/players/:uid/prepare', { config: { rateLimit: BATTLE_LIMIT } }, async (req, reply) => {
  const s = await sessionOf(req);
  if (!s) return reply.code(401).send({ error: 'not logged in' });
  const { uid } = req.params;
  if (!ID.test(uid) || uid === s.uid) return reply.code(400).send({ error: 'bad id' });
  return withLock([saveKey(s.uid)], async () => {
    const victim = await store.get(saveKey(uid)) as Save | null;
    const mine = await store.get(saveKey(s.uid)) as Save | null;
    if (!victim || !mine) return reply.code(404).send({ error: 'not found' });
    const m = migrate(mine);
    const now = Date.now();
    if (isOnline(uid, now)) return reply.code(409).send({ error: 'connected' });
    const live = attacks.get(uid);
    if (live && live.until > now && live.byUid !== s.uid) return reply.code(409).send({ error: 'already attacked' });
    const fight = startRaid(m, uid, migrate(victim), now);
    if (!fight) return reply.code(409).send({ error: 'no troop, or protected' });
    await store.put(saveKey(s.uid), m);
    // the attack starts after ATTACK_DELAY_MS, troops or not, and locks the victim until the battle is reported (or the window ends)
    if (!live || live.until <= now) { const from = now + ATTACK_DELAY_MS; attacks.set(uid, { by: (await store.getUser(s.uid))?.name ?? 'Un joueur', byUid: s.uid, from, until: from + ATTACK_MS }); }
    return { layout: fight.layout, loot: fight.loot, seed: fight.seed };
  });
});

// An attack's battle is over: the server plays it from the fight kept at the start (see /prepare) and the drops the attacker sent. Nothing from the client decides the loot.
app.post<{ Params: { uid: string }; Body: { deploys?: unknown; steps?: unknown } }>('/api/players/:uid/raid', { config: { rateLimit: BATTLE_LIMIT } }, async (req, reply) => {
  const s = await sessionOf(req);
  if (!s) return reply.code(401).send({ error: 'not logged in' });
  const { uid } = req.params;
  if (!ID.test(uid) || uid === s.uid) return reply.code(400).send({ error: 'bad id' });
  // only the player who started the attack (see /attack) may report its battle, once, within the attack window
  const a = attacks.get(uid);
  if (!a || a.byUid !== s.uid || a.until < Date.now()) return reply.code(403).send({ error: 'no attack in progress' });
  const b = parseAction({ action: 'battleEnd', deploys: req.body?.deploys, steps: req.body?.steps });
  if (!b || b.action !== 'battleEnd') return reply.code(400).send({ error: 'bad body' });
  attacks.delete(uid); // one report per attack
  // locks both saves: the raid writes the attacker's and the victim's village
  return withLock([saveKey(s.uid), saveKey(uid)], async () => {
    const victim = await store.get(saveKey(uid)) as Save | null;
    const mine = await store.get(saveKey(s.uid)) as Save | null;
    if (!victim || !mine) return reply.code(404).send({ error: 'not found' });
    const m = migrate(mine), v = migrate(victim);
    const raided = m.raid?.uid === uid && finishRaid(m, v, b.deploys, b.steps, a.by, Date.now());
    await store.put(saveKey(s.uid), m);
    if (raided) await store.put(saveKey(uid), v); // the victim's village changes only when the battle took something
    return { ok: raided };
  });
});

// The logged-in player's village: under attack (by, until) or not (until 0).
app.get('/api/attack', async (req, reply) => {
  const s = await sessionOf(req);
  if (!s) return reply.code(401).send({ error: 'not logged in' });
  reply.header('cache-control', 'no-store');
  const a = attacks.get(s.uid);
  return a && a.until > Date.now() ? a : { until: 0 };
});

/** First login: copies this browser's guest save to the account, if the account has none yet. */
app.post<{ Body: { guestId?: string } }>('/api/save/claim', async (req, reply) => {
  const s = await sessionOf(req);
  if (!s) return reply.code(401).send({ error: 'not logged in' });
  const guestId = req.body?.guestId ?? '';
  if (!ID.test(guestId) || guestId.startsWith('d-')) return reply.code(400).send({ error: 'bad id' });
  return withLock([saveKey(s.uid), guestId], async () => {
    if (await store.get(saveKey(s.uid))) return reply.code(409).send({ error: 'account already has a save' });
    const guest = await store.get(guestId);
    if (!guest) return reply.code(404).send({ error: 'no guest save' });
    if (!isValidSave(guest)) return reply.code(400).send({ error: 'bad guest save' });
    await store.put(saveKey(s.uid), keepServerFields(guest, null));
    return { ok: true };
  });
});

// Anonymous saves by browser id: only when Discord login is off (local play)
app.post<{ Params: { id: string } }>('/api/save/:id/new', async (req, reply) => {
  if (!guestAllowed) return reply.code(403).send({ error: discord ? 'login required' : 'guest mode off' });
  if (!ID.test(req.params.id) || req.params.id.startsWith('d-')) return reply.code(400).send({ error: 'bad id' });
  return withLock([req.params.id], () => createSave(req.params.id, reply));
});

app.get<{ Params: { id: string } }>('/api/save/:id', async (req, reply) => {
  if (!guestAllowed) return reply.code(403).send({ error: discord ? 'login required' : 'guest mode off' });
  if (!ID.test(req.params.id)) return reply.code(400).send({ error: 'bad id' });
  const data = await store.get(req.params.id);
  return data ? data : reply.code(404).send({ error: 'not found' });
});

app.post<{ Params: { id: string } }>('/api/save/:id/action', { config: { rateLimit: ACTION_LIMIT } }, async (req, reply) => {
  if (!guestAllowed) return reply.code(403).send({ error: discord ? 'login required' : 'guest mode off' });
  if (!ID.test(req.params.id) || req.params.id.startsWith('d-')) return reply.code(400).send({ error: 'bad id' });
  return withLock([req.params.id], () => runAction(req.params.id, req.body, reply));
});

const dist = join(process.cwd(), 'dist');
if (existsSync(dist)) await app.register(fastifyStatic, { root: dist });

await app.listen({ port: Number(process.env.PORT ?? 3000), host: '0.0.0.0' });
