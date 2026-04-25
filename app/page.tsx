"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    let isMounted = true;

    async function routeUser() {
      const response = await fetch("/api/flow", { cache: "no-store" });
      const summary = await response.json();

      if (!isMounted) {
        return;
      }

      router.replace(summary.currentUser ? "/dashboard" : "/onboarding");
    }

    void routeUser();

    return () => {
      isMounted = false;
    };
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-strong)] px-6 py-5 text-sm text-[color:var(--muted)] shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
        Loading your investment flow...
      </div>
    </main>
  );
}
