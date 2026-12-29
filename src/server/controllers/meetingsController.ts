import { requireUser } from "@/server/lib/auth";
import {
  authErrorResponse,
  isNextRedirect,
  isUuid,
} from "@/server/lib/errors";
import { jsonError, jsonOk } from "@/server/lib/http";
import { serializeMeeting } from "@/server/lib/serialize";
import {
  getMeeting,
  listMemberMeetings,
} from "@/server/services/meetings";
import { currentTermId } from "@/server/services/passport";

export async function getById(_req: Request, meetingId: string) {
  try {
    await requireUser();
    if (!isUuid(meetingId)) {
      return jsonError("Meeting not found.", 404);
    }
    const meeting = await getMeeting(meetingId);
    if (!meeting) {
      return jsonError("Meeting not found.", 404);
    }
    return jsonOk({ meeting: serializeMeeting(meeting) });
  } catch (error) {
    if (isNextRedirect(error)) throw error;
    const authResponse = authErrorResponse(error);
    if (authResponse) return authResponse;
    throw error;
  }
}

export async function list(req: Request) {
  try {
    await requireUser();
    const url = new URL(req.url);
    const termId = url.searchParams.get("termId") ?? (await currentTermId());
    const meetings = await listMemberMeetings(termId);
    return jsonOk({
      termId,
      meetings: meetings.map(serializeMeeting),
    });
  } catch (error) {
    if (isNextRedirect(error)) throw error;
    const authResponse = authErrorResponse(error);
    if (authResponse) return authResponse;
    throw error;
  }
}
