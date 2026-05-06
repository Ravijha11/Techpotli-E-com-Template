// ============================================
// FILE: app/category/[slug]/page.tsx
// PURPOSE: Category listing page (grid + stock filter)
// USED IN: Public storefront
// INTERN NOTE: Categories and products are managed in Supabase.
// ============================================

import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/store/Header";
import Footer from "@/components/store/Footer";
import CategoryProductsGrid from "@/components/store/CategoryProductsGrid";
import { getSiteMetadata } from "@/utils/store/seo";
import {
  getCategories,
  getProductsByCategoryAll,
  getProductsByCategorySubcategory,
  getSiteSettings,
  getSubcategories,
} from "@/utils/store/queries";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  const categories = await getCategories();
  const params = categories.map((c) => ({ slug: c.slug }));
  return params.length > 0 ? params : [{ slug: "sarees" }];
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { slug } = await params;
  const categories = await getCategories();
  const cat = categories.find((c) => c.slug === slug);
  if (!cat) return await getSiteMetadata();

  let title = `${cat.name} | Shop`;
  if (searchParams) {
    const sp = await searchParams;
    const subRaw = sp?.sub;
    const subSlug =
      (Array.isArray(subRaw) ? subRaw[0] : subRaw)?.trim().toLowerCase() ??
      "";
    if (subSlug.length > 0) {
      const subcategories = await getSubcategories();
      const activeSub = subcategories.find(
        (s) =>
          s.slug.toLowerCase() === subSlug &&
          s.category_id === cat.id &&
          s.is_active,
      );
      if (activeSub) title = `${activeSub.name} — ${cat.name} | Shop`;
    }
  }
  return await getSiteMetadata({ title });
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const subRaw = sp?.sub;
  const subSlug = (Array.isArray(subRaw) ? subRaw[0] : subRaw)?.trim().toLowerCase() ?? "";

  const [categories, subcategories, settings] = await Promise.all([
    getCategories(),
    getSubcategories(),
    getSiteSettings(),
  ]);
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const activeSub =
    subSlug.length > 0
      ? subcategories.find(
          (s) =>
            s.slug.toLowerCase() === subSlug &&
            s.category_id === category.id &&
            s.is_active,
        )
      : undefined;

  const products =
    activeSub !== undefined
      ? await getProductsByCategorySubcategory(category.id, activeSub.id)
      : await getProductsByCategoryAll(category.id);

  const safeSettings =
    settings ?? {
      id: "missing",
      site_name: "Techpotli Store",
      logo_url: null,
      meta_title: "Techpotli Store",
      meta_desc: "Shop online.",
      og_image: null,
      ga_id: null,
      whatsapp: "919999999999",
      created_at: null,
      updated_at: null,
    };

  return (
    <>
      <Header settings={safeSettings} categories={categories} subcategories={subcategories} />
      <main className="container-pad section-pad">
        <div className="mb-6 space-y-1">
          <h1 className="text-[var(--text-heading)] font-semibold">
            {category.name}
            {activeSub ? (
              <span className="font-normal text-muted-foreground">
                {" "}
                / {activeSub.name}
              </span>
            ) : null}
          </h1>
          <p className="text-sm text-muted-foreground">
            {activeSub
              ? `Showing products in ${activeSub.name}`
              : `Browse ${category.name} collection`}
          </p>
          {activeSub && (
            <div className="pt-2">
              <Link
                href={`/category/${category.slug}`}
                className="text-sm font-medium text-[var(--brand-primary)] underline-offset-4 hover:underline"
              >
                Show all {category.name}
              </Link>
            </div>
          )}
        </div>

        <CategoryProductsGrid
          products={products}
          subcategoryFilterName={activeSub?.name ?? null}
        />
      </main>
      <Footer settings={safeSettings} />
    </>
  );
}

