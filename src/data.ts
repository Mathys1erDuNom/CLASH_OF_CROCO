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
  
  {
    id: 'h1-0', hut: 1, name: 'Ruisseau des Roseaux', loot: { gold: 700, chicken: 900 },
    buildings: [{ type: 'hq', x: 19, y: 26 }, { type: 'goldMine', x: 10, y: 8 }, { type: 'chickenFarm', x: 33, y: 3 }, { type: 'goldStore', x: 6, y: 32 }, { type: 'chickenStore', x: 20, y: 15 }, { type: 'barracks', x: 2, y: 11 }, { type: 'camp', x: 23, y: 4 }, { type: 'lab', x: 13, y: 26 }],
  },
  {
    id: 'h1-1', hut: 1, name: 'Marais Tranquille', loot: { gold: 500, chicken: 850 },
    buildings: [{ type: 'hq', x: 30, y: 11 }, { type: 'goldMine', x: 25, y: 2 }, { type: 'chickenFarm', x: 13, y: 23 }, { type: 'goldStore', x: 4, y: 22 }, { type: 'barracks', x: 29, y: 8 }, { type: 'camp', x: 20, y: 22 }, { type: 'cannon', x: 9, y: 13 }],
  },
  {
    id: 'h1-2', hut: 1, name: 'Nid de Joncs', loot: { gold: 700, chicken: 1050 },
    buildings: [{ type: 'hq', x: 20, y: 18 }, { type: 'goldMine', x: 10, y: 30 }, { type: 'goldStore', x: 0, y: 1 }, { type: 'chickenStore', x: 11, y: 23 }, { type: 'barracks', x: 30, y: 10 }, { type: 'camp', x: 21, y: 11 }, { type: 'lab', x: 33, y: 19 }, { type: 'cannon', x: 23, y: 25 }],
  },
  {
    id: 'h1-3', hut: 1, name: 'Bassin Vert', loot: { gold: 400, chicken: 500 },
    buildings: [{ type: 'hq', x: 26, y: 30 }, { type: 'chickenFarm', x: 10, y: 4 }, { type: 'goldStore', x: 18, y: 28 }, { type: 'chickenStore', x: 18, y: 24 }, { type: 'barracks', x: 30, y: 18 }, { type: 'camp', x: 4, y: 18 }, { type: 'lab', x: 6, y: 5 }, { type: 'workshop', x: 7, y: 9 }, { type: 'cannon', x: 10, y: 23 }],
  },
  {
    id: 'h1-4', hut: 1, name: 'Île aux Crocs', loot: { gold: 300, chicken: 250 },
    buildings: [{ type: 'hq', x: 27, y: 30 }, { type: 'goldMine', x: 2, y: 1 }, { type: 'chickenFarm', x: 14, y: 0 }, { type: 'chickenStore', x: 12, y: 24 }, { type: 'barracks', x: 5, y: 12 }, { type: 'camp', x: 1, y: 22 }, { type: 'workshop', x: 19, y: 31 }, { type: 'cannon', x: 23, y: 7 }],
  },
  {
    id: 'h1-5', hut: 1, name: 'Berge Boueuse', loot: { gold: 250, chicken: 500 },
    buildings: [{ type: 'hq', x: 6, y: 23 }, { type: 'goldMine', x: 0, y: 24 }, { type: 'chickenFarm', x: 1, y: 21 }, { type: 'barracks', x: 31, y: 27 }, { type: 'camp', x: 18, y: 18 }, { type: 'lab', x: 1, y: 16 }, { type: 'workshop', x: 29, y: 14 }, { type: 'cannon', x: 0, y: 30 }],
  },
  {
    id: 'h1-6', hut: 1, name: 'Cabane des Lianes', loot: { gold: 1100, chicken: 650 },
    buildings: [{ type: 'hq', x: 28, y: 24 }, { type: 'goldMine', x: 29, y: 7 }, { type: 'goldStore', x: 6, y: 5 }, { type: 'chickenStore', x: 14, y: 14 }, { type: 'barracks', x: 26, y: 13 }, { type: 'camp', x: 6, y: 26 }, { type: 'lab', x: 25, y: 25 }],
  },
  {
    id: 'h1-7', hut: 1, name: 'Roselière Dorée', loot: { gold: 1000, chicken: 450 },
    buildings: [{ type: 'hq', x: 28, y: 4 }, { type: 'goldMine', x: 11, y: 10 }, { type: 'chickenFarm', x: 29, y: 15 }, { type: 'goldStore', x: 1, y: 28 }, { type: 'chickenStore', x: 11, y: 23 }, { type: 'barracks', x: 3, y: 5 }, { type: 'camp', x: 5, y: 16 }, { type: 'lab', x: 19, y: 13 }],
  },
  {
    id: 's0c', hut: 1, name: 'Le Grand Croq', loot: { gold: 1200, chicken: 1200 },
    buildings: [{ type: 'camp', x: 18, y: 13 },{ type: 'sarbacaneTower', x: 22, y: 13 },{ type: 'barracks', x: 27, y: 13 },{ type: 'workshop', x: 31, y: 13 },
                { type: 'chickenFarm', x: 19, y: 9 },{ type: 'hq', x: 22, y: 9 }, { type: 'goldMine', x: 27, y: 9 },{ type: 'lab', x: 31, y: 9 }
              ,{ type: 'goldStore', x: 18, y: 5 },{ type: 'cannon', x: 22, y: 5 },{ type: 'chickenStore', x: 27, y: 5 }],
  },
  


  {
    id: 's1a', hut: 2, name: 'Fort du Croco Calme', loot: { gold: 5800, chicken: 5800 },
    buildings: [{ type: 'chickenFarm', x: 9, y: 5, level: 2 }, { type: 'barracks', x: 13, y: 5, level: 2 }, { type: 'chickenFarm', x: 17, y: 5, level:2 },
                { type: 'chickenStore', x: 9, y: 9, level: 2 }, { type: 'cannon', x: 13, y: 9, level: 2 }, { type: 'chickenStore', x: 17, y: 9, level:2 }, 
                { type: 'sarbacaneTower', x: 9, y: 13, level: 2 }, { type: 'hq', x: 13, y: 13 }, { type: 'sarbacaneTower', x: 17, y: 13, level:2}, 
                { type: 'goldStore', x: 9, y: 17, level:2 }, { type: 'cannon', x: 13, y: 17, level:2 },{ type: 'goldStore', x: 17, y: 17, level:2 },
                { type: 'goldMine', x: 9, y: 21, level:2 }, { type: 'camp', x: 13, y: 21, level:2 },{ type: 'goldMine', x: 17, y: 21, level:2 },
                { type: 'workshop', x: 9, y: 24, level:2 },{ type: 'lab', x: 13, y: 24, level:2 }],
  },
  {
    id: 's1b', hut: 2, name: 'Mamba Le petit', loot: { gold: 4300, chicken: 5100 },
    buildings: [{ type: 'goldMine', x: 9, y: 5, level: 2 }, { type: 'barracks', x: 13, y: 5, level: 2 }, { type: 'cannon', x: 17, y: 5, level:2 },
                { type: 'chickenStore', x: 9, y: 9, level: 2 }, { type: 'sarbacaneTower', x: 13, y: 9, level: 2 }, { type: 'chickenStore', x: 17, y: 9, level:2 }, 
                { type: 'sarbacaneTower', x: 9, y: 13, level: 2 }, { type: 'hq', x: 13, y: 13 }, { type: 'cannon', x: 17, y: 13, level:2}, 
                { type: 'goldStore', x: 9, y: 17, level:2 }, { type: 'chickenFarm', x: 13, y: 17, level:2 },{ type: 'goldStore', x: 17, y: 17, level:2 },
                { type: 'workshop', x: 9, y: 21, level:2 }, { type: 'lab', x: 13, y: 21, level:2 },{ type: 'goldMine', x: 17, y: 21, level:2 },
                { type: 'chickenFarm', x: 9, y: 24, level:2 },{ type: 'camp', x: 13, y: 24, level:2 }],
  },
  {
    id: 's1c', hut: 2, name: 'Prodige de la religion', loot: { gold: 2900, chicken: 2900 },
    buildings: [
                { type: 'chickenFarm', x: 9, y: 9, level: 2 }, { type: 'sarbacaneTower', x: 13, y: 9, level: 2 }, { type: 'chickenStore', x: 17, y: 9, level:2 }, 
                { type: 'cannon', x: 9, y: 13, level: 2 }, { type: 'hq', x: 13, y: 13 }, { type: 'cannon', x: 17, y: 13, level:2}, 
                { type: 'goldStore', x: 9, y: 17, level:2 }, { type: 'sarbacaneTower', x: 13, y: 17, level:2 },{ type: 'goldMine', x: 17, y: 17, level:2 },
              ],
  },



  {
    id: 's2a', hut: 3, name: 'Cité du Croco Vaillant', loot: { gold: 1500, chicken: 1400 },
    buildings: [{ type: 'hq', x: 9, y: 9, level: 3 }, { type: 'cannon', x: 6, y: 9, level: 3 }, { type: 'cannon', x: 13, y: 9, level: 3 }, { type: 'cannon', x: 9, y: 6, level: 2 }, { type: 'sarbacaneTower', x: 6, y: 6, level: 2 }, { type: 'sarbacaneTower', x: 13, y: 6, level: 2 }, { type: 'sarbacaneTower', x: 6, y: 13, level: 3 }, { type: 'goldMine', x: 9, y: 13, level: 3 }, { type: 'chickenFarm', x: 3, y: 9, level: 2 }, { type: 'chickenFarm', x: 16, y: 9, level: 2 }, { type: 'goldMine', x: 9, y: 3, level: 2 }, { type: 'airDefense', x: 16, y: 3, level: 2 }],
  },
  {
    id: 's2b', hut: 3, name: 'Hameau des Joncs', loot: { gold: 1500, chicken: 1400 },
    buildings: [{ type: 'hq', x: 22, y: 9, level: 3 }, { type: 'cannon', x: 26, y: 9, level: 3 }, { type: 'cannon', x: 19, y: 9, level: 3 }, { type: 'cannon', x: 23, y: 6, level: 2 }, { type: 'sarbacaneTower', x: 26, y: 6, level: 2 }, { type: 'sarbacaneTower', x: 19, y: 6, level: 2 }, { type: 'sarbacaneTower', x: 26, y: 13, level: 3 }, { type: 'goldMine', x: 23, y: 13, level: 3 }, { type: 'chickenFarm', x: 29, y: 9, level: 2 }, { type: 'chickenFarm', x: 16, y: 9, level: 2 }, { type: 'goldMine', x: 23, y: 3, level: 2 }, { type: 'airDefense', x: 16, y: 3, level: 2 }],
  },




  {
    id: 's3a', hut: 4, name: 'Domaine des Lagunes', loot: { gold: 2500, chicken: 2200 },
    buildings: [{ type: 'hq', x: 9, y: 9, level: 4 }, { type: 'cannon', x: 5, y: 5, level: 3 }, { type: 'cannon', x: 14, y: 5, level: 3 }, { type: 'cannon', x: 5, y: 14, level: 3 }, { type: 'cannon', x: 14, y: 14, level: 3 }, { type: 'sarbacaneTower', x: 9, y: 5, level: 3 }, { type: 'sarbacaneTower', x: 9, y: 14, level: 2 }, { type: 'sarbacaneTower', x: 5, y: 9, level: 2 }, { type: 'sarbacaneTower', x: 14, y: 9, level: 3 }, { type: 'airDefense', x: 7, y: 7, level: 2 }, { type: 'airDefense', x: 12, y: 12, level: 2 }, { type: 'barracks', x: 12, y: 6, level: 3 }, { type: 'lab', x: 6, y: 12, level: 2 }, { type: 'goldMine', x: 2, y: 2, level: 3 }, { type: 'goldMine', x: 17, y: 17, level: 3 }, { type: 'chickenFarm', x: 17, y: 2, level: 3 }, { type: 'chickenFarm', x: 2, y: 17, level: 3 }],
  },
  {
    id: 's3b', hut: 4, name: 'Manoir des Vases', loot: { gold: 2500, chicken: 2200 },
    buildings: [{ type: 'hq', x: 22, y: 9, level: 4 }, { type: 'cannon', x: 27, y: 5, level: 3 }, { type: 'cannon', x: 18, y: 5, level: 3 }, { type: 'cannon', x: 27, y: 14, level: 3 }, { type: 'cannon', x: 18, y: 14, level: 3 }, { type: 'sarbacaneTower', x: 23, y: 5, level: 3 }, { type: 'sarbacaneTower', x: 23, y: 14, level: 2 }, { type: 'sarbacaneTower', x: 27, y: 9, level: 2 }, { type: 'sarbacaneTower', x: 18, y: 9, level: 3 }, { type: 'airDefense', x: 25, y: 7, level: 2 }, { type: 'airDefense', x: 20, y: 12, level: 2 }, { type: 'barracks', x: 20, y: 6, level: 3 }, { type: 'lab', x: 26, y: 12, level: 2 }, { type: 'goldMine', x: 30, y: 2, level: 3 }, { type: 'goldMine', x: 15, y: 17, level: 3 }, { type: 'chickenFarm', x: 15, y: 2, level: 3 }, { type: 'chickenFarm', x: 30, y: 17, level: 3 }],
  },



  {
    id: 's4a', hut: 5, name: 'Palais du Croco Doré', loot: { gold: 6000, chicken: 5000 },
    buildings: [{ type: 'hq', x: 9, y: 9, level: 5 }, { type: 'cannon', x: 7, y: 7, level: 3 }, { type: 'cannon', x: 12, y: 7, level: 3 }, { type: 'cannon', x: 7, y: 12, level: 3 }, { type: 'cannon', x: 12, y: 12, level: 3 }, { type: 'sarbacaneTower', x: 4, y: 4, level: 3 }, { type: 'sarbacaneTower', x: 14, y: 4, level: 3 }, { type: 'sarbacaneTower', x: 4, y: 14, level: 3 }, { type: 'sarbacaneTower', x: 14, y: 14, level: 3 }, { type: 'airDefense', x: 7, y: 9, level: 3 }, { type: 'airDefense', x: 12, y: 9, level: 3 }, { type: 'goldMine', x: 1, y: 1, level: 3 }, { type: 'goldMine', x: 17, y: 1, level: 3 }, { type: 'chickenFarm', x: 1, y: 17, level: 3 }, { type: 'chickenFarm', x: 17, y: 17, level: 3 }, { type: 'lab', x: 9, y: 17, level: 2 }, { type: 'barracks', x: 9, y: 1, level: 3 }],
  },
  {
    id: 's4b', hut: 5, name: 'Citadelle des Brumes', loot: { gold: 6000, chicken: 5000 },
    buildings: [{ type: 'hq', x: 22, y: 9, level: 5 }, { type: 'cannon', x: 25, y: 7, level: 3 }, { type: 'cannon', x: 20, y: 7, level: 3 }, { type: 'cannon', x: 25, y: 12, level: 3 }, { type: 'cannon', x: 20, y: 12, level: 3 }, { type: 'sarbacaneTower', x: 28, y: 4, level: 3 }, { type: 'sarbacaneTower', x: 18, y: 4, level: 3 }, { type: 'sarbacaneTower', x: 28, y: 14, level: 3 }, { type: 'sarbacaneTower', x: 18, y: 14, level: 3 }, { type: 'airDefense', x: 25, y: 9, level: 3 }, { type: 'airDefense', x: 20, y: 9, level: 3 }, { type: 'goldMine', x: 31, y: 1, level: 3 }, { type: 'goldMine', x: 15, y: 1, level: 3 }, { type: 'chickenFarm', x: 31, y: 17, level: 3 }, { type: 'chickenFarm', x: 15, y: 17, level: 3 }, { type: 'lab', x: 23, y: 17, level: 2 }, { type: 'barracks', x: 23, y: 1, level: 3 }],
  },



].map(b => ({ ...b, buildings: centred(b.buildings) }));

export function fmtCost(c: Cost): string {
  return [c.gold && `${c.gold} or`, c.chicken && `${c.chicken} poulet${c.chicken > 1 ? 's' : ''}`, c.emerald && `${c.emerald} émeraude${c.emerald > 1 ? 's' : ''}`].filter(Boolean).join(' + ') || 'gratuit';
}

export const troopMaxLevel = (kind: string) => TROOPS[kind].maxLevel ?? TROOPS[kind].levels.length;
