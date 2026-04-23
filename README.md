# Chroniques de la Lune Noire — Jeu de Rôle Solo

Jeu de rôle solo dark fantasy dans l'univers des *Chroniques de la Lune Noire* et *Gobor Bay*, utilisant les règles Pathfinder 2e. Le Maître du Jeu est une intelligence artificielle.

---

## Lancer le jeu

1. Téléchargez ou clonez ce dossier sur votre ordinateur
2. Ouvrez le fichier **`index.html`** dans votre navigateur (double-clic suffit)
3. C'est tout — aucune installation requise

---

## Obtenir une clé API (obligatoire)

Le jeu a besoin d'une clé API pour que l'IA puisse jouer le rôle du MJ. Deux options :

### Option A — OpenRouter (recommandé, gratuit possible)

OpenRouter est un service qui donne accès à de nombreux modèles d'IA, dont certains **entièrement gratuits**.

**Étape 1 — Créer un compte**

1. Allez sur [openrouter.ai](https://openrouter.ai)
2. Cliquez sur **Sign In** en haut à droite
3. Connectez-vous avec Google ou créez un compte avec votre email

**Étape 2 — Créer une clé API**

1. Une fois connecté, cliquez sur votre avatar en haut à droite → **Keys**
2. Cliquez sur **Create Key**
3. Donnez-lui un nom (ex : "jeu lune noire") et cliquez **Create**
4. Une clé s'affiche, elle commence par `sk-or-v1-...`
5. **Copiez-la immédiatement** — elle ne sera plus visible ensuite

> Si vous oubliez de la copier, supprimez-la et recréez-en une nouvelle.

**Étape 3 — Choisir un modèle gratuit**

Sur OpenRouter, les modèles marqués `:free` sont gratuits et sans limite de temps. Deux bons choix (change réuglièrement, donc possiblement plus disponibles) :

| Modèle | Qualité | Coût |
|--------|---------|------|
| `nvidia/nemotron-3-nano-30b-a3b:free` | Excellente | Gratuit |
| `google/gemma-4-31b-it:free` | Très bonne | Gratuit |



> Les modèles gratuits peuvent être plus lents aux heures de pointe. Si les réponses mettent trop de temps, essayez l'autre modèle.

---

### Option B — Anthropic (payant, meilleure qualité narrative)

1. Allez sur [console.anthropic.com](https://console.anthropic.com)
2. Créez un compte et ajoutez un moyen de paiement
3. Allez dans **API Keys** → **Create Key**
4. La clé commence par `sk-ant-...`
5. Copiez-la

Le modèle utilisé automatiquement est Claude Sonnet — excellent pour la narration, mais chaque partie consomme quelques centimes.

---

## Configurer la clé dans le jeu

### Méthode 1 — Dans le fichier config.js (recommandé)

Cette méthode permet de ne pas ressaisir la clé à chaque ouverture du jeu.

1. Ouvrez le fichier **`config.js`** dans un éditeur de texte (Notepad, TextEdit, VS Code…)
2. Remplissez les champs :

**Avec OpenRouter :**
```js
const CONFIG = {
  apiKey:   'sk-or-v1-votre-clé-ici',
  provider: 'openrouter',
  model:    'google/gemini-2.0-flash-exp:free',
};
```

**Avec Anthropic :**
```js
const CONFIG = {
  apiKey:   'sk-ant-votre-clé-ici',
  provider: 'anthropic',
  model:    '',
};
```

3. Enregistrez le fichier
4. Rechargez `index.html` dans le navigateur — le jeu démarre directement

### Méthode 2 — Dans l'interface au démarrage

Si vous laissez `config.js` vide (`apiKey: ''`), un écran de saisie apparaît à chaque ouverture. Sélectionnez le provider, entrez la clé, choisissez le modèle, et cliquez sur **Entrer dans l'obscurité**.

---

## Sauvegardes

- La partie est **sauvegardée automatiquement** dans votre navigateur après chaque action
- Pour reprendre, ouvrez simplement `index.html` à nouveau
- Bouton **Exporter JSON** : télécharge votre sauvegarde dans un fichier — utile pour la conserver ou la transférer
- Bouton **Importer JSON** : recharge une sauvegarde exportée

> La sauvegarde est liée à votre navigateur. Si vous changez de navigateur ou d'ordinateur, utilisez Export/Import.

---

## Problèmes fréquents

**Page noire à l'ouverture**
→ Rechargez la page (F5). Si le problème persiste, vérifiez que les fichiers `style.css` et `game.js` sont bien dans le même dossier que `index.html`.

**"Erreur API 401"**
→ La clé API est incorrecte ou expirée. Vérifiez qu'elle est bien copiée en entier dans `config.js`.

**"Erreur API 429"**
→ Trop de requêtes. Attendez une minute et réessayez. Sur les modèles gratuits, cela arrive aux heures de pointe.

**Le MJ ne répond plus / réponse vide**
→ Le modèle gratuit est peut-être temporairement indisponible. Essayez un autre modèle gratuit dans `config.js`.

**La sauvegarde a disparu**
→ Elle est stockée dans le navigateur. Si vous avez vidé l'historique ou les données de navigation, la sauvegarde a été effacée. Pensez à exporter régulièrement.
