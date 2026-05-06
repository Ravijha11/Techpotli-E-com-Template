-- ============================================================
-- FILE: supabase/setup.sql
-- PURPOSE: Techpotli E-Com Engine database schema + seed data
-- USED IN: Supabase SQL Editor (run once)
-- INTERN NOTE: You can re-run on a fresh Supabase project only.
-- ============================================================

-- ============================================================
-- SECTION 0: EXTENSIONS + HELPERS
-- ============================================================
create extension if not exists pgcrypto;

-- Auto-updated timestamps
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================
-- SECTION 1: SITE SETTINGS (1 row only)
-- ============================================================
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  -- Brand
  site_name text not null default 'My Store',
  logo_url text,
  footer_copyright text,
  -- SEO
  meta_title text not null default 'My Store - Shop Online',
  meta_desc text not null default 'Shop the best products online',
  og_image text,
  -- Analytics
  ga_id text,
  -- Contact
  whatsapp text not null default '919999999999',
  -- Timestamps
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
comment on table public.site_settings is
  'INTERN: Edit this via Supabase Table Editor. Only 1 row allowed.';

create trigger site_settings_updated_at
before update on public.site_settings
for each row execute function public.set_updated_at();

-- Enforce "exactly one row" (soft-enforced by a unique constant)
alter table public.site_settings
  add column if not exists singleton_guard boolean not null default true;
create unique index if not exists site_settings_singleton on public.site_settings (singleton_guard);

-- ============================================================
-- SECTION 2: BANNERS
-- ============================================================
create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  title text,
  subtitle text,
  cta_text text,
  click_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz default now()
);

alter table public.banners
  add constraint banners_image_url_http check (image_url ~ '^https?://');

comment on table public.banners is
  'INTERN: Add rows here for new banner slides.';

-- ============================================================
-- SECTION 3: CATEGORIES
-- ============================================================
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  image_url text,
  icon_emoji text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz default now()
);

-- ============================================================
-- SECTION 3B: SUBCATEGORIES
-- ============================================================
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

-- ============================================================
-- SECTION 4: PRODUCTS
-- ============================================================
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  brand_name text,
  slug text not null unique,
  category_id uuid references public.categories(id) on delete set null,
  subcategory_id uuid references public.subcategories(id) on delete set null,
  description text,
  image_url text not null,
  image_gallery text[] not null default '{}'::text[],
  mrp_price numeric(10,2) not null,
  sell_price numeric(10,2) not null,
  in_stock boolean not null default true,
  is_featured boolean not null default false,
  tags text[] not null default '{}'::text[],
  meta_title text,
  meta_desc text,
  sort_order integer not null default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  constraint products_slug_format check (slug ~ '^[a-z0-9-]+$'),
  constraint products_sell_le_mrp check (sell_price <= mrp_price)
);
comment on table public.products is
  'INTERN: Each row = 1 product. slug must be lowercase with dashes only.';

create trigger products_updated_at
before update on public.products
for each row execute function public.set_updated_at();

-- ============================================================
-- SECTION 5: BRAND SETTINGS
-- ============================================================
create table if not exists public.brand_settings (
  id uuid primary key default gen_random_uuid(),
  owner_name text,
  tagline text,
  bio text,
  photo_url text,
  instagram text,
  youtube text,
  facebook text,
  created_at timestamptz default now()
);

-- ============================================================
-- SECTION 6: ORDERS (Razorpay + WhatsApp support)
-- ============================================================
create type public.order_status as enum (
  'created',
  'paid',
  'failed',
  'packed',
  'shipped',
  'delivered',
  'cancelled'
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),

  -- Customer
  customer_name text,
  customer_phone text,
  customer_email text,
  shipping_address text,

  -- Totals (store computed totals to keep record stable)
  currency text not null default 'INR',
  total_amount numeric(10,2) not null,

  status public.order_status not null default 'created',

  -- Payment (Razorpay)
  razorpay_order_id text,
  razorpay_payment_id text,
  razorpay_signature text,

  -- Optional: WhatsApp follow-up
  whatsapp_phone text
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  product_slug text,
  image_url text,
  mrp_price numeric(10,2) not null,
  sell_price numeric(10,2) not null,
  qty integer not null check (qty > 0),
  line_total numeric(10,2) not null
);

create index if not exists order_items_order_id_idx on public.order_items(order_id);

