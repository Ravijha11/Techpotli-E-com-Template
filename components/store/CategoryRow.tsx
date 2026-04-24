// ============================================
// FILE: components/store/CategoryRow.tsx
// PURPOSE: Category heading + horizontal product row
// USED IN: Homepage
// INTERN NOTE: Adjust card widths for your design here.
// ============================================

import Link from "next/link";
import type { Category, Product } from "@/types";
import ProductCard from "./ProductCard";

type Props = { category: Category; products: Product[] };

/**
 * CategoryRow
 * Displays a category section and a horizontally scrollable list of ProductCards.
 */
export default function CategoryRow({ category, products }: Props) {
  if (!products || products.length === 0) return null;

  const mobileItems = products.slice(0, 6);

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-[var(--text-subheading)] font-semibold tracking-tight">
          {category.icon_emoji ? `${category.icon_emoji} ` : ""}
          {category.name}
          </h2>
          <div className="mt-1 text-sm text-muted-foreground">
            Handpicked styles in {category.name.toLowerCase()}
          </div>
        </div>
        <Link
          href={`/category/${category.slug}`}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          See All →
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:hidden">
        {mobileItems.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>

      <div className="scroll-container pr-10 max-sm:hidden">
        {products.map((p) => (
          <div key={p.id} className="scroll-item min-w-[200px] sm:min-w-[220px]">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </section>
  );
}

CategoryRow.displayName = "CategoryRow";

