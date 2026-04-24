// ============================================
// FILE: utils/store/seo.ts
// PURPOSE: Site + product metadata helpers (server-only)
// USED IN: generateMetadata() in app routes
// INTERN NOTE: Edit default metadata by updating `site_settings`.
// ============================================

// 🔴 SERVER ONLY — Never import this in 'use client' components

import type { Metadata } from "next";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Product, SiteSettings } from "@/types";

function getPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createSupabaseClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function asStringTitle(title: Metadata["title"]): string | null {
  if (!title) return null;
  if (typeof title === "string") return title;
  // MetadataTitle can be { default, template, absolute }
  if ("absolute" in title && typeof title.absolute === "string") return title.absolute;
  if ("default" in title && typeof title.default === "string") return title.default;
  return null;
}

/**
 * getSiteMetadata
 * Fetches site_settings from Supabase and returns Next.js Metadata.
 * Call from generateMetadata() in any page.
 *
 * @param overrides - Page-specific values that override site defaults
 */
export async function getSiteMetadata(
  overrides?: Partial<Metadata>,
): Promise<Metadata> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const supabase = getPublicClient();
    if (!supabase) {
      return {
        metadataBase: new URL(baseUrl),
        title: asStringTitle(overrides?.title) ?? "Techpotli Store",
        description: overrides?.description ?? "Shop online.",
        robots: { index: true, follow: true },
        ...overrides,
      };
    }
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .single();

    if (error || !data) {
      return {
        title: asStringTitle(overrides?.title) ?? "Techpotli Store",
        description: overrides?.description ?? "Shop online.",
        robots: { index: true, follow: true },
        ...overrides,
      };
    }

    const title =
      asStringTitle(overrides?.title) ??
      (data.meta_title as string) ??
      (data.site_name as string) ??
      "Techpotli Store";
    const description = overrides?.description ?? (data.meta_desc as string) ?? "Shop online.";
    const ogImage = (data.og_image as string | null) ?? null;

    return {
      metadataBase: new URL(baseUrl),
      title,
      description,
      openGraph: {
        title,
        description,
        images: ogImage ? [ogImage] : [],
      },
      twitter: {
        card: "summary_large_image",
      },
      robots: { index: true, follow: true },
      ...overrides,
    };
  } catch (error) {
    console.error("[getSiteMetadata] error:", error);
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    return {
      metadataBase: new URL(baseUrl),
      title: asStringTitle(overrides?.title) ?? "Techpotli Store",
      description: overrides?.description ?? "Shop online.",
      robots: { index: true, follow: true },
      ...overrides,
    };
  }
}

function truncateTo160(text: string): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= 160) return normalized;
  return normalized.slice(0, 157).trimEnd() + "...";
}

/**
 * buildProductMetadata
 * Builds Metadata for a product detail page.
 * Fallback chain: product.meta_title → product.name
 */
export function buildProductMetadata(
  product: Product,
  siteSettings: SiteSettings,
): Metadata {
  const title =
    product.meta_title?.trim() ||
    product.name ||
    siteSettings.meta_title ||
    siteSettings.site_name;

  const descSource =
    product.meta_desc?.trim() ||
    product.description?.trim() ||
    siteSettings.meta_desc ||
    "";

  const description = truncateTo160(descSource);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: product.image_url ? [product.image_url] : [],
    },
    twitter: {
      card: "summary_large_image",
    },
    robots: { index: true, follow: true },
  };
}

