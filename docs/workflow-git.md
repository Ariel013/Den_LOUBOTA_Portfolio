# Workflow git

Dérivé de la méthode du coffre (`brain/00-methode/workflow-git.md`).

## La règle absolue

**Jamais de `git push` sans confirmation explicite, à chaque fois.** Le reste
(branche, `add`, `commit`, fusion locale, tag), l'agent l'exécute et l'annonce.

## Branches

```
main       ← PRODUCTION (Vercel). Reçoit uniquement staging.
 └ staging  ← RECETTE. Miroir de la prochaine prod.
    └ dev    ← INTÉGRATION.
       └ <type>/<slug>  ← une branche par tâche, issue de dev.
```

- Jamais de commit direct sur `main`, `staging`, `dev` (sauf le tout premier
  commit d'amorce, qui crée `main`).
- `type` ∈ `feat`, `fix`, `refactor`, `docs`, `chore`, `test`, `style`.
- Remontée un niveau à la fois, en local (fusions `--no-ff`), puis tag `vX.Y`
  sur `main`. Pas de PR web `dev → main`.
- Jamais de `reset --hard` sur une branche partagée.

## Séquence d'une tâche

1. Lire les docs que `CLAUDE.md` désigne.
2. Brancher `<type>/<slug>` depuis `dev` à jour.
3. Coder.
4. Vérifier : `npm run check`, `npm run build`, **et regarder la page** à 375,
   768 et 1440 px.
5. Revue de sécurité du diff, puis rapport de tâche.
6. `git add <chemins nommés>` (jamais `git add .` ni `-A`), `git commit`.
7. Après validation : remontée, confirmation avant chaque push.
8. Mettre à jour `A-FAIRE.md` et `JOURNAL.md`.

## Format de commit

```
<type>: <résumé court à l'impératif>

<corps optionnel : le pourquoi>
```

Jamais de propriété non mesurée dans un message de commit.
