-- ============================================================
-- FILE: supabase/alter_products_add_brand_name.sql
-- PURPOSE: Add `brand_name` to products for marketplace UX
-- USED IN: Supabase SQL Editor (run once on existing projects)
-- ============================================================

alter table public.products
add column if not exists brand_name text;

