// ============================================
// FILE: components/store/Header.tsx
// PURPOSE: Sticky store header with logo, nav, and cart
// USED IN: app/page.tsx, product/category pages
// INTERN NOTE: You can edit navigation labels/links here.
// ============================================

import Image from "next/image";
import Link from "next/link";
import type { Category, SiteSettings, Subcategory } from "@/types";
import CartButton from "./CartButton";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import HeaderAuth from "@/components/store/HeaderAuth";
import CategoriesMenu from "@/components/store/CategoriesMenu";

type Props = {
  settings: SiteSettings;
  categories: Category[];
  subcategories?: Subcategory[];
  query?: string;
};

/**
 * Header
 * Server component header (client cart button is a small island).
 */
export default function Header({ settings, categories, subcategories, query }: Props) {
  const logo = settings.logo_url ? (
    <span className="relative block h-11 w-[138px] sm:h-12 sm:w-[172px]">
      <Image
        src={settings.logo_url}
        alt={settings.site_name}
        fill
        sizes="(max-width: 640px) 138px, 172px"
        className="object-contain object-left"
        priority
      />
    </span>
  ) : (
    <span className="block max-w-[180px] truncate text-base font-extrabold tracking-tight text-slate-950 sm:text-lg">
      {settings.site_name}
    </span>
  );

  const searchForm = (
    <form action="/" method="GET" role="search" className="w-full">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          name="q"
          defaultValue={query}
          placeholder="Search products, brands and categories"
          className="h-10 w-full rounded-sm border-blue-100 bg-white/90 pl-10 text-sm text-slate-950 shadow-sm placeholder:text-slate-400 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-blue-100 sm:h-11"
        />
      </div>
    </form>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-blue-100 bg-gradient-to-r from-blue-50 via-white to-cyan-50 text-slate-950 shadow-sm backdrop-blur">
      <div className="container-pad">
        <div className="flex min-h-16 items-center gap-3 py-2 lg:min-h-[76px] lg:gap-5">
          <Link
            href="/"
            className="flex min-w-0 flex-shrink-0 items-center rounded-sm px-1 py-1"
            aria-label={`${settings.site_name} home`}
          >
            {logo}
          </Link>

          <div className="hidden min-w-0 flex-1 lg:block">
            {searchForm}
          </div>

          <nav className="hidden items-center gap-1 text-sm font-medium lg:flex lg:flex-shrink-0">
            <Link
              href="/"
              className="rounded-sm px-3 py-2 text-slate-700 hover:bg-white/80 hover:text-blue-700"
            >
              Home
            </Link>
            <CategoriesMenu categories={categories} subcategories={subcategories} />
          </nav>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <div className="hidden items-center md:flex">
              <HeaderAuth />
            </div>
            <CartButton phone={settings.whatsapp} />
            <div className="lg:hidden">
              <CategoriesMenu categories={categories} subcategories={subcategories} mobileOnly />
            </div>
          </div>
        </div>

        <div className="border-t border-blue-100/70 pb-3 pt-2 lg:hidden">
          {searchForm}
        </div>
      </div>
    </header>
  );
}

Header.displayName = "Header";

