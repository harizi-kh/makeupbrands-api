# Documentation détaillée — `data/brands.js`

`data/brands.js` contient la base de données en mémoire du projet : un tableau JavaScript nommé `brands` regroupant **200 marques de maquillage** classées par identifiant numérique de `1` à `200`.

---

## Sommaire

1. [Structure générale du fichier](#1-structure-générale-du-fichier)
2. [Propriétés de chaque objet marque](#2-propriétés-de-chaque-objet-marque)
3. [Exemples d'entrées](#3-exemples-dentrées)
4. [Répartition par catégorie (11 catégories)](#4-répartition-par-catégorie-11-catégories)
5. [Répartition par pays (21 pays)](#5-répartition-par-pays-21-pays)
6. [Exports du module](#6-exports-du-module)
7. [Méthodes JavaScript utiles sur `brands`](#7-méthodes-javascript-utiles-sur-brands)

---

## 1. Structure générale du fichier

```js
const brands = [
  { id: 1, name: "Chanel", website: "https://www.chanel.com", country: "France", category: "Luxury" },
  // ... 198 autres marques ...
  { id: 200, name: "SUGAR Cosmetics", website: "https://www.sugarcosmetics.com", country: "India", category: "Indie" },
];

export { brands };
export default brands;
```

- **`const brands`** : déclaration de constante empêchant de réaffecter la variable `brands` à un autre tableau ou une autre valeur. (Attention : en JavaScript, `const` n'empêche pas de modifier les éléments internes du tableau ; c'est pourquoi `server.js` fait une copie `[...brands]` avant de travailler dessus.)
- **Type** : `Array<Brand>` de longueur fixe `brands.length === 200`.

---

## 2. Propriétés de chaque objet marque

Chaque élément du tableau possède exactement **5 propriétés** :

| Propriété | Type | Description | Exemple |
| --- | --- | --- | --- |
| `id` | `number` | Identifiant unique et séquentiel allant de `1` à `200` (sans trou ni doublon). Utilisé par la route `GET /api/brands/:id`. | `1` |
| `name` | `string` | Nom officiel de la marque de maquillage. Utilisé pour la recherche (`search`), le tri dans `/api/brands-list` et l'affichage. | `"Chanel"` |
| `website` | `string` | URL officielle commençant par `https://`. Validée dans `server.js` avec `/^https?:\/\//i` avant d'être affichée dans `<a href="...">`. | `"https://www.chanel.com"` |
| `country` | `string` | Pays d'origine de la marque (en anglais). Sert au filtre exact `?country=...` et au menu déroulant des pays. | `"France"` |
| `category` | `string` | Positionnement ou segment principal de la marque. Sert au filtre exact `?category=...`, aux badges HTML et au menu déroulant des catégories. | `"Luxury"` |

---

## 3. Exemples d'entrées

```js
{ id: 1, name: "Chanel", website: "https://www.chanel.com", country: "France", category: "Luxury" }
{ id: 26, name: "MAC Cosmetics", website: "https://www.maccosmetics.com", country: "Canada", category: "Prestige" }
{ id: 61, name: "Fenty Beauty", website: "https://www.fentybeauty.com", country: "United States", category: "Celebrity" }
{ id: 116, name: "Maybelline New York", website: "https://www.maybelline.com", country: "United States", category: "Drugstore" }
{ id: 146, name: "Make Up For Ever", website: "https://www.makeupforever.com", country: "France", category: "Professional" }
{ id: 171, name: "3CE", website: "https://www.3ce.com", country: "South Korea", category: "K-Beauty" }
{ id: 184, name: "CANMAKE", website: "https://www.canmake.com", country: "Japan", category: "J-Beauty" }
{ id: 190, name: "Florasis", website: "https://www.florasis.com", country: "China", category: "C-Beauty" }
```

---

## 4. Répartition par catégorie (11 catégories)

| Catégorie | Nombre | Part (%) | Description |
| --- | ---: | ---: | --- |
| `Luxury` | 36 | 18.0% | Maisons de luxe et haute couture |
| `Prestige` | 35 | 17.5% | Marques haut de gamme vendues en parfumerie / grands magasins |
| `Drugstore` | 34 | 17.0% | Marques accessibles de grande distribution / pharmacie |
| `Clean Beauty` | 31 | 15.5% | Marques axées sur des formules clean / naturelles |
| `Indie` | 15 | 7.5% | Marques indépendantes |
| `Professional` | 13 | 6.5% | Marques conçues pour les maquilleurs pros / scène / cinéma |
| `K-Beauty` | 13 | 6.5% | Marques sud-coréennes |
| `Celebrity` | 11 | 5.5% | Marques fondées par des célébrités |
| `J-Beauty` | 6 | 3.0% | Marques japonaises (segment J-Beauty) |
| `C-Beauty` | 4 | 2.0% | Marques chinoises |
| `Mass Market` | 2 | 1.0% | Géants grand public (ex. O Boticário, Natura) |
| **Total** | **200** | **100%** | |

---

## 5. Répartition par pays (21 pays)

| Pays | Nombre de marques |
| --- | ---: |
| `United States` | 97 |
| `United Kingdom` | 22 |
| `France` | 21 |
| `South Korea` | 13 |
| `Japan` | 11 |
| `Italy` | 8 |
| `Canada` | 4 |
| `Germany` | 4 |
| `China` | 4 |
| `United Arab Emirates` | 2 |
| `Australia` | 2 |
| `Brazil` | 2 |
| `India` | 2 |
| `Sweden` | 1 |
| `Spain` | 1 |
| `Belgium` | 1 |
| `Switzerland` | 1 |
| `Israel` | 1 |
| `Denmark` | 1 |
| `Poland` | 1 |
| `Ireland` | 1 |
| **Total** | **200** |

---

## 6. Exports du module

```js
export { brands };
export default brands;
```

Le fichier fournit volontairement les **deux types d'exports ES Module** afin d'offrir une flexibilité maximale lors de l'import :

1. **Export nommé (`export { brands }`)** — utilisé actuellement dans `server.js` :
   ```js
   import { brands } from "./data/brands.js";
   ```
   Le nom entre accolades doit correspondre exactement à `brands`.

2. **Export par défaut (`export default brands`)** :
   ```js
   import brands from "./data/brands.js";
   ```
   Permet d'importer le tableau sous n'importe quel nom (ex. `import listeMarques from "./data/brands.js"`).

---

## 7. Méthodes JavaScript utiles sur `brands`

| Besoin | Code | Méthode / Syntaxe expliquée |
| --- | --- | --- |
| Compter les marques | `brands.length` | Propriété retournant la longueur du tableau (`200`). |
| Trouver par ID | `brands.find((b) => b.id === 1)` | Retourne le premier objet correspondant (ou `undefined`). |
| Filtrer par pays | `brands.filter((b) => b.country === "France")` | Retourne un nouveau tableau des marques françaises. |
| Extraire les noms | `brands.map((b) => b.name)` | Crée un tableau contenant uniquement les noms. |
| Lister les catégories uniques | `[...new Set(brands.map((b) => b.category))]` | Déduplique via `Set` puis reconvertit en tableau via spread `...`. |
| Trier les noms | `[...brands].sort((a, b) => a.name.localeCompare(b.name))` | Copie le tableau pour ne pas muter `brands`, puis trie selon l'ordre alphabétique localisé. |
