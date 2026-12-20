# Plan d'implémentation — Reproduction Floor & Design

Ce document suit l'avancement de la reproduction fidèle de la fiche produit Floor & Design (`https://floor-and-design.fr/produit/kubrik/`) et de son parcours e-commerce dans l'application Next.js + Supabase.

Statuts utilisés : `À faire` | `En cours` | `Terminé` | `Bloqué`

---

## Vue d'ensemble des phases

| Phase | Objectif | Statut | Critères de validation |
|---|---|---|---|
| **Phase 1 — Audit référence** | Audit visuel, fonctionnel et responsive (1440 / 1280 / 768 / 390 / 360 px) de `floor-and-design.fr/produit/kubrik/` | `Terminé` | Captures prises sur 5 largeurs, DOM/calculs vérifiés via Playwright |
| **Phase 2 — Audit existant** | Cartographie de la stack, routes, Supabase, panier et simulateur actuels | `Terminé` | Écarts et réutilisations documentés |
| **Phase 3 — Plan d'action** | Plan détaillé et identification des décisions techniques | `Terminé` | Plan validé par le porteur du projet |
| **Phase A — Préparation & Données** | Docs initiales, migration `0003`, `seed.sql` enrichi (`kubrik`), calculateur bidirectionnel, couche catalogue | `Terminé` | `tsc`, `vitest`, `eslint` verts ; SQL idempotent prêt |
| **Phase B — Structure visuelle** | Header 2 étages, Footer complet, squelette 2 colonnes de `/carreaux/[slug]`, polices `Noto Serif Display` + `Crimson Pro` | `Terminé` | Rendu fidèle 1440 / 1280 / 768 / 390 / 360 px sans overflow |
| **Phase C — Fonctionnalités produit** | Galerie interactive (zoom, mosaïque, reset, lien simulateur), `Pattern 1/2/3` + nuancier, calculateur m² ↔ boîtes, onglets/accordéon | `Terminé` | Tests unitaires et E2E Playwright sur `/carreaux/kubrik` verts |
| **Phase D — Panier visiteur** | Enrichissement `cart-store.ts` (boîtes, m², motifs), compteur header, page `/panier` + tiroir panier, lien vers `/devis` | `Terminé` | Persistance `localStorage` + modification/suppression testées en E2E |
| **Phase E — Intégration simulateur** | Lien « Essayer dans ma pièce » + icône appareil photo → `/simulateur?carreau=<slug>`, préchargement produit | `Terminé` | Navigation + préchargement vérifiés sans régression Konva/OpenCV |
| **Phase F — Responsive, Finitions & Docs** | Corrections CSS, états de chargement/erreur, docs `PRODUCT-CATALOG.md`, `CART.md`, `TILE-SIMULATOR.md`, `DEVELOPMENT-GUIDELINES.md` | `Terminé` | 0 troncature/overflow sur les 5 largeurs + docs synchronisées |
| **Phase G — Validation finale** | Comparaison visuelle côte à côte, tests de non-régression complets, `pnpm build` | `Terminé` | Tous tests unitaires, E2E, lint et build production verts |

---

## Détail Phase A — Préparation & Données

| Tâche | Statut | Fichiers concernés |
|---|---|---|
| A.1 Documentation initiale (`README.md`, `ARCHITECTURE.md`, `DATABASE.md`, `IMPLEMENTATION-PLAN.md`) | `Terminé` | `README.md`, `docs/*.md` |
| A.2 Migration SQL `0003` + enrichissement `seed.sql` (`kubrik`, `baya`, `yasmine`, `nour`) | `Terminé` | `supabase/migrations/0003_product_catalog_details.sql`, `supabase/seed.sql` |
| A.3 Palette nuancier, calculateur bidirectionnel & couche catalogue Supabase/fallback | `Terminé` | `src/lib/tile-colors.ts`, `src/lib/tile-calculator.ts`, `src/lib/catalog.ts`, `src/lib/catalog.server.ts` |
| A.4 Tests unitaires calculateur & validation TypeScript/Lint | `Terminé` | `src/lib/__tests__/tile-calculator.test.ts` |

## Décisions techniques retenues
- **Calculateur** : calcul en centimes côté monétaire (`Math.round(price * 100)`) et epsilon `1e-9` avant `Math.ceil(areaM2 / surfacePerBoxM2)` pour éviter les faux arrondis IEEE-754.
- **Devise** : support dynamique `'EUR'` et `'DZD'` par produit (`kubrik` en `EUR` à `50,00 € / m²`, `24,00 € / boîte`, `0.48 m² / boîte` conformément à la référence).
- **Visiteurs** : aucun compte client ; panier et simulations stockés côté navigateur (`localStorage`) tout en conservant le RLS staff existant intact.
