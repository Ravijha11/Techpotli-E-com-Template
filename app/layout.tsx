import { Geist } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import Analytics from "@/components/store/Analytics";
import MobileBottomNav from "@/components/store/MobileBottomNav";
import { getSiteMetadata } from "@/utils/store/seo";
import { getSiteSettings } from "@/utils/store/queries";

export async function generateMetadata() {
  return await getSiteMetadata();
}

const geistSans = Geist({
  variable: "--font-geist-sans",
  display: "swap",
  subsets: ["latin"],
});

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();
  const supabaseOrigin = (() => {
    const raw = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!raw) return null;
    try {
      return new URL(raw).origin;
    } catch {
      return null;
    }
  })();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {supabaseOrigin && (
          <>
            <link rel="preconnect" href={supabaseOrigin} crossOrigin="" />
            <link rel="dns-prefetch" href={supabaseOrigin} />
          </>
        )}
      </head>
      <body className={`${geistSans.className} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <CartProvider>
            <Analytics gaId={settings?.ga_id ?? null} />
            {children}
            <MobileBottomNav />
          </CartProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
