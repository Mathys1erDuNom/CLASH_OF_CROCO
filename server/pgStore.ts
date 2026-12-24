// Postgres storage. A village is split over one table per kind of data (resources, buildings, troops...),
// so each can be read or changed on its own. Timers, queues and battle state stay in save_state as one JSON value:
// they are always read and written together with the village.
// saves.data is the old single-JSON column: a save that is still only there is moved to the tables the first time it is read.
import pg from 'pg';
import { migrate, type Save } from '../src/economy.ts';

const STATE_KEYS = ['v', 'nextId', 'queue', 'unlocking', 'unlockingAir', 'unlockingNecro', 'research', 'stars', 'baseCooldown',
  'raidShieldUntil', 'goblinAttack', 'scouted', 'attack', 'searched', 'fielded', 'battleSeed', 'raid'] as const;
const CHILD_TABLES = ['buildings', 'troops', 'troop_levels', 'unlocked_troops', 'ruins', 'raids', 'attacks'];

export interface Parts {
  resources: { gold: number; chicken: number; emerald: number };
  buildings: Save['buildings'];
  troops: Record<string, number>;
  troopLevel: Record<string, number>;
  unlockedTroops: string[];
  ruins: Save['ruins'];
  raids: Save['raids'];
  history: Save['history'];
  state: Partial<Save>;
}

/** The village as the tables hold it. */
export function splitSave(s: Save): Parts {
  const state: Partial<Save> = {};
  for (const k of STATE_KEYS) if (s[k] !== undefined) (state as Record<string, unknown>)[k] = s[k];
  return { resources: { gold: s.gold, chicken: s.chicken, emerald: s.emerald }, buildings: s.buildings, troops: s.troops,
    troopLevel: s.troopLevel, unlockedTroops: s.unlockedTroops, ruins: s.ruins, raids: s.raids, history: s.history ?? [], state };
}

