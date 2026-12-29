import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MeetingForm from "@/components/officer/MeetingForm";
import OfficerForbidden from "@/components/officer/OfficerForbidden";
import OfficerShell from "@/components/officer/OfficerShell";
import { requireOfficerPage } from "@/server/lib/officerPage";
import { isUuid } from "@/server/lib/errors";
import { serializeMeeting } from "@/server/lib/serialize";
import { listTerms } from "@/server/models/terms";
import { getMeeting } from "@/server/services/meetings";

export const metadata: Metadata = {
  title: "Edit meeting",
  description: "Edit a passport meeting.",
};

type PageProps = { params: Promise<{ id: string }> };

export default async function EditMeetingPage({ params }: PageProps) {
  const { id } = await params;
  const officer = await requireOfficerPage(`/officer/meetings/${id}`);
  if (officer === "forbidden") {
    return <OfficerForbidden />;
  }
  if (!isUuid(id)) notFound();

  const [meeting, terms] = await Promise.all([getMeeting(id), listTerms()]);
  if (!meeting) notFound();
  const json = serializeMeeting(meeting);

  return (
    <OfficerShell title="Edit meeting" description={meeting.title}>
      <MeetingForm
        terms={terms.map((term) => ({ id: term.id, label: term.label }))}
        initial={{
          id: json.id,
          title: json.title,
          tag: json.tag ?? "",
          startsAt: json.startsAt,
          endsAt: json.endsAt,
          location: json.location ?? "",
          description: json.description ?? "",
          flyerUrl: json.flyerUrl ?? "",
          stampImageUrl: json.stampImageUrl ?? "",
          termId: json.termId,
          onPassport: json.onPassport,
        }}
      />
    </OfficerShell>
  );
}
