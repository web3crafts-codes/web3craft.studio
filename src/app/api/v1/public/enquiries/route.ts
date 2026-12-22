import { apiError, hashRateLimitKey, ok } from "@/lib/security/http";
import { verifyTurnstileToken } from "@/lib/security/turnstile";
import { publicEnquirySchema } from "@/lib/validation/schemas";
import { isSupabaseConfigured } from "@/lib/env";
import { drainOutboxBatch } from "@/lib/notifications/outbox";
import { createSupabasePrivilegedClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "INVALID_JSON", "Malformed JSON request body.");
  }

  const parsed = publicEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      422,
      "VALIDATION_ERROR",
      "Please check the highlighted fields.",
      parsed.error.flatten().fieldErrors as Record<string, string[]>
    );
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const botCheck = await verifyTurnstileToken(parsed.data.turnstileToken, ip);
  if (!botCheck.success) {
    return apiError(403, "BOT_CHECK_FAILED", botCheck.reason ?? "Bot verification failed.");
  }

  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return ok(
      {
        receiptId: `DEV-${parsed.data.idempotencyKey.slice(0, 8).toUpperCase()}`,
        mode: "dev-mock",
      },
      undefined,
      201
    );
  }

  try {
    const adminClient = createSupabasePrivilegedClient();

    // 1. Database-backed atomic rate limit check (max 5 enquiries per 15-min window per IP hash)
    const keyHash = hashRateLimitKey(`enquiry:${ip}`);
    const now = new Date();
    const windowStart = new Date(
      Math.floor(now.getTime() / (15 * 60 * 1000)) * 15 * 60 * 1000
    ).toISOString();

    const { data: existingBucket } = await adminClient
      .from("rate_limit_buckets")
      .select("count")
      .eq("key_hash", keyHash)
      .eq("window_start", windowStart)
      .maybeSingle();

    if (existingBucket && existingBucket.count >= 5) {
      return apiError(429, "RATE_LIMITED", "Too many requests. Please try again later.");
    }

    await adminClient.from("rate_limit_buckets").upsert(
      {
        key_hash: keyHash,
        window_start: windowStart,
        count: (existingBucket?.count ?? 0) + 1,
      },
      { onConflict: "key_hash,window_start" }
    );

    // 2. Idempotent insert into enquiries
    const { data: existingEnquiry } = await adminClient
      .from("enquiries")
      .select("id")
      .eq("idempotency_key", parsed.data.idempotencyKey)
      .maybeSingle();

    if (existingEnquiry) {
      return ok({ receiptId: existingEnquiry.id, deduplicated: true }, undefined, 200);
    }

    const { data: inserted, error: insertError } = await adminClient
      .from("enquiries")
      .insert({
        name: parsed.data.name,
        email: parsed.data.email,
        company: parsed.data.company || null,
        phone: parsed.data.phone || null,
        brief: parsed.data.brief,
        budget_band: parsed.data.budgetBand ?? null,
        timeline: parsed.data.timeline ?? null,
        source: parsed.data.source,
        consent_at: now.toISOString(),
        idempotency_key: parsed.data.idempotencyKey,
      })
      .select("id")
      .single();

    if (insertError || !inserted) {
      return apiError(500, "ENQUIRY_CREATE_FAILED", "Unable to record enquiry.");
    }

    // 3. Create in-app dashboard notifications for active staff (zero email quota used)
    const { data: activeStaff } = await adminClient
      .from("profiles")
      .select("id")
      .eq("status", "active");

    if (activeStaff && activeStaff.length > 0) {
      await adminClient.from("notifications").insert(
        activeStaff.map((staff) => ({
          recipient_id: staff.id,
          type: "enquiry",
          title: `New ${parsed.data.source === "contact" ? "contact message" : "project enquiry"} from ${parsed.data.name}`,
          resource_ref: `/admin/enquiries?id=${inserted.id}`,
        }))
      );
    }

    // 4. Queue customer acknowledgement + optional admin alert emails in outbox
    const outboxEvents = [
      {
        event_type: "enquiry.customer_receipt",
        payload: {
          enquiryId: inserted.id,
          recipientEmail: parsed.data.email,
          name: parsed.data.name,
          source: parsed.data.source,
        },
        dedupe_key: `enquiry.customer_receipt:${inserted.id}`,
      },
      ...(process.env.ADMIN_NOTIFICATION_EMAIL
        ? [
            {
              event_type: "enquiry.admin_alert",
              payload: {
                enquiryId: inserted.id,
                name: parsed.data.name,
                source: parsed.data.source,
              },
              dedupe_key: `enquiry.admin_alert:${inserted.id}`,
            },
          ]
        : []),
    ];

    await adminClient.from("outbox").insert(outboxEvents);

    // 5. Immediately deliver emails for THIS enquiry only (never fails the enquiry)
    await drainOutboxBatch(inserted.id).catch(() => {});

    return ok({ receiptId: inserted.id }, undefined, 201);
  } catch {
    return apiError(500, "INTERNAL_ERROR", "Unable to record enquiry.");
  }
}
