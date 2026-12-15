import * as officerController from "@/server/controllers/officerController";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: Request, context: RouteContext) {
  const { id } = await context.params;
  return officerController.manualCheckIn(req, id);
}

export async function DELETE(req: Request, context: RouteContext) {
  const { id } = await context.params;
  return officerController.undoCheckIn(req, id);
}
