import { notImplemented } from "@/server/lib/http";

export async function create(_req: Request) {
  // Flow: requireUser → parse meetingId → selfCheckIn → JSON
  return notImplemented("POST /api/check-in");
}
