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

export type SignedInMember = {
  userId: string;
  email: string;
  name: string | null;
  ucinetid: string | null;
};

/**
 * Members who have signed in at least once (profile row exists).
 * Search matches name, email, or UCInetID.
 */
export async function searchSignedInMembers(
  query: string,
  limit = 20,
): Promise<SignedInMember[]> {
  const sql = getDb();
  const trimmed = query.trim().toLowerCase();
  const pattern = trimmed ? `%${trimmed}%` : "%";
  const cap = Math.min(Math.max(limit, 1), 50);

  const rows = (await sql`
    SELECT
      p.user_id,
      p.ucinetid,
      u.email,
      u.name
    FROM public.profiles p
    JOIN neon_auth."user" u ON u.id = p.user_id
    WHERE
      ${trimmed} = ''
      OR lower(u.email) LIKE ${pattern}
      OR lower(coalesce(u.name, '')) LIKE ${pattern}
      OR lower(coalesce(p.ucinetid, '')) LIKE ${pattern}
    ORDER BY u.name NULLS LAST, u.email ASC
    LIMIT ${cap}
  `) as Array<{
    user_id: string;
    ucinetid: string | null;
    email: string;
    name: string | null;
  }>;

  return rows.map((row) => ({
    userId: row.user_id,
    email: row.email,
    name: row.name,
    ucinetid: row.ucinetid,
  }));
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
