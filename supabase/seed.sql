-- seed.sql : Initial catalog data for Floor and Design (idempotent)

insert into public.vendors (name, slug)
values ('Floor and Design', 'floor-and-design')
on conflict (slug) do nothing;

with v as (
  select id from public.vendors where slug = 'floor-and-design' limit 1
),
inserted_cat as (
  insert into public.categories (vendor_id, name, slug)
  select v.id, 'Carré', 'carre' from v
  on conflict (vendor_id, slug) do update set name = excluded.name
  returning id, vendor_id
)
insert into public.carreaux (
  vendor_id,
  category_id,
  sku,
  title,
  slug,
  story,
  width_cm,
  height_cm,
  price_per_m2,
  currency,
  price_per_box,
  surface_per_box_m2,
  tiles_per_box,
  weight_per_box_kg,
  thickness_mm,
  stock_status,
  stock_label,
  delivery_delay,
  pattern_zones,
  specs,
  featured,
  published
)
select
  c.vendor_id,
  c.id,
  data.sku,
  data.title,
  data.slug,
  data.story,
  20,
  20,
  data.price_per_m2,
  data.currency,
  data.price_per_box,
  data.surface_per_box_m2,
  data.tiles_per_box,
  data.weight_per_box_kg,
  data.thickness_mm,
  data.stock_status,
  data.stock_label,
  data.delivery_delay,
  data.pattern_zones::jsonb,
  data.specs::jsonb,
  true,
  true
from inserted_cat c
cross join (
  values
    (
      'FD-KUB-2020',
      'kubrik',
      'kubrik',
      'Motif géométrique en cubes 3D inspiré de l''illusion optique, pressé à la main avec des pigments minéraux.',
      50.00,
      'EUR',
      24.00,
      0.48,
      12,
      18.5,
      16,
      'in_stock',
      'Les stocks disponibles immédiatement',
      'Les délais de livraisons peuvent varier selon le pays de destination, entre 6 et 9 semaines',
      '["Pattern 1", "Pattern 2", "Pattern 3"]',
      '{
        "presentation": "Le carreau de ciment kubrik associe géométrie architecturale et fabrication artisanale traditionnelle à la presse hydraulique. Idéal en salle de bain, cuisine, entrée ou mur d''accent.",
        "characteristics": {
          "Matériau": "Ciment teinté dans la masse et poudre de marbre",
          "Finition": "Mat velouté",
          "Usage": "Sol et mur intérieur (pièces sèches et humides)",
          "Fabrication": "Fait main à la presse hydraulique"
        },
        "dimensionsWeight": {
          "Format": "20 × 20 cm",
          "Épaisseur": "16 mm",
          "Pièces par boîte": "12 carreaux",
          "Surface par boîte": "0,48 m²",
          "Poids par boîte": "18,5 kg"
        },
        "installationTips": [
          "Poser sur chape ou support parfaitement plan, propre et sec avec un double encollage (colle flex C2S1).",
          "Prévoir un joint fin de 2 mm maximum et nettoyer immédiatement tout surplus de mortier-joint.",
          "Mélanger les carreaux de plusieurs boîtes lors de la pose pour harmoniser les nuances artisanales."
        ],
        "maintenanceTips": [
          "Appliquer un traitement hydrofuge et oléofuge bouche-pores après séchage complet et avant la mise en service.",
          "Nettoyer au quotidien avec un savon neutre (savon noir ou savon de Marseille dilué).",
          "Ne jamais utiliser de produits acides, anticalcaires, javel ou détergents abrasifs."
        ]
      }'
    ),
    (
      'FD-BAY-2020',
      'Baya',
      'baya',
      'Hommage à ma grand-mère, femme lumineuse qui m''a appris à rire, à danser et à m''épanouir.',
      50.00,
      'EUR',
      24.00,
      0.48,
      12,
      18.5,
      16,
      'in_stock',
      'Les stocks disponibles immédiatement',
      'Les délais de livraisons peuvent varier selon le pays de destination, entre 6 et 9 semaines',
      '["Pattern 1", "Pattern 2", "Pattern 3"]',
      '{
        "presentation": "Baya mêle étoile centrale et bordure rythmée dans une palette chaleureuse inspirée des patios méditerranéens.",
        "characteristics": {
          "Matériau": "Ciment teinté dans la masse et poudre de marbre",
          "Finition": "Mat velouté",
          "Usage": "Sol et mur intérieur",
          "Fabrication": "Fait main"
        },
        "dimensionsWeight": {
          "Format": "20 × 20 cm",
          "Épaisseur": "16 mm",
          "Pièces par boîte": "12 carreaux",
          "Surface par boîte": "0,48 m²",
          "Poids par boîte": "18,5 kg"
        },
        "installationTips": [
          "Double encollage recommandé avec colle adaptée aux carreaux de ciment.",
          "Joints fins de 2 mm."
        ],
        "maintenanceTips": [
          "Traitement hydrofuge obligatoire après pose.",
          "Entretien doux au savon neutre."
        ]
      }'
    ),
    (
      'FD-YAS-2020',
      'Yasmine',
      'yasmine',
      'Un motif floral dédié aux élèves qui ont marqué mon parcours d''enseignante.',
      54.00,
      'EUR',
      25.92,
      0.48,
      12,
      18.5,
      16,
      'in_stock',
      'Les stocks disponibles immédiatement',
      'Les délais de livraisons peuvent varier selon le pays de destination, entre 6 et 9 semaines',
      '["Pattern 1", "Pattern 2", "Pattern 3"]',
      '{
        "presentation": "Yasmine déploie une rosace florale intemporelle qui apporte douceur et caractère aux pièces de vie.",
        "characteristics": {
          "Matériau": "Ciment teinté dans la masse",
          "Finition": "Mat velouté",
          "Usage": "Sol et mur intérieur",
          "Fabrication": "Fait main"
        },
        "dimensionsWeight": {
          "Format": "20 × 20 cm",
          "Épaisseur": "16 mm",
          "Pièces par boîte": "12 carreaux",
          "Surface par boîte": "0,48 m²",
          "Poids par boîte": "18,5 kg"
        },
        "installationTips": [
          "Double encollage recommandé avec colle C2S1.",
          "Joints fins de 2 mm."
        ],
        "maintenanceTips": [
          "Protection hydrofuge/oléofuge après séchage.",
          "Nettoyage au savon neutre sans acide."
        ]
      }'
    ),
    (
      'FD-NOU-2020',
      'Nour',
      'nour',
      'Lumière et géométrie, inspiré des zelliges andalous qui ont traversé la Méditerranée.',
      48.00,
      'EUR',
      23.04,
      0.48,
      12,
      18.5,
      16,
      'in_stock',
      'Les stocks disponibles immédiatement',
      'Les délais de livraisons peuvent varier selon le pays de destination, entre 6 et 9 semaines',
      '["Pattern 1", "Pattern 2", "Pattern 3"]',
      '{
        "presentation": "Nour joue sur des losanges imbriqués pour créer un tapis graphique structuré et lumineux.",
        "characteristics": {
          "Matériau": "Ciment teinté dans la masse",
          "Finition": "Mat velouté",
          "Usage": "Sol et mur intérieur",
          "Fabrication": "Fait main"
        },
        "dimensionsWeight": {
          "Format": "20 × 20 cm",
          "Épaisseur": "16 mm",
          "Pièces par boîte": "12 carreaux",
          "Surface par boîte": "0,48 m²",
          "Poids par boîte": "18,5 kg"
        },
        "installationTips": [
          "Double encollage recommandé.",
          "Respecter un joint fin de 1,5 à 2 mm."
        ],
        "maintenanceTips": [
          "Appliquer un bouche-pores avant utilisation.",
          "Nettoyer à l''eau tiède et savon doux."
        ]
      }'
    )
) as data(
  sku,
  title,
  slug,
  story,
  price_per_m2,
  currency,
  price_per_box,
  surface_per_box_m2,
  tiles_per_box,
  weight_per_box_kg,
  thickness_mm,
  stock_status,
  stock_label,
  delivery_delay,
  pattern_zones,
  specs
)
on conflict (vendor_id, slug) do update set
  sku = excluded.sku,
  price_per_m2 = excluded.price_per_m2,
  currency = excluded.currency,
  price_per_box = excluded.price_per_box,
  surface_per_box_m2 = excluded.surface_per_box_m2,
  tiles_per_box = excluded.tiles_per_box,
  weight_per_box_kg = excluded.weight_per_box_kg,
  thickness_mm = excluded.thickness_mm,
  stock_status = excluded.stock_status,
  stock_label = excluded.stock_label,
  delivery_delay = excluded.delivery_delay,
  pattern_zones = excluded.pattern_zones,
  specs = excluded.specs;