export function joinSave(p: Parts): Save {
  return { ...p.state, ...p.resources, buildings: p.buildings, troops: p.troops, troopLevel: p.troopLevel,
    unlockedTroops: p.unlockedTroops, ruins: p.ruins, raids: p.raids, history: p.history } as Save;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS saves (id TEXT PRIMARY KEY, data JSONB, updated_at TIMESTAMPTZ NOT NULL DEFAULT now());
ALTER TABLE saves ALTER COLUMN data DROP NOT NULL;
ALTER TABLE IF EXISTS save_resources RENAME TO save_ressources; -- fixes the misspelt name; no-op once renamed
CREATE TABLE IF NOT EXISTS save_ressources (save_id TEXT PRIMARY KEY REFERENCES saves(id) ON DELETE CASCADE,
  gold INTEGER NOT NULL, chicken INTEGER NOT NULL, emerald INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS buildings (save_id TEXT NOT NULL REFERENCES saves(id) ON DELETE CASCADE, id INTEGER NOT NULL,
  type TEXT NOT NULL, x INTEGER NOT NULL, y INTEGER NOT NULL, level INTEGER NOT NULL,
  ready_at BIGINT NOT NULL, collected_at BIGINT NOT NULL, PRIMARY KEY (save_id, id));
CREATE TABLE IF NOT EXISTS troops (save_id TEXT NOT NULL REFERENCES saves(id) ON DELETE CASCADE, kind TEXT NOT NULL,
  amount INTEGER NOT NULL, PRIMARY KEY (save_id, kind));
CREATE TABLE IF NOT EXISTS troop_levels (save_id TEXT NOT NULL REFERENCES saves(id) ON DELETE CASCADE, kind TEXT NOT NULL,
  level INTEGER NOT NULL, PRIMARY KEY (save_id, kind));
CREATE TABLE IF NOT EXISTS unlocked_troops (save_id TEXT NOT NULL REFERENCES saves(id) ON DELETE CASCADE, pos INTEGER NOT NULL,
  kind TEXT NOT NULL, PRIMARY KEY (save_id, pos));
CREATE TABLE IF NOT EXISTS ruins (save_id TEXT NOT NULL REFERENCES saves(id) ON DELETE CASCADE, pos INTEGER NOT NULL,
  type TEXT NOT NULL, x INTEGER NOT NULL, y INTEGER NOT NULL, level INTEGER NOT NULL, PRIMARY KEY (save_id, pos));
CREATE TABLE IF NOT EXISTS raids (save_id TEXT NOT NULL REFERENCES saves(id) ON DELETE CASCADE, pos INTEGER NOT NULL,
  by_name TEXT NOT NULL, buildings INTEGER NOT NULL, gold INTEGER NOT NULL, chicken INTEGER NOT NULL, emerald INTEGER NOT NULL,
  PRIMARY KEY (save_id, pos));
CREATE TABLE IF NOT EXISTS attacks (save_id TEXT NOT NULL REFERENCES saves(id) ON DELETE CASCADE, pos INTEGER NOT NULL,
  attacked_at BIGINT NOT NULL, attacker_uid TEXT NOT NULL, attacker_name TEXT NOT NULL, stars INTEGER NOT NULL, pct INTEGER NOT NULL,
  troops JSONB NOT NULL, gold INTEGER NOT NULL, chicken INTEGER NOT NULL, emerald INTEGER NOT NULL, PRIMARY KEY (save_id, pos));
CREATE TABLE IF NOT EXISTS save_state (save_id TEXT PRIMARY KEY REFERENCES saves(id) ON DELETE CASCADE, state JSONB NOT NULL);
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, avatar TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), last_login TIMESTAMPTZ NOT NULL DEFAULT now());
ALTER TABLE users ADD COLUMN IF NOT EXISTS session_version INTEGER NOT NULL DEFAULT 0;
`;

async function tx<T>(pool: pg.Pool, fn: (c: pg.PoolClient) => Promise<T>): Promise<T> {
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    const out = await fn(c);
    await c.query('COMMIT');
    return out;
  } catch (e) {
    await c.query('ROLLBACK');
    throw e;
  } finally {
    c.release();
  }
}

async function writeParts(c: pg.PoolClient, id: string, p: Parts) {
  await c.query('INSERT INTO saves (id) VALUES ($1) ON CONFLICT (id) DO UPDATE SET updated_at = now()', [id]);
  await c.query(`INSERT INTO save_ressources (save_id, gold, chicken, emerald) VALUES ($1, $2, $3, $4)
    ON CONFLICT (save_id) DO UPDATE SET gold = EXCLUDED.gold, chicken = EXCLUDED.chicken, emerald = EXCLUDED.emerald`,
  [id, p.resources.gold, p.resources.chicken, p.resources.emerald]);
  await c.query(`INSERT INTO save_state (save_id, state) VALUES ($1, $2)
    ON CONFLICT (save_id) DO UPDATE SET state = EXCLUDED.state`, [id, JSON.stringify(p.state)]);
  for (const t of CHILD_TABLES) await c.query(`DELETE FROM ${t} WHERE save_id = $1`, [id]);
  // one INSERT per table: each column goes in as an array and is unnested
  const b = p.buildings;
  await c.query(`INSERT INTO buildings SELECT $1, * FROM unnest($2::int[], $3::text[], $4::int[], $5::int[], $6::int[], $7::bigint[], $8::bigint[])`,
    [id, b.map(x => x.id), b.map(x => x.type), b.map(x => x.x), b.map(x => x.y), b.map(x => x.level), b.map(x => x.readyAt), b.map(x => x.collectedAt)]);
  const tk = Object.keys(p.troops);
  await c.query('INSERT INTO troops SELECT $1, * FROM unnest($2::text[], $3::int[])', [id, tk, tk.map(k => p.troops[k])]);
  const lk = Object.keys(p.troopLevel);
  await c.query('INSERT INTO troop_levels SELECT $1, * FROM unnest($2::text[], $3::int[])', [id, lk, lk.map(k => p.troopLevel[k])]);
  await c.query('INSERT INTO unlocked_troops SELECT $1, * FROM unnest($2::int[], $3::text[])', [id, p.unlockedTroops.map((_, i) => i), p.unlockedTroops]);
  const r = p.ruins;
  await c.query('INSERT INTO ruins SELECT $1, * FROM unnest($2::int[], $3::text[], $4::int[], $5::int[], $6::int[])',
    [id, r.map((_, i) => i), r.map(x => x.type), r.map(x => x.x), r.map(x => x.y), r.map(x => x.level)]);
  const ra = p.raids;
  await c.query('INSERT INTO raids SELECT $1, * FROM unnest($2::int[], $3::text[], $4::int[], $5::int[], $6::int[], $7::int[])',
    [id, ra.map((_, i) => i), ra.map(x => x.by), ra.map(x => x.buildings), ra.map(x => x.gold), ra.map(x => x.chicken), ra.map(x => x.emerald)]);
  for (const [i, h] of (p.history ?? []).entries()) // one row per attack: the history only grows, a few rows per raid
    await c.query('INSERT INTO attacks VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)',
      [id, i, h.at, h.byUid, h.by, h.stars, h.pct, JSON.stringify(h.troops), h.gold, h.chicken, h.emerald]);
}

async function readParts(c: pg.PoolClient, id: string): Promise<Parts | null> {
  const rows = async (text: string) => (await c.query(text, [id])).rows;
  const [res] = await rows('SELECT gold, chicken, emerald FROM save_ressources WHERE save_id = $1');
  const [st] = await rows('SELECT state FROM save_state WHERE save_id = $1');
  if (!res || !st) return null;
  const troops = await rows('SELECT kind, amount FROM troops WHERE save_id = $1');
  const levels = await rows('SELECT kind, level FROM troop_levels WHERE save_id = $1');
  return {
    resources: res,
    // ready_at and collected_at are ms timestamps: BIGINT comes back as text unless cast
    buildings: await rows('SELECT id, type, x, y, level, ready_at::float8 AS "readyAt", collected_at::float8 AS "collectedAt" FROM buildings WHERE save_id = $1 ORDER BY id'),
    troops: Object.fromEntries(troops.map(r => [r.kind, r.amount])),
    troopLevel: Object.fromEntries(levels.map(r => [r.kind, r.level])),
    unlockedTroops: (await rows('SELECT kind FROM unlocked_troops WHERE save_id = $1 ORDER BY pos')).map(r => r.kind),
    ruins: await rows('SELECT type, x, y, level FROM ruins WHERE save_id = $1 ORDER BY pos'),
    raids: await rows('SELECT by_name AS by, buildings, gold, chicken, emerald FROM raids WHERE save_id = $1 ORDER BY pos'),
    history: await rows(`SELECT attacked_at::float8 AS "at", attacker_uid AS "byUid", attacker_name AS "by", stars, pct, troops,
      gold, chicken, emerald FROM attacks WHERE save_id = $1 ORDER BY pos`),
    state: st.state,
  };
}

export async function postgresStore(url: string) {
  const pool = new pg.Pool({ connectionString: url });
  pool.on('error', err => console.error('postgres idle client error', err)); // a dropped connection must not crash the server
  await pool.query(SCHEMA);
  return {
    async get(id: string): Promise<unknown | null> {
      return tx(pool, async c => {
        const [row] = (await c.query('SELECT data, EXISTS (SELECT 1 FROM save_ressources WHERE save_id = $1) AS moved FROM saves WHERE id = $1', [id])).rows;
        if (!row) return null;
        if (row.moved) { const p = await readParts(c, id); return p && joinSave(p); }
        if (!row.data) return null;
        // an old single-JSON save: moved to the tables now; the JSON stays where it is as a backup
        const s = migrate(row.data as Save);
        await writeParts(c, id, splitSave(s));
        return s;
      });
    },
    async put(id: string, data: unknown) {
      await tx(pool, c => writeParts(c, id, splitSave(data as Save)));
    },
    async getUser(id: string) {
      const r = await pool.query('SELECT id, name, avatar FROM users WHERE id = $1', [id]);
      return r.rows[0] ?? null;
    },
    async upsertUser(u: { id: string; name: string; avatar: string }) {
      await pool.query(
        `INSERT INTO users (id, name, avatar) VALUES ($1, $2, $3)
         ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, avatar = EXCLUDED.avatar, last_login = now()`,
        [u.id, u.name, u.avatar],
      );
    },
    async listPlayers() {
      return (await pool.query(`SELECT u.id, u.name, u.avatar,
        EXISTS (SELECT 1 FROM ruins r WHERE r.save_id = 'd-' || u.id) AS destroyed FROM users u
        WHERE EXISTS (SELECT 1 FROM saves s WHERE s.id = 'd-' || u.id) ORDER BY u.name`)).rows;
    },
    async getSessionVersion(id: string) {
      const r = await pool.query('SELECT session_version FROM users WHERE id = $1', [id]);
      return r.rows[0]?.session_version ?? null;
    },
    async revokeSessions(id: string) {
      await pool.query('UPDATE users SET session_version = session_version + 1 WHERE id = $1', [id]);
    },
  };
}
