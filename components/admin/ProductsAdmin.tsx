"use client";

// ============================================
// FILE: components/admin/ProductsAdmin.tsx
// PURPOSE: Client CRUD UI for products + image uploads
// USED IN: app/admin/products/page.tsx
// INTERN NOTE: Add extra product fields here if DB schema grows.
// ============================================

import * as React from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import StorageUploader from "@/components/admin/StorageUploader";
import type { Category, Product, Subcategory } from "@/types";

type Props = {
  categories: Category[];
  subcategories: Subcategory[];
  initial: Product[];
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export default function ProductsAdmin({ categories, initial }: Props) {
  const [rows, setRows] = React.useState<Product[]>(initial);
  const [msg, setMsg] = React.useState<string | null>(null);

  // New product form
  const [name, setName] = React.useState("");
  const [brandName, setBrandName] = React.useState("");
  const [categoryId, setCategoryId] = React.useState<string | null>(categories[0]?.id ?? null);
  const [imageUrl, setImageUrl] = React.useState<string | null>(null);
  const [mrp, setMrp] = React.useState<string>("1999");
  const [sell, setSell] = React.useState<string>("1299");
  const [desc, setDesc] = React.useState<string>("");
  const [featured, setFeatured] = React.useState(false);
  const [inStock, setInStock] = React.useState(true);

  function getErrorMessage(e: unknown): string {
    if (e instanceof Error) return e.message;
    if (typeof e === "string") return e;
    if (e && typeof e === "object" && "message" in e) {
      const m = (e as { message?: unknown }).message;
      if (typeof m === "string") return m;
    }
    try {
      return JSON.stringify(e);
    } catch {
      return "Failed";
    }
  }

  async function refresh() {
    const supabase = createClient();
    const { data } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    setRows(((data as unknown) as Product[]) ?? []);
  }

  async function add() {
    setMsg(null);
    try {
      const supabase = createClient();
      const payload = {
        name,
        brand_name: brandName.trim() ? brandName.trim() : null,
        slug: slugify(name),
        category_id: categoryId,
        description: desc || null,
        image_url: imageUrl,
        image_gallery: [],
        mrp_price: Number(mrp),
        sell_price: Number(sell),
        in_stock: inStock,
        is_featured: featured,
        tags: [],
        sort_order: 0,
      };
      if (!payload.image_url) throw new Error("Image is required");
      if (payload.sell_price > payload.mrp_price) throw new Error("sell_price must be <= mrp_price");
      const { error } = await supabase.from("products").insert(payload);
      if (error) throw error;
      setName("");
      setBrandName("");
      setDesc("");
      setImageUrl(null);
      setMsg("Product added");
      await refresh();
    } catch (e) {
      setMsg(getErrorMessage(e));
    }
  }

  async function remove(id: string) {
    const supabase = createClient();
    await supabase.from("products").delete().eq("id", id);
    await refresh();
  }

  async function toggleFeatured(id: string, isFeatured: boolean) {
    const supabase = createClient();
    await supabase.from("products").update({ is_featured: !isFeatured }).eq("id", id);
    await refresh();
  }

  async function toggleStock(id: string, in_stock: boolean) {
    const supabase = createClient();
    await supabase.from("products").update({ in_stock: !in_stock }).eq("id", id);
    await refresh();
  }

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border bg-card p-4">
        <div className="text-sm font-semibold">Add product</div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Banarasi Silk Saree - Red" />
          </div>
          <div className="space-y-2">
            <Label>Brand name (optional)</Label>
            <Input value={brandName} onChange={(e) => setBrandName(e.target.value)} placeholder="e.g. Techpotli" />
          </div>
          <div className="space-y-2">
            <Label>Category</Label>
            <select
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
              value={categoryId ?? ""}
              onChange={(e) => setCategoryId(e.target.value || null)}
            >
              <option value="">(none)</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <StorageUploader label="Product image" folder="products" value={imageUrl} onChange={setImageUrl} />
          </div>

          <div className="space-y-2">
            <Label>MRP</Label>
            <Input value={mrp} onChange={(e) => setMrp(e.target.value)} inputMode="decimal" />
          </div>
          <div className="space-y-2">
            <Label>Sell price</Label>
            <Input value={sell} onChange={(e) => setSell(e.target.value)} inputMode="decimal" />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label>Description</Label>
            <Textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={4} />
          </div>

          <div className="flex flex-wrap items-center gap-4 md:col-span-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} />
              In stock
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
              Featured
            </label>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <Button type="button" onClick={add} disabled={!name.trim()}>
            Add
          </Button>
          {msg && <div className="text-sm text-muted-foreground">{msg}</div>}
        </div>
      </div>

      <div className="rounded-2xl border bg-card p-4">
        <div className="text-sm font-semibold">Recent products</div>
        <div className="mt-4 space-y-3">
          {rows.map((p) => (
            <div key={p.id} className="flex flex-col gap-2 rounded-xl border p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="font-medium">{p.name}</div>
                <div className="text-xs text-muted-foreground">/{p.slug}</div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" onClick={() => toggleStock(p.id, p.in_stock)}>
                  {p.in_stock ? "Mark out of stock" : "Mark in stock"}
                </Button>
                <Button type="button" variant="outline" onClick={() => toggleFeatured(p.id, p.is_featured)}>
                  {p.is_featured ? "Unfeature" : "Feature"}
                </Button>
                <Button type="button" variant="destructive" onClick={() => remove(p.id)}>
                  Delete
                </Button>
              </div>
            </div>
          ))}
          {rows.length === 0 && <div className="text-sm text-muted-foreground">No products yet.</div>}
        </div>
      </div>
    </div>
  );
}

ProductsAdmin.displayName = "ProductsAdmin";

