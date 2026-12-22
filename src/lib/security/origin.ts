import crypto from "node:crypto";

/**
 * CSRF / Origin check for cookie-authenticated state-changing requests.
 */
export function assertSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;
  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host === host;
  } catch {
    return false;
  }
}

export function hashRateLimitKey(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}
