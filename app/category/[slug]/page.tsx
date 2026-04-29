// ============================================
// FILE: app/category/[slug]/page.tsx
// PURPOSE: Category listing page (grid + stock filter)
// USED IN: Public storefront
// INTERN NOTE: Categories and products are managed in Supabase.
// ============================================

import { notFound } from "next/navigation";
import Header from "@/components/store/Header";
import Footer from "@/components/store/Footer";
import CategoryProductsGrid from "@/components/store/CategoryProductsGrid";
import { getSiteMetadata } from "@/utils/store/seo";
import { getCategories, getProductsByCategoryAll, getSiteSettings } from "@/utils/store/queries";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  const categories = await getCategories();
  const params = categories.map((c) => ({ slug: c.slug }));
  return params.length > 0 ? params : [{ slug: "sarees" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const categories = await getCategories();
  const cat = categories.find((c) => c.slug === slug);
  if (!cat) return await getSiteMetadata();
  return await getSiteMetadata({ title: `${cat.name} | Shop` });
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [categories, settings] = await Promise.all([getCategories(), getSiteSettings()]);
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const products = await getProductsByCategoryAll(category.id);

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
      <Header settings={safeSettings} categories={categories} />
      <main className="container-pad section-pad">
        <div className="mb-6 space-y-1">
          <h1 className="text-[var(--text-heading)] font-semibold">{category.name}</h1>
          <p className="text-sm text-muted-foreground">
            Browse {category.name} collection
          </p>
        </div>

        <CategoryProductsGrid products={products} />
      </main>
      <Footer settings={safeSettings} />
    </>
  );
}

