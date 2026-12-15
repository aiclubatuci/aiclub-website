"use client";

import { useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { authClient } from "@/lib/auth/client";
import { getSafeRedirectTo } from "@/lib/auth/redirect";

function AuthCallbackInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending } = authClient.useSession();

  const redirectTo = useMemo(
    () => getSafeRedirectTo(searchParams.get("to"), "/account"),
    [searchParams],
  );

  useEffect(() => {
    if (isPending) return;

    if (session?.user) {
      router.replace(redirectTo);
      return;
    }

    // Verifier exchange failed or expired — send them back to sign-in.
    const timeout = window.setTimeout(() => {
      router.replace(
        `/auth/sign-in?redirectTo=${encodeURIComponent(redirectTo)}`,
      );
    }, 2500);

    return () => window.clearTimeout(timeout);
  }, [isPending, session, redirectTo, router]);

  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-24">
      <p className="text-sm text-gray-400">Finishing sign-in…</p>
    </main>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-24">
          <p className="text-sm text-gray-400">Finishing sign-in…</p>
        </main>
      }
    >
      <AuthCallbackInner />
    </Suspense>
  );
}
