import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import MeetingQrPanel from "@/components/officer/MeetingQrPanel";
import OfficerForbidden from "@/components/officer/OfficerForbidden";
import OfficerShell from "@/components/officer/OfficerShell";
import { requireOfficerPage } from "@/server/lib/officerPage";
import { isUuid } from "@/server/lib/errors";
import { countCheckInsForMeeting } from "@/server/models/checkIns";
import { getMeeting } from "@/server/services/meetings";

export const metadata: Metadata = {
  title: "Door QR",
  description: "Show the meeting check-in QR code.",
};

type PageProps = { params: Promise<{ id: string }> };

export default async function MeetingQrPage({ params }: PageProps) {
  const { id } = await params;
  const officer = await requireOfficerPage(`/officer/meetings/${id}/qr`);
  if (officer === "forbidden") {
    return <OfficerForbidden />;
  }
  if (!isUuid(id)) notFound();

  const meeting = await getMeeting(id);
  if (!meeting) notFound();
  const count = await countCheckInsForMeeting(id);

  return (
    <OfficerShell
      title="Door QR"
      description="Members scan this code to open the check-in page."
      actions={
        <Link
          href={`/officer/meetings/${id}/roster`}
          className="rounded-full bg-[#363636] px-4 py-2 text-sm text-white hover:bg-[#404040]"
        >
          Open roster
        </Link>
      }
    >
      <MeetingQrPanel
        meetingId={meeting.id}
        title={meeting.title}
        initialCount={count}
      />
    </OfficerShell>
  );
}
