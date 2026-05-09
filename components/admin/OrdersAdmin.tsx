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
import { formatINR } from "@/utils/store/formatPrice";
import type { Order, OrderItem, OrderStatus } from "@/types";

type Props = { initial: Order[]; initialItems: OrderItem[] };

const statuses: OrderStatus[] = [
  "created",
  "paid",
  "failed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
];

export default function OrdersAdmin({ initial, initialItems }: Props) {
  const [rows, setRows] = React.useState<Order[]>(initial);
  const [items, setItems] = React.useState<OrderItem[]>(initialItems);
  const [msg, setMsg] = React.useState<string | null>(null);
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [paymentFilter, setPaymentFilter] = React.useState("all");

  async function refresh() {
    const supabase = createClient();
    const { data } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    setRows(((data as unknown) as Order[]) ?? []);
    const ids = (((data as unknown) as Order[]) ?? []).map((order) => order.id);
    const { data: itemRows } = ids.length
      ? await supabase.from("order_items").select("*").in("order_id", ids)
      : { data: [] };
    setItems(((itemRows as unknown) as OrderItem[]) ?? []);
  }
  const itemsByOrder = React.useMemo(() => {
    const map = new Map<string, OrderItem[]>();
    items.forEach((item) => {
      const list = map.get(item.order_id) ?? [];
      list.push(item);
      map.set(item.order_id, list);
    });
    return map;
  }, [items]);

  const filteredRows = rows.filter((order) => {
    const statusOk = statusFilter === "all" || order.status === statusFilter;
    const paymentOk = paymentFilter === "all" || order.payment_method === paymentFilter;
    return statusOk && paymentOk;
  });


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
    <div className="admin-enter space-y-5">
      <div className="admin-panel p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="admin-section-title">Order Operations</div>
            <div className="admin-heading mt-1">Fulfillment queue</div>
            <p className="admin-subtle mt-2">Review payment metadata, customer details, and update shipping status.</p>
          </div>
          <Button type="button" variant="outline" onClick={() => void refresh()}>
            Refresh
          </Button>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <select className="admin-input h-10" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All statuses</option>
            {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
          <select className="admin-input h-10" value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)}>
            <option value="all">All payment methods</option>
            <option value="cod">COD</option>
            <option value="razorpay">Razorpay</option>
            <option value="phonepe">PhonePe</option>
          </select>
        </div>
      </div>

      {msg && <div className="admin-panel-flat p-3 text-sm text-muted-foreground">{msg}</div>}

      <div className="space-y-3">
        {filteredRows.map((o) => (
          <div key={o.id} className="admin-panel-flat admin-card-hover p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="text-sm font-semibold text-slate-950">Order #{o.id.slice(0, 8)}</div>
                  <span className="admin-status-pill">{o.status}</span>
                  <span className="admin-status-pill">{o.payment_method ?? "razorpay"} · {o.payment_status ?? "pending"}</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  {o.customer_name ?? "Customer"} • {o.customer_phone ?? "phone missing"} • {o.customer_email ?? "email missing"}
                </div>
                <div className="text-xs font-medium text-slate-700">
                  Subtotal {formatINR(Number(o.subtotal_amount ?? o.total_amount))} · Discount {formatINR(Number(o.discount_amount ?? 0))} · Total {formatINR(Number(o.total_amount))}
                </div>
                <div className="text-xs text-muted-foreground">
                  Coupon: {o.coupon_code ?? "—"} • Razorpay order: {o.razorpay_order_id ?? "—"} • payment: {o.razorpay_payment_id ?? "—"}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  className="admin-input h-10 px-3 text-sm"
                  defaultValue={o.status}
                  onChange={(e) => void setStatus(o.id, e.target.value as OrderStatus)}
                >
                  {statuses.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {o.shipping_address && (
              <div className="mt-4 border-l-2 border-blue-200 bg-blue-50/60 p-3 text-sm text-muted-foreground whitespace-pre-line">
                {o.shipping_address}
              </div>
            )}
            <div className="mt-4 grid gap-2">
              {(itemsByOrder.get(o.id) ?? []).map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 border-t pt-2 text-sm">
                  <div className="min-w-0 truncate">
                    {item.product_name} <span className="text-muted-foreground">x{item.qty}</span>
                  </div>
                  <div className="font-medium">{formatINR(Number(item.line_total))}</div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {filteredRows.length === 0 && (
          <div className="admin-panel-flat p-5 text-sm text-muted-foreground">No orders yet.</div>
        )}
      </div>
    </div>
  );
}

OrdersAdmin.displayName = "OrdersAdmin";

