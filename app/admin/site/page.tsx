// ============================================
// FILE: app/admin/site/page.tsx
// PURPOSE: Admin - edit site_settings (logo, SEO, WhatsApp)
// USED IN: /admin/site
// INTERN NOTE: Update branding here, not in code.
// ============================================

import AdminShell from "@/components/admin/AdminShell";
import SiteSettingsForm from "@/components/admin/SiteSettingsForm";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminSite() {
  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("*").single();
  return (
    <AdminShell title="Site settings">
      <SiteSettingsForm initial={data ?? null} />
    </AdminShell>
  );
}

