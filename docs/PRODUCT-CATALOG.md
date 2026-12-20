# Catalogue produits (`PRODUCT-CATALOG`)

## Modèle de données (`ProductDetail`)

Défini dans [src/lib/catalog.ts](../src/lib/catalog.ts) et chargé côté serveur via [src/lib/catalog.server.ts](../src/lib/catalog.server.ts) :

- **Identité** : `id`, `slug`, `sku`, `title`, `story`, `categoryName`, `categorySlug`
- **Dimensions & Conditionnement** : `widthCm`, `heightCm`, `thicknessMm`, `surfacePerBoxM2`, `tilesPerBox`, `weightPerBoxKg`
- **Tarification** : `pricePerM2`, `pricePerBox`, `currency` (`"EUR" | "DZD"`)
- **Disponibilité & Livraison** : `stockStatus`, `stockLabel`, `deliveryDelay`
- **Visuels & Personnalisation** :
  - `images` (`carreau_images`) : galerie multi-images avec texte alternatif et ordre de tri
  - `svg` + `motifs` (`carreau_motifs`) + `patternZones` (ex. `["Pattern 1", "Pattern 2", "Pattern 3"]`)
- **Fiche technique** (`specs`) :
  - `presentation`
  - `characteristics` (`Record<string, string>`)
  - `dimensionsWeight` (`Record<string, string>`)
  - `installationTips` (`string[]`)
  - `maintenanceTips` (`string[]`)

## Règles de calcul (`src/lib/tile-calculator.ts`)

1. **Saisie en m² (`calculateFromArea`)** :
   - Nombre de boîtes : `Math.ceil(areaM2 / surfacePerBoxM2 - 1e-9)` (l'epsilon évite le sur-arrondi sur multiples exacts comme `0,96 / 0,48 = 2`).
   - Surface réellement couverte : `boxes * surfacePerBoxM2`.
   - Prix total TTC : calculé en centimes entiers (`boxes * Math.round(pricePerBox * 100) / 100`).
2. **Saisie en boîtes (`calculateFromBoxes`)** :
   - Surface couverte : `boxes * surfacePerBoxM2`.
   - Prix total TTC : `boxes * pricePerBox`.

## Gestion des couleurs (`src/lib/tile-colors.ts` & `src/lib/tile-svg.ts`)

- Le nuancier centralisé `TILE_COLOR_PALETTE` fournit les pigments Floor & Design.
- `applyZoneColorsToSvg()` remplace les couleurs par défaut de chaque zone (`Pattern 1`, `Pattern 2`, `Pattern 3`) via des jetons temporaires afin d'éviter toute collision lors d'échanges de couleurs entre deux zones.
