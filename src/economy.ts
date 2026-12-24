// Village state and timer logic. Timers are wall-clock timestamps so production continues while offline.
import { replayBattle } from './combat.ts';
import { BUILDINGS, GOBLIN_BASES, SEARCH_BASES, TRAIN_SPEEDUP_PER_LEVEL, GRID, RESOURCES, TROOPS, centred, troopMaxLevel, type Cost, type Placement, type Trainer, type Level, type Res } from './data.ts';

/** `level` is the level being built/reached; while now < readyAt the building works at level - 1 (0 = not built yet). */
export interface Building { id: number; type: string; x: number; y: number; level: number; readyAt: number; collectedAt: number }
export interface Save {
  v: 1; gold: number; chicken: number; emerald: number;
  buildings: Building[];
  troops: Record<string, number>;
  queue: { kind: string; doneAt: number; cost?: Cost }[]; // cost: what was paid, given back on cancel
  unlockedTroops: string[]; // troops paid for in the barracks (troops with a unlock cost)
  unlocking: { kind: string; doneAt: number } | null; // one unlock at a time for ground troops
  unlockingAir: { kind: string; doneAt: number } | null; // and one for flying troops, so the two barracks unlock independently
  unlockingNecro: { kind: string; doneAt: number } | null; // and one for the shadow barracks
  troopLevel: Record<string, number>; // missing = level 1
  research: { kind: string; doneAt: number } | null; // one troop upgrade at a time
  nextId: number;
  stars: Record<string, number>; // best stars per goblin base
  ruins: Ruin[]; // buildings destroyed in a raid, waiting to be rebuilt for free
  raids: Raid[]; // attacks this village suffered, shown to the owner until dismissed
  history: AttackRecord[]; // every attack this village suffered, oldest first: kept after the raids are dismissed
  baseCooldown?: Record<string, number>; // goblin base id -> time it can be attacked again
  raidShieldUntil?: number; // after a player's attack, this village cannot be attacked by players until this time
  goblinAttack?: string | null; // goblin base under attack: its battle end is the only one counted
  scouted?: { baseId: string; loot: Cost } | null; // the base found by the last search, with its rolled loot
  attack?: { baseId: string } | null; // the searched base being attacked, until the battle is reported
  searched?: string[]; // bases already found in this round of searches; a round ends when every base of the hut level was found
  fielded?: { kind: string; level: number }[]; // troops sent into the current attack, in order: the battle end must match them
  battleSeed?: number; // seed of the current attack's battle (the client plays the same battle)
  raid?: RaidFight | null; // another player's base being attacked, as it was when the attack started: the server replays the battle from it
}
/** A player's base as an attack sees it: the layout, the loot it shows, and the seed of its battle. */
export interface RaidFight { uid: string; layout: Placement[]; loot: Partial<Record<Res, number>>; seed: number }
export interface Raid { by: string; buildings: number; gold: number; chicken: number; emerald: number }
/** One attack a village suffered: who (id and name), when, the stars and share destroyed, the troops sent (count by kind) and what was taken. */
export interface AttackRecord { at: number; byUid: string; by: string; stars: number; pct: number; troops: Record<string, number>; gold: number; chicken: number; emerald: number }
export interface Ruin { type: string; x: number; y: number; level: number }
/** A village action the player asks for. The server runs it (server/actions.ts); the client only sends it. */
export type VillageAction =
  | { action: 'collectAll' }
  | { action: 'collect'; id: number }
  | { action: 'place'; building: string; x: number; y: number }
  | { action: 'upgrade'; id: number }
  | { action: 'move'; id: number; x: number; y: number }
  | { action: 'train'; kind: string }
  | { action: 'unlock'; kind: string }
  | { action: 'cancelTroop'; index: number } // index in the training queue
  | { action: 'dismiss'; kind: string }
  | { action: 'troopUp'; kind: string }
  | { action: 'search' }
  | { action: 'scoutAttack' } // attacks the base the last search found
  | { action: 'goblinAttack'; id: string } // starts an attack on a goblin base, which then rests 4 h
  | { action: 'rebuild' }
  | { action: 'clearRaids' }
  | { action: 'centre' } // moves a copied guest village to the centred start (first login)
  | { action: 'deploy'; kind: string } // a troop goes into an attack
  | { action: 'battleEnd'; deploys: { kind: string; x: number; y: number; at: number }[]; steps: number; goblinId?: string }; // the battle's drops and length: the server plays it and gives the result

