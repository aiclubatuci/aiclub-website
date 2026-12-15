import { NextResponse } from "next/server";

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

/** Placeholder responses until Neon Auth + public schema are wired. */
export function notImplemented(feature: string) {
  return jsonError(`${feature} is not implemented yet.`, 501);
}
