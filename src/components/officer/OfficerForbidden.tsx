import Link from "next/link";

export default function OfficerForbidden() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-24">
      <div className="flex w-full max-w-md flex-col gap-4 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-white">
          Officer access required
        </h1>
        <p className="text-sm text-gray-400">
          This page is only available to AI at UCI officers.
        </p>
        <Link
          href="/account"
          className="text-sm text-[#4a8fd4] underline-offset-4 hover:underline"
        >
          Back to account
        </Link>
      </div>
    </main>
  );
}
