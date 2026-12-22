# 🐊 Clash of Croco

Prototype de jeu de construction de base et d'attaque dans un marais. Construis ton village
(mines d'or, élevages de poulets, casernes, défenses), forme des troupes (Croco Cogneur, Croco
Sarbacane, Bébé Croco) et attaque les bases des gobelins.

Le jeu est en **3D** (Three.js) : clic-glisser pour tourner la caméra, clic droit-glisser pour la déplacer, molette pour zoomer.

**Graphismes et licences** : tous les modèles 3D sont des modèles low-poly originaux créés pour ce projet
(aucun téléchargement, donc aucune licence externe). Ils sont rangés en fichiers .glb, un dossier par
bâtiment ou troupe et un fichier par niveau :

```
public/models/buildings/<bâtiment>/level1.glb, level2.glb, level3.glb
public/models/buildings/<bâtiment>/goblin-level1.glb …   (versions gobelines)
public/models/troops/<troupe>/level1.glb, level2.glb, level3.glb
```

Le jeu charge ces fichiers au démarrage (`src/three/assets.ts`). Ils sont générés à partir du code de
`src/three/models.ts` par `npm run models`. Pour utiliser un autre modèle (fait dans Blender ou un pack
CC0), remplace simplement le .glb voulu par le tien, sans relancer `npm run models`, qui l'écraserait, et
note sa licence ici. Les icônes du panneau sont des SVG originaux (`src/sprites.ts`).

**Stack** : Three.js + TypeScript + Vite (front), Fastify sur Node.js (sert le jeu + l'API),
PostgreSQL pour les sauvegardes. Sans `DATABASE_URL`, les sauvegardes vont dans `.data/` (un fichier JSON par joueur).

## Lancer en local

Node.js 22.18 ou plus récent (le serveur est en TypeScript exécuté directement par Node).

```bash
npm install
```

```bash
npm run dev
```

Ouvre http://localhost:5173 (Vite, rechargement à chaud ; l'API tourne sur le port 3000).
`npm run dev` utilise `&` : sous Windows, lance `node server/index.ts` et `npx vite` dans deux terminaux.

Version « production » en local :

```bash
npm run build && npm start
```

puis http://localhost:3000. Tests de la logique (combat, production, formation) : `npm test`.

## Déployer sur Railway

Le dépôt contient déjà `railway.json` (build `npm run build`, démarrage `npm start`, healthcheck `/api/health`)
et `.nvmrc` (Node 24). Le serveur écoute sur la variable `PORT` fournie par Railway.

1. Mets le projet sur GitHub (ou utilise la CLI Railway : `railway up` depuis ce dossier, sans GitHub).
2. Sur Railway : **New Project → Deploy from GitHub repo** et choisis le dépôt.
3. Dans le projet : **New → Database → Add PostgreSQL**.
4. Dans le service du jeu → **Variables** → ajoute `DATABASE_URL` = `${{Postgres.DATABASE_URL}}`
   (référence vers la base, Railway remplit la valeur).
5. Railway lance `npm ci`, `npm run build` puis `npm start`.
6. **Settings → Networking → Generate Domain** pour obtenir l'URL publique du jeu.

**Base de données** : au démarrage, le serveur crée ses tables si elles n'existent pas (`CREATE TABLE IF NOT EXISTS`,
voir `server/pgStore.ts`). Une ligne de `saves` par joueur, puis une table par type de donnée, liées par `save_id` :
`save_ressources` (or, poulet, émeraude), `buildings` (position, niveau, travaux en cours), `troops`, `troop_levels`,
`unlocked_troops`, `ruins`, `raids`. Les champs restants (file de formation, recherche du laboratoire, étoiles des
bases gobelines, attaque en cours...) sont dans `save_state`, en JSON. Les anciennes sauvegardes (une seule colonne
JSON `saves.data`) passent dans ces tables à leur premier chargement ; la colonne reste en copie de secours. Ouvre `https://<ton-domaine>/api/health` : il doit répondre
`"storage":"postgres"`. S'il répond `"file"`, la variable `DATABASE_URL` est absente et les sauvegardes seraient
perdues à chaque redéploiement.

## Connexion Discord (une base par joueur)

Quand les variables Discord sont définies, chaque joueur se connecte avec Discord et retrouve sa propre base,
sur n'importe quel appareil. Sans ces variables (en local), le jeu reste en mode invité, une base par navigateur.

