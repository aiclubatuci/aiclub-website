import type { Meeting, SessionUser } from "@/server/types";

export async function listPassportMeetings(
  _termId: string,
): Promise<Meeting[]> {
  throw new Error("meetings.listPassportMeetings is not implemented.");
}

export async function getMeeting(_id: string): Promise<Meeting | null> {
  throw new Error("meetings.getMeeting is not implemented.");
}

export async function createPassportMeeting(
  _officer: SessionUser,
  _input: {
    title: string;
    tag?: string | null;
    startsAt: Date;
    endsAt: Date;
    location?: string | null;
    description?: string | null;
    flyerUrl?: string | null;
    stampImageUrl?: string | null;
    termId: string;
    onPassport?: boolean;
  },
): Promise<Meeting> {
  throw new Error("meetings.createPassportMeeting is not implemented.");
}

export async function getMeetingRoster(_meetingId: string): Promise<
  {
    userId: string;
    email: string;
    name: string | null;
    checkedInAt: Date;
    method: "self" | "officer";
  }[]
> {
  throw new Error("meetings.getMeetingRoster is not implemented.");
}
