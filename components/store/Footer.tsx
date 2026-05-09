// ============================================
// FILE: components/store/Footer.tsx
// PURPOSE: Store footer with brand + contact
// USED IN: app/page.tsx, product/category pages
// INTERN NOTE: Edit social links in Supabase `brand_settings`.
// ============================================

import Link from "next/link";
import type { BrandSettings, SiteSettings } from "@/types";

type Props = { settings: SiteSettings; brand?: BrandSettings | null };

/**
 * Footer
 * Simple footer with site name and optional social links.
 */
export default function Footer({ settings, brand }: Props) {
  const copyright =
    settings.footer_copyright?.trim() ||
    `© ${settings.site_name}. All rights reserved.`;

  return (
    <footer className="mt-16 border-t">
      <div className="container-pad grid gap-10 py-12 md:grid-cols-3">
        <div className="space-y-2">
          <div className="text-sm font-semibold tracking-tight">{settings.site_name}</div>
          <div className="text-sm text-muted-foreground">
            {brand?.tagline ?? "Shop premium ethnic wear online."}
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-sm font-semibold">Quick links</div>
          <div className="flex flex-col gap-1 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
            <Link href="/checkout" className="hover:text-foreground">
              Checkout
            </Link>
            <Link href="/account" className="hover:text-foreground">
              Account
            </Link>
            <Link href="/admin" className="hover:text-foreground">
              Admin
            </Link>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-sm font-semibold">Contact</div>
          <div className="text-sm text-muted-foreground">
            WhatsApp: {settings.whatsapp}
          </div>
          <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
            {brand?.instagram && (
              <a className="hover:text-foreground" href={brand.instagram} target="_blank" rel="noreferrer">
                Instagram
              </a>
            )}
            {brand?.youtube && (
              <a className="hover:text-foreground" href={brand.youtube} target="_blank" rel="noreferrer">
                YouTube
              </a>
            )}
            {brand?.facebook && (
              <a className="hover:text-foreground" href={brand.facebook} target="_blank" rel="noreferrer">
                Facebook
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="border-t py-6">
        <div className="container-pad text-center text-xs text-muted-foreground">
          {copyright}
        </div>
      </div>
    </footer>
  );
}

Footer.displayName = "Footer";

