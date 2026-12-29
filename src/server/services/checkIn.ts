import {
  createCheckIn,
  deleteCheckIn,
  findCheckIn,
} from "@/server/models/checkIns";
import { findMeetingById } from "@/server/models/meetings";
import { findProfileByUserId } from "@/server/models/profiles";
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
  user: SessionUser,
  meetingId: string,
): Promise<
  | { status: "ok"; checkIn: CheckIn }
  | { status: "already"; checkIn: CheckIn }
  | { status: "closed" }
  | { status: "not_found" }
> {
  const meeting = await findMeetingById(meetingId);
  if (!meeting) return { status: "not_found" };

  const existing = await findCheckIn(user.id, meetingId);
  if (existing) return { status: "already", checkIn: existing };

  if (!isWithinSelfCheckInWindow(meeting)) {
    return { status: "closed" };
  }

  const result = await createCheckIn({
    userId: user.id,
    meetingId,
    method: "self",
    recordedBy: null,
  });

  return result.created
    ? { status: "ok", checkIn: result.checkIn }
    : { status: "already", checkIn: result.checkIn };
}

/**
 * Officer marks a user present. Allowed until 48h after endsAt.
 * method='officer' ⇒ recorded_by = officer user id.
 * Only members who have signed in at least once (profile row) can be added.
 */
export async function officerCheckIn(
  officer: SessionUser,
  meetingId: string,
  userId: string,
): Promise<
  | { status: "ok"; checkIn: CheckIn }
  | { status: "already"; checkIn: CheckIn }
  | { status: "closed" }
  | { status: "not_found" }
  | { status: "not_signed_in" }
> {
  const meeting = await findMeetingById(meetingId);
  if (!meeting) return { status: "not_found" };

  const profile = await findProfileByUserId(userId);
  if (!profile) return { status: "not_signed_in" };

  const existing = await findCheckIn(userId, meetingId);
  if (existing) return { status: "already", checkIn: existing };

  if (!isWithinOfficerBackfillWindow(meeting)) {
    return { status: "closed" };
  }

  const result = await createCheckIn({
    userId,
    meetingId,
    method: "officer",
    recordedBy: officer.id,
  });

  return result.created
    ? { status: "ok", checkIn: result.checkIn }
    : { status: "already", checkIn: result.checkIn };
}

export async function undoCheckIn(
  _officer: SessionUser,
  meetingId: string,
  userId: string,
): Promise<{ status: "ok" } | { status: "not_found" }> {
  const meeting = await findMeetingById(meetingId);
  if (!meeting) return { status: "not_found" };

  const deleted = await deleteCheckIn(userId, meetingId);
  return deleted ? { status: "ok" } : { status: "not_found" };
}
