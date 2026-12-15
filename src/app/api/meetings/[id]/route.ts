import * as meetingsController from "@/server/controllers/meetingsController";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: Request, context: RouteContext) {
  const { id } = await context.params;
  return meetingsController.getById(req, id);
}
