export type Res = 'gold' | 'chicken' | 'emerald';
export const RESOURCES: Res[] = ['gold', 'chicken', 'emerald'];
/** Which barracks trains a troop or a building: ground troops, flying troops, or the shadow barracks' summoners. */
export type Trainer = 'ground' | 'air' | 'necro';
export type Cost = Partial<Record<Res, number>>;

export const GRID = 35; // tiles per side (about 3x the area of the old 20)

/** Stats of one building level. levels[0] is the initial construction. */
export interface Level {
  cost: Cost;
  sec: number; // build / upgrade time
  hp: number;
  perMin?: number; cap?: number; // producers
  dps?: number; range?: number; // defenses (range in tiles)
  housing?: number; // camps: army places
  store?: number; // storage: max stock of its resource
}

export interface BuildingDef {
  name: string;
  size: number; // footprint in tiles
  max: number; // how many the player may own
  maxByHut?: number[]; // how many by Hutte du Chef level (index 0 = level 1), when that differs from max
  maxLevelByHut?: number[]; // highest level by Hutte du Chef level (index 0 = level 1); default: the hut's level
  hutRequired?: number; // Chief's hut level needed to build it; hidden from the build menu until then (default 1)
  res?: Res; // resource produced
  store?: Res; // resource whose stock it raises the maximum of
  defense?: boolean;
  hitsAir?: boolean; // defense that can shoot flying troops (others only hit the ground)
  splash?: number; // defense: each shot damages every troop within this radius (tiles) of its target
  reload?: number; // defense: seconds between shots (default 0.5); each shot does dps × reload damage
  airOnly?: boolean; // shoots flying troops only
  trains?: Trainer; // which troops it trains
  lab?: boolean; // upgrades troops
  workshop?: boolean; // each finished workshop adds a worker
  loot?: boolean; // goblin version holds loot
  levels: Level[];
}

export const BUILDINGS: Record<string, BuildingDef> = {
  // ---- La base ----
  hq: {
    name: 'Hutte du Chef',
    size: 3,
    max: 1,
    levels: [
      { cost: {}, sec: 0, hp: 1500 },
      { cost: { gold: 800, chicken: 800 }, sec: 300, hp: 2200 },
      { cost: { gold: 4000, chicken: 4000 }, sec: 600, hp: 3200 },
      { cost: { gold: 8000, chicken: 8000 }, sec: 3600, hp: 4500 },
      { cost: { gold: 13000, chicken: 13000 }, sec: 7200, hp: 6000 },
    ],
  },

  // ---- Ressources : mines et réserves ----
  goldMine: {
    name: 'Mine d\'or',
    size: 2,
    max: 4,
    maxByHut: [1, 2, 3, 4, 4],
    maxLevelByHut: [1, 2, 3, 4, 5],
    res: 'gold',
    loot: true,
    levels: [
      { cost: { chicken: 60 }, sec: 30, hp: 400, perMin: 10, cap: 200 },
      { cost: { chicken: 200 }, sec: 600, hp: 550, perMin: 20, cap: 400 },
      { cost: { chicken: 1000 }, sec: 3600, hp: 750, perMin: 40, cap: 800 },
      { cost: { chicken: 2500}, sec: 7200, hp: 950, perMin: 80, cap: 1600 },
      { cost: { chicken: 4000}, sec: 14400, hp: 1200, perMin: 160, cap: 3200 },
    ],
  },

  chickenFarm: {
    name: 'Élevage de poulets',
    size: 2,
    max: 4,
    maxByHut: [1, 2, 3, 4, 4],
    maxLevelByHut: [1, 2, 3, 4, 5],
    res: 'chicken',
    loot: true,
    levels: [
      { cost: { gold: 60 }, sec: 30, hp: 400, perMin: 10, cap: 200 },
      { cost: { gold: 200 }, sec: 600, hp: 550, perMin: 20, cap: 400 },
      { cost: { gold: 1000 }, sec: 3600, hp: 750, perMin: 40, cap: 800 },
      { cost: { gold: 2500 }, sec: 7200, hp: 950, perMin: 80, cap: 1600 },
      { cost: { gold: 4000 }, sec: 14400, hp: 1200, perMin: 160 , cap: 3200 },
    ],
  },

  emeraldMine: {
    name: 'Mine d\'émeraude',
    size: 2,
    max: 1,
    maxByHut: [0, 0, 0, 0, 1],
    maxLevelByHut: [0, 0, 0, 0, 2],
    hutRequired: 5,
    res: 'emerald',
    loot: true,
    levels: [
      { cost: { gold: 4000 }, sec: 6, hp: 500, perMin: 2, cap: 100 },
      { cost: { gold: 8000 }, sec: 600, hp: 700, perMin: 4, cap: 200 }
    ],
  },

  goldStore: {
    name: 'Réserve d\'or',
    size: 2,
    max: 3,
    maxByHut: [1, 2, 3, 4, 4],
    maxLevelByHut: [1, 2, 3, 4, 5],
    store: 'gold',
    loot: true,
    levels: [
      { cost: { chicken: 150 }, sec: 30, hp: 900, store: 1000 },
      { cost: { chicken: 600 }, sec: 90, hp: 1400, store: 2500 },
      { cost: { chicken: 1800 }, sec: 180, hp: 2000, store: 5000 },
      { cost: { chicken: 4000 }, sec: 360, hp: 2600, store: 10000 },
      { cost: { chicken: 10000 }, sec: 720, hp: 3300, store: 20000 },
    ],
  },

  chickenStore: {
    name: 'Réserve de poulets',
    size: 2,
    max: 4,
    maxByHut: [1, 2, 3, 4, 4],
    maxLevelByHut: [1, 2, 3, 4, 5],
    store: 'chicken',
    loot: true,
    levels: [
      { cost: { gold: 150 }, sec: 30, hp: 900, store: 1000 },
      { cost: { gold: 600 }, sec: 90, hp: 1400, store: 2500 },
      { cost: { gold: 1800 }, sec: 180, hp: 2000, store: 5000 },
      { cost: { gold: 4000 }, sec: 360, hp: 2600, store: 10000 },
      { cost: { gold: 10000 }, sec: 720, hp: 3300, store: 20000 },
    ],
  },

  emeraldStore: {
    name: 'Réserve d\'émeraudes',
    size: 2,
    max: 1,
    maxByHut: [0, 0, 0, 0, 1],
    maxLevelByHut: [0, 0, 0, 0, 2],
    hutRequired: 5,
    store: 'emerald',
    loot: true,
    levels: [
      { cost: { gold: 3000 }, sec: 60, hp: 900, store: 500 },
      { cost: { gold: 6000 }, sec: 180, hp: 1300, store: 1000 }
    ],
  },

  // ---- Casernes et laboratoire ----
  barracks: {
    name: 'Caserne du marais',
    size: 2,
    max: 1,
    maxLevelByHut: [1, 2, 3, 4, 4],
    trains: 'ground',
    levels: [
      { cost: { gold: 120 }, sec: 20, hp: 500 },
      { cost: { gold: 500 }, sec: 600, hp: 700 },
      { cost: { gold: 2000 }, sec: 3600, hp: 900 },
      { cost: { gold: 5000 }, sec: 7200, hp: 1100 },
    ],
  },

  aerialBarracks: {
    name: 'Caserne aérienne',
    size: 2,
    max: 1,
    hutRequired: 4,
    maxLevelByHut: [0, 0, 0, 2, 3],
    trains: 'air',
    levels: [
      { cost: { gold: 1200}, sec: 600, hp: 600 },
      { cost: { gold: 2500}, sec: 3600, hp: 800 },
      { cost: { gold: 6000}, sec: 7200, hp: 1000 },
    ],
  },

  necroBarracks: {
    name: 'Caserne des ombres',
    size: 2,
    max: 1,
    maxByHut: [0, 0, 0, 0, 1],
    maxLevelByHut: [0, 0, 0, 0, 2],
    hutRequired: 5,
    trains: 'necro',
    levels: [
      { cost: { gold: 10000, emerald: 100 }, sec: 7200, hp: 600 },
      { cost: { gold: 20000, emerald: 300 }, sec: 3600, hp: 900 }
    ],
  },

  camp: {
    name: 'Camp des troupes',
    size: 3,
    max: 4,
    maxByHut: [1, 2, 2, 3, 4],
    maxLevelByHut: [1, 2, 3, 4, 5],
    levels: [
      { cost: { gold: 100 }, sec: 30, hp: 400, housing: 20 },
      { cost: { gold: 850 }, sec: 600, hp: 550, housing: 35 },
      { cost: { gold: 1900 }, sec: 3600, hp: 700, housing: 50 },
      { cost: { gold: 3000 }, sec: 7200, hp: 850, housing: 70 },
      { cost: { gold: 4500 }, sec: 14400, hp: 1000, housing: 100 },
    ],
  },

  lab: {
    name: 'Laboratoire',
    size: 2,
    max: 1,
    hutRequired: 1,
    lab: true,
    maxLevelByHut: [1, 2, 3, 4, 5],
    levels: [
      { cost: { gold: 350}, sec: 30, hp: 500 },
      { cost: { gold: 800}, sec: 300, hp: 700 },
      { cost: { gold: 2200}, sec: 600, hp: 900 },
      { cost: { gold: 5000}, sec: 3600, hp: 1100 },
      { cost: { gold: 12000}, sec: 7200, hp: 1300 },
    ],
  },

  workshop: {
    name: 'Atelier de l\'ouvrier',
    size: 2,
    max: 3,
    maxByHut: [1, 1, 2, 2, 3],
    hutRequired: 1,
    workshop: true,
    levels: [
      { cost: { gold: 100 }, sec: 60, hp: 450 },
    ],
  },

  // ---- Défenses ----
  cannon: {
    name: 'Canon à noix de coco',
    size: 2,
    max: 4,
    maxByHut: [1, 2, 3, 4, 4],
    maxLevelByHut: [1, 2, 3, 4, 5],
    defense: true,
    reload: 0.7,
    levels: [
      { cost: { gold: 150 }, sec: 30, hp: 300, dps: 30, range: 6 },
      { cost: { gold: 650 }, sec: 300, hp: 500, dps: 50, range: 6 },
      { cost: { gold: 1500 }, sec: 3600, hp: 700, dps: 70, range: 6 },
      { cost: { gold: 4000 }, sec: 7200, hp: 900, dps: 90, range: 6 },
      { cost: { gold: 7000 }, sec: 14400, hp: 1100, dps: 11, range: 6 },
    ],
  },

  mortar: {
    name: 'Mortier',
    size: 2,
    max: 2,
    maxByHut: [0, 0, 1, 2, 2],
    maxLevelByHut: [0, 0, 2, 4, 5],
    hutRequired: 3,
    defense: true,
    splash: 1.5,
    reload: 1,
    levels: [
      { cost: { gold: 900}, sec: 600, hp: 500, dps: 60, range: 17 },
      { cost: { gold: 1900}, sec: 3600, hp: 700, dps: 80, range: 17 },
      { cost: { gold: 3200}, sec: 7200, hp: 900, dps: 100, range: 17 },
      { cost: { gold: 8500}, sec: 14400, hp: 1100, dps: 120, range: 17 },
      { cost: { gold: 13000}, sec: 28800, hp: 1300, dps: 140, range: 17 },
    ],
  },

  sarbacaneTower: {
    name: 'Tour à sarbacanes',
    size: 2,
    max: 4,
    maxByHut: [0, 2, 3, 4, 4],
    maxLevelByHut: [1, 2, 3, 4, 5],
    hutRequired: 2,
    defense: true,
    hitsAir: true,
    levels: [
      { cost: { gold: 200}, sec: 25, hp: 200, dps: 20, range: 11 },
      { cost: { gold: 500}, sec: 200, hp: 400, dps: 40, range: 11 },
      { cost: { gold: 1800}, sec: 500, hp: 600, dps: 60, range: 11 },
      { cost: { gold: 5000}, sec: 2800, hp: 800, dps: 80, range: 11 },
      { cost: { gold: 10000}, sec: 5800, hp: 1000, dps: 100, range: 11 },
    ],
  },

  airDefense: {
    name: 'Lance-harpons anti-air',
    size: 2,
    max: 2,
    maxByHut: [0, 0, 1, 2, 2],
    maxLevelByHut: [0, 0, 2, 4, 5],
    hutRequired: 3,
    defense: true,
    hitsAir: true,
    airOnly: true,
    reload: 0.7,
    levels: [
      { cost: { gold: 1000 }, sec: 300, hp: 450, dps: 90, range: 10 },
      { cost: { gold: 1500}, sec: 900, hp: 650, dps: 120, range: 10 },
      { cost: { gold: 2500}, sec: 3600, hp: 850, dps: 140, range: 10 },
      { cost: { gold: 5000}, sec: 7200, hp: 1000, dps: 160, range: 10 },
      { cost: { gold: 11000}, sec: 14400, hp: 1200, dps: 180, range: 10 },
    ],
  },

  bombTower: {
    name: 'Tour à bombes',
    size: 2,
    max: 2,
    maxByHut: [0, 0, 1, 2, 2],
    maxLevelByHut: [0, 0, 1, 2, 3],
    hutRequired: 3,
    defense: true,
    splash: 2,
    reload: 1,
    levels: [
      { cost: { gold: 1200}, sec: 60, hp: 400, dps: 90, range: 6 },
      { cost: { gold: 3100}, sec: 150, hp: 650, dps: 140, range: 6 },
      { cost: { gold: 5200}, sec: 300, hp: 800, dps: 180, range: 6 },
    ],
  },
};

export interface TroopLevel { hp: number; dps: number; heal?: number; cost?: Cost; up?: { cost: Cost; sec: number } } // dps: average damage per second; heal: healer hp given per heart (it never attacks); cost: price to train one at this level (default: TroopDef.cost); up: cost to go one level higher

export interface TroopDef {
  name: string;
  levels: TroopLevel[]; // stats of each level (level 1 first)
  hitEvery: number; // seconds between two attacks; damage per attack = dps * hitEvery
  range: number; // tiles
  speed: number; // tiles per second
  space: number; // army places taken in camps
  cost: Cost;
  trainSec: number;
  unlock?: { cost: Cost; sec: number }; // paid once in the barracks, then wait; without it the troop is available from the start
  prefers?: 'defense' | 'resource'; // favourite targets; falls back to the nearest building once none are left
  /** Laboratory level needed to research each troop level: { 2: 2 } = "level 2 needs a level-2 lab". */
  labRequired: Record<number, number>;
  barracksRequired?: number; // barracks level needed to train it (default 1)
  maxLevel?: number; // highest level it can reach (default: every level of its levels)
  splash?: number; // area damage radius in tiles around the target (default: single target)
  spins?: boolean; // splash is around the troop itself; it stands between its target and a neighbour to hit both
  flying?: boolean; // flies over everything; only defenses with hitsAir can shoot it
  unlockAfter?: string; // another troop that must be unlocked first
  barracks?: Trainer; // which barracks trains it (default: flying ones in the aerial barracks, the others in the classic one)
  summonOnly?: boolean; // never trained: only summoned by another troop
  summons?: { kind: string; every: number; count: number; max: number }; // every `every` seconds raises `count` troops of kind in front of it, up to `max` alive at once
  wanders?: boolean; // no target: flies around the enemy base and drops a bomb (splash) whenever it is over a building
  resourceBonus?: number; // damage multiplier against gold mines and chicken farms
}

