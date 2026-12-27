/** Returns the path only if it stays inside this site. */
export function safeInternalPath(value: unknown): string | null {
  if (typeof value !== "string" || !value.startsWith("/")) return null;
  // Browsers read both "//host" and "/\host" as another site, and drop tabs and newlines first.
  return /^\/[/\\]/.test(value.replace(/[\t\n\r]/g, "")) ? null : value;
}
