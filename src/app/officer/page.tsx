import type { Metadata } from "next";
import Link from "next/link";
import OfficerForbidden from "@/components/officer/OfficerForbidden";
import OfficerShell from "@/components/officer/OfficerShell";
import { formatPacificDateTime } from "@/lib/datetime";
import { requireOfficerPage } from "@/server/lib/officerPage";
import { serializeMeeting } from "@/server/lib/serialize";
import { listOfficerMeetings } from "@/server/services/meetings";

export const metadata: Metadata = {
  title: "Officer meetings",
  description: "Create meetings and run door check-in.",
};

export default async function OfficerMeetingsPage() {
  const officer = await requireOfficerPage("/officer");
  if (officer === "forbidden") {
    return <OfficerForbidden />;
  }

  const meetings = (await listOfficerMeetings()).map(serializeMeeting);

  return (
    <OfficerShell
      title="Meetings"
      description="Create meetings, open the door QR, and manage attendance."
      actions={
        <Link
          href="/officer/meetings/new"
          className="rounded-full bg-[#4a8fd4] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3d7ab8]"
        >
          New meeting
        </Link>
      }
    >
      {meetings.length === 0 ? (
        <p className="rounded-2xl bg-[#282828] p-5 text-sm text-gray-400">
          No meetings yet.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {meetings.map((meeting) => (
            <li
              key={meeting.id}
              className="rounded-2xl bg-[#282828] p-5"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.12em] text-[#4a8fd4]">
                    {meeting.tag ?? "Meeting"}
                    {meeting.onPassport ? "" : " · Hidden from passport"}
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-white">
                    {meeting.title}
                  </h2>
                  <p className="mt-1 text-sm text-gray-400">
                    {formatPacificDateTime(meeting.startsAt)}
                    {meeting.location ? ` · ${meeting.location}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/officer/meetings/${meeting.id}`}
                    className="rounded-full bg-[#363636] px-4 py-2 text-sm text-white hover:bg-[#404040]"
                  >
                    Edit
                  </Link>
                  <Link
                    href={`/officer/meetings/${meeting.id}/qr`}
                    className="rounded-full bg-[#363636] px-4 py-2 text-sm text-white hover:bg-[#404040]"
                  >
                    Door QR
                  </Link>
                  <Link
                    href={`/officer/meetings/${meeting.id}/roster`}
                    className="rounded-full bg-[#4a8fd4] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3d7ab8]"
                  >
                    Roster
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </OfficerShell>
  );
}
