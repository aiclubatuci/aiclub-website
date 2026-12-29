import type { Metadata } from "next";
import MeetingForm from "@/components/officer/MeetingForm";
import OfficerForbidden from "@/components/officer/OfficerForbidden";
import OfficerShell from "@/components/officer/OfficerShell";
import { requireOfficerPage } from "@/server/lib/officerPage";
import { listTerms } from "@/server/models/terms";

export const metadata: Metadata = {
  title: "New meeting",
  description: "Create a passport meeting.",
};

export default async function NewMeetingPage() {
  const officer = await requireOfficerPage("/officer/meetings/new");
  if (officer === "forbidden") {
    return <OfficerForbidden />;
  }

  const terms = await listTerms();

  return (
    <OfficerShell
      title="New meeting"
      description="Times are entered in Pacific time. Flyer and stamp images are URLs for now."
    >
      <MeetingForm
        terms={terms.map((term) => ({ id: term.id, label: term.label }))}
      />
    </OfficerShell>
  );
}
