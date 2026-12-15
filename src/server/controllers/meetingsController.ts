import { notImplemented } from "@/server/lib/http";

export async function getById(_req: Request, _meetingId: string) {
  return notImplemented("GET /api/meetings/[id]");
}

export async function list(_req: Request) {
  return notImplemented("GET /api/meetings");
}
