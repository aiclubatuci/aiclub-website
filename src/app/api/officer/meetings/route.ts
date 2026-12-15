import * as officerController from "@/server/controllers/officerController";

export async function POST(req: Request) {
  return officerController.createMeeting(req);
}
