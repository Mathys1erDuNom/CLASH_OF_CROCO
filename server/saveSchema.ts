// Checks a save before it is stored. A bad save would break other players (their base view, raids) or create resources that were never earned.
import { BUILDINGS, GRID, TROOPS } from '../src/data.ts';
import { currentType } from '../src/economy.ts';

const int = (n: unknown, min: number, max: number) => Number.isInteger(n) && (n as number) >= min && (n as number) <= max;
const obj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const MAX_RES = 1e9; // same bound as the raid loot
const MAX_TIME = 1e15; // ms timestamps
// Fields added after older saves were written are missing there; the client fills them in, so absent is fine, wrong is not.
const opt = (x: unknown, ok: (v: unknown) => boolean) => x === undefined || ok(x);

/** The save as sent to the client: the battle seed of a player attack stays on the server, so the client cannot simulate the outcome. */
export function withoutSecrets<T extends { raid?: unknown }>(save: T): T {
  if (!obj(save.raid)) return save;
  const { seed: _seed, ...raid } = save.raid;
  return { ...save, raid };
}

/** Fields the server sets during attacks, searches and battles: a client cannot write them, so the stored values are kept (none on a new save). */
export function keepServerFields(body: unknown, stored: unknown): unknown {
  const s = obj(stored) ? stored : {};
  return { ...(body as object), raidShieldUntil: s.raidShieldUntil, baseCooldown: s.baseCooldown, goblinAttack: s.goblinAttack,
    attack: s.attack, scouted: s.scouted, searched: s.searched, fielded: s.fielded, battleSeed: s.battleSeed, stars: s.stars, raid: s.raid, history: s.history };
}

/** shortcut: checks the fields that break other players or give resources; the queue and research entries are not checked one by one, the body size limit bounds them. */
export function isValidSave(b: unknown): boolean {
  if (!obj(b) || b.v !== 1) return false;
  if (!['gold', 'chicken'].every(r => int(b[r], 0, MAX_RES))) return false;
  if (!opt(b.emerald, v => int(v, 0, MAX_RES))) return false;
  if (!['queue', 'ruins', 'raids', 'history', 'unlockedTroops'].every(k => opt(b[k], Array.isArray))) return false;
  if (!obj(b.troops) || !Object.entries(b.troops).every(([k, v]) => Object.hasOwn(TROOPS, k) && int(v, 0, 1e4))) return false;
  if (!Array.isArray(b.buildings) || b.buildings.length > 500) return false;
  const ids = new Set<number>();
  for (const x of b.buildings) {
    if (!obj(x) || !int(x.id, 1, 1e9) || ids.has(x.id as number)) return false;
    ids.add(x.id as number);
    if (typeof x.type !== 'string' || !Object.hasOwn(BUILDINGS, currentType(x.type))) return false;
    if (!int(x.x, 0, GRID - 1) || !int(x.y, 0, GRID - 1) || !int(x.level, 1, 99)) return false;
    if (!int(x.readyAt, 0, MAX_TIME) || !int(x.collectedAt, 0, MAX_TIME)) return false;
  }
  return int(b.nextId, 1, 1e9) && [...ids].every(id => id < (b.nextId as number));
}
