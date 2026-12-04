/**
 * Validate a post-auth redirect target. Only same-site relative paths pass
 * (blocks "//evil.com", "/\evil.com" and absolute URLs); anything else returns null.
 */
export function safeNext(raw: string | null | undefined): string | null {
  if (!raw) return null;
  return raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/\\") ? raw : null;
}

/** Signup link for a believer that brings them back to `path` afterwards. */
export function believerSignupHref(path: string): string {
  return `/auth/signup?role=believer&next=${encodeURIComponent(path)}`;
}
