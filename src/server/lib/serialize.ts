import type { CheckIn, Meeting, Term } from "@/server/types";

export type MeetingJson = Omit<
  Meeting,
  "startsAt" | "endsAt" | "createdAt" | "updatedAt"
> & {
  startsAt: string;
  endsAt: string;
  createdAt: string;
  updatedAt: string;
};

export type TermJson = Omit<Term, "startsOn" | "endsOn"> & {
  startsOn: string;
  endsOn: string;
};

export type CheckInJson = Omit<CheckIn, "checkedInAt"> & {
  checkedInAt: string;
};

export function serializeMeeting(meeting: Meeting): MeetingJson {
  return {
    ...meeting,
    startsAt: meeting.startsAt.toISOString(),
    endsAt: meeting.endsAt.toISOString(),
    createdAt: meeting.createdAt.toISOString(),
    updatedAt: meeting.updatedAt.toISOString(),
  };
}

export function serializeTerm(term: Term): TermJson {
  return {
    ...term,
    startsOn: term.startsOn.toISOString(),
    endsOn: term.endsOn.toISOString(),
  };
}

export function serializeCheckIn(checkIn: CheckIn): CheckInJson {
  return {
    ...checkIn,
    checkedInAt: checkIn.checkedInAt.toISOString(),
  };
}
