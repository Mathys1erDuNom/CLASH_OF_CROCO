// Pure battle simulation (no Phaser), positions in tiles.
import { BUILDINGS, GRID, RESOURCES, TROOPS, type Placement, type Res, type TroopDef } from './data.ts';

export interface Struct {
  id: number; type: string; level: number; x: number; y: number; size: number;
  cx: number; cy: number; hp: number; maxHp: number; targetId: number | null;
  stock: number; // part of the base's stored gold or chicken that this storage holds
  held: number; // what this mine or farm holds (uncollected production): stolen when it is destroyed
  ref: number | null; // the building's id in its owner's save
  reload: number; // seconds until its next shot
}
export interface Unit {
  id: number; kind: string; x: number; y: number; level: number; hp: number; maxHp: number; dps: number; targetId: number | null; cooldown: number; stuck: number; // seconds a spinner has been blocked on its way to its spot
  wp: { x: number; y: number } | null; // wandering units: the spot they fly to next
  owner: number | null; // the summoner, for summoned troops
  summonCd: number; // seconds until a summoner raises its next troop
}

const TROOP_SPACING = 0.7; // tiles between two freshly dropped troops
export const BATTLE_DT = 1 / 30; // fixed simulation step: the server replays a battle with the same steps
export const BATTLE_DURATION = 90; // seconds
/** A troop dropped before simulation step `at` (0-based). */
export interface Drop { kind: string; x: number; y: number; level: number; at: number }
/** Seeded random numbers (mulberry32): the same seed gives the same battle on the client and on the server. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Plays a whole battle from its layout, stock, seed and drops: the server uses it to decide the loot and stars. Drops the game refuses (on a building) are skipped. */
export function replayBattle(layout: Placement[], stock: Partial<Record<Res, number>>, seed: number, drops: Drop[], steps: number): Battle {
  const b = new Battle(layout, stock, seeded(seed));
  const sorted = [...drops].sort((p, q) => p.at - q.at);
  let next = 0;
  for (let i = 0; i < steps; i++) {
    for (; next < sorted.length && sorted[next].at === i; next++) if (b.canDeploy(sorted[next].x, sorted[next].y)) b.deploy(sorted[next].kind, sorted[next].x, sorted[next].y, sorted[next].level);
    b.step(BATTLE_DT);
  }
  return b;
}

export class Battle {
  structs: Struct[];
  units: Unit[] = [];
  time = 0;
  drops: { x: number; y: number }[] = []; // bombs dropped since the view last looked (it draws them)
  hearts: { from: { x: number; y: number }; to: { x: number; y: number } }[] = []; // hearts sent by healers, drawn by the view
  private healsInFlight: { target: Unit; amount: number; at: number }[] = []; // heals that land when their heart arrives
  private nextId = 1000;
  private rng: () => number;

  /** stock: the gold and chicken stored in the base, split evenly between its storages (or its mines and farms if it has none). rng: the random numbers of the bombers' flights. */
  constructor(layout: Placement[], stock: Partial<Record<Res, number>> = {}, rng: () => number = Math.random) {
    this.rng = rng;
    this.structs = layout.map((p, i) => {
      const d = BUILDINGS[p.type], level = p.level ?? 1, hp = d.levels[level - 1].hp;
      return { id: i, type: p.type, level, x: p.x, y: p.y, size: d.size, cx: p.x + d.size / 2, cy: p.y + d.size / 2, hp, maxHp: hp, targetId: null, stock: 0, held: p.held ?? 0, ref: p.ref ?? null, reload: d.reload ?? 0.5 }; // the first shot comes after one reload, like the view
    });
    for (const res of RESOURCES) {
      const stores = this.structs.filter(s => BUILDINGS[s.type].store === res);
      const holders = stores.length ? stores : this.structs.filter(s => BUILDINGS[s.type].res === res);
      const total = Math.floor(stock[res] ?? 0);
      holders.forEach((s, i) => { s.stock = Math.floor(total / holders.length) + (i === 0 ? total % holders.length : 0); });
    }
  }

  /** Everything the base holds in a resource (storage stock plus what its mines and farms hold). */
  total(res: Res): number {
    return this.structs.filter(s => holds(s, res)).reduce((n, s) => n + s.stock + s.held, 0);
  }

