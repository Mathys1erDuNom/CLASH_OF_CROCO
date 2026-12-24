// Village actions run by the server: the client sends what the player wants, the server checks the rules and changes the save.
import { BUILDINGS, GRID, RESOURCES, TROOPS } from '../src/data.ts';
import { BATTLE_DT, BATTLE_DURATION } from '../src/combat.ts';
import { finishBattle, troopLevel, addTroopsToQueue, cancelTroop, centreBase, collect, dismissTroop, moveBuilding, placeBuilding, rebuild, searchBase, startGoblinAttack, startScoutedAttack, tick, unlockTroop, upgrade, upgradeTroop, type Save, type VillageAction } from '../src/economy.ts';

const int = (n: unknown, min: number, max: number) => Number.isInteger(n) && (n as number) >= min && (n as number) <= max;
/** A battle report sent before its steps could have run in real time was not played by a client (1 s of slack for network and timers). */
export const battleTooFast = (startedAt: number, steps: number, now: number) => now - startedAt < steps * BATTLE_DT * 1000 - 1000;
const troopKind = (k: unknown) => typeof k === 'string' && Object.hasOwn(TROOPS, k);
// Summon-only troops are never trained, unlocked or researched by the player (the client does not offer them either).
const playerTroop = (k: string) => !TROOPS[k].summonOnly;
const MAX_STEPS = Math.ceil(BATTLE_DURATION / BATTLE_DT) + 2; // a battle lasts at most this many steps
const MAX_DROPS = 300;
const onGrid = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= GRID;

/** Checks the shape of a client's action. The rules (cost, room, workers) are checked when it runs. */
export function parseAction(b: unknown): VillageAction | null {
  if (!b || typeof b !== 'object') return null;
  const a = b as Record<string, unknown>;
  if (a.action === 'collectAll' || a.action === 'search' || a.action === 'scoutAttack' || a.action === 'rebuild' || a.action === 'clearRaids' || a.action === 'centre') return { action: a.action };
  if ((a.action === 'collect' || a.action === 'upgrade') && int(a.id, 1, 1e9)) return { action: a.action, id: a.id as number };
  if (a.action === 'place' && typeof a.building === 'string' && Object.hasOwn(BUILDINGS, a.building) && int(a.x, 0, GRID - 1) && int(a.y, 0, GRID - 1))
    return { action: 'place', building: a.building, x: a.x as number, y: a.y as number };
  if (a.action === 'move' && int(a.id, 1, 1e9) && int(a.x, 0, GRID - 1) && int(a.y, 0, GRID - 1))
    return { action: 'move', id: a.id as number, x: a.x as number, y: a.y as number };
  if ((a.action === 'train' || a.action === 'unlock' || a.action === 'dismiss' || a.action === 'troopUp' || a.action === 'deploy') && troopKind(a.kind)) return { action: a.action, kind: a.kind as string };
  if (a.action === 'battleEnd' && int(a.steps, 0, MAX_STEPS) && Array.isArray(a.deploys) && a.deploys.length <= MAX_DROPS && (a.goblinId === undefined || typeof a.goblinId === 'string')) {
    const deploys = a.deploys.map(d => {
      const x = d as Record<string, unknown>;
      return troopKind(x.kind) && playerTroop(x.kind as string) && onGrid(x.x) && onGrid(x.y) && int(x.at, 0, a.steps as number)
        ? { kind: x.kind as string, x: x.x as number, y: x.y as number, at: x.at as number } : null;
    });
    if (deploys.some(d => !d)) return null;
    return { action: 'battleEnd', deploys: deploys as { kind: string; x: number; y: number; at: number }[], steps: a.steps as number, goblinId: a.goblinId as string | undefined };
  }
  if (a.action === 'cancelTroop' && int(a.index, 0, 1e4)) return { action: 'cancelTroop', index: a.index as number };
  if (a.action === 'goblinAttack' && typeof a.id === 'string') return { action: 'goblinAttack', id: a.id };
  return null;
}

/** Runs the action on the save. `got` gives what each building collected (building id -> amount). `ok` is false when the rules refuse it. */
export function applyAction(s: Save, a: VillageAction, now: number): { ok: boolean; got: Record<number, number> } {
  const got: Record<number, number> = {};
  tick(s, now); // finished training, research and unlocks count before the rules are checked
  if ('kind' in a && !playerTroop(a.kind)) return { ok: false, got };
  if (a.action === 'place') return { ok: placeBuilding(s, a.building, a.x, a.y, now), got };
  if (a.action === 'collectAll') {
    for (const b of s.buildings) { const n = collect(s, b, now); if (n) got[b.id] = n; }
    return { ok: true, got };
  }
  if (a.action === 'train') return { ok: addTroopsToQueue(s, a.kind, now), got };
  if (a.action === 'unlock') return { ok: unlockTroop(s, a.kind, now), got };
  if (a.action === 'dismiss') return { ok: dismissTroop(s, a.kind, now), got };
  if (a.action === 'troopUp') return { ok: upgradeTroop(s, a.kind, now), got };
  if (a.action === 'deploy') {
    if (!s.troops[a.kind]) return { ok: false, got };
    s.troops[a.kind]--;
    if (s.attack || s.goblinAttack || s.raid) s.fielded = [...(s.fielded ?? []), { kind: a.kind, level: troopLevel(s, a.kind) }]; // only attack troops fight
    return { ok: true, got };
  }
  if (a.action === 'battleEnd') return { ok: finishBattle(s, a.deploys, a.steps, a.goblinId, now), got };
  if (a.action === 'centre') { centreBase(s); return { ok: true, got }; }
  if (a.action === 'cancelTroop') return { ok: cancelTroop(s, a.index, now), got };
  if (a.action === 'search') return { ok: searchBase(s, now), got };
  if (a.action === 'scoutAttack') return { ok: startScoutedAttack(s, now), got };
  if (a.action === 'goblinAttack') return { ok: startGoblinAttack(s, a.id, now), got };
  if (a.action === 'rebuild') { rebuild(s, now); return { ok: true, got }; } // free; the ruins that have no room stay ruins
  if (a.action === 'clearRaids') { s.raids = []; return { ok: true, got }; }
  const b = s.buildings.find(x => x.id === a.id);
  if (!b) return { ok: false, got };
  if (a.action === 'collect') { const n = collect(s, b, now); if (n) got[b.id] = n; return { ok: true, got }; }
  if (a.action === 'upgrade') return { ok: upgrade(s, b, now), got };
  return { ok: moveBuilding(s, b, a.x, a.y), got };
}
