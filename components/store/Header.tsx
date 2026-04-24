// ============================================
// FILE: components/store/Header.tsx
// PURPOSE: Sticky store header with logo, nav, and cart
// USED IN: app/page.tsx, product/category pages
// INTERN NOTE: You can edit navigation labels/links here.
// ============================================

import Image from "next/image";
import Link from "next/link";
import type { Category, SiteSettings } from "@/types";
import CartButton from "./CartButton";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import HeaderAuth from "@/components/store/HeaderAuth";

type Props = { settings: SiteSettings; categories: Category[]; query?: string };

/**
 * Header
 * Server component header (client cart button is a small island).
 */
export default function Header({ settings, categories, query }: Props) {
  const firstCategory = categories[0];
  return (
    <header className="sticky top-0 z-40 border-b bg-[var(--brand-primary)] text-white">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-2 sm:px-6 lg:px-8">
        <Link href="/" className="flex flex-shrink-0 items-center gap-3">
          {settings.logo_url ? (
            <div className="relative h-10 w-36">
              <Image
                src={settings.logo_url}
                alt={settings.site_name}
                fill
                sizes="144px"
                className="object-contain"
                priority
              />
            </div>
          ) : (
            <div className="text-sm font-semibold tracking-tight">
              {settings.site_name}
            </div>
          )}
        </Link>

        <form
          action="/"
          method="GET"
          role="search"
          className="hidden flex-1 items-center md:flex"
        >
          <div className="relative w-full max-w-2xl">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              name="q"
              defaultValue={query}
              placeholder="Search for products, brands and more"
              className="h-10 w-full rounded-sm border-0 bg-white pl-10 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-white/70"
            />
          </div>
        </form>

        <nav className="hidden items-center gap-8 text-sm md:flex md:flex-shrink-0">
          <Link href="/" className="text-white/90 hover:text-white">
            Home
          </Link>
          <Link
            href={firstCategory ? `/category/${firstCategory.slug}` : "/"}
            className="text-white/90 hover:text-white"
          >
            Categories
          </Link>
          <Link href="/account" className="text-white/90 hover:text-white">
            Account
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden items-center md:flex">
            <HeaderAuth />
          </div>
          <CartButton phone={settings.whatsapp} />
        </div>
      </div>
    </header>
  );
}

Header.displayName = "Header";

