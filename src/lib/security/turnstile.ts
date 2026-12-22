/**
 * Server-side Cloudflare Turnstile verification.
 * When TURNSTILE_SECRET_KEY is configured, verifies the token against Cloudflare's siteverify API.
 */
export async function verifyTurnstileToken(
  token: string | undefined,
  remoteIp?: string
): Promise<{ success: boolean; reason?: string }> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    // Only allow bypass when Turnstile secret is not configured in local dev.
    if (process.env.NODE_ENV === "production") {
      return { success: false, reason: "Turnstile secret is not configured." };
    }
    return { success: true };
  }

  if (!token) {
    return { success: false, reason: "Missing bot verification token." };
  }

  try {
    const body = new URLSearchParams({
      secret,
      response: token,
      ...(remoteIp ? { remoteip: remoteIp } : {}),
    });

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
      }
    );

    const data = (await res.json()) as { success?: boolean };
    return { success: Boolean(data.success) };
  } catch {
    return { success: false, reason: "Unable to verify bot check." };
  }
}
