import { notImplemented } from "@/server/lib/http";

export async function get(_req: Request) {
  // Flow: requireUser → term_id from query → getPassport → JSON
  return notImplemented("GET /api/passport");
}
