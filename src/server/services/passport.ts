import { listCheckInsForUser } from "@/server/models/checkIns";
import { listMeetingsByTerm } from "@/server/models/meetings";
import { findTermById, findTermContaining, listTerms } from "@/server/models/terms";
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
  userId: string,
  termId: string,
): Promise<{
  term: Term;
  attendedCount: number;
  happenedCount: number;
  slots: PassportSlot[];
}> {
  const [term, meetings, checkIns] = await Promise.all([
    findTermById(termId),
    listMeetingsByTerm(termId, { onPassportOnly: true }),
    listCheckInsForUser(userId, termId),
  ]);

  const now = new Date();
  const checkInByMeeting = new Map(checkIns.map((c) => [c.meetingId, c]));
  const slots = meetings.map((meeting) => {
    const checkIn = checkInByMeeting.get(meeting.id) ?? null;
    return {
      meeting,
      state: stampStateFor(meeting, checkIn !== null, now),
      checkIn,
    };
  });

  return {
    term: term ?? fallbackTerm(termId, now),
    attendedCount: slots.filter((slot) => slot.state === "attended").length,
    happenedCount: slots.filter((slot) => slot.state !== "upcoming").length,
    slots,
  };
}

/** Current term, or the most recent past term between quarters. */
export async function currentTermId(now = new Date()): Promise<string> {
  const current = await findTermContaining(now);
  if (current) return current.id;

  const terms = await listTerms();
  const previous = terms.find((term) => term.startsOn <= now);
  return previous?.id ?? fallbackTermId(now);
}

function fallbackTerm(termId: string, now: Date): Term {
  const [year, season] = termId.split("-");
  const label = season
    ? `${season.charAt(0).toUpperCase()}${season.slice(1)} ${year}`
    : termId;
  return { id: termId, label, startsOn: now, endsOn: now };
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
