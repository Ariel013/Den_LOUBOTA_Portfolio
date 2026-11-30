# 🧭 Journal de bord — Portfolio Den Loubota

> **Nouvelle session : LIS CE FICHIER EN PREMIER**, puis `CLAUDE.md`. Tu sauras
> où on en est, quoi faire ensuite et quoi éviter — sans relire tout le code.
>
> **Discipline** :
> 1. Au **démarrage** : lire les trois sections ci-dessous, puis agir / proposer.
> 2. En **fin de session** : mettre à jour « État & prochaine action », ajouter
>    une entrée au journal des sessions, consigner toute erreur en « Leçons ».
> 3. Convertir les dates relatives en absolues. Rester concis.

Carte des documents : `CLAUDE.md` (règles), `A-FAIRE.md` (hors code),
`PRODUCT.md` (public, ton, anti-références), `docs/conventions-code.md`
(comment écrire), `docs/commandes.md` (comment lancer), `docs/decisions/`
(pourquoi ces choix).

---

## 📍 État actuel & prochaine action

*(Mis à jour le 2026-11-30.)*

- **Version en prod** : aucune. Pas de projet Vercel relié.
- **État des branches** : dépôt sans aucun commit ; premier commit proposé,
  en attente de validation.
- **Recette au 2026-11-30** : `astro check` 0 erreur, build vert (3 pages),
  passe visuelle à 1440 et 375 px (sans animation, puis avec), visionneuse
  testée au clavier, menu mobile testé, page 404 et page anglaise vérifiées.
  Pas de test automatisé.
- **Prochaine action** : valider le premier commit, créer `dev` et `staging`,
  puis relier le dépôt à Vercel et vérifier l'URL servie (critère : les deux
  langues et une image AVIF répondent depuis l'URL Vercel).
- **En attente côté utilisateur** : voir `A-FAIRE.md` §4.

## 📓 Journal des sessions (plus récent en haut)

### 2026-11-30 — Amorce et première version : le poids des images décidait de la stack
Amorce du dépôt (CLAUDE.md, JOURNAL, A-FAIRE, ADR 0001 à 0004, PRODUCT.md,
conventions, workflow git, hook pre-push, sous-agents de revue). Site construit
en une page par langue, dans l'ordre du sommaire du PDF : accueil, à propos,
services, travaux (logos, packaging, affiches, flyers), processus, chiffres,
projet à l'honneur, expérience, contact. Visionneuse en `<dialog>` natif.

Décidé avec Kevin : photo = le PNG carré ; FR + EN ; hébergement Vercel.
Correspondances déduites des images : `marielle2.jpg` = African Youth
Mentorship ; `mix new 2.jpg` = pochette Tulenkey ; « Stage Intensif Semba » =
`AK2S STAGE 3.0.jpg`. Visuels du dossier absents du PDF non publiés, en
attente du client (Cathia Jewelry, Karisma, Art Fashion, charte Remedy,
savons, beurre de karité, cannelle, autres flyers AK2S, UKWC 2027).

Mesuré : sources retenues 51 Mo → copies de travail 4 Mo ; premier écran
mobile (375 px, cache vidé, serveur local sans compression) 175 Ko, page
entière défilée 400 Ko ; JavaScript total 51 Ko compressé.

Non vérifié : rendu sur un vrai téléphone, Safari/iOS, comportement en ligne.

## 🎓 Leçons apprises

### Un fond flouté rend le panneau fixe prisonnier de son parent (2026-11-30)
Le menu mobile s'ouvrait (bouton en croix) mais restait invisible.
Cause : `backdrop-filter` sur l'en-tête crée un bloc conteneur pour ses
descendants `position: fixed` ; le panneau prenait la hauteur de l'en-tête.
Règle : un panneau plein écran vit hors de tout parent qui a `transform`,
`filter` ou `backdrop-filter`.

### Une fente de révélation coupe les accents des capitales (2026-11-30)
« À PROPOS » s'affichait « A PROPOS », « ÉTIQUETTES » sans accent.
Cause : `overflow: hidden` sur la ligne d'un titre à interligne 0,92.
Règle : la fente (`.fente`) a une marge haute compensée ; vérifier un titre
accentué à chaque nouvelle animation de texte.
