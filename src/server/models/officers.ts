import { getDb } from "@/server/lib/db";

/** public.officers — allowlist keyed by lowercase *@uci.edu email */

function normalizeOfficerEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function isOfficerEmail(email: string): Promise<boolean> {
  const normalized = normalizeOfficerEmail(email);
  const sql = getDb();
  const rows = (await sql`
    SELECT 1 AS ok
    FROM public.officers
    WHERE email = ${normalized}
    LIMIT 1
  `) as Array<{ ok: number }>;

  return rows.length > 0;
}

export async function listOfficerEmails(): Promise<string[]> {
  const sql = getDb();
  const rows = (await sql`
    SELECT email
    FROM public.officers
    ORDER BY email ASC
  `) as Array<{ email: string }>;

  return rows.map((row) => row.email);
}

export async function addOfficer(email: string): Promise<void> {
  const normalized = normalizeOfficerEmail(email);
  if (!normalized.endsWith("@uci.edu")) {
    throw new Error("Officer email must end with @uci.edu");
  }

  const sql = getDb();
  await sql`
    INSERT INTO public.officers (email)
    VALUES (${normalized})
    ON CONFLICT (email) DO NOTHING
  `;
}

export async function removeOfficer(email: string): Promise<void> {
  const normalized = normalizeOfficerEmail(email);
  const sql = getDb();
  await sql`
    DELETE FROM public.officers
    WHERE email = ${normalized}
  `;
}