export function newSave(now: number): Save {
  const s: Save = { v: 1, gold: 250, chicken: 250, emerald: 0, buildings: [], troops: { croco: 2 }, queue: [], unlockedTroops: [], unlocking: null, unlockingAir: null, unlockingNecro: null, troopLevel: {}, research: null, nextId: 1, stars: {}, ruins: [], raids: [], history: [] };
  const start = [['hq', 8, 8], ['goldMine', 4, 9], ['chickenFarm', 14, 9], ['barracks', 9, 13], ['camp', 4, 13], ['goldStore', 4, 4], ['chickenStore', 14, 4], ['workshop', 9, 4]] as const;
  for (const { type, x, y } of centred(start.map(([type, x, y]) => ({ type, x, y }))))
    s.buildings.push({ id: s.nextId++, type, x, y, level: 1, readyAt: now, collectedAt: now });
  return s;
}

/** Building type as it is named now: 'mudPump' became 'chickenFarm', 'reedTower' became 'sarbacaneTower'. Also used for other players' bases. */
export const currentType = (t: string) => (t === 'mudPump' ? 'chickenFarm' : t === 'reedTower' ? 'sarbacaneTower' : t);

/** Fills fields added after a save was written (saves from before upgrades had no level). */
/** Moves the whole village to the middle of the grid, keeping its layout (used on first login). */
export function centreBase(s: Save) {
  const c = centred(s.buildings);
  s.buildings.forEach((b, i) => { b.x = c[i].x; b.y = c[i].y; });
}

export function migrate(s: Save): Save {
  const old = s as Save & { mud?: number }; // saves from before the vase became chicken
  s.chicken ??= old.mud ?? 0;
  delete old.mud;
  for (const b of s.buildings) { b.type = currentType(b.type); b.level ??= 1; }
  for (const r of s.ruins ?? []) r.type = currentType(r.type); // ruins keep their old names too
  for (const m of [s.troops, s.troopLevel, s.unlockedTroops] as unknown[]) renameFrog(m); // the frog troop is now the croco sarbacane
  for (const q of [...s.queue, s.unlocking, s.unlockingAir, s.unlockingNecro, s.research]) if (q?.kind === 'frog') q.kind = 'crocoSarbacane'; // queued, unlocking or upgrading frogs too
  s.troopLevel ??= {};
  s.research ??= null;
  s.unlockedTroops ??= Object.keys(TROOPS); // saves from before troops were unlocked keep all of them
  s.unlocking ??= null;
  s.unlockingAir ??= null;
  s.unlockingNecro ??= null;
  s.emerald ??= 0; // saves from before emeralds
  s.ruins ??= [];
  s.raids ??= [];
  s.history ??= [];
  for (const type of ['camp', 'goldStore', 'chickenStore', 'workshop']) { // saves from before camps and storages: give a free one
    if (countOf(s, type) || s.ruins.some(r => r.type === type)) continue; // a destroyed one is a ruin to rebuild, not a missing one
    const spot = [...Array(GRID * GRID).keys()].map(i => [i % GRID, Math.floor(i / GRID)]).find(([x, y]) => canPlace(s, type, x, y));
    if (spot) s.buildings.push({ id: s.nextId++, type, x: spot[0], y: spot[1], level: 1, readyAt: 0, collectedAt: 0 });
  }
  return s;
}

export const canAfford = (s: Save, c: Cost) => RESOURCES.every(r => (c[r] ?? 0) <= s[r]);
const pay = (s: Save, c: Cost) => { for (const r of RESOURCES) s[r] -= c[r] ?? 0; };

export const workingLevel = (b: Building, now: number) => (now < b.readyAt ? b.level - 1 : b.level);
export const stats = (type: string, level: number): Level => BUILDINGS[type].levels[Math.max(0, level - 1)];

export function pending(b: Building, now: number): number {
  const lv = stats(b.type, b.level);
  if (!lv.perMin || now < b.readyAt) return 0; // no production while building or upgrading
  const since = now - Math.max(b.collectedAt, b.readyAt);
  return Math.floor(Math.min(lv.cap!, (lv.perMin * since) / 60_000));
}

