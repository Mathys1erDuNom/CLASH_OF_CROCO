import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyAction, battleTooFast, parseAction } from './actions.ts';
import { canPlace, finishRaid, newSave, startRaid, type Save } from '../src/economy.ts';
import { replayBattle } from '../src/combat.ts';
import { GOBLIN_BASES, GRID, RESOURCES, TROOPS } from '../src/data.ts';

const T = 1_000_000;

test('a battle report cannot come before its steps ran in real time', () => {
  const full = 2702 * (1 / 30) * 1000; // a whole 90 s battle, in ms
  assert.equal(battleTooFast(T, 2702, T + full), false);
  assert.equal(battleTooFast(T, 2702, T + full - 500), false); // slack for network and timers
  assert.equal(battleTooFast(T, 2702, T + 10_000), true); // a 90 s battle reported after 10 s
  assert.equal(battleTooFast(T, 0, T), false); // an empty battle is always fine
});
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

const FULL = 2700; // steps of a whole battle (90 s at 1/30 s)
const drop = (kind: string) => ({ kind, x: 1, y: 1, level: 1, at: 0 });

test('a goblin base rests four hours after an attack, and its battle end counts once', () => {
  const s = rich();
  s.troops = { croco: 5 };
  const base = GOBLIN_BASES[0];
  assert.equal(applyAction(s, { action: 'goblinAttack', id: base.id }, T).ok, true);
  assert.equal(applyAction(s, { action: 'goblinAttack', id: base.id }, T + 1000).ok, false); // resting
  assert.equal(applyAction(s, { action: 'battleEnd', deploys: [], steps: FULL, goblinId: base.id }, T).ok, false); // no troop deployed: no battle
  assert.equal(applyAction(s, { action: 'deploy', kind: 'croco' }, T).ok, true);
  assert.equal(applyAction(s, { action: 'battleEnd', deploys: [drop('croco')], steps: FULL, goblinId: base.id }, T).ok, true);
  assert.equal(applyAction(s, { action: 'battleEnd', deploys: [drop('croco')], steps: FULL, goblinId: base.id }, T).ok, false); // replayed: no loot
  assert.equal(applyAction(s, { action: 'goblinAttack', id: base.id }, T + 4 * 3600_000 - 1).ok, false); // 4 h not over yet
  assert.equal(applyAction(s, { action: 'goblinAttack', id: base.id }, T + 4 * 3600_000).ok, true); // back after four hours
  assert.equal(applyAction(s, { action: 'goblinAttack', id: 'nope' }, T).ok, false); // unknown base
});

test('a battle gives at most the loot of its base, the server plays it, and the client cannot send loot or stars', () => {
  const s = newSave(T); // empty stock: the storage cap then leaves room for the loot
  s.troops = { croco: 5 };
  const base = GOBLIN_BASES[0];
  const gold = s.gold;
  assert.equal(applyAction(s, { action: 'goblinAttack', id: base.id }, T).ok, true);
  assert.equal(applyAction(s, { action: 'deploy', kind: 'croco' }, T).ok, true);
  assert.equal(applyAction(s, { action: 'battleEnd', deploys: [drop('croco')], steps: FULL, goblinId: base.id }, T).ok, true);
  assert.ok(s.gold - gold <= (base.loot.gold ?? 0)); // capped at the base's loot
  assert.ok((s.stars[base.id] ?? 0) <= 3);
  assert.equal(applyAction(s, { action: 'battleEnd', deploys: [], steps: FULL }, T).ok, false); // no searched attack started
  assert.equal(applyAction(s, { action: 'battleEnd', deploys: [], steps: FULL, goblinId: 'nope' }, T).ok, false); // unknown base
  // the client's own loot and stars are not read: only the drops and the steps are
  const parsed = parseAction({ action: 'battleEnd', deploys: [], steps: 10, stars: 3, taken: { gold: 1e9 } }) as Record<string, unknown>;
  assert.equal(parsed.taken, undefined);
  assert.equal(parsed.stars, undefined);
  assert.equal(parseAction({ action: 'battleEnd', deploys: [], steps: 1e9 }), null); // longer than a battle
  assert.equal(parseAction({ action: 'battleEnd', deploys: [{ kind: 'nope', x: 1, y: 1, at: 0 }], steps: 10 }), null); // unknown troop
});

test('a battle replayed from its seed and drops gives the same result every time', () => {
  const base = GOBLIN_BASES[0];
  const drops = [drop('croco'), { kind: 'croco', x: 1, y: 3, level: 1, at: 30 }];
  const a = replayBattle(base.buildings, base.loot, 42, drops, 900);
  const b = replayBattle(base.buildings, base.loot, 42, drops, 900);
  assert.equal(a.stars(), b.stars());
  assert.equal(a.destruction(), b.destruction());
  for (const r of RESOURCES) assert.equal(a.taken(r), b.taken(r));
});

test('a raid is replayed by the server: the victim loses what the battle took, and the attacker gets it', () => {
  const victim = newSave(T); // 250 gold and 250 chicken: the attacker sees and can take half of each
  const attacker = newSave(T);
  attacker.troops = { croco: 1 };
  const fight = startRaid(attacker, 'v', victim, T);
  assert.ok(fight);
  assert.equal(fight.loot.gold, 125);
  assert.equal(applyAction(attacker, { action: 'deploy', kind: 'croco' }, T).ok, true);
  assert.deepEqual(attacker.fielded, [{ kind: 'croco', level: 1 }]);
  const before = attacker.gold;
  assert.ok(finishRaid(attacker, victim, [{ kind: 'croco', x: 0, y: 0, at: 0 }], 300, 'Attaquant', 'uid-a', T + 1000));
  assert.equal(attacker.raid, null);
  assert.deepEqual(attacker.fielded, []);
  const lost = 250 - victim.gold;
  assert.ok(lost <= 125); // never more than half
  assert.equal(attacker.gold - before, lost); // what the victim lost is what the attacker got
  assert.ok((victim.raidShieldUntil ?? 0) > T + 1000);
  const rec = victim.history.at(-1)!; // the victim keeps the attack in its history
  assert.deepEqual({ by: rec.by, byUid: rec.byUid, troops: rec.troops, gold: rec.gold, at: rec.at }, { by: 'Attaquant', byUid: 'uid-a', troops: { croco: 1 }, gold: lost, at: T + 1000 });
});

test('a raid is refused, and the victim keeps everything, when the drops were not sent or the village is protected', () => {
  const victim = newSave(T);
  const before = JSON.stringify(victim);
  const noTroop = newSave(T);
  noTroop.troops = {};
  assert.equal(startRaid(noTroop, 'v', victim, T), null); // no troop to attack with
  const protectedVictim = { ...newSave(T), raidShieldUntil: T + 1000 };
  const attacker = newSave(T);
  attacker.troops = { croco: 1 };
  assert.equal(startRaid(attacker, 'v', protectedVictim, T), null);

  startRaid(attacker, 'v', victim, T);
  assert.equal(finishRaid(attacker, victim, [{ kind: 'croco', x: 0, y: 0, at: 0 }], 300, 'x', 'x', T), null); // no troop was sent
  assert.equal(attacker.raid, null); // the attack is over either way
  assert.equal(JSON.stringify(victim), before);
});

test('a base with a building in ruins cannot be attacked, its save is left alone', () => {
  const victim = newSave(T);
  victim.ruins = [{ type: 'hq', x: 0, y: 0, level: 1 }];
  const attacker = newSave(T);
  attacker.troops = { croco: 1 };
  assert.equal(startRaid(attacker, 'v', victim, T), null);
  assert.ok(!attacker.raid);
});
