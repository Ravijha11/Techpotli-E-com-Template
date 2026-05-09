"use client";

import Link from "next/link";
import type { Category, Subcategory } from "@/types";

type Props = { categories: Category[]; subcategories?: Subcategory[] };

export default function CategoriesMenu({ categories, subcategories }: Props) {
  if (!categories || categories.length === 0) {
    return (
      <Link href="/" className="text-white/90 hover:text-white">
        Categories
      </Link>
    );
  }

  const byCategory = new Map<string, Subcategory[]>();
  (subcategories ?? []).forEach((s) => {
    const list = byCategory.get(s.category_id) ?? [];
    list.push(s);
    byCategory.set(s.category_id, list);
  });

  return (
    <div className="group relative">
      <button type="button" className="text-white/90 hover:text-white" aria-label="Open categories">
        Categories
      </button>
      <div className="invisible absolute left-0 top-full z-50 hidden w-[760px] translate-y-3 border bg-white text-slate-900 opacity-0 shadow-[0_24px_70px_rgba(15,23,42,0.18)] transition-all group-hover:visible group-hover:translate-y-2 group-hover:opacity-100 lg:block">
        <div className="grid min-h-[320px] grid-cols-[240px_minmax(0,1fr)]">
          <div className="border-r bg-slate-50 p-3">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/category/${category.slug}`}
                className="flex items-center gap-3 border-b border-slate-100 px-3 py-3 text-sm font-medium hover:bg-white hover:text-blue-700"
              >
                <span>{category.icon_emoji ?? "•"}</span>
                <span>{category.name}</span>
              </Link>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-5 p-5">
            {categories.map((category) => {
              const subs = byCategory.get(category.id) ?? [];
              return (
                <div key={category.id} className="space-y-2">
                  <Link href={`/category/${category.slug}`} className="text-sm font-semibold text-slate-950 hover:text-blue-700">
                    {category.name}
                  </Link>
                  <div className="grid gap-1">
                    {subs.slice(0, 8).map((sub) => (
                      <Link key={sub.id} href={`/category/${category.slug}?sub=${sub.slug}`} className="text-sm text-slate-500 hover:text-blue-700">
                        {sub.name}
                      </Link>
                    ))}
                    {subs.length === 0 && <span className="text-xs text-slate-400">All products</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div className="absolute left-0 top-full z-50 hidden w-72 translate-y-2 border bg-white p-3 text-slate-900 shadow-xl group-focus-within:block max-lg:block lg:hidden">
        <div className="grid gap-2">
          {categories.map((category) => (
            <Link key={category.id} href={`/category/${category.slug}`} className="rounded-sm border px-3 py-2 text-sm">
              {category.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

CategoriesMenu.displayName = "CategoriesMenu";

