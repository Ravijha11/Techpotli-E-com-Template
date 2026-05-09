import { LoginForm } from "@/components/login-form";
import { getSiteSettings } from "@/utils/store/queries";
import Image from "next/image";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const settings = await getSiteSettings();
  const companyName = settings?.site_name?.trim() || "your store";
  const companyLabel =
    companyName.length > 28 ? `${companyName.slice(0, 28).trim()}...` : companyName;

  return (
    <div className="admin-bg flex min-h-svh w-full items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-sm border border-blue-100 bg-white shadow-[0_28px_80px_rgba(15,23,42,0.16)] lg:grid-cols-[0.88fr_1.12fr]">
        <div className="order-2 flex items-center justify-center p-5 sm:p-8 lg:order-1 lg:p-12">
          <div className="w-full max-w-md">
            <div className="mb-6 border-l-2 border-blue-500 bg-blue-50/50 px-4 py-4 sm:mb-8 sm:px-5 sm:py-5">
              <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-700 sm:text-xs">
                {companyLabel} Admin Access
              </div>
              <h1 className="mt-3 text-2xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl lg:text-3xl">
                Welcome back to your control center.
              </h1>
              <p className="mt-3 text-sm leading-6 text-slate-500">
                Manage {companyName} catalog, banners, orders, coupons, and brand settings.
              </p>
            </div>
            <LoginForm defaultRedirectTo="/admin" mode="admin" showSignUp={false} />
          </div>
        </div>

        <div className="order-1 border-b border-blue-100 bg-slate-950 p-3 sm:p-4 lg:order-2 lg:border-b-0 lg:border-l lg:p-5">
          <div className="relative overflow-hidden border border-white/15 bg-white">
            <Image
              src="/Ecom template Admin login cover photo.png"
              alt="E-commerce admin panel cover"
              width={1024}
              height={683}
              priority
              className="h-auto w-full object-contain"
            />
          </div>
          <div className="mt-3 border border-white/15 bg-white/10 p-4 text-white shadow-2xl backdrop-blur-md sm:mt-4 sm:p-5">
            <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-100 sm:text-xs">
              Premium Admin Console
            </div>
            <div className="mt-2 text-lg font-semibold tracking-tight sm:mt-3 sm:text-2xl">
              Sharp, fast, client-ready ecommerce management.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

