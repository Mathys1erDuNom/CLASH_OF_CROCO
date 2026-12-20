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
      { cost: { gold: 8000, chicken: 8000 }, sec: 600, hp: 3200 },
      { cost: { gold: 13000, chicken: 13000 }, sec: 3600, hp: 4500 },
      { cost: { gold: 24000, chicken: 24000 }, sec: 7200, hp: 6000 },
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
      { cost: { chicken: 60 }, sec: 30, hp: 400, perMin: 3, cap: 200 },
      { cost: { chicken: 200 }, sec: 600, hp: 550, perMin: 6, cap: 400 },
      { cost: { chicken: 1000 }, sec: 3600, hp: 750, perMin: 12, cap: 800 },
      { cost: { chicken: 2500}, sec: 7200, hp: 950, perMin: 24, cap: 1600 },
      { cost: { chicken: 4000}, sec: 14400, hp: 1200, perMin: 48, cap: 3200 },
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
      { cost: { gold: 60 }, sec: 30, hp: 400, perMin: 3, cap: 200 },
      { cost: { gold: 200 }, sec: 600, hp: 550, perMin: 6, cap: 400 },
      { cost: { gold: 1000 }, sec: 3600, hp: 750, perMin: 12, cap: 800 },
      { cost: { gold: 2500, chicken: 300 }, sec: 7200, hp: 950, perMin: 24, cap: 1600 },
      { cost: { gold: 4000, chicken: 1000 }, sec: 14400, hp: 1200, perMin: 48 , cap: 3200 },
    ],
  },

  emeraldMine: {
    name: 'Mine d\'émeraude',
    size: 2,
    max: 2,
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
    maxByHut: [1, 2, 2, 3, 3],
    maxLevelByHut: [1, 2, 3, 4, 5],
    store: 'gold',
    loot: true,
    levels: [
      { cost: { gold: 150 }, sec: 30, hp: 900, store: 1000 },
      { cost: { gold: 600 }, sec: 90, hp: 1400, store: 2500 },
      { cost: { gold: 1800 }, sec: 180, hp: 2000, store: 5000 },
      { cost: { gold: 4000 }, sec: 360, hp: 2600, store: 10000 },
      { cost: { gold: 10000 }, sec: 720, hp: 3300, store: 20000 },
    ],
  },

  chickenStore: {
    name: 'Réserve de poulets',
    size: 2,
    max: 3,
    maxByHut: [1, 2, 3, 4, 4],
    maxLevelByHut: [1, 2, 3, 4, 5],
    store: 'chicken',
    loot: true,
    levels: [
      { cost: { chicken: 150 }, sec: 30, hp: 900, store: 1000 },
      { cost: { chicken: 600 }, sec: 90, hp: 1400, store: 2500 },
      { cost: { chicken: 1800 }, sec: 180, hp: 2000, store: 5000 },
      { cost: { chicken: 4000 }, sec: 360, hp: 2600, store: 10000 },
      { cost: { chicken: 10000 }, sec: 720, hp: 3300, store: 20000 },
    ],
  },

  emeraldStore: {
    name: 'Réserve d\'émeraudes',
    size: 2,
    max: 2,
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
      { cost: { gold: 150 }, sec: 30, hp: 800, dps: 70, range: 6 },
      { cost: { gold: 650 }, sec: 300, hp: 1100, dps: 90, range: 6 },
      { cost: { gold: 1500 }, sec: 3600, hp: 1400, dps: 130, range: 6 },
      { cost: { gold: 4000 }, sec: 7200, hp: 1700, dps: 180, range: 6 },
      { cost: { gold: 7000 }, sec: 14400, hp: 2000, dps: 240, range: 6 },
    ],
  },

  mortar: {
    name: 'Mortier',
    size: 2,
    max: 2,
    maxByHut: [0, 0, 1, 2, 2],
    maxLevelByHut: [0, 0, 2, 4, 5],
    hutRequired: 2,
    defense: true,
    splash: 1.5,
    reload: 1,
    levels: [
      { cost: { gold: 900}, sec: 600, hp: 800, dps: 90, range: 17 },
      { cost: { gold: 1900}, sec: 3600, hp: 1100, dps: 130, range: 17 },
      { cost: { gold: 3200}, sec: 7200, hp: 1400, dps: 170, range: 17 },
      { cost: { gold: 8500}, sec: 14400, hp: 1700, dps: 220, range: 17 },
      { cost: { gold: 13000}, sec: 28800, hp: 2000, dps: 270, range: 17 },
    ],
  },

  sarbacaneTower: {
    name: 'Tour à sarbacanes',
    size: 2,
    max: 4,
    maxByHut: [1, 2, 3, 4, 4],
    maxLevelByHut: [1, 2, 3, 4, 5],
    hutRequired: 2,
    defense: true,
    hitsAir: true,
    levels: [
      { cost: { gold: 200}, sec: 25, hp: 600, dps: 60, range: 11 },
      { cost: { gold: 500}, sec: 200, hp: 800, dps: 80, range: 11 },
      { cost: { gold: 1800}, sec: 500, hp: 1050, dps: 110, range: 11 },
      { cost: { gold: 5000}, sec: 2800, hp: 1300, dps: 150, range: 11 },
      { cost: { gold: 10000}, sec: 5800, hp: 1600, dps: 200, range: 11 },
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
      { cost: { gold: 1000, chicken: 100 }, sec: 300, hp: 650, dps: 130, range: 10 },
      { cost: { gold: 1500, chicken: 300 }, sec: 900, hp: 900, dps: 190, range: 10 },
      { cost: { gold: 2500, chicken: 700 }, sec: 3600, hp: 1150, dps: 270, range: 10 },
      { cost: { gold: 5000, chicken: 1200 }, sec: 7200, hp: 1400, dps: 340, range: 10 },
      { cost: { gold: 11000, chicken: 2000 }, sec: 14400, hp: 1700, dps: 420, range: 10 },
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
      { cost: { gold: 1200, chicken: 150 }, sec: 60, hp: 900, dps: 90, range: 6 },
      { cost: { gold: 3100, chicken: 400 }, sec: 150, hp: 1250, dps: 160, range: 6 },
      { cost: { gold: 2600, chicken: 900 }, sec: 300, hp: 1600, dps: 230, range: 6 },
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

  // TEST: real value barracksRequired: 2
  crocoLauncher: {
    name: 'Lanceur de croco explosif',
    levels: [
      { hp: 160, dps: 80, up: { cost: { chicken: 700 }, sec: 60 } },
      { hp: 208, dps: 93, cost: { chicken: 180 }, up: { cost: { chicken: 1100}, sec: 600 } },
      { hp: 272, dps: 108, cost: { chicken: 270 }, up: { cost: { chicken: 2700}, sec: 1800 } },
      { hp: 350, dps: 117, cost: { chicken: 360 }, up: { cost: { chicken: 8100}, sec: 3600 } },
      { hp: 450, dps: 130, cost: { chicken: 450 } },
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
    labRequired: { 3: 2, 4: 3, 5: 4 },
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
    trainSec: 6,
    unlock: { cost: { chicken: 3000 }, sec: 3600},
    labRequired: { 4: 2, 5: 3 },
    barracksRequired: 4,
    maxLevel: 3,
    prefers: 'defense',
  },

  // ---- Caserne aérienne : troupes volantes ----
  // TEST: real value barracksRequired: 3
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
      { hp: 120, dps: 370, cost: { chicken: 700 } },
    ],
    range: 3.5,
    hitEvery: 0.6,
    speed: 1.6,
    space: 6,
    cost: { chicken: 350 },
    trainSec: 20,
    unlock: { cost: { chicken: 8000 }, sec: 1700 },
    labRequired: {},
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
    labRequired: { 5: 2 },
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
    trainSec: 4,
    unlock: { cost: { emerald: 100 }, sec: 12 },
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
  {
    id: 'camp', hut: 1, name: 'Campement gobelin', loot: { gold: 300, chicken: 300 },
    buildings: [
      { type: 'hq', x: 9, y: 9 }, { type: 'goldMine', x: 5, y: 9 }, { type: 'chickenFarm', x: 13, y: 9 },
      { type: 'cannon', x: 9, y: 5 }, 
    ],
  },
  {
    id: 'fort', hut: 2, name: 'Fort des Verrues', loot: { gold: 700, chicken: 600 },
    buildings: [
      { type: 'hq', x: 9, y: 9, level: 2 }, { type: 'cannon', x: 6, y: 6, level: 2 }, { type: 'cannon', x: 13, y: 13 },
      { type: 'sarbacaneTower', x: 13, y: 6, level: 2 }, { type: 'goldMine', x: 6, y: 13 }, { type: 'goldMine', x: 9, y: 13 },
      { type: 'chickenFarm', x: 9, y: 6 }, { type: 'barracks', x: 13, y: 9 }, 
    ],
  },
  {
    id: 'citadel', hut: 3, name: 'Citadelle du Roi Gobelin', loot: { gold: 1500, chicken: 1400 },
    buildings: [
      { type: 'hq', x: 9, y: 9, level: 3 }, { type: 'cannon', x: 6, y: 9, level: 3 }, { type: 'cannon', x: 13, y: 9, level: 3 },
      { type: 'cannon', x: 9, y: 6, level: 2 }, { type: 'sarbacaneTower', x: 6, y: 6, level: 2 }, { type: 'sarbacaneTower', x: 13, y: 6, level: 2 },
      { type: 'sarbacaneTower', x: 6, y: 13, level: 3 }, { type: 'goldMine', x: 9, y: 13, level: 3 },
      { type: 'chickenFarm', x: 3, y: 9, level: 2 }, { type: 'chickenFarm', x: 16, y: 9, level: 2 }, { type: 'goldMine', x: 9, y: 3, level: 2 }, { type: 'airDefense', x: 16, y: 3, level: 2 },
    ],
  },
  {
    id: 'swamp', hut: 4, name: 'Marais Maudit', loot: { gold: 2500, chicken: 2200 },
    buildings: [{ type: 'hq', x: 9, y: 9, level: 4 }, { type: 'cannon', x: 5, y: 5, level: 3 }, { type: 'cannon', x: 14, y: 5, level: 3 }, { type: 'cannon', x: 5, y: 14, level: 3 }, { type: 'cannon', x: 14, y: 14, level: 3 }, { type: 'sarbacaneTower', x: 9, y: 5, level: 3 }, { type: 'sarbacaneTower', x: 9, y: 14, level: 2 }, { type: 'sarbacaneTower', x: 5, y: 9, level: 2 }, { type: 'sarbacaneTower', x: 14, y: 9, level: 3 }, { type: 'airDefense', x: 7, y: 7, level: 2 }, { type: 'airDefense', x: 12, y: 12, level: 2 }, { type: 'barracks', x: 12, y: 6, level: 3 }, { type: 'lab', x: 6, y: 12, level: 2 }, { type: 'goldMine', x: 2, y: 2, level: 3 }, { type: 'goldMine', x: 17, y: 17, level: 3 }, { type: 'chickenFarm', x: 17, y: 2, level: 3 }, { type: 'chickenFarm', x: 2, y: 17, level: 3 }],
  },
  {
    id: 'throne', hut: 5, name: 'Trône du Roi Gobelin Suprême', loot: { gold: 6000, chicken: 5000 },
    buildings: [{ type: 'hq', x: 9, y: 9, level: 5 }, { type: 'cannon', x: 7, y: 7, level: 3 }, { type: 'cannon', x: 12, y: 7, level: 3 }, { type: 'cannon', x: 7, y: 12, level: 3 }, { type: 'cannon', x: 12, y: 12, level: 3 }, { type: 'sarbacaneTower', x: 4, y: 4, level: 3 }, { type: 'sarbacaneTower', x: 14, y: 4, level: 3 }, { type: 'sarbacaneTower', x: 4, y: 14, level: 3 }, { type: 'sarbacaneTower', x: 14, y: 14, level: 3 }, { type: 'airDefense', x: 7, y: 9, level: 3 }, { type: 'airDefense', x: 12, y: 9, level: 3 }, { type: 'goldMine', x: 1, y: 1, level: 3 }, { type: 'goldMine', x: 17, y: 1, level: 3 }, { type: 'chickenFarm', x: 1, y: 17, level: 3 }, { type: 'chickenFarm', x: 17, y: 17, level: 3 }, { type: 'lab', x: 9, y: 17, level: 2 }, { type: 'barracks', x: 9, y: 1, level: 3 }],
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
  
  {
    id: 'h1-0', hut: 1, name: 'Ruisseau des Roseaux', loot: { gold: 700, chicken: 900 },
    // grille (ligne = y, colonne = x)
    //      x2   x6   x10  x13  x19  x20  x23  x33
    // y3    .    .    .    .    .    .    .    CF
    // y4    .    .    .    .    .    .    CP   .
    // y8    .    .    GM   .    .    .    .    .
    // y11   BA   .    .    .    .    .    .    .
    // y15   .    .    .    .    .    CS   .    .
    // y26   .    .    .    LA   HQ   .    .    .
    // y32   .    GS   .    .    .    .    .    .
    buildings: [
                { type: 'chickenFarm', x: 33, y: 3 },
                { type: 'camp', x: 23, y: 4 },
                { type: 'goldMine', x: 10, y: 8 },
                { type: 'barracks', x: 2, y: 11 },
                { type: 'chickenStore', x: 20, y: 15 },
                { type: 'lab', x: 13, y: 26 }, { type: 'hq', x: 19, y: 26 },
                { type: 'goldStore', x: 6, y: 32 },
              ],
  },
  {
    id: 'h1-1', hut: 1, name: 'Marais Tranquille', loot: { gold: 500, chicken: 850 },
    // grille (ligne = y, colonne = x)
    //      x4   x9   x13  x20  x25  x29  x30
    // y2    .    .    .    .    GM   .    .
    // y8    .    .    .    .    .    BA   .
    // y11   .    .    .    .    .    .    HQ
    // y13   .    CA   .    .    .    .    .
    // y22   GS   .    .    CP   .    .    .
    // y23   .    .    CF   .    .    .    .
    buildings: [
                { type: 'goldMine', x: 25, y: 2 },
                { type: 'barracks', x: 29, y: 8 },
                { type: 'hq', x: 30, y: 11 },
                { type: 'cannon', x: 9, y: 13 },
                { type: 'goldStore', x: 4, y: 22 }, { type: 'camp', x: 20, y: 22 },
                { type: 'chickenFarm', x: 13, y: 23 },
              ],
  },
  {
    id: 'h1-2', hut: 1, name: 'Nid de Joncs', loot: { gold: 700, chicken: 1050 },
    // grille (ligne = y, colonne = x)
    //      x0   x10  x11  x20  x21  x23  x30  x33
    // y1    GS   .    .    .    .    .    .    .
    // y10   .    .    .    .    .    .    BA   .
    // y11   .    .    .    .    CP   .    .    .
    // y18   .    .    .    HQ   .    .    .    .
    // y19   .    .    .    .    .    .    .    LA
    // y23   .    .    CS   .    .    .    .    .
    // y25   .    .    .    .    .    CA   .    .
    // y30   .    GM   .    .    .    .    .    .
    buildings: [
                { type: 'goldStore', x: 0, y: 1 },
                { type: 'barracks', x: 30, y: 10 },
                { type: 'camp', x: 21, y: 11 },
                { type: 'hq', x: 20, y: 18 },
                { type: 'lab', x: 33, y: 19 },
                { type: 'chickenStore', x: 11, y: 23 },
                { type: 'cannon', x: 23, y: 25 },
                { type: 'goldMine', x: 10, y: 30 },
              ],
  },
  {
    id: 'h1-3', hut: 1, name: 'Bassin Vert', loot: { gold: 400, chicken: 500 },
    // grille (ligne = y, colonne = x)
    //      x4   x6   x7   x10  x18  x26  x30
    // y4    .    .    .    CF   .    .    .
    // y5    .    LA   .    .    .    .    .
    // y9    .    .    WS   .    .    .    .
    // y18   CP   .    .    .    .    .    BA
    // y23   .    .    .    CA   .    .    .
    // y24   .    .    .    .    CS   .    .
    // y28   .    .    .    .    GS   .    .
    // y30   .    .    .    .    .    HQ   .
    buildings: [
                { type: 'chickenFarm', x: 10, y: 4 },
                { type: 'lab', x: 6, y: 5 },
                { type: 'workshop', x: 7, y: 9 },
                { type: 'camp', x: 4, y: 18 }, { type: 'barracks', x: 30, y: 18 },
                { type: 'cannon', x: 10, y: 23 },
                { type: 'chickenStore', x: 18, y: 24 },
                { type: 'goldStore', x: 18, y: 28 },
                { type: 'hq', x: 26, y: 30 },
              ],
  },
  {
    id: 'h1-4', hut: 1, name: 'Île aux Crocs', loot: { gold: 300, chicken: 250 },
    // grille (ligne = y, colonne = x)
    //      x1   x2   x5   x12  x14  x19  x23  x27
    // y0    .    .    .    .    CF   .    .    .
    // y1    .    GM   .    .    .    .    .    .
    // y7    .    .    .    .    .    .    CA   .
    // y12   .    .    BA   .    .    .    .    .
    // y22   CP   .    .    .    .    .    .    .
    // y24   .    .    .    CS   .    .    .    .
    // y30   .    .    .    .    .    .    .    HQ
    // y31   .    .    .    .    .    WS   .    .
    buildings: [
                { type: 'chickenFarm', x: 14, y: 0 },
                { type: 'goldMine', x: 2, y: 1 },
                { type: 'cannon', x: 23, y: 7 },
                { type: 'barracks', x: 5, y: 12 },
                { type: 'camp', x: 1, y: 22 },
                { type: 'chickenStore', x: 12, y: 24 },
                { type: 'hq', x: 27, y: 30 },
                { type: 'workshop', x: 19, y: 31 },
              ],
  },
  {
    id: 'h1-5', hut: 1, name: 'Berge Boueuse', loot: { gold: 250, chicken: 500 },
    // grille (ligne = y, colonne = x)
    //      x0   x1   x6   x18  x29  x31
    // y14   .    .    .    .    WS   .
    // y16   .    LA   .    .    .    .
    // y18   .    .    .    CP   .    .
    // y21   .    CF   .    .    .    .
    // y23   .    .    HQ   .    .    .
    // y24   GM   .    .    .    .    .
    // y27   .    .    .    .    .    BA
    // y30   CA   .    .    .    .    .
    buildings: [
                { type: 'workshop', x: 29, y: 14 },
                { type: 'lab', x: 1, y: 16 },
                { type: 'camp', x: 18, y: 18 },
                { type: 'chickenFarm', x: 1, y: 21 },
                { type: 'hq', x: 6, y: 23 },
                { type: 'goldMine', x: 0, y: 24 },
                { type: 'barracks', x: 31, y: 27 },
                { type: 'cannon', x: 0, y: 30 },
              ],
  },
  {
    id: 'h1-6', hut: 1, name: 'Cabane des Lianes', loot: { gold: 1100, chicken: 650 },
    // grille (ligne = y, colonne = x)
    //      x6   x14  x25  x26  x28  x29
    // y5    GS   .    .    .    .    .
    // y7    .    .    .    .    .    GM
    // y13   .    .    .    BA   .    .
    // y14   .    CS   .    .    .    .
    // y24   .    .    .    .    HQ   .
    // y25   .    .    LA   .    .    .
    // y26   CP   .    .    .    .    .
    buildings: [
                { type: 'goldStore', x: 6, y: 5 },
                { type: 'goldMine', x: 29, y: 7 },
                { type: 'barracks', x: 26, y: 13 },
                { type: 'chickenStore', x: 14, y: 14 },
                { type: 'hq', x: 28, y: 24 },
                { type: 'lab', x: 25, y: 25 },
                { type: 'camp', x: 6, y: 26 },
              ],
  },
  {
    id: 'h1-7', hut: 1, name: 'Roselière Dorée', loot: { gold: 1000, chicken: 450 },
    // grille (ligne = y, colonne = x)
    //      x1   x3   x5   x11  x19  x28  x29
    // y4    .    .    .    .    .    HQ   .
    // y5    .    BA   .    .    .    .    .
    // y10   .    .    .    GM   .    .    .
    // y13   .    .    .    .    LA   .    .
    // y15   .    .    .    .    .    .    CF
    // y16   .    .    CP   .    .    .    .
    // y23   .    .    .    CS   .    .    .
    // y28   GS   .    .    .    .    .    .
    buildings: [
                { type: 'hq', x: 28, y: 4 },
                { type: 'barracks', x: 3, y: 5 },
                { type: 'goldMine', x: 11, y: 10 },
                { type: 'lab', x: 19, y: 13 },
                { type: 'chickenFarm', x: 29, y: 15 },
                { type: 'camp', x: 5, y: 16 },
                { type: 'chickenStore', x: 11, y: 23 },
                { type: 'goldStore', x: 1, y: 28 },
              ],
  },
  {
    id: 'h1-8', hut: 1, name: 'Le Grand Croq', loot: { gold: 1200, chicken: 1200 },
    // grille (ligne = y, colonne = x)
    //      x18  x19  x22  x27  x31
    // y5    GS   .    CA   CS   .
    // y9    .    CF   HQ   GM   LA
    // y13   CP   .    ST   BA   WS
    buildings: [
                { type: 'goldStore', x: 18, y: 5 }, { type: 'cannon', x: 22, y: 5 }, { type: 'chickenStore', x: 27, y: 5 },
                { type: 'chickenFarm', x: 19, y: 9 }, { type: 'hq', x: 22, y: 9 }, { type: 'goldMine', x: 27, y: 9 }, { type: 'lab', x: 31, y: 9 },
                { type: 'camp', x: 18, y: 13 }, { type: 'sarbacaneTower', x: 22, y: 13 }, { type: 'barracks', x: 27, y: 13 }, { type: 'workshop', x: 31, y: 13 },
              ],
  },
  
  /////////////////////////////////////
  /////////////////////////////////////
  /////////////////////////////////////
  ///            HDV2
  /////////////////////////////////////
  /////////////////////////////////////
  /////////////////////////////////////

  {
    id: 'h2-0', hut: 2, name: 'Fort du Croco Calme', loot: { gold: 5800, chicken: 5800 },
    // grille (ligne = y, colonne = x)
    //      x9   x13  x17
    // y5    CF2  BA2  CF2
    // y9    CS2  CA2  CS2
    // y13   ST2  HQ   ST2
    // y17   GS2  CA2  GS2
    // y21   GM2  CP2  GM2
    // y24   WS2  LA2  .
    buildings: [
                { type: 'chickenFarm', x: 9, y: 5, level: 2 }, { type: 'barracks', x: 13, y: 5, level: 2 }, { type: 'chickenFarm', x: 17, y: 5, level: 2 },
                { type: 'chickenStore', x: 9, y: 9, level: 2 }, { type: 'cannon', x: 13, y: 9, level: 2 }, { type: 'chickenStore', x: 17, y: 9, level: 2 },
                { type: 'sarbacaneTower', x: 9, y: 13, level: 2 }, { type: 'hq', x: 13, y: 13 }, { type: 'sarbacaneTower', x: 17, y: 13, level: 2 },
                { type: 'goldStore', x: 9, y: 17, level: 2 }, { type: 'cannon', x: 13, y: 17, level: 2 }, { type: 'goldStore', x: 17, y: 17, level: 2 },
                { type: 'goldMine', x: 9, y: 21, level: 2 }, { type: 'camp', x: 13, y: 21, level: 2 }, { type: 'goldMine', x: 17, y: 21, level: 2 },
                { type: 'workshop', x: 9, y: 24, level: 2 }, { type: 'lab', x: 13, y: 24, level: 2 },
              ],
  },
  {
    id: 'h2-1', hut: 2, name: 'Mamba Le petit', loot: { gold: 4300, chicken: 5100 },
    // grille (ligne = y, colonne = x)
    //      x9   x13  x17
    // y5    GM2  BA2  CA2
    // y9    CS2  ST2  CS2
    // y13   ST2  HQ   CA2
    // y17   GS2  CF2  GS2
    // y21   WS2  LA2  GM2
    // y24   CF2  CP2  .
    buildings: [
                { type: 'goldMine', x: 9, y: 5, level: 2 }, { type: 'barracks', x: 13, y: 5, level: 2 }, { type: 'cannon', x: 17, y: 5, level: 2 },
                { type: 'chickenStore', x: 9, y: 9, level: 2 }, { type: 'sarbacaneTower', x: 13, y: 9, level: 2 }, { type: 'chickenStore', x: 17, y: 9, level: 2 },
                { type: 'sarbacaneTower', x: 9, y: 13, level: 2 }, { type: 'hq', x: 13, y: 13 }, { type: 'cannon', x: 17, y: 13, level: 2 },
                { type: 'goldStore', x: 9, y: 17, level: 2 }, { type: 'chickenFarm', x: 13, y: 17, level: 2 }, { type: 'goldStore', x: 17, y: 17, level: 2 },
                { type: 'workshop', x: 9, y: 21, level: 2 }, { type: 'lab', x: 13, y: 21, level: 2 }, { type: 'goldMine', x: 17, y: 21, level: 2 },
                { type: 'chickenFarm', x: 9, y: 24, level: 2 }, { type: 'camp', x: 13, y: 24, level: 2 },
              ],
  },
  {
    id: 'h2-2', hut: 2, name: 'Prodige de la religion', loot: { gold: 2900, chicken: 2900 },
    // grille (ligne = y, colonne = x)
    //      x9   x13  x17
    // y9    CF2  ST2  CS2
    // y13   CA2  HQ   CA2
    // y17   GS2  ST2  GM2
    buildings: [
                { type: 'chickenFarm', x: 9, y: 9, level: 2 }, { type: 'sarbacaneTower', x: 13, y: 9, level: 2 }, { type: 'chickenStore', x: 17, y: 9, level: 2 },
                { type: 'cannon', x: 9, y: 13, level: 2 }, { type: 'hq', x: 13, y: 13 }, { type: 'cannon', x: 17, y: 13, level: 2 },
                { type: 'goldStore', x: 9, y: 17, level: 2 }, { type: 'sarbacaneTower', x: 13, y: 17, level: 2 }, { type: 'goldMine', x: 17, y: 17, level: 2 },
              ],
  },
  {
    id: 'h2-3', hut: 2, name: 'SacréBoulard', loot: { gold: 4500, chicken: 2850 },
    // grille (ligne = y, colonne = x)
    //      x2   x6   x7   x12  x13  x15  x21  x22  x24  x28
    // y1    CF2  .    HQ2  .    .    .    .    .    .    .
    // y5    .    GM1  .    .    .    .    .    .    ST1  .
    // y14   .    .    .    .    CF1  GM2  .    .    .    .
    // y17   .    .    .    .    .    .    CP2  .    .    GS1
    // y21   .    .    .    .    CP1  .    .    .    .    .
    // y22   .    .    .    .    .    .    .    CA1  .    .
    // y26   .    .    .    GS1  .    .    .    .    .    .
    // y29   ST2  .    .    .    .    .    .    .    .    .
    buildings: [
                { type: 'chickenFarm', x: 2, y: 1, level: 2 }, { type: 'hq', x: 7, y: 1, level: 2 },
                { type: 'goldMine', x: 6, y: 5, level: 1 }, { type: 'sarbacaneTower', x: 24, y: 5, level: 1 },
                { type: 'chickenFarm', x: 13, y: 14, level: 1 }, { type: 'goldMine', x: 15, y: 14, level: 2 },
                { type: 'camp', x: 21, y: 17, level: 2 }, { type: 'goldStore', x: 28, y: 17, level: 1 },
                { type: 'camp', x: 13, y: 21, level: 1 },
                { type: 'cannon', x: 22, y: 22, level: 1 },
                { type: 'goldStore', x: 12, y: 26, level: 1 },
                { type: 'sarbacaneTower', x: 2, y: 29, level: 2 },
              ],
  },
  {
    id: 'h2-4', hut: 2, name: 'PapyEnClaquettes', loot: { gold: 2650, chicken: 1850 },
    // grille (ligne = y, colonne = x)
    //      x2   x5   x10  x13  x14  x17  x23  x29
    // y2    .    .    .    .    LA1  .    .    .
    // y4    .    .    .    .    .    WS1  .    .
    // y9    .    .    .    .    .    .    .    ST2
    // y12   .    .    .    .    .    .    HQ2  .
    // y14   GM1  GM2  .    .    .    CP1  .    .
    // y15   .    .    CP1  .    .    .    .    .
    // y17   .    .    .    BA2  .    .    .    .
    // y23   .    .    .    .    .    .    .    GS2
    // y31   .    .    .    ST2  .    .    .    .
    buildings: [
                { type: 'lab', x: 14, y: 2, level: 1 },
                { type: 'workshop', x: 17, y: 4, level: 1 },
                { type: 'sarbacaneTower', x: 29, y: 9, level: 2 },
                { type: 'hq', x: 23, y: 12, level: 2 },
                { type: 'goldMine', x: 2, y: 14, level: 1 }, { type: 'goldMine', x: 5, y: 14, level: 2 }, { type: 'camp', x: 17, y: 14, level: 1 },
                { type: 'camp', x: 10, y: 15, level: 1 },
                { type: 'barracks', x: 13, y: 17, level: 2 },
                { type: 'goldStore', x: 29, y: 23, level: 2 },
                { type: 'sarbacaneTower', x: 13, y: 31, level: 2 },
              ],
  },
  {
    id: 'h2-5', hut: 2, name: 'WiFiDuVoisin', loot: { gold: 2950, chicken: 2500 },
    // grille (ligne = y, colonne = x)
    //      x0   x3   x7   x8   x15  x20  x23  x24  x25  x27  x32
    // y4    .    .    .    .    .    .    .    .    .    CS1  .
    // y7    .    CF1  .    .    .    .    .    .    .    .    .
    // y10   .    .    .    .    .    .    CA1  .    .    CP2  .
    // y12   .    .    .    .    .    .    .    .    .    .    CA2
    // y16   CP2  .    .    .    HQ2  .    .    .    .    .    .
    // y17   .    .    BA1  .    .    .    .    .    .    .    .
    // y23   .    .    ST1  .    .    .    .    .    GM2  .    .
    // y29   .    .    .    .    .    .    .    CS2  .    .    .
    // y31   .    .    .    .    .    ST1  .    .    .    .    .
    // y32   .    .    .    GM1  .    .    .    .    .    .    .
    buildings: [
                { type: 'chickenStore', x: 27, y: 4, level: 1 },
                { type: 'chickenFarm', x: 3, y: 7, level: 1 },
                { type: 'cannon', x: 23, y: 10, level: 1 }, { type: 'camp', x: 27, y: 10, level: 2 },
                { type: 'cannon', x: 32, y: 12, level: 2 },
                { type: 'camp', x: 0, y: 16, level: 2 }, { type: 'hq', x: 15, y: 16, level: 2 },
                { type: 'barracks', x: 7, y: 17, level: 1 },
                { type: 'sarbacaneTower', x: 7, y: 23, level: 1 }, { type: 'goldMine', x: 25, y: 23, level: 2 },
                { type: 'chickenStore', x: 24, y: 29, level: 2 },
                { type: 'sarbacaneTower', x: 20, y: 31, level: 1 },
                { type: 'goldMine', x: 8, y: 32, level: 1 },
              ],
  },
  {
    id: 'h2-6', hut: 2, name: 'GravierPremium', loot: { gold: 5000, chicken: 1350 },
    // grille (ligne = y, colonne = x)
    //      x3   x5   x8   x10  x13  x14  x25  x33
    // y8    .    .    GM1  .    .    .    .    .
    // y12   .    .    .    .    CF2  .    .    .
    // y14   .    .    .    .    .    WS1  .    .
    // y15   HQ2  .    .    .    .    .    .    .
    // y16   .    .    .    CF2  .    .    .    .
    // y23   .    .    .    .    .    .    GS2  .
    // y28   .    .    .    .    .    .    .    GS2
    // y31   .    GM1  .    .    .    .    .    .
    buildings: [
                { type: 'goldMine', x: 8, y: 8, level: 1 },
                { type: 'chickenFarm', x: 13, y: 12, level: 2 },
                { type: 'workshop', x: 14, y: 14, level: 1 },
                { type: 'hq', x: 3, y: 15, level: 2 },
                { type: 'chickenFarm', x: 10, y: 16, level: 2 },
                { type: 'goldStore', x: 25, y: 23, level: 2 },
                { type: 'goldStore', x: 33, y: 28, level: 2 },
                { type: 'goldMine', x: 5, y: 31, level: 1 },
              ],
  },
  {
    id: 'h2-7', hut: 2, name: 'HeadshotAccidentel', loot: { gold: 2200, chicken: 4400 },
    // grille (ligne = y, colonne = x)
    //      x6   x12  x13  x14  x15  x22  x29  x32
    // y3    .    .    .    .    .    .    CP2  .
    // y4    .    .    .    HQ2  .    .    .    .
    // y6    .    CS2  .    .    .    .    .    .
    // y8    .    .    GS2  .    .    .    .    .
    // y15   CA2  .    .    .    .    .    .    CF1
    // y27   .    .    .    .    .    CP2  .    .
    // y30   .    .    .    .    CS2  .    .    .
    buildings: [
                { type: 'camp', x: 29, y: 3, level: 2 },
                { type: 'hq', x: 14, y: 4, level: 2 },
                { type: 'chickenStore', x: 12, y: 6, level: 2 },
                { type: 'goldStore', x: 13, y: 8, level: 2 },
                { type: 'cannon', x: 6, y: 15, level: 2 }, { type: 'chickenFarm', x: 32, y: 15, level: 1 },
                { type: 'camp', x: 22, y: 27, level: 2 },
                { type: 'chickenStore', x: 15, y: 30, level: 2 },
              ],
  },
  {
    id: 'h2-8', hut: 2, name: 'CrocoDil', loot: { gold: 3450, chicken: 2650 },
    // grille (ligne = y, colonne = x)
    //      x3   x10  x17  x28  x30
    // y0    CS1  .    .    .    .
    // y8    .    .    .    HQ2  .
    // y13   .    .    .    .    WS1
    // y24   .    CA1  .    .    .
    // y29   .    .    GM1  .    .
    buildings: [
                { type: 'chickenStore', x: 3, y: 0, level: 1 },
                { type: 'hq', x: 28, y: 8, level: 2 },
                { type: 'workshop', x: 30, y: 13, level: 1 },
                { type: 'cannon', x: 10, y: 24, level: 1 },
                { type: 'goldMine', x: 17, y: 29, level: 1 },
              ],
  },


   /////////////////////////////////////
    /////////////////////////////////////
    /////////////////////////////////////
    ///            HDV3
    /////////////////////////////////////
    /////////////////////////////////////
    /////////////////////////////////////



  {
    id: 'h3-0', hut: 3, name: 'Cité du Croco Vaillant', loot: { gold: 1500, chicken: 1400 },
    // grille (ligne = y, colonne = x)
    //      x3   x6   x9   x13  x16
    // y3    .    .    GM2  .    AD2
    // y6    .    ST2  CA2  ST2  .
    // y9    CF2  CA3  HQ3  CA3  CF2
    // y13   .    ST3  GM3  .    .
    buildings: [
                { type: 'goldMine', x: 9, y: 3, level: 2 }, { type: 'airDefense', x: 16, y: 3, level: 2 },
                { type: 'sarbacaneTower', x: 6, y: 6, level: 2 }, { type: 'cannon', x: 9, y: 6, level: 2 }, { type: 'sarbacaneTower', x: 13, y: 6, level: 2 },
                { type: 'chickenFarm', x: 3, y: 9, level: 2 }, { type: 'cannon', x: 6, y: 9, level: 3 }, { type: 'hq', x: 9, y: 9, level: 3 }, { type: 'cannon', x: 13, y: 9, level: 3 }, { type: 'chickenFarm', x: 16, y: 9, level: 2 },
                { type: 'sarbacaneTower', x: 6, y: 13, level: 3 }, { type: 'goldMine', x: 9, y: 13, level: 3 },
              ],
  },
  {
    id: 'h3-1', hut: 3, name: 'Hameau des Joncs', loot: { gold: 1500, chicken: 1400 },
    // grille (ligne = y, colonne = x)
    //      x16  x19  x22  x23  x26  x29
    // y3    AD2  .    .    GM2  .    .
    // y6    .    ST2  .    CA2  ST2  .
    // y9    CF2  CA3  HQ3  .    CA3  CF2
    // y13   .    .    .    GM3  ST3  .
    buildings: [
                { type: 'airDefense', x: 16, y: 3, level: 2 }, { type: 'goldMine', x: 23, y: 3, level: 2 },
                { type: 'sarbacaneTower', x: 19, y: 6, level: 2 }, { type: 'cannon', x: 23, y: 6, level: 2 }, { type: 'sarbacaneTower', x: 26, y: 6, level: 2 },
                { type: 'chickenFarm', x: 16, y: 9, level: 2 }, { type: 'cannon', x: 19, y: 9, level: 3 }, { type: 'hq', x: 22, y: 9, level: 3 }, { type: 'cannon', x: 26, y: 9, level: 3 }, { type: 'chickenFarm', x: 29, y: 9, level: 2 },
                { type: 'goldMine', x: 23, y: 13, level: 3 }, { type: 'sarbacaneTower', x: 26, y: 13, level: 3 },
              ],
  },
  {
    id: 'h3-2', hut: 3, name: 'KevinLeDestructeur', loot: { gold: 12139, chicken: 10200 },
    // grille (ligne = y, colonne = x)
    //      x0   x1   x3   x4   x5   x6   x8   x9   x10  x11  x16  x17  x19  x23  x26
    // y2   WS1  .    .    .    .    .    .    .    .    .    .    .    .    .    .
    // y3   .    .    .    .    .    .    GM1  .    .    .    .    .    .    .    .
    // y4   .    .    HQ3  .    .    .    .    .    WS1  .    .    .    .    .    .
    // y9   .    .    .    .    .    CF3  .    .    .    .    .    .    .    .    CP1
    // y11  .    .    .    .    .    .    .    .    .    TB1  .    GS3  .    .    .
    // y14  .    .    .    GM3  .    .    .    .    .    .    .    .    .    .    .
    // y17  .    .    .    .    .    .    .    .    .    .    .    .    .    MO2  .
    // y18  .    .    .    .    .    .    .    CA2  .    .    .    .    .    .    .
    // y24  .    .    .    .    .    .    .    .    .    .    .    .    AD1  .    .
    // y25  .    GS2  .    .    .    .    .    .    .    .    .    .    .    .    .
    // y31  .    .    .    .    ST1  .    .    .    .    .    .    .    .    .    .
    // y32  .    .    .    .    .    .    .    .    .    .    GM1  .    .    .    .
    buildings: [{ type: 'hq', x: 3, y: 4, level: 3 }, { type: 'goldMine', x: 4, y: 14, level: 3 }, { type: 'goldMine', x: 8, y: 3, level: 1 }, { type: 'goldMine', x: 16, y: 32, level: 1 }, { type: 'chickenFarm', x: 6, y: 9, level: 3 }, { type: 'goldStore', x: 1, y: 25, level: 2 }, { type: 'goldStore', x: 17, y: 11, level: 3 }, { type: 'camp', x: 26, y: 9, level: 1 }, { type: 'workshop', x: 0, y: 2, level: 1 }, { type: 'workshop', x: 10, y: 4, level: 1 }, { type: 'cannon', x: 9, y: 18, level: 2 }, { type: 'sarbacaneTower', x: 5, y: 31, level: 1 }, { type: 'mortar', x: 23, y: 17, level: 2 }, { type: 'airDefense', x: 19, y: 24, level: 1 }, { type: 'bombTower', x: 11, y: 11, level: 1 }],
  },
  {
    id: 'h3-3', hut: 3, name: 'TrouDeBalle', loot: { gold: 9518, chicken: 12085 },
    // grille (ligne = y, colonne = x)
    //      x0   x4   x6   x7   x14  x15  x23  x27  x28
    // y3   .    .    HQ3  .    BA1  .    .    .    .
    // y4   .    CF2  .    .    .    .    .    .    .
    // y8   .    .    .    .    .    .    .    CF3  .
    // y13  .    .    .    .    .    .    .    .    CF3
    // y16  .    .    .    WS1  .    .    .    .    .
    // y17  .    .    .    .    .    .    CP3  .    .
    // y19  .    .    .    .    .    CP2  .    .    .
    // y24  .    .    .    .    .    .    .    ST1  .
    // y33  WS1  .    .    .    .    .    .    .    .
    buildings: [{ type: 'hq', x: 6, y: 3, level: 3 }, { type: 'chickenFarm', x: 4, y: 4, level: 2 }, { type: 'chickenFarm', x: 28, y: 13, level: 3 }, { type: 'chickenFarm', x: 27, y: 8, level: 3 }, { type: 'barracks', x: 14, y: 3, level: 1 }, { type: 'camp', x: 15, y: 19, level: 2 }, { type: 'camp', x: 23, y: 17, level: 3 }, { type: 'workshop', x: 0, y: 33, level: 1 }, { type: 'workshop', x: 7, y: 16, level: 1 }, { type: 'sarbacaneTower', x: 27, y: 24, level: 1 }],
  },
  {
    id: 'h3-4', hut: 3, name: 'PousseAuCrime', loot: { gold: 2320, chicken: 10314 },
    // grille (ligne = y, colonne = x)
    //      x0   x3   x8   x17  x25  x27  x32
    // y5   .    .    LA1  .    .    .    .
    // y8   .    HQ3  .    .    .    .    .
    // y13  .    .    .    GM3  .    .    .
    // y15  GS3  .    .    .    .    .    .
    // y17  .    .    .    .    TB1  .    .
    // y27  .    .    .    BA2  .    .    .
    // y32  .    .    .    .    .    CF2  CS2
    buildings: [{ type: 'hq', x: 3, y: 8, level: 3 }, { type: 'goldMine', x: 17, y: 13, level: 3 }, { type: 'chickenFarm', x: 27, y: 32, level: 2 }, { type: 'goldStore', x: 0, y: 15, level: 3 }, { type: 'chickenStore', x: 32, y: 32, level: 2 }, { type: 'barracks', x: 17, y: 27, level: 2 }, { type: 'lab', x: 8, y: 5, level: 1 }, { type: 'bombTower', x: 25, y: 17, level: 1 }],
  },
  {
    id: 'h3-5', hut: 3, name: 'CtrlAltDéfaite', loot: { gold: 13185, chicken: 14115 },
    // grille (ligne = y, colonne = x)
    //      x0   x6   x7   x10  x15  x16  x21  x22  x25  x26  x27  x29  x31
    // y3   .    .    .    .    .    .    CP2  .    .    .    .    .    .
    // y5   .    .    .    .    GM3  .    .    .    HQ3  .    .    .    .
    // y6   .    .    .    ST2  .    .    .    .    .    .    .    .    .
    // y8   .    .    .    .    .    .    .    .    .    .    .    .    GM3
    // y10  GM3  .    .    .    .    .    .    .    .    .    .    .    .
    // y14  .    AD1  .    .    .    .    .    .    .    .    .    .    .
    // y18  .    .    .    CF1  .    .    .    .    .    .    .    .    .
    // y19  .    .    .    .    .    ST3  .    .    .    .    .    .    .
    // y20  .    .    MO1  .    .    .    .    .    .    .    .    .    .
    // y21  .    .    .    WS1  .    .    .    .    .    CS3  .    .    .
    // y23  .    .    .    .    .    .    .    CA2  .    .    .    .    .
    // y25  .    .    .    .    .    .    .    .    .    .    .    TB1  .
    // y26  .    .    .    CA1  .    .    .    .    .    .    .    .    .
    // y30  .    .    .    .    .    .    .    .    .    .    CS1  .    .
    buildings: [{ type: 'hq', x: 25, y: 5, level: 3 }, { type: 'goldMine', x: 31, y: 8, level: 3 }, { type: 'goldMine', x: 15, y: 5, level: 3 }, { type: 'goldMine', x: 0, y: 10, level: 3 }, { type: 'chickenFarm', x: 10, y: 18, level: 1 }, { type: 'chickenStore', x: 26, y: 21, level: 3 }, { type: 'chickenStore', x: 27, y: 30, level: 1 }, { type: 'camp', x: 21, y: 3, level: 2 }, { type: 'workshop', x: 10, y: 21, level: 1 }, { type: 'cannon', x: 10, y: 26, level: 1 }, { type: 'cannon', x: 22, y: 23, level: 2 }, { type: 'sarbacaneTower', x: 16, y: 19, level: 3 }, { type: 'sarbacaneTower', x: 10, y: 6, level: 2 }, { type: 'mortar', x: 7, y: 20, level: 1 }, { type: 'airDefense', x: 6, y: 14, level: 1 }, { type: 'bombTower', x: 29, y: 25, level: 1 }],
  },
  {
    id: 'h3-6', hut: 3, name: 'GérardDuPMU', loot: { gold: 14174, chicken: 8110 },
    // grille (ligne = y, colonne = x)
    //      x0   x2   x4   x7   x9   x11  x12  x13  x14  x20  x21  x27  x31  x33
    // y0   GM1  .    .    .    TB1  .    .    .    .    .    .    .    .    .
    // y5   .    .    .    .    .    .    CA1  .    .    .    .    ST3  .    .
    // y8   .    CP3  .    .    .    .    .    .    .    CS2  .    .    .    .
    // y13  .    .    CA2  .    .    .    .    .    .    .    .    .    AD1  .
    // y14  .    .    .    .    .    .    .    GS3  .    .    .    .    .    .
    // y15  .    LA3  .    .    .    .    .    .    .    .    .    .    .    .
    // y17  .    .    .    .    .    .    .    .    .    .    .    .    .    GM3
    // y19  .    .    .    .    .    .    .    .    CF1  .    .    .    .    .
    // y25  .    .    .    HQ3  .    .    .    .    .    .    .    .    .    .
    // y30  .    .    .    .    .    .    .    .    .    .    ST3  .    .    .
    // y33  .    .    .    .    .    ST1  .    .    .    GM1  .    .    .    .
    buildings: [{ type: 'hq', x: 7, y: 25, level: 3 }, { type: 'goldMine', x: 33, y: 17, level: 3 }, { type: 'goldMine', x: 20, y: 33, level: 1 }, { type: 'goldMine', x: 0, y: 0, level: 1 }, { type: 'chickenFarm', x: 14, y: 19, level: 1 }, { type: 'goldStore', x: 13, y: 14, level: 3 }, { type: 'chickenStore', x: 20, y: 8, level: 2 }, { type: 'camp', x: 2, y: 8, level: 3 }, { type: 'lab', x: 2, y: 15, level: 3 }, { type: 'cannon', x: 4, y: 13, level: 2 }, { type: 'cannon', x: 12, y: 5, level: 1 }, { type: 'sarbacaneTower', x: 11, y: 33, level: 1 }, { type: 'sarbacaneTower', x: 21, y: 30, level: 3 }, { type: 'sarbacaneTower', x: 27, y: 5, level: 3 }, { type: 'airDefense', x: 31, y: 13, level: 1 }, { type: 'bombTower', x: 9, y: 0, level: 1 }],
  },
  {
    id: 'h3-7', hut: 3, name: 'AimDeMoule', loot: { gold: 7454, chicken: 4588 },
    // grille (ligne = y, colonne = x)
    //      x0   x1   x2   x4   x10  x16  x20  x22  x24  x25  x29  x31
    // y4   .    .    .    .    .    HQ3  .    .    .    .    .    .
    // y7   .    .    .    .    .    .    CS2  .    .    .    .    .
    // y8   .    .    .    .    .    .    .    .    .    CA3  .    .
    // y9   .    .    .    .    AD2  .    .    .    .    .    .    .
    // y12  LA3  .    .    .    .    .    .    .    .    .    .    .
    // y13  .    .    .    .    .    .    .    .    ST2  .    .    .
    // y16  .    .    CA2  .    .    .    .    .    .    .    .    .
    // y17  .    .    .    .    .    GM2  .    .    .    .    .    .
    // y18  .    CF1  .    .    .    .    .    .    .    .    ST1  .
    // y21  .    .    .    .    .    .    .    .    .    .    .    GM2
    // y23  .    .    .    CF3  .    .    .    .    .    .    .    .
    // y25  .    .    .    .    .    ST3  .    .    .    .    .    .
    // y33  .    .    .    .    .    .    .    CA2  .    .    MO2  .
    buildings: [{ type: 'hq', x: 16, y: 4, level: 3 }, { type: 'goldMine', x: 31, y: 21, level: 2 }, { type: 'goldMine', x: 16, y: 17, level: 2 }, { type: 'chickenFarm', x: 1, y: 18, level: 1 }, { type: 'chickenFarm', x: 4, y: 23, level: 3 }, { type: 'chickenStore', x: 20, y: 7, level: 2 }, { type: 'lab', x: 0, y: 12, level: 3 }, { type: 'cannon', x: 25, y: 8, level: 3 }, { type: 'cannon', x: 2, y: 16, level: 2 }, { type: 'cannon', x: 22, y: 33, level: 2 }, { type: 'sarbacaneTower', x: 16, y: 25, level: 3 }, { type: 'sarbacaneTower', x: 24, y: 13, level: 2 }, { type: 'sarbacaneTower', x: 29, y: 18, level: 1 }, { type: 'mortar', x: 29, y: 33, level: 2 }, { type: 'airDefense', x: 10, y: 9, level: 2 }],
  },
  {
    id: 'h3-8', hut: 3, name: 'JambonBeurre', loot: { gold: 10823, chicken: 2729 },
    // grille (ligne = y, colonne = x)
    //      x1   x3   x4   x8   x11  x14  x18  x20  x22  x26  x29  x32
    // y5   .    .    .    .    .    .    .    .    CS3  HQ3  .    .
    // y9   .    .    .    .    .    .    .    AD1  .    .    .    .
    // y13  .    CS2  .    .    .    .    ST1  .    .    CF3  .    .
    // y16  .    .    .    .    .    .    .    .    TB1  .    .    .
    // y19  .    .    .    .    .    CF1  .    .    .    .    .    .
    // y22  .    .    WS1  .    .    .    .    .    .    .    CA1  .
    // y25  .    .    .    ST2  .    .    .    .    .    .    .    .
    // y26  LA1  .    .    .    CS2  .    .    .    .    .    .    .
    // y29  .    .    .    .    .    .    .    .    .    .    .    MO1
    buildings: [{ type: 'hq', x: 26, y: 5, level: 3 }, { type: 'chickenFarm', x: 14, y: 19, level: 1 }, { type: 'chickenFarm', x: 26, y: 13, level: 3 }, { type: 'chickenStore', x: 3, y: 13, level: 2 }, { type: 'chickenStore', x: 11, y: 26, level: 2 }, { type: 'chickenStore', x: 22, y: 5, level: 3 }, { type: 'lab', x: 1, y: 26, level: 1 }, { type: 'workshop', x: 4, y: 22, level: 1 }, { type: 'cannon', x: 29, y: 22, level: 1 }, { type: 'sarbacaneTower', x: 18, y: 13, level: 1 }, { type: 'sarbacaneTower', x: 8, y: 25, level: 2 }, { type: 'mortar', x: 32, y: 29, level: 1 }, { type: 'airDefense', x: 20, y: 9, level: 1 }, { type: 'bombTower', x: 22, y: 16, level: 1 }],
  },
  {
    id: 'h3-9', hut: 3, name: 'PetitMaisToxique', loot: { gold: 6939, chicken: 3431 },
    // grille (ligne = y, colonne = x)
    //      x3   x4   x5   x7   x9   x10  x17  x19  x20  x21  x24  x28  x31
    // y1   .    .    .    .    .    .    .    CS3  .    .    .    .    .
    // y2   .    .    .    .    .    .    .    .    .    .    .    .    CA2
    // y3   AD2  .    .    .    .    .    .    .    .    .    .    .    .
    // y4   .    .    .    .    WS1  .    .    .    .    .    .    .    .
    // y6   .    .    .    .    .    .    .    .    GS2  .    .    .    .
    // y7   .    .    .    .    .    .    .    .    .    .    HQ3  .    .
    // y9   .    .    .    CP1  .    .    CF3  .    .    .    .    .    .
    // y10  .    CA3  .    .    .    .    .    .    .    .    .    .    .
    // y13  .    .    .    .    .    .    .    .    .    CS3  .    ST3  .
    // y20  TB1  .    .    .    .    .    .    .    .    .    .    .    .
    // y21  .    .    CF1  .    .    .    .    .    .    .    .    .    .
    // y24  .    .    .    .    .    GS3  .    .    .    .    .    .    .
    // y30  .    .    .    .    CP1  .    .    .    .    .    .    .    .
    buildings: [{ type: 'hq', x: 24, y: 7, level: 3 }, { type: 'chickenFarm', x: 17, y: 9, level: 3 }, { type: 'chickenFarm', x: 5, y: 21, level: 1 }, { type: 'goldStore', x: 10, y: 24, level: 3 }, { type: 'goldStore', x: 20, y: 6, level: 2 }, { type: 'chickenStore', x: 21, y: 13, level: 3 }, { type: 'chickenStore', x: 19, y: 1, level: 3 }, { type: 'camp', x: 9, y: 30, level: 1 }, { type: 'camp', x: 7, y: 9, level: 1 }, { type: 'workshop', x: 9, y: 4, level: 1 }, { type: 'cannon', x: 31, y: 2, level: 2 }, { type: 'cannon', x: 4, y: 10, level: 3 }, { type: 'sarbacaneTower', x: 28, y: 13, level: 3 }, { type: 'airDefense', x: 3, y: 3, level: 2 }, { type: 'bombTower', x: 3, y: 20, level: 1 }],
  },




   /////////////////////////////////////
    /////////////////////////////////////
    /////////////////////////////////////
    ///            HDV4
    /////////////////////////////////////
    /////////////////////////////////////
    /////////////////////////////////////

  {
    id: 'h4-0', hut: 4, name: 'MasterDuLobby', loot: { gold: 8912, chicken: 23750 },
    // grille (ligne = y, colonne = x)
    //      x3   x6   x7   x8   x9   x11  x15  x17  x18  x19  x22  x25  x26  x28  x32  x33
    // y0   .    .    .    .    .    CS3  .    .    .    .    .    .    .    .    .    .
    // y2   .    .    .    .    .    .    .    .    .    .    .    .    .    .    ST3  .
    // y5   .    .    .    .    AD2  .    .    .    .    .    .    HQ4  .    .    .    .
    // y7   .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    BR1
    // y10  .    .    MO1  .    .    .    .    .    .    GM2  .    .    .    .    .    .
    // y11  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    ST2
    // y12  .    .    .    .    .    .    GS4  .    .    .    .    .    .    GS3  .    .
    // y16  .    .    .    .    .    .    .    .    .    CP4  GM1  .    ST2  .    .    .
    // y19  .    .    .    TB1  .    .    .    .    .    MO4  .    .    .    .    .    .
    // y21  BA1  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .
    // y22  .    .    .    CP3  .    .    .    .    .    .    .    .    .    .    .    .
    // y23  .    .    .    .    .    .    .    .    .    .    .    .    .    ST3  .    .
    // y25  .    AD4  .    .    .    .    .    GS2  .    .    .    .    .    .    .    .
    // y28  .    .    .    .    .    CS1  .    .    .    .    .    .    .    .    .    .
    // y29  .    .    .    .    .    .    TB1  .    .    .    .    .    .    .    .    .
    // y31  .    .    .    .    .    .    .    .    CS2  .    .    .    .    .    .    .
    buildings: [{ type: 'hq', x: 25, y: 5, level: 4 }, { type: 'goldMine', x: 19, y: 10, level: 2 }, { type: 'goldMine', x: 22, y: 16, level: 1 }, { type: 'goldStore', x: 15, y: 12, level: 4 }, { type: 'goldStore', x: 17, y: 25, level: 2 }, { type: 'goldStore', x: 28, y: 12, level: 3 }, { type: 'chickenStore', x: 11, y: 28, level: 1 }, { type: 'chickenStore', x: 18, y: 31, level: 2 }, { type: 'chickenStore', x: 11, y: 0, level: 3 }, { type: 'barracks', x: 3, y: 21, level: 1 }, { type: 'aerialBarracks', x: 33, y: 7, level: 1 }, { type: 'camp', x: 8, y: 22, level: 3 }, { type: 'camp', x: 19, y: 16, level: 4 }, { type: 'sarbacaneTower', x: 32, y: 2, level: 3 }, { type: 'sarbacaneTower', x: 28, y: 23, level: 3 }, { type: 'sarbacaneTower', x: 26, y: 16, level: 2 }, { type: 'sarbacaneTower', x: 33, y: 11, level: 2 }, { type: 'mortar', x: 7, y: 10, level: 1 }, { type: 'mortar', x: 19, y: 19, level: 4 }, { type: 'airDefense', x: 6, y: 25, level: 4 }, { type: 'airDefense', x: 9, y: 5, level: 2 }, { type: 'bombTower', x: 8, y: 19, level: 1 }, { type: 'bombTower', x: 15, y: 29, level: 1 }],
  },
  {
    id: 'h4-1', hut: 4, name: 'Raclette.exe', loot: { gold: 24513, chicken: 18323 },
    // grille (ligne = y, colonne = x)
    //      x1   x3   x5   x6   x7   x10  x12  x14  x15  x19  x20  x22  x24  x25  x26  x27  x29  x32
    // y0   .    .    .    .    .    .    .    .    .    .    .    .    .    CS1  .    .    .    .
    // y4   .    .    .    .    .    TB1  .    .    .    .    .    .    .    .    .    .    .    .
    // y5   .    .    GS2  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .
    // y6   .    .    .    .    .    .    MO2  .    .    .    .    .    .    .    .    CA1  .    .
    // y7   .    .    .    .    .    .    .    CA4  .    .    .    .    .    TB1  .    .    .    .
    // y11  .    .    .    CF3  .    .    .    .    .    .    .    .    .    .    .    .    .    .
    // y13  .    .    .    .    .    .    .    .    CS2  AD2  .    .    .    .    .    .    .    .
    // y14  .    .    .    .    .    .    .    .    .    .    .    .    .    .    CF3  .    .    .
    // y15  GM2  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .
    // y17  CA4  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .
    // y18  .    .    .    .    .    .    .    .    .    .    .    GS2  .    .    .    .    .    .
    // y20  .    .    .    .    .    .    .    .    .    .    .    .    CF4  .    .    .    .    .
    // y21  .    HQ4  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .
    // y23  .    .    .    .    .    .    .    .    .    .    .    .    .    GS1  .    .    .    .
    // y25  .    .    .    .    .    .    .    .    .    .    GM3  .    .    .    MO3  .    .    .
    // y30  .    .    .    .    .    .    .    .    .    .    BA2  .    .    .    .    .    .    .
    // y31  .    .    .    .    CS1  .    .    .    .    .    .    .    .    .    .    .    .    .
    // y32  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    BR2
    // y33  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    CF4  .
    buildings: [{ type: 'hq', x: 3, y: 21, level: 4 }, { type: 'goldMine', x: 20, y: 25, level: 3 }, { type: 'goldMine', x: 1, y: 15, level: 2 }, { type: 'chickenFarm', x: 24, y: 20, level: 4 }, { type: 'chickenFarm', x: 26, y: 14, level: 3 }, { type: 'chickenFarm', x: 29, y: 33, level: 4 }, { type: 'chickenFarm', x: 6, y: 11, level: 3 }, { type: 'goldStore', x: 22, y: 18, level: 2 }, { type: 'goldStore', x: 5, y: 5, level: 2 }, { type: 'goldStore', x: 25, y: 23, level: 1 }, { type: 'chickenStore', x: 25, y: 0, level: 1 }, { type: 'chickenStore', x: 15, y: 13, level: 2 }, { type: 'chickenStore', x: 7, y: 31, level: 1 }, { type: 'barracks', x: 20, y: 30, level: 2 }, { type: 'aerialBarracks', x: 32, y: 32, level: 2 }, { type: 'cannon', x: 1, y: 17, level: 4 }, { type: 'cannon', x: 14, y: 7, level: 4 }, { type: 'cannon', x: 27, y: 6, level: 1 }, { type: 'mortar', x: 12, y: 6, level: 2 }, { type: 'mortar', x: 26, y: 25, level: 3 }, { type: 'airDefense', x: 19, y: 13, level: 2 }, { type: 'bombTower', x: 25, y: 7, level: 1 }, { type: 'bombTower', x: 10, y: 4, level: 1 }],
  },
  {
    id: 'h4-2', hut: 4, name: 'NoScopeMaMère', loot: { gold: 22680, chicken: 25729 },
    // grille (ligne = y, colonne = x)
    //      x1   x5   x6   x8   x11  x14  x17  x18  x20  x21  x22  x24  x25  x26  x27  x29  x31  x32
    // y1   .    CA4  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .
    // y4   .    .    .    .    .    .    .    CF4  .    .    .    .    .    .    .    .    .    .
    // y5   .    .    .    .    .    .    .    .    .    .    ST2  .    .    .    .    .    .    CS4
    // y8   .    .    .    .    .    .    .    .    .    .    .    .    HQ4  .    .    .    .    .
    // y10  .    .    .    .    .    .    .    .    CA1  .    .    .    .    .    .    .    .    .
    // y15  .    .    .    .    .    .    .    .    .    .    .    GS3  .    .    .    .    .    .
    // y16  .    .    .    .    CP1  .    .    .    .    .    .    .    .    .    .    .    .    CS4
    // y19  .    .    .    .    .    .    .    .    ST2  .    .    .    .    .    .    .    .    .
    // y21  LA4  .    .    .    .    .    .    .    .    .    .    .    .    CA1  .    .    .    .
    // y23  .    .    .    .    .    .    .    .    .    .    .    .    .    .    WS1  .    .    .
    // y24  .    .    .    .    .    .    .    .    .    AD2  .    .    .    .    .    CA2  .    .
    // y25  BR2  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .
    // y26  .    .    BA4  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .
    // y27  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    GM1  .
    // y30  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    GM2  .
    // y31  .    .    .    AD2  .    .    .    .    .    .    .    .    .    .    .    .    .    .
    // y32  .    CS3  .    .    .    CF2  .    .    .    .    .    .    .    .    .    .    .    .
    // y33  .    .    .    .    .    .    CS3  .    .    .    .    .    .    .    .    .    .    .
    buildings: [{ type: 'hq', x: 25, y: 8, level: 4 }, { type: 'goldMine', x: 31, y: 30, level: 2 }, { type: 'goldMine', x: 31, y: 27, level: 1 }, { type: 'chickenFarm', x: 14, y: 32, level: 2 }, { type: 'chickenFarm', x: 18, y: 4, level: 4 }, { type: 'goldStore', x: 24, y: 15, level: 3 }, { type: 'chickenStore', x: 5, y: 32, level: 3 }, { type: 'chickenStore', x: 32, y: 5, level: 4 }, { type: 'chickenStore', x: 32, y: 16, level: 4 }, { type: 'chickenStore', x: 17, y: 33, level: 3 }, { type: 'barracks', x: 6, y: 26, level: 4 }, { type: 'aerialBarracks', x: 1, y: 25, level: 2 }, { type: 'camp', x: 11, y: 16, level: 1 }, { type: 'lab', x: 1, y: 21, level: 4 }, { type: 'workshop', x: 27, y: 23, level: 1 }, { type: 'cannon', x: 20, y: 10, level: 1 }, { type: 'cannon', x: 5, y: 1, level: 4 }, { type: 'cannon', x: 26, y: 21, level: 1 }, { type: 'cannon', x: 29, y: 24, level: 2 }, { type: 'sarbacaneTower', x: 22, y: 5, level: 2 }, { type: 'sarbacaneTower', x: 20, y: 19, level: 2 }, { type: 'airDefense', x: 21, y: 24, level: 2 }, { type: 'airDefense', x: 8, y: 31, level: 2 }],
  },
  {
    id: 'h4-3', hut: 4, name: '0KDA1Cerveau', loot: { gold: 5969, chicken: 14470 },
    // grille (ligne = y, colonne = x)
    //      x2   x5   x8   x9   x11  x14  x15  x17  x19  x21  x23  x25  x30  x33
    // y0   .    .    .    .    .    .    .    .    .    .    .    CP4  .    .
    // y1   .    .    .    CA4  .    .    .    .    .    .    .    .    ST3  .
    // y2   CS1  .    .    .    .    GS4  .    .    .    .    .    .    .    .
    // y3   .    .    .    .    .    .    .    .    .    .    HQ4  .    .    TB2
    // y4   .    .    .    .    .    .    CP4  .    .    CF3  .    .    .    .
    // y10  .    CA1  .    .    .    .    .    .    .    .    .    .    .    .
    // y11  .    .    .    .    .    .    .    BA4  .    .    .    .    .    .
    // y13  .    .    .    .    MO1  .    .    .    .    .    .    .    .    .
    // y14  .    .    CS1  .    .    .    .    .    .    .    .    .    .    .
    // y16  .    .    .    .    .    .    .    .    .    .    .    .    AD4  .
    // y19  .    .    .    .    .    .    GS1  .    .    .    .    .    .    .
    // y22  .    .    .    CP1  .    .    .    .    .    .    .    .    .    .
    // y25  .    .    .    MO1  .    .    .    .    .    .    .    .    .    .
    // y26  .    .    .    .    .    .    .    .    CS1  .    .    .    .    .
    // y27  .    .    .    CS1  .    .    .    .    .    .    .    .    .    .
    // y30  .    .    CF4  .    .    .    .    .    .    .    .    .    .    .
    buildings: [{ type: 'hq', x: 23, y: 3, level: 4 }, { type: 'chickenFarm', x: 21, y: 4, level: 3 }, { type: 'chickenFarm', x: 8, y: 30, level: 4 }, { type: 'goldStore', x: 15, y: 19, level: 1 }, { type: 'goldStore', x: 14, y: 2, level: 4 }, { type: 'chickenStore', x: 9, y: 27, level: 1 }, { type: 'chickenStore', x: 2, y: 2, level: 1 }, { type: 'chickenStore', x: 19, y: 26, level: 1 }, { type: 'chickenStore', x: 8, y: 14, level: 1 }, { type: 'barracks', x: 17, y: 11, level: 4 }, { type: 'camp', x: 15, y: 4, level: 4 }, { type: 'camp', x: 25, y: 0, level: 4 }, { type: 'camp', x: 9, y: 22, level: 1 }, { type: 'cannon', x: 5, y: 10, level: 1 }, { type: 'cannon', x: 9, y: 1, level: 4 }, { type: 'sarbacaneTower', x: 30, y: 1, level: 3 }, { type: 'mortar', x: 9, y: 25, level: 1 }, { type: 'mortar', x: 11, y: 13, level: 1 }, { type: 'airDefense', x: 30, y: 16, level: 4 }, { type: 'bombTower', x: 33, y: 3, level: 2 }],
  },
  {
    id: 'h4-4', hut: 4, name: 'Domaine des Lagunes', loot: { gold: 2500, chicken: 2200 },
    // grille (ligne = y, colonne = x)
    //      x2   x5   x6   x7   x9   x12  x14  x17
    // y2    GM3  .    .    .    .    .    .    CF3
    // y5    .    CA3  .    .    ST3  .    CA3  .
    // y6    .    .    .    .    .    BA3  .    .
    // y7    .    .    .    AD2  .    .    .    .
    // y9    .    ST2  .    .    HQ4  .    ST3  .
    // y12   .    .    LA2  .    .    AD2  .    .
    // y14   .    CA3  .    .    ST2  .    CA3  .
    // y17   CF3  .    .    .    .    .    .    GM3
    buildings: [
                { type: 'goldMine', x: 2, y: 2, level: 3 }, { type: 'chickenFarm', x: 17, y: 2, level: 3 },
                { type: 'cannon', x: 5, y: 5, level: 3 }, { type: 'sarbacaneTower', x: 9, y: 5, level: 3 }, { type: 'cannon', x: 14, y: 5, level: 3 },
                { type: 'barracks', x: 12, y: 6, level: 3 },
                { type: 'airDefense', x: 7, y: 7, level: 2 },
                { type: 'sarbacaneTower', x: 5, y: 9, level: 2 }, { type: 'hq', x: 9, y: 9, level: 4 }, { type: 'sarbacaneTower', x: 14, y: 9, level: 3 },
                { type: 'lab', x: 6, y: 12, level: 2 }, { type: 'airDefense', x: 12, y: 12, level: 2 },
                { type: 'cannon', x: 5, y: 14, level: 3 }, { type: 'sarbacaneTower', x: 9, y: 14, level: 2 }, { type: 'cannon', x: 14, y: 14, level: 3 },
                { type: 'chickenFarm', x: 2, y: 17, level: 3 }, { type: 'goldMine', x: 17, y: 17, level: 3 },
              ],
  },
  {
    id: 'h4-5', hut: 4, name: 'Manoir des Vases', loot: { gold: 2500, chicken: 2200 },
    // grille (ligne = y, colonne = x)
    //      x15  x18  x20  x22  x23  x25  x26  x27  x30
    // y2    CF3  .    .    .    .    .    .    .    GM3
    // y5    .    CA3  .    .    ST3  .    .    CA3  .
    // y6    .    .    BA3  .    .    .    .    .    .
    // y7    .    .    .    .    .    AD2  .    .    .
    // y9    .    ST3  .    HQ4  .    .    .    ST2  .
    // y12   .    .    AD2  .    .    .    LA2  .    .
    // y14   .    CA3  .    .    ST2  .    .    CA3  .
    // y17   GM3  .    .    .    .    .    .    .    CF3
    buildings: [
                { type: 'chickenFarm', x: 15, y: 2, level: 3 }, { type: 'goldMine', x: 30, y: 2, level: 3 },
                { type: 'cannon', x: 18, y: 5, level: 3 }, { type: 'sarbacaneTower', x: 23, y: 5, level: 3 }, { type: 'cannon', x: 27, y: 5, level: 3 },
                { type: 'barracks', x: 20, y: 6, level: 3 },
                { type: 'airDefense', x: 25, y: 7, level: 2 },
                { type: 'sarbacaneTower', x: 18, y: 9, level: 3 }, { type: 'hq', x: 22, y: 9, level: 4 }, { type: 'sarbacaneTower', x: 27, y: 9, level: 2 },
                { type: 'airDefense', x: 20, y: 12, level: 2 }, { type: 'lab', x: 26, y: 12, level: 2 },
                { type: 'cannon', x: 18, y: 14, level: 3 }, { type: 'sarbacaneTower', x: 23, y: 14, level: 2 }, { type: 'cannon', x: 27, y: 14, level: 3 },
                { type: 'goldMine', x: 15, y: 17, level: 3 }, { type: 'chickenFarm', x: 30, y: 17, level: 3 },
              ],
  },
  {
    id: 'h4-6', hut: 4, name: 'PigeonDiplomate', loot: { gold: 19566, chicken: 8517 },
    // grille (ligne = y, colonne = x)
    //      x6   x7   x9   x13  x14  x15  x16  x17  x18  x21  x26  x29  x30  x31  x33
    // y2   TB1  .    .    .    .    .    .    .    .    .    .    .    .    .    .
    // y4   .    HQ4  .    .    .    .    .    .    .    .    .    .    .    .    .
    // y8   .    .    .    .    .    .    .    .    .    .    CP3  .    .    .    .
    // y10  .    .    .    .    .    .    .    .    .    .    .    GS4  .    .    .
    // y11  .    .    .    .    .    .    .    .    .    .    .    .    .    CA1  .
    // y13  .    .    .    .    .    .    .    .    .    .    .    .    .    .    CA1
    // y14  .    GM3  .    .    .    .    .    .    .    .    .    .    .    .    .
    // y16  .    .    .    .    .    .    .    CA1  .    .    GM3  .    .    .    .
    // y19  .    .    .    .    .    GM1  .    .    .    .    .    .    .    .    .
    // y21  .    .    .    .    .    .    .    .    .    .    GS2  .    .    .    .
    // y22  .    .    ST4  .    .    .    .    .    .    .    .    .    BA1  .    .
    // y24  .    .    .    .    GM4  .    .    .    ST2  .    .    .    .    .    .
    // y31  .    .    .    .    .    .    ST4  .    .    .    .    .    .    .    .
    // y33  .    .    .    WS1  .    .    .    .    .    CA4  .    .    .    .    .
    buildings: [{ type: 'hq', x: 7, y: 4, level: 4 }, { type: 'goldMine', x: 7, y: 14, level: 3 }, { type: 'goldMine', x: 26, y: 16, level: 3 }, { type: 'goldMine', x: 15, y: 19, level: 1 }, { type: 'goldMine', x: 14, y: 24, level: 4 }, { type: 'goldStore', x: 26, y: 21, level: 2 }, { type: 'goldStore', x: 29, y: 10, level: 4 }, { type: 'barracks', x: 30, y: 22, level: 1 }, { type: 'camp', x: 26, y: 8, level: 3 }, { type: 'workshop', x: 13, y: 33, level: 1 }, { type: 'cannon', x: 21, y: 33, level: 4 }, { type: 'cannon', x: 33, y: 13, level: 1 }, { type: 'cannon', x: 31, y: 11, level: 1 }, { type: 'cannon', x: 17, y: 16, level: 1 }, { type: 'sarbacaneTower', x: 9, y: 22, level: 4 }, { type: 'sarbacaneTower', x: 16, y: 31, level: 4 }, { type: 'sarbacaneTower', x: 18, y: 24, level: 2 }, { type: 'bombTower', x: 6, y: 2, level: 1 }],
  },
  {
    id: 'h4-7', hut: 4, name: 'JaiGlisséChef', loot: { gold: 25862, chicken: 14859 },
    // grille (ligne = y, colonne = x)
    //      x0   x2   x3   x5   x6   x8   x9   x10  x15  x17  x19  x25  x26  x28
    // y0   .    TB2  .    .    .    .    .    .    .    .    .    .    .    .
    // y4   .    .    .    .    .    .    .    AD2  CP3  .    .    .    .    .
    // y7   CA3  .    .    .    .    .    .    .    .    .    .    .    .    .
    // y8   .    .    .    .    .    .    .    .    .    .    .    .    CP2  .
    // y14  .    .    .    .    .    .    .    .    .    .    .    .    .    CA2
    // y15  .    .    .    .    .    .    HQ4  .    .    .    .    .    .    .
    // y18  .    .    .    .    CF4  .    .    .    .    .    .    .    .    .
    // y20  .    .    .    .    .    .    .    .    .    .    .    GM2  .    .
    // y21  .    .    .    .    .    .    .    .    .    .    GM3  .    .    .
    // y22  .    .    .    .    .    .    .    .    .    MO1  .    .    .    .
    // y24  .    .    CP3  .    .    GM3  .    .    .    .    .    .    .    .
    // y28  .    .    .    CS2  .    .    .    .    .    .    .    .    .    .
    // y32  LA3  .    .    .    .    .    .    .    .    .    .    .    .    .
    buildings: [{ type: 'hq', x: 9, y: 15, level: 4 }, { type: 'goldMine', x: 8, y: 24, level: 3 }, { type: 'goldMine', x: 19, y: 21, level: 3 }, { type: 'goldMine', x: 25, y: 20, level: 2 }, { type: 'chickenFarm', x: 6, y: 18, level: 4 }, { type: 'chickenStore', x: 5, y: 28, level: 2 }, { type: 'camp', x: 3, y: 24, level: 3 }, { type: 'camp', x: 26, y: 8, level: 2 }, { type: 'camp', x: 15, y: 4, level: 3 }, { type: 'lab', x: 0, y: 32, level: 3 }, { type: 'cannon', x: 0, y: 7, level: 3 }, { type: 'cannon', x: 28, y: 14, level: 2 }, { type: 'mortar', x: 17, y: 22, level: 1 }, { type: 'airDefense', x: 10, y: 4, level: 2 }, { type: 'bombTower', x: 2, y: 0, level: 2 }],
  },
  {
    id: 'h4-8', hut: 4, name: 'ClavierEnGrève', loot: { gold: 6372, chicken: 23954 },
    // grille (ligne = y, colonne = x)
    //      x0   x3   x4   x6   x7   x8   x9   x10  x13  x14  x20  x21  x22  x23  x24  x27  x28  x29  x31
    // y0   .    .    .    .    .    .    .    .    .    .    .    .    .    .    BR2  .    .    .    .
    // y3   .    .    .    .    .    .    .    .    .    .    .    .    TB2  .    .    .    .    .    .
    // y5   .    .    .    .    .    .    .    .    .    .    .    .    ST3  .    .    .    .    .    CF4
    // y6   .    .    .    .    .    .    CF4  .    .    .    .    .    .    .    .    .    .    .    .
    // y8   .    .    .    .    .    .    .    .    .    .    .    .    .    MO1  .    .    CP2  .    .
    // y10  WS1  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .
    // y11  .    ST2  .    .    .    .    .    .    AD4  .    .    GM2  .    .    .    .    .    .    .
    // y14  .    .    ST2  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .
    // y16  .    ST4  .    .    .    .    .    .    .    .    .    .    .    .    .    HQ4  .    .    .
    // y18  .    .    .    .    TB2  .    .    .    .    .    .    .    .    AD2  .    .    .    .    .
    // y19  .    .    .    .    .    .    .    .    .    .    GM3  .    .    .    .    .    .    .    .
    // y20  .    .    .    .    .    GS3  .    .    .    .    .    .    .    .    .    .    .    .    .
    // y22  .    .    .    .    .    .    .    CS2  .    .    .    .    .    .    .    .    .    .    .
    // y24  .    .    .    .    .    .    .    .    .    WS1  .    .    .    .    .    .    .    .    .
    // y26  .    .    .    .    .    .    .    .    .    .    .    .    CP1  .    .    .    .    .    .
    // y28  .    .    .    GM3  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .
    // y29  .    .    .    .    .    .    .    .    .    GM3  .    .    .    .    .    .    .    CP4  .
    buildings: [{ type: 'hq', x: 27, y: 16, level: 4 }, { type: 'goldMine', x: 14, y: 29, level: 3 }, { type: 'goldMine', x: 20, y: 19, level: 3 }, { type: 'goldMine', x: 21, y: 11, level: 2 }, { type: 'goldMine', x: 6, y: 28, level: 3 }, { type: 'chickenFarm', x: 31, y: 5, level: 4 }, { type: 'chickenFarm', x: 9, y: 6, level: 4 }, { type: 'goldStore', x: 8, y: 20, level: 3 }, { type: 'chickenStore', x: 10, y: 22, level: 2 }, { type: 'aerialBarracks', x: 24, y: 0, level: 2 }, { type: 'camp', x: 22, y: 26, level: 1 }, { type: 'camp', x: 29, y: 29, level: 4 }, { type: 'camp', x: 28, y: 8, level: 2 }, { type: 'workshop', x: 14, y: 24, level: 1 }, { type: 'workshop', x: 0, y: 10, level: 1 }, { type: 'sarbacaneTower', x: 4, y: 14, level: 2 }, { type: 'sarbacaneTower', x: 22, y: 5, level: 3 }, { type: 'sarbacaneTower', x: 3, y: 11, level: 2 }, { type: 'sarbacaneTower', x: 3, y: 16, level: 4 }, { type: 'mortar', x: 23, y: 8, level: 1 }, { type: 'airDefense', x: 13, y: 11, level: 4 }, { type: 'airDefense', x: 23, y: 18, level: 2 }, { type: 'bombTower', x: 7, y: 18, level: 2 }, { type: 'bombTower', x: 22, y: 3, level: 2 }],
  },


   /////////////////////////////////////
    /////////////////////////////////////
    /////////////////////////////////////
    ///            HDV5
    /////////////////////////////////////
    /////////////////////////////////////
    /////////////////////////////////////



  {
    id: 'h5-0', hut: 5, name: 'Palais du Croco Doré', loot: { gold: 6000, chicken: 5000 },
    // grille (ligne = y, colonne = x)
    //      x1   x4   x7   x9   x12  x14  x17
    // y1    GM3  .    .    BA3  .    .    GM3
    // y4    .    ST3  .    .    .    ST3  .
    // y7    .    .    CA3  .    CA3  .    .
    // y9    .    .    AD3  HQ5  AD3  .    .
    // y12   .    .    CA3  .    CA3  .    .
    // y14   .    ST3  .    .    .    ST3  .
    // y17   CF3  .    .    LA2  .    .    CF3
    buildings: [
                { type: 'goldMine', x: 1, y: 1, level: 3 }, { type: 'barracks', x: 9, y: 1, level: 3 }, { type: 'goldMine', x: 17, y: 1, level: 3 },
                { type: 'sarbacaneTower', x: 4, y: 4, level: 3 }, { type: 'sarbacaneTower', x: 14, y: 4, level: 3 },
                { type: 'cannon', x: 7, y: 7, level: 3 }, { type: 'cannon', x: 12, y: 7, level: 3 },
                { type: 'airDefense', x: 7, y: 9, level: 3 }, { type: 'hq', x: 9, y: 9, level: 5 }, { type: 'airDefense', x: 12, y: 9, level: 3 },
                { type: 'cannon', x: 7, y: 12, level: 3 }, { type: 'cannon', x: 12, y: 12, level: 3 },
                { type: 'sarbacaneTower', x: 4, y: 14, level: 3 }, { type: 'sarbacaneTower', x: 14, y: 14, level: 3 },
                { type: 'chickenFarm', x: 1, y: 17, level: 3 }, { type: 'lab', x: 9, y: 17, level: 2 }, { type: 'chickenFarm', x: 17, y: 17, level: 3 },
              ],
  },
  {
    id: 'h5-1', hut: 5, name: 'Citadelle des Brumes', loot: { gold: 6000, chicken: 5000 },
    // grille (ligne = y, colonne = x)
    //      x15  x18  x20  x22  x23  x25  x28  x31
    // y1    GM3  .    .    .    BA3  .    .    GM3
    // y4    .    ST3  .    .    .    .    ST3  .
    // y7    .    .    CA3  .    .    CA3  .    .
    // y9    .    .    AD3  HQ5  .    AD3  .    .
    // y12   .    .    CA3  .    .    CA3  .    .
    // y14   .    ST3  .    .    .    .    ST3  .
    // y17   CF3  .    .    .    LA2  .    .    CF3
    buildings: [
                { type: 'goldMine', x: 15, y: 1, level: 3 }, { type: 'barracks', x: 23, y: 1, level: 3 }, { type: 'goldMine', x: 31, y: 1, level: 3 },
                { type: 'sarbacaneTower', x: 18, y: 4, level: 3 }, { type: 'sarbacaneTower', x: 28, y: 4, level: 3 },
                { type: 'cannon', x: 20, y: 7, level: 3 }, { type: 'cannon', x: 25, y: 7, level: 3 },
                { type: 'airDefense', x: 20, y: 9, level: 3 }, { type: 'hq', x: 22, y: 9, level: 5 }, { type: 'airDefense', x: 25, y: 9, level: 3 },
                { type: 'cannon', x: 20, y: 12, level: 3 }, { type: 'cannon', x: 25, y: 12, level: 3 },
                { type: 'sarbacaneTower', x: 18, y: 14, level: 3 }, { type: 'sarbacaneTower', x: 28, y: 14, level: 3 },
                { type: 'chickenFarm', x: 15, y: 17, level: 3 }, { type: 'lab', x: 23, y: 17, level: 2 }, { type: 'chickenFarm', x: 31, y: 17, level: 3 },
              ],
  },
   {
    id: 'h5-2', hut: 5, name: 'LaMainDroite', loot: { gold: 40504, chicken: 54869 },
    // grille (ligne = y, colonne = x)
    //      x1   x2   x6   x7   x9   x10  x11  x13  x15  x16  x18  x19  x24  x26  x27  x30  x31  x33
    // y2   .    .    .    .    .    .    .    .    .    .    .    .    GM1  .    .    .    CP5  .
    // y5   .    .    .    .    .    CF1  .    .    .    .    .    WS1  .    .    .    .    .    .
    // y6   .    .    .    .    .    .    .    .    .    .    .    .    .    CF1  .    .    .    .
    // y7   .    .    .    .    .    HQ5  .    .    .    .    .    .    .    .    .    ST2  .    .
    // y8   .    .    .    .    .    .    .    CP3  .    .    .    .    .    .    .    .    .    AD2
    // y9   .    .    .    .    .    .    .    .    .    .    .    ST1  .    .    .    .    .    .
    // y12  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    ST2  .
    // y14  .    .    .    GS5  .    .    .    .    .    .    CS1  .    .    .    .    .    .    .
    // y16  .    .    .    .    CP2  .    .    .    .    .    .    .    .    .    .    .    .    .
    // y17  .    .    .    .    .    .    .    .    AD1  .    .    .    .    .    .    .    .    .
    // y20  .    .    WS1  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .
    // y21  .    .    .    .    .    .    .    .    .    .    .    TB2  .    .    .    .    .    .
    // y23  CA5  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .
    // y24  .    .    .    .    .    .    .    CA1  .    .    .    .    .    .    .    .    .    .
    // y25  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    EM2
    // y27  .    CP2  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .
    // y28  .    .    .    .    .    .    .    .    .    WS1  .    .    .    CF4  .    .    .    .
    // y30  .    .    .    .    .    .    .    .    .    .    .    .    .    .    ST4  .    .    .
    // y33  .    .    .    .    .    .    CF4  .    .    .    .    .    .    .    .    .    .    .
    buildings: [{ type: 'hq', x: 10, y: 7, level: 5 }, { type: 'emeraldMine', x: 33, y: 25, level: 2 }, { type: 'goldMine', x: 24, y: 2, level: 1 }, { type: 'chickenFarm', x: 26, y: 28, level: 4 }, { type: 'chickenFarm', x: 26, y: 6, level: 1 }, { type: 'chickenFarm', x: 10, y: 5, level: 1 }, { type: 'chickenFarm', x: 11, y: 33, level: 4 }, { type: 'goldStore', x: 7, y: 14, level: 5 }, { type: 'chickenStore', x: 18, y: 14, level: 1 }, { type: 'camp', x: 9, y: 16, level: 2 }, { type: 'camp', x: 2, y: 27, level: 2 }, { type: 'camp', x: 13, y: 8, level: 3 }, { type: 'camp', x: 31, y: 2, level: 5 }, { type: 'workshop', x: 16, y: 28, level: 1 }, { type: 'workshop', x: 19, y: 5, level: 1 }, { type: 'workshop', x: 6, y: 20, level: 1 }, { type: 'cannon', x: 1, y: 23, level: 5 }, { type: 'cannon', x: 13, y: 24, level: 1 }, { type: 'sarbacaneTower', x: 31, y: 12, level: 2 }, { type: 'sarbacaneTower', x: 19, y: 9, level: 1 }, { type: 'sarbacaneTower', x: 27, y: 30, level: 4 }, { type: 'sarbacaneTower', x: 30, y: 7, level: 2 }, { type: 'airDefense', x: 15, y: 17, level: 1 }, { type: 'airDefense', x: 33, y: 8, level: 2 }, { type: 'bombTower', x: 19, y: 21, level: 2 }],
  },
  {
    id: 'h5-3', hut: 5, name: 'PastèqueArmée', loot: { gold: 13258, chicken: 36641 },
    // grille (ligne = y, colonne = x)
    //      x1   x2   x7   x10  x15  x16  x17  x18  x19  x21  x24  x32
    // y3   .    .    .    .    .    .    .    .    .    .    .    HQ5
    // y6   .    .    .    .    .    .    EM2  .    .    .    .    .
    // y9   .    .    .    .    .    .    .    .    TB3  .    .    .
    // y14  .    .    .    .    .    .    .    .    .    .    ES2  .
    // y18  .    .    .    .    .    .    .    .    .    .    .    CF4
    // y19  .    .    .    .    .    MO2  .    .    .    .    .    .
    // y20  .    .    .    .    .    .    .    .    .    CA2  .    .
    // y21  .    .    CF1  .    .    .    .    .    .    .    .    .
    // y25  MO1  .    .    .    CA1  .    .    .    .    .    .    .
    // y26  .    .    .    .    .    .    .    BA3  .    .    .    .
    // y29  .    .    .    .    TB3  .    .    .    .    .    .    .
    // y31  .    .    .    GS3  .    .    .    .    .    .    .    .
    // y32  .    GS4  .    .    .    .    .    .    .    .    .    .
    buildings: [{ type: 'hq', x: 32, y: 3, level: 5 }, { type: 'emeraldMine', x: 17, y: 6, level: 2 }, { type: 'emeraldStore', x: 24, y: 14, level: 2 }, { type: 'chickenFarm', x: 7, y: 21, level: 1 }, { type: 'chickenFarm', x: 32, y: 18, level: 4 }, { type: 'goldStore', x: 10, y: 31, level: 3 }, { type: 'goldStore', x: 2, y: 32, level: 4 }, { type: 'barracks', x: 18, y: 26, level: 3 }, { type: 'cannon', x: 15, y: 25, level: 1 }, { type: 'cannon', x: 21, y: 20, level: 2 }, { type: 'mortar', x: 1, y: 25, level: 1 }, { type: 'mortar', x: 16, y: 19, level: 2 }, { type: 'bombTower', x: 19, y: 9, level: 3 }, { type: 'bombTower', x: 15, y: 29, level: 3 }],
  },
  {
    id: 'h5-4', hut: 5, name: 'MamieSniper', loot: { gold: 20660, chicken: 48579 },
    // grille (ligne = y, colonne = x)
    //      x0   x1   x3   x5   x6   x10  x11  x12  x15  x18  x19  x20  x22  x27  x28  x29  x31
    // y2   .    .    .    .    .    .    .    .    .    .    GS1  .    .    .    GM2  .    .
    // y3   CF5  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .
    // y4   .    .    .    .    CA2  .    .    .    .    .    .    .    .    CA5  .    .    .
    // y5   .    .    .    .    .    .    .    .    .    .    .    .    LA3  .    .    .    .
    // y9   .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    CA2  .
    // y11  .    TB1  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .
    // y12  .    .    MO4  .    .    .    CF4  .    .    .    .    .    .    .    .    .    .
    // y16  .    .    .    .    .    .    .    .    ST2  .    .    .    .    HQ5  .    .    .
    // y17  .    .    .    .    .    .    .    .    .    .    .    CA4  .    .    .    .    .
    // y18  .    .    CF4  .    .    .    .    .    .    .    .    .    .    .    .    .    .
    // y22  .    .    .    .    .    .    .    .    BN1  .    .    .    .    .    .    .    .
    // y24  .    .    .    .    .    .    .    TB2  .    .    .    .    .    .    .    .    .
    // y26  .    .    .    AD5  .    AD5  .    .    .    .    .    .    .    .    .    .    .
    // y27  .    .    .    .    .    .    .    .    .    BR2  .    .    .    .    .    .    GM5
    // y30  .    .    .    .    .    .    .    .    .    .    .    ST4  .    .    .    .    .
    // y32  .    .    .    .    MO4  .    .    .    .    .    .    .    .    .    .    .    .
    // y33  .    .    CF1  .    .    .    .    .    .    .    .    .    .    .    .    .    .
    buildings: [{ type: 'hq', x: 27, y: 16, level: 5 }, { type: 'goldMine', x: 31, y: 27, level: 5 }, { type: 'goldMine', x: 28, y: 2, level: 2 }, { type: 'chickenFarm', x: 3, y: 18, level: 4 }, { type: 'chickenFarm', x: 11, y: 12, level: 4 }, { type: 'chickenFarm', x: 3, y: 33, level: 1 }, { type: 'chickenFarm', x: 0, y: 3, level: 5 }, { type: 'goldStore', x: 19, y: 2, level: 1 }, { type: 'aerialBarracks', x: 18, y: 27, level: 2 }, { type: 'necroBarracks', x: 15, y: 22, level: 1 }, { type: 'lab', x: 22, y: 5, level: 3 }, { type: 'cannon', x: 6, y: 4, level: 2 }, { type: 'cannon', x: 27, y: 4, level: 5 }, { type: 'cannon', x: 29, y: 9, level: 2 }, { type: 'cannon', x: 20, y: 17, level: 4 }, { type: 'sarbacaneTower', x: 15, y: 16, level: 2 }, { type: 'sarbacaneTower', x: 20, y: 30, level: 4 }, { type: 'mortar', x: 3, y: 12, level: 4 }, { type: 'mortar', x: 6, y: 32, level: 4 }, { type: 'airDefense', x: 10, y: 26, level: 5 }, { type: 'airDefense', x: 5, y: 26, level: 5 }, { type: 'bombTower', x: 12, y: 24, level: 2 }, { type: 'bombTower', x: 1, y: 11, level: 1 }],
  },
  {
    id: 'h5-5', hut: 5, name: 'JeanMichelCrit', loot: { gold: 40607, chicken: 42988 },
    // grille (ligne = y, colonne = x)
    //      x3   x4   x5   x6   x7   x9   x11  x14  x16  x20  x21  x23  x24  x26  x27  x29  x32
    // y2   .    .    .    BR2  .    .    .    .    .    .    .    .    .    .    .    .    .
    // y4   WS1  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .
    // y5   .    .    .    .    CA2  .    .    .    .    .    .    .    .    .    .    .    .
    // y6   .    .    .    .    .    .    .    .    CS1  .    .    .    .    GM2  .    .    MO4
    // y9   .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    CS1
    // y11  .    .    .    .    .    .    .    .    .    .    .    EM1  .    .    .    .    .
    // y15  .    .    .    .    CA1  .    .    .    .    .    .    .    .    HQ5  .    .    ST4
    // y16  CA3  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .
    // y20  .    .    .    .    .    LA2  .    .    .    .    .    .    MO5  .    .    .    .
    // y21  .    CF1  .    .    .    .    .    ST5  .    .    .    .    .    .    .    CS3  .
    // y22  .    .    .    .    .    .    .    .    .    .    .    .    GM1  .    .    .    .
    // y23  .    .    .    .    .    .    .    .    .    .    ST4  .    .    .    .    .    .
    // y25  .    .    .    .    .    .    ST4  .    .    ES2  .    .    .    .    .    .    .
    // y28  .    .    .    .    .    .    .    .    .    .    .    .    .    .    CF1  .    .
    // y29  .    .    CP2  .    .    .    AD3  .    .    .    .    .    .    .    .    .    .
    // y30  .    .    .    .    .    .    .    .    .    .    .    .    WS1  .    .    .    .
    // y33  CA5  .    .    .    .    .    .    .    .    .    .    .    .    .    .    .    .
    buildings: [{ type: 'hq', x: 26, y: 15, level: 5 }, { type: 'emeraldMine', x: 23, y: 11, level: 1 }, { type: 'emeraldStore', x: 20, y: 25, level: 2 }, { type: 'goldMine', x: 24, y: 22, level: 1 }, { type: 'goldMine', x: 26, y: 6, level: 2 }, { type: 'chickenFarm', x: 4, y: 21, level: 1 }, { type: 'chickenFarm', x: 27, y: 28, level: 1 }, { type: 'chickenStore', x: 32, y: 9, level: 1 }, { type: 'chickenStore', x: 16, y: 6, level: 1 }, { type: 'chickenStore', x: 29, y: 21, level: 3 }, { type: 'aerialBarracks', x: 6, y: 2, level: 2 }, { type: 'camp', x: 5, y: 29, level: 2 }, { type: 'lab', x: 9, y: 20, level: 2 }, { type: 'workshop', x: 3, y: 4, level: 1 }, { type: 'workshop', x: 24, y: 30, level: 1 }, { type: 'cannon', x: 3, y: 33, level: 5 }, { type: 'cannon', x: 7, y: 15, level: 1 }, { type: 'cannon', x: 3, y: 16, level: 3 }, { type: 'cannon', x: 7, y: 5, level: 2 }, { type: 'sarbacaneTower', x: 11, y: 25, level: 4 }, { type: 'sarbacaneTower', x: 14, y: 21, level: 5 }, { type: 'sarbacaneTower', x: 21, y: 23, level: 4 }, { type: 'sarbacaneTower', x: 32, y: 15, level: 4 }, { type: 'mortar', x: 24, y: 20, level: 5 }, { type: 'mortar', x: 32, y: 6, level: 4 }, { type: 'airDefense', x: 11, y: 29, level: 3 }],
  },
  {
    id: 'h5-6', hut: 5, name: 'RageQuitPro', loot: { gold: 11348, chicken: 28795 },
    // grille (ligne = y, colonne = x)
    //      x1   x8   x9   x13  x14  x15  x18  x23  x26  x27  x28  x29
    // y1   .    GS2  .    .    .    .    .    .    .    .    .    .
    // y8   .    .    .    .    .    .    .    .    ES2  .    .    .
    // y10  .    .    .    .    .    TB3  .    .    .    .    .    .
    // y11  .    .    .    WS1  .    .    .    .    .    .    .    .
    // y12  .    .    .    .    .    .    .    TB2  .    .    .    CA2
    // y15  .    .    .    GS2  .    .    .    .    .    AD3  .    .
    // y17  CF1  .    .    .    .    .    .    .    .    .    CA5  .
    // y21  .    .    .    .    .    .    ST2  .    .    .    .    .
    // y24  .    .    .    .    .    .    .    .    HQ5  .    .    .
    // y26  .    .    AD2  .    .    .    .    .    .    .    .    .
    // y27  .    .    .    .    GM2  .    .    .    .    .    .    .
    // y28  CS3  .    .    .    .    .    .    .    .    .    .    .
    buildings: [{ type: 'hq', x: 26, y: 24, level: 5 }, { type: 'emeraldStore', x: 26, y: 8, level: 2 }, { type: 'goldMine', x: 14, y: 27, level: 2 }, { type: 'chickenFarm', x: 1, y: 17, level: 1 }, { type: 'goldStore', x: 8, y: 1, level: 2 }, { type: 'goldStore', x: 13, y: 15, level: 2 }, { type: 'chickenStore', x: 1, y: 28, level: 3 }, { type: 'workshop', x: 13, y: 11, level: 1 }, { type: 'cannon', x: 28, y: 17, level: 5 }, { type: 'cannon', x: 29, y: 12, level: 2 }, { type: 'sarbacaneTower', x: 18, y: 21, level: 2 }, { type: 'airDefense', x: 27, y: 15, level: 3 }, { type: 'airDefense', x: 9, y: 26, level: 2 }, { type: 'bombTower', x: 15, y: 10, level: 3 }, { type: 'bombTower', x: 23, y: 12, level: 2 }],
  },
  {
    id: 'h5-7', hut: 5, name: 'PlatineEnRêve', loot: { gold: 13943, chicken: 49992 },
    // grille (ligne = y, colonne = x)
    //      x6   x8   x9   x11  x12  x14  x15  x17  x19  x22  x23  x24  x27  x30  x33
    // y1   .    .    .    .    .    .    GM4  .    .    .    .    .    .    .    CS3
    // y5   .    CP3  .    .    .    .    .    .    .    .    .    .    .    .    .
    // y6   .    .    .    .    .    .    .    .    .    .    .    .    .    ST2  .
    // y9   .    .    .    .    .    .    .    .    .    BR2  .    .    .    .    .
    // y14  .    .    .    .    .    .    .    .    .    .    .    HQ5  .    .    .
    // y15  .    .    .    .    .    .    .    .    .    .    .    .    CF3  .    .
    // y18  .    .    .    .    .    .    .    .    .    .    .    BA2  .    .    .
    // y19  .    .    .    .    ES2  .    .    .    .    .    .    .    .    .    .
    // y20  .    .    .    .    .    ST3  .    .    .    .    .    .    .    .    .
    // y22  .    .    BN1  .    .    .    .    .    .    .    .    .    .    .    .
    // y23  .    .    .    .    .    .    .    CP3  .    .    .    .    .    .    .
    // y26  .    .    .    CF5  .    .    .    .    .    .    .    .    .    .    .
    // y27  .    .    .    .    .    .    .    .    .    .    GS4  .    .    .    .
    // y29  GS1  .    .    .    .    .    .    .    .    .    .    .    .    .    .
    // y32  .    .    .    .    .    .    .    .    MO2  .    .    .    .    .    .
    buildings: [{ type: 'hq', x: 24, y: 14, level: 5 }, { type: 'emeraldStore', x: 12, y: 19, level: 2 }, { type: 'goldMine', x: 15, y: 1, level: 4 }, { type: 'chickenFarm', x: 11, y: 26, level: 5 }, { type: 'chickenFarm', x: 27, y: 15, level: 3 }, { type: 'goldStore', x: 23, y: 27, level: 4 }, { type: 'goldStore', x: 6, y: 29, level: 1 }, { type: 'chickenStore', x: 33, y: 1, level: 3 }, { type: 'barracks', x: 24, y: 18, level: 2 }, { type: 'aerialBarracks', x: 22, y: 9, level: 2 }, { type: 'necroBarracks', x: 9, y: 22, level: 1 }, { type: 'camp', x: 17, y: 23, level: 3 }, { type: 'camp', x: 8, y: 5, level: 3 }, { type: 'sarbacaneTower', x: 14, y: 20, level: 3 }, { type: 'sarbacaneTower', x: 30, y: 6, level: 2 }, { type: 'mortar', x: 19, y: 32, level: 2 }],
  },
  {
    id: 'h5-8', hut: 5, name: 'DurAuMal', loot: { gold: 48684, chicken: 32282 },
    // grille (ligne = y, colonne = x)
    //      x2   x3   x5   x6   x7   x9   x10  x11  x15  x16  x17  x18  x19  x24  x30  x31
    // y1   .    .    .    .    .    .    .    .    .    .    .    .    CP5  .    .    .
    // y6   .    HQ5  .    .    GM4  .    .    WS1  .    .    .    .    .    .    .    BA2
    // y12  BR1  .    .    .    ST5  .    .    .    .    .    .    .    .    .    .    .
    // y13  .    .    ES1  .    .    .    .    .    .    .    .    .    .    .    .    .
    // y14  .    .    .    .    .    .    CP2  .    .    .    .    .    .    .    .    .
    // y16  .    .    .    .    .    .    .    .    .    .    .    GM4  .    .    .    .
    // y17  .    .    .    .    .    .    .    .    .    .    .    .    .    CP5  .    .
    // y25  .    .    .    GM2  .    .    .    .    LA1  .    .    .    .    .    .    .
    // y27  .    GS2  .    .    AD5  .    .    .    .    .    .    .    .    .    .    .
    // y29  .    .    .    .    .    .    .    .    .    .    GM5  .    .    .    CA3  .
    // y33  .    .    .    .    .    MO2  .    .    .    WS1  .    .    .    .    .    .
    buildings: [{ type: 'hq', x: 3, y: 6, level: 5 }, { type: 'emeraldStore', x: 5, y: 13, level: 1 }, { type: 'goldMine', x: 18, y: 16, level: 4 }, { type: 'goldMine', x: 6, y: 25, level: 2 }, { type: 'goldMine', x: 17, y: 29, level: 5 }, { type: 'goldMine', x: 7, y: 6, level: 4 }, { type: 'goldStore', x: 3, y: 27, level: 2 }, { type: 'barracks', x: 31, y: 6, level: 2 }, { type: 'aerialBarracks', x: 2, y: 12, level: 1 }, { type: 'camp', x: 24, y: 17, level: 5 }, { type: 'camp', x: 19, y: 1, level: 5 }, { type: 'camp', x: 10, y: 14, level: 2 }, { type: 'lab', x: 15, y: 25, level: 1 }, { type: 'workshop', x: 11, y: 6, level: 1 }, { type: 'workshop', x: 16, y: 33, level: 1 }, { type: 'cannon', x: 30, y: 29, level: 3 }, { type: 'sarbacaneTower', x: 7, y: 12, level: 5 }, { type: 'mortar', x: 9, y: 33, level: 2 }, { type: 'airDefense', x: 7, y: 27, level: 5 }],
  },



].map(b => ({ ...b, buildings: centred(b.buildings) }));

export function fmtCost(c: Cost): string {
  return [c.gold && `${c.gold} or`, c.chicken && `${c.chicken} poulet${c.chicken > 1 ? 's' : ''}`, c.emerald && `${c.emerald} émeraude${c.emerald > 1 ? 's' : ''}`].filter(Boolean).join(' + ') || 'gratuit';
}

export const troopMaxLevel = (kind: string) => TROOPS[kind].maxLevel ?? TROOPS[kind].levels.length;
