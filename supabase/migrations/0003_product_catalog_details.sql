-- 0003_product_catalog_details.sql
-- Enrich public.carreaux with packaging, pricing per box, stock/delivery metadata,
-- customizable pattern zones, and structured 5-tab technical specification JSONB.

alter table public.carreaux
  add column if not exists sku text,
  add column if not exists currency text not null default 'EUR',
  add column if not exists price_per_box numeric not null default 0,
  add column if not exists surface_per_box_m2 numeric not null default 0.48,
  add column if not exists tiles_per_box int not null default 12,
  add column if not exists weight_per_box_kg numeric,
  add column if not exists thickness_mm numeric default 16,
  add column if not exists stock_status text not null default 'in_stock',
  add column if not exists stock_label text,
  add column if not exists delivery_delay text,
  add column if not exists specs jsonb not null default '{}'::jsonb,
  add column if not exists pattern_zones jsonb not null default '[]'::jsonb;

alter table public.carreaux
  drop constraint if exists carreaux_currency_check,
  add constraint carreaux_currency_check check (currency in ('EUR', 'DZD')),
  drop constraint if exists carreaux_price_per_box_non_negative,
  add constraint carreaux_price_per_box_non_negative check (price_per_box >= 0),
  drop constraint if exists carreaux_surface_per_box_positive,
  add constraint carreaux_surface_per_box_positive check (surface_per_box_m2 > 0),
  drop constraint if exists carreaux_tiles_per_box_positive,
  add constraint carreaux_tiles_per_box_positive check (tiles_per_box > 0),
  drop constraint if exists carreaux_stock_status_check,
  add constraint carreaux_stock_status_check
    check (stock_status in ('in_stock', 'on_order', 'out_of_stock'));
