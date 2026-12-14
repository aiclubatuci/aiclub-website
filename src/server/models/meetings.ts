import type { Meeting } from "@/server/types";

export async function findMeetingById(_id: string): Promise<Meeting | null> {
  throw new Error("meetings.findMeetingById is not implemented.");
}

export async function listMeetingsByTerm(
  _termId: string,
  _options?: { onPassportOnly?: boolean },
): Promise<Meeting[]> {
  throw new Error("meetings.listMeetingsByTerm is not implemented.");
}

export async function createMeeting(
  _input: Omit<Meeting, "id" | "createdAt" | "updatedAt">,
): Promise<Meeting> {
  throw new Error("meetings.createMeeting is not implemented.");
}

export async function updateMeeting(
  _id: string,
  _patch: Partial<
    Omit<Meeting, "id" | "createdAt" | "updatedAt" | "createdBy">
  >,
): Promise<Meeting> {
  throw new Error("meetings.updateMeeting is not implemented.");
}
