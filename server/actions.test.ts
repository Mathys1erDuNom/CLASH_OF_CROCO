import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyAction, parseAction } from './actions.ts';
import { canPlace, newSave, type Save } from '../src/economy.ts';
import { GOBLIN_BASES, GRID, TROOPS } from '../src/data.ts';

const T = 1_000_000;
const rich = (): Save => { const s = newSave(T); s.gold = 1e6; s.chicken = 1e6; return s; };
const ofType = (s: Save, type: string) => s.buildings.find(b => b.type === type)!;
const freeSpot = (s: Save, type: string) => {
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) if (canPlace(s, type, x, y)) return { x, y };
  throw new Error('no free spot');
};

test('a client action is accepted only with a known shape', () => {
  assert.deepEqual(parseAction({ action: 'collectAll' }), { action: 'collectAll' });
  assert.deepEqual(parseAction({ action: 'collect', id: 3 }), { action: 'collect', id: 3 });
  assert.equal(parseAction({ action: 'collect', id: 1.5 }), null); // not an integer id
  assert.equal(parseAction({ action: 'place', building: 'constructor', x: 1, y: 1 }), null); // not a building type
  assert.equal(parseAction({ action: 'place', building: 'hq', x: GRID, y: 1 }), null); // outside the grid
  assert.equal(parseAction({ action: 'delete', id: 1 }), null); // unknown action
  assert.equal(parseAction(null), null);
});

test('building without enough gold is refused and nothing changes', () => {
  const s = newSave(T); // 250 gold: not enough for a gold mine
  const before = JSON.stringify(s);
  const { x, y } = freeSpot(s, 'goldMine');
  assert.equal(applyAction(s, { action: 'place', building: 'goldMine', x, y }, T).ok, false);
  assert.equal(JSON.stringify(s), before);
});

test('building with the resources is accepted and paid by the server', () => {
  const s = rich();
  s.buildings = s.buildings.filter(b => b.type !== 'goldMine'); // hut level 1 allows one mine: the starting one is removed
  const { x, y } = freeSpot(s, 'goldMine');
  assert.equal(applyAction(s, { action: 'place', building: 'goldMine', x, y }, T).ok, true);
  const mine = s.buildings.at(-1)!;
  assert.equal(mine.type, 'goldMine');
  assert.ok(mine.readyAt > T); // under construction
  assert.ok(s.chicken < 1e6); // paid (a gold mine costs chicken)
});

test('collecting banks what the mine produced since the last collect', () => {
  const s = rich();
  s.gold = 0; // collecting is blocked once the gold reaches the storage cap
  const mine = ofType(s, 'goldMine');
  mine.readyAt = 0; mine.collectedAt = 0;
  const { ok, got } = applyAction(s, { action: 'collectAll' }, 3_600_000);
  assert.equal(ok, true);
  assert.ok(got[mine.id] > 0);
  assert.equal(mine.collectedAt, 3_600_000);
});

test('a building cannot be moved onto another one', () => {
  const s = rich();
  const mine = ofType(s, 'goldMine'), hq = ofType(s, 'hq');
  assert.equal(applyAction(s, { action: 'move', id: mine.id, x: hq.x, y: hq.y }, T).ok, false);
  const { x, y } = freeSpot(s, 'goldMine');
  assert.equal(applyAction(s, { action: 'move', id: mine.id, x, y }, T).ok, true);
  assert.equal(mine.x, x);
});

test('an upgrade is paid and raises the level once the workers are free', () => {
  const s = rich();
  const hq = ofType(s, 'hq');
  assert.equal(applyAction(s, { action: 'upgrade', id: hq.id }, T).ok, true);
  assert.equal(hq.level, 2);
  assert.equal(applyAction(s, { action: 'upgrade', id: hq.id }, T).ok, false); // still under construction
  assert.equal(applyAction(s, { action: 'upgrade', id: 999_999 }, T).ok, false); // no such building
});

test('training, unlocking, dismissing and searching are checked and paid by the server', () => {
  const s = rich();
  assert.equal(applyAction(s, { action: 'train', kind: 'croco' }, T).ok, true);
  assert.equal(s.queue.length, 1);
  const summon = Object.keys(TROOPS).find(k => TROOPS[k].summonOnly)!;
  assert.equal(applyAction(s, { action: 'train', kind: summon }, T).ok, false); // summoned only, never trained
  assert.equal(applyAction(s, { action: 'cancelTroop', index: 9 }, T).ok, false); // no such queue place
  assert.equal(applyAction(s, { action: 'troopUp', kind: 'croco' }, T).ok, false); // no working laboratory
  assert.equal(applyAction(s, { action: 'dismiss', kind: 'croco' }, T).ok, true);
  assert.equal(s.troops.croco, 1);
  assert.equal(applyAction(s, { action: 'search' }, T).ok, true);
  assert.ok(s.scouted?.baseId);
  s.gold = 0;
  assert.equal(applyAction(s, { action: 'search' }, T).ok, false); // no gold for a search
});

