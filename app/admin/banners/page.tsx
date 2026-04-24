// ============================================
// FILE: app/admin/banners/page.tsx
// PURPOSE: Admin - CRUD banners (carousel slides)
// USED IN: /admin/banners
// INTERN NOTE: Use large landscape images for best results.
// ============================================

import AdminShell from "@/components/admin/AdminShell";
import BannersAdmin from "@/components/admin/BannersAdmin";
import { createClient } from "@/lib/supabase/server";
import type { Banner } from "@/types";

export const dynamic = "force-dynamic";

export default async function AdminBanners() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("banners")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <AdminShell title="Banners">
      <BannersAdmin initial={(data as unknown as Banner[]) ?? []} />
    </AdminShell>
  );
}

