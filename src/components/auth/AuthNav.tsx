"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth/client";

type Props = {
  className?: string;
  onNavigate?: () => void;
};

export default function AuthNav({ className = "", onNavigate }: Props) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [signingOut, setSigningOut] = useState(false);

  if (isPending) {
    return (
      <span className={`${className} text-gray-500`} aria-hidden="true">
        …
      </span>
    );
  }

  if (session?.user) {
    async function handleSignOut() {
      setSigningOut(true);
      try {
        await authClient.signOut();
        onNavigate?.();
        router.push("/");
        router.refresh();
      } finally {
        setSigningOut(false);
      }
    }

    return (
      <button
        type="button"
        onClick={handleSignOut}
        disabled={signingOut}
        className={`${className} disabled:opacity-60`}
      >
        {signingOut ? "Signing out…" : "Sign out"}
      </button>
    );
  }

  return (
    <Link href="/auth/sign-in" onClick={onNavigate} className={className}>
      Sign in
    </Link>
  );
}
