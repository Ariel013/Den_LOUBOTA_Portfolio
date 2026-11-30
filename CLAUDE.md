# Portfolio Den Loubota — contexte projet pour Claude Code

Lis ce fichier en entier avant toute tâche. Il pointe vers les docs de
référence — lis aussi celles qui concernent ta tâche avant de coder.

> **⚡ EN TOUT PREMIER, à chaque nouvelle session : lis `JOURNAL.md`.**
> C'est le fil de continuité (où on en est, la prochaine action, les leçons
> apprises). Tu le **mets à jour en fin de session**.

## Le projet en une phrase

Le portfolio web bilingue (FR/EN) de Den Loubota, graphiste à Cotonou :
transposition en site d'un PDF de six pages, pour des clients d'Afrique de
l'Ouest qui reçoivent le lien par WhatsApp. Projet client, monté par Kevin.

## Où en est le projet — LIS CECI AVANT TOUTE CHOSE

- **Phase actuelle : première version construite, pas encore déployée.**
  Aucun projet Vercel n'est relié ; ne pas supposer d'URL de production.
- Le visuel de référence est le PDF `docs/sources/DEN_LOUBOTA_Portfolio.pdf`
  (hors dépôt). Les sources brutes ne sont **pas** dans git (ADR 0002).
- Contenu en attente côté client : liste des visuels hors PDF à ajouter,
  liens réseaux sociaux, relecture des traductions anglaises (`A-FAIRE.md`).

## Stack technique

- Astro 7 en statique, TypeScript strict, Tailwind CSS 4 (ADR 0001).
- Contenu : `src/data/portfolio.json`, validé par zod au build (ADR 0003).
- Images : copies réduites dans `src/assets/` par `npm run images` (ADR 0002).
- Mouvement : GSAP + ScrollTrigger + Lenis, repli sans JS (ADR 0004).
- Hébergement : Vercel, statique.

## Documents de référence — à consulter selon la tâche

| Doc | Quand le lire |
|---|---|
| `JOURNAL.md` | **En tout premier, à chaque session.** |
| `A-FAIRE.md` | Pour les actions manuelles/externes en attente |
| `PRODUCT.md` | Avant toute décision de design ou de texte |
| `docs/conventions-code.md` | Avant d'écrire du code |
| `docs/workflow-git.md` | Avant tout commit |
| `docs/commandes.md` | Aide-mémoire des commandes — et de celles à ne jamais lancer |
| `docs/decisions/` | Avant de remettre en cause un choix déjà fait |

## Règles d'or, non négociables

1. **Ne jamais faire `git push` sans confirmation explicite, à chaque fois.**
2. **Aucun fait écrit en dur dans un composant** : tout texte et toute image du
   portfolio viennent de `portfolio.json`. Les composants ne font que du rendu.
3. **La charte du PDF fait foi** : or `#b97114`, anthracite `#24252a`, crème,
   Anton / Archivo Black / Cardo italique. On l'adapte au web, on ne la refait
   pas (leçon du coffre : un « vas-y » sur un audit ne vaut pas refonte).
4. **Le contenu se lit sans JavaScript et sans animation** ; toute animation
   respecte `prefers-reduced-motion`.
5. **Les sources brutes ne vont jamais dans git** ; une image entre par le
   script `npm run images`.
6. **Sur une décision d'architecture ambiguë, s'arrêter et demander** plutôt
   que d'improviser silencieusement.

## Quand s'arrêter, quand trancher seul

| Je m'arrête et je demande | Je tranche seul et je documente |
|---|---|
| `git push` (à chaque fois) | Nom de fichier, de fonction, découpage interne |
| Nouvelle dépendance externe | Mise en page dans le style du PDF |
| Ajout ou retrait d'un visuel du client | Correction d'un défaut trouvé en chemin |
| Changement de texte signé par le client | Ajout d'un contrôle au schéma du JSON |
| Service tiers (formulaire, statistiques, CDN) | Mise à jour des docs que je viens de rendre fausses |
| Nom de domaine, configuration Vercel | Optimisation de poids sans changement visible |

## Après chaque tâche — format de rapport attendu

Tout retour de l'agent donne **l'utile seulement** (format du coffre,
`brain/00-methode/rapport-de-tache.md`) :

```
## <la tâche en une ligne>
**Fait** : actions effectuées et résultat mesuré ; ce qui reste non vérifié
**Sécurité** : revue du diff faite → constats ; ou non faite → pourquoi
**Challenge** : ce que je remets en cause dans ce qui est proposé ou à faire, et ma recommandation
**À toi** : décisions à prendre, actions manuelles, dans l'ordre
**Commit proposé** : <message exact, non encore exécuté>
```

Pas de liste de fichiers, pas de code, pas de commandes, sauf s'ils changent
une décision. L'utilisateur valide le commit avant qu'il ne soit fait.

## Continuité entre sessions

1. **Reprise sans relecture du code** : `JOURNAL.md` + ce fichier suffisent.
2. **Apprendre des erreurs** : toute erreur corrigée est consignée dans
   « Leçons apprises » de `JOURNAL.md`.
3. **Être force de proposition** : recommander la suite, pas lister des options.

En fin de session, mettre à jour `JOURNAL.md`.
