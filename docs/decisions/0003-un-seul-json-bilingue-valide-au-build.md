# 0003 — Un seul fichier JSON bilingue, validé au build

**Statut** : adopté (2026-11-30)

## Contexte

Demande : « pour les infos on utilisera un JSON », site en français et en
anglais. Options : un JSON par langue, un JSON unique avec chaque texte
traduit sur place, les collections de contenu Astro en Markdown.

## Décision

- `src/data/portfolio.json` porte tout le contenu. Chaque texte visible est un
  objet `{ "fr": …, "en": … }` ; les noms propres (marques, entreprises) restent
  des chaînes simples.
- `src/lib/contenu.ts` le valide avec un schéma zod au build : champ manquant,
  traduction oubliée, image introuvable → le build échoue avec le chemin fautif.
- Les textes d'interface (menu, boutons, libellés d'accessibilité) vivent à
  part, dans `src/i18n/interface.ts` : ce ne sont pas des « infos » du portfolio.
- Routage : français à la racine `/`, anglais sous `/en/` (i18n d'Astro,
  `prefixDefaultLocale: false`), balises `hreflang` réciproques.

## Pourquoi

- Une traduction côte à côte ne peut pas diverger en silence : la version
  anglaise d'un texte est sous les yeux quand on change la française.
- Un JSON par langue dupliquerait la structure (images, ordre, chiffres), qui
  finirait par diverger.

## Conséquences

- Toute nouvelle clé du JSON s'ajoute aussi au schéma ; sinon le build refuse.
- Les traductions anglaises ont été rédigées par l'agent : à relire par Den.
- Ne résout pas : une troisième langue demanderait d'élargir le type `traduit`.
