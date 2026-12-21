import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isValidSave, keepServerFields } from './saveSchema.ts';
import { newSave } from '../src/economy.ts';

const fresh = () => JSON.parse(JSON.stringify(newSave(1_000_000))) as Record<string, any>;

test('a new save passes, a corrupted one is refused', () => {
  assert.equal(isValidSave(fresh()), true);
  assert.equal(isValidSave(null), false);
  assert.equal(isValidSave([]), false);
  assert.equal(isValidSave({ ...fresh(), v: 2 }), false);
});

test('resources must be whole, non-negative and bounded', () => {
  for (const bad of [-1, 1.5, 1e10, '100', NaN]) assert.equal(isValidSave({ ...fresh(), gold: bad }), false, String(bad));
});

test('buildings: known type, inside the grid, unique ids, below nextId', () => {
  const unknown = fresh(); unknown.buildings[0].type = 'chateauDor';
  assert.equal(isValidSave(unknown), false);
  const outside = fresh(); outside.buildings[0].x = 999;
  assert.equal(isValidSave(outside), false);
  const dup = fresh(); dup.buildings[1].id = dup.buildings[0].id;
  assert.equal(isValidSave(dup), false);
  const id = fresh(); id.nextId = 1;
  assert.equal(isValidSave(id), false);
  const notArray = fresh(); notArray.buildings = 'x';
  assert.equal(isValidSave(notArray), false);
});

test('troops: only known troops with whole counts', () => {
  assert.equal(isValidSave({ ...fresh(), troops: { croco: 5000000 } }), false);
  assert.equal(isValidSave({ ...fresh(), troops: { notATroop: 1 } }), false);
});

test('an old save without the fields added later is accepted', () => {
  const old = fresh(); delete old.emerald; delete old.raids; delete old.ruins;
  assert.equal(isValidSave(old), true);
});

test('the raid shield is never taken from the client: the stored one is kept, none on a new save', () => {
  const sent = { ...fresh(), raidShieldUntil: 1e15 };
  assert.equal((keepServerFields(sent, { raidShieldUntil: 5 }) as any).raidShieldUntil, 5);
  assert.equal((keepServerFields(sent, null) as any).raidShieldUntil, undefined);
});
