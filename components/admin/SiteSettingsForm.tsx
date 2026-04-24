"use client";

// ============================================
// FILE: components/admin/SiteSettingsForm.tsx
// PURPOSE: Client form to update the single site_settings row
// USED IN: app/admin/site/page.tsx
// INTERN NOTE: Safe to add new fields if DB table adds columns.
// ============================================

import * as React from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import StorageUploader from "@/components/admin/StorageUploader";
import type { SiteSettings } from "@/types";

type Props = { initial: SiteSettings | null };

export default function SiteSettingsForm({ initial }: Props) {
  const [siteName, setSiteName] = React.useState(initial?.site_name ?? "");
  const [logoUrl, setLogoUrl] = React.useState<string | null>(initial?.logo_url ?? null);
  const [metaTitle, setMetaTitle] = React.useState(initial?.meta_title ?? "");
  const [metaDesc, setMetaDesc] = React.useState(initial?.meta_desc ?? "");
  const [ogImage, setOgImage] = React.useState<string | null>(initial?.og_image ?? null);
  const [gaId, setGaId] = React.useState<string>(initial?.ga_id ?? "");
  const [whatsapp, setWhatsapp] = React.useState(initial?.whatsapp ?? "");

  const [saving, setSaving] = React.useState(false);
  const [msg, setMsg] = React.useState<string | null>(null);

  async function save() {
    setSaving(true);
    setMsg(null);
    try {
      const supabase = createClient();
      const payload = {
        site_name: siteName,
        logo_url: logoUrl,
        meta_title: metaTitle,
        meta_desc: metaDesc,
        og_image: ogImage,
        ga_id: gaId || null,
        whatsapp,
      };

      if (initial?.id) {
        const { error } = await supabase.from("site_settings").update(payload).eq("id", initial.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("site_settings").insert(payload);
        if (error) throw error;
      }

      setMsg("Saved!");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>Site name</Label>
          <Input value={siteName} onChange={(e) => setSiteName(e.target.value)} />
        </div>

        <div className="space-y-2">
          <Label>WhatsApp (91XXXXXXXXXX)</Label>
          <Input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label>Meta title</Label>
          <Input value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} />
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label>Meta description</Label>
          <Input value={metaDesc} onChange={(e) => setMetaDesc(e.target.value)} />
        </div>

        <div className="space-y-2">
          <Label>GA ID (optional)</Label>
          <Input value={gaId} onChange={(e) => setGaId(e.target.value)} placeholder="G-XXXXXXX" />
        </div>
      </div>

      <StorageUploader label="Logo upload" folder="logos" value={logoUrl} onChange={setLogoUrl} />
      <StorageUploader label="OpenGraph image upload" folder="og" value={ogImage} onChange={setOgImage} />

      <div className="flex items-center gap-3">
        <Button type="button" onClick={save} disabled={saving}>
          {saving ? "Saving..." : "Save settings"}
        </Button>
        {msg && <div className="text-sm text-muted-foreground">{msg}</div>}
      </div>
    </div>
  );
}

SiteSettingsForm.displayName = "SiteSettingsForm";

