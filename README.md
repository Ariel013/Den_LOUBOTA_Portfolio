# Portfolio — Den Loubota

Portfolio web de Den Loubota, graphiste et designer digital à Cotonou (Bénin) :
identités visuelles, logos, packaging, affiches et visuels événementiels.
Site statique bilingue (français à la racine, anglais sous `/en/`), transposé
du portfolio PDF de novembre 2026.

## Démarrer

```sh
npm install
npm run dev        # http://localhost:4321
```

Node 22.23 ou plus récent.

## Modifier le contenu

Tout le contenu (textes FR/EN, expériences, projets, contacts) est dans
`src/data/portfolio.json`. Le build vérifie le fichier : une traduction
manquante ou une image introuvable l'arrête avec le chemin en cause.

## Ajouter une image

1. Déposer la source dans `docs/sources/` (dossier non versionné).
2. Ajouter sa ligne dans `scripts/optimiser-images.mjs`.
3. `npm run images`, puis citer l'image dans le JSON (`dossier/nom`, sans extension).

## Documentation

`CLAUDE.md` (règles), `JOURNAL.md` (état), `A-FAIRE.md` (hors code),
`docs/decisions/` (choix d'architecture), `docs/commandes.md`.
