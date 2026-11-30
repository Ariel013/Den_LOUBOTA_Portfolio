# Conventions de code

## Langue

Français pour le code du domaine, les commentaires et les docs (`contenu`,
`projet`, `visionneuse`, `afficher`). Termes techniques imposés par les
outils en anglais (`props`, `sizes`, `srcset`).

## Contenu et rendu

- Tout texte et toute image du portfolio viennent de `src/data/portfolio.json`
  via `src/lib/contenu.ts`. Un composant ne contient que du rendu.
- Un texte visible est `{ "fr", "en" }`. Une nouvelle clé du JSON s'ajoute au
  schéma zod dans la même tâche.
- Les textes d'interface (boutons, menu, libellés d'accessibilité) sont dans
  `src/i18n/interface.ts`, jamais en dur dans un composant.
- Une image du JSON est citée `dossier/nom`, sans extension ; `image()` la
  résout et échoue au build si elle n'existe pas.

## Images

- `<Picture>` avec `formats={['avif']}`, `fallbackFormat="webp"`, des `widths`
  explicites et un `sizes` qui décrit la largeur réellement affichée.
- Jamais de PNG de repli (un repli PNG pesait 6,5 Mo pour une affiche).
- Un visuel avec du texte (affiche, étiquette) n'est jamais recadré au point
  de couper ce texte : ratio natif, ou `object-contain`.

## Mouvement

- Attributs, pas de code ad hoc : `data-revele="titre|bloc|oeuvre"`,
  `data-compteur`, `data-trace`, `data-parallaxe`, `data-hero`.
- Le contenu reste visible sans JavaScript (classe `.anime` posée par le
  `<head>`, retirée par le filet si le module ne démarre pas).
- `prefers-reduced-motion: reduce` coupe tout.
- Séries d'œuvres : `data-defilant="courbe|vitrine|pile|eventail"` (logos, packaging,
  affiches, flyers), piste `data-piste`, cartes `data-carte`, commandes `Commandes.astro`.
  Sans JS : rangée à défilement natif ; avec réduction des animations : commandes
  sans effet. Deux séries voisines ne partagent pas le même comportement.
- Relief 3D, une seule grammaire (`RELIEF` dans `src/scripts/relief.ts`) :
  toute carte porte `data-carte3d` (inclinaison vers le pointeur, levée, ombre
  opposée, reflet) et entre avec `data-revele="carte"` (elle se lève depuis la
  profondeur, comme les œuvres). Pièces maîtresses : `data-relief="amplitude"`,
  couches `data-profondeur="z"`. Une nouvelle carte sans ces attributs casse
  l'homogénéité.
- Univers des logiciels : `data-univers`, astres `data-astre` ; positions par
  `src/lib/univers.ts`, la même fonction côté rendu et côté animation.
- Classes posées par le `<head>` : `.defilants` (JS actif) et `.relief3d`
  (animations permises) ; toute disposition JS se décrit en CSS sous ces
  classes pour être en place au premier rendu (pas de saut de mise en page).
- Une ligne de titre animée passe dans `.fente` (marge pour les accents).

## Couleurs (contrastes mesurés)

| Usage | Jeton | Contraste |
|---|---|---|
| Grand titre or sur crème | `or` | 3,37:1 (grand texte seulement) |
| Petit texte or sur crème | `or-texte` | 5,57:1 (5,01:1 sur `creme-2`) |
| Petit texte sur sable | `encre` | 9,22:1 (`or-texte` : 3,84:1, grands titres seulement) |
| Petit texte or sur anthracite | `or-clair` | 6,31:1 |
| Titre sable sur anthracite | `sable` | 9,22:1 |
| Petit texte sur aplat or | `encre` | 4,45:1 (gras ou ≥ 18 px) |

Pas de tiret cadratin dans la copie affichée. Pas de bordure latérale colorée
comme accent. Pas de texte en dégradé.

## États d'écran

Site statique sans données distantes ni compte : la plupart des onze états de
la méthode ne peuvent pas arriver. Ils sont écrits ici pour ne pas être oubliés.

| État | Composant / comportement | Statut |
|---|---|---|
| Vide | Une section sans projet est refusée par le schéma (`min(1)`) | sans objet à l'écran |
| Chargement | Images à dimensions réservées (`width`/`height`), pas de saut de mise en page ; visionneuse : image en fondu au chargement | en place |
| Erreur | Sans objet (aucun appel réseau applicatif) | — |
| Hors ligne | Sans objet pour l'instant (pas de service worker) | — |
| Réseau lent | Images paresseuses, AVIF aux tailles affichées ; le texte s'affiche avant les images | en place |
| Aucun résultat | Sans objet (pas de recherche) | — |
| Accès refusé | Sans objet (pas de compte) | — |
| 404 | `src/pages/404.astro`, bilingue, retour aux deux accueils | en place |
| Session expirée | Sans objet | — |
| Validation de formulaire | Sans objet (contact par WhatsApp / e-mail) | à concevoir si un formulaire arrive |
| Succès | Sans objet | — |

Règle : aucune surface livrée sans relire ce tableau ; un nouvel état possible
(formulaire, filtre) y entre avec son composant dans la même tâche.
