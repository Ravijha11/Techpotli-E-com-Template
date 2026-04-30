-- ============================================================
-- FILE: supabase/alter_site_settings_add_footer_copyright.sql
-- PURPOSE: Add `footer_copyright` to site_settings for rebranding
-- USED IN: Supabase SQL Editor (run once on existing projects)
-- ============================================================

alter table public.site_settings
add column if not exists footer_copyright text;

