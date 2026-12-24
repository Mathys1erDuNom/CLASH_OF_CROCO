import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isValidSave, keepServerFields, withoutSecrets } from './saveSchema.ts';
import { newSave } from '../src/economy.ts';

const fresh = () => JSON.parse(JSON.stringify(newSave(1_000_000))) as Record<string, any>;

test('the battle seed of a raid never leaves the server', () => {
  const s = { ...fresh(), raid: { uid: 'v', layout: [], loot: {}, seed: 12345 } };
  const out = withoutSecrets(s);
  assert.equal('seed' in out.raid, false);
  assert.equal(out.raid.uid, 'v'); // the rest of the raid stays
  assert.equal(s.raid.seed, 12345); // the stored save is not touched
  assert.ok(!withoutSecrets(fresh()).raid); // no raid: nothing to remove
});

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

test('names inherited from Object.prototype are not known troops or buildings', () => {
  for (const name of ['constructor', '__proto__', 'toString', 'hasOwnProperty']) {
    const troop = fresh(); troop.troops = JSON.parse(`{"${name}": 1}`);
    assert.equal(isValidSave(troop), false, `troop ${name}`);
    const building = fresh(); building.buildings[0].type = name;
    assert.equal(isValidSave(building), false, `building ${name}`);
  }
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

test('an attack, a search result, a battle count and stars are never taken from the client', () => {
  const forged = { ...fresh(), attack: { loot: { gold: 1e9 } }, scouted: { baseId: 'x', loot: { gold: 1e9 } }, fielded: 9, stars: { camp: 3 } };
  const kept = keepServerFields(forged, { attack: null, scouted: null, fielded: 0, stars: {} }) as any;
  assert.equal(kept.attack, null);
  assert.equal(kept.scouted, null);
  assert.equal(kept.fielded, 0);
  assert.deepEqual(kept.stars, {});
});

test('the raid being attacked is kept from the client too: a client cannot choose the layout or the seed', () => {
  const sent = { ...fresh(), raid: { uid: 'x', layout: [], loot: { gold: 1e9 }, seed: 1 } };
  const stored = { uid: 'v', layout: [{ type: 'hq', x: 1, y: 1 }], loot: { gold: 10 }, seed: 7 };
  assert.deepEqual((keepServerFields(sent, { raid: stored }) as any).raid, stored);
});