-- ============================================================
-- SECTION 7: ROW LEVEL SECURITY (RLS)
-- ============================================================
alter table public.site_settings enable row level security;
alter table public.banners enable row level security;
alter table public.categories enable row level security;
alter table public.subcategories enable row level security;
alter table public.products enable row level security;
alter table public.brand_settings enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Public read (catalog + settings)
drop policy if exists public_read on public.site_settings;
create policy public_read on public.site_settings
for select using (true);

drop policy if exists public_read on public.banners;
create policy public_read on public.banners
for select using (true);

drop policy if exists public_read on public.categories;
create policy public_read on public.categories
for select using (true);

drop policy if exists public_read on public.subcategories;
create policy public_read on public.subcategories
for select using (true);

drop policy if exists public_read on public.products;
create policy public_read on public.products
for select using (true);

drop policy if exists public_read on public.brand_settings;
create policy public_read on public.brand_settings
for select using (true);

-- Authenticated write (simple). You can tighten later to admin-only.
drop policy if exists auth_write on public.site_settings;
create policy auth_write on public.site_settings
for all using (auth.role() = 'authenticated')
with check (auth.role() = 'authenticated');

drop policy if exists auth_write on public.banners;
create policy auth_write on public.banners
for all using (auth.role() = 'authenticated')
with check (auth.role() = 'authenticated');

drop policy if exists auth_write on public.categories;
create policy auth_write on public.categories
for all using (auth.role() = 'authenticated')
with check (auth.role() = 'authenticated');

drop policy if exists auth_write on public.subcategories;
create policy auth_write on public.subcategories
for all using (auth.role() = 'authenticated')
with check (auth.role() = 'authenticated');

drop policy if exists auth_write on public.products;
create policy auth_write on public.products
for all using (auth.role() = 'authenticated')
with check (auth.role() = 'authenticated');

drop policy if exists auth_write on public.brand_settings;
create policy auth_write on public.brand_settings
for all using (auth.role() = 'authenticated')
with check (auth.role() = 'authenticated');

-- Orders: public can insert (checkout), but cannot read all orders.
drop policy if exists public_create_order on public.orders;
create policy public_create_order on public.orders
for insert with check (true);

drop policy if exists auth_read_orders on public.orders;
create policy auth_read_orders on public.orders
for select using (auth.role() = 'authenticated');

drop policy if exists auth_update_orders on public.orders;
create policy auth_update_orders on public.orders
for update using (auth.role() = 'authenticated')
with check (auth.role() = 'authenticated');

drop policy if exists public_create_order_item on public.order_items;
create policy public_create_order_item on public.order_items
for insert with check (true);

drop policy if exists auth_read_order_items on public.order_items;
create policy auth_read_order_items on public.order_items
for select using (auth.role() = 'authenticated');

drop policy if exists auth_update_order_items on public.order_items;
create policy auth_update_order_items on public.order_items
for update using (auth.role() = 'authenticated')
with check (auth.role() = 'authenticated');

-- ============================================================
-- SECTION 8: PERFORMANCE INDEXES
-- ============================================================
create index if not exists products_slug_idx on public.products(slug);
create index if not exists products_category_id_idx on public.products(category_id);
create index if not exists products_subcategory_id_idx on public.products(subcategory_id);
create index if not exists products_featured_true_idx on public.products(is_featured) where is_featured = true;
create index if not exists products_in_stock_true_idx on public.products(in_stock) where in_stock = true;
create index if not exists banners_active_sort_idx on public.banners(sort_order) where is_active = true;
create index if not exists categories_slug_idx on public.categories(slug);

-- ============================================================
-- SECTION 9: SEED DATA
-- ============================================================
insert into public.site_settings (site_name, logo_url, meta_title, meta_desc, og_image, ga_id, whatsapp)
values (
  'Techpotli Fashion',
  'https://placehold.co/240x80/png?text=Techpotli',
  'Techpotli Fashion - Sarees, Kurtis & Lehengas',
  'Shop trending Indian ethnic wear with fast shipping and great offers.',
  'https://placehold.co/1200x630/png?text=Techpotli+OG',
  null,
  '919876543210'
)
on conflict (singleton_guard) do nothing;

insert into public.categories (name, slug, image_url, icon_emoji, sort_order, is_active)
values
  ('Sarees', 'sarees', 'https://placehold.co/600x400/png?text=Sarees', '👗', 1, true),
  ('Kurtis', 'kurtis', 'https://placehold.co/600x400/png?text=Kurtis', '✨', 2, true),
  ('Lehengas', 'lehengas', 'https://placehold.co/600x400/png?text=Lehengas', '🌸', 3, true)
