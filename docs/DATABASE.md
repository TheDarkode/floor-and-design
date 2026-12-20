# Base de données Supabase

## Migrations versionnées (`supabase/migrations/`)

1. **`0001_init.sql`** : schéma multi-tenant initial (`vendor_id`), type `user_role`, 10 tables métier, fonction `is_staff_of(uuid)`, RLS et permissions `anon` / `authenticated`.
2. **`0002_hardening_triggers_storage.sql`** :
   - Contraintes `CHECK` sur prix, dimensions, statuts de devis et quantités.
   - Triggers `set_updated_at()` sur `carreaux` et `handle_new_user()` sur `auth.users`.
   - Durcissement RLS (`profiles_self_update` anti-escalade de rôle, `motifs_public_read` / `images_public_read` alignés sur `published`).
   - Index sur clés étrangères et filtres catalogue/blog/devis.
   - Bucket Storage public `media` avec écriture réservée au staff (`owner`, `editor`).
3. **`0003_product_catalog_details.sql`** :
   - Enrichit `public.carreaux` pour la fiche produit e-commerce : `sku`, `currency`, `price_per_box`, `surface_per_box_m2`, `tiles_per_box`, `weight_per_box_kg`, `thickness_mm`, `stock_status`, `stock_label`, `delivery_delay`, `specs` (JSONB des 5 onglets techniques), `pattern_zones` (JSONB des zones `Pattern 1..3`).

## Tables principales

| Table | Rôle | Accès public (`anon`) | Écriture |
|---|---|---|---|
| `vendors` | Enseigne / vendeur (`floor-and-design`) | Lecture | Staff (`owner`/`editor`) |
| `profiles` | Profils staff Backoffice liés à `auth.users` | Aucun | Utilisateur (hors `role`/`vendor_id`) |
| `categories` | Catégories catalogue (`carreaux-de-ciment`, etc.) | Lecture | Staff |
| `carreaux` | Produits carreaux, prix m²/boîte, specs techniques | Lecture si `published = true` | Staff |
| `carreau_motifs` | Zones de motifs SVG et palettes associées | Lecture si carreau publié | Staff |
| `carreau_images` | Galerie multi-images produit (`url`, `alt`, `sort`) | Lecture si carreau publié | Staff |
| `frises` | Frises vendues au mètre linéaire | Lecture si `published = true` | Staff |
| `posts` | Articles du journal | Lecture si `published = true` | Staff |
| `quote_requests` / `quote_items` | Demandes de devis | Aucun (insertion serveur via `service_role`) | Staff (`UPDATE` statut) |

## Stockage (`Storage`)

- Bucket `media` (public en lecture) : héberge les photos produits, visuels d'ambiance et SVG de motifs.
