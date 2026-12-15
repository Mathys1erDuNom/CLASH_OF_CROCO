// Original low-poly 3D models built from primitives (no external assets). 1 unit = 1 tile.
// Buildings: origin at the footprint centre on the ground. Troops: face +X.
import * as THREE from 'three';

const mats = new Map<string, THREE.MeshStandardMaterial>();
export function mat(color: number, extra: THREE.MeshStandardMaterialParameters = {}) {
  const key = color + JSON.stringify(extra);
  if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.85, ...extra }));
  return mats.get(key)!;
}

export function mesh(geo: THREE.BufferGeometry, color: number | THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, typeof color === 'number' ? mat(color) : color);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
export const box = (w: number, h: number, d: number, c: number, x = 0, y = 0, z = 0) => mesh(new THREE.BoxGeometry(w, h, d), c, x, y, z);
export const cyl = (rt: number, rb: number, h: number, c: number, x = 0, y = 0, z = 0, seg = 8) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), c, x, y, z);
export const cone = (r: number, h: number, c: number, x = 0, y = 0, z = 0, seg = 8) => mesh(new THREE.ConeGeometry(r, h, seg), c, x, y, z);
export const ball = (r: number, c: number, x = 0, y = 0, z = 0, detail = 1) => mesh(new THREE.IcosahedronGeometry(r, detail), c, x, y, z);
const rot = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => { o.rotation.set(x, y, z); return o; };
const scl = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => { o.scale.set(x, y, z); return o; };

const WOOD = 0x8b6a44, DARK_WOOD = 0x5a4026, DOOR = 0x22160e, STRAW = 0xd9ae55, CROCO = 0x4c9a3f, BELLY = 0xe2d9a0, GOLD = 0xf2c230;
const goldMat = () => mat(GOLD, { emissive: 0x6a4a00, roughness: 0.4, metalness: 0.4 });

function flag(goblin: boolean, x: number, y: number, z: number, h = 1.1) {
  const g = new THREE.Group();
  g.add(cyl(0.03, 0.03, h, DARK_WOOD, 0, h / 2, 0, 5));
  g.add(box(0.5, 0.3, 0.03, goblin ? 0xb3262a : 0x2f9c55, 0.26, h - 0.18, 0));
  g.add(goblin ? ball(0.07, 0xf1ead2, 0.26, h - 0.18, 0.03, 0) : box(0.16, 0.08, 0.04, 0xf5e663, 0.26, h - 0.18, 0));
  g.position.set(x, y, z);
  return g;
}

function crocoHead(scale = 1, skin = CROCO) {
  const g = new THREE.Group();
  g.add(box(0.5, 0.26, 0.4, skin, 0, 0, 0));
  g.add(box(0.45, 0.14, 0.3, skin, 0.42, -0.05, 0));
  for (const z of [-0.12, 0.12]) {
    g.add(ball(0.08, 0xf5e663, 0.1, 0.17, z, 0));
    g.add(ball(0.04, 0x111111, 0.15, 0.19, z, 0));
  }
  for (let i = 0; i < 4; i++) for (const z of [-0.14, 0.14]) g.add(box(0.04, 0.06, 0.03, 0xffffff, 0.28 + i * 0.1, -0.12, z));
  g.scale.setScalar(scale);
  return g;
}

function goblinHead(scale = 1) {
  const g = new THREE.Group();
  g.add(ball(0.22, 0x7f9a4a, 0, 0, 0, 1));
  g.add(rot(cone(0.08, 0.3, 0x7f9a4a, 0, 0.05, 0.25, 4), Math.PI / 2, 0, 0));
  g.add(rot(cone(0.08, 0.3, 0x7f9a4a, 0, 0.05, -0.25, 4), -Math.PI / 2, 0, 0));
  g.add(ball(0.05, 0xff3020, 0.18, 0.05, 0.08, 0), ball(0.05, 0xff3020, 0.18, 0.05, -0.08, 0));
  g.add(cone(0.05, 0.16, 0x6a8a3a, 0.22, -0.02, 0, 4));
  g.scale.setScalar(scale);
  return g;
}

function hq(goblin: boolean) {
  const g = new THREE.Group();
  for (const x of [-1.15, 1.15]) for (const z of [-1.15, 1.15]) g.add(cyl(0.11, 0.13, 0.7, DARK_WOOD, x, 0.35, z, 6));
  g.add(box(2.8, 0.18, 2.8, WOOD, 0, 0.78, 0));
  for (let i = -1; i <= 1; i++) g.add(box(2.82, 0.02, 0.04, DARK_WOOD, 0, 0.88, i * 0.7));
  g.add(cyl(1.0, 1.05, 1.1, goblin ? 0x6e5038 : 0x9c6a3c, 0, 1.42, 0, 10));
  g.add(box(0.45, 0.75, 0.12, DOOR, 0, 1.25, 1.0));
  g.add(box(0.5, 0.08, 0.1, DARK_WOOD, 0, 1.66, 1.02));
  g.add(box(0.5, 0.06, 0.9, WOOD, 0, 0.45, 1.75)); // ramp
  g.children.at(-1)!.rotation.x = 0.5;
  g.add(cone(1.6, 1.4, goblin ? 0x6e4f8a : STRAW, 0, 2.65, 0, 10));
  g.add(cone(1.62, 0.25, goblin ? 0x523a68 : 0xb88a38, 0, 2.05, 0, 10));
  if (goblin) {
    g.add(ball(0.28, 0xf1ead2, 0, 3.55, 0, 1));
    g.add(ball(0.07, 0x111111, 0.12, 3.6, 0.22, 0), ball(0.07, 0x111111, -0.12, 3.6, 0.22, 0));
    g.add(flag(true, 1.2, 0.87, -1.2));
  } else {
    const h = crocoHead(1.1); h.position.set(0, 3.45, 0); h.rotation.y = -Math.PI / 2; g.add(h);
    g.add(flag(false, 1.2, 0.87, -1.2));
  }
  return g;
}

function goldMine(level: number) {
  const g = new THREE.Group();
  g.add(scl(ball(0.85, [0x8a8a84, 0x8a8478, 0xb09a6a][level - 1], -0.1, 0.45, -0.25, 0), 1, 0.85, 1));
  g.add(ball(0.55, 0x76766e, 0.55, 0.3, -0.05, 0), ball(0.45, 0x9a9a92, -0.65, 0.25, 0.35, 0));
  g.add(box(0.62, 0.72, 0.3, DOOR, 0, 0.36, 0.45));
  g.add(box(0.1, 0.85, 0.1, WOOD, -0.36, 0.42, 0.6), box(0.1, 0.85, 0.1, WOOD, 0.36, 0.42, 0.6), box(0.85, 0.12, 0.14, WOOD, 0, 0.84, 0.6));
  for (const [x, y, z] of [[-0.4, 0.9, -0.2], [0.3, 1.05, -0.4], [0.7, 0.6, 0.1], [-0.8, 0.55, 0.2]]) g.add(mesh(new THREE.IcosahedronGeometry(0.1, 0), goldMat(), x, y, z));
  const cart = new THREE.Group();
  cart.add(box(0.5, 0.25, 0.36, DARK_WOOD, 0, 0.22, 0));
  for (const x of [-0.16, 0.16]) for (const z of [-0.2, 0.2]) cart.add(rot(cyl(0.08, 0.08, 0.04, 0x333333, x, 0.08, z, 8), Math.PI / 2, 0, 0));
  for (const [x, z] of [[-0.1, 0], [0.1, 0.06], [0, -0.08]]) cart.add(mesh(new THREE.IcosahedronGeometry(0.11, 0), goldMat(), x, 0.38, z));
  cart.position.set(0.55, 0, 0.7);
  cart.rotation.y = 0.4;
  g.add(cart);
  return g;
}

const RED = 0xb8402c, THATCH = 0xdcae4e, EGG = 0xf7f3e8, BASKET = 0xa8743e;

/** Chicken farm: a thatched hen house in a fenced yard. Level 2 stands on stilts with a silo; level 3 adds a striped awning, a hay shed and a flag. */
function chickenFarm(level: number) {
  const g = new THREE.Group();
  g.add(cyl(0.98, 1.0, 0.1, 0x8a6a3c, 0, 0.05, 0, 14)); // dirt yard
  g.add(fence(0.95, 14));
  const [w, h, d] = level === 1 ? [1.0, 0.6, 0.8] : level === 2 ? [1.1, 0.7, 0.9] : [1.2, 0.8, 1.0];
  const hx = -0.25, hz = -0.15, y0 = level === 1 ? 0 : 0.4, front = hz + d / 2;

  // hen house on stilts from level 2
  if (y0) for (const sx of [-0.45, 0.45]) for (const sz of [-0.35, 0.35]) g.add(cyl(0.05, 0.05, y0, DARK_WOOD, hx + sx, y0 / 2, hz + sz, 5));
  const house = hut(w, h, d);
  house.position.set(hx, y0, hz);
  g.add(house);
  g.add(box(w * 0.5, 0.06, 0.25, STRAW, hx, y0 + 0.05, front + 0.14)); // straw nest by the door
  if (y0) g.add(box(0.3, 0.04, 0.7, WOOD, hx - 0.35, y0 / 2, front + 0.35).rotateX(0.5)); // ramp to the door

  if (level >= 2) {
    // awning: solid red at level 2, red and cream stripes at level 3
    const stripes = level === 3 ? 5 : 1;
    for (let i = 0; i < stripes; i++) {
      const x = stripes === 1 ? hx : hx - w * 0.4 + (i * w * 0.8) / (stripes - 1);
      g.add(box(stripes === 1 ? w * 0.9 : (w * 0.8) / stripes, 0.04, 0.45, i % 2 ? EGG : RED, x, y0 + h * 0.7, front + 0.25).rotateX(-0.35));
    }
    // silo with iron bands and a red cap
    const sh = level === 3 ? 1.6 : 1.2;
    g.add(cyl(0.22, 0.24, sh, WOOD, 0.75, sh / 2, -0.5, 10));
    for (const by of [0.2, sh * 0.5, sh - 0.2]) g.add(cyl(0.245, 0.245, 0.04, IRON, 0.75, by, -0.5, 10));
    g.add(cone(0.28, 0.3, RED, 0.75, sh + 0.15, -0.5, 10));
    g.add(ball(0.08, EGG, 0.75, sh * 0.6, -0.27, 0)); // egg emblem on the silo
    g.add(hen(0.4, 0.6), hen(-0.7, 0.5));
  }
  if (level === 3) {
    // flag on the roof
    const apex = y0 + h * 1.425;
    g.add(cyl(0.02, 0.02, 1.0, DARK_WOOD, hx + 0.3, apex + 0.5, hz, 4));
    g.add(box(0.4, 0.26, 0.02, RED, hx + 0.52, apex + 0.85, hz));
    g.add(ball(0.06, EGG, hx + 0.5, apex + 0.85, hz + 0.02, 0));
    // hay shed with a hay bale stack
    g.add(box(0.6, 0.05, 0.7, THATCH, 0.7, 0.55, 0.2).rotateZ(-0.15));
    for (const x of [0.4, 1.0]) g.add(cyl(0.04, 0.04, 0.55, DARK_WOOD, x, 0.27, 0.2, 4));
    g.add(box(0.3, 0.22, 0.22, STRAW, 0.7, 0.11, 0.2), box(0.3, 0.22, 0.22, STRAW, 0.7, 0.11, 0.45));
    g.add(lantern(-0.85, 0, 0.4));
  }
  if (level >= 4) { // a second silo beside the first, and a feed trough by the door
    g.add(cyl(0.2, 0.22, 1.4, WOOD, 1.3, 0.7, -0.5, 10));
    for (const by of [0.2, 0.7, 1.2]) g.add(cyl(0.225, 0.225, 0.04, IRON, 1.3, by, -0.5, 10));
    g.add(cone(0.26, 0.3, RED, 1.3, 1.55, -0.5, 10));
    g.add(box(0.7, 0.1, 0.2, WOOD, hx - 0.2, 0.05, front + 0.7));
  }
  if (level >= 5) { // a golden roof on the hen house
    const apex = y0 + h * 1.425;
    g.add(gold(new THREE.ConeGeometry(0.75, 0.55, 4), hx, apex + 0.1, hz).rotateY(Math.PI / 4));
  }
  if (level === 1) g.add(lantern(0.8, 0, 0.1));

  g.add(eggBasket(0.55, 0.15), hen(0.1, 0.5), hen(-0.6, 0.55));
  if (level === 3) g.add(eggBasket(-0.5, -0.7));
  return g;
}

/** Thatched hen house with a carved crocodile plaque above the door, facing +Z. */
function hut(w: number, h: number, d: number) {
  const g = new THREE.Group();
  g.add(box(w, h, d, WOOD, 0, h / 2, 0));
  g.add(box(w * 0.4, h * 0.6, 0.03, DOOR, 0, h * 0.3, d / 2 + 0.01));
  g.add(box(w * 0.5, 0.2, 0.05, CROCO, 0, h * 0.82, d / 2 + 0.03));
  g.add(cone(w * 0.72, h * 0.85, THATCH, 0, h + h * 0.425, 0, 4).rotateY(Math.PI / 4));
  return g;
}

/** Hen with a red comb and a beak, at ground level. */
function hen(x: number, z: number) {
  const g = new THREE.Group();
  g.add(ball(0.14, 0xf4f0e6, 0, 0.2, 0, 0), ball(0.08, 0xf4f0e6, 0.1, 0.34, 0, 0));
  g.add(ball(0.035, 0xd42a2a, 0.1, 0.42, 0, 0), cone(0.03, 0.06, 0xf0a020, 0.17, 0.34, 0, 4).rotateZ(-Math.PI / 2));
  g.position.set(x, 0, z);
  return g;
}

