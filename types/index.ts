// ============================================
// FILE: types/index.ts
// PURPOSE: Central TypeScript types for DB + UI
// USED IN: utils/store/*, context/CartContext, components/store/*
// INTERN NOTE: You can add new types here as the app grows.
// ============================================

// =========================
// SECTION 1: DATABASE TYPES
// =========================

/**
 * SiteSettings
 * Purpose: Maps to `site_settings` (global brand/SEO/contact settings).
 * INTERN NOTE: Edit values in Supabase Table Editor (1 row only).
 */
export type SiteSettings = {
  id: string;
  site_name: string;
  logo_url: string | null;
  footer_copyright?: string | null;
  meta_title: string;
  meta_desc: string;
  og_image: string | null;
  ga_id: string | null;
  whatsapp: string;
  created_at: Date | null;
  updated_at: Date | null;
};

/**
 * Banner
 * Purpose: Maps to `banners` (homepage hero carousel).
 * INTERN NOTE: Add rows in Supabase to update the homepage banners.
 */
export type Banner = {
  id: string;
  image_url: string;
  title: string | null;
  subtitle: string | null;
  cta_text: string | null;
  click_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: Date | null;
};

/**
 * Category
 * Purpose: Maps to `categories` (product groupings).
 * INTERN NOTE: Keep slugs lowercase with dashes (e.g. "womens-kurtis").
 */
export type Category = {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
  icon_emoji: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: Date | null;
};

/**
 * Subcategory
 * Purpose: Maps to `subcategories` (nested product groupings under a category).
 */
export type Subcategory = {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: Date | null;
};

/**
 * Product
 * Purpose: Maps to `products` (catalog + pricing + SEO).
 * INTERN NOTE: `slug` must be lowercase letters/numbers/dashes only.
 */
export type Product = {
  id: string;
  name: string;
  brand_name?: string | null;
  slug: string;
  category_id: string | null;
  subcategory_id?: string | null;
  description: string | null;
  image_url: string;
  image_gallery: string[];
  mrp_price: number;
  sell_price: number;
  in_stock: boolean;
  is_featured: boolean;
  tags: string[];
  meta_title: string | null;
  meta_desc: string | null;
  sort_order: number;
  created_at: Date | null;
  updated_at: Date | null;
  // Joined field (when fetched with category):
  category?: Category;
};

/**
 * BrandSettings
 * Purpose: Maps to `brand_settings` (influencer/personal brand info).
 * INTERN NOTE: Use this for About page content and footer social links.
 */
export type BrandSettings = {
  id: string;
  owner_name: string | null;
  tagline: string | null;
  bio: string | null;
  photo_url: string | null;
  instagram: string | null;
  youtube: string | null;
  facebook: string | null;
  created_at: Date | null;
};

/**
 * OrderStatus
 * Purpose: Maps to `order_status` enum in Postgres.
 * INTERN NOTE: Keep this in sync with the DB enum values.
 */
export type OrderStatus =
  | "created"
  | "paid"
  | "failed"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled";

/**
 * Order
 * Purpose: Maps to `orders` (checkout + payment tracking).
 * INTERN NOTE: View/update in Supabase Table Editor (admin ops).
 */
export type Order = {
  id: string;
  created_at: Date | null;
  customer_name: string | null;
  customer_phone: string | null;
  customer_email: string | null;
  shipping_address: string | null;
  currency: string;
  total_amount: number;
  status: OrderStatus;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  razorpay_signature: string | null;
  whatsapp_phone: string | null;
};

/**
 * OrderItem
 * Purpose: Maps to `order_items` (line items for an order).
 * INTERN NOTE: This is written automatically by checkout code.
 */
export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  product_slug: string | null;
  image_url: string | null;
  mrp_price: number;
  sell_price: number;
  qty: number;
  line_total: number;
};

// =====================
// SECTION 2: CART TYPES
// =====================

/**
 * CartItem
 * Purpose: Minimal data needed to render and checkout from the cart.
 * INTERN NOTE: If you add variants (size/color), add fields here.
 */
export type CartItem = {
  id: string;
  name: string;
  image_url: string;
  sell_price: number;
  mrp_price: number;
  qty: number;
  slug: string;
};

/**
 * CartState
 * Purpose: Cart reducer state shape (stored in localStorage).
 * INTERN NOTE: Keep it small; cart is client-side only.
 */
export type CartState = {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
};

/**
 * CartAction
 * Purpose: All reducer actions for cart state updates.
 * INTERN NOTE: Add new actions only if needed.
 */
export type CartAction =
  | { type: "ADD_ITEM"; payload: CartItem }
  | { type: "REMOVE_ITEM"; payload: { id: string } }
  | { type: "INCREMENT"; payload: { id: string } }
  | { type: "DECREMENT"; payload: { id: string } }
  | { type: "CLEAR_CART" }
  | { type: "HYDRATE"; payload: CartItem[] };

// =========================
// SECTION 3: CONTEXT TYPE
// =========================

/**
 * CartContextType
 * Purpose: Public API exposed by `useCart()` to components.
 * INTERN NOTE: Use these methods in UI; do not mutate state directly.
 */
export type CartContextType = CartState & {
  addItem: (product: Product) => void;
  removeItem: (id: string) => void;
  incrementItem: (id: string) => void;
  decrementItem: (id: string) => void;
  clearCart: () => void;
  isInCart: (id: string) => boolean;
  getItemQty: (id: string) => number;
};

// =========================
// SECTION 4: PAGE PROP TYPES
// =========================

/**
 * PageProps
 * Purpose: Standard Next.js App Router page props.
 * INTERN NOTE: Useful for typing `params` and `searchParams`.
 */
export type PageProps = {
  params: { [key: string]: string };
  searchParams: { [key: string]: string | string[] | undefined };
};

/**
 * WithClassName
 * Purpose: Common React pattern for optional Tailwind className props.
 * INTERN NOTE: Use this on small presentational components.
 */
export type WithClassName = { className?: string };

