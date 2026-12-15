"use client";

import { useState } from "react";
import { isAuthError } from "@neon/auth/next";
import { authClient } from "@/lib/auth/client";
import { getSafeRedirectTo } from "@/lib/auth/redirect";

type Props = {
  /** Final destination after OAuth; session is established on /auth/callback first. */
  redirectTo: string;
};

export default function GoogleSignInButton({ redirectTo }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleClick() {
    setError(null);
    setPending(true);
    try {
      const safeRedirect = getSafeRedirectTo(redirectTo, "/account");
      const callbackURL = `/auth/callback?to=${encodeURIComponent(safeRedirect)}`;
      await authClient.signIn.social({
        provider: "google",
        callbackURL,
      });
    } catch (err) {
      setPending(false);
      if (isAuthError(err)) {
        setError(err.message || "Sign-in failed. Try again.");
        return;
      }
      setError("Sign-in failed. Try again.");
    }
  }

  return (
    <div className="flex w-full max-w-sm flex-col items-stretch gap-3">
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        className="rounded-full bg-[#4a8fd4] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#3d7ab8] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Redirecting…" : "Continue with UCI"}
      </button>
      {error && (
        <p className="text-center text-sm text-red-400" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
