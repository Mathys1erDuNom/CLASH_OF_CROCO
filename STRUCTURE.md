# Structure du projet Clash of Croco

Ce document explique à quoi sert chaque dossier et chaque fichier du projet.

Écrit pour : un développeur qui découvre le code et veut savoir où chercher quoi.

## En une phrase

Clash of Croco est un jeu de construction et d'attaque en 3D (Three.js) dans un marais. Le joueur construit son village, forme des troupes et attaque des bases gobelines. Le navigateur fait tout le jeu. Un petit serveur Node.js (Fastify) sert les fichiers et sauvegarde la progression.

## Vue d'ensemble

```
Navigateur (src/)                         Serveur (server/)               Stockage
┌──────────────────────────────┐          ┌──────────────────┐           ┌────────────────┐
│ main.ts     démarrage         │  HTTP   │ index.ts          │  SQL      │ PostgreSQL     │
│ store.ts    chargement/save   │ ──────► │ API /api/...      │ ────────► │ (table saves)  │
│ economy.ts  règles du village │  JSON   │ auth.ts  Discord  │           └────────────────┘
│ combat.ts   simulation combat │ ◄────── │ fichiers statiques│           ou .data/ (JSON)
│ data.ts     équilibrage       │         └──────────────────┘           si pas de DATABASE_URL
│ modes/      écrans Village/Attaque
│ three/      moteur 3D, modèles│
│ ui.ts       panneau latéral   │
│ audio.ts    musique et sons   │
└──────────────────────────────┘
```

Le code de `src/economy.ts` et `src/data.ts` est partagé : le serveur les importe aussi pour valider les raids et appliquer les mêmes règles que le client.

## Arborescence (fichiers suivis)

```
CLASH_OF_CROCO/
├── index.html              Page d'entrée du jeu (Vite)
├── src/                    Code du jeu (côté navigateur)
│   ├── main.ts
│   ├── store.ts
│   ├── economy.ts
│   ├── economy.test.ts
│   ├── data.ts
│   ├── combat.ts
│   ├── combat.test.ts
│   ├── ui.ts
│   ├── audio.ts
│   ├── sprites.ts
│   ├── modes/
│   │   ├── village.ts
│   │   └── attack.ts
│   └── three/
│       ├── engine.ts
│       ├── scenery.ts
│       ├── models.ts
│       ├── assets.ts
│       └── paths.ts
├── server/                 Serveur Node.js (API, login Discord)
│   ├── index.ts
│   ├── auth.ts
│   └── auth.test.ts
├── scripts/
│   └── export-models.ts    Génère les fichiers .glb
├── guide/
│   ├── generate.ts         Génère guide/index.html
│   └── index.html          Guide de la Hutte du Chef (généré)
├── public/
│   └── models/             Modèles 3D (.glb) et sons (.mp3)
├── README.md               Documentation d'installation et de déploiement
├── package.json            Dépendances et scripts npm
├── package-lock.json       Versions exactes des dépendances
├── tsconfig.json           Configuration TypeScript
├── vite.config.ts          Configuration de Vite (serveur de dev)
├── railway.json            Configuration du déploiement Railway
├── .nvmrc                  Version de Node.js (24)
└── .gitignore              Fichiers exclus de Git
```

Dossiers générés ou locaux, non suivis par Git (voir `.gitignore`) :

- `node_modules/` : dépendances installées par `npm install`.
- `dist/` : résultat de `npm run build` (le site prêt à servir).
- `.data/` : sauvegardes en fichiers JSON, utilisées seulement sans `DATABASE_URL` (une par joueur).
- `.env` : variables secrètes locales (si tu en crées une).

## Racine du projet

| Fichier | À quoi il sert |
|---|---|
| `index.html` | Page HTML du jeu. Elle contient le HTML du panneau et charge `src/main.ts` comme point d'entrée. |
| `README.md` | Guide pour lancer le jeu en local, déployer sur Railway, configurer Discord, et règles de jeu. |
| `package.json` | Liste les dépendances (`three`, `fastify`, `pg`, `@fastify/static`) et les scripts : `dev`, `build`, `start`, `test`, `models`. |
| `package-lock.json` | Verrouille les versions exactes des dépendances. Ne pas éditer à la main. |
| `tsconfig.json` | Règles TypeScript (mode strict). Vérifie `src`, `server` et `scripts`, sans produire de fichiers. |
| `vite.config.ts` | Configure Vite : en développement, les appels `/api` sont redirigés vers le serveur sur le port 3000. |
| `railway.json` | Dit à Railway comment construire (`npm run build`), démarrer (`npm start`) et vérifier le service (`/api/health`). |
| `.nvmrc` | Version de Node.js attendue (24). |
| `.gitignore` | Exclut `node_modules`, `dist`, `.data`, `.DS_Store` et `.env`. |

## `src/` : le jeu côté navigateur

### Démarrage et interface

