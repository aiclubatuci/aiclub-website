import { notImplemented } from "@/server/lib/http";

export async function createMeeting(_req: Request) {
  return notImplemented("POST /api/officer/meetings");
}

export async function getRoster(_req: Request, _meetingId: string) {
  return notImplemented("GET /api/officer/meetings/[id]/roster");
}

export async function manualCheckIn(_req: Request, _meetingId: string) {
  return notImplemented("POST /api/officer/meetings/[id]/check-in");
}

export async function undoCheckIn(_req: Request, _meetingId: string) {
  return notImplemented("DELETE /api/officer/meetings/[id]/check-in");
}
