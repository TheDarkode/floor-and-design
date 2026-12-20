# Architecture du projet

## Organisation des dossiers

```text
src/
├── app/                         # Routes Next.js App Router
│   ├── page.tsx                 # Accueil
│   ├── catalogue/               # Catalogue produits
│   ├── carreaux/[slug]/         # Fiche produit détaillée
│   ├── simulateur/              # Simulateur photo (Konva + OpenCV.js)
│   ├── devis/                   # Demande de devis
│   ├── blog/                    # Journal
│   ├── a-propos/                # Histoire de la marque
│   └── contact/                 # Contact atelier
├── components/
│   ├── photo-simulator/         # UI du simulateur sur photo (SSR désactivé pour Konva)
│   ├── simulator/               # Aperçu 3D historique sur fiche produit
│   ├── devis/                   # Ajout et formulaire devis
│   ├── cart/                    # Hydratation et bouton flottant panier
│   ├── site-header.tsx          # Navigation principale
│   └── site-footer.tsx          # Pied de page
├── features/
│   └── simulator/               # Logique métier pure du simulateur photo
│       ├── engines/             # PhotoEngine, SurfaceEngine, TextureEngine, PerspectiveEngine, RenderingEngine
│       ├── hooks/               # useSimulator, useImageUpload
│       ├── opencv/              # Chargement asynchrone de /public/opencv/opencv.js
│       ├── services/            # Lecture catalogue serveur + persistance navigateur localStorage
│       ├── store/               # Store Zustand du simulateur (surfaces, undo/redo)
│       ├── types/               # Types TypeScript stricts
│       └── utils/               # Conversions coordonnées & traitement image
└── lib/
    ├── supabase/                # Clients browser, server (cookies) et admin (service_role)
    ├── carreaux.ts              # Modèles initiaux et données de repli
    ├── catalog.ts               # Types et helpers partagés du catalogue e-commerce
    ├── catalog.server.ts        # Chargement serveur Supabase + repli statique
    ├── tile-calculator.ts       # Règles de calcul m² ↔ boîtes ↔ prix TTC
    ├── tile-colors.ts           # Nuancier des pigments Floor & Design
    ├── cart-store.ts            # Store Zustand du panier visiteur (localStorage)
    └── format.ts                # Formatage monétaire (EUR / DZD)
```

## Principes architecturaux

1. **Séparation serveur / client** : les requêtes Supabase lecture catalogue s'exécutent côté serveur (`*.server.ts` + `@/lib/supabase/server`) à l'intérieur de frontières `<Suspense>` compatibles avec `cacheComponents: true`.
2. **Séparation logique métier / UI** : le calcul de boîtes, l'arithmétique monétaire et les transformations géométriques sont écrits en TypeScript pur testable sous Vitest sans DOM.
3. **Visiteurs sans compte** : la navigation, le calculateur, le panier et le simulateur fonctionnent sans authentification ni création de compte client (`localStorage`). L'authentification Supabase reste réservée au staff/admin Backoffice.
4. **Rendu Canvas isolé** : React Konva et OpenCV.js sont chargés uniquement côté navigateur (`ssr: false` et script `public/opencv/opencv.js`).
