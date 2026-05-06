// ============================================
// FILE: components/admin/AdminShell.tsx
// PURPOSE: Layout shell for admin pages (sidebar + content)
// USED IN: app/admin/layout.tsx
// INTERN NOTE: Add new nav links here when adding new admin pages.
// ============================================

import Link from "next/link";
import { Button } from "@/components/ui/button";

type Props = {
  title: string;
  children: React.ReactNode;
};

export default function AdminShell({ title, children }: Props) {
  return (
    <div className="min-h-screen">
      <div className="container-pad py-6 sm:py-8">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-xs font-medium tracking-wide text-muted-foreground">
              Fashion Admin
            </div>
            <h1 className="mt-1 text-lg font-semibold tracking-tight">{title}</h1>
          </div>
          <Button asChild variant="outline">
            <Link href="/">Back to store</Link>
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-[240px_1fr]">
          <aside className="md:sticky md:top-20 md:self-start">
            <nav className="flex flex-wrap gap-2 md:flex-col md:gap-2">
              <Button asChild variant="ghost" className="justify-start">
                <Link href="/admin">Dashboard</Link>
              </Button>
              <Button asChild variant="ghost" className="justify-start">
                <Link href="/admin/site">Site</Link>
              </Button>
              <Button asChild variant="ghost" className="justify-start">
                <Link href="/admin/categories">Categories</Link>
              </Button>
              <Button asChild variant="ghost" className="justify-start">
                <Link href="/admin/subcategories">Subcategories</Link>
              </Button>
              <Button asChild variant="ghost" className="justify-start">
                <Link href="/admin/products">Products</Link>
              </Button>
              <Button asChild variant="ghost" className="justify-start">
                <Link href="/admin/banners">Banners</Link>
              </Button>
              <Button asChild variant="ghost" className="justify-start">
                <Link href="/admin/orders">Orders</Link>
              </Button>
            </nav>
          </aside>

          <main className="space-y-4">{children}</main>
        </div>
      </div>
    </div>
  );
}

AdminShell.displayName = "AdminShell";

