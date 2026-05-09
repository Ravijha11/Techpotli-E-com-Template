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
    <section className="space-y-4 rounded-sm border border-blue-100/70 bg-white/75 p-3 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur sm:p-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-[var(--text-subheading)] font-semibold tracking-tight text-slate-950">
          {category.icon_emoji ? `${category.icon_emoji} ` : ""}
          {category.name}
          </h2>
          <div className="mt-1 text-sm text-slate-500">
            Handpicked styles in {category.name.toLowerCase()}
          </div>
        </div>
        <Link
          href={`/category/${category.slug}`}
          className="flex-shrink-0 text-sm font-medium text-[var(--brand-primary)] hover:text-[var(--brand-primary-hover)]"
        >
          See All
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:hidden">
        {mobileItems.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>

      <div className="scroll-container pr-10 max-sm:hidden">
        {products.map((p) => (
          <div key={p.id} className="scroll-item min-w-[190px] sm:min-w-[220px]">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </section>
  );
}

CategoryRow.displayName = "CategoryRow";

