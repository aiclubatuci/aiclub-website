import { getDb } from "@/server/lib/db";
import type { Profile } from "@/server/types";

type ProfileRow = {
  user_id: string;
  ucinetid: string | null;
  created_at: Date | string;
};

function mapProfile(row: ProfileRow): Profile {
  return {
    userId: row.user_id,
    ucinetid: row.ucinetid,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at
        : new Date(row.created_at),
  };
}

export async function findProfileByUserId(
  userId: string,
): Promise<Profile | null> {
  const sql = getDb();
  const rows = (await sql`
    SELECT user_id, ucinetid, created_at
    FROM public.profiles
    WHERE user_id = ${userId}
    LIMIT 1
  `) as ProfileRow[];

  const row = rows[0];
  return row ? mapProfile(row) : null;
}

export async function findProfileByUcinetid(
  ucinetid: string,
): Promise<Profile | null> {
  const normalized = ucinetid.trim().toLowerCase();
  const sql = getDb();
  const rows = (await sql`
    SELECT user_id, ucinetid, created_at
    FROM public.profiles
    WHERE ucinetid = ${normalized}
    LIMIT 1
  `) as ProfileRow[];

  const row = rows[0];
  return row ? mapProfile(row) : null;
}

/** Google profile photo stored on neon_auth."user". */
export async function findUserImage(userId: string): Promise<string | null> {
  const sql = getDb();
  const rows = (await sql`
    SELECT image
    FROM neon_auth."user"
    WHERE id = ${userId}
    LIMIT 1
  `) as Array<{ image: string | null }>;

  return rows[0]?.image ?? null;
}

/** Create profile row when a neon_auth user first hits the app. */
export async function ensureProfile(input: {
  userId: string;
  ucinetid?: string | null;
}): Promise<Profile> {
  const sql = getDb();
  const ucinetid = input.ucinetid?.trim().toLowerCase() || null;

  await sql`
    INSERT INTO public.profiles (user_id, ucinetid)
    VALUES (${input.userId}, ${ucinetid})
    ON CONFLICT (user_id) DO NOTHING
  `;

  const profile = await findProfileByUserId(input.userId);
  if (!profile) {
    throw new Error(`Failed to ensure profile for user ${input.userId}`);
  }
  return profile;
}
