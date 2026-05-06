"use client";

import Link from "next/link";
import type { Category, Subcategory } from "@/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="text-white/90 hover:text-white"
          aria-label="Open categories"
        >
          Categories
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" sideOffset={10} className="min-w-56">
        {categories.map((c) => {
          const subs = byCategory.get(c.id) ?? [];
          const hasSubs = subs.length > 0;

          if (hasSubs) {
            return (
              <DropdownMenuSub key={c.id}>
                <DropdownMenuSubTrigger className="cursor-pointer">
                  <span className="text-base leading-none">{c.icon_emoji ?? "🛍️"}</span>
                  <span>{c.name}</span>
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="min-w-56">
                  <DropdownMenuItem asChild>
                    <Link href={`/category/${c.slug}`} className="flex items-center gap-2">
                      <span className="text-base leading-none">{c.icon_emoji ?? "🛍️"}</span>
                      <span>All {c.name}</span>
                    </Link>
                  </DropdownMenuItem>
                  {subs.map((s) => (
                    <DropdownMenuItem key={s.id} asChild>
                      <Link
                        href={`/category/${c.slug}?sub=${s.slug}`}
                        className="flex items-center gap-2"
                      >
                        <span>{s.name}</span>
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            );
          }

          return (
            <DropdownMenuItem key={c.id} asChild>
              <Link href={`/category/${c.slug}`} className="flex items-center gap-2">
                <span className="text-base leading-none">{c.icon_emoji ?? "🛍️"}</span>
                <span>{c.name}</span>
              </Link>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

CategoriesMenu.displayName = "CategoriesMenu";

