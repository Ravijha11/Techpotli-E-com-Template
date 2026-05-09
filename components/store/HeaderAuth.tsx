"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export default function HeaderAuth() {
  const router = useRouter();
  const [loading, setLoading] = React.useState(true);
  const [signedIn, setSignedIn] = React.useState(false);

  React.useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      setSignedIn(!!data.session);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(!!session);
      setLoading(false);
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  if (loading) return null;

  if (!signedIn) {
    return (
      <Button asChild className="h-10 rounded-sm bg-[var(--brand-primary)] px-4 text-white hover:bg-[var(--brand-primary-hover)]">
        <Link href="/auth/login">Login</Link>
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Button asChild variant="ghost" className="h-10 rounded-sm text-slate-700 hover:bg-slate-100 hover:text-slate-950">
        <Link href="/account">Account</Link>
      </Button>
      <Button
        type="button"
        variant="ghost"
        className="h-10 rounded-sm text-slate-700 hover:bg-slate-100 hover:text-slate-950"
        onClick={async () => {
          const supabase = createClient();
          await supabase.auth.signOut();
          router.refresh();
        }}
      >
        Sign out
      </Button>
    </div>
  );
}

HeaderAuth.displayName = "HeaderAuth";

