create type public.user_role as enum ('owner', 'editor', 'vendor');

create table public.vendors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role public.user_role not null default 'editor',
  vendor_id uuid references public.vendors (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors (id) on delete cascade,
  name text not null,
  slug text not null,
  created_at timestamptz not null default now(),
  unique (vendor_id, slug)
);

create table public.carreaux (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors (id) on delete cascade,
  category_id uuid references public.categories (id) on delete set null,
  title text not null,
  slug text not null,
  story text,
  width_cm numeric,
  height_cm numeric,
  price_per_m2 numeric not null default 0,
  featured boolean not null default false,
  published boolean not null default true,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (vendor_id, slug)
);

create table public.carreau_motifs (
  id uuid primary key default gen_random_uuid(),
  carreau_id uuid not null references public.carreaux (id) on delete cascade,
  name text not null,
  svg_url text,
  default_color text,
  palette jsonb not null default '[]'::jsonb,
  sort int not null default 0
);

create table public.carreau_images (
  id uuid primary key default gen_random_uuid(),
  carreau_id uuid not null references public.carreaux (id) on delete cascade,
  url text not null,
  alt text,
  sort int not null default 0
);

create table public.frises (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors (id) on delete cascade,
  title text not null,
  slug text not null,
  price_per_meter numeric not null default 0,
  motif_svg_url text,
  width_cm numeric,
  repeat jsonb,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  unique (vendor_id, slug)
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors (id) on delete cascade,
  author_id uuid references public.profiles (id) on delete set null,
  title text not null,
  slug text not null,
  cover_url text,
  body text,
  published boolean not null default false,
  published_at timestamptz,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  unique (vendor_id, slug)
);

create table public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors (id) on delete cascade,
  name text not null,
  email text not null,
  phone text,
  city text,
  message text,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create table public.quote_items (
  id uuid primary key default gen_random_uuid(),
  quote_request_id uuid not null references public.quote_requests (id) on delete cascade,
  item_type text not null,
  item_id uuid,
  label text not null,
  quantity numeric not null,
  unit text not null default 'm2',
  unit_price numeric not null default 0
);

create or replace function public.is_staff_of(p_vendor uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and vendor_id = p_vendor
      and role in ('owner', 'editor')
  );
$$;

alter table public.vendors enable row level security;
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.carreaux enable row level security;
alter table public.carreau_motifs enable row level security;
alter table public.carreau_images enable row level security;
alter table public.frises enable row level security;
alter table public.posts enable row level security;
alter table public.quote_requests enable row level security;
alter table public.quote_items enable row level security;

create policy "vendors_public_read" on public.vendors
  for select to anon, authenticated using (true);
create policy "vendors_staff_update" on public.vendors
  for update to authenticated using (public.is_staff_of(id)) with check (public.is_staff_of(id));

create policy "profiles_self_read" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_staff_of(vendor_id));
create policy "profiles_self_update" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "categories_public_read" on public.categories
  for select to anon, authenticated using (true);
create policy "categories_staff_write" on public.categories
  for all to authenticated using (public.is_staff_of(vendor_id)) with check (public.is_staff_of(vendor_id));

create policy "carreaux_public_read" on public.carreaux
  for select to anon, authenticated using (published = true or public.is_staff_of(vendor_id));
create policy "carreaux_staff_write" on public.carreaux
  for all to authenticated using (public.is_staff_of(vendor_id)) with check (public.is_staff_of(vendor_id));

create policy "motifs_public_read" on public.carreau_motifs
  for select to anon, authenticated using (true);
create policy "motifs_staff_write" on public.carreau_motifs
  for all to authenticated
  using (exists (select 1 from public.carreaux c where c.id = carreau_id and public.is_staff_of(c.vendor_id)))
  with check (exists (select 1 from public.carreaux c where c.id = carreau_id and public.is_staff_of(c.vendor_id)));

create policy "images_public_read" on public.carreau_images
  for select to anon, authenticated using (true);
create policy "images_staff_write" on public.carreau_images
  for all to authenticated
  using (exists (select 1 from public.carreaux c where c.id = carreau_id and public.is_staff_of(c.vendor_id)))
  with check (exists (select 1 from public.carreaux c where c.id = carreau_id and public.is_staff_of(c.vendor_id)));

create policy "frises_public_read" on public.frises
  for select to anon, authenticated using (published = true or public.is_staff_of(vendor_id));
create policy "frises_staff_write" on public.frises
  for all to authenticated using (public.is_staff_of(vendor_id)) with check (public.is_staff_of(vendor_id));

create policy "posts_public_read" on public.posts
  for select to anon, authenticated using (published = true or public.is_staff_of(vendor_id));
create policy "posts_staff_write" on public.posts
  for all to authenticated using (public.is_staff_of(vendor_id)) with check (public.is_staff_of(vendor_id));

create policy "quotes_staff_read" on public.quote_requests
  for select to authenticated using (public.is_staff_of(vendor_id));

create policy "quote_items_staff_read" on public.quote_items
  for select to authenticated
  using (exists (select 1 from public.quote_requests q where q.id = quote_request_id and public.is_staff_of(q.vendor_id)));

grant usage on schema public to anon, authenticated;
grant select on public.vendors, public.categories, public.carreaux, public.carreau_motifs, public.carreau_images, public.frises, public.posts to anon, authenticated;
grant insert, update, delete on public.vendors, public.categories, public.carreaux, public.carreau_motifs, public.carreau_images, public.frises, public.posts to authenticated;
grant select on public.quote_requests, public.quote_items to authenticated;
grant select, update on public.profiles to authenticated;
