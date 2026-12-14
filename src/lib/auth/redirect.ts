/**
 * Same-origin relative path only. Rejects protocol-relative and absolute URLs.
 */
export function getSafeRedirectTo(
  redirectTo: string | null | undefined,
  fallback = "/",
): string {
  if (!redirectTo) return fallback;
  const value = redirectTo.trim();
  if (!value.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }
  return value;
}