/** Gold reserve: a timber vault full of gold at level 1; a stone vault with a barrel roof and banners from level 2; corner towers with flames at level 3. */
function goldStore(level: number) {
  const g = new THREE.Group();
  g.add(cyl(0.98, 1.0, 0.1, 0x7a9a3c, 0, 0.05, 0, 14));
  if (level <= 2) { // the wooden store; level 2 is the same hut, reinforced: stone plinth, shutters, a red roof, a gold chest and a second lantern
    g.add(box(1.5, 0.8, 1.2, WOOD, 0, 0.4, 0), box(0.8, 0.5, 0.05, DOOR, 0, 0.3, 0.63));
    if (level === 1) g.add(cone(1.1, 0.5, 0x8a5a2e, 0, 1.05, 0, 4).rotateY(Math.PI / 4));
    for (const [x, y] of [[-0.25, 0.15], [0.05, 0.15], [0.3, 0.15], [-0.1, 0.27]]) g.add(ball(0.12, GOLD, x, y, 0.5, 0));
    g.add(lantern(0.8, 0, 0.6));
    if (level === 2) {
      g.add(box(1.7, 0.25, 1.4, STONE, 0, 0.12, 0)); // stone plinth
      g.add(cone(1.25, 0.6, RED, 0, 1.1, 0, 4).rotateY(Math.PI / 4)); // red roof
      for (const x of [-0.55, 0.55]) g.add(box(0.3, 0.3, 0.04, DOOR, x, 0.55, 0.63)); // shutters
      g.add(box(0.35, 0.22, 0.3, WOOD, 0.95, 0.11, 0.45), box(0.37, 0.05, 0.32, GOLD, 0.95, 0.24, 0.45)); // gold chest
      g.add(lantern(-0.8, 0, 0.6));
    }
  } else { // level 3 and up: the stone vault base
    g.add(box(1.8, 1.0, 1.4, STONE, 0, 0.5, 0), box(0.9, 0.6, 0.05, DOOR, 0, 0.3, 0.71));
    g.add(box(0.9, 0.1, 0.3, STONE, 0, 0.05, 1.0), box(0.9, 0.1, 0.3, STONE, 0, 0.15, 0.85)); // stairs
  }
  if (level >= 4) { // the same vault, richer: red gems on the pillars, a gold door frame and a bigger coin heap
    for (const [x, z] of [[-0.8, -0.55], [0.8, -0.55], [-0.8, 0.55], [0.8, 0.55]]) g.add(ball(0.09, RED, x, 1.25, z, 1)); // gems on the pillar caps
    for (let i = 0; i < 18; i++) g.add(ball(0.12, GOLD, -0.95 + (i % 6) * 0.38, 0.12 + Math.floor(i / 6) * 0.1, 1.08 + (i % 2) * 0.06, 0)); // bigger coin heap
    g.add(box(1.0, 0.06, 0.06, GOLD, 0, 0.68, 0.74), box(0.06, 0.6, 0.06, GOLD, -0.5, 0.3, 0.74), box(0.06, 0.6, 0.06, GOLD, 0.5, 0.3, 0.74)); // gold door frame
    for (const x of [-1.1, 1.1]) g.add(ball(0.1, GOLD, x, 0.46, 0.2, 0), ball(0.1, RED, x + 0.1, 0.46, 0.25, 0)); // coins and a gem on the chests
  }
  if (level >= 5) { // a treasure tower rising behind the vault, banded in gold and topped with a red gem, plus the gold ring, arch and spiked pillars
    g.add(gold(new THREE.CylinderGeometry(0.45, 0.55, 2.6, 8), 0, 2.3, -0.6)); // tower
    for (const y of [1.6, 2.4, 3.2]) g.add(gold(new THREE.TorusGeometry(0.52, 0.05, 6, 12), 0, y, -0.6).rotateX(Math.PI / 2)); // bands
    g.add(gold(new THREE.ConeGeometry(0.6, 0.7, 8), 0, 3.95, -0.6)); // tower roof
    g.add(ball(0.12, RED, 0, 4.4, -0.6, 1)); // red gem on top
    g.add(gold(new THREE.TorusGeometry(1.15, 0.05, 6, 24), 0, 1.05, 0).rotateX(Math.PI / 2)); // gold ring round the dome
    g.add(gold(new THREE.TorusGeometry(0.45, 0.06, 5, 12, Math.PI), 0, 0.62, 0.74)); // gold arch over the door
    for (const [x, z] of [[-0.8, -0.55], [0.8, -0.55], [-0.8, 0.55], [0.8, 0.55]]) g.add(gold(new THREE.ConeGeometry(0.1, 0.3, 4), x, 1.4, z));
  }
  if (level >= 3) { // a gold vault: a golden dome on stone pillars, a heap of coins and two chests
    for (const [x, z] of [[-0.8, -0.55], [0.8, -0.55], [-0.8, 0.55], [0.8, 0.55]]) g.add(cyl(0.12, 0.14, 1.0, STONE, x, 0.5, z, 8), box(0.34, 0.12, 0.34, GOLD, x, 1.06, z));
    g.add(mesh(new THREE.SphereGeometry(1.05, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), goldMat(), 0, 1.0, 0)); // golden dome
    g.add(cyl(1.1, 1.1, 0.12, DARK_WOOD, 0, 1.0, 0, 14)); // dome base
    for (let i = 0; i < 9; i++) g.add(ball(0.13, GOLD, -0.6 + (i % 3) * 0.3, 0.13 + Math.floor(i / 3) * 0.12, 1.05 + (i % 2) * 0.05, 0)); // coin heap in front
    for (const x of [-1.1, 1.1]) g.add(box(0.42, 0.28, 0.32, WOOD, x, 0.14, 0.2), box(0.44, 0.06, 0.34, GOLD, x, 0.3, 0.2)); // treasure chests with gold bands
  }
  return g;
}

/** Chicken reserve: a red-roofed barn with an egg emblem and a nest of eggs; bigger with hay, a silo and a striped awning at higher levels. */
function chickenStore(level: number) {
  const g = new THREE.Group();
  g.add(cyl(0.98, 1.0, 0.1, 0x7a9a3c, 0, 0.05, 0, 14));
  const h = level === 1 ? 0.8 : 0.95;
  g.add(box(1.4, h, 1.2, WOOD, 0, h / 2, 0), box(0.7, 0.5, 0.05, DOOR, 0, 0.3, 0.63));
  g.add(cone(1.0, 0.6, RED, 0, h + 0.3, 0, 4).rotateY(Math.PI / 4));
  g.add(scl(ball(0.2, EGG, 0, h * 0.6, 0.63, 0), 0.8, 1.1, 0.3)); // egg emblem
  g.add(box(0.9, 0.12, 0.4, STRAW, 0, 0.1, 0.78));
  for (const [x, z] of [[-0.25, 0.8], [0.05, 0.85], [0.3, 0.78]]) g.add(ball(0.12, EGG, x, 0.25, z, 0));
  if (level >= 2) {
    g.add(box(0.45, 0.3, 0.3, STRAW, 0.9, 0.15, 0.3), box(0.45, 0.3, 0.3, STRAW, 0.9, 0.15, -0.1));
    g.add(cyl(0.3, 0.32, 1.4, STONE, -0.95, 0.7, -0.4, 10), cone(0.34, 0.3, RED, -0.95, 1.55, -0.4, 10));
  }
  if (level >= 4) { // a coop wing on the left with its own red roof, and a fence round the yard
    g.add(box(0.8, 0.75, 0.9, WOOD, -1.2, 0.375, 0.2), box(0.42, 0.3, 0.02, DOOR, -1.2, 0.25, 0.66));
    g.add(cone(0.62, 0.45, RED, -1.2, 0.97, 0.2, 4).rotateY(Math.PI / 4));
    g.add(fence(1.5, 12));
  }
  if (level >= 5) { // golden trim on the barn and roof, a golden weathervane hen on top
    g.add(box(1.46, 0.07, 1.26, GOLD, 0, h, 0), box(0.6, 0.07, 0.06, GOLD, 0, 0.7, 0.66));
    g.add(gold(new THREE.ConeGeometry(0.12, 0.3, 4), 0, h + 0.75, 0));
    g.add(gold(new THREE.SphereGeometry(0.16, 8, 6), 0, h + 1.0, 0));
  }
  if (level === 3) {
    for (let i = 0; i < 5; i++) g.add(box(0.25, 0.04, 0.4, i % 2 ? EGG : RED, -0.5 + i * 0.25, 0.9, 0.85).rotateX(-0.3)); // awning
    g.add(cyl(0.02, 0.02, 0.8, DARK_WOOD, 0.1, 1.35, -0.3, 4), box(0.35, 0.22, 0.02, RED, 0.3, 1.6, -0.3)); // flag
    g.add(ball(0.09, EGG, 0.3, 1.6, -0.29, 0));
  }
  return g;
}

function eggBasket(x: number, z: number) {
  const g = new THREE.Group();
  g.add(cyl(0.2, 0.16, 0.16, BASKET, 0, 0.08, 0, 10));
  for (let i = 0; i < 5; i++) g.add(ball(0.06, EGG, Math.cos(i * 1.26) * 0.09, 0.2, Math.sin(i * 1.26) * 0.09, 0));
  g.position.set(x, 0, z);
  return g;
}

function barracks(goblin: boolean, level = 1) {
  const g = new THREE.Group();
  const L4 = level >= 4; // level 4: deep green tent, gold stripes, stone foundation, gold finials
  const main = goblin ? 0x8a5a3a : L4 ? 0x2f5a2a : 0x6f9e48, stripe = goblin ? 0xb3262a : L4 ? GOLD : 0xe8d9a0;
  g.add(rot(cone(1.0, 1.5, main, 0, 0.75, 0, 6), 0, Math.PI / 6, 0));
  g.add(rot(cone(0.7, 0.3, stripe, 0, 0.47, 0, 6), 0, Math.PI / 6, 0), rot(cone(0.36, 0.25, stripe, 0, 1.0, 0, 6), 0, Math.PI / 6, 0));
  g.add(rot(box(0.42, 0.6, 0.05, DOOR, 0, 0.3, 0.83), -0.55, 0, 0));
  for (const z of [-0.12, 0.12]) g.add(ball(0.04, 0xf5e663, z, 0.32, 0.86, 0));
  g.add(rot(cyl(0.02, 0.02, 1.2, DARK_WOOD, -0.6, 0.55, 0.75, 4), 0, 0, 0.5), rot(cone(0.05, 0.14, 0xcccccc, -0.89, 1.08, 0.75, 4), 0, 0, 0.5));
  g.add(rot(cyl(0.02, 0.02, 1.2, DARK_WOOD, 0.6, 0.55, 0.75, 4), 0, 0, -0.5), rot(cone(0.05, 0.14, 0xcccccc, 0.89, 1.08, 0.75, 4), 0, 0, -0.5));
  g.add(flag(goblin, 0, 1.45, 0, 0.7));
  if (L4) {
    g.add(cyl(1.25, 1.3, 0.2, 0x8a8478, 0, 0.1, 0, 8)); // stone foundation
    for (const x of [-0.89, 0.89]) g.add(ball(0.07, GOLD, x, 1.08, 0.75));
  }
  return g;
}

function cannon(goblin: boolean, level: number) {
  const g = new THREE.Group();
  g.add(cyl(0.85, 0.92, 0.45, goblin ? 0x8a7f73 : 0xb0a894, 0, 0.22, 0, 8));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.add(box(0.3, 0.16, 0.2, goblin ? 0x6a6056 : 0x908870, Math.cos(a) * 0.82, 0.52, Math.sin(a) * 0.82)); g.children.at(-1)!.rotation.y = -a; }
  const turret = new THREE.Group();
  turret.add(box(0.7, 0.3, 0.6, WOOD, 0, 0.15, 0));
  for (const x of [-0.38, 0.38]) turret.add(rot(cyl(0.2, 0.2, 0.08, DARK_WOOD, x, 0.18, 0, 8), 0, 0, Math.PI / 2));
  const barrel = new THREE.Group();
  barrel.add(rot(cyl(0.16, 0.22, 1.0, [0x34343c, 0x9a6a30, 0x23232e][level - 1], 0, 0, 0.35, 10), Math.PI / 2, 0, 0));
  barrel.add(rot(cyl(0.21, 0.21, 0.1, 0x22222a, 0, 0, 0.85, 10), Math.PI / 2, 0, 0));
  const muzzle = new THREE.Object3D(); // the end of the barrel: shots leave from here
  muzzle.name = 'muzzle';
  muzzle.position.z = 0.95;
  barrel.add(muzzle);
  barrel.position.y = 0.38;
  barrel.rotation.x = -0.35;
  turret.add(barrel);
  turret.position.y = 0.45;
  turret.name = 'turret';
  g.add(turret);
  for (const [x, z] of [[0.75, 0.75], [0.6, 0.85], [0.7, 0.6]]) g.add(ball(0.11, 0x7a4a24, x, 0.11, z, 0));
  return g;
}

/** Short stone pit with a steep tube: it lobs shells far over the walls. */
function mortar(goblin: boolean, level: number) {
  const L2 = level >= 2, L3 = level >= 3;
  const g = new THREE.Group();
  const grow = 1 + (level - 1) * 0.15; // each level is a little wider and taller
  const pit = level >= 4 ? 0x6e6a62 : goblin ? 0x8a7f73 : 0xb0a894; // darker, older stone from level 4
  g.add(cyl(0.7 * grow, 0.8 * grow, 0.4 * grow, pit, 0, 0.2 * grow, 0, 8));
  if (L2) for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.add(box(0.22, 0.2, 0.18, goblin ? 0x6a6056 : 0x908870, Math.cos(a) * 0.78, 0.4, Math.sin(a) * 0.78)); } // stone blocks around the pit
  const turret = new THREE.Group();
  turret.add(box(0.5, 0.25, 0.5, WOOD, 0, 0.1, 0));
  const tube = new THREE.Group();
  tube.add(cyl(0.22, 0.28, 1.0, [0x34343c, 0x9a6a30, 0x23232e, 0xb8733a, 0x7a1f2a][level - 1], 0, 0.5, 0, 10)); // level 4 copper, level 5 deep red
  if (L2) for (const y of [0.25, 0.7]) tube.add(cyl(0.3, 0.3, 0.07, IRON, 0, y, 0, 10)); // iron bands
  tube.position.y = 0.3;
  tube.rotation.x = 0.6; // tilted up and forward: the turret turns it toward the target (forward is +z)
  turret.add(tube);
  if (L3) turret.add(cyl(0.03, 0.03, 0.9, DARK_WOOD, -0.35, 0.8, 0, 6), box(0.02, 0.3, 0.3, 0xc23b2b, -0.35, 1.2, 0.15)); // a banner on a pole, beside the single tube
  if (level >= 5) for (const t of turret.children) if (t instanceof THREE.Group) t.add(gold(new THREE.CylinderGeometry(0.31, 0.31, 0.08, 10), 0, 1.0, 0)); // gold rim on each tube mouth
  if (level >= 4) for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2; g.add(box(0.2, 0.2, 0.16, goblin ? 0x5a5048 : 0x7a7468, Math.cos(a) * 0.6 * grow, 0.4 * grow + 0.1, Math.sin(a) * 0.6 * grow)); } // a second ring of stone blocks, standing on the top of the pit wall (top radius 0.7 * grow)
  turret.position.y = 0.4 * grow;
  turret.name = 'turret';
  g.add(turret);
  return g;
}

