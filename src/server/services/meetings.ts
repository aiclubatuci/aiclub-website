import {
  findMeetingById,
  listMeetings,
  listMeetingsByTerm,
  createMeeting as insertMeeting,
  updateMeeting as patchMeeting,
} from "@/server/models/meetings";
import { listRosterForMeeting } from "@/server/models/checkIns";
import { findTermById } from "@/server/models/terms";
import type { Meeting, SessionUser } from "@/server/types";

export type MeetingWriteInput = {
  title: string;
  tag?: string | null;
  startsAt: Date;
  endsAt: Date;
  location?: string | null;
  description?: string | null;
  flyerUrl?: string | null;
  stampImageUrl?: string | null;
  termId: string;
  onPassport?: boolean;
};

export type MeetingPatchInput = Partial<MeetingWriteInput>;

export class MeetingValidationError extends Error {
  readonly status = 400;

  constructor(message: string) {
    super(message);
    this.name = "MeetingValidationError";
  }
}

export async function listPassportMeetings(
  termId: string,
): Promise<Meeting[]> {
  return listMeetingsByTerm(termId, { onPassportOnly: true });
}

export async function getMeeting(id: string): Promise<Meeting | null> {
  return findMeetingById(id);
}

export async function listOfficerMeetings(
  termId?: string | null,
): Promise<Meeting[]> {
  return listMeetings({ termId: termId ?? null });
}

export async function listMemberMeetings(
  termId: string,
): Promise<Meeting[]> {
  return listMeetingsByTerm(termId);
}

function emptyToNull(value: string | null | undefined): string | null {
  if (value == null) return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function assertHttpOrPathUrl(value: string | null, field: string) {
  if (!value) return;
  if (value.startsWith("/")) return;
  try {
    const url = new URL(value);
    if (url.protocol === "http:" || url.protocol === "https:") return;
  } catch {
    // Fall through to the validation error.
  }
  throw new MeetingValidationError(
    `${field} must be an http(s) URL or a site path.`,
  );
}

async function assertTermExists(termId: string) {
  const term = await findTermById(termId);
  if (!term) {
    throw new MeetingValidationError(`Unknown term "${termId}".`);
  }
}

function assertMeetingTimes(startsAt: Date, endsAt: Date) {
  if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime())) {
    throw new MeetingValidationError("startsAt and endsAt must be valid dates.");
  }
  if (endsAt.getTime() <= startsAt.getTime()) {
    throw new MeetingValidationError("endsAt must be after startsAt.");
  }
}

export async function createPassportMeeting(
  officer: SessionUser,
  input: MeetingWriteInput,
): Promise<Meeting> {
  const title = input.title.trim();
  if (!title) {
    throw new MeetingValidationError("Title is required.");
  }

  await assertTermExists(input.termId);
  assertMeetingTimes(input.startsAt, input.endsAt);

  const flyerUrl = emptyToNull(input.flyerUrl);
  const stampImageUrl = emptyToNull(input.stampImageUrl);
  assertHttpOrPathUrl(flyerUrl, "flyerUrl");
  assertHttpOrPathUrl(stampImageUrl, "stampImageUrl");

  return insertMeeting({
    termId: input.termId,
    title,
    tag: emptyToNull(input.tag),
    startsAt: input.startsAt,
    endsAt: input.endsAt,
    location: emptyToNull(input.location),
    description: emptyToNull(input.description),
    flyerUrl,
    stampImageUrl,
    onPassport: input.onPassport ?? true,
    createdBy: officer.id,
  });
}

export async function updatePassportMeeting(
  id: string,
  patch: MeetingPatchInput,
): Promise<Meeting | null> {
  const existing = await findMeetingById(id);
  if (!existing) return null;

  const nextTitle =
    patch.title === undefined ? existing.title : patch.title.trim();
  if (!nextTitle) {
    throw new MeetingValidationError("Title is required.");
  }

  const termId = patch.termId ?? existing.termId;
  await assertTermExists(termId);

  const startsAt = patch.startsAt ?? existing.startsAt;
  const endsAt = patch.endsAt ?? existing.endsAt;
  assertMeetingTimes(startsAt, endsAt);

  const flyerUrl =
    patch.flyerUrl === undefined
      ? existing.flyerUrl
      : emptyToNull(patch.flyerUrl);
  const stampImageUrl =
    patch.stampImageUrl === undefined
      ? existing.stampImageUrl
      : emptyToNull(patch.stampImageUrl);
  assertHttpOrPathUrl(flyerUrl, "flyerUrl");
  assertHttpOrPathUrl(stampImageUrl, "stampImageUrl");

  return patchMeeting(id, {
    termId,
    title: nextTitle,
    tag: patch.tag === undefined ? existing.tag : emptyToNull(patch.tag),
    startsAt,
    endsAt,
    location:
      patch.location === undefined
        ? existing.location
        : emptyToNull(patch.location),
    description:
      patch.description === undefined
        ? existing.description
        : emptyToNull(patch.description),
    flyerUrl,
    stampImageUrl,
    onPassport: patch.onPassport ?? existing.onPassport,
  });
}

export async function getMeetingRoster(meetingId: string): Promise<
  {
    userId: string;
    email: string;
    name: string | null;
    ucinetid: string | null;
    checkedInAt: Date;
    method: "self" | "officer";
  }[]
> {
  return listRosterForMeeting(meetingId);
}
