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
| Dépôt distant (GitHub) | Source du déploiement Vercel | créé, `main` `staging` `dev` poussées (2026-11-30) |
| Vercel | Hébergement statique | relié ; Kevin voit le site en ligne, adresse publique non relevée, v0.8 poussée (2026-11-30) |

## 3. Migrations à appliquer

Sans objet (pas de base de données).

## 4. Décisions en attente

Tranché par Den le 2026-11-30 : pas de réseaux sociaux ; CV publié ; visuels
hors PDF ajoutés sauf Cathia Jewelry, Karisma Boutique et les variantes
Manolys ; le signe Moz Art sert d'icône et de favicon ; les 5 pays sont le
Congo, le Bénin, le Ghana, le Burkina Faso et la Côte d'Ivoire ; Den est en
freelance ; UKWC Nubian Edition : 2025 et 2026. « AK2S Stage x Brincadeira 2A »
non ajouté : quasi identique à l'affiche Brincadeira déjà publiée.

| Question | Qui tranche | Échéance | Impact si non tranché |
|---|---|---|---|
| CV publié (`public/den-loubota-cv.jpg`) : il porte « Portfolio : lien Behance / xxxx », un profil tourné vers une candidature en école, les notes du bac et le quartier. Version client à fournir ? | Den | avant mise en ligne | un CV inachevé téléchargeable par les clients |
| Relecture des textes anglais (rédigés par l'agent) | Den ou Kevin | avant mise en ligne | anglais non validé en ligne |
| « 20+ entreprises » : chiffre du PDF repris tel quel | Den | avant mise en ligne | chiffre non vérifié |
| Début du freelance écrit « depuis nov. 2026 » (déduit de la fin de mission E-Business) | Den | avant mise en ligne | date approximative |
| UKWC Nubian Edition « éditions 2025 et 2026 » : l'affiche ne porte qu'une date, 14-19 juillet | Den | avant mise en ligne | légende à corriger si une seule édition |
| Nom de domaine personnel | Den | — | adresse `*.vercel.app` |

## 5. Ops et sauvegardes

- Les sources brutes (`docs/sources/`, ~75 Mo) ne sont **pas** dans git :
  leur seule copie est sur ce disque. À copier hors machine (Drive du client
  ou disque externe). Non fait au 2026-11-30.
- Le code et les copies d'images réduites sont sauvegardés par le dépôt distant
  une fois créé.
- Hook `pre-push` (refus force-push et suppression de `main`, `staging`, `dev`) :
  à réactiver après chaque clone du dépôt (`docs/commandes.md`). Actif sur cette copie depuis le 2026-11-30.