  /** What has been stolen so far: each storage, mine or farm gives up its contents in step with the hp it has lost. */
  taken(res: Res): number {
    return Math.floor(this.structs.filter(s => holds(s, res)).reduce((n, s) => n + (s.stock + s.held) * lostShare(s), 0));
  }

  /** Stored stock (not mine or farm contents) stolen so far: this is what leaves the owner's storage. */
  stockTaken(res: Res): number {
    return Math.floor(this.structs.filter(s => holds(s, res)).reduce((n, s) => n + s.stock * lostShare(s), 0));
  }

  /** What is still in the base: the total minus what has been stolen. */
  left(res: Res): number {
    return this.total(res) - this.taken(res);
  }

  /** Ids (in the owner's save) of the buildings destroyed in this attack. */
  destroyedRefs(): number[] {
    return this.structs.filter(s => s.hp <= 0 && s.ref !== null).map(s => s.ref!);
  }

  /** Troops may not be dropped on or right next to a building. */
  canDeploy(x: number, y: number): boolean {
    return this.structs.every(s => s.hp <= 0 || x < s.x - 1 || x > s.x + s.size + 1 || y < s.y - 1 || y > s.y + s.size + 1);
  }

  /** A summoner raises one of its troops every few seconds, up to its limit. */
  summon(u: Unit, sm: { kind: string; every: number; count: number; max: number }, dt: number) {
    if ((u.summonCd -= dt) > 0) return;
    u.summonCd = sm.every;
    const room = sm.max - this.units.filter(a => a.owner === u.id && a.hp > 0).length;
    for (let i = 0; i < Math.min(sm.count, room); i++) this.deploy(sm.kind, u.x + 1, u.y + (i - (sm.count - 1) / 2) * 0.35, u.level, u.id); // a row in front of it; skeletons are as strong as their summoner
  }

  deploy(kind: string, x: number, y: number, level = 1, owner: number | null = null): Unit {
    const st = TROOPS[kind].levels[level - 1];
    const u: Unit = { id: this.nextId++, kind, x, y, level, hp: st.hp, maxHp: st.hp, dps: st.dps, targetId: null, cooldown: 0, stuck: 0, wp: null, owner, summonCd: TROOPS[kind].summons?.every ?? 0 };
    this.units.push(u);
    return u;
  }

  alive<T extends { hp: number }>(list: T[]) { return list.filter(e => e.hp > 0); }

  /** Ground troops never walk into a building: they take the free direction closest to the wanted one. A troop keeps a
   *  margin of 0.3 tiles from every footprint, so gaps wider than 0.6 tiles can be walked through. */
  private walk(u: Unit, angle: number, dist: number, structs: Struct[]) {
    const living = structs.filter(s => s.hp > 0);
    const gap = (x: number, y: number) => Math.min(0.3, ...living.map(s => edgeDist({ x, y }, s))); // capped at the margin
    const now = gap(u.x, u.y); // a troop already squeezed into a margin may only move away from the building
    for (const turn of [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2.2, -2.2, Math.PI]) {
      const a = angle + turn, x = u.x + Math.cos(a) * dist, y = u.y + Math.sin(a) * dist;
      if (gap(x, y) >= Math.min(0.3, now) - 0.02) { u.x = x; u.y = y; return; } // the small tolerance lets a troop slide along a wall
    }
  }

  /** The healer: keeps the most hurt troop of its army as its target, flies to it and sends a heart every hitEvery seconds. */
  private heal(u: Unit, d: TroopDef, amount: number, dt: number) {
    let t = this.units.find(a => a.id === u.targetId && a.hp > 0 && a.hp < a.maxHp);
    if (!t) { // one target at a time: the lowest share of hp, kept until it is full or dead
      t = this.units.filter(a => a !== u && a.hp > 0 && a.hp < a.maxHp).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      u.targetId = t?.id ?? null;
    }
    if (!t) return;
    const dist = Math.hypot(t.x - u.x, t.y - u.y);
    if (dist > d.range) { const move = Math.min(d.speed * dt, dist); u.x += ((t.x - u.x) / dist) * move; u.y += ((t.y - u.y) / dist) * move; return; }
    u.cooldown -= dt;
    if (u.cooldown > 1e-6) return;
    u.cooldown = d.hitEvery;
    this.hearts.push({ from: { x: u.x, y: u.y }, to: { x: t.x, y: t.y } });
    // the heal lands when the heart arrives; same travel time as the view draws it (0.15 s + 0.06 s per tile)
    this.healsInFlight.push({ target: t, amount, at: this.time + 0.15 + dist * 0.06 });
  }

