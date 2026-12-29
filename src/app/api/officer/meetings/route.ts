import * as officerController from "@/server/controllers/officerController";

export async function GET(req: Request) {
  return officerController.listMeetings(req);
}

export async function POST(req: Request) {
  return officerController.createMeeting(req);
}
