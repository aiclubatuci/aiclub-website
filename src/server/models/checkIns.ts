import type { CheckIn, CheckInMethod } from "@/server/types";

export async function findCheckIn(
  _userId: string,
  _meetingId: string,
): Promise<CheckIn | null> {
  throw new Error("checkIns.findCheckIn is not implemented.");
}

export async function listCheckInsForMeeting(
  _meetingId: string,
): Promise<CheckIn[]> {
  throw new Error("checkIns.listCheckInsForMeeting is not implemented.");
}

export async function listCheckInsForUser(
  _userId: string,
  _termId?: string,
): Promise<CheckIn[]> {
  throw new Error("checkIns.listCheckInsForUser is not implemented.");
}

export async function createCheckIn(_input: {
  userId: string;
  meetingId: string;
  method: CheckInMethod;
  recordedBy: string | null;
}): Promise<CheckIn> {
  throw new Error("checkIns.createCheckIn is not implemented.");
}

export async function deleteCheckIn(
  _userId: string,
  _meetingId: string,
): Promise<void> {
  throw new Error("checkIns.deleteCheckIn is not implemented.");
}
