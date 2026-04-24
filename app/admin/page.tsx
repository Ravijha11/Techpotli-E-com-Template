// ============================================
// FILE: app/admin/page.tsx
// PURPOSE: Admin dashboard (quick links + health checks)
// USED IN: /admin
// INTERN NOTE: If data is missing, check Supabase tables + env vars.
// ============================================

import AdminShell from "@/components/admin/AdminShell";
import { getSiteSettings, getCategories, getProducts, getBanners } from "@/utils/store/queries";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [settings, categories, products, banners] = await Promise.all([
    getSiteSettings(),
    getCategories(),
    getProducts(),
    getBanners(),
  ]);

  return (
    <AdminShell title="Dashboard">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border bg-card p-4">
          <div className="text-sm text-muted-foreground">Site</div>
          <div className="mt-1 text-base font-semibold">{settings?.site_name ?? "Missing"}</div>
        </div>
        <div className="rounded-2xl border bg-card p-4">
          <div className="text-sm text-muted-foreground">Categories</div>
          <div className="mt-1 text-base font-semibold">{categories.length}</div>
        </div>
        <div className="rounded-2xl border bg-card p-4">
          <div className="text-sm text-muted-foreground">Products (in stock)</div>
          <div className="mt-1 text-base font-semibold">{products.length}</div>
        </div>
        <div className="rounded-2xl border bg-card p-4">
          <div className="text-sm text-muted-foreground">Active banners</div>
          <div className="mt-1 text-base font-semibold">{banners.length}</div>
        </div>
      </div>

      <div className="rounded-2xl border bg-card p-4 text-sm text-muted-foreground">
        Admin CRUD pages are next: Site settings, Categories, Products, Banners, Orders.
      </div>
    </AdminShell>
  );
}

