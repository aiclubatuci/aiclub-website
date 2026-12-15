import * as meetingsController from "@/server/controllers/meetingsController";

export async function GET(req: Request) {
  return meetingsController.list(req);
}