/** The fire dragon: a red flyer with horns, a fire-glowing jaw and flapping wings. It breathes fire on what it flies over. */
function dragon(level: number) {
  // level 2: a violet dragon with a gold belly, crimson wings, gold horns and a row of back spikes
  const L2 = level >= 2;
  const body = L2 ? 0x4a2a7a : 0xb8402a, belly = L2 ? 0xffd060 : 0xf2c25a, dark = L2 ? 0x1e1436 : 0x6a1f14, horn = L2 ? 0xffd040 : 0xf0e6c8, wing = L2 ? 0xc02040 : 0xd0604a;
  const g = new THREE.Group();
  g.add(scl(ball(0.4, body, 0, 0.1, 0), 1.3, 0.9, 0.8), scl(ball(0.25, belly, 0.1, -0.02, 0), 1.2, 0.6, 0.8)); // body and belly
  if (L2) for (const x of [-0.35, -0.17, 0, 0.17, 0.35]) g.add(cone(0.05, 0.22, horn, x, 0.42, 0, 4)); // back spikes
  g.add(rot(cyl(0.12, 0.16, 0.5, body, 0.6, 0.35, 0, 7), 0, 0, -0.9)); // neck
  g.add(scl(ball(0.22, body, 0.85, 0.5, 0), 1.3, 0.85, 0.9)); // head
  g.add(box(0.3, 0.1, 0.22, body, 1.0, 0.55, 0), box(0.3, 0.1, 0.2, dark, 1.0, 0.42, 0)); // upper and lower jaw
  const mouth = new THREE.Object3D(); // where the fire comes out
  mouth.name = 'mouth';
  mouth.position.set(1.2, 0.47, 0);
  g.add(mouth);
  for (const z of [-0.12, 0.12]) { g.add(rot(cone(0.04, 0.2, horn, 0.75, 0.72, z, 4), 0, 0, 0.4), ball(0.04, 0xffd040, 0.9, 0.6, z, 0)); } // horns and eyes
  g.add(rot(cyl(0.1, 0.02, 1.0, body, -0.9, 0, 0, 6), 0, 0, Math.PI / 2), rot(cone(0.08, 0.25, dark, -1.5, 0, 0, 4), 0, 0, -Math.PI / 2)); // tail with a spike
  for (const side of [-1, 1]) { // wings pivot at the shoulders so they can flap
    const w = new THREE.Group();
    w.name = side < 0 ? 'wingL' : 'wingR';
    w.position.set(0, 0.35, side * 0.2);
    w.scale.setScalar(L2 ? 1.3 : 1); // bigger wings at level 2
    w.add(box(0.8, 0.03, 0.9, wing, -0.15, 0, side * 0.45)); // membrane
    w.add(box(0.05, 0.05, 0.95, dark, 0, 0.02, side * 0.47), box(0.04, 0.04, 0.7, dark, -0.4, 0.02, side * 0.38)); // two bones along the wing, lying flat
    g.add(w);
  }
  for (const x of [-0.3, 0.3]) for (const z of [-0.25, 0.25]) g.add(box(0.12, 0.22, 0.12, body, x, -0.2, z)); // legs
  return g;
}

/** The whirling croco: a red-sashed warrior with a feather crest and one curved, spiked blade in its right hand. It spins where it fights. Level 2 has a double blade edge and darker armour. */
function whirlCroco(level: number) {
  const L2 = level >= 2;
  const skin = L2 ? 0x5e6e2a : 0x7a8a3a, belly = 0xe0c890, brown = 0x6a4a2a, gold = L2 ? 0xf0c040 : 0xc8962a, red = 0xb3262a, cream = 0xf0e6c8, steel = 0x8a8a90;
  const g = new THREE.Group();
  g.add(box(0.7, 0.7, 0.6, skin, 0, 0.65, 0), box(0.5, 0.4, 0.45, belly, 0.1, 0.55, 0)); // body and belly
  for (const z of [-0.18, 0.18]) g.add(box(0.22, 0.4, 0.22, skin, 0, 0.2, z)); // legs
  g.add(box(0.75, 0.12, 0.65, brown, 0, 0.35, 0), ball(0.09, gold, 0.4, 0.42, 0, 1)); // belt with a gold buckle
  g.add(rot(box(0.08, 0.9, 0.5, red, 0.1, 0.7, 0), 0, 0, 0.5)); // red sash
  const head = crocoHead(1.1, skin); head.position.set(0.42, 1.2, 0); g.add(head);
  g.add(box(0.45, 0.12, 0.5, gold, 0.3, 1.42, 0)); // gold helmet
  const crest = L2 ? 7 : 5; // feather crest, centred on the back of the head: level 1 leans back, level 2 is set into the head
  for (let i = 0; i < crest; i++) {
    const z = (i - (crest - 1) / 2) * (L2 ? 0.09 : 0.1);
    g.add(L2 ? rot(cone(0.05, 0.36, cream, 0.22, 1.36, z, 4), 0, 0, 0.45) : rot(cone(0.06, 0.4, cream, 0.12, 1.42, z, 4), 0, 0, 0.3));
  }
  g.add(box(0.2, 0.2, 0.6, skin, 0, 0.85, 0.5), ball(0.1, brown, 0, 0.85, 0.9, 0)); // left arm, empty hand
  const wz = -0.95; // right arm and its weapon
  g.add(box(0.2, 0.2, 0.6, skin, 0, 0.85, -0.5), ball(0.1, brown, 0, 0.85, wz, 0));
  g.add(mesh(new THREE.TorusGeometry(0.6, 0.1, 5, 12, Math.PI), steel, 0, 0.85, wz).rotateZ(Math.PI)); // curved blade, lower half of a ring
  for (const s of [-1, 1]) g.add(rot(cone(0.08, 0.3, gold, s * 0.62, 0.9, wz, 4), 0, 0, -s * Math.PI / 2)); // spiked tips
  g.add(rot(cyl(0.04, 0.04, 1.2, brown, 0, 0.85, wz, 6), 0, 0, Math.PI / 2)); // grip bar across the blade
  g.add(ball(0.12, gold, 0, 0.25, wz, 1)); // round boss at the bottom
  if (L2) { // armour: chest plate with gold trim, pauldrons, arm bracers and leg guards
    g.add(box(0.74, 0.66, 0.66, brown, 0, 0.72, 0), box(0.78, 0.06, 0.7, gold, 0, 1.06, 0), box(0.06, 0.5, 0.6, gold, 0.38, 0.7, 0)); // chest plate with gold trim
    for (const z of [-1, 1]) g.add(box(0.32, 0.2, 0.32, brown, 0, 0.98, z * 0.5), box(0.24, 0.24, 0.2, gold, 0, 0.85, z * 0.72), box(0.26, 0.12, 0.26, gold, 0, 0.4, z * 0.18));
  }
  if (L2) g.add(mesh(new THREE.TorusGeometry(0.42, 0.06, 5, 12, Math.PI), gold, 0, 0.85, wz).rotateZ(Math.PI)); // second, inner edge
  g.scale.setScalar(0.8); // a bit smaller than a croco brawler
  return g;
}

/** The blowpipe tower: bamboo legs and a leafy roof, with a croco at the top aiming its blowpipe. Level 2 adds bamboo shields, level 3 a stone base. */
function sarbacaneTower(goblin: boolean, level: number) {
  const BAMBOO = 0xc8944a, PLANK = 0xa8743a;
  const g = new THREE.Group();
  for (const [x, z] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) {
    const leg = cyl(0.07, 0.09, 2.3, BAMBOO, x * 0.85, 1.12, z * 0.85, 5);
    leg.rotation.set(z * 0.12, 0, -x * 0.12);
    g.add(leg);
  }
  g.add(box(1.15, 0.06, 0.06, 0x8a7636, 0, 0.8, 0.52), box(1.15, 0.06, 0.06, 0x8a7636, 0, 0.8, -0.52));
  g.add(box(1.35, 0.14, 1.35, PLANK, 0, 2.2, 0));
  for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) g.add(cyl(0.04, 0.04, 0.6, DARK_WOOD, x, 2.55, z, 4));
  g.add(rot(cone(1.05, 0.7, (goblin ? [0x6e4f8a, 0x8a2a3a, 0x2e2a34] : [0x6fb34a, 0x4f9a32, 0x3a7a2a])[level - 1], 0, 3.15, 0, 4), 0, Math.PI / 4, 0));
  const turret = new THREE.Group(); // the whole croco turns to aim
  turret.name = 'turret';
  turret.position.set(0, 2.27, 0); // on the top platform
  const croco = crocoSarbacane(Math.min(level, 3)); // the croco has 3 looks: levels 4 and 5 keep the level 3 one
  croco.scale.multiplyScalar(0.5); // small enough to stand on the platform
  turret.add(croco);
  g.add(turret);
  return g;
}


const STONE = 0x9a958a, IRON = 0x4a4a55;
const gold = (geo: THREE.BufferGeometry, x = 0, y = 0, z = 0) => mesh(geo, goldMat(), x, y, z);

function lantern(x: number, y: number, z: number) {
  const g = new THREE.Group();
  g.add(cyl(0.025, 0.025, 0.5, DARK_WOOD, 0, 0.25, 0, 4));
  g.add(box(0.14, 0.16, 0.14, 0xffc860, 0, 0.55, 0));
  (g.children.at(-1) as THREE.Mesh).material = mat(0xffc860, { emissive: 0xff9a20, emissiveIntensity: 0.8 });
  g.position.set(x, y, z);
  return g;
}

function fence(r: number, posts: number, color = WOOD) {
  const g = new THREE.Group();
  for (let i = 0; i < posts; i++) {
    const a = (i / posts) * Math.PI * 2;
    if (Math.abs(Math.sin(a) - 1) < 0.35) continue; // leave the front (+Z) open
    g.add(cyl(0.05, 0.06, 0.45, color, Math.cos(a) * r, 0.22, Math.sin(a) * r, 4), cone(0.06, 0.12, color, Math.cos(a) * r, 0.5, Math.sin(a) * r, 4));
  }
  return g;
}

