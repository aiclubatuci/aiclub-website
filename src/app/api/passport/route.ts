import * as passportController from "@/server/controllers/passportController";

export async function GET(req: Request) {
  return passportController.get(req);
}
