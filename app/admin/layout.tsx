// ============================================
// FILE: app/admin/layout.tsx
// PURPOSE: Admin area layout + admin access guard
// USED IN: All /admin routes
// INTERN NOTE: Admin requires app_metadata.role = "admin".
// ============================================

import { requireAdminClaims } from "@/utils/admin/serverAuth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdminClaims();
  return children;
}

