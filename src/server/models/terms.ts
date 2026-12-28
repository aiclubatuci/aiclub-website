import { getDb } from "@/server/lib/db";
import type { Term } from "@/server/types";

type TermRow = {
  id: string;
  label: string;
  starts_on: Date | string;
  ends_on: Date | string;
};

function mapTerm(row: TermRow): Term {
  return {
    id: row.id,
    label: row.label,
    startsOn: new Date(row.starts_on),
    endsOn: new Date(row.ends_on),
  };
}

export async function findTermById(id: string): Promise<Term | null> {
  const sql = getDb();
  const rows = (await sql`
    SELECT id, label, starts_on, ends_on
    FROM public.terms
    WHERE id = ${id}
    LIMIT 1
  `) as TermRow[];

  const row = rows[0];
  return row ? mapTerm(row) : null;
}

export async function listTerms(): Promise<Term[]> {
  const sql = getDb();
  const rows = (await sql`
    SELECT id, label, starts_on, ends_on
    FROM public.terms
    ORDER BY starts_on DESC
  `) as TermRow[];

  return rows.map(mapTerm);
}

/** Term whose [starts_on, ends_on] contains `on`. */
export async function findTermContaining(on: Date): Promise<Term | null> {
  const sql = getDb();
  const day = on.toISOString().slice(0, 10);
  const rows = (await sql`
    SELECT id, label, starts_on, ends_on
    FROM public.terms
    WHERE starts_on <= ${day}::date AND ends_on >= ${day}::date
    ORDER BY starts_on DESC
    LIMIT 1
  `) as TermRow[];

  const row = rows[0];
  return row ? mapTerm(row) : null;
}