  /** The bomber: flies to random spots near the buildings, and drops a bomb whenever it is over one. */
  private bomb(u: Unit, d: TroopDef, structs: Struct[], dt: number) {
    if (!structs.length) return;
    if (!u.wp || Math.hypot(u.wp.x - u.x, u.wp.y - u.y) < 0.2) {
      const s = structs[Math.floor(this.rng() * structs.length)], pad = 2; // spots up to 2 tiles around a building
      const near = (v: number) => Math.min(GRID - 1, Math.max(0, v));
      u.wp = { x: near(s.x - pad + this.rng() * (s.size + 2 * pad)), y: near(s.y - pad + this.rng() * (s.size + 2 * pad)) };
    }
    const dx = u.wp.x - u.x, dy = u.wp.y - u.y, len = Math.hypot(dx, dy);
    const move = Math.min(d.speed * dt, len);
    if (len > 1e-6) { u.x += (dx / len) * move; u.y += (dy / len) * move; }
    u.cooldown -= dt;
    if (u.cooldown <= 0 && structs.some(s => edgeDist(u, s) <= 0.5)) { // over a building: bomb
      u.cooldown = d.hitEvery;
      this.drops.push({ x: u.x, y: u.y });
      const dmg = u.dps * d.hitEvery;
      for (const s of structs) if (s.hp > 0 && edgeDist(u, s) <= (d.splash ?? 0)) s.hp -= dmg; // every building in the blast takes the damage
    }
  }

  step(dt: number) {
    this.time += dt;
    for (const h of this.healsInFlight) if (h.at <= this.time && h.target.hp > 0) h.target.hp = Math.min(h.target.maxHp, h.target.hp + h.amount);
    this.healsInFlight = this.healsInFlight.filter(h => h.at > this.time);
    const structs = this.alive(this.structs);
    const units = this.alive(this.units);

    for (const u of units) {
      const d = TROOPS[u.kind];
      if (d.summons) this.summon(u, d.summons, dt);
      const heal = d.levels[u.level - 1].heal;
      if (heal) { this.heal(u, d, heal, dt); continue; }
      if (d.wanders) { this.bomb(u, d, structs, dt); continue; }
      let t = structs.find(s => s.id === u.targetId && s.hp > 0);
      if (!t) {
        const fav = structs.filter(s => d.prefers === 'defense' ? BUILDINGS[s.type].defense : d.prefers === 'resource' && (BUILDINGS[s.type].res || BUILDINGS[s.type].store));
        t = nearest(fav.length ? fav : structs, s => edgeDist(u, s));
        u.targetId = t?.id ?? null;
      }
      if (!t) continue;
      u.cooldown -= dt;
      const stand = d.spins ? bestSpot(u, t, structs, d.splash ?? 0, d.range, units.filter(v => v !== u && v.kind === u.kind)) : undefined; // where its blow reaches the most buildings
      const onSpot = !stand || Math.hypot(stand.x - u.x, stand.y - u.y) < 0.3 || u.stuck > 0.5; // stuck behind a building: it fights from where it is
      if (edgeDist(u, t) <= d.range && onSpot) {
        if (u.cooldown > 1e-6) continue; // still reloading (tolerance for float steps)
        u.cooldown += d.hitEvery;
        if (u.cooldown < 0) u.cooldown = d.hitEvery; // first hit after walking: no burst of stored hits
        const dmg = u.dps * d.hitEvery * (BUILDINGS[t.type].res ? d.resourceBonus ?? 1 : 1);
        const hit = d.splash ? structs.filter(s => s.hp > 0 && edgeDist(d.spins ? u : { x: t.cx, y: t.cy }, s) <= d.splash!) : [t]; // area damage around the target (or around a spinner)
        for (const s of hit) s.hp -= dmg;
      }
      else {
        const gx = stand ? stand.x : t.cx, gy = stand ? stand.y : t.cy;
        const dx = gx - u.x, dy = gy - u.y, len = Math.hypot(dx, dy) || 1e-9;
        const move = Math.min(d.speed * dt, len), px = u.x, py = u.y;
        if (d.flying) { u.x += (dx / len) * move; u.y += (dy / len) * move; } // flyers pass over buildings
        else this.walk(u, Math.atan2(dy, dx), move, structs);
        if (stand) u.stuck = Math.hypot(u.x - px, u.y - py) < 0.01 ? u.stuck + dt : 0;
      }
    }

    for (const s of structs) {
      const { dps, range } = BUILDINGS[s.type].levels[s.level - 1];
      if (!dps || !range || s.hp <= 0) continue;
      const air = BUILDINGS[s.type].hitsAir;
      const airOnly = BUILDINGS[s.type].airOnly;
      const inRange = units.filter(u => u.hp > 0 && (TROOPS[u.kind].flying ? air : !airOnly) && Math.hypot(u.x - s.cx, u.y - s.cy) <= range);
      let t = inRange.find(u => u.id === s.targetId);
      if (!t) t = nearest(inRange, u => Math.hypot(u.x - s.cx, u.y - s.cy));
      s.targetId = t?.id ?? null;
      s.reload -= dt;
      if (t && s.reload <= 0) { // a defence hits in shots, not continuously: each shot does dps × its reload
        const reload = BUILDINGS[s.type].reload ?? 0.5, radius = BUILDINGS[s.type].splash; s.reload = reload;
        for (const u of radius ? inRange.filter(u => Math.hypot(u.x - t.x, u.y - t.y) <= radius) : [t]) u.hp -= dps * reload; // area defences (mortar) hit every troop near the target
      }
    }

    // troops that overlap push each other apart, so none can stay stacked on another
    for (let i = 0; i < units.length; i++) for (let j = i + 1; j < units.length; j++) {
      const a = units[i], b = units[j];
      let dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
      if (len >= TROOP_SPACING) continue;
      if (len < 1e-6) { dx = 1; dy = 0; len = 1; } // same point: split sideways
      const push = (TROOP_SPACING - len) / 2;
      a.x -= (dx / len) * push; a.y -= (dy / len) * push;
      b.x += (dx / len) * push; b.y += (dy / len) * push;
    }
  }

