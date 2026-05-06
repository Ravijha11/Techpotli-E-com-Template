-- ============================================================
-- FILE: supabase/alter_add_subcategories.sql
-- PURPOSE: Add subcategories table + products.subcategory_id for existing DBs
-- USED IN: Supabase SQL Editor (run once on existing projects)
-- ============================================================

-- 1) Create subcategories table
create table if not exists public.subcategories (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete cascade,
  name text not null,
  slug text not null,
  image_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz default now(),
  constraint subcategories_slug_format check (slug ~ '^[a-z0-9-]+$'),
  constraint subcategories_unique_per_category unique (category_id, slug)
);

create index if not exists subcategories_category_id_idx on public.subcategories(category_id);

-- 2) Add subcategory_id to products
alter table public.products
add column if not exists subcategory_id uuid references public.subcategories(id) on delete set null;

create index if not exists products_subcategory_id_idx on public.products(subcategory_id);

-- 3) Enable RLS + basic policies (match setup.sql intent)
alter table public.subcategories enable row level security;

drop policy if exists public_read on public.subcategories;
create policy public_read on public.subcategories
for select using (true);

drop policy if exists auth_write on public.subcategories;
create policy auth_write on public.subcategories
for all using (auth.role() = 'authenticated')
with check (auth.role() = 'authenticated');

