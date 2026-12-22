import { apiError, ok } from "@/lib/security/http";
import { drainOutboxBatch } from "@/lib/notifications/outbox";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const expectedSecret = process.env.INTERNAL_CRON_SECRET;
  const providedSecret = request.headers.get("x-internal-cron-secret");

  if (!expectedSecret || providedSecret !== expectedSecret) {
    return apiError(401, "UNAUTHORIZED", "Invalid scheduler credentials.");
  }

  const result = await drainOutboxBatch();
  if (result.skippedReason === "supabase_not_configured") {
    return apiError(503, "NOT_CONFIGURED", "Supabase service environment not configured.");
  }
  if (result.skippedReason === "resend_not_configured") {
    return apiError(503, "RESEND_NOT_CONFIGURED", "RESEND_API_KEY or RESEND_FROM_EMAIL is not configured.");
  }

  return ok({ processed: result.processed, sent: result.sent });
}
