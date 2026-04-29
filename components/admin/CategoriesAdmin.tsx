"use client";

// ============================================
// FILE: components/admin/CategoriesAdmin.tsx
// PURPOSE: Client CRUD UI for categories
// USED IN: app/admin/categories/page.tsx
// INTERN NOTE: Use Storage uploader for category image URLs.
// ============================================

import * as React from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import StorageUploader from "@/components/admin/StorageUploader";
import type { Category } from "@/types";

type Props = { initial: Category[] };

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export default function CategoriesAdmin({ initial }: Props) {
  const [rows, setRows] = React.useState<Category[]>(initial);
  const [name, setName] = React.useState("");
  const [icon, setIcon] = React.useState("");
  const [imageUrl, setImageUrl] = React.useState<string | null>(null);
  const [msg, setMsg] = React.useState<string | null>(null);

  async function refresh() {
    const supabase = createClient();
    const { data } = await supabase.from("categories").select("*").order("sort_order", { ascending: true });
    setRows((data as unknown as Category[]) ?? []);
  }

  async function add() {
    setMsg(null);
    try {
      const supabase = createClient();
      const payload = {
        name,
        slug: slugify(name),
        icon_emoji: icon || null,
        image_url: imageUrl,
        sort_order: rows.length + 1,
        is_active: true,
      };
      const { error } = await supabase.from("categories").insert(payload);
      if (error) throw error;
      setName("");
      setIcon("");
      setImageUrl(null);
      await refresh();
      setMsg("Category added");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed");
    }
  }

  async function toggleActive(id: string, isActive: boolean) {
    const supabase = createClient();
    await supabase.from("categories").update({ is_active: !isActive }).eq("id", id);
    await refresh();
  }

  async function remove(id: string) {
    const supabase = createClient();
    await supabase.from("categories").delete().eq("id", id);
    await refresh();
  }

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border bg-card p-4">
        <div className="text-sm font-semibold">Add category</div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Sarees" />
          </div>
          <div className="space-y-2">
            <Label>Icon emoji (optional)</Label>
            <Input value={icon} onChange={(e) => setIcon(e.target.value)} placeholder="👗" />
          </div>
          <div className="md:col-span-3">
            <StorageUploader label="Category image (optional)" folder="categories" value={imageUrl} onChange={setImageUrl} />
          </div>
          {imageUrl && (
            <div className="md:col-span-3">
              <div className="flex items-center gap-3 rounded-xl border bg-background p-3">
                <div className="relative h-14 w-14 overflow-hidden rounded-md bg-muted">
                  <Image src={imageUrl} alt="Category preview" fill sizes="56px" className="object-cover" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-medium">Preview</div>
                  <div className="truncate text-xs text-muted-foreground">{imageUrl}</div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center gap-3">
          <Button type="button" onClick={add} disabled={!name.trim()}>
            Add
          </Button>
          {msg && <div className="text-sm text-muted-foreground">{msg}</div>}
        </div>
      </div>

      <div className="rounded-2xl border bg-card p-4">
        <div className="text-sm font-semibold">Existing categories</div>
        <div className="mt-4 space-y-3">
          {rows.map((c) => (
            <div key={c.id} className="flex flex-col gap-3 rounded-xl border p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-md bg-muted">
                  {c.image_url ? (
                    <Image src={c.image_url} alt={c.name} fill sizes="40px" className="object-cover" />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-lg">
                      {c.icon_emoji ?? "🛍️"}
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                <div className="font-medium">
                  {c.icon_emoji ? `${c.icon_emoji} ` : ""}{c.name}
                </div>
                <div className="text-xs text-muted-foreground">{c.slug}</div>
                {c.image_url && (
                  <div className="truncate text-xs text-muted-foreground">
                    {c.image_url}
                  </div>
                )}
              </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" onClick={() => toggleActive(c.id, c.is_active)}>
                  {c.is_active ? "Disable" : "Enable"}
                </Button>
                <Button type="button" variant="destructive" onClick={() => remove(c.id)}>
                  Delete
                </Button>
              </div>
            </div>
          ))}
          {rows.length === 0 && (
            <div className="text-sm text-muted-foreground">No categories yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}

CategoriesAdmin.displayName = "CategoriesAdmin";

