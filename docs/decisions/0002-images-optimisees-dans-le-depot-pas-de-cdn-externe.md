# 0002 — Images : copies réduites dans le dépôt, sources brutes hors dépôt, pas de CDN externe

**Statut** : adopté (2026-11-30)

## Contexte

Les visuels fournis pèsent environ 75 Mo (51 Mo pour les 28 retenus), jusqu'à
7 200 px de côté. Question posée : « les images, on les met en ligne ou pas ? »
Options : service externe (Cloudinary), fichiers bruts dans le dépôt, copies
réduites dans le dépôt.

## Décision

- Les sources brutes restent dans `docs/sources/`, **ignoré par git**.
- Le script `npm run images` en tire une copie de travail (2 400 px max sur le
  grand côté, WebP qualité 90) dans `src/assets/`, versionnée : 28 images,
  51 Mo → 4 Mo, mesuré le 2026-11-30.
- Au build, Astro produit les variantes AVIF (et WebP en repli) aux largeurs
  affichées. Vercel les sert depuis son CDN.
- La correspondance source → nom de travail est écrite dans le script ; une
  source manquante fait échouer le script sans rien écrire.

## Pourquoi

- Aucun compte tiers à créer ni à maintenir, aucune clé, aucune facturation au
  volume ; le site reste entier dans son dépôt.
- 4 Mo versionnés restent raisonnables ; 75 Mo de binaires bruts alourdiraient
  chaque clone et chaque build Vercel.
- Cloudinary ne se justifierait que si Den devait changer les visuels sans
  redéployer, ce qui n'est pas demandé.

## Conséquences

- Ajouter un visuel : déposer la source dans `docs/sources/`, ajouter sa ligne
  au script, lancer `npm run images`, puis le citer dans le JSON.
- Les sources brutes ne sont sauvegardées que sur le disque de travail : leur
  copie hors machine est une action listée dans `A-FAIRE.md`.
- Les deux affiches SBKK sont recadrées (bande blanche de 108 px retirée) ;
  c'est une option du script, pas une retouche manuelle.
