# Commandes

| Commande | Effet |
|---|---|
| `npm install` | Installe les dépendances |
| `npm run dev` | Serveur de développement, http://localhost:4321 |
| `npm run check` | Vérification des types (`astro check`) |
| `npm run build` | Construit le site dans `dist/` (valide aussi le JSON) |
| `npm run preview` | Sert `dist/` en local |
| `npm run images` | Régénère `src/assets/` depuis `docs/sources/` |

## Après un clone

Réactiver le hook `pre-push` (un hook git ne survit pas au clone) :

```sh
cp scripts/hooks/pre-push .git/hooks/pre-push && chmod +x .git/hooks/pre-push
```

Il refuse le force-push et la suppression de `main`, `staging`, `dev`.

## À ne jamais lancer

- `git push` sans confirmation explicite.
- `git add .` ou `git add -A` : `docs/sources/` est ignoré, mais une commande
  large ramasse aussi ce qu'on n'a pas relu.
- `npm run images` sans les sources présentes : le script s'arrête sans rien
  écrire, mais ne supprime pas les copies devenues inutiles ; un visuel retiré
  du script se retire aussi à la main de `src/assets/`.