**1. Créer l'application Discord** sur https://discord.com/developers/applications
- **New Application**, donne-lui un nom (ex. Clash of Croco).
- Onglet **OAuth2** : copie le **Client ID**, puis **Reset Secret** pour obtenir le **Client Secret**
  (ne le partage avec personne, ne le mets pas dans le code).
- Toujours dans **OAuth2 → Redirects**, ajoute : `https://<ton-domaine-railway>/auth/discord/callback`
  (et `http://localhost:3000/auth/discord/callback` pour tester en local).

**2. Variables sur Railway** (service du jeu → **Variables**)
| Variable | Valeur |
|---|---|
| `DISCORD_CLIENT_ID` | le Client ID |
| `DISCORD_CLIENT_SECRET` | le Client Secret |
| `DISCORD_REDIRECT_URI` | `https://<ton-domaine-railway>/auth/discord/callback` (exactement la même que sur Discord) |
| `SESSION_SECRET` | une longue chaîne aléatoire (32 caractères minimum), par ex. générée avec `openssl rand -hex 32` |
| `ALLOW_GUEST` | ne pas le mettre en production. `1` autorise le jeu sans compte (sauvegardes par identifiant de navigateur, sans Discord), uniquement quand Discord est désactivé |

`/api/health` répond alors `"discord":true`.

**Fonctionnement**
- Au démarrage, la table `users` est créée si elle n'existe pas (id Discord, pseudo, avatar, dates).
  La base d'un joueur est dans `saves` sous l'id `d-<id Discord>`.
- La session est un cookie signé (HMAC avec `SESSION_SECRET`), `HttpOnly`, `SameSite=Lax`, `Secure` en https,
  valable 30 jours. Le bouton « Se déconnecter » l'efface.
