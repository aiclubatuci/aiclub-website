import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthRequiredError, requireUser } from "@/server/lib/auth";

export const metadata: Metadata = {
  title: "Account",
  description: "Your AI at UCI account.",
};

async function AccountDetails() {
  let user;
  try {
    user = await requireUser();
  } catch (error) {
    if (error instanceof AuthRequiredError) {
      redirect("/auth/sign-in?redirectTo=/account");
    }
    throw error;
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-4 text-left">
      <h1 className="text-3xl font-semibold tracking-tight text-white">
        Account
      </h1>
      <p className="text-sm text-gray-400">
        This page is only available when you are signed in.
      </p>
      <dl className="space-y-3 rounded-2xl bg-[#282828] p-5 text-sm">
        <div>
          <dt className="text-gray-500">Name</dt>
          <dd className="text-white">{user.name ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-gray-500">Email</dt>
          <dd className="text-white">{user.email}</dd>
        </div>
        <div>
          <dt className="text-gray-500">UCInetID</dt>
          <dd className="text-white">{user.ucinetid ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-gray-500">Role</dt>
          <dd className="text-white">{user.isOfficer ? "Officer" : "Member"}</dd>
        </div>
      </dl>
      <Link
        href="/auth/sign-out"
        className="text-sm text-gray-400 underline-offset-4 hover:text-white hover:underline"
      >
        Sign out
      </Link>
    </div>
  );
}

export default function AccountPage() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-24">
      <Suspense
        fallback={<p className="text-sm text-gray-400">Loading account…</p>}
      >
        <AccountDetails />
      </Suspense>
    </main>
  );
}