/** Largest stock of a resource: the sum of the storages' working levels. */
export const storeCap = (s: Save, res: Res, now: number) =>
  s.buildings.reduce((n, b) => n + (BUILDINGS[b.type].store === res && workingLevel(b, now) > 0 ? stats(b.type, workingLevel(b, now)).store! : 0), 0);

/** Adds to a stock up to the storage cap. Returns what was actually added; the rest is lost. */
export function gain(s: Save, res: Res, n: number, now: number): number {
  const before = s[res];
  s[res] = Math.min(Math.max(before, storeCap(s, res, now)), before + n);
  return s[res] - before;
}

/** Nothing can be collected from a building while its resource is already at the storage cap. */
export function collect(s: Save, b: Building, now: number): number {
  const n = pending(b, now);
  const res = BUILDINGS[b.type].res;
  let got = 0;
  if (n > 0 && res && s[res] < storeCap(s, res, now)) { got = gain(s, res, n, now); b.collectedAt = now; }
  return got;
}

export function canPlace(s: Save, type: string, x: number, y: number, ignoreId?: number): boolean {
  const n = BUILDINGS[type].size;
  if (x < 0 || y < 0 || x + n > GRID || y + n > GRID) return false;
  return s.buildings.every(b => {
    if (b.id === ignoreId) return true;
    const m = BUILDINGS[b.type].size;
    return x + n + 1 <= b.x || b.x + m + 1 <= x || y + n + 1 <= b.y || b.y + m + 1 <= y; // one free tile between buildings
  });
}

/** Moves a building to a free spot (its own old footprint counts as free). */
export function moveBuilding(s: Save, b: Building, x: number, y: number): boolean {
  if (!canPlace(s, b.type, x, y, b.id)) return false;
  b.x = x; b.y = y;
  return true;
}

export const countOf = (s: Save, type: string) => s.buildings.filter(b => b.type === type).length;

/** Whether the Chief's hut is high enough to build this type (BUILDINGS[type].hutRequired). */
export const unlocked = (s: Save, type: string, now: number) => hqLevel(s, now) >= (BUILDINGS[type].hutRequired ?? 1);

/** Workers: the HQ gives one, each finished workshop another. Buildings under construction or upgrade keep theirs busy. */
export const workersTotal = (s: Save, now: number) => 1 + s.buildings.filter(b => BUILDINGS[b.type].workshop && now >= b.readyAt).length;
export const workersFree = (s: Save, now: number) => workersTotal(s, now) - s.buildings.filter(b => now < b.readyAt).length;

/** How many of a building the player may own now, given the Hutte du Chef's level. */
export const maxCount = (s: Save, type: string, now: number) => BUILDINGS[type].maxByHut?.[hqLevel(s, now) - 1] ?? BUILDINGS[type].max;

export function placeBuilding(s: Save, type: string, x: number, y: number, now: number): boolean {
  const lv = BUILDINGS[type].levels[0];
  if (!unlocked(s, type, now) || countOf(s, type) >= maxCount(s, type, now) || !canAfford(s, lv.cost) || !canPlace(s, type, x, y) || workersFree(s, now) < 1) return false;
  pay(s, lv.cost);
  s.buildings.push({ id: s.nextId++, type, x, y, level: 1, readyAt: now + lv.sec * 1000, collectedAt: now });
  return true;
}

/** 0 when the HQ is gone (a raid can destroy it): the village then has no level until it is rebuilt. */
export const hqLevel = (s: Save, now: number) => { const hq = s.buildings.find(b => b.type === 'hq'); return hq ? workingLevel(hq, now) : 0; };

/** Why the building cannot be upgraded right now, or null if it can. */
export function upgradeBlock(s: Save, b: Building, now: number): string | null {
  const next = BUILDINGS[b.type].levels[b.level];
  if (now < b.readyAt) return 'Travaux en cours';
  if (!next) return 'Niveau maximum';
  const hut = hqLevel(s, now), cap = BUILDINGS[b.type].maxLevelByHut?.[hut - 1] ?? hut; // how high this building may go at this hut level
  if (b.type !== 'hq' && b.level >= cap) { // name the lowest hut level whose cap is above this level (not the building's next level)
    const caps = BUILDINGS[b.type].maxLevelByHut;
    const need = caps ? caps.findIndex(c => c > b.level) + 1 : b.level + 1;
    return need > 0 ? `Hutte du Chef niveau ${need} requise` : 'Pas encore disponible';
  }
  if (!canAfford(s, next.cost)) return 'Pas assez de ressources'; // before workers: a missing resource is the reason to show, and the list sorts on it
  if (workersFree(s, now) < 1) return 'Aucun ouvrier libre';
  return null;
}

