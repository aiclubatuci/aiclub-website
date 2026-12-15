import type { CheckIn, Meeting, SessionUser } from "@/server/types";

const WINDOW_BEFORE_MS = 15 * 60 * 1000;
const WINDOW_AFTER_MS = 15 * 60 * 1000;
const OFFICER_BACKFILL_MS = 48 * 60 * 60 * 1000;

export function isWithinSelfCheckInWindow(
  meeting: Meeting,
  now = new Date(),
): boolean {
  const openAt = meeting.startsAt.getTime() - WINDOW_BEFORE_MS;
  const closeAt = meeting.endsAt.getTime() + WINDOW_AFTER_MS;
  const t = now.getTime();
  return t >= openAt && t <= closeAt;
}

export function isWithinOfficerBackfillWindow(
  meeting: Meeting,
  now = new Date(),
): boolean {
  return now.getTime() <= meeting.endsAt.getTime() + OFFICER_BACKFILL_MS;
}

/**
 * Self check-in at the door (QR).
 * UNIQUE (user_id, meeting_id); method='self' ⇒ recorded_by IS NULL.
 */
export async function selfCheckIn(
  _user: SessionUser,
  _meetingId: string,
): Promise<
  | { status: "ok"; checkIn: CheckIn }
  | { status: "already"; checkIn: CheckIn }
  | { status: "closed" }
  | { status: "not_found" }
> {
  throw new Error("checkIn.selfCheckIn is not implemented.");
}

/**
 * Officer marks a user present. Allowed until 48h after endsAt.
 * method='officer' ⇒ recorded_by = officer user id.
 */
export async function officerCheckIn(
  _officer: SessionUser,
  _meetingId: string,
  _userId: string,
): Promise<
  | { status: "ok"; checkIn: CheckIn }
  | { status: "already"; checkIn: CheckIn }
  | { status: "closed" }
  | { status: "not_found" }
> {
  throw new Error("checkIn.officerCheckIn is not implemented.");
}

export async function undoCheckIn(
  _officer: SessionUser,
  _meetingId: string,
  _userId: string,
): Promise<{ status: "ok" } | { status: "not_found" }> {
  throw new Error("checkIn.undoCheckIn is not implemented.");
}