/** Extra parts that make each upgrade level look different. */
function levelParts(g: THREE.Group, type: string, level: number, goblin: boolean) {
  const L2 = level >= 2, L3 = level >= 3;
  switch (type) {
    case 'hq':
      if (L2) { // stone stilts, lanterns, banners
        for (const x of [-1.15, 1.15]) for (const z of [-1.15, 1.15]) g.add(cyl(0.17, 0.2, 0.5, STONE, x, 0.25, z, 6));
        g.add(lantern(-1.25, 0.87, 1.25), lantern(1.25, 0.87, 1.25));
      }
      if (L3) { // second roof tier, gold crown, corner banners
        g.add(cyl(0.55, 0.6, 0.5, goblin ? 0x6e5038 : 0x9c6a3c, 0, 3.1, 0, 8), cone(0.85, 0.8, goblin ? 0x523a68 : 0xc9943c, 0, 3.7, 0, 8));
        const crown = new THREE.Group();
        crown.add(gold(new THREE.CylinderGeometry(0.28, 0.24, 0.15, 8)));
        for (let i = 0; i < 5; i++) crown.add(gold(new THREE.ConeGeometry(0.06, 0.18, 4), Math.cos(i * 1.26) * 0.22, 0.15, Math.sin(i * 1.26) * 0.22));
        crown.position.y = 4.2;
        g.add(crown);
        for (const [x, z] of [[-1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) g.add(flag(goblin, x, 0.87, z, 1.4));
      }
      if (level >= 4) { // a fourth banner and a stone wall ring
        g.add(flag(goblin, 1.3, 0.87, -1.3, 1.4));
        for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.add(box(0.3, 0.25, 0.25, STONE, Math.cos(a) * 1.75, 0.12, Math.sin(a) * 1.75).rotateY(-a)); }
      }
      if (level >= 5) { // a gold spire on top
        g.add(cone(0.35, 1.2, goblin ? 0x523a68 : 0xf2c230, 0, 5.2, 0, 8));
        g.add(flag(goblin, 0, 6.2, 0, 1));
      }
      break;
    case 'goldMine':
      if (L2) { // a stone-framed tunnel with rails running out, a winch, lanterns, and a cart brimming with gold
        for (const x of [-0.42, 0.42]) g.add(box(0.26, 0.26, 0.22, STONE, x, 0.13, 0.6), box(0.26, 0.26, 0.22, STONE, x, 0.39, 0.6)); // stone blocks framing the door
        g.add(rot(box(1.2, 0.05, 0.7, 0x8b5a2b, 0, 1.08, 0.7), 0.3, 0, 0), rot(box(1.2, 0.05, 0.7, 0x6d4526, 0, 1.08, 0.7), -0.3, 0, 0)); // plank roof over the door
        for (const x of [-0.12, 0.12]) g.add(box(0.07, 0.03, 1.8, IRON, x, 0.02, 1.4)); // rails running out of the mine
        for (let i = 0; i < 5; i++) g.add(box(0.36, 0.03, 0.1, DARK_WOOD, 0, 0.01, 0.6 + i * 0.35)); // sleepers
        const cart = new THREE.Group(); // a full ore cart
        cart.add(box(0.5, 0.22, 0.4, DARK_WOOD, 0, 0.22, 0));
        for (const [x, z] of [[-0.2, -0.16], [0.2, -0.16], [-0.2, 0.16], [0.2, 0.16]]) cart.add(rot(cyl(0.07, 0.07, 0.04, 0x333333, x, 0.07, z, 8), Math.PI / 2, 0, 0));
        for (const [x, y, z] of [[-0.12, 0.42, 0.05], [0.1, 0.4, -0.04], [0.0, 0.46, 0.12]]) cart.add(gold(new THREE.IcosahedronGeometry(0.11, 0), x, y, z));
        cart.position.set(-0.55, 0, 1.2);
        g.add(cart);
        g.add(cyl(0.05, 0.05, 1.3, WOOD, 0.8, 0.65, 0.25, 6), rot(mesh(new THREE.TorusGeometry(0.2, 0.03, 4, 10), IRON, 0.8, 1.3, 0.25), 0, Math.PI / 2, 0)); // winch post and its wheel
        g.add(lantern(-0.6, 0.5, 0.75), lantern(0.6, 0.5, 0.75));
      }
      if (level >= 4) { // an ore cart stacked with gold on a spur, and gold bands round the roof
        const cart2 = new THREE.Group();
        cart2.add(box(0.5, 0.22, 0.4, DARK_WOOD, 0, 0.22, 0));
        for (const [x, y, z] of [[-0.12, 0.42, 0.06], [0.12, 0.44, -0.04], [0, 0.5, 0.1], [0.05, 0.4, -0.12]]) cart2.add(gold(new THREE.IcosahedronGeometry(0.12, 0), x, y, z));
        cart2.position.set(0.9, 0, -0.7);
        g.add(cart2);
        g.add(gold(new THREE.BoxGeometry(1.3, 0.06, 0.9), 0, 1.12, 0.7)); // gold band on the roof
      }
      if (level >= 5) { // a golden tower: tiered gold spire, a crown ring and gold trim
        g.add(gold(new THREE.CylinderGeometry(0.42, 0.5, 0.3, 8), 0, 1.25, -0.25)); // tower base
        g.add(gold(new THREE.CylinderGeometry(0.3, 0.36, 0.5, 8), 0, 1.65, -0.25)); // second tier
        g.add(gold(new THREE.ConeGeometry(0.34, 0.7, 8), 0, 2.2, -0.25)); // spire
        for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.add(gold(new THREE.ConeGeometry(0.05, 0.14, 4), Math.cos(a) * 0.44, 1.42, -0.25 + Math.sin(a) * 0.44)); } // crown points
        for (const [x, z] of [[-0.5, 0.8], [0.5, 0.8]]) g.add(gold(new THREE.BoxGeometry(0.22, 0.14, 0.22), x, 0.12, z)); // gold ingots by the door
        g.add(gold(new THREE.BoxGeometry(1.3, 0.06, 0.9), 0, 1.12, 0.7)); // gold band on the roof
      }
      if (L3) { // glowing gold veins and a crane
        for (const [x, y, z] of [[-0.2, 1.1, 0.1], [0.4, 0.9, -0.3], [-0.6, 0.8, -0.4], [0.2, 0.7, 0.35]]) g.add(gold(new THREE.OctahedronGeometry(0.16, 0), x, y, z));
        g.add(cyl(0.06, 0.06, 1.8, WOOD, 0.8, 0.9, -0.6, 5), rot(box(1.0, 0.08, 0.08, WOOD, 0.4, 1.75, -0.6), 0, 0, -0.1), cyl(0.01, 0.01, 0.6, 0x333333, 0, 1.45, -0.6, 3));
        g.add(gold(new THREE.IcosahedronGeometry(0.14, 0), 0, 1.1, -0.6));
      }
      break;
    case 'barracks':
      if (L2) g.add(fence(1.15, 14, goblin ? 0x5a4026 : WOOD)); // palisade
      if (L3) { // weapon rack, shields, banners
        g.add(box(0.7, 0.08, 0.08, DARK_WOOD, -1.0, 0.6, -0.6).rotateY(0.8));
        for (const [x, z] of [[-0.75, 0.85], [0.75, 0.85]]) g.add(cyl(0.2, 0.2, 0.05, goblin ? 0xb3262a : 0x2f9c55, x, 0.45, z, 10).rotateX(Math.PI / 2), ball(0.06, GOLD, x, 0.45, z + 0.04, 0));
        g.add(flag(goblin, -1.1, 0, 1.1, 1.3), flag(goblin, 1.1, 0, 1.1, 1.3));
      }
      break;
    case 'cannon': {
      const turret = g.getObjectByName('turret')!;
      if (L2) { // iron bands on the barrel, higher stone wall
        const barrel = turret.children.at(-1)!;
        for (const z of [0.1, 0.5]) barrel.add(rot(cyl(0.2, 0.2, 0.06, IRON, 0, 0, z, 10), Math.PI / 2, 0, 0));
        for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.4; g.add(box(0.22, 0.25, 0.22, goblin ? 0x6a6056 : 0x908870, Math.cos(a) * 0.8, 0.72, Math.sin(a) * 0.8)); }
      }
      if (L3) { // gold rim on the barrel (one barrel only)
        turret.children.at(-1)!.add(rot(gold(new THREE.CylinderGeometry(0.23, 0.23, 0.06, 10), 0, 0, 0.88), Math.PI / 2, 0, 0));
      }
      if (level >= 4) { // iron shield plate on the turret, stone pillars at the base
        turret.add(box(0.9, 0.5, 0.08, IRON, 0, 0.3, 0.42));
        for (const [x, z] of [[-0.7, -0.7], [0.7, -0.7]]) g.add(cyl(0.1, 0.12, 0.6, STONE, x, 0.3, z, 6));
      }
      if (level >= 5) { // gold ring round the base, a green gem on top of the turret
        g.add(rot(gold(new THREE.TorusGeometry(0.9, 0.05, 5, 16), 0, 0.46, 0), Math.PI / 2, 0, 0));
        turret.add(ball(0.1, 0x40ff80, 0, 0.5, -0.1, 1));
      }
      break;
    }
    case 'sarbacaneTower':
      if (L2) { // bamboo shields on the platform
        for (const [x, z, r] of [[0, 0.67, 0], [0, -0.67, 0], [0.67, 0, Math.PI / 2], [-0.67, 0, Math.PI / 2]] as const)
          g.add(box(1.2, 0.35, 0.05, goblin ? 0x6a5a3a : 0xc7b36a, x, 2.42, z).rotateY(r));
      }
      if (L3) { // stone base and a pennant
        g.add(cyl(0.9, 1.0, 0.5, STONE, 0, 0.25, 0, 8));
        g.add(flag(goblin, 0, 3.4, 0, 0.8));
      }
      if (level >= 4) { // wooden railing round the platform, lanterns on two corner posts
        for (const s of [-0.6, 0.6]) { g.add(box(1.35, 0.05, 0.05, DARK_WOOD, 0, 2.7, s), box(0.05, 0.05, 1.35, DARK_WOOD, s, 2.7, 0)); }
        g.add(lantern(-0.6, 2.85, -0.6), lantern(0.6, 2.85, 0.6));
      }
      if (level >= 5) { // gold ring round the leafy roof and a gold orb on its tip
        g.add(rot(gold(new THREE.TorusGeometry(1.05, 0.05, 5, 16), 0, 2.8, 0), Math.PI / 2, 0, 0));
        g.add(gold(new THREE.SphereGeometry(0.12, 8, 6), 0, 3.55, 0));
      }
      break;
  }
  g.scale.setScalar([1, 1.06, 1.12][level - 1] ?? 1);
}

/** Troop camp: a clearing around a campfire; troops are added around it by the village. */
function camp(level: number) {
  const g = new THREE.Group();
  g.add(cyl(1.45, 1.5, 0.04, 0x8a6a42, 0, 0.02, 0, 16));
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; g.add(ball(0.11, 0x777770, Math.cos(a) * 0.32, 0.08, Math.sin(a) * 0.32, 0)); }
  for (let i = 0; i < 3; i++) g.add(rot(cyl(0.05, 0.05, 0.5, DARK_WOOD, 0, 0.1, 0, 5), Math.PI / 2, (i / 3) * Math.PI, 0));
  const flame = new THREE.Group();
  flame.add(mesh(new THREE.ConeGeometry(0.2, 0.5, 6), mat(0xff8a20, { emissive: 0xff5a00, emissiveIntensity: 1 }), 0, 0.3, 0));
  flame.add(mesh(new THREE.ConeGeometry(0.11, 0.35, 6), mat(0xffe060, { emissive: 0xffc020, emissiveIntensity: 1 }), 0, 0.28, 0));
  flame.name = 'flame';
  g.add(flame);
  for (let i = 0; i < 6; i++) { // log seats around the edge
    const a = (i / 6) * Math.PI * 2 + 0.3;
    g.add(rot(cyl(0.1, 0.1, 0.55, WOOD, Math.cos(a) * 1.3, 0.1, Math.sin(a) * 1.3, 6), Math.PI / 2, -a, 0));
  }
  if (level >= 2) { // tents and torches
    for (const [x, z] of [[-1.1, -1.1], [1.1, -1.1]]) g.add(rot(cone(0.45, 0.7, [0, 0x6f9e48, 0xc9943c][level - 1], x, 0.35, z, 4), 0, Math.PI / 4, 0));
    g.add(lantern(-1.4, 0, 0.6), lantern(1.4, 0, 0.6));
  }
  if (level >= 3) { // croco totem and banners
    for (let i = 0; i < 3; i++) g.add(box(0.3, 0.32, 0.3, [0x9c6a3c, 0x6d4526, 0x9c6a3c][i], 0, 0.16 + i * 0.32, -1.3));
    const head = crocoHead(0.7); head.position.set(0, 1.15, -1.3); head.rotation.y = -Math.PI / 2; g.add(head);
    g.add(flag(false, -1.45, 0, -0.2, 1.4), flag(false, 1.45, 0, -0.2, 1.4));
  }
  if (level >= 4) { // a palisade round the camp and two more tents
    g.add(fence(1.55, 16));
    for (const [x, z] of [[-1.1, 1.1], [1.1, 1.1]]) g.add(rot(cone(0.45, 0.7, 0x9c6a3c, x, 0.35, z, 4), 0, Math.PI / 4, 0));
  }
  if (level >= 5) { // gold trim on the totem and golden banners
    g.add(gold(new THREE.SphereGeometry(0.18, 8, 6), 0, 1.5, -1.3));
    g.add(flag(false, 0, 0, 1.45, 1.6), flag(false, 0, 0, -1.6, 1.6));
  }
  return g;
}

export function building(type: string, goblin: boolean, level = 1): THREE.Group {
  if (type === 'camp') { const g = camp(level); g.scale.setScalar([1, 1.03, 1.06, 1.09, 1.12][level - 1]); return g; }
  const g = type === 'hq' ? hq(goblin) : type === 'goldMine' ? goldMine(level) : type === 'chickenFarm' ? chickenFarm(level) : type === 'goldStore' ? goldStore(level) : type === 'chickenStore' ? chickenStore(level)
    : type === 'barracks' ? barracks(goblin, level) : type === 'lab' ? lab(level) : type === 'airDefense' ? airDefense(goblin, level) : type === 'cannon' ? cannon(goblin, level) : type === 'mortar' ? mortar(goblin, level) : type === 'workshop' ? workshop() : type === 'necroBarracks' ? necroBarracks(level) : type === 'emeraldMine' ? emeraldMine(level) : type === 'emeraldStore' ? emeraldStore(level) : type === 'aerialBarracks' ? aerialBarracks(level) : type === 'bombTower' ? bombTower(goblin, level) : sarbacaneTower(goblin, level);
  levelParts(g, type, level, goblin);
  return g;
}

/** The aerial barracks: a hut on stilts under a blue roof. Level 2 adds bigger wings and gold trim; level 3 a second pair of wings, a gem and a rope ladder. */
function aerialBarracks(level = 1) {
  const L2 = level >= 2, L3 = level >= 3, gold = 0xe8a830;
  const g = new THREE.Group();
  for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) g.add(cyl(L2 ? 0.1 : 0.07, L2 ? 0.12 : 0.09, 1.3, DARK_WOOD, x, 0.65, z, 5));
  g.add(box(1.6, 0.12, 1.6, WOOD, 0, 1.3, 0)); // platform on stilts
  g.add(box(1.2, 0.9, 1.2, 0x4a7a6a, 0, 1.8, 0), box(0.42, 0.6, 0.05, DOOR, 0, 1.6, 0.61)); // hut and door
  g.add(rot(cone(1.05, 0.8, 0x2f5a8a, 0, 2.65, 0, 4), 0, Math.PI / 4, 0)); // blue roof
  for (const s of [-1, 1]) {
    g.add(rot(box(1.3, 0.05, 0.35, 0xe8d9a0, s * 0.65, 3.1, 0), 0, 0, s * 0.35)); // wings
    if (L2) g.add(rot(box(1.6, 0.05, 0.3, 0xe8d9a0, s * 0.8, 3.0, 0.45), 0, 0, s * 0.45)); // bigger wings, second feather
  }
  if (L2) g.add(box(1.25, 0.1, 1.25, gold, 0, 2.2, 0), box(0.1, 0.9, 1.25, gold, 0.6, 1.8, 0), box(0.1, 0.9, 1.25, gold, -0.6, 1.8, 0)); // gold trim
  if (L3) {
    for (const s of [-1, 1]) g.add(rot(box(1.5, 0.05, 0.3, 0xe8d9a0, s * 0.75, 3.35, -0.2), 0, 0, s * 0.25)); // a third pair of wings
    g.add(ball(0.18, 0x40ff80, 0, 3.1, 0, 1)); // gem on the roof
    g.add(box(0.05, 1.1, 0.05, 0x8b6a44, 0.9, 1.2, 0.9), box(0.25, 0.05, 0.05, 0x8b6a44, 0.9, 1.5, 0.9), box(0.25, 0.05, 0.05, 0x8b6a44, 0.9, 1.1, 0.9)); // rope ladder
  }
  return g;
}

/** Emerald extractor: a metal rig over a pit. A tower holds drills that bore into an emerald vein, a pulley lifts green crystals, and a pipe carries them off.
 * Level 2: a second drill, a crossbeam and a second pipe. Level 3: a third drill, gold bands on the legs, a glowing core and bigger crystals. */
function emeraldMine(level: number) {
  const L2 = level >= 2, L3 = level >= 3;
  const gem = 0x3ddc84, metal = 0x5a5f66, dark = 0x2e3238, wood = 0x6d4526, gold = 0xe8a830;
  const g = new THREE.Group();
  g.add(cyl(1.0, 1.05, 0.25, 0x6a6a64, 0, 0.12, 0, 10)); // stone ring around the pit
  g.add(cyl(0.7, 0.7, 0.05, dark, 0, 0.26, 0, 10)); // the pit
  for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) {
    g.add(cyl(L2 ? 0.1 : 0.08, 0.1, 2.0, metal, x, 1.2, z, 6)); // tower legs
    if (L3) g.add(cyl(0.13, 0.13, 0.12, gold, x, 1.0, z, 6), cyl(0.13, 0.13, 0.12, gold, x, 1.8, z, 6)); // gold bands
  }
  g.add(box(1.4, 0.1, 1.4, metal, 0, 2.25, 0)); // tower top
  for (const x of [-0.6, 0.6]) g.add(box(0.1, 0.1, 1.3, dark, x, 1.6, 0)); // cross braces
  if (L2) g.add(box(0.1, 0.1, 1.3, dark, 0, 2.0, 0), box(1.3, 0.1, 0.1, dark, 0, 2.0, 0)); // crossbeam
  if (L3) g.add(mesh(new THREE.SphereGeometry(0.18, 8, 6), mat(gem, { emissive: 0x20c070, emissiveIntensity: 0.8 }), 0, 2.5, 0)); // glowing core
  const drills = L3 ? [-0.35, 0, 0.35] : L2 ? [-0.25, 0.25] : [0];
  for (const z of drills) {
    g.add(cyl(0.05, 0.05, 1.4, metal, 0, 1.5, z, 6)); // drill shaft
    g.add(cone(0.14, 0.35, 0xb8b8c0, 0, 0.5, z, 6).rotateX(Math.PI)); // drill bit into the vein
  }
  g.add(cyl(0.3, 0.3, 0.12, wood, 0, 2.4, 0, 12).rotateX(Math.PI / 2)); // pulley wheel
  g.add(cyl(0.03, 0.03, 1.5, wood, 0.8, 1.2, 0, 4)); // rope to the crystal basket
  const size = L3 ? 0.55 : 0.4;
  for (let i = 0; i < 2 + level; i++) { // emeralds lifted out of the vein
    const a = i * 2.1;
    g.add(rot(cone(0.1, size, gem, 0.8 + Math.cos(a) * 0.12, 0.2 + (i % 2) * 0.15, Math.sin(a) * 0.12, 5), 0, 0, 0.2));
  }
  g.add(cyl(0.06, 0.06, 1.0, metal, -0.9, 0.6, 0.5, 6).rotateZ(Math.PI / 2)); // pipe carrying the crystals away
  if (L2) g.add(cyl(0.05, 0.05, 1.0, metal, -0.9, 0.6, -0.4, 6).rotateZ(Math.PI / 2)); // second pipe
  return g;
}

