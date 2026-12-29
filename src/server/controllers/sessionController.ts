import { requireUser } from "@/server/lib/auth";
import {
  authErrorResponse,
  isNextRedirect,
} from "@/server/lib/errors";
import { jsonOk } from "@/server/lib/http";

export async function get() {
  try {
    const user = await requireUser();
    return jsonOk({
      id: user.id,
      email: user.email,
      name: user.name,
      ucinetid: user.ucinetid,
      isOfficer: user.isOfficer,
    });
  } catch (error) {
    if (isNextRedirect(error)) throw error;
    const authResponse = authErrorResponse(error);
    if (authResponse) return authResponse;
    throw error;
  }
}
