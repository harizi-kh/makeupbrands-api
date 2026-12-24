# Documentation détaillée — `server.js`

`server.js` est le fichier principal de l'application : il configure le serveur **Express**, charge les variables d'environnement, applique les middlewares, protège le rendu HTML contre les failles XSS, expose l'interface web (`GET /`) ainsi que les routes JSON de l'API (`/api/brands`, `/api/brands-list`, `/api/brands/:id`), et démarre l'écoute HTTP.

---

## Sommaire

1. [Imports](#1-imports)
2. [Initialisation et configuration](#2-initialisation-et-configuration)
3. [Middlewares](#3-middlewares)
4. [Fonction `escapeHTML(str)`](#4-fonction-escapehtmlstr)
5. [Route `GET /` (Interface HTML)](#5-route-get--interface-html)
6. [Route `GET /api/brands` (API JSON complète)](#6-route-get-apibrands-api-json-complète)
7. [Route `GET /api/brands-list` (API JSON des noms)](#7-route-get-apibrands-list-api-json-des-noms)
8. [Route `GET /api/brands/:id` (API JSON par ID)](#8-route-get-apibrandsid-api-json-par-id)
9. [Démarrage du serveur (`app.listen`)](#9-démarrage-du-serveur-applisten)
10. [Récapitulatif des méthodes et propriétés utilisées](#10-récapitulatif-des-méthodes-et-propriétés-utilisées)
11. [Remarques et pistes d'amélioration](#11-remarques-et-pistes-damélioration)

---

## 1. Imports

```js
import express from "express";
import cors from "cors";
import "dotenv/config";
import { brands } from "./data/brands.js";
```

| Import | Rôle |
| --- | --- |
| `express` | Framework web Node.js permettant de créer le serveur HTTP, déclarer des routes (`app.get`) et gérer les requêtes/réponses (`req`, `res`). |
| `cors` | Middleware activant le *Cross-Origin Resource Sharing* pour autoriser des applications front-end hébergées sur une autre origine (domaine/port différent) à appeler cette API. |
| `"dotenv/config"` | Import à effet de bord (*side-effect import*) : charge immédiatement les variables du fichier `.env` dans `process.env` avant la suite du script. |
| `{ brands }` | Import **nommé** du tableau des 200 marques depuis `./data/brands.js`. L'extension `.js` est obligatoire en mode ES Module (`"type": "module"` dans `package.json`). |

---

## 2. Initialisation et configuration

```js
const app = express();
const PORT = process.env.PORT ;
```

- **`express()`** : crée une nouvelle instance d'application Express stockée dans `app`.
- **`process`** : objet global Node.js représentant le processus en cours d'exécution.
- **`process.env`** : propriété objet contenant toutes les variables d'environnement (système + celles chargées depuis `.env` par `dotenv/config`).
- **`process.env.PORT`** : lit la valeur de `PORT` (actuellement `5000` dans `.env`).

> **Note importante :** il n'y a actuellement pas de valeur de repli (comme `|| 3000`) si `.env` est absent ou ne définit pas `PORT`. Dans ce cas `PORT` vaudrait `undefined` et Node.js choisirait un port aléatoire disponible.

---

## 3. Middlewares

```js
app.use(cors());
app.use(express.json());
```

- **`app.use(middleware)`** : enregistre un middleware qui s'exécute sur chaque requête HTTP entrante avant d'atteindre les routes.
- **`cors()`** : ajoute automatiquement les en-têtes HTTP CORS (ex. `Access-Control-Allow-Origin: *`) aux réponses.
- **`express.json()`** : analyse automatiquement le corps (`req.body`) des requêtes envoyées avec `Content-Type: application/json` (utile si vous ajoutez des routes `POST`, `PUT` ou `PATCH` plus tard).

---

## 4. Fonction `escapeHTML(str)`

```js
function escapeHTML(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
```

### Ce qu'elle fait
Convertit les caractères spéciaux HTML en **entités HTML inoffensives** afin d'empêcher les attaques **XSS** (*Cross-Site Scripting*). Par exemple, si un utilisateur passe `?search=<script>alert(1)</script>`, la chaîne est affichée en texte (`&lt;script&gt;alert(1)&lt;/script&gt;`) au lieu d'être exécutée par le navigateur.

### Détail du paramètre, des méthodes et de l'ordre
- **`str`** : valeur d'entrée à sécuriser (texte, nombre comme `b.id`, etc.).
- **`String(str)`** : convertit n'importe quelle valeur en chaîne de caractères (`String(1)` → `"1"`), évitant une erreur si `str` n'est pas déjà une `string` (`.replace` n'existe que sur les chaînes).
- **`.replace(regex, remplacement)`** : méthode de `String` qui remplace les occurrences correspondant à l'expression régulière.
- **Drapeau `/g` (global)** : remplace **toutes** les occurrences dans la chaîne, et pas uniquement la première.
- **Ordre crucial** : `&` doit être remplacé **en premier**. Sinon, le `&` présent dans `&lt;`, `&gt;`, `&quot;` ou `&#39;` serait re-remplacé en `&amp;lt;` (double échappement).

| Caractère remplacé | Entité HTML | Risque évité |
| --- | --- | --- |
| `&` | `&amp;` | Création involontaire d'entités HTML |
| `<` | `&lt;` | Ouverture de balises HTML/JS (`<script>`) |
| `>` | `&gt;` | Fermeture de balises HTML |
| `"` | `&quot;` | Sortie d'attribut HTML entre guillemets doubles (`value="..."`) |
| `'` | `&#39;` | Sortie d'attribut HTML entre guillemets simples (`value='...'`) |

---

## 5. Route `GET /` (Interface HTML)

Signature : `app.get("/", (req, res) => { ... })`

- **`app.get(chemin, handler)`** : déclare une route HTTP `GET` pour le chemin racine `/`.
- **`req`** (*request*) : objet représentant la requête HTTP du client.
- **`res`** (*response*) : objet permettant de construire et d'envoyer la réponse au client.

### Étape A — Lecture et nettoyage des paramètres de requête

```js
const search = String(req.query.search ?? "").trim();
const category = String(req.query.category ?? "").trim();
const country = String(req.query.country ?? "").trim();
```

- **`req.query`** : propriété Express contenant les paramètres présents après `?` dans l'URL (ex. `/?search=dior&country=France` → `{ search: "dior", country: "France" }`).
- **`??` (opérateur de coalescence nulle)** : retourne `""` si la propriété est `null` ou `undefined`, tout en conservant une éventuelle chaîne vide ou `0`.
- **`String(...)`** : garantit que la variable est toujours une chaîne de caractères.
- **`.trim()`** : supprime les espaces inutiles au début et à la fin (ex. `"  dior  "` → `"dior"`).

### Étape B — Copie superficielle du tableau

```js
let list = [...brands];
```

- **`...` (spread operator / opérateur de décomposition)** : crée une **nouvelle copie** du tableau `brands` pour ne jamais modifier les données d'origine pendant le filtrage.

### Étape C — Filtrage par `search`, `category` et `country`

```js
if (search) {
    const q = search.toLowerCase();
    list = list.filter(
        (b) =>
            b.name.toLowerCase().includes(q) ||
            b.country.toLowerCase().includes(q) ||
            b.category.toLowerCase().includes(q)
    );
}
```

- **`.toLowerCase()`** : passe le texte en minuscules pour rendre la recherche **insensible à la casse** (`"DIOR"` correspond à `"Dior"`).
- **`.filter(callback)`** : méthode de `Array` qui renvoie un **nouveau tableau** contenant uniquement les éléments pour lesquels la fonction de rappel retourne `true`.
- **`b`** : représente chaque objet marque courant (`{ id, name, website, country, category }`).
- **`.includes(q)`** : méthode de `String` qui retourne `true` si la sous-chaîne `q` apparaît n'importe où dans la chaîne (recherche partielle).
- **`||` (OU logique)** : conserve la marque si `q` correspond à son nom, **ou** à son pays, **ou** à sa catégorie.

Pour `category` et `country` :
```js
if (category) {
    const cat = category.toLowerCase();
    list = list.filter((b) => b.category.toLowerCase() === cat);
}

if (country) {
    const ctry = country.toLowerCase();
    list = list.filter((b) => b.country.toLowerCase() === ctry);
}
```

- **`===` (égalité stricte)** : exige une correspondance **exacte** (et non partielle), toujours insensible à la casse grâce à `.toLowerCase()`.

### Étape D — Construction des listes uniques pour les `<select>`

```js
const categories = [...new Set(brands.map((b) => b.category))].sort();
const countries = [...new Set(brands.map((b) => b.country))].sort();
```

1. **`brands.map((b) => b.category)`** : transforme le tableau d'objets en tableau de chaînes contenant uniquement la propriété `category` (200 éléments avec doublons).
2. **`new Set(...)`** : crée un ensemble (`Set`), structure JS qui **élimine automatiquement tous les doublons**.
3. **`[...new Set(...)]`** : reconvertit le `Set` en tableau classique (`Array`) grâce à l'opérateur spread.
4. **`.sort()`** : trie les valeurs uniques par ordre alphabétique standard (UTF-16).

### Étape E — Génération des balises `<option>`

```js
const categoryOptions = categories
    .map(
        (c) =>
            `<option value="${escapeHTML(c)}"${c.toLowerCase() === category.toLowerCase() ? " selected" : ""}>${escapeHTML(c)}</option>`
    )
    .join("");
```

(Même logique pour `countryOptions` avec `countries` et `country`.)

- **`.map(callback)`** : transforme chaque nom de catégorie/pays en chaîne HTML `<option>...</option>`.
- **Opérateur ternaire `condition ? " selected" : ""`** : ajoute l'attribut HTML `selected` pour conserver le filtre actif après l'envoi du formulaire.
- **`escapeHTML(c)`** : protège à la fois l'attribut `value` et le texte affiché.
- **`.join("")`** : concatène le tableau de chaînes HTML en une seule chaîne, sans séparateur (sans `""`, `.join()` insérerait des virgules `,` indésirables dans le HTML).

### Étape F — Génération des lignes du tableau (`<tr>`)

```js
const rows = list
    .map((b) => {
        const safeUrl = /^https?:\/\//i.test(b.website) ? escapeHTML(b.website) : "#";
        return `
        <tr>
            <td>${escapeHTML(b.id)}</td>
            <td><strong>${escapeHTML(b.name)}</strong></td>
            <td><span class="badge">${escapeHTML(b.category)}</span></td>
            <td>${escapeHTML(b.country)}</td>
            <td><a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${escapeHTML(b.website)}</a></td>
        </tr>`;
    })
    .join("");
```

- **`/^https?:\/\//i.test(b.website)`** :
  - `^` : début de la chaîne.
  - `https?` : `http` suivi d'un `s` optionnel (`http` ou `https`).
  - `:\/\/` : les caractères `://` (les `/` sont échappés).
  - `/i` : insensible à la casse (`HTTP://` accepté).
  - `.test(...)` : méthode de `RegExp` qui retourne `true` ou `false`.
  - Si l'URL ne commence pas par `http://` ou `https://`, elle est remplacée par `"#"` pour bloquer tout lien dangereux (ex. `javascript:...`).
- **`target="_blank"`** : ouvre le site de la marque dans un nouvel onglet.
- **`rel="noopener noreferrer"`** : bonne pratique de sécurité empêchant l'onglet ouvert d'accéder à `window.opener` et masquant le référant.
- **Fallback vide** dans le template HTML : `${rows || '<tr><td colspan="5" class="empty">No brands match your filters.</td></tr>'}` affiche une ligne centrée sur 5 colonnes si `list` est vide (`rows` vaut alors `""`, une valeur *falsy*).

### Étape G — Envoi de la réponse HTML

```js
res.type("html").send(`<!DOCTYPE html> ... </html>`);
```

- **`res.type("html")`** : définit l'en-tête `Content-Type: text/html; charset=utf-8`.
- **`.send(...)`** : envoie la page HTML complète au navigateur (statut HTTP `200 OK` par défaut).
- **`brands.length`** et **`list.length`** : propriété indiquant respectivement le nombre total de marques (200) et le nombre de marques après filtrage.
- **Template literals (backticks `` `...` ``)** : permettent d'écrire des chaînes multilignes et d'interpoler des expressions JS avec `${...}`.
- **Formulaire `<form method="GET" action="/">`** : recharge `/` en plaçant les champs `name="search"`, `name="category"` et `name="country"` dans l'URL (`req.query`).

### Principales propriétés CSS intégrées
- `box-sizing: border-box` : inclut `padding` et `border` dans la largeur totale des éléments.
- `display: flex; flex-wrap: wrap; gap: 0.75rem` : aligne le formulaire sur une ligne flexible avec retour à la ligne automatique sur petits écrans.
- `flex: 1; min-width: 200px` : permet à la barre de recherche d'occuper l'espace restant sans devenir trop étroite.
- `border-collapse: collapse` : fusionne les bordures adjacentes des cellules du tableau.
- `border-radius: 999px` : donne une forme de pilule aux badges de catégorie.
- `box-shadow` : ajoute une ombre douce sous le tableau.

---

## 6. Route `GET /api/brands` (API JSON complète)

```js
app.get("/api/brands", (req, res) => {
    // ... même logique de lecture de req.query et de filtrage sur list ...

    res.json({
        total: list.length,
        brands: list,
    });
});
```

### Ce qu'elle fait
Renvoie au format JSON la liste des objets marques correspondant aux filtres optionnels `search`, `category` et `country`.

### Détail des méthodes et propriétés de réponse
- **`res.json(objet)`** : sérialise automatiquement l'objet JavaScript en JSON, définit l'en-tête `Content-Type: application/json; charset=utf-8` et envoie la réponse (`200 OK`).
- **`total`** : propriété numérique égale à `list.length` (nombre de résultats retournés après filtrage).
- **`brands`** : propriété tableau contenant les objets marques correspondants (`{ id, name, website, country, category }`).

---

## 7. Route `GET /api/brands-list` (API JSON des noms)

```js
app.get("/api/brands-list", (req, res) => {
    // ... même logique de filtrage sur list ...

    const names = list.map((b) => b.name).sort((a, b) => a.localeCompare(b));

    res.json({
        total: names.length,
        brands: names,
    });
});
```

### Ce qu'elle fait
Renvoie uniquement les **noms** des marques (sans `id`, `website`, `country`, ni `category`), triés alphabétiquement. Utile pour alimenter un menu déroulant ou une autocomplétion légère.

### Détail des méthodes spécifiques
- **`list.map((b) => b.name)`** : extrait la propriété `name` de chaque objet marque pour créer un tableau de chaînes.
- **`.sort((a, b) => a.localeCompare(b))`** : trie le tableau avec une fonction de comparaison personnalisée.
- **`a.localeCompare(b)`** : méthode de `String` qui compare deux chaînes selon les règles alphabétiques/linguistiques (meilleure gestion des accents et des minuscules/majuscules que `.sort()` sans argument). Elle retourne un nombre négatif (`a` avant `b`), positif (`b` avant `a`) ou `0` (égaux).
- **`names.length`** : nombre total de noms dans la réponse.

---

## 8. Route `GET /api/brands/:id` (API JSON par ID)

```js
app.get("/api/brands/:id", (req, res) => {
    const rawId = req.params.id;
    if (!/^\d+$/.test(rawId)) {
        return res.status(400).json({ error: "Invalid brand ID" });
    }

    const id = Number(rawId);
    const brand = brands.find((b) => b.id === id);

    if (!brand) {
        return res.status(404).json({ error: "Brand not found" });
    }

    res.json(brand);
});
```

### Ce qu'elle fait
Recherche et retourne une seule marque à partir de son identifiant numérique passé dans l'URL (ex. `/api/brands/1` → Chanel).

### Détail des propriétés, méthodes et codes HTTP
- **`:id`** : paramètre dynamique de route Express.
- **`req.params.id`** : récupère la valeur capturée dans l'URL sous forme de **chaîne de caractères** (`"1"`).
- **`/^\d+$/.test(rawId)`** : vérifie strictement que `rawId` contient **uniquement** un ou plusieurs chiffres :
  - `^` début, `\d+` un ou plusieurs chiffres (`0-9`), `$` fin.
  - Rejette `"abc"`, `"-1"`, `"1.5"` et `"12abc"` (contrairement à `parseInt("12abc")` qui accepterait `12`).
- **`!`** : négation logique (entre dans le `if` si la chaîne est invalide).
- **`return res.status(400).json(...)`** : le `return` stoppe immédiatement l'exécution de la route pour éviter d'envoyer une deuxième réponse.
- **`res.status(code)`** : définit le code HTTP de la réponse et retourne `res` pour pouvoir chaîner `.json(...)`.
- **`Number(rawId)`** : convertit la chaîne `"1"` en nombre `1` afin que la comparaison stricte `===` avec `b.id` fonctionne.
- **`brands.find((b) => b.id === id)`** : méthode de `Array` qui parcourt le tableau et retourne le **premier** élément satisfaisant la condition, ou `undefined` si aucun ne correspond.
- **Codes HTTP retournés** :
  - `400 Bad Request` (`{ error: "Invalid brand ID" }`) : format d'ID invalide.
  - `404 Not Found` (`{ error: "Brand not found" }`) : aucune marque trouvée avec cet ID.
  - `200 OK` : objet complet de la marque retourné directement via `res.json(brand)`.

---

## 9. Démarrage du serveur (`app.listen`)

```js
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Tableau des Marques http://localhost:${PORT}`);

});
```

- **`app.listen(port, callback)`** : démarre le serveur HTTP Express sur le port indiqué (`PORT`).
- **Fonction callback** : exécutée une seule fois lorsque le serveur est prêt à recevoir des connexions.
- **`console.log(...)`** : affiche deux messages dans le terminal avec l'URL locale d'accès (ex. `http://localhost:5000`).

---

## 10. Récapitulatif des méthodes et propriétés utilisées

### Express (`app`, `req`, `res`)
| Élément | Type | Rôle |
| --- | --- | --- |
| `express()` | Fonction | Crée l'application serveur |
| `app.use()` | Méthode | Enregistre un middleware global |
| `express.json()` | Middleware | Parse le JSON dans `req.body` |
| `app.get()` | Méthode | Définit une route HTTP `GET` |
| `app.listen()` | Méthode | Lance l'écoute sur un port |
| `req.query` | Propriété | Paramètres d'URL après `?` |
| `req.params.id` | Propriété | Paramètre dynamique `:id` de la route |
| `res.type()` | Méthode | Définit l'en-tête `Content-Type` |
| `res.send()` | Méthode | Envoie la réponse (ici HTML) |
| `res.status()` | Méthode | Définit le code HTTP (`400`, `404`, etc.) |
| `res.json()` | Méthode | Envoie une réponse sérialisée en JSON |

### JavaScript standard
| Élément | Type | Rôle |
| --- | --- | --- |
| `String(x)` | Fonction | Convertit `x` en chaîne |
| `Number(x)` | Fonction | Convertit `x` en nombre |
| `.replace()` | Méthode `String` | Remplace des occurrences via regex |
| `.trim()` | Méthode `String` | Supprime les espaces en début/fin |
| `.toLowerCase()` | Méthode `String` | Convertit en minuscules |
| `.includes()` | Méthode `String` | Teste la présence d'une sous-chaîne |
| `.localeCompare()` | Méthode `String` | Compare alphabétiquement selon la locale |
| `.filter()` | Méthode `Array` | Filtre les éléments selon une condition |
| `.map()` | Méthode `Array` | Transforme chaque élément du tableau |
| `.sort()` | Méthode `Array` | Trie les éléments |
| `.join()` | Méthode `Array` | Assemble les éléments en une chaîne |
| `.find()` | Méthode `Array` | Trouve le premier élément correspondant |
| `.length` | Propriété `Array` | Nombre d'éléments |
| `new Set()` | Constructeur | Collection de valeurs uniques |
| `RegExp.prototype.test()` | Méthode `RegExp` | Teste si une chaîne correspond à une regex |
| `[...x]` | Syntaxe (spread) | Copie un tableau ou convertit un `Set` en tableau |
| `??` | Opérateur | Coalescence nulle (valeur par défaut si `null`/`undefined`) |
| `process.env.PORT` | Propriété Node.js | Variable d'environnement `PORT` |

---

## 11. Remarques et pistes d'amélioration

- **Factorisation** : la logique de filtrage (`search`, `category`, `country`) est répétée dans `GET /`, `GET /api/brands` et `GET /api/brands-list`. Elle pourrait être extraite dans une fonction utilitaire `filterBrands(query)`.
- **Port par défaut** : ajouter une valeur de repli (ex. `const PORT = process.env.PORT || 3000;`) sécuriserait le lancement si `.env` est absent.
- **Paramètres répétés** : si un client envoie `?search=a&search=b`, Express place un tableau dans `req.query.search` ; `String(["a", "b"])` produirait `"a,b"`.
- **Log du port** : les deux `console.log` dans `app.listen` affichent actuellement la même URL.
