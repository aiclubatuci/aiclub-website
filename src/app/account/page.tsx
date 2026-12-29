import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import PassportBooklet from "@/components/passport/PassportBooklet";
import { AuthRequiredError, requireUser } from "@/server/lib/auth";
import { findUserImage } from "@/server/models/profiles";
import { currentTermId, getPassport } from "@/server/services/passport";
import type { Passport } from "@/types";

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

  const [imageUrl, { term, slots }] = await Promise.all([
    findUserImage(user.id),
    currentTermId().then((termId) => getPassport(user.id, termId)),
  ]);

  const passport: Passport = {
    member: {
      name: user.name ?? user.ucinetid ?? user.email,
      email: user.email,
      imageUrl,
    },
    termLabel: term.label,
    stamps: slots.map(({ meeting, state, checkIn }) => ({
      id: meeting.id,
      title: meeting.title,
      startsAt: meeting.startsAt.toISOString(),
      endsAt: meeting.endsAt.toISOString(),
      location: meeting.location,
      description: meeting.description,
      imageUrl: meeting.stampImageUrl,
      state,
      checkedInAt: checkIn?.checkedInAt.toISOString() ?? null,
    })),
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex w-full max-w-md flex-col gap-4 text-left">
        <h1 className="text-3xl font-semibold tracking-tight text-white">
          Account
        </h1>
        <p className="text-sm text-gray-400">
          This page is only available when you are signed in.
        </p>
        {user.isOfficer ? (
          <Link
            href="/officer"
            className="text-sm text-[#4a8fd4] underline-offset-4 hover:underline"
          >
            Officer tools
          </Link>
        ) : null}
      </div>
      <PassportBooklet passport={passport} />
    </div>
  );
}

export default function AccountPage() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center overflow-x-clip px-1 pt-24 pb-8 min-[390px]:px-5 sm:pt-32">
      <Suspense
        fallback={<p className="text-sm text-gray-400">Loading account…</p>}
      >
        <AccountDetails />
      </Suspense>
    </main>
  );
}