| Fichier | À quoi il sert |
|---|---|
| `src/main.ts` | Point d'entrée. Demande qui est connecté (`/api/me`), affiche l'écran de connexion Discord si nécessaire, charge la sauvegarde, charge les modèles 3D, puis lance le mode Village. Propose aussi le menu « Paramètre » (compte et son). |
| `src/store.ts` | Charge et enregistre la sauvegarde via l'API. En mode invité, l'identifiant vient du navigateur (`localStorage`). En mode Discord, la sauvegarde appartient au compte. `persist()` attend 500 ms avant d'envoyer, pour regrouper les changements. Gère aussi le rattachement d'une base invitée à un compte. |
| `src/ui.ts` | Panneau latéral en HTML pur. Chaque scène (village, attaque) fournit une fonction de rendu et un gestionnaire de clics. `refresh()` ne reconstruit le HTML que s'il a changé, pour ne pas casser les boutons ni le défilement. Fournit aussi `esc()` (échappement HTML) et `secs()` (formatage du temps). |
| `src/audio.ts` | Musique (les pistes du village se suivent, la piste de combat tourne pendant une attaque), effets sonores et panneau de volume. Mémorise les réglages dans `localStorage`. |
| `src/sprites.ts` | Icônes SVG dessinées à la main, pour le panneau (bâtiments, troupes, ressources). Pas de fichier image externe. |

### Règles du jeu

| Fichier | À quoi il sert |
|---|---|
| `src/data.ts` | **Fichier d'équilibrage.** Définit tous les bâtiments (`BUILDINGS`), toutes les troupes (`TROOPS`), les bases gobelines (`GOBLIN_BASES`) et les bases à attaquer (`SEARCH_BASES`). Contient aussi la taille de la grille (`GRID`), les coûts et les niveaux. C'est ici qu'on change un prix, un dégât ou une condition de déblocage. |
| `src/economy.ts` | **Règles du village.** Gère la sauvegarde (format `Save`), la production et le stock, les constructions et améliorations (avec des horodatages, donc la production continue hors ligne), la file d'entraînement, la recherche du laboratoire, les recherches de bases et les raids (`applyRaid`). Contient aussi `migrate()` pour mettre à jour les anciennes sauvegardes. Partagé avec le serveur. |
| `src/economy.test.ts` | Tests de `economy.ts` : déblocage des troupes, file d'entraînement, production, placement des bâtiments, recherche de bases. |
| `src/combat.ts` | **Simulation de combat**, sans rendu graphique. La classe `Battle` fait avancer les troupes et les défenses case par case, avec des positions en tuiles. Permet de tester le combat sans navigateur. |
| `src/combat.test.ts` | Tests de la simulation de combat et des règles liées aux troupes (recherche du laboratoire, niveaux, déblocages). |

### Modes (les écrans du jeu)

| Fichier | À quoi il sert |
|---|---|
| `src/modes/village.ts` | **Écran principal.** Affiche le village en 3D et gère les clics : construire, déplacer, améliorer, récolter, former des troupes, lancer une recherche de base. C'est le fichier le plus connecté du code (le graphe du projet le classe en tête). |
| `src/modes/attack.ts` | **Écran d'attaque.** Charge une base, lance `Battle`, anime les troupes et les projectiles (`flap` fait battre les ailes des troupes volantes), affiche les dégâts et le butin, puis enregistre le résultat. |

Un « mode » est une scène : `setMode()` dans `src/three/engine.ts` passe de l'une à l'autre.

### Moteur 3D : `src/three/`

| Fichier | À quoi il sert |
|---|---|
| `src/three/engine.ts` | Crée le moteur Three.js : rendu, caméra en orbite (rotation, déplacement, zoom), choix d'une case à la souris (`toWorld`), boucle d'animation, petites animations (`animate`), textes flottants (`floatText`) et barres de vie (`Bar`). |
| `src/three/models.ts` | **Modèles 3D en code.** Construit chaque bâtiment, troupe et objet à partir de formes simples (cubes, cylindres, sphères). Ces fonctions servent à générer les fichiers `.glb` (voir `scripts/export-models.ts`) et à créer les fantômes de placement. |
| `src/three/assets.ts` | Charge une fois les fichiers `.glb` de `public/models/` (`loadModels`), puis en donne des copies au reste du jeu (`building`, `troop`). |
| `src/three/paths.ts` | Indique où se trouve chaque fichier `.glb` (une seule ligne par type de chemin). |
| `src/three/scenery.ts` | Décor autour de la zone de jeu : marais, eau, arbres et accessoires. Il est généré de façon reproductible à partir d'un nombre de départ (`seed`). |

Le jeu ne construit pas les modèles au lancement : il charge les `.glb` déjà exportés. Après une modification de `models.ts`, il faut relancer `npm run models`.

## `server/` : le serveur