export function upgrade(s: Save, b: Building, now: number): boolean {
  if (upgradeBlock(s, b, now)) return false;
  if (BUILDINGS[b.type].res) collect(s, b, now); // bank what was produced before the works start
  const next = BUILDINGS[b.type].levels[b.level];
  pay(s, next.cost);
  b.level++;
  b.readyAt = now + next.sec * 1000;
  b.collectedAt = now;
  return true;
}

/** Army places given by camps at the level they currently work at. */
export const campHousing = (b: Building, now: number) => (workingLevel(b, now) > 0 ? stats(b.type, workingLevel(b, now)).housing ?? 0 : 0);
export const armyCap = (s: Save, now: number) => s.buildings.reduce((n, b) => n + campHousing(b, now), 0);

/** Flying troops are trained in the aerial barracks, the others in the classic barracks. */
export const trainerOf = (kind: string): Trainer => TROOPS[kind].barracks ?? (TROOPS[kind].flying ? 'air' : 'ground');

/** Training time in ms, shortened by the best working barracks level of the right kind. */
export function trainMs(s: Save, kind: string, now: number) {
  const best = Math.max(1, ...s.buildings.filter(b => BUILDINGS[b.type].trains === trainerOf(kind)).map(b => workingLevel(b, now)));
  return (TROOPS[kind].trainSec * 1000) / (1 + TRAIN_SPEEDUP_PER_LEVEL * (best - 1));
}
export const troopLevel = (s: Save, kind: string) => s.troopLevel[kind] ?? 1;
/** Price to train one troop at its current level (a level's own cost, else the troop's base cost). */
export const trainCost = (s: Save, kind: string): Cost => TROOPS[kind].levels[troopLevel(s, kind) - 1].cost ?? TROOPS[kind].cost;

/** Gold paid for one search, by Chief's hut level. */
export const SEARCH_COST = [50, 100, 300, 500, 1000];
/** An attacked goblin base is off for this long. */
export const BASE_COOLDOWN_MS = 4 * 3600_000;
/** A player's village attacked by another player is safe from attacks for this long. */
export const RAID_SHIELD_MS = 6 * 3600_000;
export const baseReady = (s: Save, id: string, now: number) => (s.baseCooldown?.[id] ?? 0) <= now;

/** Pays to search: a random base of the player's hut level that is not on cooldown. Its loot is the base's fixed value. */
export function searchBase(s: Save, now: number): boolean {
  const hut = hqLevel(s, now), cost = { gold: SEARCH_COST[hut - 1] };
  if (!canAfford(s, cost)) return false;
  if (!roundLeft(s, now)) s.searched = []; // every base was found: a new round starts
  const pool = SEARCH_BASES.filter(b => b.hut === hut && baseReady(s, b.id, now) && !(s.searched ?? []).includes(b.id));
  if (!pool.length) return false;
  pay(s, cost);
  const base = pool[Math.floor(Math.random() * pool.length)];
  const loot = { ...base.loot } as Cost; // fixed loot, as written in data.ts
  s.scouted = { baseId: base.id, loot };
  s.searched = [...(s.searched ?? []), base.id];
  return true;
}
/** Whether a search can still find a base of the hut level that is not on cooldown and not yet found in this round. */
export const roundLeft = (s: Save, now: number) => SEARCH_BASES.some(b => b.hut === hqLevel(s, now) && baseReady(s, b.id, now) && !(s.searched ?? []).includes(b.id));
/** Puts a base on cooldown when it is attacked. */
export function startBaseAttack(s: Save, id: string, now: number) { (s.baseCooldown ??= {})[id] = now + BASE_COOLDOWN_MS; }
/** Starts the attack on the base the last search found: it goes on cooldown and the search result is dropped. Needs a troop and a base still ready. */
export function startScoutedAttack(s: Save, now: number): boolean {
  if (!s.scouted || !Object.values(s.troops).some(n => n > 0) || !baseReady(s, s.scouted.baseId, now)) return false;
  startBaseAttack(s, s.scouted.baseId, now);
  s.attack = { baseId: s.scouted.baseId };
  s.fielded = [];
  s.battleSeed = randomSeed();
  s.scouted = null;
  return true;
}
export const randomSeed = () => Math.floor(Math.random() * 2 ** 31);
/** Starts an attack on a goblin base: it rests for four hours, and its battle end is the one that counts. Needs a troop and a base still ready. */
export function startGoblinAttack(s: Save, id: string, now: number): boolean {
  if (!GOBLIN_BASES.some(b => b.id === id) || !Object.values(s.troops).some(n => n > 0) || !baseReady(s, id, now)) return false;
  startBaseAttack(s, id, now);
  s.goblinAttack = id;
  s.fielded = [];
  s.battleSeed = randomSeed();
  return true;
}

