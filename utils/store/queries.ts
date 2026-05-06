// ============================================
// FILE: utils/store/queries.ts
// PURPOSE: Server-only Supabase queries for the store
// USED IN: app/page.tsx, app/products/[slug], app/category/[slug], sitemap
// INTERN NOTE: Add new query functions at the bottom of this file.
// ============================================

// 🔴 SERVER ONLY — All functions use server Supabase client
// ✅ INTERN: Add new query functions at the bottom of this file

import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type {
  Banner,
  BrandSettings,
  Category,
  Product,
  Subcategory,
  SiteSettings,
} from "@/types";

function safeArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function normalizeProductRow(row: unknown): Product {
  const base = row as unknown as Product & { image_gallery?: unknown; tags?: unknown };
  return {
    ...(base as Product),
    image_gallery: safeArray<string>(base.image_gallery),
    tags: safeArray<string>(base.tags),
  };
}

function getPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createSupabaseClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * getSiteSettings
 * Fetches the single site_settings row.
 * @returns SiteSettings or null if missing/error
 */
export async function getSiteSettings(): Promise<SiteSettings | null> {
  try {
    const supabase = getPublicClient();
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .single();
    if (error || !data) return null;
    return data as unknown as SiteSettings;
  } catch (error) {
    console.error("[getSiteSettings] error:", error);
    return null;
  }
}

/**
 * getBanners
 * Fetches active homepage banners ordered by sort_order.
 * @returns Banner[]
 */
export async function getBanners(): Promise<Banner[]> {
  try {
    const supabase = getPublicClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("banners")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (error || !data) return [];
    return data as unknown as Banner[];
  } catch (error) {
    console.error("[getBanners] error:", error);
    return [];
  }
}

/**
 * getCategories
 * Fetches active categories ordered by sort_order.
 * @returns Category[]
 */
export async function getCategories(): Promise<Category[]> {
  try {
    const supabase = getPublicClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (error || !data) return [];
    return data as unknown as Category[];
  } catch (error) {
    console.error("[getCategories] error:", error);
    return [];
  }
}

/**
 * getSubcategories
 * Fetches active subcategories ordered by sort_order.
 * @returns Subcategory[]
 */
export async function getSubcategories(): Promise<Subcategory[]> {
  try {
    const supabase = getPublicClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("subcategories")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (error || !data) {
      if (error) console.error("[getSubcategories] error:", error);
      return [];
    }
    return data as unknown as Subcategory[];
  } catch (error) {
    console.error("[getSubcategories] error:", error);
    return [];
  }
}

/**
 * getProducts
 * Fetches in-stock products ordered by sort_order.
 * @returns Product[]
 */
export async function getProducts(): Promise<Product[]> {
  try {
    const supabase = getPublicClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("in_stock", true)
      .order("sort_order", { ascending: true });
    if (error || !data) return [];
    return (data as unknown[]).map(normalizeProductRow);
  } catch (error) {
    console.error("[getProducts] error:", error);
    return [];
  }
}

/**
 * getProductBySlug
 * Fetches a product by slug with category join.
 * @returns Product or null
 */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    const supabase = getPublicClient();
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("slug", slug)
      .single();
    if (error || !data) return null;
    return normalizeProductRow(data);
  } catch (error) {
    console.error("[getProductBySlug] error:", error);
    return null;
  }
}

/**
 * getProductsByCategory
 * Fetches in-stock products by category_id.
 * @returns Product[]
 */
export async function getProductsByCategory(
  categoryId: string,
): Promise<Product[]> {
  try {
    const supabase = getPublicClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("category_id", categoryId)
      .eq("in_stock", true)
      .order("sort_order", { ascending: true });
    if (error || !data) return [];
    return (data as unknown[]).map(normalizeProductRow);
  } catch (error) {
    console.error("[getProductsByCategory] error:", error);
    return [];
  }
}

/**
 * getProductsByCategoryAll
 * Fetches all products by category_id (including out of stock).
 * @returns Product[]
 */
export async function getProductsByCategoryAll(
  categoryId: string,
): Promise<Product[]> {
  try {
    const supabase = getPublicClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("category_id", categoryId)
      .order("sort_order", { ascending: true });
    if (error || !data) return [];
    return (data as unknown[]).map(normalizeProductRow);
  } catch (error) {
    console.error("[getProductsByCategoryAll] error:", error);
    return [];
  }
}

/**
 * getProductsByCategorySubcategory
 * Fetches products in a category narrowed to one subcategory (by subcategory_id).
 */
export async function getProductsByCategorySubcategory(
  categoryId: string,
  subcategoryId: string,
): Promise<Product[]> {
  try {
    const supabase = getPublicClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("category_id", categoryId)
      .eq("subcategory_id", subcategoryId)
      .order("sort_order", { ascending: true });
    if (error || !data) {
      if (error) console.error("[getProductsByCategorySubcategory] error:", error);
      return [];
    }
    return (data as unknown[]).map(normalizeProductRow);
  } catch (error) {
    console.error("[getProductsByCategorySubcategory] error:", error);
    return [];
  }
}

/**
 * getFeaturedProducts
 * Fetches featured products.
 * @param limit - default 8
 * @returns Product[]
 */
export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  try {
    const supabase = getPublicClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("is_featured", true)
      .eq("in_stock", true)
      .order("sort_order", { ascending: true })
      .limit(limit);
    if (error || !data) return [];
    return (data as unknown[]).map(normalizeProductRow);
  } catch (error) {
    console.error("[getFeaturedProducts] error:", error);
    return [];
  }
}

/**
 * getAllProductSlugs
 * Fetches all product slugs for generateStaticParams/sitemap.
 * @returns Array of { slug }
 */
export async function getAllProductSlugs(): Promise<{ slug: string }[]> {
  try {
    const supabase = getPublicClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("products")
      .select("slug")
      .order("created_at", { ascending: false });
    if (error || !data) return [];
    return (data as unknown as { slug?: unknown }[]).flatMap((r) =>
      typeof r.slug === "string" ? [{ slug: r.slug }] : [],
    );
  } catch (error) {
    console.error("[getAllProductSlugs] error:", error);
    return [];
  }
}

/**
 * getRelatedProducts
 * Fetches related products from same category, excluding one id.
 * @param limit - default 4
 * @returns Product[]
 */
export async function getRelatedProducts(
  categoryId: string | null,
  excludeId: string,
  limit = 4,
): Promise<Product[]> {
  if (!categoryId) return [];
  try {
    const supabase = getPublicClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("category_id", categoryId)
      .neq("id", excludeId)
      .eq("in_stock", true)
      .order("sort_order", { ascending: true })
      .limit(limit);
    if (error || !data) return [];
    return (data as unknown[]).map(normalizeProductRow);
  } catch (error) {
    console.error("[getRelatedProducts] error:", error);
    return [];
  }
}

/**
 * getBrandSettings
 * Fetches brand_settings row (if present).
 * @returns BrandSettings or null
 */
export async function getBrandSettings(): Promise<BrandSettings | null> {
  try {
    const supabase = getPublicClient();
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("brand_settings")
      .select("*")
      .limit(1)
      .maybeSingle();
    if (error || !data) return null;
    return data as unknown as BrandSettings;
  } catch (error) {
    console.error("[getBrandSettings] error:", error);
    return null;
  }
}

