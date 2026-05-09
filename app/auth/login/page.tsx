import { getSiteSettings } from "@/utils/store/queries";
import { LoginForm } from "@/components/login-form";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function Page() {
  const settings = await getSiteSettings();
  const companyName = settings?.site_name?.trim() || "your store";

  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-gradient-to-br from-blue-50 via-white to-slate-100 p-4 sm:p-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-sm border bg-white shadow-[0_24px_70px_rgba(15,23,42,0.12)] lg:grid-cols-[0.9fr_1.1fr]">
        <div className="flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-md space-y-7">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
                {companyName} Account
              </div>
              <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-slate-950">
                Login to track orders and checkout faster.
              </h1>
              <p className="mt-3 text-sm leading-6 text-slate-500">
                View your purchases, save profile details, and continue shopping with a personal account.
              </p>
            </div>
            <LoginForm defaultRedirectTo="/account" mode="customer" />
            <div className="text-center text-sm text-slate-500">
              Staff login?{" "}
              <Link href="/admin/login" className="font-medium text-slate-950 underline underline-offset-4">
                Open admin login
              </Link>
            </div>
          </div>
        </div>

        <div className="hidden border-l bg-slate-950 p-8 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-200">
              Customer Benefits
            </div>
            <div className="mt-4 text-3xl font-semibold leading-tight">
              Orders, delivery updates, and faster checkout in one place.
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 text-xs uppercase tracking-[0.14em] text-blue-100">
            <span className="border border-white/15 bg-white/10 px-3 py-3">Orders</span>
            <span className="border border-white/15 bg-white/10 px-3 py-3">Coupons</span>
            <span className="border border-white/15 bg-white/10 px-3 py-3">Profile</span>
          </div>
        </div>
      </div>
    </div>
  );
}
