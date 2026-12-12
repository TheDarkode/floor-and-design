-- seed.sql : Initial catalog data for Floor and Design (idempotent)

insert into public.vendors (name, slug)
values ('Floor and Design', 'floor-and-design')
on conflict (slug) do nothing;

with v as (
  select id from public.vendors where slug = 'floor-and-design' limit 1
),
inserted_cat as (
  insert into public.categories (vendor_id, name, slug)
  select v.id, 'Carreaux de ciment', 'carreaux-de-ciment' from v
  on conflict (vendor_id, slug) do update set name = excluded.name
  returning id, vendor_id
)
insert into public.carreaux (
  vendor_id,
  category_id,
  title,
  slug,
  story,
  width_cm,
  height_cm,
  price_per_m2,
  featured,
  published
)
select
  c.vendor_id,
  c.id,
  data.title,
  data.slug,
  data.story,
  20,
  20,
  data.price_per_m2,
  true,
  true
from inserted_cat c
cross join (
  values
    (
      'Baya',
      'baya',
      'Hommage à ma grand-mère, femme lumineuse qui m''a appris à rire, à danser et à m''épanouir.',
      9500
    ),
    (
      'Yasmine',
      'yasmine',
      'Un motif floral dédié aux élèves qui ont marqué mon parcours d''enseignante.',
      11000
    ),
    (
      'Nour',
      'nour',
      'Lumière et géométrie, inspiré des zelliges andalous qui ont traversé la Méditerranée.',
      8700
    )
) as data(title, slug, story, price_per_m2)
on conflict (vendor_id, slug) do nothing;

insert into public.carreau_motifs (carreau_id, name, default_color, palette, sort)
select c.id, m.name, m.default_color, m.palette::jsonb, m.sort
from public.carreaux c
join public.vendors v on v.id = c.vendor_id and v.slug = 'floor-and-design'
join (
  values
    ('baya', 'Étoile', '#1f6f6b', '["#1f6f6b", "#2f8f86", "#e8dcc8", "#c15f3c"]', 0),
    ('baya', 'Cœur', '#c15f3c', '["#c15f3c", "#a84a2c", "#e8dcc8", "#1e1b16"]', 1),
    ('yasmine', 'Fleur', '#1f6f6b', '["#1f6f6b", "#3e6b57", "#e8dcc8", "#c15f3c"]', 0),
    ('nour', 'Losange', '#c15f3c', '["#c15f3c", "#1e1b16", "#e8dcc8", "#1f6f6b"]', 0)
) as m(carreau_slug, name, default_color, palette, sort)
  on m.carreau_slug = c.slug
where not exists (
  select 1 from public.carreau_motifs cm where cm.carreau_id = c.id
);
