import { getDb } from "@/server/lib/db";
import type { Meeting } from "@/server/types";

type MeetingRow = {
  id: string;
  term_id: string;
  title: string;
  tag: string | null;
  starts_at: Date | string;
  ends_at: Date | string;
  location: string | null;
  description: string | null;
  flyer_url: string | null;
  stamp_image_url: string | null;
  on_passport: boolean;
  created_by: string | null;
  created_at: Date | string;
  updated_at: Date | string;
};

function mapMeeting(row: MeetingRow): Meeting {
  return {
    id: row.id,
    termId: row.term_id,
    title: row.title,
    tag: row.tag,
    startsAt: new Date(row.starts_at),
    endsAt: new Date(row.ends_at),
    location: row.location,
    description: row.description,
    flyerUrl: row.flyer_url,
    stampImageUrl: row.stamp_image_url,
    onPassport: row.on_passport,
    createdBy: row.created_by,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

export async function findMeetingById(id: string): Promise<Meeting | null> {
  const sql = getDb();
  const rows = (await sql`
    SELECT *
    FROM public.meetings
    WHERE id = ${id}
    LIMIT 1
  `) as MeetingRow[];

  const row = rows[0];
  return row ? mapMeeting(row) : null;
}

export async function listMeetingsByTerm(
  termId: string,
  options?: { onPassportOnly?: boolean },
): Promise<Meeting[]> {
  const sql = getDb();
  const onPassportOnly = options?.onPassportOnly ?? false;
  const rows = (await sql`
    SELECT *
    FROM public.meetings
    WHERE term_id = ${termId}
      AND (on_passport OR NOT ${onPassportOnly}::boolean)
    ORDER BY starts_at ASC
  `) as MeetingRow[];

  return rows.map(mapMeeting);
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