/** The battle is over: the server plays it from the drops the client sent (same seed, same steps) and gives what it took, capped by the base's loot. Stars count only at a goblin base. False when no attack was started or a drop was never sent. */
export function finishBattle(s: Save, drops: { kind: string; x: number; y: number; at: number }[], steps: number, goblinId: string | undefined, now: number): boolean {
  const base = goblinId ? GOBLIN_BASES.find(b => b.id === goblinId) : SEARCH_BASES.find(b => b.id === s.attack?.baseId);
  if (!base || (goblinId ? s.goblinAttack !== goblinId : !s.attack) || !s.fielded?.length) return false;
  const played = matchDrops(s, drops);
  if (!played) return false;
  const battle = replayBattle(base.buildings, base.loot, s.battleSeed ?? 0, played, steps);
  s.fielded = [];
  if (goblinId) { s.goblinAttack = null; s.stars[goblinId] = Math.max(s.stars[goblinId] ?? 0, battle.stars()); }
  else s.attack = null;
  for (const r of RESOURCES) gain(s, r, Math.min(battle.taken(r), base.loot[r] ?? 0), now);
  return true;
}

/** Lab level needed to research the given troop level (TROOPS[kind].labRequired, default: the level itself). */
export const labNeeded = (kind: string, target: number) => TROOPS[kind].labRequired[target] ?? target;
export const labLevel = (s: Save, now: number) => Math.max(0, ...s.buildings.filter(b => BUILDINGS[b.type].lab).map(b => workingLevel(b, now)));

/** Starts the research of the next level of a troop, if a working lab is high enough. */
export function upgradeTroop(s: Save, kind: string, now: number): boolean {
  const lvl = troopLevel(s, kind), up = TROOPS[kind].levels[lvl - 1].up;
  if (!troopUnlocked(s, kind) || lvl >= troopMaxLevel(kind) || s.research || !up || !canAfford(s, up.cost) || labLevel(s, now) < labNeeded(kind, lvl + 1)) return false;
  pay(s, up.cost);
  s.research = { kind, doneAt: now + up.sec * 1000 };
  return true;
}

/** Army places used: troops count by their space, queued troops included. */
export const armySize = (s: Save) =>
  Object.entries(s.troops).reduce((a, [k, n]) => a + n * TROOPS[k].space, 0) + s.queue.reduce((a, q) => a + TROOPS[q.kind].space, 0);
export const hasBarracks = (s: Save, now: number, trainer: Trainer) => s.buildings.some(b => BUILDINGS[b.type].trains === trainer && workingLevel(b, now) > 0);

/** Best working barracks level (0 = none). */
export const barracksLevel = (s: Save, now: number, trainer: Trainer) => Math.max(0, ...s.buildings.filter(b => BUILDINGS[b.type].trains === trainer).map(b => workingLevel(b, now)));

export const troopUnlocked = (s: Save, kind: string) => !TROOPS[kind].unlock || s.unlockedTroops.includes(kind);

/** Which unlock slot a troop uses: flying troops and ground troops unlock side by side. */
export const unlockSlot = (kind: string) => ({ ground: 'unlocking', air: 'unlockingAir', necro: 'unlockingNecro' })[trainerOf(kind)] as 'unlocking' | 'unlockingAir' | 'unlockingNecro';

/** Pays to unlock a troop; it can be trained once the unlock time has passed. */
export function unlockTroop(s: Save, kind: string, now: number): boolean {
  const u = TROOPS[kind].unlock;
  if (!u || troopUnlocked(s, kind) || s[unlockSlot(kind)] || !canAfford(s, u.cost)) return false;
  if (barracksLevel(s, now, trainerOf(kind)) < (TROOPS[kind].barracksRequired ?? 1)) return false; // same barracks level as training
  const after = TROOPS[kind].unlockAfter;
  if (after && !troopUnlocked(s, after)) return false;
  pay(s, u.cost);
  s[unlockSlot(kind)] = { kind, doneAt: now + u.sec * 1000 };
  return true;
}

