"use client";

// ============================================
// FILE: components/admin/BannersAdmin.tsx
// PURPOSE: Client CRUD UI for banners
// USED IN: app/admin/banners/page.tsx
// INTERN NOTE: Set is_active=false to hide a banner.
// ============================================

import * as React from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import StorageUploader from "@/components/admin/StorageUploader";
import type { Banner } from "@/types";

type Props = { initial: Banner[] };

export default function BannersAdmin({ initial }: Props) {
  const [rows, setRows] = React.useState<Banner[]>(initial);
  const [imageUrl, setImageUrl] = React.useState<string | null>(null);
  const [title, setTitle] = React.useState("");
  const [subtitle, setSubtitle] = React.useState("");
  const [cta, setCta] = React.useState("");
  const [clickUrl, setClickUrl] = React.useState("");
  const [msg, setMsg] = React.useState<string | null>(null);

  async function refresh() {
    const supabase = createClient();
    const { data } = await supabase
      .from("banners")
      .select("*")
      .order("sort_order", { ascending: true });
    setRows(((data as unknown) as Banner[]) ?? []);
  }

  async function add() {
    setMsg(null);
    try {
      if (!imageUrl) throw new Error("Image is required");
      const supabase = createClient();
      const payload = {
        image_url: imageUrl,
        title: title || null,
        subtitle: subtitle || null,
        cta_text: cta || null,
        click_url: clickUrl || null,
        sort_order: rows.length + 1,
        is_active: true,
      };
      const { error } = await supabase.from("banners").insert(payload);
      if (error) throw error;
      setImageUrl(null);
      setTitle("");
      setSubtitle("");
      setCta("");
      setClickUrl("");
      await refresh();
      setMsg("Banner added");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed");
    }
  }

  async function toggleActive(id: string, isActive: boolean) {
    const supabase = createClient();
    await supabase.from("banners").update({ is_active: !isActive }).eq("id", id);
    await refresh();
  }

  async function remove(id: string) {
    const supabase = createClient();
    await supabase.from("banners").delete().eq("id", id);
    await refresh();
  }

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border bg-card p-4">
        <div className="text-sm font-semibold">Add banner</div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <StorageUploader label="Banner image" folder="banners" value={imageUrl} onChange={setImageUrl} />
          </div>
          <div className="space-y-2">
            <Label>Title</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Subtitle</Label>
            <Input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>CTA text</Label>
            <Input value={cta} onChange={(e) => setCta(e.target.value)} placeholder="Shop now" />
          </div>
          <div className="space-y-2">
            <Label>Click URL</Label>
            <Input value={clickUrl} onChange={(e) => setClickUrl(e.target.value)} placeholder="/category/sarees" />
          </div>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <Button type="button" onClick={add}>
            Add
          </Button>
          {msg && <div className="text-sm text-muted-foreground">{msg}</div>}
        </div>
      </div>

      <div className="rounded-2xl border bg-card p-4">
        <div className="text-sm font-semibold">Existing banners</div>
        <div className="mt-4 space-y-3">
          {rows.map((b) => (
            <div key={b.id} className="flex flex-col gap-2 rounded-xl border p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="font-medium">{b.title ?? "(no title)"}</div>
                <div className="text-xs text-muted-foreground">{b.image_url}</div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" onClick={() => toggleActive(b.id, b.is_active)}>
                  {b.is_active ? "Disable" : "Enable"}
                </Button>
                <Button type="button" variant="destructive" onClick={() => remove(b.id)}>
                  Delete
                </Button>
              </div>
            </div>
          ))}
          {rows.length === 0 && <div className="text-sm text-muted-foreground">No banners yet.</div>}
        </div>
      </div>
    </div>
  );
}

BannersAdmin.displayName = "BannersAdmin";

