# Panier visiteur (`CART`)

## Principe métier (sans compte client)

L'application distingue uniquement deux accès :
- **Visiteurs** : navigation libre, personnalisation des carreaux, calcul de boîtes, ajout au panier, simulation photo et demande de devis, **sans inscription ni authentification**.
- **Administrateurs** : accès authentifié au Backoffice via Supabase Auth (`profiles.role in ('owner', 'editor')`).

Le panier visiteur est géré côté navigateur par Zustand ([src/lib/cart-store.ts](../src/lib/cart-store.ts)) avec persistance dans `localStorage` sous la clé `"fad-cart"` (hydraté au montage via [CartHydrator](../src/components/cart/cart-hydrator.tsx)).

## Structure d'une ligne de panier (`CartItem`)

- `id` : identifiant unique généré par `buildCartVariantId(slug, patternColors)` (sépare deux personnalisations de couleurs distinctes d'un même carreau, cumule les quantités si la variante est identique)
- `kind` : `"carreau" | "frise"`
- `title`, `href`, `sku`
- `quantity` : surface totale en `m²` (ou longueur en `ml`)
- `boxes`, `surfacePerBoxM2`, `pricePerBox`, `currency` (`"EUR" | "DZD"`)
- `patternColors` : dictionnaire des couleurs sélectionnées (`Record<string, string>`)

## Calculs & Actions

- `setBoxes(id, boxes)` : met à jour le nombre de boîtes (minimum `1`) et recalcule automatiquement `quantity = boxes * surfacePerBoxM2`.
- `getCartItemTotal(item)` : calcule en centimes `boxes * pricePerBox` (ou `pricePerUnit * quantity` pour les lignes historiques au m²/ml).
- `cartTotal(items)` : somme exacte en centimes de toutes les lignes.

## Parcours UI

- **Tiroir panier** ([CartDrawer](../src/components/cart/cart-drawer.tsx)) : s'ouvre automatiquement lors de l'ajout depuis `/carreaux/[slug]` ou depuis l'icône panier du header.
- **Page `/panier`** ([CartPageClient](../src/components/cart/cart-page-client.tsx)) : tableau détaillé, modification des boîtes/quantités, suppression, réassurance casse/retour 30 jours et accès direct vers `/devis`.
