"use client";

// ============================================
// FILE: components/admin/OrdersAdmin.tsx
// PURPOSE: Client UI to list orders and update status
// USED IN: app/admin/orders/page.tsx
// INTERN NOTE: If status updates fail, ensure admin_policies.sql is applied.
// ============================================

import * as React from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import type { Order, OrderStatus } from "@/types";

type Props = { initial: Order[] };

const statuses: OrderStatus[] = [
  "created",
  "paid",
  "failed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
];

export default function OrdersAdmin({ initial }: Props) {
  const [rows, setRows] = React.useState<Order[]>(initial);
  const [msg, setMsg] = React.useState<string | null>(null);

  async function refresh() {
    const supabase = createClient();
    const { data } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    setRows(((data as unknown) as Order[]) ?? []);
  }

  async function setStatus(id: string, status: OrderStatus) {
    setMsg(null);
    const supabase = createClient();
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) {
      setMsg(error.message);
      return;
    }
    await refresh();
    setMsg("Updated");
  }

  return (
    <div className="space-y-4">
      {msg && <div className="rounded-xl border bg-card p-3 text-sm text-muted-foreground">{msg}</div>}

      <div className="space-y-3">
        {rows.map((o) => (
          <div key={o.id} className="rounded-2xl border bg-card p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <div className="text-sm font-semibold">Order #{o.id.slice(0, 8)}</div>
                <div className="text-xs text-muted-foreground">
                  {o.customer_name ?? "Customer"} • {o.customer_phone ?? "phone missing"}
                </div>
                <div className="text-xs text-muted-foreground">
                  Razorpay order: {o.razorpay_order_id ?? "—"} • payment: {o.razorpay_payment_id ?? "—"}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  className="h-10 rounded-md border bg-background px-3 text-sm"
                  defaultValue={o.status}
                  onChange={(e) => void setStatus(o.id, e.target.value as OrderStatus)}
                >
                  {statuses.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <Button type="button" variant="outline" onClick={() => void refresh()}>
                  Refresh
                </Button>
              </div>
            </div>

            {o.shipping_address && (
              <div className="mt-3 text-sm text-muted-foreground whitespace-pre-line">
                {o.shipping_address}
              </div>
            )}
          </div>
        ))}

        {rows.length === 0 && (
          <div className="text-sm text-muted-foreground">No orders yet.</div>
        )}
      </div>
    </div>
  );
}

OrdersAdmin.displayName = "OrdersAdmin";