insert into public.carreau_motifs (carreau_id, name, default_color, palette, sort)
select c.id, m.name, m.default_color, m.palette::jsonb, m.sort
from public.carreaux c
join public.vendors v on v.id = c.vendor_id and v.slug = 'floor-and-design'
join (
  values
    ('kubrik', 'Pattern 1', '#c15f3c', '["#c15f3c", "#8e9f99", "#f5f4f0", "#4a4a4a"]', 0),
    ('kubrik', 'Pattern 2', '#8e9f99', '["#8e9f99", "#c15f3c", "#2d4c63", "#d6cec2"]', 1),
    ('kubrik', 'Pattern 3', '#f5f4f0', '["#f5f4f0", "#e8dcc8", "#d6cec2", "#1e1b16"]', 2),
    ('baya', 'Étoile', '#1f6f6b', '["#1f6f6b", "#2f8f86", "#e8dcc8", "#c15f3c"]', 0),
    ('baya', 'Cœur', '#c15f3c', '["#c15f3c", "#a84a2c", "#e8dcc8", "#1e1b16"]', 1),
    ('yasmine', 'Fleur', '#1f6f6b', '["#1f6f6b", "#3e6b57", "#e8dcc8", "#c15f3c"]', 0),
    ('nour', 'Losange', '#c15f3c', '["#c15f3c", "#1e1b16", "#e8dcc8", "#1f6f6b"]', 0)
) as m(carreau_slug, name, default_color, palette, sort)
  on m.carreau_slug = c.slug
where not exists (
  select 1 from public.carreau_motifs cm where cm.carreau_id = c.id
);
