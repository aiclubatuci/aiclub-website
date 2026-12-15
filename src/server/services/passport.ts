import type { Meeting, PassportSlot, StampState, Term } from "@/server/types";

export function stampStateFor(
  meeting: Meeting,
  attended: boolean,
  now = new Date(),
): StampState {
  if (attended) return "attended";
  if (now.getTime() < meeting.endsAt.getTime()) return "upcoming";
  return "missed";
}

/**
 * Stamp card for a neon_auth user + term_id (e.g. '2026-fall').
 */
export async function getPassport(
  _userId: string,
  _termId: string,
): Promise<{
  term: Term;
  attendedCount: number;
  happenedCount: number;
  slots: PassportSlot[];
}> {
  throw new Error("passport.getPassport is not implemented.");
}

/** Prefer public.terms via findTermContaining; this is only a fallback id. */
export function fallbackTermId(now = new Date()): string {
  const year = now.getFullYear();
  const month = now.getMonth(); // 0–11
  if (month >= 8) return `${year}-fall`;
  if (month <= 2) return `${year}-winter`;
  if (month <= 5) return `${year}-spring`;
  return `${year}-summer`;
}
