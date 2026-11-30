# 0001 — Astro en site statique, hébergé sur Vercel

**Statut** : adopté (2026-11-30)

## Contexte

Le portfolio de Den Loubota, graphiste, transpose en site web un PDF de six
pages. Contenu : textes courts, une cinquantaine de visuels lourds (jusqu'à
12 Mo par affiche), des animations d'apparition. Aucun compte, aucun
formulaire, aucune donnée saisie par le visiteur. Hébergement imposé : Vercel.
Public : clients au Bénin, au Ghana et en Afrique de l'Ouest, souvent sur
téléphone et en 4G, qui reçoivent le lien par WhatsApp.

Options pesées : Next.js (React), React + Vite, Astro.

## Décision

Astro 7, en sortie statique (`output` par défaut), TypeScript strict,
Tailwind CSS 4. Pas de framework d'interface côté client : les trois
comportements interactifs (animations, visionneuse, menu) sont des scripts
TypeScript simples.

## Pourquoi

- La page n'a rien d'applicatif : Astro envoie du HTML sans JavaScript
  d'hydratation, là où Next.js ou React + Vite livreraient un moteur React
  entier pour afficher des images.
- Son pipeline d'images (`astro:assets`, sharp) produit au build les variantes
  AVIF/WebP aux tailles affichées : c'est le premier poste de poids du site.
- Vercel détecte Astro sans réglage ; le statique y est servi depuis le CDN,
  sans fonction serveur à surveiller.

## Conséquences

- Toute fonctionnalité « serveur » future (formulaire de contact, statistiques
  côté serveur) demandera un adaptateur Vercel et un nouvel ADR.
- Le contenu se change dans le JSON puis se redéploie (ADR 0003) ; il n'y a
  pas d'interface d'administration.
- Ne résout pas : le nom de domaine (adresse Vercel gratuite au départ).