/** Emerald reserve: a stone vault with a glowing emerald crystal on a gold-trimmed roof. Level 2 adds pillars with gems; level 3 a crown of floating crystals. */
function emeraldStore(level: number) {
  const L2 = level >= 2, L3 = level >= 3;
  const gem = 0x3ddc84, gold = 0xe8a830, stone = 0x8a8478, roof = 0x2f7a4a;
  const g = new THREE.Group();
  g.add(cyl(1.15, 1.2, 0.15, 0x6a6a64, 0, 0.08, 0, 8)); // stone plinth
  g.add(box(1.5, 0.9, 1.2, stone, 0, 0.6, 0)); // vault
  g.add(box(1.56, 0.08, 1.26, gold, 0, 1.08, 0)); // gold cornice
  g.add(rot(cone(1.0, 0.5, roof, 0, 1.4, 0, 4), 0, Math.PI / 4, 0)); // green roof
  g.add(box(0.4, 0.5, 0.04, DOOR, 0, 0.45, 0.61), box(0.5, 0.08, 0.06, gold, 0, 0.72, 0.62)); // door with a gold lintel
  if (L2) for (const x of [-0.7, 0.7]) g.add(cyl(0.09, 0.1, 0.9, gold, x, 0.55, 0.62, 6), mesh(new THREE.OctahedronGeometry(0.12, 0), mat(gem, { emissive: 0x20c070, emissiveIntensity: 0.9 }), x, 1.1, 0.62)); // pillars topped with gems
  // the glowing emerald in the roof's peak
  g.add(mesh(new THREE.OctahedronGeometry(0.28 + level * 0.04, 0), mat(gem, { emissive: 0x20c070, emissiveIntensity: 1, flatShading: true }), 0, 1.9, 0));
  if (L3) for (let i = 0; i < 4; i++) { // floating crystals around the peak
    const a = (i / 4) * Math.PI * 2;
    g.add(mesh(new THREE.OctahedronGeometry(0.1, 0), mat(0x5ee89a, { emissive: 0x20c070, emissiveIntensity: 0.8 }), Math.cos(a) * 1.0, 1.7 + (i % 2) * 0.2, Math.sin(a) * 1.0));
  }
  return g;
}

/** The necromancer: a green croco in a purple hooded robe with gold trim, a horned skull staff with a purple flame, a skull on its belt and a ghost wisp. Level 2 adds a bigger staff and more skulls; level 3 gold ornaments and a second wisp. */
function necromancer(level: number) {
  // level 2: a dark green robe with a bigger hood, a column of skulls on the gold panel and a crown of three skulls on the staff
  const L2 = level >= 2;
  const robe = L2 ? 0x1f4a3a : 0x5b2a86, robeDark = 0x3d1c5c, trim = 0xd9a040, skin = 0x6fb040, belly = 0xe8c880, bone = 0xf0e8d0, glow = 0xb060ff, belt = 0x6d4526;
  const g = new THREE.Group();
  g.add(scl(cone(0.5, 1.3, robe, 0, 0.6, 0, 6), 1, 1, 0.9)); // robe
  g.add(cyl(0.52, 0.56, 0.1, trim, 0, 0.08, 0, 6)); // gold hem
  g.add(box(0.22, 0.9, 0.04, trim, 0.46, 0.7, 0)); // gold front panel
  g.add(box(1.0, 0.12, 0.8, belt, 0.1, 0.55, 0)); // belt
  g.add(ball(0.13, trim, 0.4, 0.55, 0, 1)); // belt buckle
  g.add(ball(0.12, bone, 0.5, 0.82, 0, 1)); // skull on the chest
  g.add(ball(0.04, 0x222222, 0.6, 0.86, -0.04, 0), ball(0.04, 0x222222, 0.6, 0.86, 0.04, 0)); // skull eyes
  const head = crocoHead(0.95, skin); head.position.set(0.2, 1.35, 0); g.add(head);
  g.add(rot(cone(L2 ? 0.5 : 0.42, L2 ? 1.0 : 0.9, robe, -0.15, 1.6, 0, 6), 0, 0, -0.4)); // hood, leaning back
  g.add(cone(0.06, 0.3, trim, -0.35, 1.75, 0, 4)); // hood point
  // the staff arm: pivots at the shoulder, so it can swing when the necromancer casts (children are relative to the shoulder)
  const staffArm = new THREE.Group();
  staffArm.name = 'arm';
  staffArm.position.set(0.4, 1.0, -0.5);
  staffArm.add(box(0.2, 0.2, 0.2, skin, 0, -0.1, 0), box(0.2, 0.6, 0.2, robe, 0.05, -0.45, 0.05));
  staffArm.add(cyl(0.04, 0.05, 2.0, belt, 0.15, 0, 0, 5)); // staff
  staffArm.add(ball(0.22, bone, 0.15, 1.1, 0, 1)); // staff skull
  if (L2) staffArm.add(ball(0.1, bone, -0.02, 1.28, 0.14, 1), ball(0.1, bone, 0.32, 1.28, -0.14, 1)); // two more skulls on the staff
  for (const z of [-0.12, 0.12]) staffArm.add(cone(0.05, 0.3, bone, 0.1, 1.4, z, 4)); // horns
  for (const z of [-0.08, 0.08]) staffArm.add(ball(0.04, glow, 0.26, 1.12, z, 0)); // glowing eyes
  staffArm.add(mesh(new THREE.ConeGeometry(0.16, 0.5, 6), mat(glow, { emissive: glow, emissiveIntensity: 1, transparent: true, opacity: 0.8 }), 0.15, 1.6, 0)); // purple flame
  const muzzle = new THREE.Object3D(); // where the shadow bolt leaves
  muzzle.name = 'muzzle';
  muzzle.position.set(0.15, 1.5, 0); // the top of the staff
  staffArm.add(muzzle);
  g.add(staffArm);
  g.add(box(0.2, 0.2, 0.2, skin, 0.4, 0.6, 0.35), box(0.2, 0.6, 0.2, robe, 0.5, 0.5, 0.35)); // other arm, reaching out
  g.add(mesh(new THREE.SphereGeometry(0.15, 8, 6), mat(glow, { emissive: glow, emissiveIntensity: 1, transparent: true, opacity: 0.6 }), -0.7, 1.4, 0.55)); // ghost wisp
  if (L2) for (const y of [0.4, 0.65, 0.9]) g.add(ball(0.07, bone, 0.49, y, 0, 1)); // a column of skulls on the gold panel
  g.add(rot(cone(0.1, 0.7, skin, -0.7, 0.35, 0, 5), 0, 0, Math.PI / 2 + 0.3)); // tail
  return g;
}

/** A summoned skeleton: a bone-white skeleton with a glowing purple-eyed skull, a sword and a round wooden shield. */
function skeleton() {
  const bone = 0xeae2cc, dark = 0x2a2236, eye = 0xb060ff, metal = 0x9aa0a8, wood = 0x7a5030;
  const g = new THREE.Group();
  g.add(ball(0.22, bone, 0, 1.05, 0, 1)); // skull
  g.add(box(0.2, 0.1, 0.18, bone, 0.04, 0.85, 0)); // jaw
  for (const z of [-0.09, 0.09]) g.add(ball(0.06, eye, 0.17, 1.08, z, 0)); // glowing eyes
  g.add(box(0.07, 0.6, 0.07, bone, 0, 0.6, 0)); // spine
  for (const y of [0.7, 0.6, 0.5]) g.add(box(0.36, 0.04, 0.05, bone, 0, y, 0)); // ribs
  for (const z of [-0.12, 0.12]) g.add(box(0.07, 0.5, 0.07, bone, 0, 0.2, z)); // legs
  g.add(box(0.07, 0.45, 0.07, bone, 0, 0.7, -0.22), box(0.07, 0.45, 0.07, bone, 0, 0.7, 0.22)); // arms
  g.add(box(0.05, 0.6, 0.12, metal, 0.12, 0.5, -0.36), box(0.05, 0.15, 0.3, dark, 0.12, 0.25, -0.36)); // sword blade and grip
  g.add(cyl(0.3, 0.3, 0.06, wood, 0.05, 0.6, 0.36, 10).rotateX(Math.PI / 2)); // round wooden shield
  g.add(mesh(new THREE.TorusGeometry(0.3, 0.03, 4, 12), metal, 0.05, 0.6, 0.38)); // metal rim
  return g;
}

/** The shadow barracks: a crypt under a cluster of emerald crystals, framed by a bone arch and two skull totems, with purple wisps drifting out of the door. */
/** The shadow barracks: a bone-arched crypt with emerald spikes and skull totems. Level 2 adds two more totems and a ring of purple wisps; level 3 gold trim, a gold crown under the big emerald and a ring of gold-capped spikes. */
function necroBarracks(level = 1) {
  const L2 = level >= 2, L3 = level >= 3, gold = 0xf2c230;
  const bone = 0xe8dcc0, dark = 0x2a2236, emerald = 0x3ddc84, purple = 0xb060ff;
  const g = new THREE.Group();
  g.add(cyl(1.25, 1.35, 0.2, 0x1e1a28, 0, 0.1, 0, 8)); // dark plinth
  g.add(box(1.6, 0.9, 1.4, 0x3a2f48, 0, 0.65, 0)); // crypt
  for (const [x, z] of [[-0.8, 0.7], [0.8, 0.7], [-0.8, -0.7], [0.8, -0.7]]) g.add(rot(cone(0.1, 0.5, emerald, x, 0.25, z, 4), z * 0.3, 0, -x * 0.3)); // emerald spikes at the corners
  g.add(box(0.4, 0.6, 0.05, DOOR, 0, 0.4, 0.73)); // door
  for (const x of [-0.42, 0.42]) g.add(rot(cyl(0.05, 0.05, 1.0, bone, x, 1.0, 0.82, 5), 0, 0, -x * 0.3)); // bone arch legs
  g.add(mesh(new THREE.TorusGeometry(0.45, 0.07, 5, 12, Math.PI), bone, 0, 1.45, 0.82).rotateZ(Math.PI)); // bone arch
  for (const x of [-1.1, 1.1]) { // skull totems
    g.add(cyl(0.06, 0.08, 1.6, dark, x, 0.9, 0.8, 5), ball(0.18, bone, x, 1.8, 0.8, 1));
  }
  g.add(mesh(new THREE.OctahedronGeometry(0.5, 0), mat(emerald, { emissive: 0x20c070, emissiveIntensity: 0.9 }), 0, 1.9, 0)); // big emerald on top
  for (const [x, y, z] of [[-0.35, 2.3, 0.2], [0.35, 2.2, -0.2], [0, 2.55, -0.3]] as const) g.add(mesh(new THREE.OctahedronGeometry(0.2, 0), mat(emerald, { emissive: 0x20c070, emissiveIntensity: 0.8 }), x, y, z));
  for (const [x, y, z] of [[-0.6, 1.1, 1.1], [0.6, 1.5, 1.0]] as const) g.add(mesh(new THREE.SphereGeometry(0.12, 8, 6), mat(purple, { emissive: purple, emissiveIntensity: 1, transparent: true, opacity: 0.6 }), x, y, z)); // purple wisps
  if (L2) {
    for (const x of [-1.5, 1.5]) g.add(cyl(0.06, 0.08, 1.2, dark, x, 0.8, 0.5, 5), ball(0.16, bone, x, 1.5, 0.5, 1)); // two more skull totems
    for (const [x, y, z] of [[-0.9, 1.6, -0.7], [0.9, 1.3, -0.8], [0, 2.0, 0.9]] as const) g.add(mesh(new THREE.SphereGeometry(0.1, 8, 6), mat(purple, { emissive: purple, emissiveIntensity: 1, transparent: true, opacity: 0.6 }), x, y, z)); // a ring of purple wisps
  }
  if (L3) {
    g.add(box(1.7, 0.12, 1.5, gold, 0, 1.15, 0), box(0.1, 0.9, 1.5, gold, 0.85, 0.65, 0), box(0.1, 0.9, 1.5, gold, -0.85, 0.65, 0)); // gold trim on the crypt
    g.add(cyl(0.3, 0.36, 0.15, gold, 0, 2.2, 0, 8)); // gold crown under the big emerald
    for (const [x, z] of [[-0.85, 0.85], [0.85, 0.85], [-0.85, -0.85], [0.85, -0.85]] as const) g.add(ball(0.1, gold, x * 1.05, 0.55, z * 1.05, 1)); // gold-capped corners
  }
  return g;
}

/** The bomb tower: a stone tower where a croco gunner lifts a lit bomb, with a basket of bombs beside him. Level 2 has a fuller basket. */
function bombTower(goblin: boolean, level: number) {
  const stone = goblin ? 0x5a4a3a : 0x8a8478, wood = goblin ? 0x4a3020 : 0x6d4526, iron = 0x3a3a40, bomb = 0x222228;
  const skin = goblin ? 0x8a5a3a : 0x4c9a3f, belly = 0xe2d9a0, basket = 0x8b6a44;
  const g = new THREE.Group();
  g.add(cyl(0.9, 1.0, 2.2, stone, 0, 1.1, 0, 8)); // stone tower
  g.add(cyl(1.1, 1.1, 0.2, wood, 0, 2.3, 0, 8)); // wooden platform
  if (level >= 2) { // reinforced: iron bands round the tower and crenellations
    for (const y of [0.6, 1.4, 2.0]) g.add(cyl(0.98, 1.08, 0.12, level >= 3 ? GOLD : iron, 0, y, 0, 8)); // level 3: gold bands
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; g.add(box(0.28, 0.3, 0.28, stone, Math.cos(a) * 0.95, 2.55, Math.sin(a) * 0.95)); }
  }
  if (level >= 3) { // level 3: gold caps on the crenellations and a flag on the platform (the gunner stays where he is)
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; g.add(box(0.3, 0.08, 0.3, GOLD, Math.cos(a) * 0.95, 2.74, Math.sin(a) * 0.95)); }
    g.add(flag(goblin, 0.7, 2.4, -0.7, 0.9));
  }
  const croco = new THREE.Group(); // the gunner throws from the platform
  croco.name = 'turret';
  croco.position.set(0, 2.27, 0);
  croco.add(box(0.5, 0.5, 0.4, skin, 0, 0.3, 0), box(0.3, 0.3, 0.28, belly, 0.08, 0.25, 0)); // body and belly
  for (const z of [-0.12, 0.12]) croco.add(box(0.12, 0.2, 0.12, skin, 0, 0.1, z)); // legs
  const head = crocoHead(0.7, skin); head.position.set(0.25, 0.7, 0); croco.add(head);
  croco.add(rot(box(0.12, 0.4, 0.12, skin, 0.3, 0.8, 0.25), 0, 0, -0.8)); // raised arm
  croco.add(ball(0.16, bomb, 0.5, 1.02, 0.25, 1)); // the bomb in its hand
  croco.add(mesh(new THREE.SphereGeometry(0.05, 6, 4), mat(0xffa020, { emissive: 0xff6000, emissiveIntensity: 1 }), 0.5, 1.2, 0.25)); // lit fuse
  g.add(croco);
  g.add(cyl(0.25, 0.2, 0.25, basket, -0.6, 2.45, 0.2, 8)); // basket of bombs beside the gunner
  const n = level >= 3 ? 6 : level >= 2 ? 4 : 2;
  for (let i = 0; i < n; i++) g.add(ball(0.13, bomb, -0.6 + (i % 2 ? 0.1 : -0.1), 2.62 + Math.floor(i / 2) * 0.12, 0.2, 0));
  return g;
}