  destruction(): number {
    return Math.round((100 * this.structs.filter(s => s.hp <= 0).length) / this.structs.length);
  }

  stars(): number {
    const pct = this.destruction();
    const hqDown = this.structs.some(s => s.type === 'hq' && s.hp <= 0);
    return (pct >= 50 ? 1 : 0) + (hqDown ? 1 : 0) + (pct === 100 ? 1 : 0);
  }

}

/** Share of a building's contents already stolen: its lost hp over its max hp. */
const lostShare = (s: Struct) => 1 - Math.max(0, s.hp) / s.maxHp;

/** A mine, farm or storage that holds this resource. */
function holds(s: Struct, res: Res): boolean {
  return BUILDINGS[s.type].res === res || BUILDINGS[s.type].store === res;
}

export function edgeDist(u: { x: number; y: number }, s: Struct): number {
  const dx = Math.max(s.x - u.x, 0, u.x - (s.x + s.size));
  const dy = Math.max(s.y - u.y, 0, u.y - (s.y + s.size));
  return Math.hypot(dx, dy);
}

/** Where a spinning troop stands: a free spot in reach of its target from which its blow reaches the most buildings; ties go to the spot nearest the troop. Spots already taken by another spinner come last, so a group spreads out instead of piling on one spot and circling. */
function bestSpot(u: { x: number; y: number }, t: Struct, structs: Struct[], splash: number, range: number, others: { x: number; y: number }[]): { x: number; y: number } {
  let best = { x: t.cx, y: t.cy }, bestN = -1, bestD = Infinity, bestTaken = true;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, r = t.size / 2 + range * 0.8;
    const p = { x: t.cx + Math.cos(a) * r, y: t.cy + Math.sin(a) * r };
    if (structs.some(s => s.hp > 0 && edgeDist(p, s) < 0.2)) continue; // not inside another building
    const taken = others.some(o => Math.hypot(o.x - p.x, o.y - p.y) < TROOP_SPACING);
    const n = structs.filter(s => s.hp > 0 && edgeDist(p, s) <= splash).length, d = Math.hypot(p.x - u.x, p.y - u.y);
    const better = taken !== bestTaken ? !taken : n > bestN || (n === bestN && d < bestD);
    if (better) { best = p; bestN = n; bestD = d; bestTaken = taken; }
  }
  return best;
}

function nearest<T>(list: T[], dist: (e: T) => number): T | undefined {
  let best: T | undefined, bd = Infinity;
  for (const e of list) { const d = dist(e); if (d < bd) { bd = d; best = e; } }
  return best;
}