export const TROOPS: Record<string, TroopDef> = {
  // ---- Caserne du marais : troupes au sol ----
  croco: {
    name: 'Croco Cogneur',
    levels: [
      { hp: 130, dps: 30, up: { cost: { chicken: 300 }, sec: 60 } },
      { hp: 160, dps: 40, cost: { chicken: 100 }, up: { cost: { chicken: 900}, sec: 150 } },
      { hp: 200, dps: 50, cost: { chicken: 150 }, up: { cost: { chicken: 2700}, sec: 600 } },
      { hp: 240, dps: 65, cost: { chicken: 200 }, up: { cost: { chicken: 5100}, sec: 1800 } },
      { hp: 270, dps: 85, cost: { chicken: 250 }, up: { cost: { chicken: 12300}, sec: 3600 } },
      { hp: 250, dps: 110, cost: { chicken: 300 } },
    ],
    range: 0.6,
    hitEvery: 1,
    speed: 1.1,
    space: 4,
    cost: { chicken: 50 },
    trainSec: 12,
    labRequired: { 2: 1, 3: 2, 4: 3, 5: 4, 6: 5 },
  },

  babyCroco: {
    name: 'Bébé Croco',
    levels: [
      { hp: 55, dps: 13, up: { cost: { chicken: 200 }, sec: 60 } },
      { hp: 91, dps: 23, cost: { chicken: 30 }, up: { cost: { chicken: 700}, sec: 150 } },
      { hp: 119, dps: 30, cost: { chicken: 45 }, up: { cost: { chicken: 1700}, sec: 600 } },
      { hp: 155, dps: 45, cost: { chicken: 60 }, up: { cost: { chicken: 4100}, sec: 1800 } },
      { hp: 200, dps: 65, cost: { chicken: 75 }, up: { cost: { chicken: 8300}, sec: 3600 } },
      { hp: 260, dps: 80, cost: { chicken: 90 } },
    ],
    range: 0.5,
    hitEvery: 0.3,
    speed: 2.8,
    space: 1,
    cost: { chicken: 15 },
    trainSec: 4,
    unlock: { cost: { chicken: 150 }, sec: 90 },
    prefers: 'resource',
    labRequired: { 2: 1, 3: 2, 4: 3, 5: 4, 6: 5 },
    resourceBonus: 3,
  },

  crocoSarbacane: {
    name: 'Croco Sarbacane',
    levels: [
      { hp: 90, dps: 35, up: { cost: { chicken: 350 }, sec: 60 } },
      { hp: 117, dps: 45, cost: { chicken: 60 }, up: { cost: { chicken: 950}, sec: 150 } },
      { hp: 153, dps: 58, cost: { chicken: 90 }, up: { cost: { chicken: 2200}, sec: 600 } },
      { hp: 200, dps: 70, cost: { chicken: 120 }, up: { cost: { chicken: 5300}, sec: 1800 } },
      { hp: 260, dps: 88, cost: { chicken: 150 }, up: { cost: { chicken: 14300}, sec: 3600 } },
      { hp: 330, dps: 120, cost: { chicken: 180 } },
    ],
    range: 3,
    hitEvery: 0.6,
    speed: 1.6,
    space: 3,
    cost: { chicken: 30 },
    trainSec: 8,
    unlock: { cost: { chicken: 100 }, sec: 60 },
    labRequired: { 2: 1, 3: 2, 4: 3, 5: 4, 6: 5 },
  },

  crocoLauncher: {
    name: 'Lanceur de croco explosif',
    levels: [
      { hp: 110, dps: 40, up: { cost: { chicken: 700 }, sec: 60 } },
      { hp: 120, dps: 50, cost: { chicken: 180 }, up: { cost: { chicken: 1100}, sec: 600 } },
      { hp: 135, dps: 60, cost: { chicken: 270 }, up: { cost: { chicken: 2700}, sec: 1800 } },
      { hp: 150, dps: 70, cost: { chicken: 360 }, up: { cost: { chicken: 8100}, sec: 3600 } },
      { hp: 170, dps: 80, cost: { chicken: 450 } },
    ],
    range: 5,
    hitEvery: 2,
    speed: 0.9,
    space: 5,
    cost: { chicken: 90 },
    trainSec: 20,
    unlock: { cost: { chicken: 1500 }, sec: 180 },
    labRequired: { 2: 2, 3: 3, 4: 4, 5: 5 },
    barracksRequired: 2,
    splash: 2,
  },

  fireCroco: {
    name: 'Cracheur de feu',
    levels: [
      { hp: 250, dps: 85, up: { cost: { chicken: 3000 }, sec: 600 } },
      { hp: 316, dps: 130, cost: { chicken: 440 }, up: { cost: { chicken: 4500}, sec: 1700 } },
      { hp: 374, dps: 180, cost: { chicken: 660 }, up: { cost: { chicken: 8700}, sec: 3600 } },
      { hp: 480, dps: 260, cost: { chicken: 880 } },
    ],
    range: 3,
    hitEvery: 0.5,
    speed: 1.3,
    space: 10,
    cost: { chicken: 220 },
    trainSec: 35,
    unlock: { cost: { chicken: 2000 }, sec: 600 },
    labRequired: { 2: 3, 3: 4, 4: 5 },
    barracksRequired: 3,
    prefers: 'defense',
  },

  // much bigger than a croco (model scale in models.ts), to soak up damage
  colossus: {
    name: 'Croco Colosse',
    levels: [
      { hp: 1200, dps: 30, up: { cost: { chicken: 4000 }, sec: 1060 } },
      { hp: 1560, dps: 39, cost: { chicken: 600 }, up: { cost: { chicken: 13000}, sec: 3600 } },
      { hp: 2040, dps: 51, cost: { chicken: 900 } },
    ],
    range: 0.9,
    hitEvery: 1.2,
    speed: 0.6,
    space: 20,
    cost: { chicken: 300 },
    trainSec: 60,
    unlock: { cost: { chicken: 3000 }, sec: 3600},
    labRequired: { 2: 4, 3: 5 },
    barracksRequired: 4,
    maxLevel: 3,
    prefers: 'defense',
  },

  // ---- Caserne aérienne : troupes volantes ----
  flyingCroco: {
    name: 'Croco volant bombardier',
    levels: [
      { hp: 500, dps: 145, up: { cost: { chicken: 3333 }, sec: 600 } },
      { hp: 800, dps: 220, cost: { chicken: 320 }, up: { cost: { chicken: 6000}, sec: 1600 } },
      { hp: 1100, dps: 310, cost: { chicken: 480 } },
    ],
    range: 0,
    hitEvery: 0.3,
    speed: 3.5,
    space: 6,
    cost: { chicken: 160 },
    trainSec: 30,
    unlock: { cost: { chicken: 2000 }, sec: 1200 },
    labRequired: { 2: 4, 3: 5 },
    barracksRequired: 1,
    splash: 1,
    flying: true,
    wanders: true,
  },

  healer: {
    name: 'Guérisseuse',
    levels: [
      { hp: 380, dps: 0, heal: 40, up: { cost: { chicken: 2200 }, sec: 600 } },
      { hp: 734, dps: 0, heal: 52, cost: { chicken: 360 }, up: { cost: { chicken: 5000 }, sec: 3600 } },
      { hp: 1206, dps: 0, heal: 68, cost: { chicken: 540 } },
    ],
    range: 4,
    hitEvery: 1,
    speed: 1.8,
    space: 2,
    cost: { chicken: 180 },
    trainSec: 18,
    unlock: { cost: { chicken: 1700 }, sec: 600 },
    labRequired: { 2: 4, 3: 5 },
    barracksRequired: 2,
    flying: true,
  },

  // flies over the base and breathes fire on defences
  dragon: {
    name: 'Dragon crache-feu',
    levels: [
      { hp: 700, dps: 250, up: { cost: { chicken: 13000 }, sec: 3600 } },
      { hp: 1200, dps: 370, cost: { chicken: 700 } },
    ],
    range: 3.5,
    hitEvery: 0.6,
    speed: 1.6,
    space: 6,
    cost: { chicken: 350 },
    trainSec: 20,
    unlock: { cost: { chicken: 8000 }, sec: 1700 },
    labRequired: { 2: 5 },
    barracksRequired: 3,
    prefers: 'defense',
    flying: true,
  },

  // ---- Caserne des ombres : troupes invoquées et formées avec des émeraudes ----
  // spins: hits the first building it reaches, and every building near it
  whirlCroco: {
    name: 'Croco Tourbillon',
    levels: [
      { hp: 600, dps: 170, up: { cost: { emerald: 300 }, sec: 3600 } },
      { hp: 780, dps: 280, cost: { emerald: 20 } }
    ],
    range: 1.9,
    hitEvery: 1,
    speed: 3,
    space: 5,
    cost: { emerald: 10 },
    trainSec: 2,
    unlock: { cost: { emerald: 50 }, sec: 3600 },
    labRequired: { 2: 5 },
    barracksRequired: 1,
    maxLevel: 2,
    splash: 2.2,
    spins: true,
    barracks: 'necro',
  },

  // The necromancer raises skeletons that fight for it for a while; it is trained in the shadow barracks with emeralds.
  necromancer: {
    name: 'Croco Nécromancien',
    levels: [
      { hp: 260, dps: 14, up: { cost: { emerald: 480 }, sec: 12000 } },
      { hp: 340, dps: 18, cost: { emerald: 45 } }
    ],
    range: 4,
    hitEvery: 1.5,
    speed: 1,
    space: 4,
    cost: { emerald: 35 },
    trainSec: 30,
    unlock: { cost: { emerald: 100 }, sec: 1200 },
    labRequired: { 2: 5},
    barracksRequired: 2,
    barracks: 'necro',
    summons: { kind: 'skeleton', every: 2.5, count: 4, max: 24 },
    unlockAfter: 'whirlCroco',
  },

  // Summoned only: never trained. It stays until its hp is gone.
  skeleton: {
    name: 'Squelette',
    levels: [
      { hp: 60, dps: 20 },
      { hp: 90, dps: 35 }
    ],
    range: 0.6,
    hitEvery: 1,
    speed: 1.4,
    space: 0,
    cost: {},
    trainSec: 0,
    labRequired: {},
    summonOnly: true,
  },
};

/** Each barracks level above 1 trains troops this much faster (level 2: x1.5, level 3: x2). */
export const TRAIN_SPEEDUP_PER_LEVEL = 0.5;

/** Troop levels by current level: mult scales hp and dps; up pays for the next level (lab level: see labRequired in TROOPS). */

/** ref: the building's id in its owner's save (a raid needs it); held: what a mine or farm holds right now, stealable. */
export interface Placement { type: string; x: number; y: number; level?: number; ref?: number; held?: number }

export interface GoblinBase { id: string; hut: number; name: string; loot: Partial<Record<Res, number>>; buildings: Placement[] }

const RAW_GOBLIN_BASES: GoblinBase[] = [
  // Grille Campement gobelin (HDV1) — CODE + niveau, . = vide
  // .   .   .   CF1 CF1 .   .   .   .
  // .   .   .   CF1 CF1 .   .   .   .
  // .   .   .   .   .   .   .   .   .
  // GM1 GM1 .   HQ1 HQ1 HQ1 .   CA1 CA1
  // GM1 GM1 .   HQ1 HQ1 HQ1 .   CA1 CA1
  // .   .   .   HQ1 HQ1 HQ1 .   .   .
  {
    id: 'camp', hut: 1, name: 'Campement gobelin', loot: { gold: 300, chicken: 300 },
    buildings: [
      { type: 'hq', x: 17, y: 18 }, { type: 'goldMine', x: 14, y: 18 }, { type: 'chickenFarm', x: 17, y: 15 },
      { type: 'cannon', x: 21, y: 18 }, 
    ],
  },
  // Grille Fort des Verrues (HDV2) — CODE + niveau, . = vide
  // .   .   .   GM1 GM1 .   CA1 CA1 .
  // .   .   .   GM1 GM1 .   CA1 CA1 .
  // .   .   .   .   .   .   .   .   .
  // CF1 CF1 .   HQ2 HQ2 HQ2 .   BA1 BA1
  // CF1 CF1 .   HQ2 HQ2 HQ2 .   BA1 BA1
  // .   .   .   HQ2 HQ2 HQ2 .   .   .
  // ST2 ST2 .   .   .   .   .   GM1 GM1
  // ST2 ST2 .   CA2 CA2 .   .   GM1 GM1
  // .   .   .   CA2 CA2 .   .   .   .
  {
    id: 'fort', hut: 2, name: 'Fort des Verrues', loot: { gold: 700, chicken: 600 },
    buildings: [
      { type: 'hq', x: 16, y: 16, level: 2 }, { type: 'cannon', x: 16, y: 20, level: 2 }, { type: 'cannon', x: 19, y: 13 },
      { type: 'sarbacaneTower', x: 13, y: 19, level: 2 }, { type: 'goldMine', x: 20, y: 19 }, { type: 'goldMine', x: 16, y: 13 },
      { type: 'chickenFarm', x: 13, y: 16 }, { type: 'barracks', x: 20, y: 16 }, 
    ],
  },
  // Grille Citadelle du Roi Gobelin (HDV3) — CODE + niveau, . = vide
  // .   .   .   GM2 GM2 .   .   .   .   .   .
  // .   .   .   GM2 GM2 .   .   .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .
  // CF2 CF2 .   CA3 CA3 .   ST2 ST2 .   AD2 AD2
  // CF2 CF2 .   CA3 CA3 .   ST2 ST2 .   AD2 AD2
  // .   .   .   .   .   .   .   .   .   .   .
  // CA3 CA3 .   HQ3 HQ3 HQ3 .   CA2 CA2 .   .
  // CA3 CA3 .   HQ3 HQ3 HQ3 .   CA2 CA2 .   .
  // .   .   .   HQ3 HQ3 HQ3 .   .   .   .   .
  // ST2 ST2 .   .   .   .   .   ST3 ST3 .   .
  // ST2 ST2 .   GM3 GM3 .   .   ST3 ST3 .   .
  // .   .   .   GM3 GM3 .   .   .   .   .   .
  // .   .   .   .   .   .   CF2 CF2 .   .   .
  // .   .   .   .   .   .   CF2 CF2 .   .   .
  {
    id: 'citadel', hut: 3, name: 'Citadelle du Roi Gobelin', loot: { gold: 1500, chicken: 1400 },
    buildings: [
      { type: 'hq', x: 16, y: 18, level: 3 }, { type: 'cannon', x: 16, y: 15, level: 3 }, { type: 'cannon', x: 13, y: 18, level: 3 },
      { type: 'cannon', x: 20, y: 18, level: 2 }, { type: 'sarbacaneTower', x: 19, y: 15, level: 2 }, { type: 'sarbacaneTower', x: 13, y: 21, level: 2 },
      { type: 'sarbacaneTower', x: 20, y: 21, level: 3 }, { type: 'goldMine', x: 16, y: 22, level: 3 },
      { type: 'chickenFarm', x: 13, y: 15, level: 2 }, { type: 'chickenFarm', x: 19, y: 24, level: 2 }, { type: 'goldMine', x: 16, y: 12, level: 2 }, { type: 'airDefense', x: 22, y: 15, level: 2 },
    ],
  },
  // Grille Marais Maudit (HDV4) — CODE + niveau, . = vide
  // .   .   .   .   .   .   CA3 CA3 .   CF3 CF3 .   .   .   .
  // .   .   .   .   .   .   CA3 CA3 .   CF3 CF3 .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   .   .   ST3 ST3 .   AD2 AD2 .   ST3 ST3 .   CA3 CA3 .
  // .   .   .   ST3 ST3 .   AD2 AD2 .   ST3 ST3 .   CA3 CA3 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // CA3 CA3 .   AD2 AD2 .   HQ4 HQ4 HQ4 .   BA3 BA3 .   GM3 GM3
  // CA3 CA3 .   AD2 AD2 .   HQ4 HQ4 HQ4 .   BA3 BA3 .   GM3 GM3
  // .   .   .   .   .   .   HQ4 HQ4 HQ4 .   .   .   .   .   .
  // .   .   .   ST2 ST2 .   .   .   .   .   ST2 ST2 .   .   .
  // .   .   .   ST2 ST2 .   LA2 LA2 .   .   ST2 ST2 .   .   .
  // .   .   .   .   .   .   LA2 LA2 .   .   .   .   .   .   .
  // .   .   .   GM3 GM3 .   .   .   .   CA3 CA3 .   .   .   .
  // .   .   .   GM3 GM3 .   CF3 CF3 .   CA3 CA3 .   .   .   .
  // .   .   .   .   .   .   CF3 CF3 .   .   .   .   .   .   .
  {
    id: 'swamp', hut: 4, name: 'Marais Maudit', loot: { gold: 2500, chicken: 2200 },
    buildings: [{ type: 'hq', x: 16, y: 16, level: 4 }, { type: 'cannon', x: 19, y: 22, level: 3 }, { type: 'cannon', x: 16, y: 10, level: 3 }, { type: 'cannon', x: 22, y: 13, level: 3 }, { type: 'cannon', x: 10, y: 16, level: 3 }, { type: 'sarbacaneTower', x: 19, y: 13, level: 3 }, { type: 'sarbacaneTower', x: 13, y: 19, level: 2 }, { type: 'sarbacaneTower', x: 20, y: 19, level: 2 }, { type: 'sarbacaneTower', x: 13, y: 13, level: 3 }, { type: 'airDefense', x: 16, y: 13, level: 2 }, { type: 'airDefense', x: 13, y: 16, level: 2 }, { type: 'barracks', x: 20, y: 16, level: 3 }, { type: 'lab', x: 16, y: 20, level: 2 }, { type: 'goldMine', x: 23, y: 16, level: 3 }, { type: 'goldMine', x: 13, y: 22, level: 3 }, { type: 'chickenFarm', x: 16, y: 23, level: 3 }, { type: 'chickenFarm', x: 19, y: 10, level: 3 }],
  },
  // Grille Trône du Roi Gobelin Suprême (HDV5) — CODE + niveau, . = vide
  // .   .   .   .   .   .   LA2 LA2 .   GM3 GM3 .   .   .   .
  // .   .   .   .   .   .   LA2 LA2 .   GM3 GM3 .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   .   .   ST3 ST3 .   AD3 AD3 .   CA3 CA3 .   ST3 ST3 .
  // .   .   .   ST3 ST3 .   AD3 AD3 .   CA3 CA3 .   ST3 ST3 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // BA3 BA3 .   AD3 AD3 .   HQ5 HQ5 HQ5 .   CA3 CA3 .   CF3 CF3
  // BA3 BA3 .   AD3 AD3 .   HQ5 HQ5 HQ5 .   CA3 CA3 .   CF3 CF3
  // .   .   .   .   .   .   HQ5 HQ5 HQ5 .   .   .   .   .   .
  // .   .   .   CA3 CA3 .   .   .   .   .   ST3 ST3 .   .   .
  // .   .   .   CA3 CA3 .   CA3 CA3 .   .   ST3 ST3 .   .   .
  // .   .   .   .   .   .   CA3 CA3 .   .   .   .   .   .   .
  // .   .   .   GM3 GM3 .   .   .   .   ST3 ST3 .   .   .   .
  // .   .   .   GM3 GM3 .   CF3 CF3 .   ST3 ST3 .   .   .   .
  // .   .   .   .   .   .   CF3 CF3 .   .   .   .   .   .   .
  {
    id: 'throne', hut: 5, name: 'Trône du Roi Gobelin Suprême', loot: { gold: 6000, chicken: 5000 },
    buildings: [{ type: 'hq', x: 17, y: 17, level: 5 }, { type: 'cannon', x: 21, y: 17, level: 3 }, { type: 'cannon', x: 17, y: 21, level: 3 }, { type: 'cannon', x: 20, y: 14, level: 3 }, { type: 'cannon', x: 14, y: 20, level: 3 }, { type: 'sarbacaneTower', x: 23, y: 14, level: 3 }, { type: 'sarbacaneTower', x: 14, y: 14, level: 3 }, { type: 'sarbacaneTower', x: 20, y: 23, level: 3 }, { type: 'sarbacaneTower', x: 21, y: 20, level: 3 }, { type: 'airDefense', x: 17, y: 14, level: 3 }, { type: 'airDefense', x: 14, y: 17, level: 3 }, { type: 'goldMine', x: 20, y: 11, level: 3 }, { type: 'goldMine', x: 14, y: 23, level: 3 }, { type: 'chickenFarm', x: 17, y: 24, level: 3 }, { type: 'chickenFarm', x: 24, y: 17, level: 3 }, { type: 'lab', x: 17, y: 11, level: 2 }, { type: 'barracks', x: 11, y: 17, level: 3 }],
  },
];

/** Shifts a layout so that its footprint sits in the middle of the grid. */
export function centred<T extends Placement>(list: T[]): T[] {
  const xs = list.flatMap(p => [p.x, p.x + BUILDINGS[p.type].size]), ys = list.flatMap(p => [p.y, p.y + BUILDINGS[p.type].size]);
  const dx = Math.round((GRID - (Math.max(...xs) - Math.min(...xs))) / 2) - Math.min(...xs);
  const dy = Math.round((GRID - (Math.max(...ys) - Math.min(...ys))) / 2) - Math.min(...ys);
  return list.map(p => ({ ...p, x: p.x + dx, y: p.y + dy }));
}

export const GOBLIN_BASES: GoblinBase[] = RAW_GOBLIN_BASES.map(b => ({ ...b, buildings: centred(b.buildings) }));

