import { redirect } from "next/navigation";
import {
  AuthRequiredError,
  OfficerRequiredError,
  requireOfficer,
} from "@/server/lib/auth";
import type { SessionUser } from "@/server/types";

export async function requireOfficerPage(
  redirectTo: string,
): Promise<SessionUser | "forbidden"> {
  try {
    return await requireOfficer();
  } catch (error) {
    if (error instanceof AuthRequiredError) {
      redirect(`/auth/sign-in?redirectTo=${encodeURIComponent(redirectTo)}`);
    }
    if (error instanceof OfficerRequiredError) {
      return "forbidden";
    }
    throw error;
  }
}
