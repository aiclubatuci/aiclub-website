import { MeetingValidationError } from "@/server/services/meetings";
import type {
  MeetingPatchInput,
  MeetingWriteInput,
} from "@/server/services/meetings";

function asOptionalString(value: unknown): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value !== "string") {
    throw new MeetingValidationError("Expected a string field.");
  }
  return value;
}

function asRequiredString(value: unknown, field: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new MeetingValidationError(`${field} is required.`);
  }
  return value;
}

function asDate(value: unknown, field: string): Date {
  if (typeof value !== "string" && typeof value !== "number") {
    throw new MeetingValidationError(`${field} is required.`);
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new MeetingValidationError(`${field} must be a valid date.`);
  }
  return date;
}

function asOptionalBoolean(value: unknown, field: string): boolean | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "boolean") {
    throw new MeetingValidationError(`${field} must be a boolean.`);
  }
  return value;
}

function termIdFrom(body: Record<string, unknown>): string | undefined {
  const raw = body.termId ?? body.term;
  if (raw === undefined) return undefined;
  return asRequiredString(raw, "term");
}

export function parseMeetingWrite(
  body: Record<string, unknown>,
): MeetingWriteInput {
  const termId = termIdFrom(body);
  if (!termId) {
    throw new MeetingValidationError("term is required.");
  }

  return {
    title: asRequiredString(body.title, "title"),
    tag: asOptionalString(body.tag) ?? null,
    startsAt: asDate(body.startsAt ?? body.starts_at, "startsAt"),
    endsAt: asDate(body.endsAt ?? body.ends_at, "endsAt"),
    location: asOptionalString(body.location) ?? null,
    description: asOptionalString(body.description) ?? null,
    flyerUrl: asOptionalString(body.flyerUrl ?? body.flyer_url) ?? null,
    stampImageUrl:
      asOptionalString(body.stampImageUrl ?? body.stamp_image_url) ?? null,
    termId,
    onPassport: asOptionalBoolean(
      body.onPassport ?? body.on_passport,
      "onPassport",
    ),
  };
}

export function parseMeetingPatch(
  body: Record<string, unknown>,
): MeetingPatchInput {
  const patch: MeetingPatchInput = {};

  if (body.title !== undefined) {
    patch.title = asRequiredString(body.title, "title");
  }
  if (body.tag !== undefined) patch.tag = asOptionalString(body.tag) ?? null;
  if (body.startsAt !== undefined || body.starts_at !== undefined) {
    patch.startsAt = asDate(body.startsAt ?? body.starts_at, "startsAt");
  }
  if (body.endsAt !== undefined || body.ends_at !== undefined) {
    patch.endsAt = asDate(body.endsAt ?? body.ends_at, "endsAt");
  }
  if (body.location !== undefined) {
    patch.location = asOptionalString(body.location) ?? null;
  }
  if (body.description !== undefined) {
    patch.description = asOptionalString(body.description) ?? null;
  }
  if (body.flyerUrl !== undefined || body.flyer_url !== undefined) {
    patch.flyerUrl = asOptionalString(body.flyerUrl ?? body.flyer_url) ?? null;
  }
  if (body.stampImageUrl !== undefined || body.stamp_image_url !== undefined) {
    patch.stampImageUrl =
      asOptionalString(body.stampImageUrl ?? body.stamp_image_url) ?? null;
  }
  const termId = termIdFrom(body);
  if (termId) patch.termId = termId;
  if (body.onPassport !== undefined || body.on_passport !== undefined) {
    patch.onPassport = asOptionalBoolean(
      body.onPassport ?? body.on_passport,
      "onPassport",
    );
  }

  return patch;
}