/** The workshop: a timber hut with a hammer sign. */
function workshop() {
  const g = new THREE.Group();
  g.add(box(1.5, 1.0, 1.5, WOOD, 0, 0.5, 0), rot(cone(1.2, 0.8, DARK_WOOD, 0, 1.4, 0, 4), 0, Math.PI / 4, 0)); // walls and roof
  g.add(box(0.4, 0.6, 0.05, DOOR, 0, 0.3, 0.78)); // door
  g.add(box(0.08, 0.8, 0.08, DARK_WOOD, 0.95, 1.0, 0.8), box(0.3, 0.14, 0.14, 0x9a9a9a, 0.95, 1.42, 0.8)); // hammer sign
  return g;
}

/** Height where to float the bar above a building. */
export const BUILDING_TOP: Record<string, number> = { hq: 4.6, sarbacaneTower: 4.3, goldMine: 1.6, chickenFarm: 2.4, goldStore: 4.6, chickenStore: 2.2, barracks: 2.0, cannon: 1.5, mortar: 1.5, camp: 1.9, airDefense: 2.2, lab: 2.2, workshop: 2.0, bombTower: 3.0, aerialBarracks: 3.4, emeraldMine: 1.8, emeraldStore: 2.6, necroBarracks: 2.9 };

// Troop looks per level: skin colours shift and each level adds gear and size.
const CROCO_SKIN = [[0x4c9a3f, 0x3f8f3a, BELLY], [0x3f8a5e, 0x2f7050, 0xd8e0b0], [0x2e6a52, 0x214d3c, 0xe8d890], [0x8a4a2a, 0x5e3018, 0xf0c890], [0x6a2a7a, 0x4a1a5a, 0xe8c8f0], [0x2a2a33, 0x1a1a22, 0xbdbdc8]];

function croco(level: number) {
  const [skin, dark, belly] = CROCO_SKIN[level - 1];
  const g = new THREE.Group();
  for (const z of [-0.1, 0.1]) g.add(box(0.13, 0.25, 0.13, dark, 0, 0.12, z));
  g.add(box(0.36 + level * 0.03, 0.42, 0.34 + level * 0.03, skin, 0, 0.45, 0)); // bulkier each level
  g.add(box(0.06, 0.32, 0.24, belly, 0.19 + level * 0.015, 0.44, 0));
  g.add(box(0.42 + level * 0.03, 0.06, 0.4 + level * 0.03, [0x7a4a24, 0x5a3a1c, 0x8a1f1f, 0x8a1f1f, 0x4a1a5a, 0x222228][level - 1], 0, 0.3, 0)); // belt
  for (let i = 0; i < 3 + level; i++) g.add(box(0.08, 0.06, 0.06 + level * 0.02, dark, -0.18 - level * 0.015, 0.6 - i * 0.09, 0)); // back ridges grow
  const head = crocoHead(0.75, skin); head.position.set(0.12, 0.76, 0); g.add(head);
  g.add(rot(cone(0.14, 0.55 + level * 0.08, skin, -0.4, 0.2, 0, 5), 0, 0, Math.PI / 2 + 0.35));
  const arm = new THREE.Group();
  arm.add(box(0.1, 0.1, 0.1, skin, 0, 0, 0));
  arm.add(rot(cyl(0.035, 0.04, 0.5, DARK_WOOD, 0.05, 0.22, 0, 5), 0, 0, -0.3));
  if (level === 1) arm.add(ball(0.11, 0x8b5a2b, 0.13, 0.47, 0, 0)); // wooden club
  else { // spiked mace, iron then gold
    arm.add(mesh(new THREE.IcosahedronGeometry(0.13, 0), level === 2 ? mat(IRON, { metalness: 0.6, roughness: 0.4 }) : goldMat(), 0.13, 0.5, 0));
    for (const d of [[0, 1, 0], [1, 0, 0], [0, 0, 1], [0, 0, -1], [-1, 0, 0]]) { // spikes pointing outwards
      const dir = new THREE.Vector3(...(d as [number, number, number]));
      const spike = cone(0.035, 0.1, 0xdddddd, 0.13 + dir.x * 0.15, 0.5 + dir.y * 0.15, dir.z * 0.15, 4);
      spike.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      arm.add(spike);
    }
  }
  arm.position.set(0.05, 0.55, 0.24);
  arm.name = 'arm';
  g.add(arm);
  if (level >= 2) { // leather helmet and shoulder pad
    g.add(box(0.3, 0.1, 0.36, 0x6d4526, 0.08, 0.93, 0), box(0.14, 0.12, 0.14, 0x6d4526, 0.02, 0.66, 0.22));
  }
  if (level >= 3) { // iron helmet with horns, chest plate, cape
    g.add(box(0.34, 0.12, 0.4, IRON, 0.08, 0.98, 0));
    for (const z of [-0.2, 0.2]) g.add(rot(cone(0.05, 0.2, 0xefe6cc, 0.08, 1.08, z, 5), z > 0 ? 0.6 : -0.6, 0, 0));
    g.add(box(0.06, 0.3, 0.3, 0x9a9aa8, 0.22, 0.47, 0));
    g.add(rot(box(0.04, 0.5, 0.36, 0xb3262a, -0.22, 0.5, 0), 0, 0, -0.15));
  }
  if (level >= 4) { // warlord: gold crown on the helmet, gold spikes down the back, a longer dark red cape
    g.add(mesh(new THREE.BoxGeometry(0.36, 0.05, 0.38), goldMat(), 0.08, 1.06, 0));
    for (const z of [-0.18, 0, 0.18]) g.add(mesh(new THREE.ConeGeometry(0.05, 0.22, 5), goldMat(), -0.2, 0.8, z));
    g.add(rot(box(0.04, 0.75, 0.5, 0x8a1f1f, -0.26, 0.38, 0), 0, 0, -0.15));
  }
  const EMERALD = mat(0x3ddc84, { emissive: 0x20c070, emissiveIntensity: 0.9 });
  if (level >= 5) { // champion: gold shoulder plates and an emerald set in the crown
    for (const z of [-0.24, 0.24]) g.add(mesh(new THREE.BoxGeometry(0.22, 0.1, 0.12), goldMat(), 0.02, 0.7, z));
    g.add(mesh(new THREE.OctahedronGeometry(0.06, 0), EMERALD, 0.27, 1.06, 0));
  }
  if (level >= 6) { // legend: a tall gold crown with three points, an emerald on the chest, a longer cape
    for (const z of [-0.12, 0, 0.12]) g.add(mesh(new THREE.ConeGeometry(0.05, 0.3, 5), goldMat(), 0.08, 1.2, z));
    g.add(mesh(new THREE.OctahedronGeometry(0.07, 0), EMERALD, 0.27, 0.6, 0));
    g.add(rot(box(0.04, 0.9, 0.56, 0x222228, -0.27, 0.32, 0), 0, 0, -0.12));
  }
  g.scale.setScalar([1, 1.1, 1.2, 1.3, 1.4, 1.5][level - 1]);
  return g;
}

/** The croco sarbacane: a chibi croco with a bamboo blowpipe in its mouth. Level 2 adds a bigger quiver and a leather strap; level 3 has two pipes and gold armour.
 Level 4: a red feather crest. Level 5: an iron shell over the back. Level 6: the shell turns gold, with a gold crown, an emerald and gold pipe bands. */
function crocoSarbacane(level: number, size = 1) {
  const L2 = level >= 2, L3 = level >= 3, L4 = level >= 4;
  const skin = [0x7cc24a, 0x5ea83a, 0x4a9a32, 0x3fa6a0, 0x2f8a7a, 0x2a4a3a][level - 1], dark = [0x3a7a2a, 0x2e6a22, 0x25601f, 0x2a7a72, 0x22584a, 0x162a22][level - 1];
  const bamboo = [0xd9a85a, 0xc8944a, 0xe0b060, 0xb8945a, 0xa0804a, 0x8a6a3a][level - 1], leather = 0x7a4a2a;
  const g = new THREE.Group();
  g.add(scl(ball(0.3, skin, 0, 0.35, 0), 1, 0.95, 1.1)); // round body
  g.add(scl(ball(0.2, BELLY, 0.1, 0.3, 0), 0.9, 0.9, 1.1)); // belly
  for (const z of [-0.22, 0.22]) g.add(ball(0.12, skin, 0.08, 0.1, z), box(0.2, 0.08, 0.14, BELLY, 0.14, 0.04, z)); // stubby legs and feet
  for (const x of [-0.2, -0.05, 0.1]) g.add(cone(0.05, 0.12, dark, x, 0.62, 0, 4)); // back spikes
  g.add(rot(cone(0.11, 0.6, skin, -0.55, 0.22, 0, 5), 0, 0, Math.PI / 2)); // tail
  g.add(ball(0.27, skin, 0.3, 0.72, 0)); // head
  g.add(box(0.3, 0.16, 0.2, skin, 0.5, 0.66, 0), box(0.28, 0.07, 0.16, BELLY, 0.5, 0.56, 0)); // snout and jaw
  for (const z of [-0.07, 0.07]) g.add(cone(0.02, 0.05, 0xffffff, 0.6, 0.6, z, 4)); // teeth
  for (const z of [-0.2, 0.2]) g.add(ball(0.08, 0xffffff, 0.5, 0.82, z), ball(0.04, 0x1a1a1a, 0.56, 0.84, z * 1.1, 0), box(0.14, 0.04, 0.05, dark, 0.48, 0.95, z)); // eyes and angry brows
  const mouthY = 0.6; // the pipes start inside the mouth
  for (const z of L3 ? [-0.07, 0.07] : [0]) g.add(rot(cyl(0.035, 0.045, 0.95, bamboo, 1.05, mouthY, z, 7), 0, 0, Math.PI / 2), rot(cyl(0.05, 0.05, 0.08, level === 6 ? GOLD : skin, 1.3, mouthY, z, 7), 0, 0, Math.PI / 2)); // blowpipes with a green band, gold at level 6
  g.add(ball(0.08, skin, 0.9, mouthY, 0.12), ball(0.08, skin, 0.9, mouthY, -0.12)); // hands holding the pipes
  for (const z of L3 ? [-0.07, 0.07] : [0]) { const mz = new THREE.Object3D(); mz.name = "muzzle"; mz.position.set(1.55, mouthY, z); g.add(mz); } // where each arrow leaves its pipe
  const qh = L2 ? 0.5 : 0.42, qr = L2 ? 0.12 : 0.09, qy = 0.55, qTop = qy + qh / 2;
  g.add(cyl(qr, qr * 0.9, qh, bamboo, -0.25, qy, -0.12, 8)); // quiver on the back
  for (let i = 0; i < 3; i++) { const x = -0.25 + (i - 1) * 0.05; g.add(cyl(0.012, 0.012, 0.5, 0xd8c090, x, qTop, -0.12, 4), cone(0.035, 0.1, 0xd84a3a, x, qTop + 0.3, -0.12, 4)); } // arrows sticking out of the quiver
  if (L2) g.add(rot(box(0.07, 0.5, 0.42, leather, 0.05, 0.4, 0), 0, 0, 0.5), ball(0.05, 0xf2c230, 0.12, 0.42, 0.16)); // leather strap and buckle
  if (L3) g.add(box(0.3, 0.12, 0.36, GOLD, 0.02, 0.6, 0), box(0.08, 0.2, 0.36, GOLD, 0.25, 0.3, 0), ball(0.05, 0x40ff80, 0.25, 0.5, 0), box(0.03, 0.35, 0.22, 0x2f8a3a, -0.25, 0.25, 0)); // gold armour, green gem and cape
  if (L4) for (const z of [-0.06, 0, 0.06]) g.add(rot(cone(0.035, 0.32, 0xd84a3a, 0.2, 1.1, z, 4), 0, 0, 0.35)); // red feather crest
  if (level >= 5) g.add(scl(ball(0.33, level === 6 ? GOLD : IRON, 0, 0.42, 0, 1), 1.05, 0.6, 1.15)); // armoured shell over the back
  if (level >= 6) { // a gold crown and an emerald on the shell
    g.add(box(0.3, 0.06, 0.3, GOLD, 0.3, 0.98, 0));
    for (const z of [-0.1, 0, 0.1]) g.add(cone(0.035, 0.14, GOLD, 0.3, 1.09, z, 4));
    g.add(ball(0.06, 0x40ff80, 0.36, 0.46, 0));
  }
  g.scale.setScalar(size); // the same size at every level; the troop uses 0.8 (shortcut: a fixed value, tune here)
  return g;
}

const BABY_SKIN = [[0x67b85a, 0x3f8f3a], [0x5fb08a, 0x3a8060], [0x5aa0b0, 0x2f6a7a], [0x6a6a8a, 0x4a4a66], [0x3a3a4a, 0x26263a], [0x2a2a33, 0x14141c]];

