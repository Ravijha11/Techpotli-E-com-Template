// ============================================
// FILE: app/admin/subcategories/page.tsx
// PURPOSE: Admin - CRUD subcategories
// USED IN: /admin/subcategories
// ============================================

import AdminShell from "@/components/admin/AdminShell";
import SubcategoriesAdmin from "@/components/admin/SubcategoriesAdmin";
import { createClient } from "@/lib/supabase/server";
import type { Category, Subcategory } from "@/types";

export const dynamic = "force-dynamic";

export default async function AdminSubcategories() {
  const supabase = await createClient();
  const [{ data: categories }, { data: subcategories }] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order", { ascending: true }),
    supabase.from("subcategories").select("*").order("sort_order", { ascending: true }),
  ]);

  return (
    <AdminShell title="Subcategories">
      <SubcategoriesAdmin
        categories={(categories as unknown as Category[]) ?? []}
        initial={(subcategories as unknown as Subcategory[]) ?? []}
      />
    </AdminShell>
  );
}

