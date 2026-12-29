import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import CheckInPanel from "@/components/checkin/CheckInPanel";
import { formatPacificDateTime } from "@/lib/datetime";
import { AuthRequiredError, requireUser } from "@/server/lib/auth";
import { isUuid } from "@/server/lib/errors";
import { findCheckIn } from "@/server/models/checkIns";
import { isWithinSelfCheckInWindow } from "@/server/services/checkIn";
import { getMeeting } from "@/server/services/meetings";

export const metadata: Metadata = {
  title: "Check in",
  description: "Check in to an AI at UCI meeting.",
};

type PageProps = { params: Promise<{ id: string }> };

export default async function CheckInPage({ params }: PageProps) {
  const { id } = await params;

  let user;
  try {
    user = await requireUser();
  } catch (error) {
    if (error instanceof AuthRequiredError) {
      redirect(`/auth/sign-in?redirectTo=${encodeURIComponent(`/check-in/${id}`)}`);
    }
    throw error;
  }

  if (!isUuid(id)) notFound();
  const meeting = await getMeeting(id);
  if (!meeting) notFound();

  const existing = await findCheckIn(user.id, meeting.id);
  const windowOpen = isWithinSelfCheckInWindow(meeting);

  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-lg flex-col justify-center gap-6 px-4 pt-28 pb-16">
      <div className="rounded-2xl bg-[#282828] p-6">
        <p className="text-xs uppercase tracking-[0.16em] text-[#4a8fd4]">
          {meeting.tag ?? "Meeting"}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">
          {meeting.title}
        </h1>
        <p className="mt-2 text-sm text-gray-400">
          {formatPacificDateTime(meeting.startsAt.toISOString())}
          {meeting.location ? ` · ${meeting.location}` : ""}
        </p>
        {meeting.description ? (
          <p className="mt-4 text-sm text-gray-300">{meeting.description}</p>
        ) : null}
        <div className="mt-6">
          <CheckInPanel
            meetingId={meeting.id}
            alreadyCheckedIn={existing !== null}
            windowOpen={windowOpen}
          />
        </div>
      </div>
      <Link
        href="/account"
        className="text-center text-sm text-gray-400 hover:text-white"
      >
        Back to passport
      </Link>
    </main>
  );
}
