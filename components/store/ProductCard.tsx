// ============================================
// FILE: components/store/ProductCard.tsx
// PURPOSE: Product listing card (image, name, price, CTA)
// USED IN: Homepage, category page, related products
// INTERN NOTE: Safe to adjust spacing/labels here.
// ============================================

import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types";
import { hasDiscount, getDiscountPercent } from "@/utils/store/formatPrice";
import PriceBadge from "./PriceBadge";
import AddToCartButton from "./AddToCartButton";

type Props = {
  product: Product;
  showCategory?: boolean;
  priority?: boolean;
};

/**
 * ProductCard
 * Server component card that links to product detail page.
 */
export default function ProductCard({
  product,
  showCategory = false,
  priority = false,
}: Props) {
  const discounted = hasDiscount(product.mrp_price, product.sell_price);
  const percent = discounted
    ? getDiscountPercent(product.mrp_price, product.sell_price)
    : 0;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group relative block overflow-hidden rounded-sm border bg-card transition-shadow duration-200 hover:shadow-sm"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-muted">
        {discounted && (
          <div className="pointer-events-none absolute left-2 top-2 z-10 rounded-sm bg-emerald-600 px-2 py-0.5 text-xs font-semibold text-white">
            {percent}% OFF
          </div>
        )}

        <Image
          src={product.image_url}
          alt={product.name}
          fill
          priority={priority}
          sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 260px"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
        />

        {!product.in_stock && (
          <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center bg-background/80 text-sm font-semibold text-muted-foreground">
            OUT OF STOCK
          </div>
        )}
      </div>

      <div className="space-y-2 p-3">
        {(product.brand?.name || product.brand_name) && (
          <div className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            {product.brand?.name ?? product.brand_name}
          </div>
        )}
        <div className="line-clamp-2 text-sm font-normal leading-snug text-foreground/90">
          {product.name}
        </div>

        {showCategory && product.category?.name && (
          <div className="inline-flex rounded-sm bg-muted px-2 py-0.5 text-xs text-muted-foreground">
            {product.category.name}
          </div>
        )}

        <PriceBadge
          mrp={product.mrp_price}
          sell={product.sell_price}
          size="sm"
          showDiscountBadge={false}
        />
        <AddToCartButton product={product} />
      </div>
    </Link>
  );
}

ProductCard.displayName = "ProductCard";