- À la première connexion, si le navigateur avait déjà une base invitée, le jeu propose de la rattacher au
  compte (ou d'en commencer une nouvelle).
- Seul le scope `identify` est demandé (pseudo et avatar, pas l'email).

## Comment jouer

- Clique sur une mine ou une pompe pour récolter (ou « Tout récolter »). La production continue hors ligne.
- « Construire » : choisis un bâtiment, puis clique sur la carte (Échap / clic droit pour annuler).
- **Déplacer** : clique sur un bâtiment puis « Déplacer », et clique sur le nouvel emplacement (vert = libre).
- **Bâtiments débloqués par la Hutte du Chef** : champ `hutRequired` dans `BUILDINGS` (`src/data.ts`). Tant que
  la hutte n'a pas ce niveau, le bâtiment n'apparaît même pas dans « Construire ». Actuellement : tour de
  sarbacanes et laboratoire à la hutte 2, lance-harpons anti-air à la hutte 3, le reste dès la hutte 1.
- **Améliorations** : clique sur un bâtiment pour voir son niveau et ses stats, puis « Améliorer ».
  Chaque bâtiment a 3 niveaux, chacun avec son modèle 3D, son coût, sa durée et ses stats
  (production et stock pour les mines/pompes, dégâts et portée pour les défenses, places d'armée
  pour la caserne). Un bâtiment ne peut pas dépasser le niveau de la Hutte du Chef. Pendant les
  travaux, le bâtiment ne produit pas. Tout se règle dans `levels` de `src/data.ts`.
- Forme des troupes avec les poulets : clique sur une caserne terminée, les boutons de formation sont dans son panneau. Les troupes logent dans les **Camps des troupes** :
  20, 35 puis 50 places par camp selon son niveau, et on les voit marcher en rond autour du feu de camp. Chaque niveau de
  caserne accélère la formation (x1,5 puis x2).
- **Lanceur de croco explosif** : tire de loin (portée 4,5) des crocos explosifs qui font des dégâts de zone
  autour du bâtiment visé. Il se débloque avec une caserne niveau 2 (`barracksRequired`, mis à 1 temporairement pour les tests) et peut monter au
  niveau 2 avec un labo niveau 3 (`labRequired: { 2: 3 }`, `maxLevel: 2`). Tout se règle dans `TROOPS`.
- **Croco volant bombardier** : vole au-dessus de tout et lâche des bombes à dégâts de zone. Seules les
  défenses avec `hitsAir` (la tour à sarbacanes) peuvent le toucher ; le canon ne tire qu'au sol. Caserne
  niveau 3 requise (mis à 1 temporairement pour les tests), niveau 2 avec labo niveau 3 (`flying: true` dans `TROOPS`).
- **Lance-harpons anti-air** : défense qui ne tire que sur les troupes volantes (`airOnly`), avec de gros
  dégâts (110, 160 puis 230 par seconde). Présent aussi au Fort des Verrues et à la Citadelle.
- **Laboratoire** : il améliore les troupes (une recherche à la fois). Le niveau de labo exigé se règle par
  troupe et par niveau dans `TROOPS` (`src/data.ts`), champ `labRequired` : `{ 2: 2, 3: 3 }` veut dire
  « niveau 2 = labo 2, niveau 3 = labo 3 ». Pour une future troupe plus rare, mets par exemple `{ 2: 3, 3: 3 }`.
  Pour ajouter un niveau de labo, ajoute une ligne dans `levels` du `lab` puis lance `npm run models`.
- Ciblage : le Croco Cogneur fonce d'abord sur les défenses, le Bébé Croco sur les mines et pompes,
  le Croco Sarbacane tire sur le bâtiment le plus proche. Quand il n'y a plus de cible préférée, ils tapent le reste
  (réglable avec `prefers` dans `TROOPS`, `src/data.ts`).
- Attaque : choisis une troupe et clique sur la carte hors des zones rouges. 1 étoile à 50 %,
  1 pour la Hutte du Chef, 1 pour 100 %. Le butin dépend des mines/pompes/hutte détruites.

## Bâtiments par niveau de Hutte du Chef

Une ligne par niveau de la Hutte du Chef. Format : `N type (niveau)` = jusqu'à N exemplaires, chacun au niveau
indiqué. `type` est la clé de `BUILDINGS` dans `src/data.ts`.
Source : `maxByHut`, `maxLevelByHut` et `hutRequired` dans `BUILDINGS`.

```
hutte1 : 1 hq (1), 1 goldMine (1), 1 chickenFarm (1), 1 goldStore (1), 1 chickenStore (1), 1 barracks (1), 1 camp (1), 1 lab (1), 1 workshop (1), 1 cannon (1)

hutte2 : 1 hq (2), 2 goldMine (2), 2 chickenFarm (2), 2 goldStore (2), 2 chickenStore (2), 1 barracks (2), 2 camp (2), 1 lab (2), 1 workshop (1), 2 cannon (2), 2 sarbacaneTower (2)

hutte3 : 1 hq (3), 3 goldMine (3), 3 chickenFarm (3), 2 goldStore (3), 3 chickenStore (3), 1 barracks (3), 2 camp (3), 1 lab (3), 2 workshop (1), 3 cannon (3), 3 sarbacaneTower (3), 1 mortar (2), 1 airDefense (2), 1 bombTower (1)
hutte4 : 1 hq (4), 4 goldMine (4), 4 chickenFarm (4), 3 goldStore (4), 4 chickenStore (4), 1 barracks (4), 1 aerialBarracks (2), 3 camp (4), 1 lab (4), 2 workshop (1), 4 cannon (4), 4 sarbacaneTower (4), 2 mortar (4), 2 airDefense (4), 2 bombTower (2)
hutte5 : 1 hq (5), 4 goldMine (5), 4 chickenFarm (5), 1 emeraldMine (2), 3 goldStore (5), 4 chickenStore (5), 1 emeraldStore (2), 1 barracks (4), 1 aerialBarracks (3), 1 necroBarracks (2), 4 camp (5), 1 lab (5), 3 workshop (1), 4 cannon (5), 4 sarbacaneTower (5), 2 mortar (5), 2 airDefense (5), 2 bombTower (3)
```

## Code

- `src/data.ts` : bâtiments, troupes, bases gobelines (l'équilibrage se fait ici)
- `src/economy.ts` : production, constructions, file de formation (timers basés sur l'horloge)
- `src/combat.ts` : simulation du combat, sans rendu (testée dans `combat.test.ts`)
- `src/modes/` : modes Village et Attaque ; `src/three/` : moteur 3D, modèles, décor ; `src/ui.ts` : panneau latéral
- `server/index.ts` : API `GET/PUT /api/save/:id` + fichiers statiques

Le joueur est identifié par un UUID aléatoire stocké dans le navigateur (pas de compte) :
changer de navigateur = nouveau village.
