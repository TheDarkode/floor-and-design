# Simulateur de carrelage sur photo (`TILE-SIMULATOR`)

## Architecture (`src/features/simulator/` & `src/components/photo-simulator/`)

Le simulateur photo est accessible sur `/simulateur` (et préchargé depuis `/carreaux/[slug]` via `?carreau=<slug>&color=<hex>`).

- **Rendu Canvas (React Konva, `ssr: false`)** : [simulator-canvas.tsx](../src/components/photo-simulator/simulator-canvas.tsx) sépare les couches `BackgroundLayer`, `SurfaceLayer`, `TextureLayer`, `EffectsLayer` et `InteractionLayer`.
- **Traitement d'image & Perspective (OpenCV.js)** :
  - Chargement asynchrone non-bloquant de `/public/opencv/opencv.js` via [opencvLoader.ts](../src/features/simulator/opencv/opencvLoader.ts) (types fournis par `@techstark/opencv-js`).
  - [PerspectiveEngine.ts](../src/features/simulator/engines/PerspectiveEngine.ts) calcule l'homographie 4 points (`getPerspectiveTransform` + `warpPerspective`), applique un masque polygone N sommets, et libère systématiquement les matrices `cv.Mat` dans un bloc `finally`.
  - En cas de chargement lent ou d'indisponibilité d'OpenCV, un repli propre (`clipFlatPatternFallback`) reste actif.
- **Gestion des photos & coordonnées** : [PhotoEngine.ts](../src/features/simulator/engines/PhotoEngine.ts) valide JPG/PNG/WebP (≤ 15 Mo), conserve l'image originale intacte pour l'export PNG haute résolution et génère un aperçu optimisé (max 1600 px). Toutes les coordonnées sont stockées dans le repère de l'image originale ([coordinates.ts](../src/features/simulator/utils/coordinates.ts)).
- **Moteur de texture** : [TextureEngine.ts](../src/features/simulator/engines/TextureEngine.ts) génère un motif répété sans étirement (dimensions en cm, échelle, rotation, largeur et couleur de joint).
- **État centralisé (Zustand)** : [simulatorStore.ts](../src/features/simulator/store/simulatorStore.ts) gère les surfaces multiples (`floor | wall`), l'historique `undo`/`redo` (jusqu'à 30 états), les outils et la vue Avant/Après.
- **Persistance locale visiteur** : [simulatorService.ts](../src/features/simulator/services/simulatorService.ts) permet la sauvegarde/restauration temporaire dans `localStorage` sans compte client.
