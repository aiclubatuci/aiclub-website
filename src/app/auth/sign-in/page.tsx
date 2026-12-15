import type { Metadata } from "next";
import Link from "next/link";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import { getSafeRedirectTo } from "@/lib/auth/redirect";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to AI at UCI with your UCI Google account.",
};

type SearchParams = Promise<{
  redirectTo?: string;
  error?: string;
}>;

export default async function SignInPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const redirectTo = getSafeRedirectTo(params.redirectTo, "/account");
  const uciOnly = params.error === "uci_only";

  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-24">
      <div className="flex w-full max-w-md flex-col items-center gap-6 text-center">
        <Link href="/" className="text-sm text-gray-400 hover:text-white">
          AI at UCI
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight text-white">
          Sign in
        </h1>
        <p className="text-sm text-gray-400">
          Use your UCI Google account (<span className="text-gray-300">@uci.edu</span>
          ). Other accounts are not accepted.
        </p>

        {uciOnly && (
          <p
            className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-400"
            role="alert"
          >
            Only @uci.edu accounts can sign in. Please use your UCI Google
            account.
          </p>
        )}

        <GoogleSignInButton redirectTo={redirectTo} />
      </div>
    </main>
  );
}
