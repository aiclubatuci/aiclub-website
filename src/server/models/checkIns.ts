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

export type MeetingRosterRow = {
  userId: string;
  email: string;
  name: string | null;
  ucinetid: string | null;
  checkedInAt: Date;
  method: CheckInMethod;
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
  userId: string,
  meetingId: string,
): Promise<CheckIn | null> {
  const sql = getDb();
  const rows = (await sql`
    SELECT *
    FROM public.check_ins
    WHERE user_id = ${userId}
      AND meeting_id = ${meetingId}
    LIMIT 1
  `) as CheckInRow[];

  const row = rows[0];
  return row ? mapCheckIn(row) : null;
}

export async function listCheckInsForMeeting(
  meetingId: string,
): Promise<CheckIn[]> {
  const sql = getDb();
  const rows = (await sql`
    SELECT *
    FROM public.check_ins
    WHERE meeting_id = ${meetingId}
    ORDER BY checked_in_at ASC
  `) as CheckInRow[];

  return rows.map(mapCheckIn);
}

export async function countCheckInsForMeeting(
  meetingId: string,
): Promise<number> {
  const sql = getDb();
  const rows = (await sql`
    SELECT count(*)::int AS n
    FROM public.check_ins
    WHERE meeting_id = ${meetingId}
  `) as Array<{ n: number }>;

  return rows[0]?.n ?? 0;
}

export async function listRosterForMeeting(
  meetingId: string,
): Promise<MeetingRosterRow[]> {
  const sql = getDb();
  const rows = (await sql`
    SELECT
      c.user_id,
      c.checked_in_at,
      c.method,
      u.email,
      u.name,
      p.ucinetid
    FROM public.check_ins c
    JOIN neon_auth."user" u ON u.id = c.user_id
    LEFT JOIN public.profiles p ON p.user_id = c.user_id
    WHERE c.meeting_id = ${meetingId}
    ORDER BY c.checked_in_at ASC
  `) as Array<{
    user_id: string;
    checked_in_at: Date | string;
    method: CheckInMethod;
    email: string;
    name: string | null;
    ucinetid: string | null;
  }>;

  return rows.map((row) => ({
    userId: row.user_id,
    email: row.email,
    name: row.name,
    ucinetid: row.ucinetid,
    checkedInAt: new Date(row.checked_in_at),
    method: row.method,
  }));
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

/**
 * Insert a check-in. Unique (user_id, meeting_id) makes this idempotent:
 * a second insert returns the existing row.
 */
export async function createCheckIn(input: {
  userId: string;
  meetingId: string;
  method: CheckInMethod;
  recordedBy: string | null;
}): Promise<{ checkIn: CheckIn; created: boolean }> {
  const sql = getDb();
  const inserted = (await sql`
    INSERT INTO public.check_ins (user_id, meeting_id, method, recorded_by)
    VALUES (
      ${input.userId},
      ${input.meetingId},
      ${input.method},
      ${input.recordedBy}
    )
    ON CONFLICT (user_id, meeting_id) DO NOTHING
    RETURNING *
  `) as CheckInRow[];

  const createdRow = inserted[0];
  if (createdRow) {
    return { checkIn: mapCheckIn(createdRow), created: true };
  }

  const existing = await findCheckIn(input.userId, input.meetingId);
  if (!existing) {
    throw new Error("Failed to create check-in.");
  }
  return { checkIn: existing, created: false };
}

export async function deleteCheckIn(
  userId: string,
  meetingId: string,
): Promise<boolean> {
  const sql = getDb();
  const rows = (await sql`
    DELETE FROM public.check_ins
    WHERE user_id = ${userId}
      AND meeting_id = ${meetingId}
    RETURNING id
  `) as Array<{ id: string }>;

  return rows.length > 0;
}