| Fichier | À quoi il sert |
|---|---|
| `server/index.ts` | **Serveur Fastify.** Sert le jeu (fichiers de `dist/` en production) et l'API : `/api/health`, `/api/me`, `/api/save` (lire et écrire la sauvegarde), `/api/save/claim` (rattacher une base invitée), `/api/players` et `/api/players/:uid/...` (lister les joueurs, voir une base, enregistrer un raid). Choisit PostgreSQL si `DATABASE_URL` est défini, sinon des fichiers dans `.data/`. Crée les tables au démarrage. |
| `server/auth.ts` | Connexion Discord (OAuth2). Crée et vérifie le cookie de session signé (HMAC, sans table de sessions), récupère le profil Discord et l'URL de l'avatar. |
| `server/auth.test.ts` | Tests des sessions : jeton valide, modifié, expiré ou signé avec une autre clé. |

Le serveur ne contient pas les règles du jeu : il stocke et vérifie les données, et importe `src/economy.ts` et `src/data.ts` pour appliquer les règles de raid.

## `scripts/` : outils de développement

| Fichier | À quoi il sert |
|---|---|
| `scripts/export-models.ts` | Lance `npm run models`. Exporte chaque modèle de `src/three/models.ts` en fichier `.glb` dans `public/models/`. À relancer après un changement de modèle. Il écrase les `.glb` existants, donc ne pas l'utiliser si tu as remplacé un modèle à la main. |

## `guide/` : guide de la Hutte du Chef

| Fichier | À quoi il sert |
|---|---|
| `guide/generate.ts` | Lit `src/data.ts` et écrit `guide/index.html` : ce que débloque chaque niveau de la Hutte du Chef, et la liste des troupes. Le guide se met à jour tout seul quand on change l'équilibrage. |
| `guide/index.html` | Page générée (ne pas l'éditer à la main, elle sera écrasée). |

## `public/` : fichiers servis tels quels

| Dossier | Contenu |
|---|---|
| `public/models/buildings/<bâtiment>/` | Un dossier par bâtiment, avec un fichier `.glb` par niveau (`level1.glb`…) et les versions gobelines (`goblin-level1.glb`…). |
| `public/models/troops/<troupe>/` | Un dossier par troupe, avec un `.glb` par niveau. |
| `public/models/audio/` | Musiques du village (`village-1.mp3`, `village-2.mp3`) et de combat (`combat.mp3`). |
| `public/models/audio/effects/` | Effets sonores (or, poulet, émeraude). |

Le fichier `village-1-test.mp3` est une piste de test. Aucun code ne la charge : tu peux la supprimer.

## `dist/` (généré, non suivi)

Résultat de `npm run build`. Contient la page du jeu et les fichiers JS et modèles prêts à servir. Il est recréé à chaque build : ne pas le modifier.

## `.data/` (local, non suivi)

Sans `DATABASE_URL` (en local), le serveur range une sauvegarde JSON par joueur ici. Sur Railway, la base PostgreSQL remplace ce dossier.

## Commandes utiles

| Commande | Ce qu'elle fait |
|---|---|
| `npm install` | Installe les dépendances. |
| `npm run dev` | Lance le serveur API (port 3000) et Vite (port 5173) pour le développement. |
| `npm run build` | Vérifie les types (`tsc`) puis construit le site dans `dist/`. |
| `npm start` | Lance le serveur (`server/index.ts`), qui sert `dist/` et l'API. |
| `npm test` | Lance tous les tests (`src/*.test.ts` et `server/*.test.ts`). |
| `npm run models` | Régénère les fichiers `.glb` à partir de `src/three/models.ts`. |
| `node guide/generate.ts` | Régénère `guide/index.html`. |

## Où modifier quoi

| Je veux… | Fichier à modifier |
|---|---|
| Changer un coût, une durée, des dégâts ou un déblocage | `src/data.ts` |
| Changer une règle de production, de construction ou de file | `src/economy.ts` |
| Changer le comportement d'un combat | `src/combat.ts` |
| Ajouter un bouton ou changer le panneau du village | `src/modes/village.ts`, `src/ui.ts` |
| Changer l'apparence 3D d'un bâtiment ou d'une troupe | `src/three/models.ts`, puis `npm run models` |
| Remplacer un modèle par un autre (Blender, pack CC0) | Remplacer le `.glb` dans `public/models/` (sans relancer `npm run models`) |
| Changer une route API ou la sauvegarde serveur | `server/index.ts` |
| Changer la connexion Discord | `server/auth.ts` |
| Changer la musique ou le son | `src/audio.ts` et `public/models/audio/` |
| Changer une icône du panneau | `src/sprites.ts` |

## Point d'attention

- `src/economy.ts` et `src/data.ts` sont utilisés à la fois par le navigateur et par le serveur. Une modification de ces fichiers change donc les deux côtés.
- `src/three/models.ts` et les fichiers `.glb` doivent rester synchronisés : après une modification de `models.ts`, relancer `npm run models`, sauf si le `.glb` a été remplacé à la main.
