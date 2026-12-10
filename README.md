# Chez John Doe — commande en ligne

Application front-end du projet IFRAN B2 DEV : consulter et rechercher les plats, gérer un panier, puis transmettre une commande au serveur d'entraînement.

## Installation et lancement

Prérequis : Node.js 24 ou ultérieur.

```bash
npm install
npm run lint
npm run dev
```

Dans un second terminal, démarrez l'API :

```bash
node serveur/serveur.js
```

Vite sert l'application et transmet les requêtes `/api` au serveur local `http://localhost:3000`. Pour utiliser une autre API, définissez `VITE_API_URL` comme URL de base (par défaut : `/api`).

## Vérification de production

```bash
npm run build
npm run preview
```

La version optimisée est créée dans `dist/`. `npm run preview` permet de la vérifier localement.

## Répartition des user stories

| User story | Réalisation |
| --- | --- |
| US-01 à US-16 | Adolphe Kouassi |
| US-17 | Adolphe Kouassi |

## Compatibilité des navigateurs

Un transpileur traduit le JavaScript moderne en code que des navigateurs plus anciens peuvent exécuter. `@vitejs/plugin-legacy` applique cette transformation lors du build et génère des fichiers JavaScript de compatibilité dans `dist/assets/`. Les navigateurs modernes continuent d'utiliser le bundle moderne.
