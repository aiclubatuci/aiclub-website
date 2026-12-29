import * as sessionController from "@/server/controllers/sessionController";

export async function GET() {
  return sessionController.get();
}
