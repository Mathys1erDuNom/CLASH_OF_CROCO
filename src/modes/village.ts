import * as THREE from 'three';
import { BUILDINGS, GOBLIN_BASES, SEARCH_BASES, GRID, RESOURCES, TROOPS, fmtCost, troopMaxLevel, type Cost, type Placement, type Res, type Trainer } from '../data.ts';
import {
  armyCap, armySize, campHousing, canAfford, canPlace, countOf, hasBarracks, pending,
  stats, tick, trainCost, trainMs, baseReady, hqLevel, roundLeft, SEARCH_COST, troopLevel, upgradeBlock, barracksLevel, labNeeded, unlocked, workingLevel, type Building, type VillageAction,
  storeCap, troopUnlocked, workersFree, workersTotal, maxCount, trainerOf, unlockSlot,
} from '../economy.ts';
import { Bar, animate, floatText, setMode, toWorld, world, type Mode, type Tile } from '../three/engine.ts';
import { BUILDING_TOP, cyl, box, ghostOf } from '../three/models.ts';
import { building } from '../three/assets.ts';
import { fillCamps, walkGarrison } from '../three/garrison.ts';
import { swamp } from '../three/scenery.ts';
import { gameNow, save, serverAction } from '../store.ts';
import { playEffect, setMusic } from '../audio.ts';
import { spriteUrl } from '../sprites.ts';
import { esc, refresh, secs, setPanel } from '../ui.ts';
import { attackMode } from './attack.ts';

/** Build menu categories: [id, label, which buildings go in it] */
const CATEGORIES: [string, string, (d: typeof BUILDINGS[string]) => boolean][] = [
  ['res', '💰 Ressources', d => !!(d.res || d.store)],
  ['army', '🪖 Armée', d => !!(d.trains || d.lab || d.levels[0].housing)],
  ['def', '🛡️ Défenses', d => !!d.defense],
  ['worker', '👷 Ouvrier', d => !!d.workshop],
];

interface View { model: THREE.Group; shown: number; scaffold: THREE.Group; bar: Bar; base: number } // base: the type's own size at its level

const RES_LABEL: Record<string, string> = { gold: 'or', chicken: 'poulets', emerald: 'émeraudes' };
const RES_COLOR: Record<string, string> = { gold: '#ffd84a', chicken: '#e0b080', emerald: '#3ddc84' };
const resName = (r?: string) => RES_LABEL[r ?? ''] ?? '';
const resColor = (r?: string) => RES_COLOR[r ?? ''] ?? '#e0b080';

function scaffolding(n: number) {
  const g = new THREE.Group(), h = n * 0.7, e = n * 0.5;
  for (const x of [-e, e]) for (const z of [-e, e]) g.add(cyl(0.04, 0.04, h, 0xc49a5a, x, h / 2, z, 4));
  for (const y of [h * 0.4, h * 0.85]) for (const [x, z, r] of [[0, e, 0], [0, -e, 0], [e, 0, Math.PI / 2], [-e, 0, Math.PI / 2]] as const)
    g.add(box(n, 0.05, 0.12, 0xa07a40, x, y, z).rotateY(r));
  return g;
}

/** One line describing what a level does. */
function levelInfo(type: string, level: number) {
  const d = BUILDINGS[type], lv = stats(type, level);
  if (d.res) return `${lv.perMin} ${resName(d.res)}/min · stock ${lv.cap}`;
  if (d.defense) return `${lv.dps} dégâts/s · portée ${lv.range}${d.airOnly ? ' · volants uniquement' : d.hitsAir ? ' · sol et air' : ' · sol uniquement'}`;
  if (d.trains) return 'forme les troupes';
  if (lv.housing) return `${lv.housing} places d'armée`;
  if (type === 'hq') {
    const news = level > 1 ? Object.values(BUILDINGS).filter(b => b.hutRequired === level).map(b => b.name) : [];
    return `débloque le niveau ${level} des bâtiments${news.length ? ` · nouveaux : ${news.join(', ')}` : ''}`;
  }
  if (d.store) return `stock max ${lv.store}`;
  if (d.lab) return `débloque les améliorations de troupes demandant un labo niveau ${level}`;
  return '';
}

