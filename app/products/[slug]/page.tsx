// ============================================
// FILE: app/products/[slug]/page.tsx
// PURPOSE: Product detail page (gallery, pricing, cart, WhatsApp)
// USED IN: Public storefront
// INTERN NOTE: Product content comes from Supabase `products`.
// ============================================

import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/store/Header";
import Footer from "@/components/store/Footer";
import ImageGallery from "@/components/store/ImageGallery";
import PriceBadge from "@/components/store/PriceBadge";
import AddToCartButton from "@/components/store/AddToCartButton";
import WhatsAppButton from "@/components/store/WhatsAppButton";
import { getSiteMetadata, buildProductMetadata } from "@/utils/store/seo";
import {
  getAllProductSlugs,
  getCategories,
  getProductBySlug,
  getRelatedProducts,
  getSiteSettings,
  getSubcategories,
} from "@/utils/store/queries";
import ProductCard from "@/components/store/ProductCard";
import { getDiscountPercent, getSavingsAmount, hasDiscount } from "@/utils/store/formatPrice";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  const slugs = await getAllProductSlugs();
  const params = slugs.map((s) => ({ slug: s.slug }));
  return params.length > 0 ? params : [{ slug: "sample-product" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  const settings = await getSiteSettings();
  if (!product || !settings) return await getSiteMetadata();
  return buildProductMetadata(product, settings);
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, categories, subcategories, settings] = await Promise.all([
    getProductBySlug(slug),
    getCategories(),
    getSubcategories(),
    getSiteSettings(),
  ]);

  if (!product) notFound();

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

  const related = await getRelatedProducts(product.category_id, product.id);

  const images = [
    { url: product.image_url, alt: product.name },
    ...(product.image_gallery ?? []).map((url, i) => ({
      url,
      alt: `${product.name} ${i + 2}`,
    })),
  ];

  const discounted = hasDiscount(product.mrp_price, product.sell_price);
  const percent = discounted ? getDiscountPercent(product.mrp_price, product.sell_price) : 0;
  const savings = discounted ? getSavingsAmount(product.mrp_price, product.sell_price) : null;

  const category = product.category ?? categories.find((c) => c.id === product.category_id) ?? null;

  return (
    <>
      <Header settings={safeSettings} categories={categories} subcategories={subcategories} />

      <main className="container-pad section-pad">
        <div className="mb-4 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>{" "}
          /{" "}
          {category ? (
            <Link href={`/category/${category.slug}`} className="hover:text-foreground">
              {category.name}
            </Link>
          ) : (
            <span>Products</span>
          )}{" "}
          / <span className="text-foreground">{product.name}</span>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12">
          <div className="lg:sticky lg:top-24">
            <ImageGallery images={images} priority />
          </div>

          <div className="space-y-5">
            {category && (
              <Link
                href={`/category/${category.slug}`}
                className="inline-flex rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                {category.name}
              </Link>
            )}

            {(product.brand?.name || product.brand_name) && (
              <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {product.brand?.name ?? product.brand_name}
              </div>
            )}
            <h1 className="text-[var(--text-heading)] font-semibold leading-tight">
              {product.name}
            </h1>

            <PriceBadge mrp={product.mrp_price} sell={product.sell_price} size="lg" />
            {discounted && savings && (
              <div className="text-sm text-muted-foreground">
                You save <span className="font-semibold text-foreground">{savings}</span>{" "}
                ({percent}%)
              </div>
            )}

            <div className="max-w-sm">
              <AddToCartButton product={product} />
            </div>

            <div className="rounded-2xl border bg-card p-4 shadow-soft">
              <div className="text-sm font-semibold">Need help?</div>
              <div className="mt-1 text-sm text-muted-foreground">
                Chat on WhatsApp for size, delivery, or availability.
              </div>
              <div className="mt-3">
                <WhatsAppButton
                  phone={safeSettings.whatsapp}
                  productName={product.name}
                  sellPrice={product.sell_price}
                  productUrl={`${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/products/${product.slug}`}
                />
              </div>
            </div>

            {product.description && (
              <div className="prose prose-sm max-w-none whitespace-pre-line text-foreground">
                {product.description}
              </div>
            )}
          </div>
        </div>

        {related.length > 0 && category && (
          <section className="mt-12 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[var(--text-subheading)] font-semibold tracking-tight">
                More from {category.name}
              </h2>
              <Link
                href={`/category/${category.slug}`}
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                See all →
              </Link>
            </div>
            <div className="scroll-container pr-10">
              {related.map((p, i) => (
                <div key={p.id} className="scroll-item min-w-[200px] sm:min-w-[220px]">
                  <ProductCard product={p} priority={i < 4} />
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer settings={safeSettings} />
    </>
  );
}

