# Floor and Design

Plateforme e-commerce et simulateur visuel de carreaux de ciment artisanaux (Next.js App Router + TypeScript + Tailwind CSS v4 + Supabase + React Konva + OpenCV.js).

## Stack technique

- **Framework** : Next.js 16.5 (App Router, `cacheComponents`, Turbopack) + React 19
- **Langage** : TypeScript (`strict: true`)
- **Styles** : Tailwind CSS v4
- **Base de données & Stockage** : Supabase (Postgres + RLS + Storage)
- **État global** : Zustand (panier visiteur et état du simulateur)
- **Simulateur photo** : Konva / React Konva + OpenCV.js (`public/opencv/opencv.js`)
- **Tests** : Vitest (tests unitaires) + Playwright (tests E2E / visuels)

## Prérequis

- Node.js 20.19+ (Node 22+ recommandé pour les futures versions de `@supabase/supabase-js`)
- `pnpm` (`12.x`)
- Un projet Supabase actif

## Installation

```powershell
pnpm install
```

## Variables d'environnement

Copiez `.env.example` vers `.env.local` (ne jamais commiter `.env.local` ni remplir de secrets dans `.env.example`) :

```powershell
Copy-Item .env.example .env.local
```

Variables requises dans `.env.local` :

- `NEXT_PUBLIC_SUPABASE_URL` : URL de votre projet Supabase
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` : clé publique `anon` Supabase
- `SUPABASE_SERVICE_ROLE_KEY` : clé `service_role` (usage serveur uniquement)
- `NEXT_PUBLIC_SITE_URL` : `http://localhost:3000` en local (ou URL Vercel en production)
- `RESEND_API_KEY` : clé API Resend (pour l'envoi d'emails de devis)
- `QUOTE_TO_EMAIL` : adresse email destinataire des demandes de devis

## Base de données Supabase

Exécutez les migrations dans le SQL Editor de Supabase (ou via `npx supabase db push`) dans l'ordre :

1. `supabase/migrations/0001_init.sql`
2. `supabase/migrations/0002_hardening_triggers_storage.sql`
3. `supabase/migrations/0003_product_catalog_details.sql`
4. `supabase/seed.sql`

Voir [docs/DATABASE.md](./docs/DATABASE.md) pour le détail complet du schéma.

## Commandes utiles

```powershell
pnpm dev      # Démarrer le serveur de développement (http://localhost:3000)
pnpm lint     # Vérifier ESLint
pnpm test     # Lancer les tests unitaires Vitest
pnpm build    # Build de production Next.js
pnpm start    # Démarrer le serveur de production après build
```

## Documentation complémentaire

- [Architecture générale](./docs/ARCHITECTURE.md)
- [Base de données Supabase](./docs/DATABASE.md)
- [Catalogue produits & Calculateur](./docs/PRODUCT-CATALOG.md)
- [Panier visiteur](./docs/CART.md)
- [Simulateur de carrelage sur photo](./docs/TILE-SIMULATOR.md)
- [Conventions de développement](./docs/DEVELOPMENT-GUIDELINES.md)
- [Plan d'implémentation et suivi](./docs/IMPLEMENTATION-PLAN.md)
