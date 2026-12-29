import { getDb } from "@/server/lib/db";
import type { CheckIn, CheckInMethod } from "@/server/types";

type CheckInRow = {
  id: string;
  user_id: string;
  meeting_id: string;
  checked_in_at: Date | string;
  method: CheckInMethod;
  recorded_by: string | null;
};

function mapCheckIn(row: CheckInRow): CheckIn {
  return {
    id: row.id,
    userId: row.user_id,
    meetingId: row.meeting_id,
    checkedInAt: new Date(row.checked_in_at),
    method: row.method,
    recordedBy: row.recorded_by,
  };
}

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
  userId: string,
  termId?: string,
): Promise<CheckIn[]> {
  const sql = getDb();
  const term = termId ?? null;
  const rows = (await sql`
    SELECT c.*
    FROM public.check_ins c
    JOIN public.meetings m ON m.id = c.meeting_id
    WHERE c.user_id = ${userId}
      AND (${term}::text IS NULL OR m.term_id = ${term}::text)
    ORDER BY c.checked_in_at ASC
  `) as CheckInRow[];

  return rows.map(mapCheckIn);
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
