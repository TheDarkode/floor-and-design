# Conventions de développement (`DEVELOPMENT-GUIDELINES`)

## Stack & Typage

- TypeScript en mode `strict` : proscrire `any` et documenter toute exception.
- Séparer la logique métier pure (`src/lib/*.ts`, `src/features/simulator/engines/*`) de la présentation React (`src/components/**`).
- Isoler les requêtes Supabase serveur dans `*.server.ts` et les exécuter dans des frontières `<Suspense>` compatibles avec `cacheComponents: true` (Next.js 16).

## Next.js 16 & Client Components

- Toujours marquer `"use client"` les composants utilisant `useState`, `useEffect`, Zustand ou des API navigateur (`window`, `localStorage`, `Canvas`).
- Ne jamais appeler `new Date()` dans un Server Component pré-rendu sous `cacheComponents: true`.
- Charger `konva` / `react-konva` uniquement avec `dynamic(..., { ssr: false })`.

## Tests & Validation

```powershell
pnpm exec tsc --noEmit   # Vérification TypeScript stricte
pnpm test                # Tests unitaires Vitest (src/**/*.test.ts)
pnpm lint                # ESLint
pnpm build               # Build de production Next.js (Turbopack)
```

- Toute nouvelle règle de calcul ou transformation métier doit être accompagnée de tests unitaires Vitest.
- Toujours garder la documentation `README.md` et `docs/*.md` synchronisée avec les évolutions de routes, schéma SQL ou logique métier.