function babyCroco(level: number) {
  const [skin, dark] = BABY_SKIN[level - 1];
  const g = new THREE.Group();
  const lean = level >= 5; // from level 5: a lean, low-slung sneak with long legs, a tapering tail and claws
  if (lean) {
    g.add(box(0.5, 0.16, 0.22, skin, -0.02, 0.27, 0), box(0.26, 0.12, 0.2, skin, -0.2, 0.22, 0)); // long torso and hips
    for (const x of [-0.16, 0.14]) for (const z of [-0.1, 0.1]) {
      g.add(box(0.07, 0.2, 0.07, dark, x, 0.1, z)); // long legs
      for (const dz of [-0.03, 0, 0.03]) g.add(rot(cone(0.012, 0.05, 0xe8e0c8, x + 0.06, 0.02, z + dz, 3), 0, 0, -Math.PI / 2)); // claws
    }
    g.add(box(0.2, 0.1, 0.1, skin, -0.3, 0.24, 0), box(0.18, 0.08, 0.08, skin, -0.46, 0.22, 0), rot(cone(0.035, 0.18, skin, -0.6, 0.2, 0, 4), 0, 0, Math.PI / 2)); // tapering tail
    for (let i = 0; i < 5; i++) g.add(cone(0.035, 0.14, dark, -0.26 + i * 0.1, 0.42, 0, 4)); // crest of spikes
  } else { // levels 1-4: round chibi body; level 4 stands a little taller on longer legs, the step towards the lean sneak
    const up = level === 4 ? 0.04 : 0;
    g.add(box(level === 4 ? 0.5 : 0.38 + level * 0.03, 0.16, 0.22, skin, 0, 0.16 + up, 0));
    for (const x of [-0.12, 0.12]) for (const z of [-0.12, 0.12]) g.add(box(0.07, 0.1 + 2 * up, 0.07, dark, x, 0.05 + up, z));
    if (level === 4) g.add(box(0.3, 0.1, 0.1, skin, -0.4, 0.2, 0)); // blunt stub tail, no pointed blade
    else g.add(rot(cone(0.09, 0.35 + level * 0.06, skin, -0.35, 0.15, 0, 5), 0, 0, Math.PI / 2));
    if (level >= 2) for (let i = 0; i < 4; i++) g.add(cone(0.04, 0.1, dark, 0.12 - i * 0.1, 0.28 + up, 0, 4)); // spiky back
  }
  const head = crocoHead(0.5, skin); head.position.set(0.27, lean ? 0.34 : level === 4 ? 0.28 : 0.24, 0); g.add(head);
  if (level === 3 || level === 4) { // bandana and gold tooth necklace
    g.add(box(0.2, 0.06, 0.26, 0xb3262a, 0.24, 0.33, 0), rot(box(0.12, 0.04, 0.05, 0xb3262a, 0.12, 0.33, 0.1), 0, 0.6, 0));
    for (const z of [-0.08, 0, 0.08]) g.add(cone(0.025, 0.07, GOLD, 0.2, 0.12, z, 4).rotateZ(Math.PI));
  }
  if (level >= 4) g.add(box(0.12, 0.05, 0.3, 0x14141c, 0.36, lean ? 0.36 : 0.34, 0)); // thief's black eye mask
  if (lean) g.add(box(0.4, 0.14, 0.26, 0x3a2418, 0.02, 0.28, 0)); // leather vest
  if (level === 5) { // bandit: a heavy loot sack over the shoulder and iron pauldrons
    g.add(ball(0.15, 0x9a7a3a, -0.1, 0.42, 0.12, 1));
    for (const z of [-0.14, 0.14]) g.add(ball(0.07, IRON, -0.02, 0.4, z, 1));
  }
  if (level >= 6) { // thief king: gold-trimmed breastplate, a gold crown with an emerald, a dark cape, a sack stuffed with gold
    g.add(mesh(new THREE.BoxGeometry(0.3, 0.12, 0.24), goldMat(), 0.04, 0.28, 0));
    g.add(mesh(new THREE.BoxGeometry(0.2, 0.04, 0.22), goldMat(), 0.27, 0.42, 0));
    for (const z of [-0.08, 0, 0.08]) g.add(mesh(new THREE.ConeGeometry(0.03, 0.12, 4), goldMat(), 0.25, 0.48, z));
    g.add(mesh(new THREE.OctahedronGeometry(0.05, 0), mat(0x3ddc84, { emissive: 0x20c070, emissiveIntensity: 0.9 }), 0.38, 0.42, 0));
    g.add(rot(box(0.04, 0.5, 0.36, 0x14141c, -0.3, 0.3, 0), 0, 0, -0.15));
    g.add(mesh(new THREE.IcosahedronGeometry(0.17, 1), goldMat(), -0.1, 0.42, 0.12));
  }
  g.scale.setScalar([1, 1.1, 1.22, 1.3, 1.38, 1.46][level - 1]);
  return g;
}

/** Anti-air harpoon launcher: big crossbow on a swivel (named turret, aims along +Z and upwards). */
/** One crossbow, aimed at the sky. Level 2 adds iron on the bow; copper from level 4. */
function crossbow(goblin: boolean, level: number) {
  const wood = goblin ? 0x4a3424 : 0x7a5430, tilt = Math.PI / 2 - 0.5;
  const g = new THREE.Group();
  g.add(box(0.5, 0.18, 0.5, goblin ? 0x5a4026 : WOOD, 0, 0.1, 0)); // base
  g.add(rot(box(0.12, 1.2, 0.12, wood, 0, 0.5, 0.15), tilt, 0, 0)); // stock
  g.add(rot(box(1.2, 0.08, 0.1, wood, 0, 0.75, 0.55), 0.5, 0, 0)); // bow arms
  g.add(rot(cyl(0.01, 0.01, 1.15, 0xf1ead2, 0, 0.68, 0.42, 3), 0, 0, Math.PI / 2)); // string
  g.add(rot(cyl(0.035, 0.035, 1.1, 0x8b5a2b, 0, 0.55, 0.1, 5), tilt, 0, 0), rot(cone(0.07, 0.18, 0xdddddd, 0, 0.86, 0.6, 4), tilt, 0, 0)); // harpoon
  if (level >= 2) g.add(rot(box(1.22, 0.12, 0.12, level >= 4 ? 0xb8733a : IRON, 0, 0.75, 0.55), 0.5, 0, 0)); // iron (copper) bow plate
  return g;
}

/** One harpoon crossbow on a stone base, always at the same height. Level 2: a wooden palisade. Level 3: a wooden deck with corner posts.
 Level 4: a copper shield wall behind it. Level 5: a round stone wall with gold battlements and four emerald beacons. */
function airDefense(goblin: boolean, level = 1) {
  const L2 = level >= 2, L3 = level >= 3, L4 = level >= 4, L5 = level >= 5;
  const g = new THREE.Group();
  g.add(cyl(0.8, 0.88, 0.35, goblin ? 0x7a6a5a : STONE, 0, 0.17, 0, 8));
  if (L2) for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.add(box(0.12, 0.5, 0.12, DARK_WOOD, Math.cos(a) * 0.74, 0.6, Math.sin(a) * 0.74)); } // palisade posts on the wall
  g.add(cyl(0.25, 0.3, 0.3, DARK_WOOD, 0, 0.5, 0, 8));
  if (L3) { // a wooden deck round the pillar, with four corner posts
    g.add(box(1.5, 0.1, 1.5, goblin ? 0x5a4026 : WOOD, 0, 0.42, 0));
    for (const [x, z] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) g.add(cyl(0.06, 0.06, 0.3, DARK_WOOD, x, 0.62, z, 5));
    g.add(lantern(-0.7, 0.77, -0.7), lantern(0.7, 0.77, 0.7)); // lanterns on two corner posts
  }
  if (L4) g.add(box(1.4, 0.45, 0.08, 0xb8733a, 0, 0.7, -0.6)); // copper shield wall behind the crossbow
  if (L5) { // a fortress ring: a stone wall with gold battlements, four emerald beacons on it, and a gold plate under the crossbow
    g.add(gold(new THREE.CylinderGeometry(0.9, 0.9, 0.05, 12), 0, 0.02, 0));
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2, x = Math.cos(a) * 1.05, z = Math.sin(a) * 1.05, turn = -a - Math.PI / 2; // each piece faces along the wall
      g.add(rot(box(0.42, 0.6, 0.22, STONE, x, 0.3, z), 0, turn, 0));
      g.add(rot(gold(new THREE.BoxGeometry(0.2, 0.14, 0.22), x, 0.67, z), 0, turn, 0));
    }
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; g.add(mesh(new THREE.OctahedronGeometry(0.2, 0), mat(0x40ff80, { emissive: 0x20c070, emissiveIntensity: 0.9 }), Math.cos(a) * 1.05, 0.9, Math.sin(a) * 1.05)); }
  }
  const turret = new THREE.Group();
  turret.add(crossbow(goblin, level)); // one arrow only, at every level
  turret.position.y = 0.65; // the crossbow stays at its height: levels change the base instead
  turret.name = 'turret';
  g.add(turret);
  g.add(flag(goblin, 0.65, 0.35, -0.65, 0.9));
  return g;
}

/** Laboratory: a stone hut with bubbling flasks outside; a second flask at level 2. */
function lab(level: number) {
  const g = new THREE.Group();
  g.add(box(1.6, 0.9, 1.6, STONE, 0, 0.45, 0));
  g.add(cone(1.2, 0.8, 0x6a3a8a, 0, 1.3, 0, 4).rotateY(Math.PI / 4));
  g.add(box(0.4, 0.55, 0.04, DOOR, 0, 0.28, 0.81));
  const flask = (x: number, z: number, glow: number) => {
    g.add(cyl(0.2, 0.28, 0.5, 0xcfe6f0, x, 0.25, z, 8), mesh(new THREE.SphereGeometry(0.17, 8, 6), mat(glow, { emissive: glow, emissiveIntensity: 0.6 }), x, 0.62, z));
  };
  flask(1.15, 0.45, 0x7dff6a);
  if (level >= 2) flask(-1.15, -0.45, 0xf0a0ff);
  if (level >= 3) { // bubbling cauldron and a copper antenna
    g.add(cyl(0.32, 0.25, 0.35, 0x2a2a30, 1.1, 0.18, -0.6, 10), mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 10), mat(0x40ffd0, { emissive: 0x20c0a0, emissiveIntensity: 0.8 }), 1.1, 0.36, -0.6));
    g.add(cyl(0.03, 0.03, 0.9, 0xb87333, 0, 2.0, 0, 5), ball(0.09, 0x7dff6a, 0, 2.48, 0, 1));
  }
  if (level >= 4) { // a third flask and a second cauldron, matching the first
    flask(-1.15, 0.45, 0xffd060);
    g.add(cyl(0.32, 0.25, 0.35, 0x2a2a30, -1.1, 0.18, -1.15, 10), mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 10), mat(0x40ffd0, { emissive: 0x20c0a0, emissiveIntensity: 0.8 }), -1.1, 0.36, -1.15)); // behind the pink flask
  }
  if (level >= 5) { // gold rings on the antenna, flask rims and cauldron rims
    for (const y of [1.8, 2.2]) g.add(gold(new THREE.TorusGeometry(0.1, 0.025, 4, 10), 0, y, 0).rotateX(Math.PI / 2));
    for (const [x, z] of [[1.15, 0.45], [-1.15, -0.45], [-1.15, 0.45]]) g.add(gold(new THREE.TorusGeometry(0.22, 0.03, 4, 10), x, 0.84, z).rotateX(Math.PI / 2));
    for (const [x, z] of [[1.1, -0.6], [-1.1, -1.15]]) g.add(gold(new THREE.TorusGeometry(0.3, 0.04, 4, 10), x, 0.37, z).rotateX(Math.PI / 2));
    g.add(gold(new THREE.BoxGeometry(1.7, 0.07, 1.7), 0, 0.92, 0));
  }
  return g;
}

/** Explosive-croco launcher: a croco gunner pushing a small catapult loaded with a lit bomb-croco. */
export function bombCroco(level: number) {
  const g = new THREE.Group();
  g.add(box(0.26, 0.12, 0.14, level === 1 ? 0xd0402a : 0x8a3ad0, 0, 0, 0), box(0.12, 0.08, 0.1, level === 1 ? 0xd0402a : 0x8a3ad0, 0.17, -0.01, 0));
  for (const z of [-0.04, 0.04]) g.add(ball(0.025, 0xffffff, 0.08, 0.07, z, 0));
  g.add(cyl(0.012, 0.012, 0.12, 0x222222, -0.08, 0.1, 0, 4), mesh(new THREE.SphereGeometry(0.03, 6, 4), mat(0xffa020, { emissive: 0xff6000, emissiveIntensity: 1 }), -0.08, 0.17, 0));
  return g;
}

function crocoLauncher(level: number) {
  // each level builds on the one before; level 3 repaints the gunner blue and the frame red-lacquered
  const skin = [0x5a9a3f, 0x3f7a8a, 0x3a5fb0, 0xa0622a, 0xc03040][level - 1], wood = [WOOD, DARK_WOOD, 0x8a2a2a, 0x8a2a2a, 0x1f2a5a][level - 1];
  const L3 = level >= 3, L4 = level >= 4, L5 = level >= 5, wr = L3 ? 0.14 : 0.1; // wheels grow at level 3
  const g = new THREE.Group();
  // gunner, standing behind the catapult
  for (const z of [-0.08, 0.08]) g.add(box(0.11, 0.22, 0.11, skin, -0.3, 0.11, z - 0.22));
  g.add(box(0.3, 0.36, 0.28, skin, -0.3, 0.4, -0.22), box(0.05, 0.26, 0.2, BELLY, -0.14, 0.4, -0.22));
  const head = crocoHead(0.6, skin); head.position.set(-0.22, 0.68, -0.22); g.add(head);
  if (level >= 2) g.add(box(0.06, 0.08, 0.28, GOLD, -0.12, 0.76, -0.22), box(0.32, 0.08, 0.32, L5 ? GOLD : IRON, -0.24, 0.84, -0.22)); // goggles and helmet, gold from level 5
  if (L4) g.add(box(0.06, 0.34, 0.34, L5 ? GOLD : 0xb8733a, -0.04, 0.42, -0.22)); // copper shield in front of the gunner, gold at level 5
  if (L5) { // a gold crown on the gunner with an emerald on the shield
    g.add(box(0.2, 0.05, 0.2, GOLD, -0.24, 0.92, -0.22));
    for (const z of [-0.07, 0, 0.07]) g.add(cone(0.03, 0.1, GOLD, -0.24, 1.0, -0.22 + z, 4));
    g.add(ball(0.05, 0x40ff80, -0.02, 0.42, -0.22));
  }
  // catapult
  g.add(box(0.7, 0.12, 0.4, wood, 0.15, 0.2, 0.15));
  for (const x of [-0.12, 0.42]) for (const z of [-0.06, 0.36]) g.add(rot(cyl(wr, wr, 0.05, DARK_WOOD, x, wr, z, 8), Math.PI / 2, 0, 0));
  if (L3) for (const x of [-0.12, 0.42]) for (const z of [-0.06, 0.36]) g.add(rot(cyl(wr + 0.02, wr + 0.02, 0.07, IRON, x, wr, z, 8), Math.PI / 2, 0, 0)); // iron rims on the wheels
  const post = L5 ? GOLD : L4 ? 0xb8733a : wood; // copper uprights from level 4, gold at level 5
  g.add(box(0.08, 0.35, 0.08, post, 0.1, 0.42, 0.0), box(0.08, 0.35, 0.08, post, 0.1, 0.42, 0.3));
  if (level >= 2) for (const x of [-0.1, 0.4]) g.add(box(0.05, 0.14, 0.42, L5 ? GOLD : IRON, x, 0.2, 0.15)); // iron reinforcements, gold from level 5
  const arm = new THREE.Group();
  arm.add(rot(box(0.6, 0.06, 0.08, L5 ? GOLD : L4 ? 0xb8733a : wood, -0.25, 0, 0), 0, 0, -0.5)); // copper-banded arm from level 4, gold at level 5
  arm.add(cyl(0.12, 0.08, 0.08, DARK_WOOD, -0.5, 0.17, 0, 8));
  const bomb = bombCroco(level); bomb.position.set(-0.5, 0.26, 0); arm.add(bomb);
  if (L3) arm.add(box(0.2, 0.18, 0.2, STONE, 0.22, -0.1, 0)); // stone counterweight
  if (L5) arm.add(ball(0.05, 0x40ff80, -0.5, 0.36, 0)); // emerald on the sling
  arm.position.set(0.1, 0.6, 0.15);
  arm.name = 'arm';
  g.add(arm);
  if (level >= 2) g.add(flag(false, 0.45, 0.26, 0.32, 0.7));
  g.scale.setScalar([1, 1.12, 1.18, 1.24, 1.3][level - 1]);
  return g;
}

