# Documentation détaillée — `.env`

Le fichier `.env` stocke les **variables d'environnement** locales de l'application sous forme de paires `CLE=VALEUR`. Il permet de séparer la configuration (comme le port d'écoute) du code source JavaScript.

---

## Contenu actuel

```env
PORT = 5000
```

---

## 1. Variable définie

| Variable | Valeur | Type après chargement | Rôle |
| --- | --- | --- | --- |
| `PORT` | `5000` | `string` (`"5000"`) dans `process.env.PORT` | Définit le port TCP sur lequel le serveur Express écoute les requêtes (`http://localhost:5000`). |

### Détail de syntaxe
- La bibliothèque `dotenv` accepte les espaces autour du signe `=` (`PORT = 5000` est interprété comme `PORT="5000"`). Toutefois, par convention, on écrit généralement sans espaces : `PORT=5000`.
- Dans Node.js, toutes les propriétés de `process.env` sont toujours stockées sous forme de **chaînes de caractères** (`"5000"`), et `app.listen()` accepte aussi bien une chaîne numérique qu'un nombre.

---

## 2. Comment `.env` est chargé dans le projet

À la ligne 3 de `server.js` :

```js
import "dotenv/config";
```

Cet import lit automatiquement le fichier `.env` situé dans le répertoire de travail courant (`makeupbrand-api/`) et injecte chaque variable dans l'objet global **`process.env`**, ce qui rend `process.env.PORT` accessible immédiatement à la ligne 7 :

```js
const PORT = process.env.PORT ;
```

> **Attention :** comme `server.js` ne définit pas de valeur par défaut (ex. `|| 3000`), si le fichier `.env` est supprimé ou ne contient pas `PORT`, `process.env.PORT` vaudra `undefined`. Node.js démarrera alors le serveur sur un port aléatoire attribué par le système d'exploitation.

---

## 3. Bonnes pratiques pour GitHub

1. **Ne jamais pousser `.env` sur GitHub** (surtout s'il venait à contenir des clés API, mots de passe ou tokens). Ajoutez un fichier `.gitignore` à la racine avec :
   ```gitignore
   node_modules/
   .env
   ```
2. **Créer un fichier `.env.example`** (sans valeurs secrètes) que vous versionnez sur GitHub pour indiquer aux autres développeurs quelles variables configurer :
   ```env
   PORT=5000
   ```
3. **En hébergement cloud** (Render, Railway, Fly.io, etc.), la plateforme injecte généralement sa propre variable `PORT` dans `process.env` sans avoir besoin de fichier `.env`.
