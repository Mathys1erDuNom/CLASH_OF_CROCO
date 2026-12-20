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
  // grille Campement gobelin (camp) : x colonnes, y lignes, de x13 à x22, y14 à y20
  //    13 14 15 16 17 18 19 20 21 22
  // 14  .  .  .  . CA CA  .  .  .  .
  // 15  .  .  .  . CA CA  .  .  .  .
  // 16  .  .  .  .  .  .  .  .  .  .
  // 17  .  .  .  .  .  .  .  .  .  .
  // 18 GM GM  .  . HQ HQ HQ  . CF CF
  // 19 GM GM  .  . HQ HQ HQ  . CF CF
  // 20  .  .  .  . HQ HQ HQ  .  .  .
  {
    id: 'camp', hut: 1, name: 'Campement gobelin', loot: { gold: 300, chicken: 300 },
    buildings: [
      { type: 'hq', x: 9, y: 9 }, { type: 'goldMine', x: 5, y: 9 }, { type: 'chickenFarm', x: 13, y: 9 },
      { type: 'cannon', x: 9, y: 5 }, 
    ],
  },
  // grille Fort des Verrues (fort) : x colonnes, y lignes, de x13 à x21, y13 à y21
  //    13 14 15 16 17 18 19 20 21
  // 13 CA CA  . CF CF  .  . ST ST
  // 14 CA CA  . CF CF  .  . ST ST
  // 15  .  .  .  .  .  .  .  .  .
  // 16  .  .  . HQ HQ HQ  . BA BA
  // 17  .  .  . HQ HQ HQ  . BA BA
  // 18  .  .  . HQ HQ HQ  .  .  .
  // 19  .  .  .  .  .  .  .  .  .
  // 20 GM GM  . GM GM  .  . CA CA
  // 21 GM GM  . GM GM  .  . CA CA
  {
    id: 'fort', hut: 2, name: 'Fort des Verrues', loot: { gold: 700, chicken: 600 },
    buildings: [
      { type: 'hq', x: 9, y: 9, level: 2 }, { type: 'cannon', x: 6, y: 6, level: 2 }, { type: 'cannon', x: 13, y: 13 },
      { type: 'sarbacaneTower', x: 13, y: 6, level: 2 }, { type: 'goldMine', x: 6, y: 13 }, { type: 'goldMine', x: 9, y: 13 },
      { type: 'chickenFarm', x: 9, y: 6 }, { type: 'barracks', x: 13, y: 9 }, 
    ],
  },
  // grille Citadelle du Roi Gobelin (citadel) : x colonnes, y lignes, de x10 à x24, y12 à y23
  //    10 11 12 13 14 15 16 17 18 19 20 21 22 23 24
  // 12  .  .  .  .  .  . GM GM  .  .  .  .  . AD AD
  // 13  .  .  .  .  .  . GM GM  .  .  .  .  . AD AD
  // 14  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .
  // 15  .  .  . ST ST  . CA CA  .  . ST ST  .  .  .
  // 16  .  .  . ST ST  . CA CA  .  . ST ST  .  .  .
  // 17  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .
  // 18 CF CF  . CA CA  . HQ HQ HQ  . CA CA  . CF CF
  // 19 CF CF  . CA CA  . HQ HQ HQ  . CA CA  . CF CF
  // 20  .  .  .  .  .  . HQ HQ HQ  .  .  .  .  .  .
  // 21  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .
  // 22  .  .  . ST ST  . GM GM  .  .  .  .  .  .  .
  // 23  .  .  . ST ST  . GM GM  .  .  .  .  .  .  .
  {
    id: 'citadel', hut: 3, name: 'Citadelle du Roi Gobelin', loot: { gold: 1500, chicken: 1400 },
    buildings: [
      { type: 'hq', x: 9, y: 9, level: 3 }, { type: 'cannon', x: 6, y: 9, level: 3 }, { type: 'cannon', x: 13, y: 9, level: 3 },
      { type: 'cannon', x: 9, y: 6, level: 2 }, { type: 'sarbacaneTower', x: 6, y: 6, level: 2 }, { type: 'sarbacaneTower', x: 13, y: 6, level: 2 },
      { type: 'sarbacaneTower', x: 6, y: 13, level: 3 }, { type: 'goldMine', x: 9, y: 13, level: 3 },
      { type: 'chickenFarm', x: 3, y: 9, level: 2 }, { type: 'chickenFarm', x: 16, y: 9, level: 2 }, { type: 'goldMine', x: 9, y: 3, level: 2 }, { type: 'airDefense', x: 16, y: 3, level: 2 },
    ],
  },
  // grille Marais Maudit (swamp) : x colonnes, y lignes, de x9 à x25, y9 à y25
  //     9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25
  //  9 GM GM  .  .  .  .  .  .  .  .  .  .  .  .  . CF CF
  // 10 GM GM  .  .  .  .  .  .  .  .  .  .  .  .  . CF CF
  // 11  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .
  // 12  .  .  . CA CA  .  . ST ST  .  .  . CA CA  .  .  .
  // 13  .  .  . CA CA  .  . ST ST  . BA BA CA CA  .  .  .
  // 14  .  .  .  .  . AD AD  .  .  . BA BA  .  .  .  .  .
  // 15  .  .  .  .  . AD AD  .  .  .  .  .  .  .  .  .  .
  // 16  .  .  . ST ST  .  . HQ HQ HQ  .  . ST ST  .  .  .
  // 17  .  .  . ST ST  .  . HQ HQ HQ  .  . ST ST  .  .  .
  // 18  .  .  .  .  .  .  . HQ HQ HQ  .  .  .  .  .  .  .
  // 19  .  .  .  . LA LA  .  .  .  . AD AD  .  .  .  .  .
  // 20  .  .  .  . LA LA  .  .  .  . AD AD  .  .  .  .  .
  // 21  .  .  . CA CA  .  . ST ST  .  .  . CA CA  .  .  .
  // 22  .  .  . CA CA  .  . ST ST  .  .  . CA CA  .  .  .
  // 23  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .
  // 24 CF CF  .  .  .  .  .  .  .  .  .  .  .  .  . GM GM
  // 25 CF CF  .  .  .  .  .  .  .  .  .  .  .  .  . GM GM
  {
    id: 'swamp', hut: 4, name: 'Marais Maudit', loot: { gold: 2500, chicken: 2200 },
    buildings: [{ type: 'hq', x: 9, y: 9, level: 4 }, { type: 'cannon', x: 5, y: 5, level: 3 }, { type: 'cannon', x: 14, y: 5, level: 3 }, { type: 'cannon', x: 5, y: 14, level: 3 }, { type: 'cannon', x: 14, y: 14, level: 3 }, { type: 'sarbacaneTower', x: 9, y: 5, level: 3 }, { type: 'sarbacaneTower', x: 9, y: 14, level: 2 }, { type: 'sarbacaneTower', x: 5, y: 9, level: 2 }, { type: 'sarbacaneTower', x: 14, y: 9, level: 3 }, { type: 'airDefense', x: 7, y: 7, level: 2 }, { type: 'airDefense', x: 12, y: 12, level: 2 }, { type: 'barracks', x: 12, y: 6, level: 3 }, { type: 'lab', x: 6, y: 12, level: 2 }, { type: 'goldMine', x: 2, y: 2, level: 3 }, { type: 'goldMine', x: 17, y: 17, level: 3 }, { type: 'chickenFarm', x: 17, y: 2, level: 3 }, { type: 'chickenFarm', x: 2, y: 17, level: 3 }],
  },
  // grille Trône du Roi Gobelin Suprême (throne) : x colonnes, y lignes, de x9 à x26, y9 à y26
  //     9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26
  //  9 GM GM  .  .  .  .  .  . BA BA  .  .  .  .  .  . GM GM
  // 10 GM GM  .  .  .  .  .  . BA BA  .  .  .  .  .  . GM GM
  // 11  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .
  // 12  .  .  . ST ST  .  .  .  .  .  .  .  . ST ST  .  .  .
  // 13  .  .  . ST ST  .  .  .  .  .  .  .  . ST ST  .  .  .
  // 14  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .
  // 15  .  .  .  .  .  . CA CA  .  .  . CA CA  .  .  .  .  .
  // 16  .  .  .  .  .  . CA CA  .  .  . CA CA  .  .  .  .  .
  // 17  .  .  .  .  .  . AD AD HQ HQ HQ AD AD  .  .  .  .  .
  // 18  .  .  .  .  .  . AD AD HQ HQ HQ AD AD  .  .  .  .  .
  // 19  .  .  .  .  .  .  .  . HQ HQ HQ  .  .  .  .  .  .  .
  // 20  .  .  .  .  .  . CA CA  .  .  . CA CA  .  .  .  .  .
  // 21  .  .  .  .  .  . CA CA  .  .  . CA CA  .  .  .  .  .
  // 22  .  .  . ST ST  .  .  .  .  .  .  .  . ST ST  .  .  .
  // 23  .  .  . ST ST  .  .  .  .  .  .  .  . ST ST  .  .  .
  // 24  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .
  // 25 CF CF  .  .  .  .  .  . LA LA  .  .  .  .  .  . CF CF
  // 26 CF CF  .  .  .  .  .  . LA LA  .  .  .  .  .  . CF CF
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
  
  // grille Ruisseau des Roseaux (h1-0) : x colonnes, y lignes, de x14 à x20, y14 à y21
  //    14 15 16 17 18 19 20
  // 14  .  . CF CF  .  .  .
  // 15  .  . CF CF CP CP CP
  // 16 BA BA GM GM CP CP CP
  // 17 BA BA GM GM CP CP CP
  // 18 LA LA CS CS HQ HQ HQ
  // 19 LA LA CS CS HQ HQ HQ
  // 20  .  . GS GS HQ HQ HQ
  // 21  .  . GS GS  .  .  .
  {
    id: 'h1-0', hut: 1, name: 'Ruisseau des Roseaux', loot: { gold: 700, chicken: 900 },
    buildings: [
                { type: 'chickenFarm', x: 16, y: 12 },
                { type: 'camp', x: 18, y: 13 },
                { type: 'goldMine', x: 16, y: 14 },
                { type: 'barracks', x: 14, y: 14 },
                { type: 'chickenStore', x: 16, y: 16 },
                { type: 'lab', x: 14, y: 16 }, { type: 'hq', x: 18, y: 16 },
                { type: 'goldStore', x: 16, y: 18 },
              ],
  },
  // grille Marais Tranquille (h1-1) : x colonnes, y lignes, de x14 à x20, y13 à y21
  //    14 15 16 17 18 19 20
  // 13  .  . GM GM  .  .  .
  // 14  .  . GM GM  .  .  .
  // 15  .  . BA BA  .  .  .
  // 16  .  . BA BA HQ HQ HQ
  // 17  .  . CA CA HQ HQ HQ
  // 18 CF CF CA CA HQ HQ HQ
  // 19 CF CF CP CP CP  .  .
  // 20 GS GS CP CP CP  .  .
  // 21 GS GS CP CP CP  .  .
  {
    id: 'h1-1', hut: 1, name: 'Marais Tranquille', loot: { gold: 500, chicken: 850 },
    buildings: [
                { type: 'goldMine', x: 19, y: 9 },
                { type: 'barracks', x: 19, y: 11 },
                { type: 'hq', x: 21, y: 12 },
                { type: 'cannon', x: 19, y: 13 },
                { type: 'goldStore', x: 17, y: 16 }, { type: 'camp', x: 19, y: 15 },
                { type: 'chickenFarm', x: 17, y: 14 },
              ],
  },
  // grille Nid de Joncs (h1-2) : x colonnes, y lignes, de x14 à x20, y14 à y21
  //    14 15 16 17 18 19 20
  // 14  .  . CP CP CP  .  .
  // 15 GS GS CP CP CP BA BA
  // 16 GS GS CP CP CP BA BA
  // 17 CS CS HQ HQ HQ LA LA
  // 18 CS CS HQ HQ HQ LA LA
  // 19 GM GM HQ HQ HQ  .  .
  // 20 GM GM CA CA  .  .  .
  // 21  .  . CA CA  .  .  .
  {
    id: 'h1-2', hut: 1, name: 'Nid de Joncs', loot: { gold: 700, chicken: 1050 },
    buildings: [
                { type: 'goldStore', x: 17, y: 15 },
                { type: 'barracks', x: 22, y: 15 },
                { type: 'camp', x: 19, y: 14 },
                { type: 'hq', x: 19, y: 17 },
                { type: 'lab', x: 22, y: 17 },
                { type: 'chickenStore', x: 17, y: 17 },
                { type: 'cannon', x: 19, y: 20 },
                { type: 'goldMine', x: 17, y: 19 },
              ],
  },
  // grille Bassin Vert (h1-3) : x colonnes, y lignes, de x13 à x21, y13 à y21
  //    13 14 15 16 17 18 19 20 21
  // 13  .  .  .  . CF CF  .  .  .
  // 14  .  .  .  . CF CF  .  .  .
  // 15  .  . LA LA WS WS  .  .  .
  // 16  .  . LA LA WS WS  .  .  .
  // 17 CP CP CP CA CA CS CS BA BA
  // 18 CP CP CP CA CA CS CS BA BA
  // 19 CP CP CP  . GS GS HQ HQ HQ
  // 20  .  .  .  . GS GS HQ HQ HQ
  // 21  .  .  .  .  .  . HQ HQ HQ
  {
    id: 'h1-3', hut: 1, name: 'Bassin Vert', loot: { gold: 400, chicken: 500 },
    buildings: [
                { type: 'chickenFarm', x: 14, y: 14 },
                { type: 'lab', x: 12, y: 16 },
                { type: 'workshop', x: 14, y: 16 },
                { type: 'camp', x: 10, y: 18 }, { type: 'barracks', x: 17, y: 18 },
                { type: 'cannon', x: 13, y: 18 },
                { type: 'chickenStore', x: 15, y: 18 },
                { type: 'goldStore', x: 14, y: 20 },
                { type: 'hq', x: 16, y: 20 },
              ],
  },
  // grille Île aux Crocs (h1-4) : x colonnes, y lignes, de x14 à x20, y12 à y22
  //    14 15 16 17 18 19 20
  // 12  .  . CF CF  .  .  .
  // 13  .  . CF CF  .  .  .
  // 14  .  . BA BA  .  .  .
  // 15  .  . BA BA  .  .  .
  // 16 GM GM CS CS CA CA  .
  // 17 GM GM CS CS CA CA  .
  // 18  . CP CP CP WS WS  .
  // 19  . CP CP CP WS WS  .
  // 20  . CP CP CP HQ HQ HQ
  // 21  .  .  .  . HQ HQ HQ
  // 22  .  .  .  . HQ HQ HQ
  {
    id: 'h1-4', hut: 1, name: 'Île aux Crocs', loot: { gold: 300, chicken: 250 },
    buildings: [
                { type: 'chickenFarm', x: 13, y: 12 },
                { type: 'goldMine', x: 11, y: 16 },
                { type: 'cannon', x: 15, y: 16 },
                { type: 'barracks', x: 13, y: 14 },
                { type: 'camp', x: 12, y: 18 },
                { type: 'chickenStore', x: 13, y: 16 },
                { type: 'hq', x: 15, y: 20 },
                { type: 'workshop', x: 15, y: 18 },
              ],
  },
  // grille Berge Boueuse (h1-5) : x colonnes, y lignes, de x13 à x21, y14 à y20
  //    13 14 15 16 17 18 19 20 21
  // 14  .  .  .  . CP CP CP  .  .
  // 15  .  . LA LA CP CP CP  .  .
  // 16  .  . LA LA CP CP CP WS WS
  // 17 CA CA CF CF HQ HQ HQ WS WS
  // 18 CA CA CF CF HQ HQ HQ BA BA
  // 19  .  . GM GM HQ HQ HQ BA BA
  // 20  .  . GM GM  .  .  .  .  .
  {
    id: 'h1-5', hut: 1, name: 'Berge Boueuse', loot: { gold: 250, chicken: 500 },
    buildings: [
                { type: 'workshop', x: 14, y: 21 },
                { type: 'lab', x: 9, y: 20 },
                { type: 'camp', x: 11, y: 19 },
                { type: 'chickenFarm', x: 9, y: 22 },
                { type: 'hq', x: 11, y: 22 },
                { type: 'goldMine', x: 9, y: 24 },
                { type: 'barracks', x: 14, y: 23 },
                { type: 'cannon', x: 7, y: 22 },
              ],
  },
  // grille Cabane des Lianes (h1-6) : x colonnes, y lignes, de x13 à x22, y15 à y20
  //    13 14 15 16 17 18 19 20 21 22
  // 15  . GS GS GM GM  .  .  .  .  .
  // 16  . GS GS GM GM  .  .  .  .  .
  // 17 CP CP CP CS CS BA BA HQ HQ HQ
  // 18 CP CP CP CS CS BA BA HQ HQ HQ
  // 19 CP CP CP LA LA  .  . HQ HQ HQ
  // 20  .  .  . LA LA  .  .  .  .  .
  {
    id: 'h1-6', hut: 1, name: 'Cabane des Lianes', loot: { gold: 1100, chicken: 650 },
    buildings: [
                { type: 'goldStore', x: 17, y: 14 },
                { type: 'goldMine', x: 19, y: 14 },
                { type: 'barracks', x: 21, y: 16 },
                { type: 'chickenStore', x: 19, y: 16 },
                { type: 'hq', x: 23, y: 16 },
                { type: 'lab', x: 19, y: 18 },
                { type: 'camp', x: 16, y: 16 },
              ],
  },
  // grille Roselière Dorée (h1-7) : x colonnes, y lignes, de x14 à x20, y13 à y22
  //    14 15 16 17 18 19 20
  // 13  .  .  .  . HQ HQ HQ
  // 14  .  . BA BA HQ HQ HQ
  // 15  .  . BA BA HQ HQ HQ
  // 16  . GM GM LA LA CF CF
  // 17  . GM GM LA LA CF CF
  // 18 GS GS CP CP CP  .  .
  // 19 GS GS CP CP CP  .  .
  // 20  .  . CP CP CP  .  .
  // 21  .  . CS CS  .  .  .
  // 22  .  . CS CS  .  .  .
  {
    id: 'h1-7', hut: 1, name: 'Roselière Dorée', loot: { gold: 1000, chicken: 450 },
    buildings: [
                { type: 'hq', x: 15, y: 11 },
                { type: 'barracks', x: 13, y: 12 },
                { type: 'goldMine', x: 12, y: 14 },
                { type: 'lab', x: 14, y: 14 },
                { type: 'chickenFarm', x: 16, y: 14 },
                { type: 'camp', x: 13, y: 16 },
                { type: 'chickenStore', x: 13, y: 19 },
                { type: 'goldStore', x: 11, y: 16 },
              ],
  },
  // grille Le Grand Croq (h1-8) : x colonnes, y lignes, de x13 à x21, y14 à y21
  //    13 14 15 16 17 18 19 20 21
  // 14 GS GS CA CA CS CS  .  .  .
  // 15 GS GS CA CA CS CS  .  .  .
  // 16 CF CF HQ HQ HQ GM GM LA LA
  // 17 CF CF HQ HQ HQ GM GM LA LA
  // 18  .  . HQ HQ HQ BA BA  .  .
  // 19 CP CP CP ST ST BA BA  .  .
  // 20 CP CP CP ST ST WS WS  .  .
  // 21 CP CP CP  .  . WS WS  .  .
  {
    id: 'h1-8', hut: 1, name: 'Le Grand Croq', loot: { gold: 1200, chicken: 1200 },
    buildings: [
                { type: 'goldStore', x: 21, y: 7 }, { type: 'cannon', x: 23, y: 7 }, { type: 'chickenStore', x: 25, y: 7 },
                { type: 'chickenFarm', x: 21, y: 9 }, { type: 'hq', x: 23, y: 9 }, { type: 'goldMine', x: 26, y: 9 }, { type: 'lab', x: 28, y: 9 },
                { type: 'camp', x: 21, y: 12 }, { type: 'sarbacaneTower', x: 24, y: 12 }, { type: 'barracks', x: 26, y: 11 }, { type: 'workshop', x: 26, y: 13 },
              ],
  },
  
  /////////////////////////////////////
  /////////////////////////////////////
  /////////////////////////////////////
  ///            HDV2
  /////////////////////////////////////
  /////////////////////////////////////
  /////////////////////////////////////

  // grille Fort du Croco Calme (h2-0) : x colonnes, y lignes, de x13 à x21, y11 à y24
  //    13 14 15 16 17 18 19 20 21
  // 11  .  .  .  . BA BA  .  .  .
  // 12  .  .  .  . BA BA CF CF  .
  // 13  .  .  .  . CA CA CF CF  .
  // 14  .  . CS CS CA CA  . CS CS
  // 15  .  . CS CS HQ HQ HQ CS CS
  // 16 CF CF ST ST HQ HQ HQ ST ST
  // 17 CF CF ST ST HQ HQ HQ ST ST
  // 18  .  . GS GS CA CA GS GS  .
  // 19  .  . GS GS CA CA GS GS  .
  // 20  .  . GM GM CP CP CP GM GM
  // 21  .  . GM GM CP CP CP GM GM
  // 22  .  . WS WS CP CP CP  .  .
  // 23  .  . WS WS LA LA  .  .  .
  // 24  .  .  .  . LA LA  .  .  .
  {
    id: 'h2-0', hut: 2, name: 'Fort du Croco Calme', loot: { gold: 5800, chicken: 5800 },
    buildings: [
                { type: 'chickenFarm', x: 9, y: 14, level: 2 }, { type: 'barracks', x: 13, y: 9, level: 2 }, { type: 'chickenFarm', x: 15, y: 10, level: 2 },
                { type: 'chickenStore', x: 11, y: 12, level: 2 }, { type: 'cannon', x: 13, y: 11, level: 2 }, { type: 'chickenStore', x: 16, y: 12, level: 2 },
                { type: 'sarbacaneTower', x: 11, y: 14, level: 2 }, { type: 'hq', x: 13, y: 13 }, { type: 'sarbacaneTower', x: 16, y: 14, level: 2 },
                { type: 'goldStore', x: 11, y: 16, level: 2 }, { type: 'cannon', x: 13, y: 16, level: 2 }, { type: 'goldStore', x: 15, y: 16, level: 2 },
                { type: 'goldMine', x: 11, y: 18, level: 2 }, { type: 'camp', x: 13, y: 18, level: 2 }, { type: 'goldMine', x: 16, y: 18, level: 2 },
                { type: 'workshop', x: 11, y: 20, level: 2 }, { type: 'lab', x: 13, y: 21, level: 2 },
              ],
  },
  // grille Mamba Le petit (h2-1) : x colonnes, y lignes, de x13 à x21, y11 à y24
  //    13 14 15 16 17 18 19 20 21
  // 11  .  .  .  . BA BA  .  .  .
  // 12  .  .  .  . BA BA CA CA  .
  // 13  .  .  .  . ST ST CA CA  .
  // 14  .  . CS CS ST ST  . CS CS
  // 15  .  . CS CS HQ HQ HQ CS CS
  // 16 GM GM ST ST HQ HQ HQ CA CA
  // 17 GM GM ST ST HQ HQ HQ CA CA
  // 18  .  . GS GS CF CF GS GS  .
  // 19  .  . GS GS CF CF GS GS  .
  // 20  .  . WS WS LA LA GM GM  .
  // 21  .  . WS WS LA LA GM GM  .
  // 22  .  . CF CF CP CP CP  .  .
  // 23  .  . CF CF CP CP CP  .  .
  // 24  .  .  .  . CP CP CP  .  .
  {
    id: 'h2-1', hut: 2, name: 'Mamba Le petit', loot: { gold: 4300, chicken: 5100 },
    buildings: [
                { type: 'goldMine', x: 9, y: 14, level: 2 }, { type: 'barracks', x: 13, y: 9, level: 2 }, { type: 'cannon', x: 15, y: 10, level: 2 },
                { type: 'chickenStore', x: 11, y: 12, level: 2 }, { type: 'sarbacaneTower', x: 13, y: 11, level: 2 }, { type: 'chickenStore', x: 16, y: 12, level: 2 },
                { type: 'sarbacaneTower', x: 11, y: 14, level: 2 }, { type: 'hq', x: 13, y: 13 }, { type: 'cannon', x: 16, y: 14, level: 2 },
                { type: 'goldStore', x: 11, y: 16, level: 2 }, { type: 'chickenFarm', x: 13, y: 16, level: 2 }, { type: 'goldStore', x: 15, y: 16, level: 2 },
                { type: 'workshop', x: 11, y: 18, level: 2 }, { type: 'lab', x: 13, y: 18, level: 2 }, { type: 'goldMine', x: 15, y: 18, level: 2 },
                { type: 'chickenFarm', x: 11, y: 20, level: 2 }, { type: 'camp', x: 13, y: 20, level: 2 },
              ],
  },
  // grille Prodige de la religion (h2-2) : x colonnes, y lignes, de x14 à x20, y14 à y20
  //    14 15 16 17 18 19 20
  // 14 CF CF ST ST CS CS  .
  // 15 CF CF ST ST CS CS  .
  // 16 CA CA HQ HQ HQ CA CA
  // 17 CA CA HQ HQ HQ CA CA
  // 18 GS GS HQ HQ HQ  .  .
  // 19 GS GS ST ST GM GM  .
  // 20  .  . ST ST GM GM  .
  {
    id: 'h2-2', hut: 2, name: 'Prodige de la religion', loot: { gold: 2900, chicken: 2900 },
    buildings: [
                { type: 'chickenFarm', x: 11, y: 11, level: 2 }, { type: 'sarbacaneTower', x: 13, y: 11, level: 2 }, { type: 'chickenStore', x: 15, y: 11, level: 2 },
                { type: 'cannon', x: 11, y: 13, level: 2 }, { type: 'hq', x: 13, y: 13 }, { type: 'cannon', x: 16, y: 13, level: 2 },
                { type: 'goldStore', x: 11, y: 15, level: 2 }, { type: 'sarbacaneTower', x: 13, y: 16, level: 2 }, { type: 'goldMine', x: 15, y: 16, level: 2 },
              ],
  },
  // grille SacréBoulard (h2-3) : x colonnes, y lignes, de x14 à x21, y12 à y23
  //    14 15 16 17 18 19 20 21
  // 12  .  .  . HQ HQ HQ  .  .
  // 13  .  .  . HQ HQ HQ  .  .
  // 14  .  .  . HQ HQ HQ  .  .
  // 15  . CF CF GM GM ST ST  .
  // 16  . CF CF GM GM ST ST  .
  // 17 ST ST CF CF GM GM GS GS
  // 18 ST ST CF CF GM GM GS GS
  // 19  .  . CP CP CP CP CP CP
  // 20  .  . CP CP CP CP CP CP
  // 21  .  . CP CP CP CP CP CP
  // 22  .  .  . GS GS CA CA  .
  // 23  .  .  . GS GS CA CA  .
  {
    id: 'h2-3', hut: 2, name: 'SacréBoulard', loot: { gold: 4500, chicken: 2850 },
    buildings: [
                { type: 'chickenFarm', x: 12, y: 12, level: 2 }, { type: 'hq', x: 14, y: 9, level: 2 },
                { type: 'goldMine', x: 14, y: 12, level: 1 }, { type: 'sarbacaneTower', x: 16, y: 12, level: 1 },
                { type: 'chickenFarm', x: 13, y: 14, level: 1 }, { type: 'goldMine', x: 15, y: 14, level: 2 },
                { type: 'camp', x: 16, y: 16, level: 2 }, { type: 'goldStore', x: 17, y: 14, level: 1 },
                { type: 'camp', x: 13, y: 16, level: 1 },
                { type: 'cannon', x: 16, y: 19, level: 1 },
                { type: 'goldStore', x: 14, y: 19, level: 1 },
                { type: 'sarbacaneTower', x: 11, y: 14, level: 2 },
              ],
  },
  // grille PapyEnClaquettes (h2-4) : x colonnes, y lignes, de x10 à x24, y14 à y20
  //    10 11 12 13 14 15 16 17 18 19 20 21 22 23 24
  // 14  .  .  .  .  .  .  . LA LA WS WS ST ST  .  .
  // 15  .  .  .  .  .  .  . LA LA WS WS ST ST  .  .
  // 16 GM GM GM GM CP CP CP BA BA CP CP CP HQ HQ HQ
  // 17 GM GM GM GM CP CP CP BA BA CP CP CP HQ HQ HQ
  // 18  .  .  .  . CP CP CP ST ST CP CP CP HQ HQ HQ
  // 19  .  .  .  .  .  .  . ST ST GS GS  .  .  .  .
  // 20  .  .  .  .  .  .  .  .  . GS GS  .  .  .  .
  {
    id: 'h2-4', hut: 2, name: 'PapyEnClaquettes', loot: { gold: 2650, chicken: 1850 },
    buildings: [
                { type: 'lab', x: 14, y: 12, level: 1 },
                { type: 'workshop', x: 16, y: 12, level: 1 },
                { type: 'sarbacaneTower', x: 18, y: 12, level: 2 },
                { type: 'hq', x: 19, y: 14, level: 2 },
                { type: 'goldMine', x: 7, y: 14, level: 1 }, { type: 'goldMine', x: 9, y: 14, level: 2 }, { type: 'camp', x: 16, y: 14, level: 1 },
                { type: 'camp', x: 11, y: 14, level: 1 },
                { type: 'barracks', x: 14, y: 14, level: 2 },
                { type: 'goldStore', x: 16, y: 17, level: 2 },
                { type: 'sarbacaneTower', x: 14, y: 16, level: 2 },
              ],
  },
  // grille WiFiDuVoisin (h2-5) : x colonnes, y lignes, de x12 à x23, y13 à y21
  //    12 13 14 15 16 17 18 19 20 21 22 23
  // 13  .  .  .  .  . CS CS  .  .  .  .  .
  // 14  .  .  .  .  . CS CS CP CP CP  .  .
  // 15  .  .  . CF CF CA CA CP CP CP CA CA
  // 16  .  .  . CF CF CA CA CP CP CP CA CA
  // 17 CP CP CP BA BA HQ HQ HQ GM GM CS CS
  // 18 CP CP CP BA BA HQ HQ HQ GM GM CS CS
  // 19 CP CP CP ST ST HQ HQ HQ ST ST  .  .
  // 20  . GM GM ST ST  .  .  . ST ST  .  .
  // 21  . GM GM  .  .  .  .  .  .  .  .  .
  {
    id: 'h2-5', hut: 2, name: 'WiFiDuVoisin', loot: { gold: 2950, chicken: 2500 },
    buildings: [
                { type: 'chickenStore', x: 17, y: 14, level: 1 },
                { type: 'chickenFarm', x: 15, y: 16, level: 1 },
                { type: 'cannon', x: 17, y: 16, level: 1 }, { type: 'camp', x: 19, y: 15, level: 2 },
                { type: 'cannon', x: 22, y: 16, level: 2 },
                { type: 'camp', x: 12, y: 18, level: 2 }, { type: 'hq', x: 17, y: 18, level: 2 },
                { type: 'barracks', x: 15, y: 18, level: 1 },
                { type: 'sarbacaneTower', x: 15, y: 20, level: 1 }, { type: 'goldMine', x: 20, y: 18, level: 2 },
                { type: 'chickenStore', x: 22, y: 18, level: 2 },
                { type: 'sarbacaneTower', x: 20, y: 20, level: 1 },
                { type: 'goldMine', x: 13, y: 21, level: 1 },
              ],
  },
  // grille GravierPremium (h2-6) : x colonnes, y lignes, de x14 à x20, y14 à y21
  //    14 15 16 17 18 19 20
  // 14  .  .  . GM GM  .  .
  // 15 HQ HQ HQ GM GM  .  .
  // 16 HQ HQ HQ CF CF  .  .
  // 17 HQ HQ HQ CF CF  .  .
  // 18  . CF CF WS WS GS GS
  // 19  . CF CF WS WS GS GS
  // 20  . GM GM GS GS  .  .
  // 21  . GM GM GS GS  .  .
  {
    id: 'h2-6', hut: 2, name: 'GravierPremium', loot: { gold: 5000, chicken: 1350 },
    buildings: [
                { type: 'goldMine', x: 14, y: 14, level: 1 },
                { type: 'chickenFarm', x: 14, y: 16, level: 2 },
                { type: 'workshop', x: 14, y: 18, level: 1 },
                { type: 'hq', x: 11, y: 15, level: 2 },
                { type: 'chickenFarm', x: 12, y: 18, level: 2 },
                { type: 'goldStore', x: 14, y: 20, level: 2 },
                { type: 'goldStore', x: 16, y: 18, level: 2 },
                { type: 'goldMine', x: 12, y: 20, level: 1 },
              ],
  },
  // grille HeadshotAccidentel (h2-7) : x colonnes, y lignes, de x14 à x21, y13 à y22
  //    14 15 16 17 18 19 20 21
  // 13  .  . HQ HQ HQ  .  .  .
  // 14  .  . HQ HQ HQ CP CP CP
  // 15  .  . HQ HQ HQ CP CP CP
  // 16 CS CS GS GS  . CP CP CP
  // 17 CS CS GS GS CF CF  .  .
  // 18 CS CS CA CA CF CF  .  .
  // 19 CS CS CA CA  .  .  .  .
  // 20  .  . CP CP CP  .  .  .
  // 21  .  . CP CP CP  .  .  .
  // 22  .  . CP CP CP  .  .  .
  {
    id: 'h2-7', hut: 2, name: 'HeadshotAccidentel', loot: { gold: 2200, chicken: 4400 },
    buildings: [
                { type: 'camp', x: 21, y: 11, level: 2 },
                { type: 'hq', x: 18, y: 10, level: 2 },
                { type: 'chickenStore', x: 16, y: 13, level: 2 },
                { type: 'goldStore', x: 18, y: 13, level: 2 },
                { type: 'cannon', x: 18, y: 15, level: 2 }, { type: 'chickenFarm', x: 20, y: 14, level: 1 },
                { type: 'camp', x: 18, y: 17, level: 2 },
                { type: 'chickenStore', x: 16, y: 15, level: 2 },
              ],
  },
  // grille CrocoDil (h2-8) : x colonnes, y lignes, de x15 à x19, y14 à y20
  //    15 16 17 18 19
  // 14  .  . HQ HQ HQ
  // 15  .  . HQ HQ HQ
  // 16 CS CS HQ HQ HQ
  // 17 CS CS WS WS  .
  // 18 CA CA WS WS  .
  // 19 CA CA GM GM  .
  // 20  .  . GM GM  .
  {
    id: 'h2-8', hut: 2, name: 'CrocoDil', loot: { gold: 3450, chicken: 2650 },
    buildings: [
                { type: 'chickenStore', x: 16, y: 13, level: 1 },
                { type: 'hq', x: 18, y: 11, level: 2 },
                { type: 'workshop', x: 18, y: 14, level: 1 },
                { type: 'cannon', x: 16, y: 15, level: 1 },
                { type: 'goldMine', x: 18, y: 16, level: 1 },
              ],
  },


   /////////////////////////////////////
    /////////////////////////////////////
    /////////////////////////////////////
    ///            HDV3
    /////////////////////////////////////
    /////////////////////////////////////
    /////////////////////////////////////



  // grille Cité du Croco Vaillant (h3-0) : x colonnes, y lignes, de x12 à x22, y13 à y21
  //    12 13 14 15 16 17 18 19 20 21 22
  // 13  .  .  .  . GM GM  .  .  .  .  .
  // 14  .  .  .  . GM GM ST ST AD AD  .
  // 15  .  . ST ST CA CA ST ST AD AD  .
  // 16 CF CF ST ST CA CA  . CA CA CF CF
  // 17 CF CF CA CA HQ HQ HQ CA CA CF CF
  // 18  .  . CA CA HQ HQ HQ  .  .  .  .
  // 19  .  . ST ST HQ HQ HQ  .  .  .  .
  // 20  .  . ST ST  . GM GM  .  .  .  .
  // 21  .  .  .  .  . GM GM  .  .  .  .
  {
    id: 'h3-0', hut: 3, name: 'Cité du Croco Vaillant', loot: { gold: 1500, chicken: 1400 },
    buildings: [
                { type: 'goldMine', x: 9, y: 5, level: 2 }, { type: 'airDefense', x: 13, y: 6, level: 2 },
                { type: 'sarbacaneTower', x: 7, y: 7, level: 2 }, { type: 'cannon', x: 9, y: 7, level: 2 }, { type: 'sarbacaneTower', x: 11, y: 6, level: 2 },
                { type: 'chickenFarm', x: 5, y: 8, level: 2 }, { type: 'cannon', x: 7, y: 9, level: 3 }, { type: 'hq', x: 9, y: 9, level: 3 }, { type: 'cannon', x: 12, y: 8, level: 3 }, { type: 'chickenFarm', x: 14, y: 8, level: 2 },
                { type: 'sarbacaneTower', x: 7, y: 11, level: 3 }, { type: 'goldMine', x: 10, y: 12, level: 3 },
              ],
  },
  // grille Hameau des Joncs (h3-1) : x colonnes, y lignes, de x12 à x22, y13 à y21
  //    12 13 14 15 16 17 18 19 20 21 22
  // 13  .  .  .  .  . GM GM  .  .  .  .
  // 14  . AD AD ST ST GM GM  .  .  .  .
  // 15  . AD AD ST ST CA CA ST ST  .  .
  // 16 CF CF CA CA  . CA CA ST ST CF CF
  // 17 CF CF CA CA HQ HQ HQ CA CA CF CF
  // 18  .  .  .  . HQ HQ HQ CA CA  .  .
  // 19  .  .  .  . HQ HQ HQ ST ST  .  .
  // 20  .  .  .  . GM GM  . ST ST  .  .
  // 21  .  .  .  . GM GM  .  .  .  .  .
  {
    id: 'h3-1', hut: 3, name: 'Hameau des Joncs', loot: { gold: 1500, chicken: 1400 },
    buildings: [
                { type: 'airDefense', x: 19, y: 6, level: 2 }, { type: 'goldMine', x: 23, y: 5, level: 2 },
                { type: 'sarbacaneTower', x: 21, y: 6, level: 2 }, { type: 'cannon', x: 23, y: 7, level: 2 }, { type: 'sarbacaneTower', x: 25, y: 7, level: 2 },
                { type: 'chickenFarm', x: 18, y: 8, level: 2 }, { type: 'cannon', x: 20, y: 8, level: 3 }, { type: 'hq', x: 22, y: 9, level: 3 }, { type: 'cannon', x: 25, y: 9, level: 3 }, { type: 'chickenFarm', x: 27, y: 8, level: 2 },
                { type: 'goldMine', x: 22, y: 12, level: 3 }, { type: 'sarbacaneTower', x: 25, y: 11, level: 3 },
              ],
  },
  // grille KevinLeDestructeur (h3-2) : x colonnes, y lignes, de x12 à x22, y13 à y22
  //    12 13 14 15 16 17 18 19 20 21 22
  // 13  .  .  .  . WS WS WS WS  .  .  .
  // 14 HQ HQ HQ  . WS WS WS WS  .  .  .
  // 15 HQ HQ HQ GM GM CF CF GS GS  .  .
  // 16 HQ HQ HQ GM GM CF CF GS GS  .  .
  // 17  .  . GM GM CA CA TB TB CP CP CP
  // 18  .  . GM GM CA CA TB TB CP CP CP
  // 19  .  .  .  . GS GS MO MO CP CP CP
  // 20  .  .  .  . GS GS MO MO GM GM  .
  // 21  .  .  .  . ST ST AD AD GM GM  .
  // 22  .  .  .  . ST ST AD AD  .  .  .
  {
    id: 'h3-2', hut: 3, name: 'KevinLeDestructeur', loot: { gold: 12139, chicken: 10200 },
    buildings: [{ type: 'hq', x: 5, y: 11, level: 3 }, { type: 'goldMine', x: 7, y: 14, level: 3 }, { type: 'goldMine', x: 8, y: 12, level: 1 }, { type: 'goldMine', x: 13, y: 17, level: 1 }, { type: 'chickenFarm', x: 10, y: 12, level: 3 }, { type: 'goldStore', x: 9, y: 16, level: 2 }, { type: 'goldStore', x: 12, y: 12, level: 3 }, { type: 'camp', x: 13, y: 14, level: 1 }, { type: 'workshop', x: 9, y: 10, level: 1 }, { type: 'workshop', x: 11, y: 10, level: 1 }, { type: 'cannon', x: 9, y: 14, level: 2 }, { type: 'sarbacaneTower', x: 9, y: 18, level: 1 }, { type: 'mortar', x: 11, y: 16, level: 2 }, { type: 'airDefense', x: 11, y: 18, level: 1 }, { type: 'bombTower', x: 11, y: 14, level: 1 }],
  },
  // grille TrouDeBalle (h3-3) : x colonnes, y lignes, de x13 à x22, y14 à y21
  //    13 14 15 16 17 18 19 20 21 22
  // 14  . HQ HQ HQ  .  . CF CF  .  .
  // 15  . HQ HQ HQ BA BA CF CF  .  .
  // 16  . HQ HQ HQ BA BA  . CF CF  .
  // 17 CF CF WS WS CP CP CP CF CF  .
  // 18 CF CF WS WS CP CP CP CP CP CP
  // 19  .  . WS WS CP CP CP CP CP CP
  // 20  .  . WS WS ST ST  . CP CP CP
  // 21  .  .  .  . ST ST  .  .  .  .
  {
    id: 'h3-3', hut: 3, name: 'TrouDeBalle', loot: { gold: 9518, chicken: 12085 },
    buildings: [{ type: 'hq', x: 12, y: 11, level: 3 }, { type: 'chickenFarm', x: 11, y: 14, level: 2 }, { type: 'chickenFarm', x: 18, y: 13, level: 3 }, { type: 'chickenFarm', x: 17, y: 11, level: 3 }, { type: 'barracks', x: 15, y: 12, level: 1 }, { type: 'camp', x: 15, y: 14, level: 2 }, { type: 'camp', x: 18, y: 15, level: 3 }, { type: 'workshop', x: 13, y: 16, level: 1 }, { type: 'workshop', x: 13, y: 14, level: 1 }, { type: 'sarbacaneTower', x: 15, y: 17, level: 1 }],
  },
  // grille PousseAuCrime (h3-4) : x colonnes, y lignes, de x13 à x21, y14 à y20
  //    13 14 15 16 17 18 19 20 21
  // 14 HQ HQ HQ LA LA  .  .  .  .
  // 15 HQ HQ HQ LA LA  .  .  .  .
  // 16 HQ HQ HQ GM GM  .  .  .  .
  // 17  . GS GS GM GM TB TB CS CS
  // 18  . GS GS BA BA TB TB CS CS
  // 19  .  .  . BA BA CF CF  .  .
  // 20  .  .  .  .  . CF CF  .  .
  {
    id: 'h3-4', hut: 3, name: 'PousseAuCrime', loot: { gold: 2320, chicken: 10314 },
    buildings: [{ type: 'hq', x: 13, y: 16, level: 3 }, { type: 'goldMine', x: 16, y: 18, level: 3 }, { type: 'chickenFarm', x: 18, y: 21, level: 2 }, { type: 'goldStore', x: 14, y: 19, level: 3 }, { type: 'chickenStore', x: 20, y: 19, level: 2 }, { type: 'barracks', x: 16, y: 20, level: 2 }, { type: 'lab', x: 16, y: 16, level: 1 }, { type: 'bombTower', x: 18, y: 19, level: 1 }],
  },
  // grille CtrlAltDéfaite (h3-5) : x colonnes, y lignes, de x11 à x23, y13 à y21
  //    11 12 13 14 15 16 17 18 19 20 21 22 23
  // 13 GM GM  .  .  .  . CP CP CP  .  .  .  .
  // 14 GM GM ST ST GM GM CP CP CP  .  .  .  .
  // 15 AD AD ST ST GM GM CP CP CP  .  .  .  .
  // 16 AD AD CF CF ST ST CS CS HQ HQ HQ GM GM
  // 17 MO MO CF CF ST ST CS CS HQ HQ HQ GM GM
  // 18 MO MO  . WS WS CA CA  . HQ HQ HQ  .  .
  // 19  . CA CA WS WS CA CA TB TB  .  .  .  .
  // 20  . CA CA  . CS CS  . TB TB  .  .  .  .
  // 21  .  .  .  . CS CS  .  .  .  .  .  .  .
  {
    id: 'h3-5', hut: 3, name: 'CtrlAltDéfaite', loot: { gold: 13185, chicken: 14115 },
    buildings: [{ type: 'hq', x: 21, y: 16, level: 3 }, { type: 'goldMine', x: 24, y: 16, level: 3 }, { type: 'goldMine', x: 17, y: 14, level: 3 }, { type: 'goldMine', x: 13, y: 13, level: 3 }, { type: 'chickenFarm', x: 15, y: 16, level: 1 }, { type: 'chickenStore', x: 19, y: 16, level: 3 }, { type: 'chickenStore', x: 17, y: 20, level: 1 }, { type: 'camp', x: 19, y: 13, level: 2 }, { type: 'workshop', x: 16, y: 18, level: 1 }, { type: 'cannon', x: 14, y: 19, level: 1 }, { type: 'cannon', x: 18, y: 18, level: 2 }, { type: 'sarbacaneTower', x: 17, y: 16, level: 3 }, { type: 'sarbacaneTower', x: 15, y: 14, level: 2 }, { type: 'mortar', x: 13, y: 17, level: 1 }, { type: 'airDefense', x: 13, y: 15, level: 1 }, { type: 'bombTower', x: 20, y: 19, level: 1 }],
  },
  // grille GérardDuPMU (h3-6) : x colonnes, y lignes, de x14 à x21, y10 à y24
  //    14 15 16 17 18 19 20 21
  // 10  .  .  . TB TB  .  .  .
  // 11  .  .  . TB TB  .  .  .
  // 12  .  .  . CP CP CP  .  .
  // 13  . GM GM CP CP CP  .  .
  // 14  . GM GM CP CP CP  .  .
  // 15 CA CA CA CA CS CS ST ST
  // 16 CA CA CA CA CS CS ST ST
  // 17  . LA LA GS GS AD AD  .
  // 18  . LA LA GS GS AD AD  .
  // 19 HQ HQ HQ CF CF GM GM  .
  // 20 HQ HQ HQ CF CF GM GM  .
  // 21 HQ HQ HQ ST ST ST ST  .
  // 22  .  .  . ST ST ST ST  .
  // 23  .  .  . GM GM  .  .  .
  // 24  .  .  . GM GM  .  .  .
  {
    id: 'h3-6', hut: 3, name: 'GérardDuPMU', loot: { gold: 14174, chicken: 8110 },
    buildings: [{ type: 'hq', x: 11, y: 17, level: 3 }, { type: 'goldMine', x: 16, y: 17, level: 3 }, { type: 'goldMine', x: 14, y: 21, level: 1 }, { type: 'goldMine', x: 12, y: 11, level: 1 }, { type: 'chickenFarm', x: 14, y: 17, level: 1 }, { type: 'goldStore', x: 14, y: 15, level: 3 }, { type: 'chickenStore', x: 15, y: 13, level: 2 }, { type: 'camp', x: 14, y: 10, level: 3 }, { type: 'lab', x: 12, y: 15, level: 3 }, { type: 'cannon', x: 11, y: 13, level: 2 }, { type: 'cannon', x: 13, y: 13, level: 1 }, { type: 'sarbacaneTower', x: 14, y: 19, level: 1 }, { type: 'sarbacaneTower', x: 16, y: 19, level: 3 }, { type: 'sarbacaneTower', x: 17, y: 13, level: 3 }, { type: 'airDefense', x: 16, y: 15, level: 1 }, { type: 'bombTower', x: 14, y: 8, level: 1 }],
  },
  // grille AimDeMoule (h3-7) : x colonnes, y lignes, de x13 à x22, y13 à y22
  //    13 14 15 16 17 18 19 20 21 22
  // 13  .  .  .  . HQ HQ HQ  .  .  .
  // 14  .  . LA LA HQ HQ HQ CS CS  .
  // 15  .  . LA LA HQ HQ HQ CS CS  .
  // 16  .  . AD AD  .  . ST ST  .  .
  // 17 CA CA AD AD GM GM ST ST CA CA
  // 18 CA CA CF CF GM GM ST ST CA CA
  // 19  .  . CF CF ST ST ST ST MO MO
  // 20  .  . CF CF ST ST GM GM MO MO
  // 21  .  . CF CF CA CA GM GM  .  .
  // 22  .  .  .  . CA CA  .  .  .  .
  {
    id: 'h3-7', hut: 3, name: 'AimDeMoule', loot: { gold: 7454, chicken: 4588 },
    buildings: [{ type: 'hq', x: 16, y: 13, level: 3 }, { type: 'goldMine', x: 18, y: 20, level: 2 }, { type: 'goldMine', x: 16, y: 17, level: 2 }, { type: 'chickenFarm', x: 14, y: 18, level: 1 }, { type: 'chickenFarm', x: 14, y: 20, level: 3 }, { type: 'chickenStore', x: 19, y: 14, level: 2 }, { type: 'lab', x: 14, y: 14, level: 3 }, { type: 'cannon', x: 20, y: 17, level: 3 }, { type: 'cannon', x: 12, y: 17, level: 2 }, { type: 'cannon', x: 16, y: 21, level: 2 }, { type: 'sarbacaneTower', x: 16, y: 19, level: 3 }, { type: 'sarbacaneTower', x: 18, y: 16, level: 2 }, { type: 'sarbacaneTower', x: 18, y: 18, level: 1 }, { type: 'mortar', x: 20, y: 19, level: 2 }, { type: 'airDefense', x: 14, y: 16, level: 2 }],
  },
  // grille JambonBeurre (h3-8) : x colonnes, y lignes, de x12 à x23, y13 à y21
  //    12 13 14 15 16 17 18 19 20 21 22 23
  // 13  .  .  .  .  .  .  .  .  . HQ HQ HQ
  // 14  .  .  . CS CS AD AD CS CS HQ HQ HQ
  // 15  .  .  . CS CS AD AD CS CS HQ HQ HQ
  // 16 WS WS ST ST CF CF ST ST TB TB CF CF
  // 17 WS WS ST ST CF CF ST ST TB TB CF CF
  // 18  .  .  . LA LA CS CS CA CA  .  .  .
  // 19  .  .  . LA LA CS CS CA CA  .  .  .
  // 20  .  .  .  .  . MO MO  .  .  .  .  .
  // 21  .  .  .  .  . MO MO  .  .  .  .  .
  {
    id: 'h3-8', hut: 3, name: 'JambonBeurre', loot: { gold: 10823, chicken: 2729 },
    buildings: [{ type: 'hq', x: 21, y: 14, level: 3 }, { type: 'chickenFarm', x: 16, y: 17, level: 1 }, { type: 'chickenFarm', x: 22, y: 17, level: 3 }, { type: 'chickenStore', x: 15, y: 15, level: 2 }, { type: 'chickenStore', x: 17, y: 19, level: 2 }, { type: 'chickenStore', x: 19, y: 15, level: 3 }, { type: 'lab', x: 15, y: 19, level: 1 }, { type: 'workshop', x: 12, y: 17, level: 1 }, { type: 'cannon', x: 19, y: 19, level: 1 }, { type: 'sarbacaneTower', x: 18, y: 17, level: 1 }, { type: 'sarbacaneTower', x: 14, y: 17, level: 2 }, { type: 'mortar', x: 17, y: 21, level: 1 }, { type: 'airDefense', x: 17, y: 15, level: 1 }, { type: 'bombTower', x: 20, y: 17, level: 1 }],
  },
  // grille PetitMaisToxique (h3-9) : x colonnes, y lignes, de x12 à x23, y12 à y22
  //    12 13 14 15 16 17 18 19 20 21 22 23
  // 12  .  .  .  .  .  . CS CS  .  .  .  .
  // 13  .  .  .  .  .  . CS CS  . CA CA  .
  // 14  .  .  . AD AD WS WS GS GS CA CA  .
  // 15  .  .  . AD AD WS WS GS GS HQ HQ HQ
  // 16 TB TB CA CA CP CP CP CF CF HQ HQ HQ
  // 17 TB TB CA CA CP CP CP CF CF HQ HQ HQ
  // 18  .  . CF CF CP CP CP CS CS ST ST  .
  // 19  .  . CF CF  . GS GS CS CS ST ST  .
  // 20  .  . CP CP CP GS GS  .  .  .  .  .
  // 21  .  . CP CP CP  .  .  .  .  .  .  .
  // 22  .  . CP CP CP  .  .  .  .  .  .  .
  {
    id: 'h3-9', hut: 3, name: 'PetitMaisToxique', loot: { gold: 6939, chicken: 3431 },
    buildings: [{ type: 'hq', x: 17, y: 10, level: 3 }, { type: 'chickenFarm', x: 15, y: 11, level: 3 }, { type: 'chickenFarm', x: 10, y: 13, level: 1 }, { type: 'goldStore', x: 13, y: 14, level: 3 }, { type: 'goldStore', x: 15, y: 9, level: 2 }, { type: 'chickenStore', x: 15, y: 13, level: 3 }, { type: 'chickenStore', x: 14, y: 7, level: 3 }, { type: 'camp', x: 10, y: 15, level: 1 }, { type: 'camp', x: 12, y: 11, level: 1 }, { type: 'workshop', x: 13, y: 9, level: 1 }, { type: 'cannon', x: 17, y: 8, level: 2 }, { type: 'cannon', x: 10, y: 11, level: 3 }, { type: 'sarbacaneTower', x: 17, y: 13, level: 3 }, { type: 'airDefense', x: 11, y: 9, level: 2 }, { type: 'bombTower', x: 8, y: 11, level: 1 }],
  },




   /////////////////////////////////////
    /////////////////////////////////////
    /////////////////////////////////////
    ///            HDV4
    /////////////////////////////////////
    /////////////////////////////////////
    /////////////////////////////////////

  // grille MasterDuLobby (h4-0) : x colonnes, y lignes, de x11 à x24, y10 à y24
  //    11 12 13 14 15 16 17 18 19 20 21 22 23 24
  // 10  .  .  .  .  . CS CS  .  .  .  .  .  .  .
  // 11  .  .  .  .  . CS CS HQ HQ HQ  .  .  .  .
  // 12  .  .  .  .  . AD AD HQ HQ HQ BR BR ST ST
  // 13  .  .  .  .  . AD AD HQ HQ HQ BR BR ST ST
  // 14  .  .  .  . MO MO GS GS GM GM GS GS ST ST
  // 15  .  .  .  . MO MO GS GS GM GM GS GS ST ST
  // 16 BA BA CP CP CP TB TB CP CP CP GM GM ST ST
  // 17 BA BA CP CP CP TB TB CP CP CP GM GM ST ST
  // 18  .  . CP CP CP TB TB CP CP CP ST ST  .  .
  // 19  .  .  . AD AD TB TB MO MO  . ST ST  .  .
  // 20  .  .  . AD AD CS CS MO MO  .  .  .  .  .
  // 21  .  .  .  .  . CS CS GS GS  .  .  .  .  .
  // 22  .  .  .  .  .  .  . GS GS  .  .  .  .  .
  // 23  .  .  .  .  .  .  . CS CS  .  .  .  .  .
  // 24  .  .  .  .  .  .  . CS CS  .  .  .  .  .
  {
    id: 'h4-0', hut: 4, name: 'MasterDuLobby', loot: { gold: 8912, chicken: 23750 },
    buildings: [{ type: 'hq', x: 18, y: 11, level: 4 }, { type: 'goldMine', x: 19, y: 14, level: 2 }, { type: 'goldMine', x: 21, y: 16, level: 1 }, { type: 'goldStore', x: 17, y: 14, level: 4 }, { type: 'goldStore', x: 18, y: 21, level: 2 }, { type: 'goldStore', x: 21, y: 14, level: 3 }, { type: 'chickenStore', x: 16, y: 20, level: 1 }, { type: 'chickenStore', x: 18, y: 23, level: 2 }, { type: 'chickenStore', x: 16, y: 10, level: 3 }, { type: 'barracks', x: 11, y: 16, level: 1 }, { type: 'aerialBarracks', x: 21, y: 12, level: 1 }, { type: 'camp', x: 13, y: 16, level: 3 }, { type: 'camp', x: 18, y: 16, level: 4 }, { type: 'sarbacaneTower', x: 23, y: 12, level: 3 }, { type: 'sarbacaneTower', x: 21, y: 18, level: 3 }, { type: 'sarbacaneTower', x: 23, y: 16, level: 2 }, { type: 'sarbacaneTower', x: 23, y: 14, level: 2 }, { type: 'mortar', x: 15, y: 14, level: 1 }, { type: 'mortar', x: 18, y: 19, level: 4 }, { type: 'airDefense', x: 14, y: 19, level: 4 }, { type: 'airDefense', x: 16, y: 12, level: 2 }, { type: 'bombTower', x: 16, y: 16, level: 1 }, { type: 'bombTower', x: 16, y: 18, level: 1 }],
  },
  // grille Raclette.exe (h4-1) : x colonnes, y lignes, de x10 à x24, y12 à y22
  //    10 11 12 13 14 15 16 17 18 19 20 21 22 23 24
  // 12  .  .  .  . TB TB  .  .  .  . CS CS  .  .  .
  // 13  .  . GS GS TB TB CA CA CF CF CS CS  .  .  .
  // 14  .  . GS GS MO MO CA CA CF CF TB TB CA CA  .
  // 15 GM GM CF CF MO MO CS CS AD AD TB TB CA CA  .
  // 16 GM GM CF CF CA CA CS CS AD AD  . MO MO BR BR
  // 17  .  . CS CS CA CA  . GS GS CF CF MO MO BR BR
  // 18  .  . CS CS HQ HQ HQ GS GS CF CF CF CF  .  .
  // 19  .  .  .  . HQ HQ HQ GM GM GS GS CF CF  .  .
  // 20  .  .  .  . HQ HQ HQ GM GM GS GS  .  .  .  .
  // 21  .  .  .  .  .  .  . BA BA  .  .  .  .  .  .
  // 22  .  .  .  .  .  .  . BA BA  .  .  .  .  .  .
  {
    id: 'h4-1', hut: 4, name: 'Raclette.exe', loot: { gold: 24513, chicken: 18323 },
    buildings: [{ type: 'hq', x: 14, y: 19, level: 4 }, { type: 'goldMine', x: 17, y: 20, level: 3 }, { type: 'goldMine', x: 10, y: 16, level: 2 }, { type: 'chickenFarm', x: 19, y: 18, level: 4 }, { type: 'chickenFarm', x: 18, y: 14, level: 3 }, { type: 'chickenFarm', x: 21, y: 19, level: 4 }, { type: 'chickenFarm', x: 12, y: 16, level: 3 }, { type: 'goldStore', x: 17, y: 18, level: 2 }, { type: 'goldStore', x: 12, y: 14, level: 2 }, { type: 'goldStore', x: 19, y: 20, level: 1 }, { type: 'chickenStore', x: 20, y: 13, level: 1 }, { type: 'chickenStore', x: 16, y: 16, level: 2 }, { type: 'chickenStore', x: 12, y: 18, level: 1 }, { type: 'barracks', x: 17, y: 22, level: 2 }, { type: 'aerialBarracks', x: 23, y: 17, level: 2 }, { type: 'cannon', x: 14, y: 17, level: 4 }, { type: 'cannon', x: 16, y: 14, level: 4 }, { type: 'cannon', x: 22, y: 15, level: 1 }, { type: 'mortar', x: 14, y: 15, level: 2 }, { type: 'mortar', x: 21, y: 17, level: 3 }, { type: 'airDefense', x: 18, y: 16, level: 2 }, { type: 'bombTower', x: 20, y: 15, level: 1 }, { type: 'bombTower', x: 14, y: 13, level: 1 }],
  },
  // grille NoScopeMaMère (h4-2) : x colonnes, y lignes, de x11 à x24, y11 à y24
  //    11 12 13 14 15 16 17 18 19 20 21 22 23 24
  // 11  .  .  .  .  .  .  . CF CF  .  .  .  .  .
  // 12  .  .  .  .  .  .  . CF CF  .  . CS CS  .
  // 13  .  .  .  .  .  .  . CA CA ST ST CS CS  .
  // 14  .  .  .  .  .  .  . CA CA ST ST HQ HQ HQ
  // 15  .  .  .  .  . CA CA GS GS CS CS HQ HQ HQ
  // 16  .  .  .  .  . CA CA GS GS CS CS HQ HQ HQ
  // 17 BR BR LA LA CP CP CP ST ST CA CA CA CA  .
  // 18 BR BR LA LA CP CP CP ST ST CA CA CA CA  .
  // 19  . BA BA  . CP CP CP AD AD WS WS  .  .  .
  // 20  . BA BA CF CF CS CS AD AD WS WS  .  .  .
  // 21  .  .  . CF CF CS CS GM GM  .  .  .  .  .
  // 22  .  .  . CS CS AD AD GM GM  .  .  .  .  .
  // 23  .  .  . CS CS AD AD GM GM  .  .  .  .  .
  // 24  .  .  .  .  .  .  . GM GM  .  .  .  .  .
  {
    id: 'h4-2', hut: 4, name: 'NoScopeMaMère', loot: { gold: 22680, chicken: 25729 },
    buildings: [{ type: 'hq', x: 23, y: 16, level: 4 }, { type: 'goldMine', x: 19, y: 25, level: 2 }, { type: 'goldMine', x: 19, y: 23, level: 1 }, { type: 'chickenFarm', x: 15, y: 22, level: 2 }, { type: 'chickenFarm', x: 19, y: 13, level: 4 }, { type: 'goldStore', x: 19, y: 17, level: 3 }, { type: 'chickenStore', x: 15, y: 24, level: 3 }, { type: 'chickenStore', x: 23, y: 14, level: 4 }, { type: 'chickenStore', x: 21, y: 17, level: 4 }, { type: 'chickenStore', x: 17, y: 22, level: 3 }, { type: 'barracks', x: 13, y: 21, level: 4 }, { type: 'aerialBarracks', x: 12, y: 19, level: 2 }, { type: 'camp', x: 16, y: 19, level: 1 }, { type: 'lab', x: 14, y: 19, level: 4 }, { type: 'workshop', x: 21, y: 21, level: 1 }, { type: 'cannon', x: 19, y: 15, level: 1 }, { type: 'cannon', x: 17, y: 17, level: 4 }, { type: 'cannon', x: 21, y: 19, level: 1 }, { type: 'cannon', x: 23, y: 19, level: 2 }, { type: 'sarbacaneTower', x: 21, y: 15, level: 2 }, { type: 'sarbacaneTower', x: 19, y: 19, level: 2 }, { type: 'airDefense', x: 19, y: 21, level: 2 }, { type: 'airDefense', x: 17, y: 24, level: 2 }],
  },
  // grille 0KDA1Cerveau (h4-3) : x colonnes, y lignes, de x11 à x23, y10 à y25
  //    11 12 13 14 15 16 17 18 19 20 21 22 23
  // 10  .  .  .  . GS GS  .  .  .  .  .  .  .
  // 11  .  .  .  . GS GS  . CP CP CP  .  .  .
  // 12  .  .  .  . CP CP CP CP CP CP ST ST  .
  // 13 CS CS CA CA CP CP CP CP CP CP ST ST  .
  // 14 CS CS CA CA CP CP CP  . HQ HQ HQ  .  .
  // 15 CA CA MO MO BA BA CF CF HQ HQ HQ TB TB
  // 16 CA CA MO MO BA BA CF CF HQ HQ HQ TB TB
  // 17 CF CF CS CS GS GS CS CS AD AD  .  .  .
  // 18 CF CF CS CS GS GS CS CS AD AD  .  .  .
  // 19  .  .  .  . CP CP CP  .  .  .  .  .  .
  // 20  .  .  .  . CP CP CP  .  .  .  .  .  .
  // 21  .  .  .  . CP CP CP  .  .  .  .  .  .
  // 22  .  .  .  . MO MO  .  .  .  .  .  .  .
  // 23  .  .  .  . MO MO  .  .  .  .  .  .  .
  // 24  .  .  .  . CS CS  .  .  .  .  .  .  .
  // 25  .  .  .  . CS CS  .  .  .  .  .  .  .
  {
    id: 'h4-3', hut: 4, name: '0KDA1Cerveau', loot: { gold: 5969, chicken: 14470 },
    buildings: [{ type: 'hq', x: 20, y: 11, level: 4 }, { type: 'chickenFarm', x: 18, y: 12, level: 3 }, { type: 'chickenFarm', x: 12, y: 14, level: 4 }, { type: 'goldStore', x: 16, y: 14, level: 1 }, { type: 'goldStore', x: 16, y: 7, level: 4 }, { type: 'chickenStore', x: 16, y: 21, level: 1 }, { type: 'chickenStore', x: 12, y: 10, level: 1 }, { type: 'chickenStore', x: 18, y: 14, level: 1 }, { type: 'chickenStore', x: 14, y: 14, level: 1 }, { type: 'barracks', x: 16, y: 12, level: 4 }, { type: 'camp', x: 16, y: 9, level: 4 }, { type: 'camp', x: 19, y: 8, level: 4 }, { type: 'camp', x: 16, y: 16, level: 1 }, { type: 'cannon', x: 14, y: 10, level: 1 }, { type: 'cannon', x: 12, y: 12, level: 4 }, { type: 'sarbacaneTower', x: 22, y: 9, level: 3 }, { type: 'mortar', x: 16, y: 19, level: 1 }, { type: 'mortar', x: 14, y: 12, level: 1 }, { type: 'airDefense', x: 20, y: 14, level: 4 }, { type: 'bombTower', x: 23, y: 12, level: 2 }],
  },
  // grille Domaine des Lagunes (h4-4) : x colonnes, y lignes, de x13 à x22, y13 à y22
  //    13 14 15 16 17 18 19 20 21 22
  // 13  .  . GM GM CA CA CF CF  .  .
  // 14  .  . GM GM CA CA CF CF  .  .
  // 15  .  . AD AD ST ST BA BA CA CA
  // 16  .  . AD AD ST ST BA BA CA CA
  // 17 CF CF ST ST HQ HQ HQ ST ST  .
  // 18 CF CF ST ST HQ HQ HQ ST ST  .
  // 19  .  . LA LA HQ HQ HQ  . CA CA
  // 20  .  . LA LA ST ST AD AD CA CA
  // 21  .  . CA CA ST ST AD AD GM GM
  // 22  .  . CA CA  .  .  .  . GM GM
  {
    id: 'h4-4', hut: 4, name: 'Domaine des Lagunes', loot: { gold: 2500, chicken: 2200 },
    buildings: [
                { type: 'goldMine', x: 7, y: 5, level: 3 }, { type: 'chickenFarm', x: 11, y: 5, level: 3 },
                { type: 'cannon', x: 9, y: 5, level: 3 }, { type: 'sarbacaneTower', x: 9, y: 7, level: 3 }, { type: 'cannon', x: 13, y: 7, level: 3 },
                { type: 'barracks', x: 11, y: 7, level: 3 },
                { type: 'airDefense', x: 7, y: 7, level: 2 },
                { type: 'sarbacaneTower', x: 7, y: 9, level: 2 }, { type: 'hq', x: 9, y: 9, level: 4 }, { type: 'sarbacaneTower', x: 12, y: 9, level: 3 },
                { type: 'lab', x: 7, y: 11, level: 2 }, { type: 'airDefense', x: 11, y: 12, level: 2 },
                { type: 'cannon', x: 7, y: 13, level: 3 }, { type: 'sarbacaneTower', x: 9, y: 12, level: 2 }, { type: 'cannon', x: 13, y: 11, level: 3 },
                { type: 'chickenFarm', x: 5, y: 9, level: 3 }, { type: 'goldMine', x: 13, y: 13, level: 3 },
              ],
  },
  // grille Manoir des Vases (h4-5) : x colonnes, y lignes, de x13 à x22, y12 à y22
  //    13 14 15 16 17 18 19 20 21 22
  // 12  .  .  .  . CA CA GM GM  .  .
  // 13 CF CF  .  . CA CA GM GM  .  .
  // 14 CF CF BA BA ST ST AD AD  .  .
  // 15 CA CA BA BA ST ST AD AD  .  .
  // 16 CA CA ST ST HQ HQ HQ ST ST  .
  // 17 CA CA ST ST HQ HQ HQ ST ST  .
  // 18 CA CA AD AD HQ HQ HQ  . CF CF
  // 19 GM GM AD AD ST ST LA LA CF CF
  // 20 GM GM  .  . ST ST LA LA  .  .
  // 21  .  .  .  . CA CA  .  .  .  .
  // 22  .  .  .  . CA CA  .  .  .  .
  {
    id: 'h4-5', hut: 4, name: 'Manoir des Vases', loot: { gold: 2500, chicken: 2200 },
    buildings: [
                { type: 'chickenFarm', x: 19, y: 6, level: 3 }, { type: 'goldMine', x: 25, y: 5, level: 3 },
                { type: 'cannon', x: 19, y: 8, level: 3 }, { type: 'sarbacaneTower', x: 23, y: 7, level: 3 }, { type: 'cannon', x: 23, y: 5, level: 3 },
                { type: 'barracks', x: 21, y: 7, level: 3 },
                { type: 'airDefense', x: 25, y: 7, level: 2 },
                { type: 'sarbacaneTower', x: 21, y: 9, level: 3 }, { type: 'hq', x: 23, y: 9, level: 4 }, { type: 'sarbacaneTower', x: 26, y: 9, level: 2 },
                { type: 'airDefense', x: 21, y: 11, level: 2 }, { type: 'lab', x: 25, y: 12, level: 2 },
                { type: 'cannon', x: 19, y: 10, level: 3 }, { type: 'sarbacaneTower', x: 23, y: 12, level: 2 }, { type: 'cannon', x: 23, y: 14, level: 3 },
                { type: 'goldMine', x: 19, y: 12, level: 3 }, { type: 'chickenFarm', x: 27, y: 11, level: 3 },
              ],
  },
  // grille PigeonDiplomate (h4-6) : x colonnes, y lignes, de x10 à x24, y11 à y24
  //    10 11 12 13 14 15 16 17 18 19 20 21 22 23 24
  // 11  .  .  .  . TB TB  .  .  .  .  .  .  .  .  .
  // 12  .  .  .  . TB TB  .  .  .  .  .  .  .  .  .
  // 13  .  . HQ HQ HQ  .  .  .  .  .  .  .  .  .  .
  // 14  .  . HQ HQ HQ  .  .  .  .  .  .  .  .  .  .
  // 15  .  . HQ HQ HQ CA CA  .  .  .  .  .  .  .  .
  // 16  .  . GM GM  . CA CA  .  .  .  .  .  .  .  .
  // 17  .  . GM GM CA CA GM GM  .  .  .  .  .  .  .
  // 18 ST ST GM GM CA CA GM GM CP CP CP GS GS CA CA
  // 19 ST ST GM GM GM GM GS GS CP CP CP GS GS CA CA
  // 20  .  . ST ST GM GM GS GS CP CP CP  .  .  .  .
  // 21  .  . ST ST ST ST BA BA  .  .  .  .  .  .  .
  // 22  .  . WS WS ST ST BA BA  .  .  .  .  .  .  .
  // 23  .  . WS WS CA CA  .  .  .  .  .  .  .  .  .
  // 24  .  .  .  . CA CA  .  .  .  .  .  .  .  .  .
  {
    id: 'h4-6', hut: 4, name: 'PigeonDiplomate', loot: { gold: 19566, chicken: 8517 },
    buildings: [{ type: 'hq', x: 17, y: 13, level: 4 }, { type: 'goldMine', x: 17, y: 16, level: 3 }, { type: 'goldMine', x: 21, y: 17, level: 3 }, { type: 'goldMine', x: 19, y: 19, level: 1 }, { type: 'goldMine', x: 17, y: 18, level: 4 }, { type: 'goldStore', x: 21, y: 19, level: 2 }, { type: 'goldStore', x: 26, y: 18, level: 4 }, { type: 'barracks', x: 21, y: 21, level: 1 }, { type: 'camp', x: 23, y: 18, level: 3 }, { type: 'workshop', x: 17, y: 22, level: 1 }, { type: 'cannon', x: 19, y: 23, level: 4 }, { type: 'cannon', x: 28, y: 18, level: 1 }, { type: 'cannon', x: 20, y: 15, level: 1 }, { type: 'cannon', x: 19, y: 17, level: 1 }, { type: 'sarbacaneTower', x: 15, y: 18, level: 4 }, { type: 'sarbacaneTower', x: 17, y: 20, level: 4 }, { type: 'sarbacaneTower', x: 19, y: 21, level: 2 }, { type: 'bombTower', x: 19, y: 11, level: 1 }],
  },
  // grille JaiGlisséChef (h4-7) : x colonnes, y lignes, de x12 à x22, y12 à y23
  //    12 13 14 15 16 17 18 19 20 21 22
  // 12  .  .  .  .  .  .  .  . CP CP CP
  // 13  .  .  . TB TB  .  .  . CP CP CP
  // 14  .  .  . TB TB CP CP CP CP CP CP
  // 15  . CA CA AD AD CP CP CP CA CA  .
  // 16  . CA CA AD AD CP CP CP CA CA  .
  // 17 LA LA CF CF HQ HQ HQ GM GM  .  .
  // 18 LA LA CF CF HQ HQ HQ GM GM  .  .
  // 19  .  . GM GM HQ HQ HQ  .  .  .  .
  // 20  .  . GM GM MO MO GM GM  .  .  .
  // 21  . CP CP CP MO MO GM GM  .  .  .
  // 22  . CP CP CP CS CS  .  .  .  .  .
  // 23  . CP CP CP CS CS  .  .  .  .  .
  {
    id: 'h4-7', hut: 4, name: 'JaiGlisséChef', loot: { gold: 25862, chicken: 14859 },
    buildings: [{ type: 'hq', x: 12, y: 16, level: 4 }, { type: 'goldMine', x: 10, y: 18, level: 3 }, { type: 'goldMine', x: 15, y: 16, level: 3 }, { type: 'goldMine', x: 14, y: 19, level: 2 }, { type: 'chickenFarm', x: 10, y: 16, level: 4 }, { type: 'chickenStore', x: 12, y: 21, level: 2 }, { type: 'camp', x: 9, y: 20, level: 3 }, { type: 'camp', x: 16, y: 11, level: 2 }, { type: 'camp', x: 13, y: 13, level: 3 }, { type: 'lab', x: 8, y: 16, level: 3 }, { type: 'cannon', x: 9, y: 14, level: 3 }, { type: 'cannon', x: 16, y: 14, level: 2 }, { type: 'mortar', x: 12, y: 19, level: 1 }, { type: 'airDefense', x: 11, y: 14, level: 2 }, { type: 'bombTower', x: 11, y: 12, level: 2 }],
  },
  // grille ClavierEnGrève (h4-8) : x colonnes, y lignes, de x11 à x23, y11 à y23
  //    11 12 13 14 15 16 17 18 19 20 21 22 23
  // 11  .  .  .  .  . TB TB  .  .  .  .  .  .
  // 12  .  .  .  .  . TB TB  .  .  .  .  .  .
  // 13  .  .  .  .  . ST ST BR BR  .  .  .  .
  // 14  . WS WS  .  . ST ST BR BR  .  .  .  .
  // 15  . WS WS CF CF MO MO  . CP CP CP  .  .
  // 16 ST ST  . CF CF MO MO  . CP CP CP CF CF
  // 17 ST ST ST ST  .  . GM GM CP CP CP CF CF
  // 18 ST ST ST ST AD AD GM GM AD AD HQ HQ HQ
  // 19 ST ST TB TB AD AD GM GM AD AD HQ HQ HQ
  // 20 GS GS TB TB WS WS GM GM  .  . HQ HQ HQ
  // 21 GS GS CS CS WS WS  . CP CP CP CP CP CP
  // 22 GM GM CS CS  . GM GM CP CP CP CP CP CP
  // 23 GM GM  .  .  . GM GM CP CP CP CP CP CP
  {
    id: 'h4-8', hut: 4, name: 'ClavierEnGrève', loot: { gold: 6372, chicken: 23954 },
    buildings: [{ type: 'hq', x: 21, y: 15, level: 4 }, { type: 'goldMine', x: 16, y: 19, level: 3 }, { type: 'goldMine', x: 17, y: 16, level: 3 }, { type: 'goldMine', x: 17, y: 14, level: 2 }, { type: 'goldMine', x: 11, y: 19, level: 3 }, { type: 'chickenFarm', x: 22, y: 13, level: 4 }, { type: 'chickenFarm', x: 14, y: 12, level: 4 }, { type: 'goldStore', x: 11, y: 17, level: 3 }, { type: 'chickenStore', x: 13, y: 18, level: 2 }, { type: 'aerialBarracks', x: 18, y: 10, level: 2 }, { type: 'camp', x: 18, y: 18, level: 1 }, { type: 'camp', x: 21, y: 18, level: 4 }, { type: 'camp', x: 19, y: 12, level: 2 }, { type: 'workshop', x: 15, y: 17, level: 1 }, { type: 'workshop', x: 12, y: 11, level: 1 }, { type: 'sarbacaneTower', x: 13, y: 14, level: 2 }, { type: 'sarbacaneTower', x: 16, y: 10, level: 3 }, { type: 'sarbacaneTower', x: 11, y: 13, level: 2 }, { type: 'sarbacaneTower', x: 11, y: 15, level: 4 }, { type: 'mortar', x: 16, y: 12, level: 1 }, { type: 'airDefense', x: 15, y: 15, level: 4 }, { type: 'airDefense', x: 19, y: 15, level: 2 }, { type: 'bombTower', x: 13, y: 16, level: 2 }, { type: 'bombTower', x: 16, y: 8, level: 2 }],
  },


   /////////////////////////////////////
    /////////////////////////////////////
    /////////////////////////////////////
    ///            HDV5
    /////////////////////////////////////
    /////////////////////////////////////
    /////////////////////////////////////



  // grille Palais du Croco Doré (h5-0) : x colonnes, y lignes, de x13 à x22, y13 à y22
  //    13 14 15 16 17 18 19 20 21 22
  // 13  .  . GM GM BA BA GM GM  .  .
  // 14  .  . GM GM BA BA GM GM  .  .
  // 15  . ST ST CA CA CA CA ST ST  .
  // 16  . ST ST CA CA CA CA ST ST  .
  // 17 CF CF AD AD HQ HQ HQ AD AD  .
  // 18 CF CF AD AD HQ HQ HQ AD AD  .
  // 19  .  . CA CA HQ HQ HQ CA CA  .
  // 20  .  . CA CA LA LA  . CA CA  .
  // 21  .  . ST ST LA LA ST ST CF CF
  // 22  .  . ST ST  .  . ST ST CF CF
  {
    id: 'h5-0', hut: 5, name: 'Palais du Croco Doré', loot: { gold: 6000, chicken: 5000 },
    buildings: [
                { type: 'goldMine', x: 7, y: 5, level: 3 }, { type: 'barracks', x: 9, y: 5, level: 3 }, { type: 'goldMine', x: 11, y: 5, level: 3 },
                { type: 'sarbacaneTower', x: 6, y: 7, level: 3 }, { type: 'sarbacaneTower', x: 12, y: 7, level: 3 },
                { type: 'cannon', x: 8, y: 7, level: 3 }, { type: 'cannon', x: 10, y: 7, level: 3 },
                { type: 'airDefense', x: 7, y: 9, level: 3 }, { type: 'hq', x: 9, y: 9, level: 5 }, { type: 'airDefense', x: 12, y: 9, level: 3 },
                { type: 'cannon', x: 7, y: 11, level: 3 }, { type: 'cannon', x: 12, y: 11, level: 3 },
                { type: 'sarbacaneTower', x: 7, y: 13, level: 3 }, { type: 'sarbacaneTower', x: 11, y: 13, level: 3 },
                { type: 'chickenFarm', x: 5, y: 9, level: 3 }, { type: 'lab', x: 9, y: 12, level: 2 }, { type: 'chickenFarm', x: 13, y: 13, level: 3 },
              ],
  },
  // grille Citadelle des Brumes (h5-1) : x colonnes, y lignes, de x13 à x22, y13 à y22
  //    13 14 15 16 17 18 19 20 21 22
  // 13  .  . GM GM BA BA GM GM  .  .
  // 14  .  . GM GM BA BA GM GM  .  .
  // 15  . ST ST CA CA CA CA ST ST  .
  // 16  . ST ST CA CA CA CA ST ST  .
  // 17  . AD AD HQ HQ HQ AD AD CF CF
  // 18  . AD AD HQ HQ HQ AD AD CF CF
  // 19  . CA CA HQ HQ HQ CA CA  .  .
  // 20  . CA CA  . LA LA CA CA  .  .
  // 21 CF CF ST ST LA LA ST ST  .  .
  // 22 CF CF ST ST  .  . ST ST  .  .
  {
    id: 'h5-1', hut: 5, name: 'Citadelle des Brumes', loot: { gold: 6000, chicken: 5000 },
    buildings: [
                { type: 'goldMine', x: 21, y: 5, level: 3 }, { type: 'barracks', x: 23, y: 5, level: 3 }, { type: 'goldMine', x: 25, y: 5, level: 3 },
                { type: 'sarbacaneTower', x: 20, y: 7, level: 3 }, { type: 'sarbacaneTower', x: 26, y: 7, level: 3 },
                { type: 'cannon', x: 22, y: 7, level: 3 }, { type: 'cannon', x: 24, y: 7, level: 3 },
                { type: 'airDefense', x: 20, y: 9, level: 3 }, { type: 'hq', x: 22, y: 9, level: 5 }, { type: 'airDefense', x: 25, y: 9, level: 3 },
                { type: 'cannon', x: 20, y: 11, level: 3 }, { type: 'cannon', x: 25, y: 11, level: 3 },
                { type: 'sarbacaneTower', x: 21, y: 13, level: 3 }, { type: 'sarbacaneTower', x: 25, y: 13, level: 3 },
                { type: 'chickenFarm', x: 19, y: 13, level: 3 }, { type: 'lab', x: 23, y: 12, level: 2 }, { type: 'chickenFarm', x: 27, y: 9, level: 3 },
              ],
  },
  // grille LaMainDroite (h5-2) : x colonnes, y lignes, de x11 à x24, y10 à y24
  //    11 12 13 14 15 16 17 18 19 20 21 22 23 24
  // 10  .  .  .  .  .  . GM GM  .  .  .  .  .  .
  // 11  .  .  .  .  .  . GM GM  .  .  .  .  .  .
  // 12  .  .  .  . CF CF WS WS  .  .  .  .  .  .
  // 13  .  .  .  . CF CF WS WS  .  . CP CP CP  .
  // 14 HQ HQ HQ CP CP CP ST ST CF CF CP CP CP  .
  // 15 HQ HQ HQ CP CP CP ST ST CF CF CP CP CP  .
  // 16 HQ HQ HQ CP CP CP CS CS ST ST ST ST  .  .
  // 17 GS GS CP CP CP  . CS CS ST ST ST ST AD AD
  // 18 GS GS CP CP CP AD AD TB TB CF CF  . AD AD
  // 19  .  . CP CP CP AD AD TB TB CF CF EM EM  .
  // 20  .  . CA CA WS WS CA CA ST ST  . EM EM  .
  // 21  .  . CA CA WS WS CA CA ST ST  .  .  .  .
  // 22  . CP CP CP CF CF WS WS  .  .  .  .  .  .
  // 23  . CP CP CP CF CF WS WS  .  .  .  .  .  .
  // 24  . CP CP CP  .  .  .  .  .  .  .  .  .  .
   {
    id: 'h5-2', hut: 5, name: 'LaMainDroite', loot: { gold: 40504, chicken: 54869 },
    buildings: [{ type: 'hq', x: 12, y: 13, level: 5 }, { type: 'emeraldMine', x: 23, y: 18, level: 2 }, { type: 'goldMine', x: 18, y: 9, level: 1 }, { type: 'chickenFarm', x: 21, y: 17, level: 4 }, { type: 'chickenFarm', x: 20, y: 13, level: 1 }, { type: 'chickenFarm', x: 16, y: 11, level: 1 }, { type: 'chickenFarm', x: 16, y: 21, level: 4 }, { type: 'goldStore', x: 12, y: 16, level: 5 }, { type: 'chickenStore', x: 18, y: 15, level: 1 }, { type: 'camp', x: 14, y: 16, level: 2 }, { type: 'camp', x: 13, y: 21, level: 2 }, { type: 'camp', x: 15, y: 13, level: 3 }, { type: 'camp', x: 22, y: 12, level: 5 }, { type: 'workshop', x: 18, y: 21, level: 1 }, { type: 'workshop', x: 18, y: 11, level: 1 }, { type: 'workshop', x: 16, y: 19, level: 1 }, { type: 'cannon', x: 14, y: 19, level: 5 }, { type: 'cannon', x: 18, y: 19, level: 1 }, { type: 'sarbacaneTower', x: 20, y: 15, level: 2 }, { type: 'sarbacaneTower', x: 18, y: 13, level: 1 }, { type: 'sarbacaneTower', x: 20, y: 19, level: 4 }, { type: 'sarbacaneTower', x: 22, y: 15, level: 2 }, { type: 'airDefense', x: 17, y: 17, level: 1 }, { type: 'airDefense', x: 24, y: 16, level: 2 }, { type: 'bombTower', x: 19, y: 17, level: 2 }],
  },
  // grille PastèqueArmée (h5-3) : x colonnes, y lignes, de x12 à x22, y13 à y22
  //    12 13 14 15 16 17 18 19 20 21 22
  // 13  .  .  .  . EM EM  .  .  .  .  .
  // 14  .  .  .  . EM EM  .  . HQ HQ HQ
  // 15  .  .  .  . TB TB CF CF HQ HQ HQ
  // 16  .  .  .  . TB TB CF CF HQ HQ HQ
  // 17 MO MO CF CF MO MO CA CA ES ES  .
  // 18 MO MO CF CF MO MO CA CA ES ES  .
  // 19  .  . GS GS CA CA BA BA  .  .  .
  // 20  .  . GS GS CA CA BA BA  .  .  .
  // 21  .  . GS GS TB TB  .  .  .  .  .
  // 22  .  . GS GS TB TB  .  .  .  .  .
  {
    id: 'h5-3', hut: 5, name: 'PastèqueArmée', loot: { gold: 13258, chicken: 36641 },
    buildings: [{ type: 'hq', x: 20, y: 17, level: 5 }, { type: 'emeraldMine', x: 16, y: 16, level: 2 }, { type: 'emeraldStore', x: 20, y: 20, level: 2 }, { type: 'chickenFarm', x: 14, y: 20, level: 1 }, { type: 'chickenFarm', x: 18, y: 18, level: 4 }, { type: 'goldStore', x: 14, y: 22, level: 3 }, { type: 'goldStore', x: 14, y: 24, level: 4 }, { type: 'barracks', x: 18, y: 22, level: 3 }, { type: 'cannon', x: 16, y: 22, level: 1 }, { type: 'cannon', x: 18, y: 20, level: 2 }, { type: 'mortar', x: 12, y: 20, level: 1 }, { type: 'mortar', x: 16, y: 20, level: 2 }, { type: 'bombTower', x: 16, y: 18, level: 3 }, { type: 'bombTower', x: 16, y: 24, level: 3 }],
  },
  // grille MamieSniper (h5-4) : x colonnes, y lignes, de x12 à x23, y12 à y23
  //    12 13 14 15 16 17 18 19 20 21 22 23
  // 12  .  .  .  . GM GM  .  .  .  .  .  .
  // 13  .  .  .  . GM GM  .  .  .  .  .  .
  // 14  .  .  .  . CA CA CA CA  .  .  .  .
  // 15  .  .  .  . CA CA CA CA  .  .  .  .
  // 16 CF CF TB TB MO MO GS GS LA LA CA CA
  // 17 CF CF TB TB MO MO GS GS LA LA CA CA
  // 18 CF CF CF CF ST ST CA CA HQ HQ HQ  .
  // 19 CF CF CF CF ST ST CA CA HQ HQ HQ  .
  // 20 MO MO TB TB BN BN BR BR HQ HQ HQ  .
  // 21 MO MO TB TB BN BN BR BR GM GM  .  .
  // 22 CF CF AD AD AD AD ST ST GM GM  .  .
  // 23 CF CF AD AD AD AD ST ST  .  .  .  .
  {
    id: 'h5-4', hut: 5, name: 'MamieSniper', loot: { gold: 20660, chicken: 48579 },
    buildings: [{ type: 'hq', x: 18, y: 16, level: 5 }, { type: 'goldMine', x: 18, y: 19, level: 5 }, { type: 'goldMine', x: 14, y: 10, level: 2 }, { type: 'chickenFarm', x: 10, y: 16, level: 4 }, { type: 'chickenFarm', x: 12, y: 16, level: 4 }, { type: 'chickenFarm', x: 10, y: 20, level: 1 }, { type: 'chickenFarm', x: 10, y: 14, level: 5 }, { type: 'goldStore', x: 16, y: 14, level: 1 }, { type: 'aerialBarracks', x: 16, y: 18, level: 2 }, { type: 'necroBarracks', x: 14, y: 18, level: 1 }, { type: 'lab', x: 18, y: 14, level: 3 }, { type: 'cannon', x: 14, y: 12, level: 2 }, { type: 'cannon', x: 16, y: 12, level: 5 }, { type: 'cannon', x: 20, y: 14, level: 2 }, { type: 'cannon', x: 16, y: 16, level: 4 }, { type: 'sarbacaneTower', x: 14, y: 16, level: 2 }, { type: 'sarbacaneTower', x: 16, y: 20, level: 4 }, { type: 'mortar', x: 14, y: 14, level: 4 }, { type: 'mortar', x: 10, y: 18, level: 4 }, { type: 'airDefense', x: 14, y: 20, level: 5 }, { type: 'airDefense', x: 12, y: 20, level: 5 }, { type: 'bombTower', x: 12, y: 18, level: 2 }, { type: 'bombTower', x: 12, y: 14, level: 1 }],
  },
  // grille JeanMichelCrit (h5-5) : x colonnes, y lignes, de x11 à x24, y12 à y23
  //    11 12 13 14 15 16 17 18 19 20 21 22 23 24
  // 12  .  .  .  .  .  . EM EM MO MO  .  .  .  .
  // 13  .  . BR BR CA CA EM EM MO MO GM GM  .  .
  // 14  .  . BR BR CA CA  . HQ HQ HQ GM GM  .  .
  // 15  . WS WS CA CA CS CS HQ HQ HQ ST ST CS CS
  // 16  . WS WS CA CA CS CS HQ HQ HQ ST ST CS CS
  // 17 CA CA CA CA LA LA ST ST MO MO CS CS CF CF
  // 18 CA CA CA CA LA LA ST ST MO MO CS CS CF CF
  // 19  .  . CF CF ST ST ST ST GM GM WS WS  .  .
  // 20  .  . CF CF ST ST ST ST GM GM WS WS  .  .
  // 21  . CP CP CP AD AD ES ES  .  .  .  .  .  .
  // 22  . CP CP CP AD AD ES ES  .  .  .  .  .  .
  // 23  . CP CP CP  .  .  .  .  .  .  .  .  .  .
  {
    id: 'h5-5', hut: 5, name: 'JeanMichelCrit', loot: { gold: 40607, chicken: 42988 },
    buildings: [{ type: 'hq', x: 18, y: 15, level: 5 }, { type: 'emeraldMine', x: 17, y: 13, level: 1 }, { type: 'emeraldStore', x: 17, y: 22, level: 2 }, { type: 'goldMine', x: 19, y: 20, level: 1 }, { type: 'goldMine', x: 21, y: 14, level: 2 }, { type: 'chickenFarm', x: 13, y: 20, level: 1 }, { type: 'chickenFarm', x: 23, y: 18, level: 1 }, { type: 'chickenStore', x: 23, y: 16, level: 1 }, { type: 'chickenStore', x: 16, y: 16, level: 1 }, { type: 'chickenStore', x: 21, y: 18, level: 3 }, { type: 'aerialBarracks', x: 13, y: 14, level: 2 }, { type: 'camp', x: 12, y: 22, level: 2 }, { type: 'lab', x: 15, y: 18, level: 2 }, { type: 'workshop', x: 12, y: 16, level: 1 }, { type: 'workshop', x: 21, y: 20, level: 1 }, { type: 'cannon', x: 11, y: 18, level: 5 }, { type: 'cannon', x: 14, y: 16, level: 1 }, { type: 'cannon', x: 13, y: 18, level: 3 }, { type: 'cannon', x: 15, y: 14, level: 2 }, { type: 'sarbacaneTower', x: 15, y: 20, level: 4 }, { type: 'sarbacaneTower', x: 17, y: 18, level: 5 }, { type: 'sarbacaneTower', x: 17, y: 20, level: 4 }, { type: 'sarbacaneTower', x: 21, y: 16, level: 4 }, { type: 'mortar', x: 19, y: 18, level: 5 }, { type: 'mortar', x: 19, y: 13, level: 4 }, { type: 'airDefense', x: 15, y: 22, level: 3 }],
  },
  // grille RageQuitPro (h5-6) : x colonnes, y lignes, de x12 à x22, y12 à y23
  //    12 13 14 15 16 17 18 19 20 21 22
  // 12  .  .  .  .  . ES ES  .  .  .  .
  // 13  .  .  .  .  . ES ES  .  .  .  .
  // 14  .  .  .  .  . CA CA  .  .  .  .
  // 15  .  .  .  .  . CA CA  .  .  .  .
  // 16  .  .  . GS GS TB TB TB TB  .  .
  // 17  .  .  . GS GS TB TB TB TB AD AD
  // 18 CF CF WS WS GS GS ST ST  . AD AD
  // 19 CF CF WS WS GS GS ST ST CA CA  .
  // 20  .  .  . AD AD GM GM  . CA CA  .
  // 21  .  .  . AD AD GM GM HQ HQ HQ  .
  // 22  .  .  .  .  . CS CS HQ HQ HQ  .
  // 23  .  .  .  .  . CS CS HQ HQ HQ  .
  {
    id: 'h5-6', hut: 5, name: 'RageQuitPro', loot: { gold: 11348, chicken: 28795 },
    buildings: [{ type: 'hq', x: 19, y: 19, level: 5 }, { type: 'emeraldStore', x: 17, y: 10, level: 2 }, { type: 'goldMine', x: 17, y: 18, level: 2 }, { type: 'chickenFarm', x: 12, y: 16, level: 1 }, { type: 'goldStore', x: 15, y: 14, level: 2 }, { type: 'goldStore', x: 16, y: 16, level: 2 }, { type: 'chickenStore', x: 17, y: 20, level: 3 }, { type: 'workshop', x: 14, y: 16, level: 1 }, { type: 'cannon', x: 20, y: 17, level: 5 }, { type: 'cannon', x: 17, y: 12, level: 2 }, { type: 'sarbacaneTower', x: 18, y: 16, level: 2 }, { type: 'airDefense', x: 21, y: 15, level: 3 }, { type: 'airDefense', x: 15, y: 18, level: 2 }, { type: 'bombTower', x: 17, y: 14, level: 3 }, { type: 'bombTower', x: 19, y: 14, level: 2 }],
  },
  // grille PlatineEnRêve (h5-7) : x colonnes, y lignes, de x12 à x23, y12 à y23
  //    12 13 14 15 16 17 18 19 20 21 22 23
  // 12  .  .  .  .  .  . BR BR CS CS  .  .
  // 13  .  .  .  .  .  . BR BR CS CS  .  .
  // 14  .  .  .  .  . GM GM HQ HQ HQ ST ST
  // 15  .  .  .  .  . GM GM HQ HQ HQ ST ST
  // 16 CP CP CP ES ES ST ST HQ HQ HQ CF CF
  // 17 CP CP CP ES ES ST ST BA BA  . CF CF
  // 18 CP CP CP  . BN BN  . BA BA GS GS  .
  // 19  .  . GS GS BN BN CP CP CP GS GS  .
  // 20  .  . GS GS CF CF CP CP CP  .  .  .
  // 21  .  .  .  . CF CF CP CP CP  .  .  .
  // 22  .  .  .  .  .  . MO MO  .  .  .  .
  // 23  .  .  .  .  .  . MO MO  .  .  .  .
  {
    id: 'h5-7', hut: 5, name: 'PlatineEnRêve', loot: { gold: 13943, chicken: 49992 },
    buildings: [{ type: 'hq', x: 19, y: 15, level: 5 }, { type: 'emeraldStore', x: 15, y: 17, level: 2 }, { type: 'goldMine', x: 17, y: 15, level: 4 }, { type: 'chickenFarm', x: 16, y: 21, level: 5 }, { type: 'chickenFarm', x: 22, y: 17, level: 3 }, { type: 'goldStore', x: 21, y: 19, level: 4 }, { type: 'goldStore', x: 14, y: 20, level: 1 }, { type: 'chickenStore', x: 20, y: 13, level: 3 }, { type: 'barracks', x: 19, y: 18, level: 2 }, { type: 'aerialBarracks', x: 18, y: 13, level: 2 }, { type: 'necroBarracks', x: 16, y: 19, level: 1 }, { type: 'camp', x: 18, y: 20, level: 3 }, { type: 'camp', x: 12, y: 17, level: 3 }, { type: 'sarbacaneTower', x: 17, y: 17, level: 3 }, { type: 'sarbacaneTower', x: 22, y: 15, level: 2 }, { type: 'mortar', x: 18, y: 23, level: 2 }],
  },
  // grille DurAuMal (h5-8) : x colonnes, y lignes, de x12 à x22, y12 à y23
  //    12 13 14 15 16 17 18 19 20 21 22
  // 12  .  .  .  .  .  .  . BA BA  .  .
  // 13  .  .  . GM GM WS WS BA BA  .  .
  // 14 HQ HQ HQ GM GM WS WS CP CP CP  .
  // 15 HQ HQ HQ BR BR ST ST CP CP CP  .
  // 16 HQ HQ HQ BR BR ST ST CP CP CP  .
  // 17  . ES ES CP CP CP GM GM CP CP CP
  // 18  . ES ES CP CP CP GM GM CP CP CP
  // 19  . GS GS CP CP CP LA LA CP CP CP
  // 20  . GS GS  . GM GM LA LA GM GM  .
  // 21  .  . MO MO GM GM  .  . GM GM  .
  // 22  .  . MO MO  . AD AD WS WS CA CA
  // 23  .  .  .  .  . AD AD WS WS CA CA
  {
    id: 'h5-8', hut: 5, name: 'DurAuMal', loot: { gold: 48684, chicken: 32282 },
    buildings: [{ type: 'hq', x: 8, y: 15, level: 5 }, { type: 'emeraldStore', x: 9, y: 18, level: 1 }, { type: 'goldMine', x: 14, y: 18, level: 4 }, { type: 'goldMine', x: 12, y: 21, level: 2 }, { type: 'goldMine', x: 16, y: 21, level: 5 }, { type: 'goldMine', x: 11, y: 14, level: 4 }, { type: 'goldStore', x: 9, y: 20, level: 2 }, { type: 'barracks', x: 15, y: 13, level: 2 }, { type: 'aerialBarracks', x: 11, y: 16, level: 1 }, { type: 'camp', x: 16, y: 18, level: 5 }, { type: 'camp', x: 15, y: 15, level: 5 }, { type: 'camp', x: 11, y: 18, level: 2 }, { type: 'lab', x: 14, y: 20, level: 1 }, { type: 'workshop', x: 13, y: 14, level: 1 }, { type: 'workshop', x: 15, y: 23, level: 1 }, { type: 'cannon', x: 17, y: 23, level: 3 }, { type: 'sarbacaneTower', x: 13, y: 16, level: 5 }, { type: 'mortar', x: 10, y: 22, level: 2 }, { type: 'airDefense', x: 13, y: 23, level: 5 }],
  },



].map(b => ({ ...b, buildings: centred(b.buildings) }));

export function fmtCost(c: Cost): string {
  return [c.gold && `${c.gold} or`, c.chicken && `${c.chicken} poulet${c.chicken > 1 ? 's' : ''}`, c.emerald && `${c.emerald} émeraude${c.emerald > 1 ? 's' : ''}`].filter(Boolean).join(' + ') || 'gratuit';
}

export const troopMaxLevel = (kind: string) => TROOPS[kind].maxLevel ?? TROOPS[kind].levels.length;
