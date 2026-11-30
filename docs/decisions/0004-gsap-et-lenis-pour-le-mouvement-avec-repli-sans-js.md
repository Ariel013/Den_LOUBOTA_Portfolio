# 0004 — GSAP et Lenis pour le mouvement, avec repli sans JavaScript

**Statut** : adopté (2026-11-30)

## Contexte

Le PDF est statique ; la version web doit « vivre » (ouverture de l'accueil,
titres qui montent, œuvres dévoilées, compteurs). Options : CSS seul
(animations liées au défilement, support partiel), Motion, GSAP + ScrollTrigger.
Une dépendance d'animation est un choix structurant (méthode du coffre).

## Décision

- GSAP 3 et son module ScrollTrigger (gratuits, licence standard), Lenis pour
  le défilement doux. Environ 50 Ko compressés pour tout le JavaScript du site.
- Le contenu est **visible sans JavaScript** : un script en ligne du `<head>`
  pose la classe `.anime` qui masque les éléments `[data-revele]` ; le module
  d'animation les révèle. S'il ne s'est pas lancé après 2,5 s, le filet retire
  la classe.
- `prefers-reduced-motion: reduce` : aucune animation, aucun défilement doux.

## Pourquoi

- ScrollTrigger gère les déclenchements par lots, le défilement lié (tracé du
  processus, parallaxe) et le rafraîchissement après chargement des images,
  ce que le CSS seul ne couvre pas partout aujourd'hui.
- Pas de React dans le projet : Motion perdrait son principal avantage.

## Conséquences

- Une nouvelle animation passe par les attributs `data-revele`, `data-compteur`,
  `data-trace`, `data-parallaxe` ; pas de style d'animation écrit en dur.
- Lenis est suspendu pendant l'ouverture du menu et de la visionneuse.
- Ne résout pas : une politique de sécurité du contenu (CSP) devra autoriser
  le script en ligne du `<head>` par empreinte.
