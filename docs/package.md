# Documentation détaillée — `package.json` et `package-lock.json`

`package.json` est le fichier manifeste du projet Node.js. Il décrit l'identité du projet, le système de modules, les scripts de commande et les bibliothèques nécessaires à son exécution et son développement.

---

## Contenu actuel de `package.json`

```json
{
  "name": "makeupbrand-api",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "type": "module",
  "dependencies": {
    "cors": "^2.8.6",
    "dotenv": "^18.0.10",
    "express": "^5.3.0"
  },
  "devDependencies": {
    "nodemon": "^3.1.14"
  }
}
```

---

## 1. Propriétés générales

| Propriété | Valeur actuelle | Explication détaillée |
| --- | --- | --- |
| `name` | `"makeupbrand-api"` | Nom unique du paquet/projet npm (minuscules, sans espaces). |
| `version` | `"1.0.0"` | Version actuelle selon le **Semantic Versioning (SemVer)** : `MAJEUR.MINEUR.PATCH`. |
| `description` | `""` | Description courte du projet (actuellement vide ; utile à remplir avant une publication npm). |
| `main` | `"index.js"` | Point d'entrée historique généré par défaut par `npm init`. **Note :** le véritable fichier principal de ce projet est `server.js`. |
| `keywords` | `[]` | Mots-clés facilitant la découverte du projet sur npm (actuellement vide). |
| `author` | `""` | Nom ou coordonnées de l'auteur (actuellement vide). |
| `license` | `"ISC"` | Licence open-source permissive autorisant l'utilisation, la modification et la redistribution avec conservation de la mention de copyright. |
| `type` | `"module"` | Active les **ES Modules (ESM)** (`import` / `export`) dans tous les fichiers `.js` du projet au lieu de CommonJS (`require` / `module.exports`). Cela rend obligatoire l'extension `.js` sur les imports relatifs (`"./data/brands.js"`). |

---

## 2. Propriété `scripts`

Les scripts permettent de lancer des commandes via `npm run <nom>` (avec un raccourci direct `npm start` pour `start` et `npm test` pour `test`).

| Script | Commande exécutée | Rôle |
| --- | --- | --- |
| `start` | `node server.js` | Lance le serveur en mode standard avec Node.js. Commande à utiliser en production ou pour un simple démarrage (`npm start`). |
| `dev` | `nodemon server.js` | Lance le serveur via `nodemon`, qui surveille les fichiers et redémarre automatiquement le processus à chaque sauvegarde (`npm run dev`). |
| `test` | `echo "Error: no test specified" && exit 1` | Script généré par défaut par `npm init` qui renvoie un code d'erreur `1`. Aucun test automatisé n'est encore configuré. |

---

## 3. Propriété `dependencies` (dépendances d'exécution)

Paquets indispensables au fonctionnement de l'application en production comme en développement (installés avec `npm install`).

| Paquet | Version | Rôle dans ce projet |
| --- | --- | --- |
| `express` | `^5.3.0` | Framework HTTP permettant de créer `app`, gérer les middlewares (`app.use`), définir les routes (`app.get`), lire `req.query` / `req.params`, renvoyer du HTML (`res.type().send()`) ou du JSON (`res.json()`), et démarrer le serveur (`app.listen`). |
| `cors` | `^2.8.6` | Middleware configurant les en-têtes CORS pour autoriser des clients front-end provenant d'autres origines (domaine ou port différent) à consommer l'API. |
| `dotenv` | `^18.0.10` | Charge automatiquement les paires `CLE=VALEUR` du fichier `.env` dans `process.env` grâce à `import "dotenv/config";`. |

---

## 4. Propriété `devDependencies` (dépendances de développement)

Paquets utilisés uniquement pendant le développement (non requis en production avec `npm install --omit=dev`).

| Paquet | Version | Rôle |
| --- | --- | --- |
| `nodemon` | `^3.1.14` | Outil de rechargement automatique qui relance `server.js` dès qu'un fichier `.js` est modifié. Utilisé par `npm run dev`. |

---

## 5. Comprendre le symbole `^` (caret) dans les versions

Le préfixe `^` autorise npm à installer des mises à jour **mineures** et **de correctif (patch)** compatibles, sans passer à la version majeure suivante :

- `"^5.3.0"` accepte `>= 5.3.0` et `< 6.0.0`.
- `"^2.8.6"` accepte `>= 2.8.6` et `< 3.0.0`.
- `"^18.0.10"` accepte `>= 18.0.10` et `< 19.0.0`.
- `"^3.1.14"` accepte `>= 3.1.14` et `< 4.0.0`.

---

## 6. Rôle de `package-lock.json`

`package-lock.json` est généré et mis à jour automatiquement par npm lors de `npm install`.

- Il enregistre l'**arbre exact** des dépendances (directes et indirectes/transitives) avec leurs versions précises, URLs de téléchargement et empreintes d'intégrité (`integrity`).
- Il garantit que n'importe quel développeur ou serveur exécutant `npm install` ou `npm ci` obtient exactement les mêmes versions.
- **Ne doit pas être modifié manuellement** et **doit être versionné sur GitHub**.
