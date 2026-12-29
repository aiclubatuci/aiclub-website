import type { Metadata } from "next";
import { notFound } from "next/navigation";
import OfficerForbidden from "@/components/officer/OfficerForbidden";
import OfficerShell from "@/components/officer/OfficerShell";
import RosterPanel from "@/components/officer/RosterPanel";
import { requireOfficerPage } from "@/server/lib/officerPage";
import { isUuid } from "@/server/lib/errors";
import { getMeeting, getMeetingRoster } from "@/server/services/meetings";

export const metadata: Metadata = {
  title: "Meeting roster",
  description: "View and edit meeting attendance.",
};

type PageProps = { params: Promise<{ id: string }> };

export default async function MeetingRosterPage({ params }: PageProps) {
  const { id } = await params;
  const officer = await requireOfficerPage(`/officer/meetings/${id}/roster`);
  if (officer === "forbidden") {
    return <OfficerForbidden />;
  }
  if (!isUuid(id)) notFound();

  const meeting = await getMeeting(id);
  if (!meeting) notFound();
  const roster = await getMeetingRoster(id);

  return (
    <OfficerShell title="Roster" description={meeting.title}>
      <RosterPanel
        meetingId={meeting.id}
        meetingTitle={meeting.title}
        initialRoster={roster.map((row) => ({
          ...row,
          checkedInAt: row.checkedInAt.toISOString(),
        }))}
      />
    </OfficerShell>
  );
}