test('a finished training is counted before the next action', () => {
  const s = rich();
  s.queue = [{ kind: 'croco', doneAt: T - 1 }];
  applyAction(s, { action: 'collectAll' }, T);
  assert.equal(s.troops.croco, 3); // 2 at start + the finished one
  assert.equal(s.queue.length, 0);
});

test('attacking the searched base starts its cooldown on the server, and needs a troop', () => {
  const s = rich();
  assert.equal(applyAction(s, { action: 'scoutAttack' }, T).ok, false); // nothing searched yet
  assert.equal(applyAction(s, { action: 'search' }, T).ok, true);
  const id = s.scouted!.baseId;
  s.troops = {};
  assert.equal(applyAction(s, { action: 'scoutAttack' }, T).ok, false); // no troop to attack with
  s.troops = { croco: 1 };
  assert.equal(applyAction(s, { action: 'scoutAttack' }, T).ok, true);
  assert.equal(s.scouted, null);
  assert.ok((s.baseCooldown?.[id] ?? 0) > T);
});

test('a raid is cleared and the ruins are rebuilt by the server', () => {
  const s = rich();
  const hq = ofType(s, 'hq');
  s.ruins = [{ type: 'hq', x: hq.x, y: hq.y, level: 1 }];
  s.buildings = s.buildings.filter(b => b !== hq);
  s.raids = [{ by: 'x', buildings: 1, gold: 0, chicken: 0, emerald: 0 }];
  assert.equal(applyAction(s, { action: 'rebuild' }, T).ok, true);
  assert.equal(s.ruins.length, 0);
  assert.equal(applyAction(s, { action: 'clearRaids' }, T).ok, true);
  assert.deepEqual(s.raids, []);
});

test('client action shapes for training are checked', () => {
  assert.deepEqual(parseAction({ action: 'scoutAttack' }), { action: 'scoutAttack' });
  assert.deepEqual(parseAction({ action: 'rebuild' }), { action: 'rebuild' });
  assert.deepEqual(parseAction({ action: 'clearRaids' }), { action: 'clearRaids' });
  assert.deepEqual(parseAction({ action: 'train', kind: 'croco' }), { action: 'train', kind: 'croco' });
  assert.equal(parseAction({ action: 'train', kind: 'dragonKing' }), null); // not a troop
  assert.equal(parseAction({ action: 'cancelTroop', index: -1 }), null);
  assert.deepEqual(parseAction({ action: 'search' }), { action: 'search' });
});

test('deploying a troop takes it from the army, and only when the player has one', () => {
  const s = rich();
  s.troops = { croco: 1 };
  assert.equal(applyAction(s, { action: 'deploy', kind: 'croco' }, T).ok, true);
  assert.equal(s.troops.croco, 0);
  assert.equal(applyAction(s, { action: 'deploy', kind: 'croco' }, T).ok, false); // none left
  assert.deepEqual(parseAction({ action: 'deploy', kind: 'croco' }), { action: 'deploy', kind: 'croco' });
  assert.equal(parseAction({ action: 'deploy', kind: 'nope' }), null);
});

test('a goblin base rests four hours after an attack, and its battle end counts once', () => {
  const s = rich();
  const base = GOBLIN_BASES[0];
  const huge = { gold: 1e9, chicken: 1e9, emerald: 1e9 };
  assert.equal(applyAction(s, { action: 'goblinAttack', id: base.id }, T).ok, true);
  assert.equal(applyAction(s, { action: 'goblinAttack', id: base.id }, T + 1000).ok, false); // resting
  assert.equal(applyAction(s, { action: 'battleEnd', stars: 3, taken: huge, goblinId: base.id }, T).ok, true);
  assert.equal(applyAction(s, { action: 'battleEnd', stars: 3, taken: huge, goblinId: base.id }, T).ok, false); // replayed: no loot
  assert.equal(applyAction(s, { action: 'goblinAttack', id: base.id }, T + 4 * 3600_000 - 1).ok, false); // 4 h not over yet
  assert.equal(applyAction(s, { action: 'goblinAttack', id: base.id }, T + 4 * 3600_000).ok, true); // back after four hours
  assert.equal(applyAction(s, { action: 'goblinAttack', id: 'nope' }, T).ok, false); // unknown base
});

test('a battle gives at most the loot of its base, and a goblin base needs an attack started first', () => {
  const s = newSave(T); // empty stock: the storage cap then leaves room for the loot
  const base = GOBLIN_BASES[0];
  const gold = s.gold;
  const huge = { gold: 1e9, chicken: 1e9, emerald: 1e9 };
  assert.equal(applyAction(s, { action: 'goblinAttack', id: base.id }, T).ok, true);
  assert.equal(applyAction(s, { action: 'battleEnd', stars: 3, taken: huge, goblinId: base.id }, T).ok, true);
  assert.equal(s.gold - gold, base.loot.gold ?? 0); // capped at the base's loot
  assert.equal(s.stars[base.id], 3);
  assert.equal(applyAction(s, { action: 'battleEnd', stars: 0, taken: huge }, T).ok, false); // no searched attack started
  assert.equal(applyAction(s, { action: 'battleEnd', stars: 0, taken: huge, goblinId: 'nope' }, T).ok, false); // unknown base
});
