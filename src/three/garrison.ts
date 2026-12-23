import * as THREE from 'three';
import { TROOPS } from '../data.ts';
import { troop } from './assets.ts';

/** Flaps the wings of a flying model (no-op for others). */
export function flap(model: THREE.Object3D, t: number) {
  const l = model.getObjectByName('wingL'), r = model.getObjectByName('wingR');
  if (l && r) { l.rotation.x = -Math.sin(t * 10) * 0.6; r.rotation.x = Math.sin(t * 10) * 0.6; }
}

/** Fills `group` with the troops of `troops` placed round each camp (x, z: its fire; room: its army places). Troops that fit nowhere are left out. */
export function fillCamps(group: THREE.Group, camps: { x: number; z: number; room: number }[], troops: Record<string, number>, level: (kind: string) => number) {
  group.clear();
  const army = Object.entries(troops).flatMap(([k, n]) => Array<string>(n).fill(k));
  for (const c of camps) {
    const here: string[] = [];
    for (let used = 0; army.length && used + TROOPS[army[0]].space <= c.room; used += TROOPS[here.at(-1)!].space) here.push(army.shift()!);
    const loops = Math.ceil(here.length / 18); // up to 18 walkers per loop
    here.forEach((kind, i) => {
      const m = troop(kind, level(kind));
      m.scale.setScalar(0.8);
      // evenly spaced on concentric loops around the fire; each loop turns as one, so walkers never collide
      m.userData = { cx: c.x, cz: c.z, a: (2 * Math.PI * Math.floor(i / loops)) / Math.ceil(here.length / loops), r: 1.1 - (i % loops) * 0.3, fly: TROOPS[kind].flying };
      group.add(m);
    });
  }
}

/** Walks every troop of a garrison round its camp; flyers circle above it. */
export function walkGarrison(group: THREE.Group, t: number) {
  for (const [i, m] of group.children.entries()) {
    const { cx, cz, a, r } = m.userData, ang = a + t * 0.4;
    const fly = m.userData.fly;
    m.position.set(cx + Math.cos(ang) * r, fly ? 1.3 + Math.sin(t * 3 + i) * 0.1 : Math.abs(Math.sin(t * 10 + i * 1.7)) * 0.06, cz + Math.sin(ang) * r);
    if (fly) flap(m, t + i);
    m.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang)); // face the walking direction
  }
}