on conflict (slug) do nothing;

insert into public.banners (image_url, title, subtitle, cta_text, click_url, sort_order, is_active)
values
  ('https://placehold.co/1200x600/png?text=New+Arrivals', 'New Arrivals', 'Fresh ethnic styles for the season', 'Shop Now', '/', 1, true),
  ('https://placehold.co/1200x600/png?text=Festive+Sale', 'Festive Sale', 'Up to 40% off on selected styles', 'Explore', '/', 2, true),
  ('https://placehold.co/1200x600/png?text=Best+Sellers', 'Best Sellers', 'Customer favourites, back in stock', 'View', '/', 3, true)
on conflict do nothing;

with cat as (
  select id, slug from public.categories where slug in ('sarees', 'kurtis', 'lehengas')
)
insert into public.products (
  name, slug, category_id, description, image_url, image_gallery,
  mrp_price, sell_price, in_stock, is_featured, tags, meta_title, meta_desc, sort_order
)
select
  p.name, p.slug, c.id, p.description, p.image_url, p.image_gallery,
  p.mrp_price, p.sell_price, p.in_stock, p.is_featured, p.tags, p.meta_title, p.meta_desc, p.sort_order
from (
  values
    ('Banarasi Silk Saree - Red', 'banarasi-silk-saree-red', 'sarees',
      'Rich Banarasi weave with elegant finish.', 'https://placehold.co/800x800/png?text=Saree+1',
      array['https://placehold.co/800x800/png?text=Saree+1A','https://placehold.co/800x800/png?text=Saree+1B'],
      1999.00, 1299.00, true, true, array['silk','banarasi','red'], 'Banarasi Silk Saree - Red', 'Elegant red Banarasi silk saree for festive wear.', 1),
    ('Cotton Saree - Blue Checks', 'cotton-saree-blue-checks', 'sarees',
      'Soft cotton saree for daily comfort.', 'https://placehold.co/800x800/png?text=Saree+2',
      array[]::text[], 1499.00, 999.00, true, false, array['cotton','summer','blue'], null, null, 2),
    ('Printed Kurti Set - Mustard', 'printed-kurti-set-mustard', 'kurtis',
      'Lightweight printed kurti set with dupatta.', 'https://placehold.co/800x800/png?text=Kurti+1',
      array['https://placehold.co/800x800/png?text=Kurti+1A'], 1799.00, 1199.00, true, true, array['printed','set','mustard'], null, null, 1),
    ('Rayon Kurti - Floral Pink', 'rayon-kurti-floral-pink', 'kurtis',
      'Breathable rayon kurti with floral print.', 'https://placehold.co/800x800/png?text=Kurti+2',
      array[]::text[], 1299.00, 899.00, true, false, array['rayon','floral','pink'], null, null, 2),
    ('Bridal Lehenga - Maroon', 'bridal-lehenga-maroon', 'lehengas',
      'Heavy embroidery bridal lehenga set.', 'https://placehold.co/800x800/png?text=Lehenga+1',
      array['https://placehold.co/800x800/png?text=Lehenga+1A','https://placehold.co/800x800/png?text=Lehenga+1B'],
      8999.00, 6999.00, true, true, array['bridal','embroidered','maroon'], null, null, 1),
    ('Party Lehenga - Peach', 'party-lehenga-peach', 'lehengas',
      'Stylish party wear lehenga with shimmer details.', 'https://placehold.co/800x800/png?text=Lehenga+2',
      array[]::text[], 4999.00, 3499.00, true, false, array['party','peach','shimmer'], null, null, 2)
) as p(
  name, slug, category_slug, description, image_url, image_gallery,
  mrp_price, sell_price, in_stock, is_featured, tags, meta_title, meta_desc, sort_order
)
join cat c on c.slug = p.category_slug
on conflict (slug) do nothing;

insert into public.brand_settings (owner_name, tagline, bio, photo_url, instagram, youtube, facebook)
values (
  'Techpotli',
  'Your daily dose of ethnic style',
  'We curate Indian ethnic wear that feels premium, looks trendy, and ships fast.',
  'https://placehold.co/600x600/png?text=Owner',
  'https://instagram.com/',
  'https://youtube.com/',
  'https://facebook.com/'
)
on conflict do nothing;

-- ✅ Setup complete! Go to Table Editor to verify data.
-- 🔒 RLS is ON. Only authenticated users can write.
-- 📝 Next step: Fill your own data in Table Editor.
