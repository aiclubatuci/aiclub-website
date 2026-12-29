import * as officerController from "@/server/controllers/officerController";

export async function GET(req: Request) {
  return officerController.searchMembers(req);
}
