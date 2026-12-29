import { requireUser } from "@/server/lib/auth";
import {
  authErrorResponse,
  isNextRedirect,
  isUuid,
  readJsonBody,
} from "@/server/lib/errors";
import { jsonError, jsonOk } from "@/server/lib/http";
import { serializeCheckIn } from "@/server/lib/serialize";
import { selfCheckIn } from "@/server/services/checkIn";

export async function create(req: Request) {
  try {
    const user = await requireUser();
    const body = await readJsonBody(req);
    const meetingId =
      typeof body?.meetingId === "string"
        ? body.meetingId
        : typeof body?.meeting_id === "string"
          ? body.meeting_id
          : null;

    if (!meetingId || !isUuid(meetingId)) {
      return jsonError("meetingId is required.", 400);
    }

    const result = await selfCheckIn(user, meetingId);
    if (result.status === "not_found") {
      return jsonError("Meeting not found.", 404);
    }
    if (result.status === "closed") {
      return jsonError(
        "Check-in is only open from 15 minutes before the meeting starts until 15 minutes after it ends.",
        403,
      );
    }

    return jsonOk({
      status: result.status,
      checkIn: serializeCheckIn(result.checkIn),
    });
  } catch (error) {
    if (isNextRedirect(error)) throw error;
    const authResponse = authErrorResponse(error);
    if (authResponse) return authResponse;
    throw error;
  }
}
