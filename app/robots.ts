// ============================================
// FILE: app/robots.ts
// PURPOSE: Generate robots.txt
// USED IN: Next.js metadata routes
// INTERN NOTE: This allows all crawlers and points to sitemap.
// ============================================

import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