/** Healer: a fluffy orange highland calf with pink fairy wings (wingL/wingR pivot at the shoulders), like the reference art. */
function healer(level: number) {
  const L2 = level >= 2, L3 = level >= 3; // a fairy cow: from level 2 a white coat with pink spots and an udder; level 3 gold spots and crown
  const fur = level === 1 ? 0xd0702a : 0xfff4e8, dark = 0x5a3a24, horn = L3 ? GOLD : 0xf0e0b0, spot = L3 ? GOLD : 0xf4a6d8;
  const g = new THREE.Group();
  g.add(box(0.6, 0.36, 0.34, fur, 0, 0.36, 0)); // fluffy body
  if (L2) { // cow patches on both sides and the top, and a pink udder between the legs
    for (const z of [-0.172, 0.172]) g.add(box(0.13, 0.12, 0.02, spot, 0.1, 0.42, z), box(0.12, 0.1, 0.02, spot, -0.12, 0.3, z));
    g.add(box(0.12, 0.02, 0.1, spot, 0.05, 0.545, -0.05), box(0.2, 0.1, 0.16, 0xf4a6d8, 0, 0.15, 0));
  }
  // cow tail hanging from the rear, with a dark tuft at the end
  g.add(rot(cyl(0.025, 0.02, 0.42, fur, -0.44, 0.23, 0, 5), 0, 0, 2.6), ball(0.06, dark, -0.55, 0.05, 0, 1));
  for (const x of [-0.22, 0.22]) for (const z of [-0.12, 0.12]) g.add(box(0.1, 0.22, 0.1, fur, x, 0.11, z), box(0.12, 0.06, 0.12, dark, x, 0.01, z)); // legs and hooves
  const head = new THREE.Group();
  head.add(box(0.3, 0.3, 0.3, fur, 0, 0, 0), box(0.12, 0.1, 0.22, 0xf0a8a0, 0.18, -0.06, 0)); // head and pink muzzle
  for (const z of [-0.1, 0.1]) { head.add(cone(0.04, 0.2, horn, -0.02, 0.2, z, 5)); head.add(ball(0.03, 0x1a1a1a, 0.16, 0.04, z * 1.4, 1)); } // horns and eyes
  head.add(box(0.2, 0.08, 0.2, fur, -0.02, 0.18, 0)); // fringe
  if (L2 && !L3) for (let i = 0; i < 3; i++) head.add(ball(0.05, i === 1 ? 0xf4a6d8 : 0x6ad080, -0.02 + (i - 1) * 0.1, 0.24, 0, 1)); // flower wreath on the fringe
  if (L3) head.add(box(0.2, 0.05, 0.2, GOLD, -0.02, 0.25, 0), cyl(0.17, 0.17, 0.05, GOLD, 0, -0.17, 0, 8)); // gold crown and collar
  head.position.set(0.36, 0.6, 0);
  g.add(head);
  for (const side of [1, -1]) {
    const w = new THREE.Group();
    // butterfly wings: a big upper pair and a small lower pair, thin flat ellipsoids spread sideways, with an eyespot
    const ws = [1, 1.6, 2][level - 1]; // wing size grows each level
    const upper = ball(1, [0xf4a6d8, 0xf8b8e0, 0xc8a0ff][level - 1], 0, 0.06, side * 0.3, 1); upper.scale.set(0.05, 0.22 * ws, 0.34 * ws);
    const lower = ball(1, L3 ? 0xffd0f0 : 0xc9a0f0, 0, -0.08, side * 0.2, 1); lower.scale.set(0.05, 0.13 * ws, 0.2 * ws);
    const eye = ball(1, 0x6a3a9a, 0.02, -0.08, side * 0.2, 1); eye.scale.set(0.03, 0.05, 0.06);
    w.add(upper, lower, eye);
    w.position.set(0, 0.58, side * 0.12); // middle of the back
    w.name = side > 0 ? 'wingL' : 'wingR';
    g.add(w);
  }
  g.scale.setScalar([1, 1.12, 1.24][level - 1]);
  return g;
}

/** Fire-spitting croco, from the reference art: rocky plates and back spikes, lava cracks from level 2. Faces +x. */
function fireCroco(level: number) {
  const L2 = level >= 2, L3 = level >= 3;
  const skin = [0x4f7a3a, 0x4a3a32, 0xb0302a, 0x2a1a18][level - 1], lava = 0xff6a1a;
  const g = new THREE.Group();
  const big = 1 + (level - 1) * 0.2; // each level is bigger
  g.add(box(0.6 * big, 0.36 * big, 0.36 * big, skin, 0, 0.42 * big, 0)); // body
  g.add(box(0.5 * big, 0.2 * big, 0.3 * big, 0xe2c08a, 0.05, 0.25 * big, 0)); // pale belly
  for (const [x, z] of [[0.2, -0.18], [0.2, 0.18], [-0.2, -0.18], [-0.2, 0.18]]) g.add(box(0.14, 0.26, 0.14, skin, x * big, 0.13 * big, z * big)); // legs
  g.add(box(0.36 * big, 0.2 * big, 0.2 * big, skin, -0.42 * big, 0.36 * big, 0)); // tail base
  g.add(box(0.24 * big, 0.14 * big, 0.14 * big, skin, -0.62 * big, 0.3 * big, 0)); // tail tip
  const head = crocoHead(0.75 * big, skin); head.position.set(0.42 * big, 0.66 * big, 0); g.add(head);
  for (let i = 0; i < 4 + level; i++) { // back spikes, lava-coloured from level 2
    const s = box(0.08, 0.2 * big, 0.08, L2 ? lava : 0x8a3a20, (0.3 - i * 0.16) * big, 0.72 * big, 0);
    s.rotation.z = 0.3; g.add(s);
  }
  if (L2) for (const z of [-0.19, 0.19]) for (let i = 0; i < 3; i++) g.add(box(0.2, 0.03, 0.02, lava, -0.1 + i * 0.2, 0.42 * big, z * big)); // lava cracks on the flanks
  if (L3) for (const x of [-0.2, 0.2]) g.add(box(0.12, 0.03, 0.14, lava, x * big, 0.02, 0.2 * big)); // glowing feet
  if (L3) for (let i = 0; i < 5; i++) g.add(box(0.04, 0.4 * big, 0.4 * big, 0x3a0c08, (-0.2 + i * 0.1) * big, 0.42 * big, 0)); // dark stripes across the red body
  if (level >= 4) { // inferno: a glowing maw, lit from inside; added to the head so nothing floats
    const maw = mat(0xffa020, { emissive: 0xff5a00, emissiveIntensity: 1 });
    head.add(mesh(new THREE.BoxGeometry(0.4, 0.05, 0.24), maw, 0.42, -0.14, 0)); // glowing lower jaw
    head.add(mesh(new THREE.BoxGeometry(0.2, 0.05, 0.2), maw, 0.62, -0.02, 0)); // glow at the end of the mouth
  }
  return g;
}

/** Flying bomber croco: long body, bat wings (wingL/wingR pivot at the shoulders), bombs strapped underneath. */
function flyingCroco(level: number) {
  const L3 = level >= 3; // level 3: indigo hide, gold wings, longer wings, gold back spikes, four bombs
  const skin = [0x4c9a6a, 0x6a4a9a, 0x2e2a6a][level - 1], dark = [0x2f7a4a, 0x4a2f7a, 0x1a1840][level - 1], wing = [0x8fbf6a, 0xb07ad8, 0xe0b040][level - 1];
  const g = new THREE.Group();
  g.add(box(0.6, 0.2, 0.26, skin, 0, 0.3, 0), box(0.5, 0.06, 0.2, BELLY, 0, 0.19, 0));
  const head = crocoHead(0.6, skin); head.position.set(0.38, 0.36, 0); g.add(head);
  g.add(rot(cone(0.1, 0.5, skin, -0.5, 0.3, 0, 5), 0, 0, Math.PI / 2));
  for (let i = 0; i < 4; i++) g.add(box(0.06, 0.06, 0.06, dark, 0.2 - i * 0.14, 0.43, 0)); // back ridge
  if (L3) for (let i = 0; i < 4; i++) g.add(cone(0.03, 0.12, GOLD, 0.2 - i * 0.14, 0.5, 0, 4)); // gold spikes on the ridge
  for (const side of [1, -1]) {
    const w = new THREE.Group();
    w.add(box(0.36, 0.03, L3 ? 0.75 : 0.55, wing, 0, 0, side * 0.3), box(0.04, 0.05, 0.6, dark, 0.16, 0.01, side * 0.3)); // membrane and bone
    for (const x of [-0.12, 0.04]) w.add(box(0.02, 0.04, 0.5, dark, x, 0.01, side * 0.3));
    w.position.set(0.05, 0.38, side * 0.12);
    w.name = side > 0 ? 'wingL' : 'wingR';
    g.add(w);
  }
  const bombs = level === 1 ? [[0, 0]] : level === 2 ? [[0, -0.12], [0, 0.12]] : [[-0.12, -0.12], [-0.12, 0.12], [0.2, -0.12], [0.2, 0.12]];
  for (const [x, z] of bombs) g.add(ball(0.09, 0x222228, x, 0.08, z, 1), cyl(0.01, 0.01, 0.08, 0x8b5a2b, x, 0.18, z, 4));
  g.add(box(0.12, 0.03, 0.3, 0x6d4526, 0, 0.15, 0)); // harness
  if (level >= 2) { // flight goggles, red scarf, armoured back
    g.add(box(0.06, 0.07, 0.26, GOLD, 0.48, 0.46, 0), box(0.1, 0.06, 0.3, 0xb3262a, 0.2, 0.36, 0), rot(box(0.12, 0.03, 0.08, 0xb3262a, 0.08, 0.34, 0.16), 0, 0.5, 0.3));
    g.add(box(0.4, 0.05, 0.22, L3 ? GOLD : IRON, -0.05, 0.42, 0));
  }
  g.scale.setScalar([1.1, 1.22, 1.34][level - 1]);
  return g;
}

/** The colossus: a stone-shelled tank, built at normal size then scaled up (see the setScalar below). Faces +x.
 * Level 2 adds plates, gold spikes and a stone crown of horns; level 3 also gets a gold shell. */
function colossus(level: number) {
  const L2 = level >= 2, L3 = level >= 3;
  const skin = [0x4f7a3a, 0x5a6a34, 0x6a5a3a][level - 1], stone = L2 ? 0x6a6058 : 0x3a322c, shell = L3 ? 0xc9a030 : 0x5a4a40, spike = L2 ? 0xe0b040 : 0xc9b48a, belly = 0xd8c28a;
  const g = new THREE.Group();
  g.add(box(0.7, 0.3, 0.6, skin, 0, 0.3, 0)); // low, wide body
  g.add(box(0.6, 0.12, 0.5, belly, 0.02, 0.16, 0)); // belly
  const plates = L2 ? 5 : 4, spacing = L2 ? 0.13 : 0.16;
  for (let i = 0; i < plates; i++) g.add(box(0.2, L2 ? 0.4 : 0.3, 0.58, shell, (i - (plates - 1) / 2) * spacing, 0.6, 0)); // stone plates over the back
  for (let i = 0; i < plates; i++) g.add(cone(0.06, L2 ? 0.5 : 0.32, spike, (i - (plates - 1) / 2) * spacing, L2 ? 1.0 : 0.92, 0, 4)); // spikes on the shell
  for (const x of [-0.22, 0.22]) for (const z of [-0.3, 0.3]) { // legs with stone bands
    g.add(box(0.2, 0.3, 0.2, skin, x, 0.15, z), box(0.24, 0.07, 0.24, stone, x, 0.24, z), box(0.22, 0.05, 0.22, 0x22201c, x, 0.02, z));
  }

  /** Changer la taille de  g.scale.setScalar(valeur) et faire (npm run models) */
  const head = crocoHead(1, skin); head.position.set(0.5, 0.42, 0); g.add(head);
  g.add(box(0.3, 0.14, 0.36, stone, 0.46, 0.6, 0)); // armoured brow
  if (L2) for (const z of [-0.14, 0.14]) g.add(cone(0.05, 0.35, spike, 0.46, 0.8, z, 4)); // stone crown horns
  g.add(box(0.4, 0.14, 0.18, skin, -0.55, 0.22, 0), box(0.25, 0.1, 0.12, stone, -0.8, 0.2, 0)); // tail with a stone tip
  g.scale.setScalar(1.5); 
  return g;
}

export function troop(kind: string, level = 1): THREE.Group {
  return kind === 'croco' ? croco(level) : kind === 'colossus' ? colossus(level) : kind === 'crocoSarbacane' ? crocoSarbacane(level, 0.8) : kind === 'crocoLauncher' ? crocoLauncher(level) : kind === 'flyingCroco' ? flyingCroco(level) : kind === 'fireCroco' ? fireCroco(level) : kind === 'healer' ? healer(level) : kind === 'whirlCroco' ? whirlCroco(level) : kind === 'dragon' ? dragon(level) : kind === 'necromancer' ? necromancer(level) : kind === 'skeleton' ? skeleton() : babyCroco(level);
}

/** Returns a translucent copy of a model, for placement previews. */
export function ghostOf<T extends THREE.Object3D>(model: T): T {
  model.traverse(o => {
    if (o instanceof THREE.Mesh) { o.material = (o.material as THREE.Material).clone(); Object.assign(o.material, { transparent: true, opacity: 0.55 }); o.castShadow = false; }
  });
  return model;
}
