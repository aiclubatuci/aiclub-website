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

export async function listMeetings(options?: {
  termId?: string | null;
}): Promise<Meeting[]> {
  const sql = getDb();
  const termId = options?.termId ?? null;
  const rows = (await sql`
    SELECT *
    FROM public.meetings
    WHERE (${termId}::text IS NULL OR term_id = ${termId}::text)
    ORDER BY starts_at ASC
  `) as MeetingRow[];

  return rows.map(mapMeeting);
}

export async function createMeeting(
  input: Omit<Meeting, "id" | "createdAt" | "updatedAt">,
): Promise<Meeting> {
  const sql = getDb();
  const rows = (await sql`
    INSERT INTO public.meetings (
      term_id,
      title,
      tag,
      starts_at,
      ends_at,
      location,
      description,
      flyer_url,
      stamp_image_url,
      on_passport,
      created_by
    )
    VALUES (
      ${input.termId},
      ${input.title},
      ${input.tag},
      ${input.startsAt.toISOString()},
      ${input.endsAt.toISOString()},
      ${input.location},
      ${input.description},
      ${input.flyerUrl},
      ${input.stampImageUrl},
      ${input.onPassport},
      ${input.createdBy}
    )
    RETURNING *
  `) as MeetingRow[];

  const row = rows[0];
  if (!row) {
    throw new Error("Failed to create meeting.");
  }
  return mapMeeting(row);
}

export async function updateMeeting(
  id: string,
  patch: Partial<
    Omit<Meeting, "id" | "createdAt" | "updatedAt" | "createdBy">
  >,
): Promise<Meeting | null> {
  const existing = await findMeetingById(id);
  if (!existing) return null;

  const next = {
    termId: patch.termId ?? existing.termId,
    title: patch.title ?? existing.title,
    tag: patch.tag === undefined ? existing.tag : patch.tag,
    startsAt: patch.startsAt ?? existing.startsAt,
    endsAt: patch.endsAt ?? existing.endsAt,
    location: patch.location === undefined ? existing.location : patch.location,
    description:
      patch.description === undefined ? existing.description : patch.description,
    flyerUrl: patch.flyerUrl === undefined ? existing.flyerUrl : patch.flyerUrl,
    stampImageUrl:
      patch.stampImageUrl === undefined
        ? existing.stampImageUrl
        : patch.stampImageUrl,
    onPassport: patch.onPassport ?? existing.onPassport,
  };

  const sql = getDb();
  const rows = (await sql`
    UPDATE public.meetings
    SET
      term_id = ${next.termId},
      title = ${next.title},
      tag = ${next.tag},
      starts_at = ${next.startsAt.toISOString()},
      ends_at = ${next.endsAt.toISOString()},
      location = ${next.location},
      description = ${next.description},
      flyer_url = ${next.flyerUrl},
      stamp_image_url = ${next.stampImageUrl},
      on_passport = ${next.onPassport},
      updated_at = now()
    WHERE id = ${id}
    RETURNING *
  `) as MeetingRow[];

  const row = rows[0];
  return row ? mapMeeting(row) : null;
}
