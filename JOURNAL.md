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

- **Version en prod** : `v0.8` poussée sur `main` le 2026-11-30 (tags v0.1 à
  v0.8). **Non vérifié** : que Vercel l'ait construite et servie ; l'adresse
  publique n'a jamais été relevée. Kevin a dit voir le site en ligne, sans URL.
- **État des branches** : `main` = `staging` = `dev` (à jour avec GitHub).
- **Recette au 2026-11-30** (mesurée, Chromium et Firefox, simulations) :
  `astro check` 0 erreur, build vert ; largeur de page 375 px exactement à
  375 px (au chargement et après défilement) ; CLS 0 mobile, 0,002 bureau ;
  premier écran mobile 182 Ko ; axe : 6 contrastes restants, tous sur des
  chiffres décoratifs masqués aux lecteurs d'écran. **Jamais vu** : Safari,
  vrai iPhone, vrai pavé tactile.
- **Prochaine action** : test sur un vrai iPhone (anneau 3D, vitrine, pile,
  éventail, largeur de page), puis relever l'adresse de production.
- **En attente côté utilisateur** : CV publié encore inachevé (« lien Behance /
  xxxx ») ; décision WebGL (souhait de Den, recommandation : non) ; voir
  `A-FAIRE.md` §4.

## 📓 Journal des sessions (plus récent en haut)

### 2026-11-30 (après clôture) — Logiciels en univers
Demande de Kevin : les logiciels comme des étoiles qui gravitent autour d'un
globe, reliées par des lignes. Globe or au signe Moz Art (méridiens animés en
SVG), deux orbites inclinées, astres qui passent devant et derrière le globe,
constellation et rayons recalculés à chaque image ; l'astre survolé s'arrête
et s'allume. Géométrie commune au rendu et à l'animation (`src/lib/univers.ts`) :
sans JS ou avec réduction des animations, l'univers est complet et immobile.
Lecteurs d'écran : une liste « Logiciels » de sept noms.

### 2026-11-30 (clôture) — Capitalisation
Trois leçons montées au coffre (disposition JS dès le premier rendu, clip-path
d'animation, largeur de page au chargement) et huitième occurrence de
`pkill -f` qui tue sa propre commande (six fois dans la session). Huit versions
mises en ligne en une journée sans test sur vrai téléphone : à ne pas refaire.

### 2026-11-30 (nuit, retours mobile) — Services, vitrine, processus, chiffres
Mobile : services en grille 2 × 3 (cartes compactes) ; vitrine du packaging
avec cartes plus étroites et voisines rapprochées, visibles comme au bureau ;
processus en une étape par ligne (icône à gauche, fil pointillé). Chiffres :
le flyer Glow & Move n'est plus recadré par la parallaxe, il s'affiche entier
en carte 3D. Corrigé : la page débordait de 29 px à 375 px (titres qui
glissent, anneau) ; chaque section rogne désormais son dépassement.

### 2026-11-30 (nuit, fin) — Titres animés, PORTFOLIO réduit
Titre d'accueil réduit d'environ 9 %. Grands titres : lettres qui basculent
une à une hors de leur fente, puis deux lignes qui glissent en sens contraire
au défilement. Texte lu d'un seul tenant par les lecteurs d'écran.

### 2026-11-30 (nuit, suite) — Packaging en vitrine 3D, gestes à deux doigts
Packaging : le rayon plat devient une vitrine 3D (produit du centre de face,
voisins de profil serrés derrière, reflet au sol), cartes de même format.
Encart « Une marque qui donne faim » retiré du contenu, à la demande de Kevin.
Affiches (pile) et flyers (éventail) : le pavé tactile à deux doigts les fait
tourner, sans bloquer le défilement vertical de la page.

### 2026-11-30 (nuit) — Une seule 3D pour toutes les cartes
Retour de Kevin : la 3D n'était pas homogène (anneau, rayon, cartes plates).
Grammaire commune dans relief.ts : toutes les cartes (œuvres, services,
encarts, logiciels, étapes) s'inclinent, se soulèvent et prennent la lumière
de la même façon ; toutes entrent en se levant depuis la profondeur.
L'inclinaison propre au rayon est supprimée au profit de la commune.

### 2026-11-30 (soir) — Audit front et relief 3D
Audit Playwright + axe (375 et 1440 px). Corrigé : saut de mise en page au
bureau (CLS 0,669 → 0,002, cause : pile et éventail disposés par JS après le
premier rendu), contrastes (or-texte assombri à #8a520c, titre du projet à
l'honneur sur sable, compteurs des défilants), cibles tactiles (langue, menu,
téléphone, e-mail, haut de page à 44 px). Relief 3D en CSS : logos en anneau
qu'on fait tourner, portrait et affiche du projet à l'honneur qui pivotent
vers la souris (au doigt : au défilement). Option WebGL (souhait de Den) non
faite : nouvelle dépendance, décision en attente.

### 2026-11-30 (suite) — Retours de Den : contenu complété, grilles pilotées par le format
Logos en carrousel sur mobile (scroll-snap natif). Réponses de Den intégrées :
réseaux retirés du schéma, CV téléchargeable, 12 visuels ajoutés, signe Moz Art
redessiné en vecteur (icône d'en-tête, favicon, icône iOS), cinq pays, freelance,
années UKWC. Les grilles packaging, affiches et flyers se calculent désormais
d'après le rapport largeur/hauteur de chaque image : ajouter un projet au JSON
ne demande plus de retoucher le composant.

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

### Mesurer la largeur de page dès le chargement, pas seulement après défilement (2026-11-30)
Les titres qui glissent élargissaient la page à 404 px sur un écran de 375 :
le téléphone dézoome alors tout le site. L'audit mesurait après défilement et
ne l'avait pas vu. Règle : vérifier `scrollWidth` au chargement ET après
défilement ; toute section rogne son dépassement horizontal (`overflow-x: clip`).
Coffre : `brain/10-lecons/la-largeur-de-page-se-mesure-au-chargement-et-apres-defilement.md`.

### Un clip-path laissé en place rogne l'ombre en carré (2026-11-30)
Le portrait de l'accueil montrait des coins gris carrés sous ses angles arrondis.
Cause : l'animation d'ouverture finissait sur un clip-path conservé ; l'ombre
portée était découpée par lui. Règle : un clip-path d'animation est retiré à la
fin (clearProps) ; l'arrondi reste porté par border-radius + overflow.
Coffre : `brain/10-lecons/un-clip-path-d-animation-se-retire-a-la-fin.md`.

### Un script qui change la mise en page passe avant celui qui la mesure (2026-11-30)
Les flyers en éventail restaient invisibles au défilement.
Cause : le module des défilants transformait les rangées en pile et en éventail
après que les animations avaient mesuré leurs points de déclenchement.
Règle : charger tout module qui modifie la mise en page avant celui des
animations au défilement ; tester en défilant à la molette, pas par saut direct.
Coffre : `brain/10-lecons/une-disposition-posee-par-script-existe-des-le-premier-rendu.md`.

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
