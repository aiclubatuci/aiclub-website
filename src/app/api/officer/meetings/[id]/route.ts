import * as officerController from "@/server/controllers/officerController";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: Request, context: RouteContext) {
  const { id } = await context.params;
  return officerController.getOfficerMeeting(req, id);
}

export async function PATCH(req: Request, context: RouteContext) {
  const { id } = await context.params;
  return officerController.updateMeeting(req, id);
}