/** Searchable bases, written like the goblin bases above: two per hut level. Their names are player villages. */
export const SEARCH_BASES: GoblinBase[] = [
  

  // Légende des grilles de bases : GM mine d'or, GS stock d'or, CF ferme poulet, CS stock poulet,
  // BA caserne, CA canon, ST sarbacane, AD défense aérienne, HQ QG, LA labo, WS atelier, CP camp, MO mortier, TB tour à bombes, BR caserne aérienne, BN caserne nécro, EM mine d'émeraude, ES stock d'émeraude ; chiffre = niveau
  
  
   /////////////////////////////////////
    /////////////////////////////////////
    /////////////////////////////////////
    ///            HDV1
    /////////////////////////////////////
    /////////////////////////////////////
    /////////////////////////////////////
  
  // Grille Ruisseau des Roseaux (HDV1) — CODE + niveau, . = vide
  // .   CF1 CF1 .   CS1 CS1 .   LA1 LA1 .
  // .   CF1 CF1 .   CS1 CS1 .   LA1 LA1 .
  // .   .   .   .   .   .   .   .   .   .
  // CP1 CP1 CP1 .   HQ1 HQ1 HQ1 .   GS1 GS1
  // CP1 CP1 CP1 .   HQ1 HQ1 HQ1 .   GS1 GS1
  // CP1 CP1 CP1 .   HQ1 HQ1 HQ1 .   .   .
  // .   .   .   .   .   .   .   .   BA1 BA1
  // .   .   .   .   GM1 GM1 .   .   BA1 BA1
  // .   .   .   .   GM1 GM1 .   .   .   .
  {
    id: 'h1-0', hut: 1, name: 'Ruisseau des Roseaux', loot: { gold: 700, chicken: 900 },
    buildings: [
                { type: 'chickenFarm', x: 20, y: 20 },
                { type: 'camp', x: 19, y: 23 },
                { type: 'goldMine', x: 23, y: 27 },
                { type: 'barracks', x: 27, y: 26 },
                { type: 'chickenStore', x: 23, y: 20 },
                { type: 'lab', x: 26, y: 20 }, { type: 'hq', x: 23, y: 23 },
                { type: 'goldStore', x: 27, y: 23 },
              ],
  },
  // Grille Marais Tranquille (HDV1) — CODE + niveau, . = vide
  // .   .   .   GM1 GM1 .   CF1 CF1 .
  // .   .   .   GM1 GM1 .   CF1 CF1 .
  // .   .   .   .   .   .   .   .   .
  // BA1 BA1 .   HQ1 HQ1 HQ1 .   CA1 CA1
  // BA1 BA1 .   HQ1 HQ1 HQ1 .   CA1 CA1
  // .   .   .   HQ1 HQ1 HQ1 .   .   .
  // GS1 GS1 .   .   .   .   .   .   .
  // GS1 GS1 .   CP1 CP1 CP1 .   .   .
  // .   .   .   CP1 CP1 CP1 .   .   .
  // .   .   .   CP1 CP1 CP1 .   .   .
  {
    id: 'h1-1', hut: 1, name: 'Marais Tranquille', loot: { gold: 500, chicken: 850 },
    buildings: [
                { type: 'goldMine', x: 23, y: 10 },
                { type: 'barracks', x: 20, y: 13 },
                { type: 'hq', x: 23, y: 13 },
                { type: 'cannon', x: 27, y: 13 },
                { type: 'goldStore', x: 20, y: 16 }, { type: 'camp', x: 23, y: 17 },
                { type: 'chickenFarm', x: 26, y: 10 },
              ],
  },
  // Grille Nid de Joncs (HDV1) — CODE + niveau, . = vide
  // .   .   .   .   .   .   CP1 CP1 CP1
  // .   .   .   GM1 GM1 .   CP1 CP1 CP1
  // .   .   .   GM1 GM1 .   CP1 CP1 CP1
  // .   .   .   .   .   .   .   .   .
  // CS1 CS1 .   HQ1 HQ1 HQ1 .   CA1 CA1
  // CS1 CS1 .   HQ1 HQ1 HQ1 .   CA1 CA1
  // .   .   .   HQ1 HQ1 HQ1 .   .   .
  // GS1 GS1 .   .   .   .   .   BA1 BA1
  // GS1 GS1 .   LA1 LA1 .   .   BA1 BA1
  // .   .   .   LA1 LA1 .   .   .   .
  {
    id: 'h1-2', hut: 1, name: 'Nid de Joncs', loot: { gold: 700, chicken: 1050 },
    buildings: [
                { type: 'goldStore', x: 10, y: 26 },
                { type: 'barracks', x: 17, y: 26 },
                { type: 'camp', x: 16, y: 19 },
                { type: 'hq', x: 13, y: 23 },
                { type: 'lab', x: 13, y: 27 },
                { type: 'chickenStore', x: 10, y: 23 },
                { type: 'cannon', x: 17, y: 23 },
                { type: 'goldMine', x: 13, y: 20 },
              ],
  },
  // Grille Bassin Vert (HDV1) — CODE + niveau, . = vide
  // LA1 LA1 .   CS1 CS1 .   CF1 CF1 .
  // LA1 LA1 .   CS1 CS1 .   CF1 CF1 .
  // .   .   .   .   .   .   .   .   .
  // GS1 GS1 .   HQ1 HQ1 HQ1 .   BA1 BA1
  // GS1 GS1 .   HQ1 HQ1 HQ1 .   BA1 BA1
  // .   .   .   HQ1 HQ1 HQ1 .   .   .
  // WS1 WS1 .   .   .   .   .   CA1 CA1
  // WS1 WS1 .   CP1 CP1 CP1 .   CA1 CA1
  // .   .   .   CP1 CP1 CP1 .   .   .
  // .   .   .   CP1 CP1 CP1 .   .   .
  {
    id: 'h1-3', hut: 1, name: 'Bassin Vert', loot: { gold: 400, chicken: 500 },
    buildings: [
                { type: 'chickenFarm', x: 26, y: 20 },
                { type: 'lab', x: 20, y: 20 },
                { type: 'workshop', x: 20, y: 26 },
                { type: 'camp', x: 23, y: 27 }, { type: 'barracks', x: 27, y: 23 },
                { type: 'cannon', x: 27, y: 26 },
                { type: 'chickenStore', x: 23, y: 20 },
                { type: 'goldStore', x: 20, y: 23 },
                { type: 'hq', x: 23, y: 23 },
              ],
  },
  // Grille Île aux Crocs (HDV1) — CODE + niveau, . = vide
  // .   CF1 CF1 .   WS1 WS1 .   GM1 GM1 .
  // .   CF1 CF1 .   WS1 WS1 .   GM1 GM1 .
  // .   .   .   .   .   .   .   .   .   .
  // CP1 CP1 CP1 .   HQ1 HQ1 HQ1 .   CA1 CA1
  // CP1 CP1 CP1 .   HQ1 HQ1 HQ1 .   CA1 CA1
  // CP1 CP1 CP1 .   HQ1 HQ1 HQ1 .   .   .
  // .   .   .   .   .   .   .   .   BA1 BA1
  // .   .   .   .   CS1 CS1 .   .   BA1 BA1
  // .   .   .   .   CS1 CS1 .   .   .   .
  {
    id: 'h1-4', hut: 1, name: 'Île aux Crocs', loot: { gold: 300, chicken: 250 },
    buildings: [
                { type: 'chickenFarm', x: 20, y: 20 },
                { type: 'goldMine', x: 26, y: 20 },
                { type: 'cannon', x: 27, y: 23 },
                { type: 'barracks', x: 27, y: 26 },
                { type: 'camp', x: 19, y: 23 },
                { type: 'chickenStore', x: 23, y: 27 },
                { type: 'hq', x: 23, y: 23 },
                { type: 'workshop', x: 23, y: 20 },
              ],
  },
  // Grille Berge Boueuse (HDV1) — CODE + niveau, . = vide
  // .   .   .   BA1 BA1 .   WS1 WS1 .
  // .   .   .   BA1 BA1 .   WS1 WS1 .
  // .   .   .   .   .   .   .   .   .
  // GM1 GM1 .   HQ1 HQ1 HQ1 .   CA1 CA1
  // GM1 GM1 .   HQ1 HQ1 HQ1 .   CA1 CA1
  // .   .   .   HQ1 HQ1 HQ1 .   .   .
  // CF1 CF1 .   .   .   .   .   LA1 LA1
  // CF1 CF1 .   CP1 CP1 CP1 .   LA1 LA1
  // .   .   .   CP1 CP1 CP1 .   .   .
  // .   .   .   CP1 CP1 CP1 .   .   .
  {
    id: 'h1-5', hut: 1, name: 'Berge Boueuse', loot: { gold: 250, chicken: 500 },
    buildings: [
                { type: 'workshop', x: 22, y: 20 },
                { type: 'lab', x: 23, y: 26 },
                { type: 'camp', x: 19, y: 27 },
                { type: 'chickenFarm', x: 16, y: 26 },
                { type: 'hq', x: 19, y: 23 },
                { type: 'goldMine', x: 16, y: 23 },
                { type: 'barracks', x: 19, y: 20 },
                { type: 'cannon', x: 23, y: 23 },
              ],
  },
  // Grille Cabane des Lianes (HDV1) — CODE + niveau, . = vide
  // .   .   .   BA1 BA1 .   GM1 GM1 .
  // .   .   .   BA1 BA1 .   GM1 GM1 .
  // .   .   .   .   .   .   .   .   .
  // LA1 LA1 .   HQ1 HQ1 HQ1 .   CS1 CS1
  // LA1 LA1 .   HQ1 HQ1 HQ1 .   CS1 CS1
  // .   .   .   HQ1 HQ1 HQ1 .   .   .
  // GS1 GS1 .   .   .   .   .   .   .
  // GS1 GS1 .   CP1 CP1 CP1 .   .   .
  // .   .   .   CP1 CP1 CP1 .   .   .
  // .   .   .   CP1 CP1 CP1 .   .   .
  {
    id: 'h1-6', hut: 1, name: 'Cabane des Lianes', loot: { gold: 1100, chicken: 650 },
    buildings: [
                { type: 'goldStore', x: 20, y: 26 },
                { type: 'goldMine', x: 26, y: 20 },
                { type: 'barracks', x: 23, y: 20 },
                { type: 'chickenStore', x: 27, y: 23 },
                { type: 'hq', x: 23, y: 23 },
                { type: 'lab', x: 20, y: 23 },
                { type: 'camp', x: 23, y: 27 },
              ],
  },
  // Grille Roselière Dorée (HDV1) — CODE + niveau, . = vide
  // .   .   .   .   .   .   CP1 CP1 CP1
  // .   .   .   LA1 LA1 .   CP1 CP1 CP1
  // .   .   .   LA1 LA1 .   CP1 CP1 CP1
  // .   .   .   .   .   .   .   .   .
  // CF1 CF1 .   HQ1 HQ1 HQ1 .   BA1 BA1
  // CF1 CF1 .   HQ1 HQ1 HQ1 .   BA1 BA1
  // .   .   .   HQ1 HQ1 HQ1 .   .   .
  // GS1 GS1 .   .   .   .   .   CS1 CS1
  // GS1 GS1 .   GM1 GM1 .   .   CS1 CS1
  // .   .   .   GM1 GM1 .   .   .   .
  {
    id: 'h1-7', hut: 1, name: 'Roselière Dorée', loot: { gold: 1000, chicken: 450 },
    buildings: [
                { type: 'hq', x: 23, y: 10 },
                { type: 'barracks', x: 27, y: 10 },
                { type: 'goldMine', x: 23, y: 14 },
                { type: 'lab', x: 23, y: 7 },
                { type: 'chickenFarm', x: 20, y: 10 },
                { type: 'camp', x: 26, y: 6 },
                { type: 'chickenStore', x: 27, y: 13 },
                { type: 'goldStore', x: 20, y: 13 },
              ],
  },
  // Grille Le Grand Croq (HDV1) — CODE + niveau, . = vide
  // .   .   .   .   WS1 WS1 .   .   .   .
  // .   .   .   .   WS1 WS1 .   .   .   .
  // CP1 CP1 CP1 .   .   .   .   .   .   .
  // CP1 CP1 CP1 .   CA1 CA1 .   GM1 GM1 .
  // CP1 CP1 CP1 .   CA1 CA1 .   GM1 GM1 .
  // .   .   .   .   .   .   .   .   .   .
  // .   CF1 CF1 .   HQ1 HQ1 HQ1 .   GS1 GS1
  // .   CF1 CF1 .   HQ1 HQ1 HQ1 .   GS1 GS1
  // .   .   .   .   HQ1 HQ1 HQ1 .   .   .
  // .   ST1 ST1 .   .   .   .   .   LA1 LA1
  // .   ST1 ST1 .   CS1 CS1 .   .   LA1 LA1
  // .   .   .   .   CS1 CS1 .   .   .   .
  // .   .   .   .   .   .   .   BA1 BA1 .
  // .   .   .   .   .   .   .   BA1 BA1 .
  {
    id: 'h1-8', hut: 1, name: 'Le Grand Croq', loot: { gold: 1200, chicken: 1200 },
    buildings: [
                { type: 'goldStore', x: 17, y: 13 }, { type: 'cannon', x: 13, y: 10 }, { type: 'chickenStore', x: 13, y: 17 },
                { type: 'chickenFarm', x: 10, y: 13 }, { type: 'hq', x: 13, y: 13 }, { type: 'goldMine', x: 16, y: 10 }, { type: 'lab', x: 17, y: 16 },
                { type: 'camp', x: 9, y: 9 }, { type: 'sarbacaneTower', x: 10, y: 16 }, { type: 'barracks', x: 16, y: 19 }, { type: 'workshop', x: 13, y: 7 },
              ],
  },
  
  /////////////////////////////////////
  /////////////////////////////////////
  /////////////////////////////////////
  ///            HDV2
  /////////////////////////////////////
  /////////////////////////////////////
  /////////////////////////////////////

  // Grille Fort du Croco Calme (HDV2) — CODE + niveau, . = vide
  // .   .   .   .   .   .   GS2 GS2 .   GM2 GM2 .   .   .   .
  // .   .   .   .   .   .   GS2 GS2 .   GM2 GM2 .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   .   .   ST2 ST2 .   CA2 CA2 .   CA2 CA2 .   CF2 CF2 .
  // .   .   .   ST2 ST2 .   CA2 CA2 .   CA2 CA2 .   CF2 CF2 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // LA2 LA2 .   ST2 ST2 .   HQ1 HQ1 HQ1 .   CS2 CS2 .   GM2 GM2
  // LA2 LA2 .   ST2 ST2 .   HQ1 HQ1 HQ1 .   CS2 CS2 .   GM2 GM2
  // .   .   .   .   .   .   HQ1 HQ1 HQ1 .   .   .   .   .   .
  // WS2 WS2 .   CS2 CS2 .   .   .   .   .   CF2 CF2 .   .   .
  // WS2 WS2 .   CS2 CS2 .   BA2 BA2 .   .   CF2 CF2 .   .   .
  // .   .   .   .   .   .   BA2 BA2 .   .   .   .   .   .   .
  // .   .   .   .   .   .   .   .   .   GS2 GS2 .   .   .   .
  // .   .   .   .   .   CP2 CP2 CP2 .   GS2 GS2 .   .   .   .
  // .   .   .   .   .   CP2 CP2 CP2 .   .   .   .   .   .   .
  // .   .   .   .   .   CP2 CP2 CP2 .   .   .   .   .   .   .
  {
    id: 'h2-0', hut: 2, name: 'Fort du Croco Calme', loot: { gold: 5800, chicken: 5800 },
    buildings: [
                { type: 'chickenFarm', x: 23, y: 11, level: 2 }, { type: 'barracks', x: 17, y: 18, level: 2 }, { type: 'chickenFarm', x: 21, y: 17, level: 2 },
                { type: 'chickenStore', x: 14, y: 17, level: 2 }, { type: 'cannon', x: 17, y: 11, level: 2 }, { type: 'chickenStore', x: 21, y: 14, level: 2 },
                { type: 'sarbacaneTower', x: 14, y: 11, level: 2 }, { type: 'hq', x: 17, y: 14, level: 2 }, { type: 'sarbacaneTower', x: 14, y: 14, level: 2 },
                { type: 'goldStore', x: 17, y: 8, level: 2 }, { type: 'cannon', x: 20, y: 11, level: 2 }, { type: 'goldStore', x: 20, y: 20, level: 2 },
                { type: 'goldMine', x: 24, y: 14, level: 2 }, { type: 'camp', x: 16, y: 21, level: 2 }, { type: 'goldMine', x: 20, y: 8, level: 2 },
                { type: 'workshop', x: 11, y: 17, level: 1 }, { type: 'lab', x: 11, y: 14, level: 2 },
              ],
  },
  // Grille Mamba Le petit (HDV2) — CODE + niveau, . = vide
  // .   .   .   .   .   .   .   .   .   CP2 CP2 CP2 .   .   .
  // .   .   .   .   .   .   CA2 CA2 .   CP2 CP2 CP2 .   .   .
  // .   .   .   .   .   .   CA2 CA2 .   CP2 CP2 CP2 .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   .   .   CS2 CS2 .   BA2 BA2 .   CF2 CF2 .   LA2 LA2 .
  // .   .   .   CS2 CS2 .   BA2 BA2 .   CF2 CF2 .   LA2 LA2 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // CA2 CA2 .   CS2 CS2 .   HQ1 HQ1 HQ1 .   ST2 ST2 .   CF2 CF2
  // CA2 CA2 .   CS2 CS2 .   HQ1 HQ1 HQ1 .   ST2 ST2 .   CF2 CF2
  // .   .   .   .   .   .   HQ1 HQ1 HQ1 .   .   .   .   .   .
  // .   .   .   ST2 ST2 .   .   .   .   .   GS2 GS2 .   .   .
  // .   .   .   ST2 ST2 .   GM2 GM2 .   .   GS2 GS2 .   .   .
  // .   .   .   .   .   .   GM2 GM2 .   .   .   .   .   .   .
  // .   .   .   GS2 GS2 .   .   .   .   WS2 WS2 .   .   .   .
  // .   .   .   GS2 GS2 .   GM2 GM2 .   WS2 WS2 .   .   .   .
  // .   .   .   .   .   .   GM2 GM2 .   .   .   .   .   .   .
  {
    id: 'h2-1', hut: 2, name: 'Mamba Le petit', loot: { gold: 4300, chicken: 5100 },
    buildings: [
                { type: 'goldMine', x: 13, y: 17, level: 2 }, { type: 'barracks', x: 13, y: 10, level: 2 }, { type: 'cannon', x: 7, y: 13, level: 2 },
                { type: 'chickenStore', x: 10, y: 13, level: 2 }, { type: 'sarbacaneTower', x: 10, y: 16, level: 2 }, { type: 'chickenStore', x: 10, y: 10, level: 2 },
                { type: 'sarbacaneTower', x: 17, y: 13, level: 2 }, { type: 'hq', x: 13, y: 13, level: 2 }, { type: 'cannon', x: 13, y: 7, level: 2 },
                { type: 'goldStore', x: 17, y: 16, level: 2 }, { type: 'chickenFarm', x: 16, y: 10, level: 2 }, { type: 'goldStore', x: 10, y: 19, level: 2 },
                { type: 'workshop', x: 16, y: 19, level: 1 }, { type: 'lab', x: 19, y: 10, level: 2 }, { type: 'goldMine', x: 13, y: 20, level: 2 },
                { type: 'chickenFarm', x: 20, y: 13, level: 2 }, { type: 'camp', x: 16, y: 6, level: 2 },
              ],
  },
  // Grille Prodige de la religion (HDV2) — CODE + niveau, . = vide
  // GM2 GM2 .   ST2 ST2 .   CS2 CS2 .
  // GM2 GM2 .   ST2 ST2 .   CS2 CS2 .
  // .   .   .   .   .   .   .   .   .
  // CA2 CA2 .   HQ1 HQ1 HQ1 .   CF2 CF2
  // CA2 CA2 .   HQ1 HQ1 HQ1 .   CF2 CF2
  // .   .   .   HQ1 HQ1 HQ1 .   .   .
  // GS2 GS2 .   .   .   .   .   CA2 CA2
  // GS2 GS2 .   ST2 ST2 .   .   CA2 CA2
  // .   .   .   ST2 ST2 .   .   .   .
  {
    id: 'h2-2', hut: 2, name: 'Prodige de la religion', loot: { gold: 2900, chicken: 2900 },
    buildings: [
                { type: 'chickenFarm', x: 17, y: 13, level: 2 }, { type: 'sarbacaneTower', x: 13, y: 10, level: 2 }, { type: 'chickenStore', x: 16, y: 10, level: 2 },
                { type: 'cannon', x: 10, y: 13, level: 2 }, { type: 'hq', x: 13, y: 13, level: 2 }, { type: 'cannon', x: 17, y: 16, level: 2 },
                { type: 'goldStore', x: 10, y: 16, level: 2 }, { type: 'sarbacaneTower', x: 13, y: 17, level: 2 }, { type: 'goldMine', x: 10, y: 10, level: 2 },
              ],
  },
  // Grille SacréBoulard (HDV2) — CODE + niveau, . = vide
  // .   .   .   CP2 CP2 CP2 .   .   .   .   .
  // .   .   .   CP2 CP2 CP2 .   .   .   .   .
  // .   .   .   CP2 CP2 CP2 .   .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .
  // GS1 GS1 .   CF2 CF2 .   ST1 ST1 .   CA1 CA1
  // GS1 GS1 .   CF2 CF2 .   ST1 ST1 .   CA1 CA1
  // .   .   .   .   .   .   .   .   .   .   .
  // CF1 CF1 .   HQ2 HQ2 HQ2 .   GM1 GM1 .   .
  // CF1 CF1 .   HQ2 HQ2 HQ2 .   GM1 GM1 .   .
  // .   .   .   HQ2 HQ2 HQ2 .   .   .   .   .
  // ST2 ST2 .   .   .   .   .   GS1 GS1 .   .
  // ST2 ST2 .   GM2 GM2 .   .   GS1 GS1 .   .
  // .   .   .   GM2 GM2 .   .   .   .   .   .
  // .   .   .   .   .   .   CP1 CP1 CP1 .   .
  // .   .   .   .   .   .   CP1 CP1 CP1 .   .
  // .   .   .   .   .   .   CP1 CP1 CP1 .   .
  {
    id: 'h2-3', hut: 2, name: 'SacréBoulard', loot: { gold: 4500, chicken: 2850 },
    buildings: [
                { type: 'chickenFarm', x: 10, y: 7, level: 2 }, { type: 'hq', x: 10, y: 10, level: 2 },
                { type: 'goldMine', x: 14, y: 10, level: 1 }, { type: 'sarbacaneTower', x: 13, y: 7, level: 1 },
                { type: 'chickenFarm', x: 7, y: 10, level: 1 }, { type: 'goldMine', x: 10, y: 14, level: 2 },
                { type: 'camp', x: 10, y: 3, level: 2 }, { type: 'goldStore', x: 14, y: 13, level: 1 },
                { type: 'camp', x: 13, y: 16, level: 1 },
                { type: 'cannon', x: 16, y: 7, level: 1 },
                { type: 'goldStore', x: 7, y: 7, level: 1 },
                { type: 'sarbacaneTower', x: 7, y: 13, level: 2 },
              ],
  },
  // Grille PapyEnClaquettes (HDV2) — CODE + niveau, . = vide
  // .   .   .   .   .   .   CP1 CP1 CP1 .   .   .   .   .   .
  // .   .   .   LA1 LA1 .   CP1 CP1 CP1 .   BA2 BA2 .   .   .
  // .   .   .   LA1 LA1 .   CP1 CP1 CP1 .   BA2 BA2 .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // GM1 GM1 .   ST2 ST2 .   HQ2 HQ2 HQ2 .   GS2 GS2 .   GM2 GM2
  // GM1 GM1 .   ST2 ST2 .   HQ2 HQ2 HQ2 .   GS2 GS2 .   GM2 GM2
  // .   .   .   .   .   .   HQ2 HQ2 HQ2 .   .   .   .   .   .
  // .   .   .   ST2 ST2 .   .   .   .   .   CP1 CP1 CP1 .   .
  // .   .   .   ST2 ST2 .   WS1 WS1 .   .   CP1 CP1 CP1 .   .
  // .   .   .   .   .   .   WS1 WS1 .   .   CP1 CP1 CP1 .   .
  {
    id: 'h2-4', hut: 2, name: 'PapyEnClaquettes', loot: { gold: 2650, chicken: 1850 },
    buildings: [
                { type: 'lab', x: 20, y: 13, level: 1 },
                { type: 'workshop', x: 23, y: 20, level: 1 },
                { type: 'sarbacaneTower', x: 20, y: 16, level: 2 },
                { type: 'hq', x: 23, y: 16, level: 2 },
                { type: 'goldMine', x: 17, y: 16, level: 1 }, { type: 'goldMine', x: 30, y: 16, level: 2 }, { type: 'camp', x: 23, y: 12, level: 1 },
                { type: 'camp', x: 27, y: 19, level: 1 },
                { type: 'barracks', x: 27, y: 13, level: 2 },
                { type: 'goldStore', x: 27, y: 16, level: 2 },
                { type: 'sarbacaneTower', x: 20, y: 19, level: 2 },
                { type: 'chickenStore', x: 30, y: 12, level: 2 },
              ],
  },
  // Grille WiFiDuVoisin (HDV2) — CODE + niveau, . = vide
  // .   .   .   .   .   .   CP2 CP2 CP2 .   .   .   .   .   .
  // .   .   .   .   .   .   CP2 CP2 CP2 .   .   .   .   .   .
  // .   .   .   .   .   .   CP2 CP2 CP2 .   .   .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   .   .   GM2 GM2 .   ST1 ST1 .   BA1 BA1 .   CF1 CF1 .
  // .   .   .   GM2 GM2 .   ST1 ST1 .   BA1 BA1 .   CF1 CF1 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // CS1 CS1 .   ST1 ST1 .   HQ2 HQ2 HQ2 .   CS2 CS2 .   CA2 CA2
  // CS1 CS1 .   ST1 ST1 .   HQ2 HQ2 HQ2 .   CS2 CS2 .   CA2 CA2
  // .   .   .   .   .   .   HQ2 HQ2 HQ2 .   .   .   .   .   .
  // .   .   .   CA1 CA1 .   .   .   .   .   CP2 CP2 CP2 .   .
  // .   .   .   CA1 CA1 .   GM1 GM1 .   .   CP2 CP2 CP2 .   .
  // .   .   .   .   .   .   GM1 GM1 .   .   CP2 CP2 CP2 .   .
  {
    id: 'h2-5', hut: 2, name: 'WiFiDuVoisin', loot: { gold: 2950, chicken: 2500 },
    buildings: [
                { type: 'chickenStore', x: 10, y: 23, level: 1 },
                { type: 'chickenFarm', x: 22, y: 20, level: 1 },
                { type: 'cannon', x: 13, y: 26, level: 1 }, { type: 'camp', x: 16, y: 16, level: 2 },
                { type: 'cannon', x: 23, y: 23, level: 2 },
                { type: 'camp', x: 20, y: 26, level: 2 }, { type: 'hq', x: 16, y: 23, level: 2 },
                { type: 'barracks', x: 19, y: 20, level: 1 },
                { type: 'sarbacaneTower', x: 16, y: 20, level: 1 }, { type: 'goldMine', x: 13, y: 20, level: 2 },
                { type: 'chickenStore', x: 20, y: 23, level: 2 },
                { type: 'sarbacaneTower', x: 13, y: 23, level: 1 },
                { type: 'goldMine', x: 16, y: 27, level: 1 },
              ],
  },
  // Grille GravierPremium (HDV2) — CODE + niveau, . = vide
  // .   .   .   CF2 CF2 .   WS1 WS1 .
  // .   .   .   CF2 CF2 .   WS1 WS1 .
  // .   .   .   .   .   .   .   .   .
  // GM1 GM1 .   HQ2 HQ2 HQ2 .   GM1 GM1
  // GM1 GM1 .   HQ2 HQ2 HQ2 .   GM1 GM1
  // .   .   .   HQ2 HQ2 HQ2 .   .   .
  // GS2 GS2 .   .   .   .   .   GS2 GS2
  // GS2 GS2 .   CF2 CF2 .   .   GS2 GS2
  // .   .   .   CF2 CF2 .   .   .   .
  {
    id: 'h2-6', hut: 2, name: 'GravierPremium', loot: { gold: 5000, chicken: 1350 },
    buildings: [
                { type: 'goldMine', x: 7, y: 10, level: 1 },
                { type: 'chickenFarm', x: 10, y: 14, level: 2 },
                { type: 'workshop', x: 13, y: 7, level: 1 },
                { type: 'hq', x: 10, y: 10, level: 2 },
                { type: 'chickenFarm', x: 10, y: 7, level: 2 },
                { type: 'goldStore', x: 14, y: 13, level: 2 },
                { type: 'goldStore', x: 7, y: 13, level: 2 },
                { type: 'goldMine', x: 14, y: 10, level: 1 },
              ],
  },
  // Grille HeadshotAccidentel (HDV2) — CODE + niveau, . = vide
  // .   .   .   .   .   .   CP2 CP2 CP2
  // .   .   .   CS2 CS2 .   CP2 CP2 CP2
  // .   .   .   CS2 CS2 .   CP2 CP2 CP2
  // .   .   .   .   .   .   .   .   .
  // GS2 GS2 .   HQ2 HQ2 HQ2 .   CS2 CS2
  // GS2 GS2 .   HQ2 HQ2 HQ2 .   CS2 CS2
  // .   .   .   HQ2 HQ2 HQ2 .   .   .
  // CA2 CA2 .   .   .   .   .   CF1 CF1
  // CA2 CA2 .   CP2 CP2 CP2 .   CF1 CF1
  // .   .   .   CP2 CP2 CP2 .   .   .
  // .   .   .   CP2 CP2 CP2 .   .   .
  {
    id: 'h2-7', hut: 2, name: 'HeadshotAccidentel', loot: { gold: 2200, chicken: 4400 },
    buildings: [
                { type: 'camp', x: 10, y: 14, level: 2 },
                { type: 'hq', x: 10, y: 10, level: 2 },
                { type: 'chickenStore', x: 10, y: 7, level: 2 },
                { type: 'goldStore', x: 7, y: 10, level: 2 },
                { type: 'cannon', x: 7, y: 13, level: 2 }, { type: 'chickenFarm', x: 14, y: 13, level: 1 },
                { type: 'camp', x: 13, y: 6, level: 2 },
                { type: 'chickenStore', x: 14, y: 10, level: 2 },
              ],
  },
  // Grille CrocoDil (HDV2) — CODE + niveau, . = vide
  // .   .   .   WS1 WS1 .   .   .   .
  // .   .   .   WS1 WS1 .   .   .   .
  // .   .   .   .   .   .   .   .   .
  // GM1 GM1 .   HQ2 HQ2 HQ2 .   CS1 CS1
  // GM1 GM1 .   HQ2 HQ2 HQ2 .   CS1 CS1
  // .   .   .   HQ2 HQ2 HQ2 .   .   .
  // .   .   .   .   .   .   .   .   .
  // .   .   .   CA1 CA1 .   .   .   .
  // .   .   .   CA1 CA1 .   .   .   .
  {
    id: 'h2-8', hut: 2, name: 'CrocoDil', loot: { gold: 3450, chicken: 2650 },
    buildings: [
                { type: 'chickenStore', x: 27, y: 10, level: 1 },
                { type: 'hq', x: 23, y: 10, level: 2 },
                { type: 'workshop', x: 23, y: 7, level: 1 },
                { type: 'cannon', x: 23, y: 14, level: 1 },
                { type: 'goldMine', x: 20, y: 10, level: 1 },
              ],
  },


   /////////////////////////////////////
    /////////////////////////////////////
    /////////////////////////////////////
    ///            HDV3
    /////////////////////////////////////
    /////////////////////////////////////
    /////////////////////////////////////



  // Grille Cité du Croco Vaillant (HDV3) — CODE + niveau, . = vide
  // .   .   .   ST2 ST2 .   .   .   .   .   .
  // .   .   .   ST2 ST2 .   .   .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .
  // CA2 CA2 .   ST3 ST3 .   CF2 CF2 .   AD2 AD2
  // CA2 CA2 .   ST3 ST3 .   CF2 CF2 .   AD2 AD2
  // .   .   .   .   .   .   .   .   .   .   .
  // CA3 CA3 .   HQ3 HQ3 HQ3 .   CA3 CA3 .   .
  // CA3 CA3 .   HQ3 HQ3 HQ3 .   CA3 CA3 .   .
  // .   .   .   HQ3 HQ3 HQ3 .   .   .   .   .
  // ST2 ST2 .   .   .   .   .   GM2 GM2 .   .
  // ST2 ST2 .   GM3 GM3 .   .   GM2 GM2 .   .
  // .   .   .   GM3 GM3 .   .   .   .   .   .
  // .   .   .   .   .   .   CF2 CF2 .   .   .
  // .   .   .   .   .   .   CF2 CF2 .   .   .
  {
    id: 'h3-0', hut: 3, name: 'Cité du Croco Vaillant', loot: { gold: 1500, chicken: 1400 },
    buildings: [
                { type: 'goldMine', x: 17, y: 26, level: 2 }, { type: 'airDefense', x: 19, y: 20, level: 2 },
                { type: 'sarbacaneTower', x: 10, y: 26, level: 2 }, { type: 'cannon', x: 10, y: 20, level: 2 }, { type: 'sarbacaneTower', x: 13, y: 17, level: 2 },
                { type: 'chickenFarm', x: 16, y: 29, level: 2 }, { type: 'cannon', x: 10, y: 23, level: 3 }, { type: 'hq', x: 13, y: 23, level: 3 }, { type: 'cannon', x: 17, y: 23, level: 3 }, { type: 'chickenFarm', x: 16, y: 20, level: 2 },
                { type: 'sarbacaneTower', x: 13, y: 20, level: 3 }, { type: 'goldMine', x: 13, y: 27, level: 3 },
              ],
  },
  // Grille Hameau des Joncs (HDV3) — CODE + niveau, . = vide
  // .   .   .   ST2 ST2 .   .   .   .   .   .
  // .   .   .   ST2 ST2 .   .   .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .
  // CA2 CA2 .   ST3 ST3 .   CF2 CF2 .   AD2 AD2
  // CA2 CA2 .   ST3 ST3 .   CF2 CF2 .   AD2 AD2
  // .   .   .   .   .   .   .   .   .   .   .
  // CA3 CA3 .   HQ3 HQ3 HQ3 .   CA3 CA3 .   .
  // CA3 CA3 .   HQ3 HQ3 HQ3 .   CA3 CA3 .   .
  // .   .   .   HQ3 HQ3 HQ3 .   .   .   .   .
  // ST2 ST2 .   .   .   .   .   GM2 GM2 .   .
  // ST2 ST2 .   GM3 GM3 .   .   GM2 GM2 .   .
  // .   .   .   GM3 GM3 .   .   .   .   .   .
  // .   .   .   .   .   .   CF2 CF2 .   .   .
  // .   .   .   .   .   .   CF2 CF2 .   .   .
  {
    id: 'h3-1', hut: 3, name: 'Hameau des Joncs', loot: { gold: 1500, chicken: 1400 },
    buildings: [
                { type: 'airDefense', x: 25, y: 20, level: 2 }, { type: 'goldMine', x: 23, y: 26, level: 2 },
                { type: 'sarbacaneTower', x: 19, y: 17, level: 2 }, { type: 'cannon', x: 16, y: 20, level: 2 }, { type: 'sarbacaneTower', x: 16, y: 26, level: 2 },
                { type: 'chickenFarm', x: 22, y: 20, level: 2 }, { type: 'cannon', x: 23, y: 23, level: 3 }, { type: 'hq', x: 19, y: 23, level: 3 }, { type: 'cannon', x: 16, y: 23, level: 3 }, { type: 'chickenFarm', x: 22, y: 29, level: 2 },
                { type: 'goldMine', x: 19, y: 27, level: 3 }, { type: 'sarbacaneTower', x: 19, y: 20, level: 3 },
              ],
  },
  // Grille KevinLeDestructeur (HDV3) — CODE + niveau, . = vide
  // .   .   .   .   .   .   MO2 MO2 .   .   .   .   .   .   .   .
  // .   .   .   .   .   .   MO2 MO2 .   .   .   .   .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   .   .   GS2 GS2 .   WS1 WS1 .   CF3 CF3 .   TB1 TB1 .   .
  // .   .   .   GS2 GS2 .   WS1 WS1 .   CF3 CF3 .   TB1 TB1 .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // AD1 AD1 .   GM1 GM1 .   HQ3 HQ3 HQ3 .   CA2 CA2 .   CP1 CP1 CP1
  // AD1 AD1 .   GM1 GM1 .   HQ3 HQ3 HQ3 .   CA2 CA2 .   CP1 CP1 CP1
  // .   .   .   .   .   .   HQ3 HQ3 HQ3 .   .   .   .   CP1 CP1 CP1
  // .   .   .   WS1 WS1 .   .   .   .   .   ST1 ST1 .   .   .   .
  // .   .   .   WS1 WS1 .   GM3 GM3 .   .   ST1 ST1 .   .   .   .
  // .   .   .   .   .   .   GM3 GM3 .   .   .   .   .   .   .   .
  // .   .   .   GM1 GM1 .   .   .   .   GS3 GS3 .   .   .   .   .
  // .   .   .   GM1 GM1 .   .   .   .   GS3 GS3 .   .   .   .   .
  {
    id: 'h3-2', hut: 3, name: 'KevinLeDestructeur', loot: { gold: 12139, chicken: 10200 },
    buildings: [{ type: 'hq', x: 10, y: 10, level: 3 }, { type: 'goldMine', x: 10, y: 14, level: 3 }, { type: 'goldMine', x: 7, y: 10, level: 1 }, { type: 'goldMine', x: 7, y: 16, level: 1 }, { type: 'chickenFarm', x: 13, y: 7, level: 3 }, { type: 'goldStore', x: 7, y: 7, level: 2 }, { type: 'goldStore', x: 13, y: 16, level: 3 }, { type: 'camp', x: 17, y: 10, level: 1 }, { type: 'workshop', x: 10, y: 7, level: 1 }, { type: 'workshop', x: 7, y: 13, level: 1 }, { type: 'cannon', x: 14, y: 10, level: 2 }, { type: 'sarbacaneTower', x: 14, y: 13, level: 1 }, { type: 'mortar', x: 10, y: 4, level: 2 }, { type: 'airDefense', x: 4, y: 10, level: 1 }, { type: 'bombTower', x: 16, y: 7, level: 1 }],
  },
  // Grille TrouDeBalle (HDV3) — CODE + niveau, . = vide
  // CP2 CP2 CP2 .   .   .   .   .   .   .
  // CP2 CP2 CP2 .   WS1 WS1 .   CF3 CF3 .
  // CP2 CP2 CP2 .   WS1 WS1 .   CF3 CF3 .
  // .   .   .   .   .   .   .   .   .   .
  // .   BA1 BA1 .   HQ3 HQ3 HQ3 .   CF2 CF2
  // .   BA1 BA1 .   HQ3 HQ3 HQ3 .   CF2 CF2
  // .   .   .   .   HQ3 HQ3 HQ3 .   .   .
  // .   WS1 WS1 .   .   .   .   .   ST1 ST1
  // .   WS1 WS1 .   CF3 CF3 .   .   ST1 ST1
  // .   .   .   .   CF3 CF3 .   .   .   .
  // .   GS2 GS2 .   .   .   .   CP3 CP3 CP3
  // .   GS2 GS2 .   .   .   .   CP3 CP3 CP3
  // .   .   .   .   .   .   .   CP3 CP3 CP3
  {
    id: 'h3-3', hut: 3, name: 'TrouDeBalle', loot: { gold: 9518, chicken: 12085 },
    buildings: [{ type: 'hq', x: 10, y: 10, level: 3 }, { type: 'chickenFarm', x: 14, y: 10, level: 2 }, { type: 'chickenFarm', x: 13, y: 7, level: 3 }, { type: 'chickenFarm', x: 10, y: 14, level: 3 }, { type: 'barracks', x: 7, y: 10, level: 1 }, { type: 'camp', x: 6, y: 6, level: 2 }, { type: 'camp', x: 13, y: 16, level: 3 }, { type: 'workshop', x: 7, y: 13, level: 1 }, { type: 'workshop', x: 10, y: 7, level: 1 }, { type: 'sarbacaneTower', x: 14, y: 13, level: 1 }, { type: 'goldStore', x: 7, y: 16, level: 2 }],
  },
  // Grille PousseAuCrime (HDV3) — CODE + niveau, . = vide
  // .   .   .   GM3 GM3 .   TB1 TB1 .
  // .   .   .   GM3 GM3 .   TB1 TB1 .
  // .   .   .   .   .   .   .   .   .
  // GS3 GS3 .   HQ3 HQ3 HQ3 .   LA1 LA1
  // GS3 GS3 .   HQ3 HQ3 HQ3 .   LA1 LA1
  // .   .   .   HQ3 HQ3 HQ3 .   .   .
  // CF2 CF2 .   .   .   .   .   CS2 CS2
  // CF2 CF2 .   BA2 BA2 .   .   CS2 CS2
  // .   .   .   BA2 BA2 .   .   .   .
  {
    id: 'h3-4', hut: 3, name: 'PousseAuCrime', loot: { gold: 2320, chicken: 10314 },
    buildings: [{ type: 'hq', x: 10, y: 10, level: 3 }, { type: 'goldMine', x: 10, y: 7, level: 3 }, { type: 'chickenFarm', x: 7, y: 13, level: 2 }, { type: 'goldStore', x: 7, y: 10, level: 3 }, { type: 'chickenStore', x: 14, y: 13, level: 2 }, { type: 'barracks', x: 10, y: 14, level: 2 }, { type: 'lab', x: 14, y: 10, level: 1 }, { type: 'bombTower', x: 13, y: 7, level: 1 }],
  },
  // Grille CtrlAltDéfaite (HDV3) — CODE + niveau, . = vide
  // .   .   .   .   .   .   GM3 GM3 .   GM3 GM3 .   .   .   .
  // .   .   .   .   .   .   GM3 GM3 .   GM3 GM3 .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   .   .   WS1 WS1 .   CA2 CA2 .   ST3 ST3 .   MO1 MO1 .
  // .   .   .   WS1 WS1 .   CA2 CA2 .   ST3 ST3 .   MO1 MO1 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // CF1 CF1 .   TB1 TB1 .   HQ3 HQ3 HQ3 .   CS1 CS1 .   CA1 CA1
  // CF1 CF1 .   TB1 TB1 .   HQ3 HQ3 HQ3 .   CS1 CS1 .   CA1 CA1
  // .   .   .   .   .   .   HQ3 HQ3 HQ3 .   .   .   .   .   .
  // .   .   .   GM3 GM3 .   .   .   .   .   CP2 CP2 CP2 .   .
  // .   .   .   GM3 GM3 .   CS3 CS3 .   .   CP2 CP2 CP2 .   .
  // .   .   .   .   .   .   CS3 CS3 .   .   CP2 CP2 CP2 .   .
  // .   .   .   ST2 ST2 .   .   .   .   .   .   .   .   .   .
  // .   .   .   ST2 ST2 .   AD1 AD1 .   .   .   .   .   .   .
  // .   .   .   .   .   .   AD1 AD1 .   .   .   .   .   .   .
  {
    id: 'h3-5', hut: 3, name: 'CtrlAltDéfaite', loot: { gold: 13185, chicken: 14115 },
    buildings: [{ type: 'hq', x: 23, y: 19, level: 3 }, { type: 'goldMine', x: 20, y: 22, level: 3 }, { type: 'goldMine', x: 23, y: 13, level: 3 }, { type: 'goldMine', x: 26, y: 13, level: 3 }, { type: 'chickenFarm', x: 17, y: 19, level: 1 }, { type: 'chickenStore', x: 23, y: 23, level: 3 }, { type: 'chickenStore', x: 27, y: 19, level: 1 }, { type: 'camp', x: 27, y: 22, level: 2 }, { type: 'workshop', x: 20, y: 16, level: 1 }, { type: 'cannon', x: 30, y: 19, level: 1 }, { type: 'cannon', x: 23, y: 16, level: 2 }, { type: 'sarbacaneTower', x: 26, y: 16, level: 3 }, { type: 'sarbacaneTower', x: 20, y: 25, level: 2 }, { type: 'mortar', x: 29, y: 16, level: 1 }, { type: 'airDefense', x: 23, y: 26, level: 1 }, { type: 'bombTower', x: 20, y: 19, level: 1 }],
  },
  // Grille GérardDuPMU (HDV3) — CODE + niveau, . = vide
  // .   .   .   .   .   .   .   ST3 ST3 .   .   .   .   .   .   .
  // .   .   .   .   .   .   .   ST3 ST3 .   .   .   .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   .   .   .   CA2 CA2 .   LA3 LA3 .   GS3 GS3 .   GM3 GM3 .
  // .   .   .   .   CA2 CA2 .   LA3 LA3 .   GS3 GS3 .   GM3 GM3 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // CP3 CP3 CP3 .   GM1 GM1 .   HQ3 HQ3 HQ3 .   ST1 ST1 .   GM1 GM1
  // CP3 CP3 CP3 .   GM1 GM1 .   HQ3 HQ3 HQ3 .   ST1 ST1 .   GM1 GM1
  // CP3 CP3 CP3 .   .   .   .   HQ3 HQ3 HQ3 .   .   .   .   .   .
  // .   .   .   .   AD1 AD1 .   .   .   .   .   CA1 CA1 .   .   .
  // .   .   .   .   AD1 AD1 .   CF1 CF1 .   .   CA1 CA1 .   .   .
  // .   .   .   .   .   .   .   CF1 CF1 .   .   .   .   .   .   .
  // .   .   .   .   TB1 TB1 .   .   .   .   CS2 CS2 .   .   .   .
  // .   .   .   .   TB1 TB1 .   ST3 ST3 .   CS2 CS2 .   .   .   .
  // .   .   .   .   .   .   .   ST3 ST3 .   .   .   .   .   .   .
  {
    id: 'h3-6', hut: 3, name: 'GérardDuPMU', loot: { gold: 14174, chicken: 8110 },
    buildings: [{ type: 'hq', x: 10, y: 23, level: 3 }, { type: 'goldMine', x: 16, y: 20, level: 3 }, { type: 'goldMine', x: 7, y: 23, level: 1 }, { type: 'goldMine', x: 17, y: 23, level: 1 }, { type: 'chickenFarm', x: 10, y: 27, level: 1 }, { type: 'goldStore', x: 13, y: 20, level: 3 }, { type: 'chickenStore', x: 13, y: 29, level: 2 }, { type: 'camp', x: 3, y: 23, level: 3 }, { type: 'lab', x: 10, y: 20, level: 3 }, { type: 'cannon', x: 7, y: 20, level: 2 }, { type: 'cannon', x: 14, y: 26, level: 1 }, { type: 'sarbacaneTower', x: 14, y: 23, level: 1 }, { type: 'sarbacaneTower', x: 10, y: 17, level: 3 }, { type: 'sarbacaneTower', x: 10, y: 30, level: 3 }, { type: 'airDefense', x: 7, y: 26, level: 1 }, { type: 'bombTower', x: 7, y: 29, level: 1 }],
  },
  // Grille AimDeMoule (HDV3) — CODE + niveau, . = vide
  // .   .   .   .   .   .   CA2 CA2 .   .   .   .   .   .   .
  // .   .   .   .   .   .   CA2 CA2 .   .   .   .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   .   .   CA3 CA3 .   GM2 GM2 .   ST2 ST2 .   CF3 CF3 .
  // .   .   .   CA3 CA3 .   GM2 GM2 .   ST2 ST2 .   CF3 CF3 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // ST1 ST1 .   LA3 LA3 .   HQ3 HQ3 HQ3 .   AD2 AD2 .   GM2 GM2
  // ST1 ST1 .   LA3 LA3 .   HQ3 HQ3 HQ3 .   AD2 AD2 .   GM2 GM2
  // .   .   .   .   .   .   HQ3 HQ3 HQ3 .   .   .   .   .   .
  // .   .   .   CS2 CS2 .   .   .   .   .   ST3 ST3 .   .   .
  // .   .   .   CS2 CS2 .   CA2 CA2 .   .   ST3 ST3 .   .   .
  // .   .   .   .   .   .   CA2 CA2 .   .   .   .   .   .   .
  // .   .   .   MO2 MO2 .   .   .   .   CF1 CF1 .   .   .   .
  // .   .   .   MO2 MO2 .   .   .   .   CF1 CF1 .   .   .   .
  {
    id: 'h3-7', hut: 3, name: 'AimDeMoule', loot: { gold: 7454, chicken: 4588 },
    buildings: [{ type: 'hq', x: 13, y: 10, level: 3 }, { type: 'goldMine', x: 20, y: 10, level: 2 }, { type: 'goldMine', x: 13, y: 7, level: 2 }, { type: 'chickenFarm', x: 16, y: 16, level: 1 }, { type: 'chickenFarm', x: 19, y: 7, level: 3 }, { type: 'chickenStore', x: 10, y: 13, level: 2 }, { type: 'lab', x: 10, y: 10, level: 3 }, { type: 'cannon', x: 10, y: 7, level: 3 }, { type: 'cannon', x: 13, y: 14, level: 2 }, { type: 'cannon', x: 13, y: 4, level: 2 }, { type: 'sarbacaneTower', x: 17, y: 13, level: 3 }, { type: 'sarbacaneTower', x: 16, y: 7, level: 2 }, { type: 'sarbacaneTower', x: 7, y: 10, level: 1 }, { type: 'mortar', x: 10, y: 16, level: 2 }, { type: 'airDefense', x: 17, y: 10, level: 2 }],
  },
  // Grille JambonBeurre (HDV3) — CODE + niveau, . = vide
  // .   .   .   .   .   .   CF1 CF1 .   GS2 GS2 .   .   .   .
  // .   .   .   .   .   .   CF1 CF1 .   GS2 GS2 .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   .   .   WS1 WS1 .   CS3 CS3 .   CS2 CS2 .   CS2 CS2 .
  // .   .   .   WS1 WS1 .   CS3 CS3 .   CS2 CS2 .   CS2 CS2 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // LA1 LA1 .   TB1 TB1 .   HQ3 HQ3 HQ3 .   ST1 ST1 .   MO1 MO1
  // LA1 LA1 .   TB1 TB1 .   HQ3 HQ3 HQ3 .   ST1 ST1 .   MO1 MO1
  // .   .   .   .   .   .   HQ3 HQ3 HQ3 .   .   .   .   .   .
  // .   .   .   CF3 CF3 .   .   .   .   .   CA1 CA1 .   .   .
  // .   .   .   CF3 CF3 .   AD1 AD1 .   .   CA1 CA1 .   .   .
  // .   .   .   .   .   .   AD1 AD1 .   .   .   .   .   .   .
  // .   .   .   .   .   .   .   .   .   ST2 ST2 .   .   .   .
  // .   .   .   .   .   .   .   .   .   ST2 ST2 .   .   .   .
  {
    id: 'h3-8', hut: 3, name: 'JambonBeurre', loot: { gold: 10823, chicken: 2729 },
    buildings: [{ type: 'hq', x: 23, y: 10, level: 3 }, { type: 'chickenFarm', x: 23, y: 4, level: 1 }, { type: 'chickenFarm', x: 20, y: 13, level: 3 }, { type: 'chickenStore', x: 26, y: 7, level: 2 }, { type: 'chickenStore', x: 29, y: 7, level: 2 }, { type: 'chickenStore', x: 23, y: 7, level: 3 }, { type: 'lab', x: 17, y: 10, level: 1 }, { type: 'workshop', x: 20, y: 7, level: 1 }, { type: 'cannon', x: 27, y: 13, level: 1 }, { type: 'sarbacaneTower', x: 27, y: 10, level: 1 }, { type: 'sarbacaneTower', x: 26, y: 16, level: 2 }, { type: 'mortar', x: 30, y: 10, level: 1 }, { type: 'airDefense', x: 23, y: 14, level: 1 }, { type: 'bombTower', x: 20, y: 10, level: 1 }, { type: 'goldStore', x: 26, y: 4, level: 2 }],
  },
  // Grille PetitMaisToxique (HDV3) — CODE + niveau, . = vide
  // .   .   .   .   .   .   GS3 GS3 .   .   .   .   .   .   .
  // .   .   .   .   .   .   GS3 GS3 .   .   .   .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   .   .   WS1 WS1 .   GS2 GS2 .   ST3 ST3 .   CA3 CA3 .
  // .   .   .   WS1 WS1 .   GS2 GS2 .   ST3 ST3 .   CA3 CA3 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // AD2 AD2 .   CA2 CA2 .   HQ3 HQ3 HQ3 .   CS3 CS3 .   TB1 TB1
  // AD2 AD2 .   CA2 CA2 .   HQ3 HQ3 HQ3 .   CS3 CS3 .   TB1 TB1
  // .   .   .   .   .   .   HQ3 HQ3 HQ3 .   .   .   .   .   .
  // .   .   CP1 CP1 CP1 .   .   .   .   .   CS3 CS3 .   .   .
  // .   .   CP1 CP1 CP1 .   CF3 CF3 .   .   CS3 CS3 .   .   .
  // .   .   CP1 CP1 CP1 .   CF3 CF3 .   .   .   .   .   .   .
  // .   .   .   .   .   .   .   .   .   CF1 CF1 .   .   .   .
  // .   .   .   .   .   CP1 CP1 CP1 .   CF1 CF1 .   .   .   .
  // .   .   .   .   .   CP1 CP1 CP1 .   .   .   .   .   .   .
  // .   .   .   .   .   CP1 CP1 CP1 .   .   .   .   .   .   .
  {
    id: 'h3-9', hut: 3, name: 'PetitMaisToxique', loot: { gold: 6939, chicken: 3431 },
    buildings: [{ type: 'hq', x: 23, y: 13, level: 3 }, { type: 'chickenFarm', x: 23, y: 17, level: 3 }, { type: 'chickenFarm', x: 26, y: 19, level: 1 }, { type: 'goldStore', x: 23, y: 7, level: 3 }, { type: 'goldStore', x: 23, y: 10, level: 2 }, { type: 'chickenStore', x: 27, y: 16, level: 3 }, { type: 'chickenStore', x: 27, y: 13, level: 3 }, { type: 'camp', x: 22, y: 20, level: 1 }, { type: 'camp', x: 19, y: 16, level: 1 }, { type: 'workshop', x: 20, y: 10, level: 1 }, { type: 'cannon', x: 20, y: 13, level: 2 }, { type: 'cannon', x: 29, y: 10, level: 3 }, { type: 'sarbacaneTower', x: 26, y: 10, level: 3 }, { type: 'airDefense', x: 17, y: 13, level: 2 }, { type: 'bombTower', x: 30, y: 13, level: 1 }],
  },




   /////////////////////////////////////
    /////////////////////////////////////
    /////////////////////////////////////
    ///            HDV4
    /////////////////////////////////////
    /////////////////////////////////////
    /////////////////////////////////////

  // Grille MasterDuLobby (HDV4) — CODE + niveau, . = vide
  // .   .   .   .   .   .   .   .   .   CP3 CP3 CP3 .   .   .
  // .   .   .   BA1 BA1 .   GM1 GM1 .   CP3 CP3 CP3 .   .   .
  // .   .   .   BA1 BA1 .   GM1 GM1 .   CP3 CP3 CP3 .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // ST3 ST3 .   ST3 ST3 .   GM2 GM2 .   CS3 CS3 .   ST2 ST2 .
  // ST3 ST3 .   ST3 ST3 .   GM2 GM2 .   CS3 CS3 .   ST2 ST2 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // TB1 TB1 .   BR1 BR1 .   HQ4 HQ4 HQ4 .   AD2 AD2 .   ST2 ST2
  // TB1 TB1 .   BR1 BR1 .   HQ4 HQ4 HQ4 .   AD2 AD2 .   ST2 ST2
  // .   .   .   .   .   .   HQ4 HQ4 HQ4 .   .   .   .   .   .
  // GS2 GS2 .   GS3 GS3 .   .   .   .   .   MO1 MO1 .   CS2 CS2
  // GS2 GS2 .   GS3 GS3 .   GS4 GS4 .   .   MO1 MO1 .   CS2 CS2
  // .   .   .   .   .   .   GS4 GS4 .   .   .   .   .   .   .
  // CS1 CS1 .   TB1 TB1 .   .   .   .   CP4 CP4 CP4 .   AD4 AD4
  // CS1 CS1 .   TB1 TB1 .   MO4 MO4 .   CP4 CP4 CP4 .   AD4 AD4
  // .   .   .   .   .   .   MO4 MO4 .   CP4 CP4 CP4 .   .   .
  {
    id: 'h4-0', hut: 4, name: 'MasterDuLobby', loot: { gold: 8912, chicken: 23750 },
    buildings: [{ type: 'hq', x: 18, y: 11, level: 4 }, { type: 'goldMine', x: 18, y: 8, level: 2 }, { type: 'goldMine', x: 18, y: 5, level: 1 }, { type: 'goldStore', x: 18, y: 15, level: 4 }, { type: 'goldStore', x: 12, y: 14, level: 2 }, { type: 'goldStore', x: 15, y: 14, level: 3 }, { type: 'chickenStore', x: 12, y: 17, level: 1 }, { type: 'chickenStore', x: 25, y: 14, level: 2 }, { type: 'chickenStore', x: 21, y: 8, level: 3 }, { type: 'barracks', x: 15, y: 5, level: 1 }, { type: 'aerialBarracks', x: 15, y: 11, level: 1 }, { type: 'camp', x: 21, y: 4, level: 3 }, { type: 'camp', x: 21, y: 17, level: 4 }, { type: 'sarbacaneTower', x: 15, y: 8, level: 3 }, { type: 'sarbacaneTower', x: 12, y: 8, level: 3 }, { type: 'sarbacaneTower', x: 25, y: 11, level: 2 }, { type: 'sarbacaneTower', x: 24, y: 8, level: 2 }, { type: 'mortar', x: 22, y: 14, level: 1 }, { type: 'mortar', x: 18, y: 18, level: 4 }, { type: 'airDefense', x: 25, y: 17, level: 4 }, { type: 'airDefense', x: 22, y: 11, level: 2 }, { type: 'bombTower', x: 12, y: 11, level: 1 }, { type: 'bombTower', x: 15, y: 17, level: 1 }],
  },
  // Grille Raclette.exe (HDV4) — CODE + niveau, . = vide
  // .   .   .   CS1 CS1 .   CF4 CF4 .   CF3 CF3 .   CA1 CA1 .
  // .   .   .   CS1 CS1 .   CF4 CF4 .   CF3 CF3 .   CA1 CA1 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // TB1 TB1 .   CS2 CS2 .   GM3 GM3 .   CA4 CA4 .   MO2 MO2 .
  // TB1 TB1 .   CS2 CS2 .   GM3 GM3 .   CA4 CA4 .   MO2 MO2 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // AD2 AD2 .   CS1 CS1 .   HQ4 HQ4 HQ4 .   BA2 BA2 .   GS1 GS1
  // AD2 AD2 .   CS1 CS1 .   HQ4 HQ4 HQ4 .   BA2 BA2 .   GS1 GS1
  // .   .   .   .   .   .   HQ4 HQ4 HQ4 .   .   .   .   .   .
  // TB1 TB1 .   CF4 CF4 .   .   .   .   .   CF3 CF3 .   BR2 BR2
  // TB1 TB1 .   CF4 CF4 .   GS2 GS2 .   .   CF3 CF3 .   BR2 BR2
  // .   .   .   .   .   .   GS2 GS2 .   .   .   .   .   .   .
  // .   .   .   MO3 MO3 .   .   .   .   GM2 GM2 .   GS2 GS2 .
  // .   .   .   MO3 MO3 .   CA4 CA4 .   GM2 GM2 .   GS2 GS2 .
  // .   .   .   .   .   .   CA4 CA4 .   .   .   .   .   .   .
  {
    id: 'h4-1', hut: 4, name: 'Raclette.exe', loot: { gold: 24513, chicken: 18323 },
    buildings: [{ type: 'hq', x: 13, y: 23, level: 4 }, { type: 'goldMine', x: 13, y: 20, level: 3 }, { type: 'goldMine', x: 16, y: 29, level: 2 }, { type: 'chickenFarm', x: 10, y: 26, level: 4 }, { type: 'chickenFarm', x: 16, y: 17, level: 3 }, { type: 'chickenFarm', x: 13, y: 17, level: 4 }, { type: 'chickenFarm', x: 17, y: 26, level: 3 }, { type: 'goldStore', x: 13, y: 27, level: 2 }, { type: 'goldStore', x: 19, y: 29, level: 2 }, { type: 'goldStore', x: 20, y: 23, level: 1 }, { type: 'chickenStore', x: 10, y: 17, level: 1 }, { type: 'chickenStore', x: 10, y: 20, level: 2 }, { type: 'chickenStore', x: 10, y: 23, level: 1 }, { type: 'barracks', x: 17, y: 23, level: 2 }, { type: 'aerialBarracks', x: 20, y: 26, level: 2 }, { type: 'cannon', x: 16, y: 20, level: 4 }, { type: 'cannon', x: 13, y: 30, level: 4 }, { type: 'cannon', x: 19, y: 17, level: 1 }, { type: 'mortar', x: 19, y: 20, level: 2 }, { type: 'mortar', x: 10, y: 29, level: 3 }, { type: 'airDefense', x: 7, y: 23, level: 2 }, { type: 'bombTower', x: 7, y: 26, level: 1 }, { type: 'bombTower', x: 7, y: 20, level: 1 }],
  },
  // Grille NoScopeMaMère (HDV4) — CODE + niveau, . = vide
  // .   .   .   BR2 BR2 .   AD2 AD2 .   GM2 GM2 .   CS3 CS3 .
  // .   .   .   BR2 BR2 .   AD2 AD2 .   GM2 GM2 .   CS3 CS3 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // AD2 AD2 .   WS1 WS1 .   CS4 CS4 .   CA1 CA1 .   GM1 GM1 .
  // AD2 AD2 .   WS1 WS1 .   CS4 CS4 .   CA1 CA1 .   GM1 GM1 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // CA2 CA2 .   ST2 ST2 .   HQ4 HQ4 HQ4 .   CS4 CS4 .   CS3 CS3
  // CA2 CA2 .   ST2 ST2 .   HQ4 HQ4 HQ4 .   CS4 CS4 .   CS3 CS3
  // .   .   .   .   .   .   HQ4 HQ4 HQ4 .   .   .   .   .   .
  // CA4 CA4 .   CA1 CA1 .   .   .   .   .   GS3 GS3 .   CF2 CF2
  // CA4 CA4 .   CA1 CA1 .   CF4 CF4 .   .   GS3 GS3 .   CF2 CF2
  // .   .   .   .   .   .   CF4 CF4 .   .   .   .   .   .   .
  // .   .   LA4 LA4 .   .   .   .   .   ST2 ST2 .   BA4 BA4 .
  // .   .   LA4 LA4 .   CP1 CP1 CP1 .   ST2 ST2 .   BA4 BA4 .
  // .   .   .   .   .   CP1 CP1 CP1 .   .   .   .   .   .   .
  // .   .   .   .   .   CP1 CP1 CP1 .   .   .   .   .   .   .
  {
    id: 'h4-2', hut: 4, name: 'NoScopeMaMère', loot: { gold: 22680, chicken: 25729 },
    buildings: [{ type: 'hq', x: 23, y: 13, level: 4 }, { type: 'goldMine', x: 26, y: 7, level: 2 }, { type: 'goldMine', x: 29, y: 10, level: 1 }, { type: 'chickenFarm', x: 30, y: 16, level: 2 }, { type: 'chickenFarm', x: 23, y: 17, level: 4 }, { type: 'goldStore', x: 27, y: 16, level: 3 }, { type: 'chickenStore', x: 29, y: 7, level: 3 }, { type: 'chickenStore', x: 23, y: 10, level: 4 }, { type: 'chickenStore', x: 27, y: 13, level: 4 }, { type: 'chickenStore', x: 30, y: 13, level: 3 }, { type: 'barracks', x: 29, y: 19, level: 4 }, { type: 'aerialBarracks', x: 20, y: 7, level: 2 }, { type: 'camp', x: 22, y: 20, level: 1 }, { type: 'lab', x: 19, y: 19, level: 4 }, { type: 'workshop', x: 20, y: 10, level: 1 }, { type: 'cannon', x: 20, y: 16, level: 1 }, { type: 'cannon', x: 17, y: 16, level: 4 }, { type: 'cannon', x: 26, y: 10, level: 1 }, { type: 'cannon', x: 17, y: 13, level: 2 }, { type: 'sarbacaneTower', x: 20, y: 13, level: 2 }, { type: 'sarbacaneTower', x: 26, y: 19, level: 2 }, { type: 'airDefense', x: 23, y: 7, level: 2 }, { type: 'airDefense', x: 17, y: 10, level: 2 }],
  },
  // Grille 0KDA1Cerveau (HDV4) — CODE + niveau, . = vide
  // .   .   .   .   .   .   .   .   .   CS1 CS1 .   .   .   .
  // .   .   .   CA4 CA4 .   GS1 GS1 .   CS1 CS1 .   .   .   .
  // .   .   .   CA4 CA4 .   GS1 GS1 .   .   .   .   .   .   .
  // .   .   .   .   .   .   .   .   .   CP4 CP4 CP4 .   .   .
  // CS1 CS1 .   BA4 BA4 .   CF3 CF3 .   CP4 CP4 CP4 .   MO1 MO1
  // CS1 CS1 .   BA4 BA4 .   CF3 CF3 .   CP4 CP4 CP4 .   MO1 MO1
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // GS4 GS4 .   AD4 AD4 .   HQ4 HQ4 HQ4 .   TB2 TB2 .   MO1 MO1
  // GS4 GS4 .   AD4 AD4 .   HQ4 HQ4 HQ4 .   TB2 TB2 .   MO1 MO1
  // .   .   .   .   .   .   HQ4 HQ4 HQ4 .   .   .   .   .   .
  // CS1 CS1 .   CS1 CS1 .   .   .   .   .   CP4 CP4 CP4 .   .
  // CS1 CS1 .   CS1 CS1 .   ST3 ST3 .   .   CP4 CP4 CP4 .   .
  // .   .   .   .   .   .   ST3 ST3 .   .   CP4 CP4 CP4 .   .
  // .   .   .   CA1 CA1 .   .   .   .   .   .   .   .   .   .
  // .   .   .   CA1 CA1 .   CP1 CP1 CP1 .   CF4 CF4 .   .   .
  // .   .   .   .   .   .   CP1 CP1 CP1 .   CF4 CF4 .   .   .
  // .   .   .   .   .   .   CP1 CP1 CP1 .   .   .   .   .   .
  {
    id: 'h4-3', hut: 4, name: '0KDA1Cerveau', loot: { gold: 5969, chicken: 14470 },
    buildings: [{ type: 'hq', x: 19, y: 14, level: 4 }, { type: 'chickenFarm', x: 19, y: 11, level: 3 }, { type: 'chickenFarm', x: 23, y: 21, level: 4 }, { type: 'goldStore', x: 19, y: 8, level: 1 }, { type: 'goldStore', x: 13, y: 14, level: 4 }, { type: 'chickenStore', x: 22, y: 7, level: 1 }, { type: 'chickenStore', x: 13, y: 11, level: 1 }, { type: 'chickenStore', x: 16, y: 17, level: 1 }, { type: 'chickenStore', x: 13, y: 17, level: 1 }, { type: 'barracks', x: 16, y: 11, level: 4 }, { type: 'camp', x: 23, y: 17, level: 4 }, { type: 'camp', x: 22, y: 10, level: 4 }, { type: 'camp', x: 19, y: 21, level: 1 }, { type: 'cannon', x: 16, y: 20, level: 1 }, { type: 'cannon', x: 16, y: 8, level: 4 }, { type: 'sarbacaneTower', x: 19, y: 18, level: 3 }, { type: 'mortar', x: 26, y: 11, level: 1 }, { type: 'mortar', x: 26, y: 14, level: 1 }, { type: 'airDefense', x: 16, y: 14, level: 4 }, { type: 'bombTower', x: 23, y: 14, level: 2 }],
  },
  // Grille Domaine des Lagunes (HDV4) — CODE + niveau, . = vide
  // .   .   .   .   .   .   CA3 CA3 .   CF3 CF3 .   .   .   .
  // .   .   .   .   .   .   CA3 CA3 .   CF3 CF3 .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   .   .   AD2 AD2 .   LA2 LA2 .   ST2 ST2 .   ST3 ST3 .
  // .   .   .   AD2 AD2 .   LA2 LA2 .   ST2 ST2 .   ST3 ST3 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // GM3 GM3 .   CF3 CF3 .   HQ4 HQ4 HQ4 .   ST2 ST2 .   GM3 GM3
  // GM3 GM3 .   CF3 CF3 .   HQ4 HQ4 HQ4 .   ST2 ST2 .   GM3 GM3
  // .   .   .   .   .   .   HQ4 HQ4 HQ4 .   .   .   .   .   .
  // .   .   .   ST3 ST3 .   .   .   .   .   AD2 AD2 .   .   .
  // .   .   .   ST3 ST3 .   CA3 CA3 .   .   AD2 AD2 .   .   .
  // .   .   .   .   .   .   CA3 CA3 .   .   .   .   .   .   .
  // .   .   .   CA3 CA3 .   .   .   .   CA3 CA3 .   .   .   .
  // .   .   .   CA3 CA3 .   BA3 BA3 .   CA3 CA3 .   .   .   .
  // .   .   .   .   .   .   BA3 BA3 .   .   .   .   .   .   .
  {
    id: 'h4-4', hut: 4, name: 'Domaine des Lagunes', loot: { gold: 2500, chicken: 2200 },
    buildings: [
                { type: 'goldMine', x: 7, y: 19, level: 3 }, { type: 'chickenFarm', x: 16, y: 13, level: 3 },
                { type: 'cannon', x: 16, y: 25, level: 3 }, { type: 'sarbacaneTower', x: 10, y: 22, level: 3 }, { type: 'cannon', x: 10, y: 25, level: 3 },
                { type: 'barracks', x: 13, y: 26, level: 3 },
                { type: 'airDefense', x: 17, y: 22, level: 2 },
                { type: 'sarbacaneTower', x: 17, y: 19, level: 2 }, { type: 'hq', x: 13, y: 19, level: 4 }, { type: 'sarbacaneTower', x: 19, y: 16, level: 3 },
                { type: 'lab', x: 13, y: 16, level: 2 }, { type: 'airDefense', x: 10, y: 16, level: 2 },
                { type: 'cannon', x: 13, y: 23, level: 3 }, { type: 'sarbacaneTower', x: 16, y: 16, level: 2 }, { type: 'cannon', x: 13, y: 13, level: 3 },
                { type: 'chickenFarm', x: 10, y: 19, level: 3 }, { type: 'goldMine', x: 20, y: 19, level: 3 },
              ],
  },
  // Grille Manoir des Vases (HDV4) — CODE + niveau, . = vide
  // .   .   .   .   .   .   BA3 BA3 .   GM3 GM3 .   .   .   .
  // .   .   .   .   .   .   BA3 BA3 .   GM3 GM3 .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   .   .   CA3 CA3 .   AD2 AD2 .   GM3 GM3 .   AD2 AD2 .
  // .   .   .   CA3 CA3 .   AD2 AD2 .   GM3 GM3 .   AD2 AD2 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // ST3 ST3 .   ST2 ST2 .   HQ4 HQ4 HQ4 .   ST3 ST3 .   CA3 CA3
  // ST3 ST3 .   ST2 ST2 .   HQ4 HQ4 HQ4 .   ST3 ST3 .   CA3 CA3
  // .   .   .   .   .   .   HQ4 HQ4 HQ4 .   .   .   .   .   .
  // .   .   .   CF3 CF3 .   .   .   .   .   CA3 CA3 .   .   .
  // .   .   .   CF3 CF3 .   LA2 LA2 .   .   CA3 CA3 .   .   .
  // .   .   .   .   .   .   LA2 LA2 .   .   .   .   .   .   .
  // .   .   .   CA3 CA3 .   .   .   .   ST2 ST2 .   .   .   .
  // .   .   .   CA3 CA3 .   CF3 CF3 .   ST2 ST2 .   .   .   .
  // .   .   .   .   .   .   CF3 CF3 .   .   .   .   .   .   .
  {
    id: 'h4-5', hut: 4, name: 'Manoir des Vases', loot: { gold: 2500, chicken: 2200 },
    buildings: [
                { type: 'chickenFarm', x: 23, y: 23, level: 3 }, { type: 'goldMine', x: 26, y: 13, level: 3 },
                { type: 'cannon', x: 30, y: 16, level: 3 }, { type: 'sarbacaneTower', x: 27, y: 16, level: 3 }, { type: 'cannon', x: 27, y: 19, level: 3 },
                { type: 'barracks', x: 23, y: 10, level: 3 },
                { type: 'airDefense', x: 23, y: 13, level: 2 },
                { type: 'sarbacaneTower', x: 17, y: 16, level: 3 }, { type: 'hq', x: 23, y: 16, level: 4 }, { type: 'sarbacaneTower', x: 20, y: 16, level: 2 },
                { type: 'airDefense', x: 29, y: 13, level: 2 }, { type: 'lab', x: 23, y: 20, level: 2 },
                { type: 'cannon', x: 20, y: 22, level: 3 }, { type: 'sarbacaneTower', x: 26, y: 22, level: 2 }, { type: 'cannon', x: 20, y: 13, level: 3 },
                { type: 'goldMine', x: 26, y: 10, level: 3 }, { type: 'chickenFarm', x: 20, y: 19, level: 3 },
              ],
  },
  // Grille PigeonDiplomate (HDV4) — CODE + niveau, . = vide
  // .   .   .   .   .   .   .   ST2 ST2 .   CA1 CA1 .   .   .   .
  // .   .   .   .   .   .   .   ST2 ST2 .   CA1 CA1 .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   .   .   .   GS2 GS2 .   GM3 GM3 .   GM3 GM3 .   GS4 GS4 .
  // .   .   .   .   GS2 GS2 .   GM3 GM3 .   GM3 GM3 .   GS4 GS4 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // CP3 CP3 CP3 .   CA1 CA1 .   HQ4 HQ4 HQ4 .   TB1 TB1 .   CA4 CA4
  // CP3 CP3 CP3 .   CA1 CA1 .   HQ4 HQ4 HQ4 .   TB1 TB1 .   CA4 CA4
  // CP3 CP3 CP3 .   .   .   .   HQ4 HQ4 HQ4 .   .   .   .   .   .
  // .   .   .   .   ST4 ST4 .   .   .   .   .   GM1 GM1 .   BA1 BA1
  // .   .   .   .   ST4 ST4 .   GM4 GM4 .   .   GM1 GM1 .   BA1 BA1
  // .   .   .   .   .   .   .   GM4 GM4 .   .   .   .   .   .   .
  // .   .   .   .   WS1 WS1 .   .   .   .   ST4 ST4 .   .   .   .
  // .   .   .   .   WS1 WS1 .   CA1 CA1 .   ST4 ST4 .   .   .   .
  // .   .   .   .   .   .   .   CA1 CA1 .   .   .   .   .   .   .
  {
    id: 'h4-6', hut: 4, name: 'PigeonDiplomate', loot: { gold: 19566, chicken: 8517 },
    buildings: [{ type: 'hq', x: 12, y: 13, level: 4 }, { type: 'goldMine', x: 12, y: 10, level: 3 }, { type: 'goldMine', x: 15, y: 10, level: 3 }, { type: 'goldMine', x: 16, y: 16, level: 1 }, { type: 'goldMine', x: 12, y: 17, level: 4 }, { type: 'goldStore', x: 9, y: 10, level: 2 }, { type: 'goldStore', x: 18, y: 10, level: 4 }, { type: 'barracks', x: 19, y: 16, level: 1 }, { type: 'camp', x: 5, y: 13, level: 3 }, { type: 'workshop', x: 9, y: 19, level: 1 }, { type: 'cannon', x: 19, y: 13, level: 4 }, { type: 'cannon', x: 15, y: 7, level: 1 }, { type: 'cannon', x: 12, y: 20, level: 1 }, { type: 'cannon', x: 9, y: 13, level: 1 }, { type: 'sarbacaneTower', x: 9, y: 16, level: 4 }, { type: 'sarbacaneTower', x: 15, y: 19, level: 4 }, { type: 'sarbacaneTower', x: 12, y: 7, level: 2 }, { type: 'bombTower', x: 16, y: 13, level: 1 }, { type: 'chickenStore', x: 9, y: 7, level: 2 }],
  },
  // Grille JaiGlisséChef (HDV4) — CODE + niveau, . = vide
  // .   .   .   .   CS2 CS2 .   LA3 LA3 .   .   .   .   .
  // .   .   .   .   CS2 CS2 .   LA3 LA3 .   .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   GM3 GM3 .   CA2 CA2 .   GM3 GM3 .   CF4 CF4 .   .
  // .   GM3 GM3 .   CA2 CA2 .   GM3 GM3 .   CF4 CF4 .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // CP3 CP3 CP3 .   HQ4 HQ4 HQ4 .   GM2 GM2 .   CA3 CA3 .
  // CP3 CP3 CP3 .   HQ4 HQ4 HQ4 .   GM2 GM2 .   CA3 CA3 .
  // CP3 CP3 CP3 .   HQ4 HQ4 HQ4 .   .   .   .   .   .   .
  // .   .   .   .   .   .   .   .   AD2 AD2 .   CP3 CP3 CP3
  // .   MO1 MO1 .   CP2 CP2 CP2 .   AD2 AD2 .   CP3 CP3 CP3
  // .   MO1 MO1 .   CP2 CP2 CP2 .   .   .   .   CP3 CP3 CP3
  // .   .   .   .   CP2 CP2 CP2 .   TB2 TB2 .   .   .   .
  // .   .   .   .   .   .   .   .   TB2 TB2 .   .   .   .
  {
    id: 'h4-7', hut: 4, name: 'JaiGlisséChef', loot: { gold: 25862, chicken: 14859 },
    buildings: [{ type: 'hq', x: 19, y: 14, level: 4 }, { type: 'goldMine', x: 16, y: 11, level: 3 }, { type: 'goldMine', x: 22, y: 11, level: 3 }, { type: 'goldMine', x: 23, y: 14, level: 2 }, { type: 'chickenFarm', x: 25, y: 11, level: 4 }, { type: 'chickenStore', x: 19, y: 8, level: 2 }, { type: 'camp', x: 26, y: 17, level: 3 }, { type: 'camp', x: 19, y: 18, level: 2 }, { type: 'camp', x: 15, y: 14, level: 3 }, { type: 'lab', x: 22, y: 8, level: 3 }, { type: 'cannon', x: 26, y: 14, level: 3 }, { type: 'cannon', x: 19, y: 11, level: 2 }, { type: 'mortar', x: 16, y: 18, level: 1 }, { type: 'airDefense', x: 23, y: 17, level: 2 }, { type: 'bombTower', x: 23, y: 20, level: 2 }],
  },
  // Grille ClavierEnGrève (HDV4) — CODE + niveau, . = vide
  // .   ST2 ST2 .   CF4 CF4 .   WS1 WS1 .   MO1 MO1 .   ST3 ST3 .   .   .
  // .   ST2 ST2 .   CF4 CF4 .   WS1 WS1 .   MO1 MO1 .   ST3 ST3 .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   TB2 TB2 .   GM2 GM2 .   AD2 AD2 .   GM3 GM3 .   AD4 AD4 .   WS1 WS1
  // .   TB2 TB2 .   GM2 GM2 .   AD2 AD2 .   GM3 GM3 .   AD4 AD4 .   WS1 WS1
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // GS3 GS3 .   CP4 CP4 CP4 .   HQ4 HQ4 HQ4 .   CP1 CP1 CP1 .   ST4 ST4 .
  // GS3 GS3 .   CP4 CP4 CP4 .   HQ4 HQ4 HQ4 .   CP1 CP1 CP1 .   ST4 ST4 .
  // .   .   .   CP4 CP4 CP4 .   HQ4 HQ4 HQ4 .   CP1 CP1 CP1 .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   TB2 TB2 .   GM3 GM3 .   CP2 CP2 CP2 .   BR2 BR2 .   CS2 CS2 .   .
  // .   TB2 TB2 .   GM3 GM3 .   CP2 CP2 CP2 .   BR2 BR2 .   CS2 CS2 .   .
  // .   .   .   .   .   .   .   CP2 CP2 CP2 .   .   .   .   .   .   .   .
  // .   .   .   .   ST2 ST2 .   .   .   .   .   CF4 CF4 .   .   .   .   .
  // .   .   .   .   ST2 ST2 .   GM3 GM3 .   .   CF4 CF4 .   .   .   .   .
  // .   .   .   .   .   .   .   GM3 GM3 .   .   .   .   .   .   .   .   .
  {
    id: 'h4-8', hut: 4, name: 'ClavierEnGrève', loot: { gold: 6372, chicken: 23954 },
    buildings: [{ type: 'hq', x: 23, y: 19, level: 4 }, { type: 'goldMine', x: 20, y: 23, level: 3 }, { type: 'goldMine', x: 26, y: 16, level: 3 }, { type: 'goldMine', x: 20, y: 16, level: 2 }, { type: 'goldMine', x: 23, y: 27, level: 3 }, { type: 'chickenFarm', x: 20, y: 13, level: 4 }, { type: 'chickenFarm', x: 27, y: 26, level: 4 }, { type: 'goldStore', x: 16, y: 19, level: 3 }, { type: 'chickenStore', x: 30, y: 23, level: 2 }, { type: 'aerialBarracks', x: 27, y: 23, level: 2 }, { type: 'camp', x: 27, y: 19, level: 1 }, { type: 'camp', x: 19, y: 19, level: 4 }, { type: 'camp', x: 23, y: 23, level: 2 }, { type: 'workshop', x: 23, y: 13, level: 1 }, { type: 'workshop', x: 32, y: 16, level: 1 }, { type: 'sarbacaneTower', x: 20, y: 26, level: 2 }, { type: 'sarbacaneTower', x: 29, y: 13, level: 3 }, { type: 'sarbacaneTower', x: 17, y: 13, level: 2 }, { type: 'sarbacaneTower', x: 31, y: 19, level: 4 }, { type: 'mortar', x: 26, y: 13, level: 1 }, { type: 'airDefense', x: 29, y: 16, level: 4 }, { type: 'airDefense', x: 23, y: 16, level: 2 }, { type: 'bombTower', x: 17, y: 23, level: 2 }, { type: 'bombTower', x: 17, y: 16, level: 2 }],
  },


   /////////////////////////////////////
    /////////////////////////////////////
    /////////////////////////////////////
    ///            HDV5
    /////////////////////////////////////
    /////////////////////////////////////
    /////////////////////////////////////



  // Grille Palais du Croco Doré (HDV5) — CODE + niveau, . = vide
  // .   .   .   .   .   .   CA3 CA3 .   GM3 GM3 .   .   .   .
  // .   .   .   .   .   .   CA3 CA3 .   GM3 GM3 .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   .   .   ST3 ST3 .   CA3 CA3 .   LA2 LA2 .   AD3 AD3 .
  // .   .   .   ST3 ST3 .   CA3 CA3 .   LA2 LA2 .   AD3 AD3 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // GM3 GM3 .   CF3 CF3 .   HQ5 HQ5 HQ5 .   AD3 AD3 .   CF3 CF3
  // GM3 GM3 .   CF3 CF3 .   HQ5 HQ5 HQ5 .   AD3 AD3 .   CF3 CF3
  // .   .   .   .   .   .   HQ5 HQ5 HQ5 .   .   .   .   .   .
  // .   .   .   CA3 CA3 .   .   .   .   .   ST3 ST3 .   .   .
  // .   .   .   CA3 CA3 .   ST3 ST3 .   .   ST3 ST3 .   .   .
  // .   .   .   .   .   .   ST3 ST3 .   .   .   .   .   .   .
  // .   .   .   ST3 ST3 .   .   .   .   BA3 BA3 .   .   .   .
  // .   .   .   ST3 ST3 .   CA3 CA3 .   BA3 BA3 .   .   .   .
  // .   .   .   .   .   .   CA3 CA3 .   .   .   .   .   .   .
  {
    id: 'h5-0', hut: 5, name: 'Palais du Croco Doré', loot: { gold: 6000, chicken: 5000 },
    buildings: [
                { type: 'goldMine', x: 7, y: 19, level: 3 }, { type: 'barracks', x: 16, y: 25, level: 3 }, { type: 'goldMine', x: 16, y: 13, level: 3 },
                { type: 'sarbacaneTower', x: 17, y: 22, level: 3 }, { type: 'sarbacaneTower', x: 10, y: 25, level: 3 },
                { type: 'cannon', x: 10, y: 22, level: 3 }, { type: 'cannon', x: 13, y: 26, level: 3 },
                { type: 'airDefense', x: 17, y: 19, level: 3 }, { type: 'hq', x: 13, y: 19, level: 5 }, { type: 'airDefense', x: 19, y: 16, level: 3 },
                { type: 'cannon', x: 13, y: 16, level: 3 }, { type: 'cannon', x: 13, y: 13, level: 3 },
                { type: 'sarbacaneTower', x: 13, y: 23, level: 3 }, { type: 'sarbacaneTower', x: 10, y: 16, level: 3 },
                { type: 'chickenFarm', x: 10, y: 19, level: 3 }, { type: 'lab', x: 16, y: 16, level: 2 }, { type: 'chickenFarm', x: 20, y: 19, level: 3 },
              ],
  },
  // Grille Citadelle des Brumes (HDV5) — CODE + niveau, . = vide
  // .   .   .   .   .   .   CF3 CF3 .   GM3 GM3 .   .   .   .
  // .   .   .   .   .   .   CF3 CF3 .   GM3 GM3 .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   .   .   CA3 CA3 .   CA3 CA3 .   CF3 CF3 .   AD3 AD3 .
  // .   .   .   CA3 CA3 .   CA3 CA3 .   CF3 CF3 .   AD3 AD3 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // GM3 GM3 .   ST3 ST3 .   HQ5 HQ5 HQ5 .   AD3 AD3 .   ST3 ST3
  // GM3 GM3 .   ST3 ST3 .   HQ5 HQ5 HQ5 .   AD3 AD3 .   ST3 ST3
  // .   .   .   .   .   .   HQ5 HQ5 HQ5 .   .   .   .   .   .
  // .   .   .   ST3 ST3 .   .   .   .   .   CA3 CA3 .   .   .
  // .   .   .   ST3 ST3 .   LA2 LA2 .   .   CA3 CA3 .   .   .
  // .   .   .   .   .   .   LA2 LA2 .   .   .   .   .   .   .
  // .   .   .   BA3 BA3 .   .   .   .   CA3 CA3 .   .   .   .
  // .   .   .   BA3 BA3 .   ST3 ST3 .   CA3 CA3 .   .   .   .
  // .   .   .   .   .   .   ST3 ST3 .   .   .   .   .   .   .
  {
    id: 'h5-1', hut: 5, name: 'Citadelle des Brumes', loot: { gold: 6000, chicken: 5000 },
    buildings: [
                { type: 'goldMine', x: 7, y: 19, level: 3 }, { type: 'barracks', x: 10, y: 25, level: 3 }, { type: 'goldMine', x: 16, y: 13, level: 3 },
                { type: 'sarbacaneTower', x: 10, y: 22, level: 3 }, { type: 'sarbacaneTower', x: 13, y: 26, level: 3 },
                { type: 'cannon', x: 16, y: 25, level: 3 }, { type: 'cannon', x: 10, y: 16, level: 3 },
                { type: 'airDefense', x: 17, y: 19, level: 3 }, { type: 'hq', x: 13, y: 19, level: 5 }, { type: 'airDefense', x: 19, y: 16, level: 3 },
                { type: 'cannon', x: 13, y: 16, level: 3 }, { type: 'cannon', x: 17, y: 22, level: 3 },
                { type: 'sarbacaneTower', x: 10, y: 19, level: 3 }, { type: 'sarbacaneTower', x: 20, y: 19, level: 3 },
                { type: 'chickenFarm', x: 16, y: 16, level: 3 }, { type: 'lab', x: 13, y: 23, level: 2 }, { type: 'chickenFarm', x: 13, y: 13, level: 3 },
              ],
  },
  // Grille LaMainDroite (HDV5) — CODE + niveau, . = vide
  // .   .   .   .   .   .   .   .   .   .   .   .   .   CP5 CP5 CP5 .   .
  // .   WS1 WS1 .   CA1 CA1 .   CF1 CF1 .   WS1 WS1 .   CP5 CP5 CP5 .   .
  // .   WS1 WS1 .   CA1 CA1 .   CF1 CF1 .   WS1 WS1 .   CP5 CP5 CP5 .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   ST2 ST2 .   CS1 CS1 .   CF1 CF1 .   ST1 ST1 .   GS5 GS5 .   EM2 EM2
  // .   ST2 ST2 .   CS1 CS1 .   CF1 CF1 .   ST1 ST1 .   GS5 GS5 .   EM2 EM2
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // CF4 CF4 .   CP3 CP3 CP3 .   HQ5 HQ5 HQ5 .   GM1 GM1 .   CA5 CA5 .   .
  // CF4 CF4 .   CP3 CP3 CP3 .   HQ5 HQ5 HQ5 .   GM1 GM1 .   CA5 CA5 .   .
  // .   .   .   CP3 CP3 CP3 .   HQ5 HQ5 HQ5 .   .   .   .   .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   CP2 CP2 CP2 .   CP2 CP2 CP2
  // .   CF4 CF4 .   AD1 AD1 .   WS1 WS1 .   .   CP2 CP2 CP2 .   CP2 CP2 CP2
  // .   CF4 CF4 .   AD1 AD1 .   WS1 WS1 .   .   CP2 CP2 CP2 .   CP2 CP2 CP2
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   .   .   .   ST4 ST4 .   ST2 ST2 .   TB2 TB2 .   AD2 AD2 .   .   .
  // .   .   .   .   ST4 ST4 .   ST2 ST2 .   TB2 TB2 .   AD2 AD2 .   .   .
   {
    id: 'h5-2', hut: 5, name: 'LaMainDroite', loot: { gold: 40504, chicken: 54869 },
    buildings: [{ type: 'hq', x: 10, y: 10, level: 5 }, { type: 'emeraldMine', x: 19, y: 7, level: 2 }, { type: 'goldMine', x: 14, y: 10, level: 1 }, { type: 'chickenFarm', x: 4, y: 14, level: 4 }, { type: 'chickenFarm', x: 10, y: 4, level: 1 }, { type: 'chickenFarm', x: 10, y: 7, level: 1 }, { type: 'chickenFarm', x: 3, y: 10, level: 4 }, { type: 'goldStore', x: 16, y: 7, level: 5 }, { type: 'chickenStore', x: 7, y: 7, level: 1 }, { type: 'camp', x: 14, y: 13, level: 2 }, { type: 'camp', x: 18, y: 13, level: 2 }, { type: 'camp', x: 6, y: 10, level: 3 }, { type: 'camp', x: 16, y: 3, level: 5 }, { type: 'workshop', x: 4, y: 4, level: 1 }, { type: 'workshop', x: 10, y: 14, level: 1 }, { type: 'workshop', x: 13, y: 4, level: 1 }, { type: 'cannon', x: 17, y: 10, level: 5 }, { type: 'cannon', x: 7, y: 4, level: 1 }, { type: 'sarbacaneTower', x: 10, y: 17, level: 2 }, { type: 'sarbacaneTower', x: 13, y: 7, level: 1 }, { type: 'sarbacaneTower', x: 7, y: 17, level: 4 }, { type: 'sarbacaneTower', x: 4, y: 7, level: 2 }, { type: 'airDefense', x: 7, y: 14, level: 1 }, { type: 'airDefense', x: 16, y: 17, level: 2 }, { type: 'bombTower', x: 13, y: 17, level: 2 }],
  },
  // Grille PastèqueArmée (HDV5) — CODE + niveau, . = vide
  // .   .   .   .   .   .   MO2 MO2 .   .   .   .   .   .   .
  // .   .   .   .   .   .   MO2 MO2 .   .   .   .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   .   .   MO1 MO1 .   CF4 CF4 .   EM2 EM2 .   CA1 CA1 .
  // .   .   .   MO1 MO1 .   CF4 CF4 .   EM2 EM2 .   CA1 CA1 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // GS3 GS3 .   CA2 CA2 .   HQ5 HQ5 HQ5 .   TB3 TB3 .   GS4 GS4
  // GS3 GS3 .   CA2 CA2 .   HQ5 HQ5 HQ5 .   TB3 TB3 .   GS4 GS4
  // .   .   .   .   .   .   HQ5 HQ5 HQ5 .   .   .   .   .   .
  // .   .   .   TB3 TB3 .   .   .   .   .   BA3 BA3 .   .   .
  // .   .   .   TB3 TB3 .   ES2 ES2 .   .   BA3 BA3 .   .   .
  // .   .   .   .   .   .   ES2 ES2 .   .   .   .   .   .   .
  // .   .   .   .   .   .   .   .   .   CF1 CF1 .   .   .   .
  // .   .   .   .   .   .   .   .   .   CF1 CF1 .   .   .   .
  {
    id: 'h5-3', hut: 5, name: 'PastèqueArmée', loot: { gold: 13258, chicken: 36641 },
    buildings: [{ type: 'hq', x: 23, y: 10, level: 5 }, { type: 'emeraldMine', x: 26, y: 7, level: 2 }, { type: 'emeraldStore', x: 23, y: 14, level: 2 }, { type: 'chickenFarm', x: 26, y: 16, level: 1 }, { type: 'chickenFarm', x: 23, y: 7, level: 4 }, { type: 'goldStore', x: 17, y: 10, level: 3 }, { type: 'goldStore', x: 30, y: 10, level: 4 }, { type: 'barracks', x: 27, y: 13, level: 3 }, { type: 'cannon', x: 29, y: 7, level: 1 }, { type: 'cannon', x: 20, y: 10, level: 2 }, { type: 'mortar', x: 20, y: 7, level: 1 }, { type: 'mortar', x: 23, y: 4, level: 2 }, { type: 'bombTower', x: 27, y: 10, level: 3 }, { type: 'bombTower', x: 20, y: 13, level: 3 }],
  },
  // Grille MamieSniper (HDV5) — CODE + niveau, . = vide
  // .   .   .   CF1 CF1 .   MO4 MO4 .   CF4 CF4 .   GM2 GM2 .
  // .   .   .   CF1 CF1 .   MO4 MO4 .   CF4 CF4 .   GM2 GM2 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // TB1 TB1 .   GS1 GS1 .   GM5 GM5 .   ST4 ST4 .   CA2 CA2 .
  // TB1 TB1 .   GS1 GS1 .   GM5 GM5 .   ST4 ST4 .   CA2 CA2 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // CA5 CA5 .   BR2 BR2 .   HQ5 HQ5 HQ5 .   CA4 CA4 .   TB2 TB2
  // CA5 CA5 .   BR2 BR2 .   HQ5 HQ5 HQ5 .   CA4 CA4 .   TB2 TB2
  // .   .   .   .   .   .   HQ5 HQ5 HQ5 .   .   .   .   .   .
  // MO4 MO4 .   BN1 BN1 .   .   .   .   .   LA3 LA3 .   CF4 CF4
  // MO4 MO4 .   BN1 BN1 .   ST2 ST2 .   .   LA3 LA3 .   CF4 CF4
  // .   .   .   .   .   .   ST2 ST2 .   .   .   .   .   .   .
  // .   .   .   AD5 AD5 .   .   .   .   AD5 AD5 .   CF5 CF5 .
  // .   .   .   AD5 AD5 .   CA2 CA2 .   AD5 AD5 .   CF5 CF5 .
  // .   .   .   .   .   .   CA2 CA2 .   .   .   .   .   .   .
  {
    id: 'h5-4', hut: 5, name: 'MamieSniper', loot: { gold: 20660, chicken: 48579 },
    buildings: [{ type: 'hq', x: 23, y: 19, level: 5 }, { type: 'goldMine', x: 23, y: 16, level: 5 }, { type: 'goldMine', x: 29, y: 13, level: 2 }, { type: 'chickenFarm', x: 30, y: 22, level: 4 }, { type: 'chickenFarm', x: 26, y: 13, level: 4 }, { type: 'chickenFarm', x: 20, y: 13, level: 1 }, { type: 'chickenFarm', x: 29, y: 25, level: 5 }, { type: 'goldStore', x: 20, y: 16, level: 1 }, { type: 'aerialBarracks', x: 20, y: 19, level: 2 }, { type: 'necroBarracks', x: 20, y: 22, level: 1 }, { type: 'lab', x: 27, y: 22, level: 3 }, { type: 'cannon', x: 23, y: 26, level: 2 }, { type: 'cannon', x: 17, y: 19, level: 5 }, { type: 'cannon', x: 29, y: 16, level: 2 }, { type: 'cannon', x: 27, y: 19, level: 4 }, { type: 'sarbacaneTower', x: 23, y: 23, level: 2 }, { type: 'sarbacaneTower', x: 26, y: 16, level: 4 }, { type: 'mortar', x: 23, y: 13, level: 4 }, { type: 'mortar', x: 17, y: 22, level: 4 }, { type: 'airDefense', x: 26, y: 25, level: 5 }, { type: 'airDefense', x: 20, y: 25, level: 5 }, { type: 'bombTower', x: 30, y: 19, level: 2 }, { type: 'bombTower', x: 17, y: 16, level: 1 }],
  },
  // Grille JeanMichelCrit (HDV5) — CODE + niveau, . = vide
  // .   .   .   ST4 ST4 .   GM1 GM1 .   CS1 CS1 .   CF1 CF1 .   .   .   .
  // .   .   .   ST4 ST4 .   GM1 GM1 .   CS1 CS1 .   CF1 CF1 .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   CP2 CP2 CP2
  // BR2 BR2 .   CS3 CS3 .   CS1 CS1 .   EM1 EM1 .   CA1 CA1 .   CP2 CP2 CP2
  // BR2 BR2 .   CS3 CS3 .   CS1 CS1 .   EM1 EM1 .   CA1 CA1 .   CP2 CP2 CP2
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // ST4 ST4 .   ST4 ST4 .   HQ5 HQ5 HQ5 .   MO5 MO5 .   WS1 WS1 .   .   .
  // ST4 ST4 .   ST4 ST4 .   HQ5 HQ5 HQ5 .   MO5 MO5 .   WS1 WS1 .   .   .
  // .   .   .   .   .   .   HQ5 HQ5 HQ5 .   .   .   .   .   .   .   .   .
  // WS1 WS1 .   GM2 GM2 .   .   .   .   .   ST5 ST5 .   CA5 CA5 .   .   .
  // WS1 WS1 .   GM2 GM2 .   MO4 MO4 .   .   ST5 ST5 .   CA5 CA5 .   .   .
  // .   .   .   .   .   .   MO4 MO4 .   .   .   .   .   .   .   .   .   .
  // AD3 AD3 .   CA2 CA2 .   .   .   .   LA2 LA2 .   CF1 CF1 .   .   .   .
  // AD3 AD3 .   CA2 CA2 .   CA3 CA3 .   LA2 LA2 .   CF1 CF1 .   .   .   .
  // .   .   .   .   .   .   CA3 CA3 .   .   .   .   .   .   .   .   .   .
  // .   .   .   .   .   .   .   .   .   ES2 ES2 .   .   .   .   .   .   .
  // .   .   .   .   .   .   .   .   .   ES2 ES2 .   .   .   .   .   .   .
  {
    id: 'h5-5', hut: 5, name: 'JeanMichelCrit', loot: { gold: 40607, chicken: 42988 },
    buildings: [{ type: 'hq', x: 17, y: 13, level: 5 }, { type: 'emeraldMine', x: 20, y: 10, level: 1 }, { type: 'emeraldStore', x: 20, y: 22, level: 2 }, { type: 'goldMine', x: 17, y: 7, level: 1 }, { type: 'goldMine', x: 14, y: 16, level: 2 }, { type: 'chickenFarm', x: 23, y: 7, level: 1 }, { type: 'chickenFarm', x: 23, y: 19, level: 1 }, { type: 'chickenStore', x: 20, y: 7, level: 1 }, { type: 'chickenStore', x: 17, y: 10, level: 1 }, { type: 'chickenStore', x: 14, y: 10, level: 3 }, { type: 'aerialBarracks', x: 11, y: 10, level: 2 }, { type: 'camp', x: 26, y: 9, level: 2 }, { type: 'lab', x: 20, y: 19, level: 2 }, { type: 'workshop', x: 11, y: 16, level: 1 }, { type: 'workshop', x: 24, y: 13, level: 1 }, { type: 'cannon', x: 24, y: 16, level: 5 }, { type: 'cannon', x: 23, y: 10, level: 1 }, { type: 'cannon', x: 17, y: 20, level: 3 }, { type: 'cannon', x: 14, y: 19, level: 2 }, { type: 'sarbacaneTower', x: 14, y: 7, level: 4 }, { type: 'sarbacaneTower', x: 21, y: 16, level: 5 }, { type: 'sarbacaneTower', x: 11, y: 13, level: 4 }, { type: 'sarbacaneTower', x: 14, y: 13, level: 4 }, { type: 'mortar', x: 21, y: 13, level: 5 }, { type: 'mortar', x: 17, y: 17, level: 4 }, { type: 'airDefense', x: 11, y: 19, level: 3 }],
  },
  // Grille RageQuitPro (HDV5) — CODE + niveau, . = vide
  // .   .   .   .   .   .   AD2 AD2 .   .   .   .   .   .   .
  // .   .   .   .   .   .   AD2 AD2 .   .   .   .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   .   .   CF1 CF1 .   GM2 GM2 .   CS3 CS3 .   GS2 GS2 .
  // .   .   .   CF1 CF1 .   GM2 GM2 .   CS3 CS3 .   GS2 GS2 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // WS1 WS1 .   CA5 CA5 .   HQ5 HQ5 HQ5 .   ST2 ST2 .   TB3 TB3
  // WS1 WS1 .   CA5 CA5 .   HQ5 HQ5 HQ5 .   ST2 ST2 .   TB3 TB3
  // .   .   .   .   .   .   HQ5 HQ5 HQ5 .   .   .   .   .   .
  // .   .   .   AD3 AD3 .   .   .   .   .   ES2 ES2 .   .   .
  // .   .   .   AD3 AD3 .   TB2 TB2 .   .   ES2 ES2 .   .   .
  // .   .   .   .   .   .   TB2 TB2 .   .   .   .   .   .   .
  // .   .   .   GS2 GS2 .   .   .   .   CA2 CA2 .   .   .   .
  // .   .   .   GS2 GS2 .   .   .   .   CA2 CA2 .   .   .   .
  {
    id: 'h5-6', hut: 5, name: 'RageQuitPro', loot: { gold: 11348, chicken: 28795 },
    buildings: [{ type: 'hq', x: 23, y: 23, level: 5 }, { type: 'emeraldStore', x: 27, y: 26, level: 2 }, { type: 'goldMine', x: 23, y: 20, level: 2 }, { type: 'chickenFarm', x: 20, y: 20, level: 1 }, { type: 'goldStore', x: 20, y: 29, level: 2 }, { type: 'goldStore', x: 29, y: 20, level: 2 }, { type: 'chickenStore', x: 26, y: 20, level: 3 }, { type: 'workshop', x: 17, y: 23, level: 1 }, { type: 'cannon', x: 20, y: 23, level: 5 }, { type: 'cannon', x: 26, y: 29, level: 2 }, { type: 'sarbacaneTower', x: 27, y: 23, level: 2 }, { type: 'airDefense', x: 20, y: 26, level: 3 }, { type: 'airDefense', x: 23, y: 17, level: 2 }, { type: 'bombTower', x: 30, y: 23, level: 3 }, { type: 'bombTower', x: 23, y: 27, level: 2 }],
  },
  // Grille PlatineEnRêve (HDV5) — CODE + niveau, . = vide
  // .   .   .   .   .   .   CP3 CP3 CP3 .   .   .   .   .   .
  // .   .   .   .   .   .   CP3 CP3 CP3 .   .   .   .   .   .
  // .   .   .   .   .   .   CP3 CP3 CP3 .   .   .   .   .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   .   .   GS4 GS4 .   GM4 GM4 .   ES2 ES2 .   ST3 ST3 .
  // .   .   .   GS4 GS4 .   GM4 GM4 .   ES2 ES2 .   ST3 ST3 .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // MO2 MO2 .   ST2 ST2 .   HQ5 HQ5 HQ5 .   CF3 CF3 .   CF5 CF5
  // MO2 MO2 .   ST2 ST2 .   HQ5 HQ5 HQ5 .   CF3 CF3 .   CF5 CF5
  // .   .   .   .   .   .   HQ5 HQ5 HQ5 .   .   .   .   .   .
  // .   .   .   BA2 BA2 .   .   .   .   .   BR2 BR2 .   .   .
  // .   .   .   BA2 BA2 .   CS3 CS3 .   .   BR2 BR2 .   .   .
  // .   .   .   .   .   .   CS3 CS3 .   .   .   .   .   .   .
  // .   .   .   BN1 BN1 .   .   .   .   CP3 CP3 CP3 .   .   .
  // .   .   .   BN1 BN1 .   GS1 GS1 .   CP3 CP3 CP3 .   .   .
  // .   .   .   .   .   .   GS1 GS1 .   CP3 CP3 CP3 .   .   .
  {
    id: 'h5-7', hut: 5, name: 'PlatineEnRêve', loot: { gold: 13943, chicken: 49992 },
    buildings: [{ type: 'hq', x: 19, y: 13, level: 5 }, { type: 'emeraldStore', x: 22, y: 10, level: 2 }, { type: 'goldMine', x: 19, y: 10, level: 4 }, { type: 'chickenFarm', x: 26, y: 13, level: 5 }, { type: 'chickenFarm', x: 23, y: 13, level: 3 }, { type: 'goldStore', x: 16, y: 10, level: 4 }, { type: 'goldStore', x: 19, y: 20, level: 1 }, { type: 'chickenStore', x: 19, y: 17, level: 3 }, { type: 'barracks', x: 16, y: 16, level: 2 }, { type: 'aerialBarracks', x: 23, y: 16, level: 2 }, { type: 'necroBarracks', x: 16, y: 19, level: 1 }, { type: 'camp', x: 19, y: 6, level: 3 }, { type: 'camp', x: 22, y: 19, level: 3 }, { type: 'sarbacaneTower', x: 25, y: 10, level: 3 }, { type: 'sarbacaneTower', x: 16, y: 13, level: 2 }, { type: 'mortar', x: 13, y: 13, level: 2 }],
  },
  // Grille DurAuMal (HDV5) — CODE + niveau, . = vide
  // .   .   .   .   .   .   .   GM2 GM2 .   AD5 AD5 .   .   .   .   .
  // .   .   .   .   .   .   .   GM2 GM2 .   AD5 AD5 .   .   .   .   .
  // .   .   .   CP5 CP5 CP5 .   .   .   .   .   .   .   .   .   .   .
  // .   .   .   CP5 CP5 CP5 .   ES1 ES1 .   ST5 ST5 .   LA1 LA1 .   .
  // .   .   .   CP5 CP5 CP5 .   ES1 ES1 .   ST5 ST5 .   LA1 LA1 .   .
  // .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .
  // .   BA2 BA2 .   GM4 GM4 .   HQ5 HQ5 HQ5 .   BR1 BR1 .   CP5 CP5 CP5
  // .   BA2 BA2 .   GM4 GM4 .   HQ5 HQ5 HQ5 .   BR1 BR1 .   CP5 CP5 CP5
  // .   .   .   .   .   .   .   HQ5 HQ5 HQ5 .   .   .   .   CP5 CP5 CP5
  // CA3 CA3 .   CP2 CP2 CP2 .   .   .   .   .   GM4 GM4 .   .   .   .
  // CA3 CA3 .   CP2 CP2 CP2 .   WS1 WS1 .   .   GM4 GM4 .   GM5 GM5 .
  // .   .   .   CP2 CP2 CP2 .   WS1 WS1 .   .   .   .   .   GM5 GM5 .
  // .   .   .   .   .   .   .   .   .   .   GS2 GS2 .   .   .   .   .
  // .   .   .   .   WS1 WS1 .   MO2 MO2 .   GS2 GS2 .   .   .   .   .
  // .   .   .   .   WS1 WS1 .   MO2 MO2 .   .   .   .   .   .   .   .
  {
    id: 'h5-8', hut: 5, name: 'DurAuMal', loot: { gold: 48684, chicken: 32282 },
    buildings: [{ type: 'hq', x: 10, y: 10, level: 5 }, { type: 'emeraldStore', x: 10, y: 7, level: 1 }, { type: 'goldMine', x: 14, y: 13, level: 4 }, { type: 'goldMine', x: 10, y: 4, level: 2 }, { type: 'goldMine', x: 17, y: 14, level: 5 }, { type: 'goldMine', x: 7, y: 10, level: 4 }, { type: 'goldStore', x: 13, y: 16, level: 2 }, { type: 'barracks', x: 4, y: 10, level: 2 }, { type: 'aerialBarracks', x: 14, y: 10, level: 1 }, { type: 'camp', x: 17, y: 10, level: 5 }, { type: 'camp', x: 6, y: 6, level: 5 }, { type: 'camp', x: 6, y: 13, level: 2 }, { type: 'lab', x: 16, y: 7, level: 1 }, { type: 'workshop', x: 10, y: 14, level: 1 }, { type: 'workshop', x: 7, y: 17, level: 1 }, { type: 'cannon', x: 3, y: 13, level: 3 }, { type: 'sarbacaneTower', x: 13, y: 7, level: 5 }, { type: 'mortar', x: 10, y: 17, level: 2 }, { type: 'airDefense', x: 13, y: 4, level: 5 }, { type: 'chickenStore', x: 17, y: 4, level: 2 }],
  },



].map(b => ({ ...b, buildings: centred(b.buildings) }));

export function fmtCost(c: Cost): string {
  return [c.gold && `${c.gold} or`, c.chicken && `${c.chicken} poulet${c.chicken > 1 ? 's' : ''}`, c.emerald && `${c.emerald} émeraude${c.emerald > 1 ? 's' : ''}`].filter(Boolean).join(' + ') || 'gratuit';
}

export const troopMaxLevel = (kind: string) => TROOPS[kind].maxLevel ?? TROOPS[kind].levels.length;
