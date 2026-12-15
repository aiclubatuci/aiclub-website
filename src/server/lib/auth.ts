import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { ensureProfile } from "@/server/models/profiles";
import { isOfficerEmail } from "@/server/models/officers";
import type { SessionUser } from "@/server/types";

export class AuthRequiredError extends Error {
  readonly status = 401;

  constructor(message = "Authentication required.") {
    super(message);
    this.name = "AuthRequiredError";
  }
}

export class OfficerRequiredError extends Error {
  readonly status = 403;

  constructor(message = "Officer access required.") {
    super(message);
    this.name = "OfficerRequiredError";
  }
}

/**
 * Session helpers for Neon Auth (neon_auth."user").
 * Officer status is a lookup on public.officers by lowercase @uci.edu email,
 * not a role column on profiles.
 */
export async function requireUser(): Promise<SessionUser> {
  const { data: session } = await auth.getSession();
  const user = session?.user;

  if (!user?.id || !user.email) {
    throw new AuthRequiredError();
  }

  const email = normalizeUciEmail(user.email);

  if (!isUciEmail(email)) {
    await auth.signOut();
    redirect("/auth/sign-in?error=uci_only");
  }

  const ucinetid = email.slice(0, -"@uci.edu".length);
  const profile = await ensureProfile({
    userId: user.id,
    ucinetid,
  });

  const isOfficer = await isOfficerEmail(email);

  return {
    id: user.id,
    email,
    name: user.name ?? null,
    imageUrl: user.image ?? null,
    ucinetid: profile.ucinetid,
    isOfficer,
  };
}

export async function requireOfficer(): Promise<SessionUser> {
  const user = await requireUser();
  if (!user.isOfficer) {
    throw new OfficerRequiredError();
  }
  return user;
}

/** Canonical form for officers / Google→Shibboleth: lowercase *@uci.edu */
export function normalizeUciEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isUciEmail(email: string): boolean {
  return normalizeUciEmail(email).endsWith("@uci.edu");
}
