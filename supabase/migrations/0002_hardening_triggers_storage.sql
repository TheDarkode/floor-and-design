-- 0002_hardening_triggers_storage.sql
-- Security hardening (RLS), triggers (updated_at + auth profile sync),
-- business CHECK constraints, query indexes, and Storage bucket policies.

-- 1. Data integrity constraints
alter table public.carreaux
  add constraint carreaux_price_non_negative check (price_per_m2 >= 0),
  add constraint carreaux_dimensions_positive check (
    (width_cm is null or width_cm > 0) and (height_cm is null or height_cm > 0)
  );

alter table public.frises
  add constraint frises_price_non_negative check (price_per_meter >= 0),
  add constraint frises_width_positive check (width_cm is null or width_cm > 0);

alter table public.quote_requests
  add constraint quote_requests_status_check
    check (status in ('new', 'in_progress', 'quoted', 'archived'));

alter table public.quote_items
  add constraint quote_items_type_check check (item_type in ('carreau', 'frise')),
  add constraint quote_items_unit_check check (unit in ('m2', 'ml')),
  add constraint quote_items_quantity_positive check (quantity > 0),
  add constraint quote_items_price_non_negative check (unit_price >= 0);

-- 2. Auto-maintain updated_at on carreaux
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_carreaux_updated_at on public.carreaux;
create trigger trg_carreaux_updated_at
  before update on public.carreaux
  for each row
  execute function public.set_updated_at();

-- 3. Auto-create profile row when a Supabase Auth user is created
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), ''), new.email),
    'editor'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- 4. Prevent users from escalating their own role or reassigning vendor_id
drop policy if exists "profiles_self_update" on public.profiles;
create policy "profiles_self_update" on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (
    id = auth.uid()
    and role = (select p.role from public.profiles p where p.id = auth.uid())
    and vendor_id is not distinct from (select p.vendor_id from public.profiles p where p.id = auth.uid())
  );

-- 5. Restrict public reads on motifs/images to published carreaux (or vendor staff)
drop policy if exists "motifs_public_read" on public.carreau_motifs;
create policy "motifs_public_read" on public.carreau_motifs
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.carreaux c
      where c.id = carreau_id
        and (c.published = true or public.is_staff_of(c.vendor_id))
    )
  );

drop policy if exists "images_public_read" on public.carreau_images;
create policy "images_public_read" on public.carreau_images
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.carreaux c
      where c.id = carreau_id
        and (c.published = true or public.is_staff_of(c.vendor_id))
    )
  );

-- 6. Allow vendor staff to update quote_requests status
-- (Public submissions go through server-side admin client using SUPABASE_SERVICE_ROLE_KEY)
drop policy if exists "quotes_staff_update" on public.quote_requests;
create policy "quotes_staff_update" on public.quote_requests
  for update to authenticated
  using (public.is_staff_of(vendor_id))
  with check (public.is_staff_of(vendor_id));

grant update on public.quote_requests to authenticated;

-- 7. Indexes for foreign keys and catalog/blog/quote queries
create index if not exists idx_profiles_vendor on public.profiles (vendor_id);
create index if not exists idx_categories_vendor on public.categories (vendor_id);
create index if not exists idx_carreaux_vendor_pub on public.carreaux (vendor_id, published, featured);
create index if not exists idx_carreaux_category on public.carreaux (category_id);
create index if not exists idx_carreau_motifs_carreau on public.carreau_motifs (carreau_id, sort);
create index if not exists idx_carreau_images_carreau on public.carreau_images (carreau_id, sort);
create index if not exists idx_frises_vendor_pub on public.frises (vendor_id, published);
create index if not exists idx_posts_vendor_pub on public.posts (vendor_id, published, published_at desc);
create index if not exists idx_quote_requests_vendor_status on public.quote_requests (vendor_id, status, created_at desc);
create index if not exists idx_quote_items_request on public.quote_items (quote_request_id);

-- 8. Public Storage bucket for tile SVGs, photos, and blog covers
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "media_public_read" on storage.objects;
create policy "media_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'media');

drop policy if exists "media_staff_insert" on storage.objects;
create policy "media_staff_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'media'
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('owner', 'editor')
    )
  );

drop policy if exists "media_staff_update" on storage.objects;
create policy "media_staff_update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'media'
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('owner', 'editor')
    )
  )
  with check (
    bucket_id = 'media'
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('owner', 'editor')
    )
  );

drop policy if exists "media_staff_delete" on storage.objects;
create policy "media_staff_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'media'
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('owner', 'editor')
    )
  );
