import { test } from 'node:test';
import assert from 'node:assert/strict';
import { joinSave, splitSave } from './pgStore.ts';
import { newSave, type Save } from '../src/economy.ts';

// Values the tables cannot hold as they are (undefined, non-JSON) are not in a save, so a JSON round trip is what the database does too.
const viaTables = (s: Save) => joinSave(JSON.parse(JSON.stringify(splitSave(s))));

test('a new save comes back unchanged from the tables', () => {
  const s = newSave(1_000_000);
  assert.deepEqual(viaTables(s), s);
});

test('a village with troops, ruins, raids and battle state comes back unchanged', () => {
  const s: Save = { ...newSave(1_000_000), gold: 1234, chicken: 56, emerald: 7,
    troops: { croco: 3, crocoSarbacane: 0 }, troopLevel: { croco: 2 }, unlockedTroops: ['croco', 'crocoSarbacane'],
    ruins: [{ type: 'camp', x: 3, y: 4, level: 2 }], raids: [{ by: 'Ana', buildings: 2, gold: 100, chicken: 0, emerald: 1 }],
    stars: { gob1: 3 }, baseCooldown: { gob1: 1_900_000_000_000 }, raidShieldUntil: 1_900_000_000_000, goblinAttack: null,
    queue: [{ kind: 'croco', doneAt: 1_900_000_000_000 }], nextId: 9, history: [] };
  assert.deepEqual(viaTables(s), s);
});

test('the attacks come back with their attacker, troops and loot, in order', () => {
  const s = newSave(1_000_000);
  s.history = [
    { at: 1_000_000, byUid: 'u1', by: 'Ana', stars: 2, pct: 60, troops: { croco: 3, crocoSarbacane: 1 }, gold: 100, chicken: 5, emerald: 1 },
    { at: 1_000_500, byUid: 'u2', by: 'Bo', stars: 0, pct: 0, troops: { croco: 1 }, gold: 0, chicken: 0, emerald: 0 },
  ];
  assert.deepEqual(viaTables(s).history, s.history);
});

test('the rows keep the order of the buildings, the ruins, the raids and the unlocks', () => {
  const s = newSave(1_000_000);
  s.unlockedTroops = ['b', 'a', 'c'];
  s.raids = [{ by: 'x', buildings: 1, gold: 1, chicken: 1, emerald: 0 }, { by: 'y', buildings: 2, gold: 2, chicken: 2, emerald: 0 }];
  const back = viaTables(s);
  assert.deepEqual(back.unlockedTroops, ['b', 'a', 'c']);
  assert.deepEqual(back.raids.map(r => r.by), ['x', 'y']);
  assert.deepEqual(back.buildings.map(b => b.id), s.buildings.map(b => b.id));
});
