# Techpotli E‑com Template (Agency Starter)

This repository is our **reusable agency template** for quickly delivering:
- **E‑commerce** sites (catalog + cart + checkout + orders + admin panel)
- **Information websites** (same base UI + CMS-like tables in Supabase)

It’s built with **Next.js (App Router) + Tailwind + shadcn/ui + Supabase + Razorpay**.

## Quick start (local)

```bash
npm install
cp .env.example .env.local
npm run dev
```

Then open `http://localhost:3000`.

## Supabase setup (required)

1. Create a Supabase project.
2. In Supabase SQL Editor, run (in order):
   - `supabase/setup.sql`
   - `supabase/admin_policies.sql`
   - `supabase/customer_order_policies.sql`
3. Configure Auth redirect URLs (see `docs/SUPABASE_HANDOVER.md`).

## Deploy (recommended: Vercel)
- Import the repo into Vercel.
- Add the same environment variables from `.env.local` in Vercel Project Settings.
- Deploy.

## Intern / delivery guide
Start here:
- `docs/INTERN_DELIVERY_GUIDE.md`
- `docs/SUPABASE_HANDOVER.md`

## Agency rules (important)
- Never commit `.env.local` or any keys.
- All client branding should be done via:
  - `app/globals.css` brand tokens (`--brand-primary`, `--brand-accent`, etc.)
  - Supabase tables: `site_settings`, `brand_settings`, `banners`, `categories`, `products`

# Ecom-template
# Ecom-template
