"use client";

import Link from "next/link";
import type { Category } from "@/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Props = { categories: Category[] };

export default function CategoriesMenu({ categories }: Props) {
  if (!categories || categories.length === 0) {
    return (
      <Link href="/" className="text-white/90 hover:text-white">
        Categories
      </Link>
    );
  }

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
        {categories.map((c) => (
          <DropdownMenuItem key={c.id} asChild>
            <Link href={`/category/${c.slug}`} className="flex items-center gap-2">
              <span className="text-base leading-none">{c.icon_emoji ?? "🛍️"}</span>
              <span>{c.name}</span>
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

CategoriesMenu.displayName = "CategoriesMenu";

