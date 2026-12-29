import { NextResponse } from "next/server";
import {
  AuthRequiredError,
  OfficerRequiredError,
} from "@/server/lib/auth";
import { jsonError } from "@/server/lib/http";

export function isNextRedirect(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof (error as { digest?: unknown }).digest === "string" &&
    (error as { digest: string }).digest.startsWith("NEXT_REDIRECT")
  );
}

/** Map auth failures to JSON. Re-throw Next.js redirects and unknown errors. */
export function authErrorResponse(error: unknown): NextResponse | null {
  if (error instanceof AuthRequiredError) {
    return jsonError(error.message, error.status);
  }
  if (error instanceof OfficerRequiredError) {
    return jsonError(error.message, error.status);
  }
  return null;
}

export async function readJsonBody(
  req: Request,
): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return null;
    }
    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );
}
