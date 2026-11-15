/**
 * Accept only same-origin relative paths for `?next=` redirects, so the parameter
 * can't become an open redirect. Shared by Server Actions, pages and the auth form.
 */
export function safeNext(value: unknown, fallback = "/account"): string {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return fallback;
  }
  return value;
}