export function villageMode(): Mode {
  setMusic('village'); // back from an attack
  const views = new Map<number, View>();
  let placing: string | null = null;
  let placingLevel = 1; // level of the building being placed or moved: a defence's range depends on it
  let ghost: THREE.Group | null = null;
  let movingId: number | null = null;
  let previewAt = ''; // tile where the placement ghost currently shows // set while 'placing' an existing building somewhere else
  let selected: number | null = null;
  let menu: 'build' | 'attack' | 'upgrade' | null = null; // which big menu is open in the panel ('upgrade' = liste des améliorations possibles)
  let showArmy = false; // mobile: army sheet opened from the 🪖 pill
  let showHistory = false; // the attacks this village suffered, opened from the 📜 button
  let attackTab: 'goblin' | 'player' | 'search' | null = null; // target list open in the attack menu
  let players: { id: string; name: string; avatar: string; online: boolean; destroyed: boolean }[] | null = null; // null while loading
  let playersErr = '';
  let buildCat: string | null = null; // open category of the build menu
  let openedAt = 0; // when a menu last unfolded: plays the slide-down animation once
  const dropping = () => gameNow() - openedAt < 300;
  let infoKind: string | null = null; // troop whose full stats are open in the barracks panel
  let hint = 'Clique sur un bâtiment pour le voir, récolter ou l’améliorer. Clic-glisser pour tourner la caméra, molette pour zoomer.';
  let t = 0;

  swamp(world, 7, false);
  const grid = new THREE.GridHelper(GRID, GRID, 0xffffff, 0xffffff);
  Object.assign(grid.material, { transparent: true, opacity: 0.18 });
  grid.position.y = 0.03;
  grid.visible = false;
  const footprint = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x44ff44, transparent: true, opacity: 0.4 }));
  footprint.visible = false;
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.72, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.9 }));
  ring.visible = false;
  // a defence's attack range, drawn on the ground: a translucent disc with an edge, scaled to the range in tiles
  const rangeArea = new THREE.Mesh(new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x60c8ff, transparent: true, opacity: 0.12, depthWrite: false }));
  const rangeEdge = new THREE.Mesh(new THREE.RingGeometry(0.96, 1, 96).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x60c8ff, transparent: true, opacity: 0.8, depthWrite: false }));
  const rangeZone = new THREE.Group();
  rangeZone.add(rangeArea, rangeEdge);
  rangeZone.visible = false;
  world.add(grid, footprint, ring, rangeZone);

  const center = (b: { x: number; y: number }, n: number) => toWorld(b.x + n / 2, b.y + n / 2);

  // Troops walking in circles in their camps, rebuilt whenever the army or the camps change.
  const garrison = new THREE.Group();
  world.add(garrison);
  let garrisonKey = '';
  function syncGarrison(now: number) {
    const camps = save.buildings.filter(b => b.type === 'camp').map(b => ({ b, room: campHousing(b, now) }));
    const key = JSON.stringify([save.troops, save.troopLevel, camps.map(c => [c.b.id, c.b.x, c.b.y, c.room])]);
    if (key === garrisonKey) return;
    garrisonKey = key;
    fillCamps(garrison, camps.map(({ b, room }) => ({ ...center(b, 3), room })), save.troops, k => troopLevel(save, k));
  }

  /** (Re)builds the model for the level the building currently works at. */
  function showLevel(b: Building, v: View | undefined, pop: boolean) {
    v ??= views.get(b.id); // one model per building: reuse its view if it already has one
    const n = BUILDINGS[b.type].size, lvl = Math.max(1, workingLevel(b, gameNow()));
    if (v) world.remove(v.model);
    const model = building(b.type, false, lvl);
    model.position.copy(center(b, n));
    world.add(model);
    const base = model.scale.x; // the type's own size at this level (set in models.ts)
    if (pop) animate(0.4, k => model.scale.setScalar(base * (0.3 + 0.7 * Math.sin((k * Math.PI) / 2) + 0.15 * Math.sin(k * Math.PI))));
    if (v) { v.model = model; v.shown = lvl; v.base = base; return v; }
    const bar = new Bar(n * 0.6, 0x4aa3ff);
    bar.group.position.copy(center(b, n)).setY(BUILDING_TOP[b.type]);
    const scaffold = scaffolding(n);
    scaffold.position.copy(center(b, n));
    world.add(bar.group, scaffold);
    const nv = { model, shown: lvl, scaffold, bar, base };
    views.set(b.id, nv);
    return nv;
  }
  for (const b of save.buildings) showLevel(b, undefined, false);

  function cancel() {
    placing = null;
    movingId = null;
    previewAt = '';
    if (ghost) world.remove(ghost);
    ghost = null;
    grid.visible = footprint.visible = rangeZone.visible = false;
  }

  const spot = (tile: Tile, n: number) => ({ x: Math.round(tile.x - n / 2), y: Math.round(tile.y - n / 2) }); // cursor at the footprint centre

  /** Draws the attack range of a defence at tiles (x, y); hides it for buildings that have none. */
  function showRange(type: string, level: number, x: number, y: number) {
    const range = BUILDINGS[type].levels[level - 1]?.range;
    rangeZone.visible = !!range;
    if (!range) return;
    rangeZone.position.copy(center({ x, y }, BUILDINGS[type].size)).setY(0.03);
    rangeZone.scale.set(range, 1, range);
  }

  function select(b: Building | null) {
    selected = b?.id ?? null;
    if (b) { menu = null; showArmy = false; } // a building panel replaces the open menu
    ring.visible = !!b;
    if (b) { const n = BUILDINGS[b.type].size; ring.position.copy(center(b, n)).setY(0.05); ring.scale.setScalar(n); }
    if (b) showRange(b.type, b.level, b.x, b.y); else rangeZone.visible = false;
  }

  async function loadPlayers() {
    players = null; playersErr = '';
    try {
      const r = await fetch('/api/players');
      if (!r.ok) throw new Error(String(r.status));
      players = await r.json();
    } catch { players = []; playersErr = 'Connecte-toi avec Discord pour voir les autres joueurs.'; }
  }

  /** Opens another player's base: visit = read-only, otherwise a real attack. */
  async function openBase(uid: string, visit: boolean) {
    const r = await fetch(`/api/players/${encodeURIComponent(uid)}/base`);
    if (!r.ok) throw new Error(String(r.status));
    const { name, online, destroyed, gold, chicken, emerald, layout, raidShieldUntil, army }: { name: string; online: boolean; destroyed: boolean; gold: number; chicken: number; emerald: number; layout: Placement[]; raidShieldUntil: number; army: { troops: Record<string, number>; levels: Record<string, number> } } = await r.json();
    const now = gameNow();
    if (!visit && online) { // connected on their village: they cannot be attacked
      hint = `${esc(name)} est connecté : il ne peut pas être attaqué.`;
      return;
    }
    if (!visit && destroyed) { // a building is in ruins: the base can be seen, not attacked
      hint = `${esc(name)} : base déjà détruite, elle ne peut plus être attaquée.`;
      return;
    }
    if (!visit && raidShieldUntil > now) { // attacked recently: the server would refuse the raid anyway
      hint = `${esc(name)} a été attaqué récemment : attaquable de nouveau à ${new Date(raidShieldUntil).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}.`;
      return;
    }
    if (visit) return setMode(() => attackMode({ id: `p-${uid}`, name, goblin: false, buildings: layout, loot: { gold, chicken, emerald }, uid, army }, () => setMode(villageMode), true));
    // the server keeps this layout, loot and battle seed, and plays the battle from them when it ends
    const p = await fetch(`/api/players/${encodeURIComponent(uid)}/prepare`, { method: 'POST' });
    if (!p.ok) { hint = 'Attaque impossible : aucune troupe, ou base protégée.'; return; }
    const fight: { layout: Placement[]; loot: Partial<Record<Res, number>> } = await p.json();
    setMode(() => attackMode({ id: `p-${uid}`, name, goblin: false, buildings: fight.layout, loot: fight.loot, uid, army }, () => setMode(villageMode)));
  }

  /** Shows the searched base itself, read-only, with attack and search-again under it. */
  function openScouted() {
    const sc = save.scouted, base = SEARCH_BASES.find(b => b.id === sc?.baseId);
    if (!sc || !base) return;
    const now = gameNow(), hut = hqLevel(save, now), back = () => setMode(villageMode);
    setMode(() => attackMode({ ...base, loot: sc.loot, goblin: false }, back, true, {
      canAttack: Object.values(save.troops).some(n => n > 0) && baseReady(save, base.id, now),
      canNext: canAfford(save, { gold: SEARCH_COST[hut - 1] }),
      done: !roundLeft(save, now),
      attack: () => {
        sendAction({ action: 'scoutAttack' }, 'Attaque impossible : base indisponible ou aucune troupe.').then(r => {
          if (r) setMode(() => attackMode({ ...base, loot: sc.loot, goblin: false }, back)); // a player's base: no stars
        });
      },
      next: search,
    }));
  }

  /** Asks the server for a new base to scout; on success the scouted base is shown. */
  function search() {
    sendAction({ action: 'search' }, 'Pas assez d’or, ou aucune base libre pour ton niveau de hutte.').then(r => { if (r) openScouted(); });
  }

  const playersHtml = (ready: boolean) => players === null ? '<p class="hint">Chargement…</p>'
    : !players.length ? `<p class="hint">${playersErr || 'Aucun autre joueur pour l’instant.'}</p>`
    : `<div class="scroll-wrap"><div class="scroll" data-scroll="players">${players.map(p => `<div class="player"><img src="${esc(p.avatar)}" alt=""><b>${esc(p.name)}</b>${p.online ? '<small class="hint">🟢 connecté · non attaquable</small>' : ''}${p.destroyed ? '<small class="hint">💥 base déjà détruite · non attaquable</small>' : ''}<button data-act="visitPlayer" data-arg="${esc(p.id)}">👁 Voir la base</button><button data-act="attackPlayer" data-arg="${esc(p.id)}" ${ready && !p.online && !p.destroyed ? '' : 'disabled'}>⚔ Attaquer</button></div>`).join('')}</div><i class="sbar"><b></b></i></div>`;

  /** Sends a village action to the server. Returns what it collected, or null when refused (the hint says so). */
  async function sendAction(a: VillageAction, refused = 'Action refusée.') {
    let r = null;
    try { r = await serverAction(a); } catch { /* network down: the save stays as it was */ }
    if (!r) hint = refused;
    return r;
  }

  function onAction(act: string, arg: string) {
    const now = gameNow();
    if (act === 'build') {
      cancel(); select(null);
      menu = null;
      placing = arg;
      placingLevel = 1;
      ghost = ghostOf(building(arg, false));
      ghost.visible = false;
      world.add(ghost);
      grid.visible = true;
      hint = 'Clique sur la carte pour placer (Échap ou clic droit pour annuler).';
    } else if (act === 'cancelPlace') {
      cancel();
      hint = 'Construction annulée.';
    } else if (act === 'move') {
      const b = save.buildings.find(b => b.id === selected);
      if (!b) return;
      cancel();
      placing = b.type;
      placingLevel = Math.max(1, workingLevel(b, now));
      movingId = b.id;
      ghost = ghostOf(building(b.type, false, Math.max(1, workingLevel(b, now))));
      ghost.visible = false;
      world.add(ghost);
      grid.visible = true;
      hint = `Clique sur le nouvel emplacement de : ${BUILDINGS[b.type].name} (Échap ou clic droit pour annuler).`;
    } else if (act === 'upgrade') {
      const b = save.buildings.find(b => b.id === selected);
      if (b) sendAction({ action: 'upgrade', id: b.id }).then(r => {
        if (!r) return;
        hint = `${BUILDINGS[b.type].name} : amélioration vers le niveau ${b.level + 1} lancée.`;
        floatText(center(b, BUILDINGS[b.type].size).setY(BUILDING_TOP[b.type]), 'Amélioration !', '#9fd0ff');
      });
    } else if (act === 'upgradeOne') {
      // Lance l'amélioration d'un bâtiment choisi dans la liste « Améliorer » (sans devoir le sélectionner).
      // Le serveur revérifie tout (ressources, ouvrier, niveau de la Hutte) : le bouton grisé n'est qu'un confort.
      const b = save.buildings.find(x => x.id === Number(arg));
      if (b) sendAction({ action: 'upgrade', id: b.id }, 'Amélioration impossible : ressources ou ouvrier manquant.').then(r => {
        if (!r) return;
        hint = `${BUILDINGS[b.type].name} : amélioration vers le niveau ${b.level + 1} lancée.`;
        floatText(center(b, BUILDINGS[b.type].size).setY(BUILDING_TOP[b.type]), 'Amélioration !', '#9fd0ff');
      });
    } else if (act === 'menu') {
      showArmy = false;
      menu = menu === arg ? null : (arg as 'build' | 'attack' | 'upgrade');
      openedAt = gameNow();
      select(null);
    } else if (act === 'cat') {
      buildCat = buildCat === arg ? null : arg;
      openedAt = gameNow();
    } else if (act === 'history') {
      showHistory = !showHistory;
      openedAt = gameNow();
    } else if (act === 'army') {
      showArmy = !showArmy;
      if (showArmy) { menu = null; select(null); }
      openedAt = gameNow();
    } else if (act === 'info') {
      infoKind = infoKind === arg ? null : arg;
    } else if (act === 'deselect') {
      select(null);
    } else if (act === 'unlock') {
      sendAction({ action: 'unlock', kind: arg }, 'Déblocage impossible (poulets ou déblocage déjà en cours).').then(r => {
        if (r) hint = `${TROOPS[arg].name} : déblocage lancé.`;
      });
    } else if (act === 'cancelTroop') {
      sendAction({ action: 'cancelTroop', index: Number(arg) }).then(r => {
        if (r) hint = 'Formation annulée : ressources rendues.';
      });
    } else if (act === 'dismiss') {
      sendAction({ action: 'dismiss', kind: arg }).then(r => {
        if (r) hint = `${TROOPS[arg].name} retiré : places et ressources récupérées.`;
      });
    } else if (act === 'train') {
      sendAction({ action: 'train', kind: arg }, 'Formation impossible (caserne, poulets ou place).');
    } else if (act === 'troopUp') {
      sendAction({ action: 'troopUp', kind: arg }, 'Recherche impossible (laboratoire, ressources ou recherche déjà en cours).').then(r => {
        if (r) hint = `${TROOPS[arg].name} : recherche lancée.`;
      });
    } else if (act === 'clearRaids') {
      sendAction({ action: 'clearRaids' });
    } else if (act === 'rebuild') {
      const before = save.ruins.length;
      sendAction({ action: 'rebuild' }).then(r => {
        if (!r) return;
        const n = before - save.ruins.length;
        hint = n ? `${n} bâtiment(s) reconstruit(s).` : 'Pas la place de reconstruire : libère l’emplacement.';
      });
    } else if (act === 'collectAll') {
      sendAction({ action: 'collectAll' }).then(r => {
        if (!r) return;
        let total = 0;
        const harvested = new Set<Res>(); // one sound per resource kind, not one per building
        for (const [id, got] of Object.entries(r.got)) {
          const b = save.buildings.find(x => x.id === Number(id))!;
          total += got; floatText(center(b, BUILDINGS[b.type].size).setY(2), `+${got}`, resColor(BUILDINGS[b.type].res)); harvested.add(BUILDINGS[b.type].res!);
        }
        harvested.forEach(playEffect);
        hint = total ? `Récolté ${total} ressources.` : 'Rien à récolter.';
      });
    } else if (act === 'search') {
      search();
    } else if (act === 'attack') {
      const base = GOBLIN_BASES.find(b => b.id === arg)!;
      sendAction({ action: 'goblinAttack', id: base.id }, 'Attaque impossible : base en repos ou aucune troupe.').then(r => {
        if (r) setMode(() => attackMode({ ...base, goblin: true }, () => setMode(villageMode))); // the server starts the 4 h rest first
      });
    } else if (act === 'tab') {
      attackTab = attackTab === arg ? null : (arg as 'goblin' | 'player' | 'search');
      if (attackTab === 'player') loadPlayers();
    } else if (act === 'attackPlayer' || act === 'visitPlayer') {
      openBase(arg, act === 'visitPlayer').catch(() => { hint = 'Impossible d’ouvrir cette base.'; });
    }
  }

  /** The troops in training, grouped by kind with their count, the time left for the next one, and a button to cancel one (the last of its kind). */
  /** The troops in training; a barracks panel shows only its own trainer's line. */
  const queueHtml = (now: number, trainer?: Trainer) => {
    const groups = new Map<string, { first: number; last: number; n: number }>();
    save.queue.forEach((q, i) => { if (trainer && trainerOf(q.kind) !== trainer) return; const g = groups.get(q.kind); if (g) { g.last = i; g.n++; } else groups.set(q.kind, { first: i, last: i, n: 1 }); });
    if (!groups.size) return '';
    const rows = [...groups].map(([k, g]) => `<div class="train-row"><span><img src="${spriteUrl('t_' + k)}" alt=""> ${TROOPS[k].name} × ${g.n} · prochain dans ${secs(save.queue[g.first].doneAt - now)}</span><button data-act="cancelTroop" data-arg="${g.last}">Annuler 1</button></div>`).join('');
    return `<h2>En formation</h2><div class="scroll-wrap"><div class="scroll queue" data-scroll="queue">${rows}</div><i class="sbar"><b></b></i></div>`;
  };

  /** Training buttons, shown only in the panel of a working barracks. */
  const hit = (k: string, level: number) => { const l = TROOPS[k].levels[level - 1]; return l.heal ?? Math.round(l.dps * TROOPS[k].hitEvery); }; // a healer's value per heart is its heal, not damage

  /** Every stat and special trait of a troop at a level, built from TROOPS. */
  function troopStats(k: string, level: number): string {
    const d = TROOPS[k], st = d.levels[level - 1];
    const traits = [
      `vise ${d.prefers === 'defense' ? 'les défenses d’abord' : d.prefers === 'resource' ? 'les ressources d’abord' : 'le bâtiment le plus proche'}`,
      d.resourceBonus && `dégâts x${d.resourceBonus} sur les mines et pompes`,
      d.splash && `dégâts de zone (rayon ${d.splash})`,
      d.flying && 'volant : seules les tours à sarbacanes le touchent',
      d.range >= 2 && 'attaque à distance',
    ].filter(Boolean);
    const value = st.heal ? `soins ${hit(k, level)} par cœur · 1 cœur toutes les ${d.hitEvery} s` : st.dps > 0 ? `dégâts ${hit(k, level)} par attaque · 1 attaque toutes les ${d.hitEvery} s (${st.dps}/s)` : '';
    return `PV ${st.hp}${value ? ' · ' + value : ''}<br>portée ${d.flying ? 'au-dessus de la cible' : d.range} · vitesse ${d.speed} · ${d.space} place${d.space > 1 ? 's' : ''}<br>${traits.join(' · ')}`;
  }

  /** The camp's panel: every troop in the army, the places used out of the total, and a button to remove one of each. */
  function campHtml(now: number): string {
    const rows = Object.entries(save.troops).filter(([, n]) => n > 0).map(([k, n]) => `<div class="train-row"><span><img src="${spriteUrl('t_' + k)}" alt=""> ${TROOPS[k].name} × ${n} · ${TROOPS[k].space * n} place${TROOPS[k].space * n > 1 ? 's' : ''}</span><button data-act="dismiss" data-arg="${k}">Retirer 1</button></div>`).join('');
    return `<h2>Armée : ${armySize(save)}/${armyCap(save, now)} places</h2><div class="scroll-wrap"><div class="scroll" data-scroll="camp">${rows || '<p class="hint">Aucune troupe.</p>'}</div><i class="sbar"><b></b></i></div>`;
  }

  function trainHtml(now: number, trainer: Trainer): string {
    const canTrain = hasBarracks(save, now, trainer);
    return '<h2>Former des troupes</h2>' + unlockingHtml(now, trainer) + '<div class="scroll-wrap"><div class="scroll" data-scroll="train">' + Object.entries(TROOPS).filter(([k, d]) => trainerOf(k) === trainer && !d.summonOnly).map(([k, d]) => {
      const req = d.barracksRequired ?? 1, locked = barracksLevel(save, now, trainer) < req;
      const target = d.prefers === 'defense' ? 'les défenses' : d.prefers === 'resource' ? 'les ressources' : 'tout';
      const tc = trainCost(save, k);
      const train = `<button data-act="train" data-arg="${k}" ${canTrain && !locked && armySize(save) + d.space <= armyCap(save, now) && canAfford(save, tc) ? '' : 'disabled'}><img src="${spriteUrl('t_' + k)}" alt="">${d.name} (${save.troops[k] ?? 0})<small>${fmtCost(tc)} ·${d.space} place${d.space > 1 ? 's' : ''} · vise ${target}${locked ? `<br>⚠ caserne niveau ${req} requise` : ''}</small></button>`;
      const canUnlock = !locked && !save[unlockSlot(k)] && !!d.unlock && canAfford(save, d.unlock.cost) && (!d.unlockAfter || troopUnlocked(save, d.unlockAfter)); // blue: can be unlocked right now
      const unlockBtn = `<button class="${canUnlock ? 'unlock' : locked ? 'off' : ''}" data-act="unlock" data-arg="${k}" ${canUnlock ? '' : 'disabled'}><img src="${spriteUrl('t_' + k)}" alt="">${d.name} · à débloquer<small>${d.unlock ? fmtCost(d.unlock.cost) : ''} · ${d.unlock ? secs(d.unlock.sec * 1000) : ''}</small></button>`;
      const info = `<button class="info" data-act="info" data-arg="${k}" aria-label="Stats de ${d.name}" title="Toutes les stats">${infoKind === k ? '✕' : 'i'}</button>`;
      const details = infoKind === k ? `<div class="stats"><b>${d.name}</b> · niveau ${troopLevel(save, k)}<br>Formation : ${secs(trainMs(save, k, now))}<br>${troopStats(k, troopLevel(save, k))}</div>` : '';
      return `<div class="train-row">${troopUnlocked(save, k) ? train : unlockBtn}${info}</div>${details}`;
    }).join('') + '</div><i class="sbar"><b></b></i></div>'
      + queueHtml(now, trainer) + (armySize(save) >= armyCap(save, now) ? '<p class="hint">Camps pleins : construis ou améliore un camp.</p>' : '');
  }

  const unlockingHtml = (now: number, trainer: Trainer) => ['unlocking', 'unlockingAir', 'unlockingNecro'].map(slot => {
    const u = save[slot as 'unlocking'];
    if (!u || trainerOf(u.kind) !== trainer) return ''; // only this barracks' own unlock
    const pct = Math.round(100 * Math.min(1, Math.max(0, 1 - (u.doneAt - now) / (TROOPS[u.kind].unlock!.sec * 1000)))); // whole percent: the panel re-renders only when the HTML changes
    return `<p>Déblocage : ${TROOPS[u.kind].name}, encore ${secs(u.doneAt - now)}</p><div class="prog"><b style="width:${pct}%"></b></div>`;
  }).join('');

  const researchHtml = (now: number) => {
    const r = save.research;
    if (!r) return '';
    const total = TROOPS[r.kind].levels[troopLevel(save, r.kind) - 1].up!.sec * 1000; // the level is raised only when the research ends
    const pct = Math.round(100 * Math.min(1, Math.max(0, 1 - (r.doneAt - now) / total))); // whole percent, as for unlocks
    return `<p>Recherche : ${TROOPS[r.kind].name} niv ${troopLevel(save, r.kind) + 1} · encore ${secs(r.doneAt - now)}</p><div class="prog"><b style="width:${pct}%"></b></div>`;
  };

  /** "PV 320 → 416 · dégâts 26 → 34" for a research from level to level + 1. */
  function upgradeStats(k: string, level: number): string {
    const d = TROOPS[k], a = d.levels[level - 1], b = d.levels[level];
    const up = (icon: string, label: string, from: number, to: number, unit = '') =>
      `<span class="up">${icon} ${label} ${from}${unit} → <b>${to}${unit}</b> <em>+${to - from}</em></span>`;
    const dmg = hit(k, level + 1) > 0 ? up('⚔️', 'Dégâts par attaque', hit(k, level), hit(k, level + 1)) : '';
    return up('❤️', 'PV', a.hp, b.hp) + (b.heal ? up('💚', 'Soins par cœur', hit(k, level), hit(k, level + 1)) : dmg);
  }

  /** Troop upgrade buttons, shown only in the panel of a working laboratory. */
  function labHtml(now: number, working: number): string {
    return '<h2>Améliorer les troupes</h2>' + researchHtml(now) + '<div class="scroll-wrap"><div class="scroll" data-scroll="lab">' + Object.entries(TROOPS).filter(([k, d]) => !d.summonOnly && troopUnlocked(save, k)).map(([k, d]) => {
      const lvl = troopLevel(save, k), up = TROOPS[k].levels[lvl - 1].up;
      if (!up || lvl >= troopMaxLevel(k)) return `<button disabled><img src="${spriteUrl('t_' + k)}" alt="">${d.name} niv ${lvl}<small>niveau maximum</small></button>`;
      const need = labNeeded(k, lvl + 1), ok = !save.research && working >= need && canAfford(save, up.cost);
      return `<button data-act="troopUp" data-arg="${k}" ${ok ? '' : 'disabled'}><img src="${spriteUrl('t_' + k)}" alt="">${d.name} niv ${lvl} → ${lvl + 1}<small>${fmtCost(up.cost)} · ${secs(up.sec * 1000)}${upgradeStats(k, lvl)}${working < need ? `<br>⚠ laboratoire niveau ${need} requis` : ''}</small></button>`;
    }).join('') + '</div><i class="sbar"><b></b></i></div>';
  }

  function selectionHtml(now: number): string {
    const b = save.buildings.find(b => b.id === selected);
    if (!b) return '';
    const d = BUILDINGS[b.type], working = workingLevel(b, now), busy = now < b.readyAt;
    const next = d.levels[b.level];
    const stars = '◆'.repeat(Math.max(working, 0)) + '◇'.repeat(d.levels.length - Math.max(working, 0));
    let body = busy
      ? `<p>${working === 0 ? 'Construction' : `Amélioration vers le niveau ${b.level}`} : encore ${secs(b.readyAt - now)}</p>`
      : `<p>${levelInfo(b.type, b.level)}</p>`;
    if (!busy && next) {
      const block = upgradeBlock(save, b, now);
      body += d.trains || d.lab // these panels hold a long list below: keep the building upgrade on one short line
        ? `<button data-act="upgrade" class="compact" ${block ? 'disabled' : ''}>⬆ Niveau ${b.level + 1} · ${fmtCost(next.cost)} · ${secs(next.sec * 1000)}${block ? `<small>⚠ ${block}</small>` : ''}</button>`
        : `<button data-act="upgrade" ${block ? 'disabled' : ''}>Améliorer au niveau ${b.level + 1}<small>${fmtCost(next.cost)} · ${secs(next.sec * 1000)}<br>→ ${levelInfo(b.type, b.level + 1)}${block ? `<br>⚠ ${block}` : ''}</small></button>`;
    } else if (!busy) body += '<p class="hint">Niveau maximum atteint.</p>';
    if (d.trains && working > 0) body += trainHtml(now, d.trains);
    if (b.type === 'camp') body += campHtml(now);
    if (d.lab && working > 0) body += labHtml(now, working);
    return `<div class="sel-box"><h2>${d.name} <span class="lvl">${stars}</span></h2>${body}<div class="row"><button data-act="move">Déplacer</button><button data-act="deselect">Fermer</button></div></div>`;
  }

  /** Liste des bâtiments améliorables, avec leur coût et leur durée. Les bâtiments bloqués (travaux, ressources manquantes)
   *  restent visibles, grisés en bas. Seuls ceux qui exigent une Hutte plus haute n'y figurent pas. */
  const total = (c: Cost) => RESOURCES.reduce((sum, r) => sum + (c[r] ?? 0), 0);
  const tier = (block: string | null) => !block ? 0 : block === 'Pas assez de ressources' ? 2 : 1; // sort key: lower comes first
  function upgradeBox(now: number): string {
    const rows = save.buildings
      .filter(b => BUILDINGS[b.type].levels[b.level]) // déjà au niveau maximum : rien à améliorer
      .map(b => ({ b, next: BUILDINGS[b.type].levels[b.level], block: upgradeBlock(save, b, now) }))
      .filter(r => !r.block?.startsWith('Hutte du Chef')) // hut-gated: not listed
      // possibles d'abord, puis bloqués pour une autre raison, puis manque de ressources tout en bas; les deux premiers groupes du plus cher au moins cher, le dernier du moins cher au plus cher (sinon la Hutte, la plus chère, passe en tête de ce groupe)
      .sort((x, y) => tier(x.block) - tier(y.block) || (tier(x.block) === 2 ? 1 : -1) * (total(x.next.cost) - total(y.next.cost)));
    const items = rows.map(({ b, next, block }) => `<div class="train-row upg"><span><img src="${spriteUrl('b_' + b.type)}" alt=""> ${BUILDINGS[b.type].name} niv ${b.level} → ${b.level + 1}<small class="hint">${fmtCost(next.cost)} · ${secs(next.sec * 1000)}${block ? ` · ⚠ ${block}` : ''}</small></span><button data-act="upgradeOne" data-arg="${b.id}" ${block ? 'disabled' : ''}>Améliorer</button></div>`).join('');
    return `<div class="menu-box${dropping() ? ' drop' : ''}"><h2>Améliorer</h2><div class="scroll-wrap"><div class="scroll" data-scroll="upgrade">${items || '<p class="hint">Aucun bâtiment n’est améliorable pour l’instant.</p>'}</div><i class="sbar"><b></b></i></div></div>`;
  }

  function panelHtml(): string {
    const now = gameNow();
    const buildBtn = ([k, d]: [string, typeof BUILDINGS[string]]) => {
      const c = d.levels[0].cost, ok = countOf(save, k) < maxCount(save, k, gameNow()) && canAfford(save, c);
      return `<button data-act="build" data-arg="${k}" ${ok ? '' : 'disabled'}><img src="${spriteUrl('b_' + k)}" alt="">${d.name}<small>${fmtCost(c)} · ${countOf(save, k)}/${maxCount(save, k, gameNow())}</small></button>`;
    };
    // Build menu as collapsible categories (one open at a time)
    const available = Object.entries(BUILDINGS).filter(([k]) => k !== 'hq' && unlocked(save, k, now));
    const builds = CATEGORIES.map(([id, label, test]) => {
      const list = available.filter(([, d]) => test(d));
      if (!list.length) return '';
      const open = buildCat === id;
      return `<button data-act="cat" data-arg="${id}" class="cat ${open ? 'open' : ''}">${label} <span>${list.length}</span><b>${open ? '▴' : '▾'}</b></button>`
        + (open ? `<div class="cat-items${dropping() ? ' drop' : ''}">${list.map(buildBtn).join('')}</div>` : '');
    }).join('');
    const cap = armyCap(save, now);
    const army = Object.entries(TROOPS).filter(([k, d]) => troopUnlocked(save, k) && !d.summonOnly).map(([k, d]) => `<div class="troop"><div class="tbox"><img src="${spriteUrl('t_' + k)}" alt="${d.name}" title="${d.name}"><span><small>niv</small> ${troopLevel(save, k)}</span></div><b>${save.troops[k] ?? 0}</b></div>`).join('');
    const ready = Object.values(save.troops).some(n => n > 0);
    const hut = hqLevel(save, now), searchCost = { gold: SEARCH_COST[hut - 1] };
    const bases = GOBLIN_BASES.map(b => {
      const s = save.stars[b.id] ?? 0, ok = baseReady(save, b.id, now);
      const rest = ok ? '' : ` · en repos, dispo dans ${Math.ceil(((save.baseCooldown?.[b.id] ?? 0) - now) / 3600_000)} h`;
      return `<button data-act="attack" data-arg="${b.id}" ${ready && ok ? '' : 'disabled'}><img src="${spriteUrl('g_hq')}" alt="">${b.name}<small>${'★'.repeat(s)}${'☆'.repeat(3 - s)}${rest} · butin ${b.loot.gold} or / ${b.loot.chicken} poulets${b.loot.emerald ? ` / ${b.loot.emerald} émeraudes` : ''}</small></button>`;
    }).join('');
    const canSearch = canAfford(save, searchCost) && SEARCH_BASES.some(b => b.hut === hut && baseReady(save, b.id, now));
    const noBaseLeft = !SEARCH_BASES.some(b => b.hut === hut && baseReady(save, b.id, now)); // all attacked: each rests 4 h
    const searchHtml = `<p class="hint">Hutte du Chef niveau ${hut} · recherche : ${fmtCost(searchCost)}</p>
      ${noBaseLeft ? '<div class="scroll-wrap"><div class="scroll" data-scroll="search"><p class="hint">Toutes les bases de ton niveau ont été attaquées. Elles reviennent 4 h après ton attaque : reviens plus tard.</p></div><i class="sbar"><b></b></i></div>' : ''}
      <button data-act="search" ${canSearch ? '' : 'disabled'}>🔎 Chercher une base</button>`;
    const attackBox = `<div class="menu-box${dropping() ? ' drop' : ''}"><h2>Attaquer</h2>
      <button data-act="tab" data-arg="goblin" class="${attackTab === 'goblin' ? 'sel' : ''}">👹 Attaquer gobelin</button>
      <button data-act="tab" data-arg="player" class="${attackTab === 'player' ? 'sel' : ''}">🐊 Attaquer joueur</button>
      <button data-act="tab" data-arg="search" class="${attackTab === 'search' ? 'sel' : ''}">🔎 Recherche d’attaque</button>
      ${attackTab === 'goblin' ? `<div class="scroll-wrap"><div class="scroll" data-scroll="attack">${bases}</div><i class="sbar"><b></b></i></div>` : ''}
      ${attackTab === 'search' ? searchHtml : ''}
      ${attackTab === 'player' ? playersHtml(ready) : ''}
      ${ready ? '' : '<p class="hint">Forme des troupes à la caserne pour pouvoir attaquer.</p>'}</div>`;
    return `<h1>🐊 Clash of Croco</h1>
      ${placing ? `<button data-act="cancelPlace" class="cancel-x" aria-label="Annuler">✕ <span>Annuler ${movingId ? 'le déplacement' : 'la construction'}</span></button>` : ''}
      <div class="res"><div class="res-row"><span><img src="${spriteUrl('i_gold')}" alt="Or"> ${save.gold}/${storeCap(save, 'gold', gameNow())}</span><span><img src="${spriteUrl('i_chicken')}" alt="Poulets"> ${save.chicken}/${storeCap(save, 'chicken', gameNow())}</span></div><div class="res-row"><span><img src="${spriteUrl('i_emerald')}" alt="Émeraudes"> ${save.emerald}/${storeCap(save, 'emerald', gameNow())}</span></div><div class="res-row"><span title="Ouvriers libres">👷 ${workersFree(save, gameNow())}/${workersTotal(save, gameNow())}</span><button class="armypill" data-act="army" title="Armée" aria-label="Voir l’armée">🪖 ${armySize(save)}/${cap}</button></div></div>
      ${selectionHtml(now)}
      ${save.raids.length ? `<div class="sel-box"><h2>🚩 Vous avez été attaqué</h2>${save.raids.slice(-3).reverse().map(r => `<p>${esc(r.by)} : ${r.buildings} bâtiment${r.buildings > 1 ? 's' : ''} détruit${r.buildings > 1 ? 's' : ''} · −${r.gold} or · −${r.chicken} poulets${r.emerald ? ` · −${r.emerald} émeraudes` : ''}</p>`).join('')}<button data-act="clearRaids">OK</button></div>` : ''}
      <button data-act="history" class="compact">📜 Historique des attaques (${save.history.length})</button>
      ${showHistory ? `<div class="menu-box"><h2>Attaques subies</h2><div class="scroll-wrap"><div class="scroll" data-scroll="history">${save.history.length ? [...save.history].reverse().map(h => `<div class="hist"><div class="hist-head"><b>${esc(h.by)}</b><small>${new Date(h.at).toLocaleString('fr-FR')}</small></div><div class="hist-troops">${Object.entries(h.troops).map(([k, n]) => `<span>${esc(TROOPS[k]?.name ?? k)} × ${n}</span>`).join('')}</div><div class="hist-stats"><span>${h.pct} % détruit</span><span class="hist-stars">${'★'.repeat(h.stars)}${'☆'.repeat(3 - h.stars)}</span></div><div class="hist-loot"><span>−${h.gold} or</span><span>−${h.chicken} poulets</span>${h.emerald ? `<span>−${h.emerald} émeraudes</span>` : ''}</div></div>`).join('') : '<p class="hint">Aucune attaque subie pour l’instant.</p>'}</div><i class="sbar"><b></b></i></div><button data-act="history" class="compact">Fermer</button></div>` : ''}
      ${save.ruins.length ? `<button data-act="rebuild" class="unlock">🔨 Reconstruire (${save.ruins.length} bâtiment${save.ruins.length > 1 ? 's' : ''} détruit${save.ruins.length > 1 ? 's' : ''})</button>` : ''}
      <div class="menus">
        <button data-act="menu" data-arg="build" class="menu-btn ${menu === 'build' ? 'sel' : ''}">🔨 Construire<i class="arr"> ${menu === 'build' ? '▴' : '▾'}</i></button>
        <button data-act="menu" data-arg="upgrade" class="menu-btn ${menu === 'upgrade' ? 'sel' : ''}">⬆ Améliorer<i class="arr"> ${menu === 'upgrade' ? '▴' : '▾'}</i></button>
        <button data-act="menu" data-arg="attack" class="menu-btn ${menu === 'attack' ? 'sel' : ''}">⚔️ Attaquer<i class="arr"> ${menu === 'attack' ? '▴' : '▾'}</i></button>
        <button data-act="collectAll" class="menu-btn">💰 Récolter</button>
      </div>
      ${menu === 'build' ? `<div class="menu-box${dropping() ? ' drop' : ''}"><h2>Construire</h2><div class="scroll-wrap"><div class="scroll" data-scroll="build">${builds}</div><i class="sbar"><b></b></i></div></div>` : ''}
      ${menu === 'attack' ? attackBox : ''}
      ${menu === 'upgrade' ? upgradeBox(now) : ''}
      ${showArmy ? `<div class="menu-box army-sheet${dropping() ? ' drop' : ''}"><h2>Armée ${armySize(save)}/${cap}</h2><div class="army">${army}</div><button data-act="army" class="compact">Fermer</button></div>` : ''}
      <div class="extra">
        <h2>Armée ${armySize(save)}/${cap}</h2><div class="army">${army}</div>${queueHtml(now)}${researchHtml(now)}
        <p class="hint">Clique sur une caserne pour former des troupes.</p>
        <p class="hint">${hint}</p>
      </div>`;
  }
  setPanel(panelHtml, onAction);

  return {
    update(dt) {
      t += dt;
      const now = gameNow();
      tick(save, now); // the server ticks on every action; this only moves the view along
      for (const b of save.buildings) {
        let v = views.get(b.id) ?? showLevel(b, undefined, false); // a rebuilt building has no model yet
        const d = BUILDINGS[b.type], busy = now < b.readyAt, lvl = Math.max(1, workingLevel(b, now));
        if (lvl !== v.shown) { v = showLevel(b, v, true); floatText(center(b, d.size).setY(BUILDING_TOP[b.type]), `Niveau ${b.level} !`, '#ffe066'); }
        const base = v.base;
        const total = d.levels[b.level - 1].sec * 1000;
        const k = busy && total > 0 ? Math.min(1, Math.max(0, 1 - (b.readyAt - now) / total)) : 1; // clamped: clock drift or a 0 s build must not flip or hide the building
        v.scaffold.visible = busy;
        if (busy && b.level === 1) v.model.scale.set(base, base * (0.25 + 0.75 * k), base); // first construction rises from the ground
        else if (v.model.scale.y < base * 0.999) v.model.scale.setScalar(base);
        v.bar.group.visible = busy || !!d.res;
        if (busy) v.bar.set(k, 0x4aa3ff);
        else if (d.res) v.bar.set(pending(b, now) / stats(b.type, b.level).cap!, d.res === 'gold' ? 0xf2c230 : d.res === 'emerald' ? 0x3ddc84 : 0xa0703a);
        const flame = v.model.getObjectByName('flame');
        if (flame) flame.scale.set(1, 0.85 + Math.sin(t * 9 + b.id) * 0.15, 1);
        const lever = v.model.getObjectByName('lever');
        if (lever && !busy) lever.rotation.z = Math.sin(t * 2 + b.id) * 0.25;
      }
      syncGarrison(now);
      walkGarrison(garrison, t);
      ring.rotation.y += dt;
      refresh();
    },
    move(tile) {
      if (!placing || !ghost) return;
      const n = BUILDINGS[placing].size, { x, y } = spot(tile, n);
      previewAt = `${x},${y}`;
      ghost.visible = footprint.visible = true;
      ghost.position.copy(center({ x, y }, n));
      footprint.position.copy(center({ x, y }, n)).setY(0.04);
      showRange(placing, placingLevel, x, y);
      footprint.scale.set(n, 1, n);
      (footprint.material as THREE.MeshBasicMaterial).color.setHex(canPlace(save, placing, x, y, movingId ?? undefined) ? 0x44ff44 : 0xff4444);
    },
    async click(tile) {
      const now = gameNow();
      if (placing) { // on touch screens there is no hover: the first tap shows where it goes, a second tap there confirms
        const { x, y } = spot(tile, BUILDINGS[placing].size);
        if (previewAt !== `${x},${y}`) {
          this.move!(tile);
          hint = 'Touche encore au même endroit pour confirmer.';
          return;
        }
      }
      const moving = save.buildings.find(b => b.id === movingId);
      if (moving) {
        const n = BUILDINGS[moving.type].size, { x, y } = spot(tile, n), { id, type } = moving;
        if (await sendAction({ action: 'move', id, x, y })) {
          const b = save.buildings.find(b => b.id === id)!;
          const v = views.get(id)!;
          v.model.position.copy(center(b, n));
          v.scaffold.position.copy(center(b, n));
          v.bar.group.position.copy(center(b, n)).setY(BUILDING_TOP[type]);
          hint = `${BUILDINGS[type].name} déplacé.`;
          cancel();
          select(b);
        } else floatText(toWorld(tile.x, tile.y, 0.5), 'Impossible ici', '#ff8080');
        return;
      }
      if (placing) {
        const type = placing, { x, y } = spot(tile, BUILDINGS[type].size);
        if (await sendAction({ action: 'place', building: type, x, y })) {
          const b = save.buildings.find(b => b.x === x && b.y === y && b.type === type)!;
          showLevel(b, undefined, false);
          hint = `${BUILDINGS[type].name} en construction…`;
          cancel();
          select(b);
        } else floatText(toWorld(tile.x, tile.y, 0.5), 'Impossible ici', '#ff8080');
        return;
      }
      const b = save.buildings.find(b => { const n = BUILDINGS[b.type].size; return tile.x >= b.x && tile.x < b.x + n && tile.y >= b.y && tile.y < b.y + n; });
      select(b ?? null);
      if (!b) return;
      const d = BUILDINGS[b.type], top = center(b, d.size).setY(BUILDING_TOP[b.type]);
      const vw = views.get(b.id)!, m = vw.model, s = vw.base; // the type's base size, not the bounce mid-way (clicks would compound it)
      if (now >= b.readyAt) animate(0.25, k => m.scale.setScalar(s * (1 + 0.1 * Math.sin(k * Math.PI))));
      const res = d.res;
      if (res) sendAction({ action: 'collect', id: b.id }).then(r => {
        const got = r?.got[b.id] ?? 0;
        if (got > 0) { floatText(top, `+${got} ${resName(res)}`, resColor(res)); playEffect(res); }
      });
    },
    cancel() { cancel(); select(null); },
  };
}
