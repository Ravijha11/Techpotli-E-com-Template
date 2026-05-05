"use client";

// ============================================
// FILE: app/checkout/page.tsx
// PURPOSE: Checkout page (collect details + pay with Razorpay)
// USED IN: Cart → checkout
// INTERN NOTE: Payment uses Razorpay test/live keys from env.
// ============================================

import * as React from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/utils/store/formatPrice";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { buildCartOrderMessage, buildWhatsAppUrl } from "@/utils/store/whatsapp";

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

type RazorpayHandlerResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description?: string;
  order_id: string;
  prefill?: { name?: string; email?: string; contact?: string };
  handler: (response: RazorpayHandlerResponse) => void | Promise<void>;
  modal?: { ondismiss?: () => void };
  theme?: { color?: string };
};

type CreateOrderResponse = {
  keyId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
  orderId: string;
  error?: string;
  code?: string;
};

export default function CheckoutPage() {
  const cart = useCart();
  const router = useRouter();
  const [hasSession, setHasSession] = React.useState(false);
  const [storePhone, setStorePhone] = React.useState<string | null>(null);
  const [razorpayAvailable, setRazorpayAvailable] = React.useState(true);

  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [address, setAddress] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);

  const total = formatINR(cart.totalPrice);

  React.useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => setHasSession(!!data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setHasSession(!!session);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  React.useEffect(() => {
    // Needed for WhatsApp fallback when Razorpay isn't configured.
    let cancelled = false;
    (async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from("site_settings")
          .select("whatsapp")
          .limit(1)
          .maybeSingle();
        const w = typeof data?.whatsapp === "string" ? data.whatsapp : null;
        if (!cancelled) setStorePhone(w);
      } catch {
        if (!cancelled) setStorePhone(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function startPayment() {
    setMessage(null);
    setLoading(true);
    try {
      const res = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          customer: { name, phone, email, address },
          items: cart.items,
        }),
      });
      const data = (await res.json()) as CreateOrderResponse;
      if (!res.ok || !data.razorpayOrderId) {
        if (data?.code === "RAZORPAY_NOT_CONFIGURED") {
          setRazorpayAvailable(false);
        }
        throw new Error(data.error || "Failed to create order");
      }

      if (!window.Razorpay) {
        throw new Error("Razorpay SDK not loaded yet");
      }

      const options: RazorpayOptions = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: "Techpotli Store",
        description: "Order Payment",
        order_id: data.razorpayOrderId,
        prefill: {
          name,
          email,
          contact: phone,
        },
        handler: async (response) => {
          try {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                orderId: data.orderId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verify = (await verifyRes.json()) as { ok: boolean; error?: string };
            if (!verify.ok) {
              throw new Error(verify.error || "Payment verified failed");
            }
            cart.clearCart();
            setMessage("Payment successful. Your order is confirmed!");
          } catch (e) {
            setMessage(e instanceof Error ? e.message : "Payment verification failed");
          }
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
        theme: { color: "#111827" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const isCartEmpty = cart.items.length === 0;
  const waMessage = buildCartOrderMessage(cart.items, total);
  const waHref = storePhone ? buildWhatsAppUrl(storePhone, waMessage) : null;

  return (
    <main className="container-pad section-pad max-w-xl">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />

      <h1 className="text-[var(--text-heading)] font-semibold tracking-tight">Checkout</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {razorpayAvailable
          ? "Pay securely with Razorpay."
          : "Razorpay is not configured yet. You can still place an order on WhatsApp."}{" "}
        Your cart total is <span className="font-semibold text-foreground">{total}</span>.
      </p>

      {isCartEmpty && (
        <div className="mt-4 rounded-xl border bg-card p-4 text-sm">
          <div className="font-semibold">Your cart is empty</div>
          <div className="mt-1 text-muted-foreground">
            Add at least one product to continue to payment.
          </div>
          <div className="mt-3">
            <Button asChild>
              <Link href="/">Continue shopping</Link>
            </Button>
          </div>
        </div>
      )}

      {!hasSession && (
        <div className="mt-4 rounded-xl border bg-card p-4 text-sm">
          <div className="font-semibold">Want to track your orders?</div>
          <div className="mt-1 text-muted-foreground">
            Create an account (or login) using the same email you enter here, so you can view orders in{" "}
            <Link href="/account" className="font-medium text-foreground underline underline-offset-4">
              My Account
            </Link>
            .
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button asChild variant="fk">
              <Link href="/auth/login">Login</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/auth/sign-up">Sign up</Link>
            </Button>
          </div>
        </div>
      )}

      <Separator className="my-6" />

      <div className="space-y-5">
        <div className="rounded-2xl border bg-card p-4 shadow-soft">
          <div className="text-sm font-semibold">Delivery details</div>
          <div className="mt-4 grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="91XXXXXXXXXX" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email (optional)</Label>
                <Input id="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Shipping address</Label>
              <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House, street, city, pincode" />
            </div>
          </div>
        </div>

        {message && (
          <div className="rounded-xl border bg-card p-3 text-sm">
            {message}
          </div>
        )}

        <Button
          type="button"
          className="w-full"
          disabled={loading || isCartEmpty || !razorpayAvailable}
          onClick={startPayment}
        >
          {loading ? "Starting payment..." : razorpayAvailable ? `Pay ${total}` : "Razorpay not configured"}
        </Button>

        <Button
          type="button"
          variant="outline"
          className="w-full"
          disabled={isCartEmpty || !waHref}
          onClick={() => {
            if (!waHref) return;
            window.open(waHref, "_blank", "noreferrer");
          }}
        >
          Order on WhatsApp
        </Button>
      </div>
    </main>
  );
}

