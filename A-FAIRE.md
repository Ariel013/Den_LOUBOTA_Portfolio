# À FAIRE — actions manuelles, opérationnelles et externes en attente

Ce fichier recense tout ce qui doit être fait **hors code** : comptes à créer,
réglages d'hébergement, décisions du client, prérequis externes.

> **Règle de tenue :** dès qu'une tâche fait apparaître une action manuelle ou
> externe, elle est ajoutée ici **dans la même tâche**, avec la date.

Dernière mise à jour : 2026-11-30.

> 📎 Les **commandes** elles-mêmes sont dans `docs/commandes.md`.

---

## 1. Variables d'environnement / secrets

Aucune. Le site est statique. `VERCEL_PROJECT_PRODUCTION_URL` est fournie par
Vercel au build (balises canoniques, plan du site) ; rien à renseigner.

## 2. Comptes / services externes

| Service | Usage | Statut |
|---|---|---|
| Dépôt distant (GitHub) | Source du déploiement Vercel | à créer (2026-11-30) |
| Vercel | Hébergement statique | projet à créer et relier au dépôt (2026-11-30) |

## 3. Migrations à appliquer

Sans objet (pas de base de données).

## 4. Décisions en attente

| Question | Qui tranche | Échéance | Impact si non tranché |
|---|---|---|---|
| Visuels du dossier absents du PDF (Cathia Jewelry, Karisma, Art Fashion, charte Remedy, savons, karité, cannelle, flyers AK2S, UKWC 2027) : on les ajoute ? | Den, via Kevin | prochaine session | le site reste à la sélection du PDF |
| Liens Instagram / Behance / LinkedIn | Den | prochaine session | pas de liens réseaux (le champ existe, vide) |
| CV téléchargeable (PDF) ? | Den | — | pas de bouton CV |
| Relecture des textes anglais (rédigés par l'agent) | Den ou Kevin | avant mise en ligne | anglais non validé en ligne |
| « 5 pays » et « 20+ entreprises » : chiffres du PDF repris tels quels | Den | avant mise en ligne | chiffres non vérifiés |
| Nom de domaine personnel | Den | — | adresse `*.vercel.app` |

## 5. Ops et sauvegardes

- Les sources brutes (`docs/sources/`, ~75 Mo) ne sont **pas** dans git :
  leur seule copie est sur ce disque. À copier hors machine (Drive du client
  ou disque externe). Non fait au 2026-11-30.
- Le code et les copies d'images réduites sont sauvegardés par le dépôt distant
  une fois créé.
- Hook `pre-push` (refus force-push et suppression de `main`, `staging`, `dev`) :
  à réactiver après chaque clone du dépôt (`docs/commandes.md`). Actif sur cette copie depuis le 2026-11-30.
