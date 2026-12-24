# Makeup Brands API

Une API REST légère et une interface web interactive construites avec **Node.js** et **Express 5** pour explorer et filtrer les **200 plus grandes marques de maquillage** au monde.

---

## Table des matières

- [Fonctionnalités](#fonctionnalités)
- [Aperçu des données](#aperçu-des-données)
- [Structure du projet](#structure-du-projet)
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Configuration (`.env`)](#configuration-env)
- [Lancement du serveur](#lancement-du-serveur)
- [Documentation des endpoints](#documentation-des-endpoints)
- [Exemples d'utilisation](#exemples-dutilisation)
- [Sécurité](#sécurité)
- [Documentation détaillée du code](#documentation-détaillée-du-code)
- [Licence](#licence)

---

## Fonctionnalités

- Interface web HTML responsive avec barre de recherche, filtres par catégorie et pays, bouton de réinitialisation et compteur de résultats (`GET /`).
- API JSON filtrable sur les 200 marques (`GET /api/brands`).
- Liste alphabétique légère des noms de marques (`GET /api/brands-list`).
- Consultation d'une marque précise par son identifiant avec validation stricte (`GET /api/brands/:id`).
- Support CORS activé pour permettre l'accès depuis n'importe quel front-end.
- Configuration du port via variable d'environnement (`.env` et `dotenv`).
- Protection XSS via échappement HTML (`escapeHTML`) et validation des URLs (`http://` / `https://`).

---

## Aperçu des données

Le jeu de données (`data/brands.js`) regroupe **200 marques** réparties dans **11 catégories** et **21 pays**.

| Catégorie | Nombre de marques |
| --- | ---: |
| Luxury | 36 |
| Prestige | 35 |
| Drugstore | 34 |
| Clean Beauty | 31 |
| Indie | 15 |
| Professional | 13 |
| K-Beauty | 13 |
| Celebrity | 11 |
| J-Beauty | 6 |
| C-Beauty | 4 |
| Mass Market | 2 |
| **Total** | **200** |

---

## Structure du projet

```text
makeupbrand-api/
├── data/
│   └── brands.js          # Tableau de 200 marques de maquillage (exports nommé et par défaut)
├── docs/
│   ├── server.md          # Explication détaillée de server.js (fonctions, méthodes, props)
│   ├── brands.md          # Explication détaillée de data/brands.js (schéma, stats, exports)
│   ├── package.md         # Explication détaillée de package.json et package-lock.json
│   └── env.md             # Explication détaillée de .env et dotenv
├── .env                   # Variables d'environnement (PORT)
├── package.json           # Métadonnées, scripts et dépendances du projet
├── package-lock.json      # Versions exactes verrouillées des dépendances
├── server.js              # Serveur Express, interface HTML et routes API
└── README.md              # Documentation principale pour GitHub
```

---

## Prérequis

- **Node.js** (version récente recommandée, compatible avec les modules ES et Express 5)
- **npm** (inclus avec Node.js)

---

## Installation

1. Cloner le dépôt :
   ```bash
   git clone <url-du-depot>
   cd makeupbrand-api
   ```

2. Installer les dépendances :
   ```bash
   npm install
   ```

---

## Configuration (`.env`)

Le projet utilise `dotenv` pour charger les variables d'environnement depuis le fichier `.env` placé à la racine :

```env
PORT=5000
```

> **Conseil GitHub :** pensez à ajouter `.env` et `node_modules/` dans un fichier `.gitignore` avant de publier sur GitHub, puis à fournir un `.env.example` contenant `PORT=5000`.

---

## Lancement du serveur

| Commande | Description |
| --- | --- |
| `npm start` | Lance le serveur en mode normal (`node server.js`). |
| `npm run dev` | Lance le serveur avec redémarrage automatique à chaque modification (`nodemon server.js`). |

Une fois démarré (avec `PORT=5000`) :

- Interface web : `http://localhost:5000`
- API JSON : `http://localhost:5000/api/brands`

---

## Documentation des endpoints

| Méthode | Route | Format | Description |
| --- | --- | --- | --- |
| `GET` | `/` | HTML | Page web interactive avec tableau des marques et formulaire de filtres. |
| `GET` | `/api/brands` | JSON | Retourne la liste complète ou filtrée des objets marques (`{ total, brands }`). |
| `GET` | `/api/brands-list` | JSON | Retourne la liste alphabétique des noms de marques (`{ total, brands }`). |
| `GET` | `/api/brands/:id` | JSON | Retourne une marque par son `id` numérique (`200`), ou une erreur (`400` / `404`). |

### Paramètres de requête (Query Parameters)

Disponibles sur `GET /`, `GET /api/brands` et `GET /api/brands-list` (tous optionnels et insensibles à la casse) :

| Paramètre | Type | Comportement |
| --- | --- | --- |
| `search` | `string` | Recherche partielle dans `name`, `country` et `category`. |
| `category` | `string` | Filtre par correspondance exacte sur `category`. |
| `country` | `string` | Filtre par correspondance exacte sur `country`. |

---

## Exemples d'utilisation

### Récupérer toutes les marques
```bash
curl http://localhost:5000/api/brands
```

Réponse (`200 OK`) :
```json
{
  "total": 200,
  "brands": [
    {
      "id": 1,
      "name": "Chanel",
      "website": "https://www.chanel.com",
      "country": "France",
      "category": "Luxury"
    }
  ]
}
```

### Filtrer par catégorie et par pays
```bash
curl "http://localhost:5000/api/brands?category=Luxury&country=France"
```

### Rechercher un mot-clé
```bash
curl "http://localhost:5000/api/brands?search=beauty"
```

### Obtenir uniquement la liste alphabétique des noms
```bash
curl http://localhost:5000/api/brands-list
```

Réponse (`200 OK`) :
```json
{
  "total": 200,
  "brands": ["100% Pure", "3CE", "about-face", "..."]
}
```

### Récupérer une marque par son ID
```bash
curl http://localhost:5000/api/brands/1
```

Réponses possibles :
- `200 OK` : objet complet de la marque (`{ id, name, website, country, category }`)
- `400 Bad Request` : `{ "error": "Invalid brand ID" }` (si l'ID n'est pas un entier positif)
- `404 Not Found` : `{ "error": "Brand not found" }` (si aucune marque ne possède cet ID)

---

## Sécurité

- **Protection XSS** : la fonction `escapeHTML()` échappe `&`, `<`, `>`, `"` et `'` avant toute injection dans le HTML généré par `GET /`.
- **Validation des liens** : les URLs injectées dans `href` sont vérifiées avec `/^https?:\/\//i` pour empêcher les liens `javascript:` ou malveillants.
- **Validation des identifiants** : le paramètre `:id` est contrôlé avec `/^\d+$/` avant toute conversion numérique.
- **Liens externes sécurisés** : chaque lien utilise `target="_blank" rel="noopener noreferrer"`.

---

## Documentation détaillée du code

Chaque fichier du projet est expliqué en français (fonctions, méthodes, propriétés et fonctionnement interne) dans le dossier `docs/` :

- [`docs/server.md`](./docs/server.md) — Explication complète de `server.js` (Express, middlewares, `escapeHTML`, toutes les routes, toutes les méthodes JS et propriétés).
- [`docs/brands.md`](./docs/brands.md) — Explication complète de `data/brands.js` (schéma des objets, répartition des 200 marques, exports ES modules).
- [`docs/package.md`](./docs/package.md) — Explication complète de `package.json` et `package-lock.json` (propriétés, scripts, dépendances, `"type": "module"`).
- [`docs/env.md`](./docs/env.md) — Explication complète de `.env` et du chargement via `dotenv`.

---

## Licence

Projet distribué sous licence **ISC** (voir `package.json`).