/** Removes one trained troop from the army: its places are freed and its cost comes back (up to the storage caps). */
export function dismissTroop(s: Save, kind: string, now: number): boolean {
  if (!(s.troops[kind] > 0)) return false;
  if (--s.troops[kind] === 0) delete s.troops[kind];
  for (const r of RESOURCES) gain(s, r, TROOPS[kind].cost[r] ?? 0, now);
  return true;
}

/** Cancels one queued troop (by its place in the queue), gives its cost back, and moves the troops behind it up. */
export function cancelTroop(s: Save, index: number, now: number): boolean {
  const item = s.queue[index];
  if (!item) return false;
  s.queue.splice(index, 1);
  for (const r of RESOURCES) gain(s, r, (item.cost ?? TROOPS[item.kind].cost)[r] ?? 0, now);
  // each barracks has its own line: the troops after the cancelled one, in the same barracks, move up
  const prev: Partial<Record<Trainer, number>> = {};
  s.queue.forEach((q, i) => {
    const t = trainerOf(q.kind);
    if (i < index) { prev[t] = q.doneAt; return; }
    q.doneAt = Math.max(now, prev[t] ?? now) + trainMs(s, q.kind, now);
    prev[t] = q.doneAt;
  });
  return true;
}

/** When the last troop of this barracks finishes (0 if none): each barracks trains its own line, independent of the others. */
const lastDoneOf = (s: Save, trainer: Trainer) => s.queue.filter(q => trainerOf(q.kind) === trainer).at(-1)?.doneAt ?? 0;

export function addTroopsToQueue(s: Save, kind: string, now: number): boolean {
  const d = TROOPS[kind];
  const cost = trainCost(s, kind);
  if (!troopUnlocked(s, kind) || barracksLevel(s, now, trainerOf(kind)) < (d.barracksRequired ?? 1) || armySize(s) + d.space > armyCap(s, now) || !canAfford(s, cost)) return false;
  pay(s, cost);
  const start = Math.max(now, lastDoneOf(s, trainerOf(kind)));
  s.queue.push({ kind, doneAt: start + trainMs(s, kind, now), cost });
  return true;
}

/** Moves finished troops from the training queue into the army. Returns true if anything changed. */
export function tick(s: Save, now: number): boolean {
  let changed = false;
  for (const slot of ['unlocking', 'unlockingAir', 'unlockingNecro'] as const) {
    const u = s[slot];
    if (u && u.doneAt <= now) { s.unlockedTroops.push(u.kind); s[slot] = null; changed = true; }
  }
  s.queue = s.queue.filter(q => {
    if (q.doneAt > now) return true;
    s.troops[q.kind] = (s.troops[q.kind] ?? 0) + 1;
    changed = true;
    return false;
  });
  if (s.research && s.research.doneAt <= now) {
    s.troopLevel[s.research.kind] = troopLevel(s, s.research.kind) + 1;
    s.research = null;
    changed = true;
  }
  return changed;
}

/** The share of each resource an attacker can see and steal from a player's base, at most. */
export const RAID_MAX_SHARE = 0.5;

/** A raid on this village: the destroyed buildings become ruins and the stolen stock leaves the stock, at most RAID_MAX_SHARE of each resource. */
export function applyRaid(s: Save, destroyed: number[], loot: Partial<Record<Res, number>>, by: string): Record<Res, number> {
  const hit = s.buildings.filter(b => destroyed.includes(b.id));
  s.buildings = s.buildings.filter(b => !destroyed.includes(b.id));
  s.ruins = [...(s.ruins ?? []), ...hit.map(({ type, x, y, level }) => ({ type, x, y, level }))];
  const lost = Object.fromEntries(RESOURCES.map(r => [r, Math.min(s[r], loot[r] ?? 0, Math.floor(s[r] * RAID_MAX_SHARE))])) as Record<Res, number>; // what was really there to lose, capped
  for (const r of RESOURCES) s[r] -= lost[r];
  if (hit.length || RESOURCES.some(r => lost[r])) s.raids = [...(s.raids ?? []), { by, buildings: hit.length, gold: lost.gold, chicken: lost.chicken, emerald: lost.emerald }];
  return lost;
}

