import * as checkInController from "@/server/controllers/checkInController";

export async function POST(req: Request) {
  return checkInController.create(req);
}
