import { requireOfficer } from "@/server/lib/auth";
import {
  authErrorResponse,
  isNextRedirect,
  isUuid,
  readJsonBody,
} from "@/server/lib/errors";
import { jsonError, jsonOk } from "@/server/lib/http";
import { parseMeetingPatch, parseMeetingWrite } from "@/server/lib/meetingInput";
import { serializeCheckIn, serializeMeeting } from "@/server/lib/serialize";
import { searchSignedInMembers } from "@/server/models/profiles";
import { listTerms } from "@/server/models/terms";
import {
  officerCheckIn,
  undoCheckIn as undoMemberCheckIn,
} from "@/server/services/checkIn";
import {
  createPassportMeeting,
  getMeeting,
  getMeetingRoster,
  listOfficerMeetings,
  MeetingValidationError,
  updatePassportMeeting,
} from "@/server/services/meetings";
import { serializeTerm } from "@/server/lib/serialize";

function handleControllerError(error: unknown) {
  if (isNextRedirect(error)) throw error;
  const authResponse = authErrorResponse(error);
  if (authResponse) return authResponse;
  if (error instanceof MeetingValidationError) {
    return jsonError(error.message, error.status);
  }
  throw error;
}

export async function listMeetings(req: Request) {
  try {
    await requireOfficer();
    const url = new URL(req.url);
    const termId = url.searchParams.get("termId");
    const [meetings, terms] = await Promise.all([
      listOfficerMeetings(termId),
      listTerms(),
    ]);
    return jsonOk({
      meetings: meetings.map(serializeMeeting),
      terms: terms.map(serializeTerm),
    });
  } catch (error) {
    return handleControllerError(error);
  }
}

export async function createMeeting(req: Request) {
  try {
    const officer = await requireOfficer();
    const body = await readJsonBody(req);
    if (!body) {
      return jsonError("JSON body is required.", 400);
    }
    const meeting = await createPassportMeeting(officer, parseMeetingWrite(body));
    return jsonOk({ meeting: serializeMeeting(meeting) }, 201);
  } catch (error) {
    return handleControllerError(error);
  }
}

export async function getOfficerMeeting(_req: Request, meetingId: string) {
  try {
    await requireOfficer();
    if (!isUuid(meetingId)) {
      return jsonError("Meeting not found.", 404);
    }
    const meeting = await getMeeting(meetingId);
    if (!meeting) {
      return jsonError("Meeting not found.", 404);
    }
    return jsonOk({ meeting: serializeMeeting(meeting) });
  } catch (error) {
    return handleControllerError(error);
  }
}

export async function updateMeeting(req: Request, meetingId: string) {
  try {
    await requireOfficer();
    if (!isUuid(meetingId)) {
      return jsonError("Meeting not found.", 404);
    }
    const body = await readJsonBody(req);
    if (!body) {
      return jsonError("JSON body is required.", 400);
    }
    const meeting = await updatePassportMeeting(
      meetingId,
      parseMeetingPatch(body),
    );
    if (!meeting) {
      return jsonError("Meeting not found.", 404);
    }
    return jsonOk({ meeting: serializeMeeting(meeting) });
  } catch (error) {
    return handleControllerError(error);
  }
}

export async function getRoster(_req: Request, meetingId: string) {
  try {
    await requireOfficer();
    if (!isUuid(meetingId)) {
      return jsonError("Meeting not found.", 404);
    }
    const meeting = await getMeeting(meetingId);
    if (!meeting) {
      return jsonError("Meeting not found.", 404);
    }
    const roster = await getMeetingRoster(meetingId);
    return jsonOk({
      meeting: serializeMeeting(meeting),
      count: roster.length,
      roster: roster.map((row) => ({
        ...row,
        checkedInAt: row.checkedInAt.toISOString(),
      })),
    });
  } catch (error) {
    return handleControllerError(error);
  }
}

export async function manualCheckIn(req: Request, meetingId: string) {
  try {
    const officer = await requireOfficer();
    if (!isUuid(meetingId)) {
      return jsonError("Meeting not found.", 404);
    }
    const body = await readJsonBody(req);
    const userId = typeof body?.userId === "string" ? body.userId : null;
    if (!userId || !isUuid(userId)) {
      return jsonError("userId is required.", 400);
    }

    const result = await officerCheckIn(officer, meetingId, userId);
    if (result.status === "not_found") {
      return jsonError("Meeting not found.", 404);
    }
    if (result.status === "not_signed_in") {
      return jsonError(
        "That member has not signed in yet, so they cannot be checked in.",
        400,
      );
    }
    if (result.status === "closed") {
      return jsonError(
        "Officer check-in is only allowed until 48 hours after the meeting ends.",
        403,
      );
    }

    return jsonOk({
      status: result.status,
      checkIn: serializeCheckIn(result.checkIn),
    });
  } catch (error) {
    return handleControllerError(error);
  }
}

export async function undoCheckIn(req: Request, meetingId: string) {
  try {
    const officer = await requireOfficer();
    if (!isUuid(meetingId)) {
      return jsonError("Meeting not found.", 404);
    }

    const url = new URL(req.url);
    let userId = url.searchParams.get("userId");
    if (!userId) {
      const body = await readJsonBody(req);
      userId = typeof body?.userId === "string" ? body.userId : null;
    }
    if (!userId || !isUuid(userId)) {
      return jsonError("userId is required.", 400);
    }

    const result = await undoMemberCheckIn(officer, meetingId, userId);
    if (result.status === "not_found") {
      return jsonError("Check-in not found.", 404);
    }
    return jsonOk({ status: "ok" });
  } catch (error) {
    return handleControllerError(error);
  }
}

export async function searchMembers(req: Request) {
  try {
    await requireOfficer();
    const url = new URL(req.url);
    const query = url.searchParams.get("q") ?? "";
    const members = await searchSignedInMembers(query);
    return jsonOk({ members });
  } catch (error) {
    return handleControllerError(error);
  }
}
