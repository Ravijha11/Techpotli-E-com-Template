// ============================================
// FILE: app/admin/orders/page.tsx
// PURPOSE: Admin - view and update orders
// USED IN: /admin/orders
// INTERN NOTE: Orders are created by checkout flow.
// ============================================

import AdminShell from "@/components/admin/AdminShell";
import OrdersAdmin from "@/components/admin/OrdersAdmin";
import { createClient } from "@/lib/supabase/server";
import type { Order } from "@/types";

export const dynamic = "force-dynamic";

export default async function AdminOrders() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <AdminShell title="Orders">
      <OrdersAdmin initial={(data as unknown as Order[]) ?? []} />
    </AdminShell>
  );
}