/** Each drop uses one troop sent into the attack, and gets its level. Null when a drop has no troop sent. */
function matchDrops(s: Save, drops: { kind: string; x: number; y: number; at: number }[]): { kind: string; x: number; y: number; level: number; at: number }[] | null {
  const left = [...(s.fielded ?? [])];
  const played: { kind: string; x: number; y: number; level: number; at: number }[] = [];
  for (const d of drops) {
    const i = left.findIndex(f => f.kind === d.kind);
    if (i < 0) return null;
    played.push({ ...d, level: left.splice(i, 1)[0].level });
  }
  return played;
}

/** The buildings an attack can fight in this village now: those working, with what their mines and farms hold. */
export function raidLayout(s: Save, now: number): Placement[] {
  return s.buildings.map(b => ({ ...b, type: currentType(b.type) }))
    .filter(b => workingLevel(b, now) > 0)
    .map(b => ({ type: b.type, x: b.x, y: b.y, level: workingLevel(b, now), ref: b.id, held: BUILDINGS[b.type].res ? pending(b, now) : 0 }));
}

/** The stock an attacker sees of a village and can take from it: at most RAID_MAX_SHARE of each resource. */
export const raidLoot = (s: Save) => Object.fromEntries(RESOURCES.map(r => [r, Math.floor(s[r] * RAID_MAX_SHARE)])) as Record<Res, number>;

/** Starts an attack on another player's village. Needs a troop and a village not under protection, with no building destroyed. Returns what the attack will show, or null. */
export function startRaid(attacker: Save, uid: string, victim: Save, now: number): RaidFight | null {
  if (!Object.values(attacker.troops).some(n => n > 0) || (victim.raidShieldUntil ?? 0) > now || (victim.ruins ?? []).length > 0) return null;
  attacker.raid = { uid, layout: raidLayout(victim, now), loot: raidLoot(victim), seed: randomSeed() };
  attacker.fielded = [];
  return attacker.raid;
}

/** The raid is over: the server replays the battle from the fight kept at its start and the drops the attacker sent. The victim loses what the battle took, and the attacker gets it. False when the drops do not match the troops sent, or nothing was dropped. */
/** Returns what the attacker took (the server's figures, shown to the player), or null when nothing was taken. */
export function finishRaid(attacker: Save, victim: Save, drops: { kind: string; x: number; y: number; at: number }[], steps: number, by: string, byUid: string, now: number): Record<Res, number> | null {
  const fight = attacker.raid;
  const played = fight ? matchDrops(attacker, drops) : null;
  attacker.raid = null; // the attack is over either way
  attacker.fielded = [];
  if (!fight || !played?.length || (victim.raidShieldUntil ?? 0) > now) return null;
  const battle = replayBattle(fight.layout, fight.loot, fight.seed, played, steps);
  const taken = applyRaid(victim, battle.destroyedRefs(), Object.fromEntries(RESOURCES.map(r => [r, battle.stockTaken(r)])) as Record<Res, number>, by);
  for (const r of RESOURCES) gain(attacker, r, taken[r], now);
  const troops: Record<string, number> = {};
  for (const d of played) troops[d.kind] = (troops[d.kind] ?? 0) + 1;
  victim.history = [...(victim.history ?? []), { at: now, byUid, by, stars: battle.stars(), pct: battle.destruction(), troops, ...taken }];
  victim.raidShieldUntil = now + RAID_SHIELD_MS;
  return taken;
}

/** Rebuilds ruins for free where there is room. Returns how many came back; the others stay ruins. */
export function rebuild(s: Save, now: number): number {
  let n = 0;
  s.ruins = s.ruins.filter(r => {
    if (!canPlace(s, r.type, r.x, r.y)) return true;
    s.buildings.push({ id: s.nextId++, type: r.type, x: r.x, y: r.y, level: r.level, readyAt: now, collectedAt: now });
    n++;
    return false;
  });
  return n;
}

/** Saves from when the troop was called 'frog' keep their troops under the new name. */
function renameFrog(o: unknown) {
  if (Array.isArray(o)) o.forEach((k, i) => { if (k === 'frog') o[i] = 'crocoSarbacane'; });
  else if (o && typeof o === 'object' && 'frog' in o) { (o as Record<string, unknown>).crocoSarbacane = (o as Record<string, unknown>).frog; delete (o as Record<string, unknown>).frog; }
}
