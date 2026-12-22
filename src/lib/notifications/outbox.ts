import { Resend } from "resend";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabasePrivilegedClient } from "@/lib/supabase/admin";

interface OutboxPayload {
  enquiryId?: string;
  recipientEmail?: string;
  name?: string;
  subject?: string;
  message?: string;
}

/**
 * Drains up to 10 pending outbox items via Resend with exponential backoff on failure.
 * Email failures never lose enquiries because rows remain in `outbox` for retry.
 */
export async function drainOutboxBatch(onlyEnquiryId?: string): Promise<{
  processed: number;
  sent: number;
  skippedReason?: string;
}> {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return { processed: 0, sent: 0, skippedReason: "supabase_not_configured" };
  }

  const resendKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  if (!resendKey || !fromEmail) {
    return { processed: 0, sent: 0, skippedReason: "resend_not_configured" };
  }

  const resend = new Resend(resendKey);
  const adminClient = createSupabasePrivilegedClient();

  let query = adminClient
    .from("outbox")
    .select("id, event_type, payload, attempts")
    .eq("status", "pending")
    .lte("next_attempt_at", new Date().toISOString())
    .order("created_at", { ascending: true })
    .limit(10);

  if (onlyEnquiryId) {
    query = query.eq("payload->>enquiryId", onlyEnquiryId);
  }

  const { data: items, error } = await query;

  if (error || !items) {
    return { processed: 0, sent: 0, skippedReason: "outbox_read_failed" };
  }

  let sentCount = 0;
  for (const item of items) {
    const payload = (item.payload ?? {}) as OutboxPayload;
    try {
      if (item.event_type === "enquiry.customer_receipt" && payload.recipientEmail) {
        await resend.emails.send({
          from: fromEmail,
          to: payload.recipientEmail,
          subject: "Your enquiry is submitted — Web3Craft",
          text: [
            `Hi ${payload.name ?? "there"},`,
            "",
            "Your enquiry has been submitted. We have received your details—please wait while our team reviews them, and we will contact you soon.",
            "",
            `Reference ID: ${payload.enquiryId ?? item.id}`,
            "",
            "— Web3Craft Team",
          ].join("\n"),
        });
      } else if (item.event_type === "enquiry.admin_alert") {
        const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
        if (adminEmail) {
          await resend.emails.send({
            from: fromEmail,
            to: adminEmail,
            subject: `[Web3Craft] New enquiry from ${payload.name ?? "Visitor"}`,
            text: `A new enquiry (${payload.enquiryId ?? item.id}) was submitted. Open /admin/enquiries on the dashboard to review it.`,
          });
        }
      } else if (item.event_type === "client.project_update" && payload.recipientEmail) {
        await resend.emails.send({
          from: fromEmail,
          to: payload.recipientEmail,
          subject: payload.subject ?? "Project Update — Web3Craft",
          text: payload.message ?? "",
        });
      }

      await adminClient
        .from("outbox")
        .update({ status: "sent", attempts: item.attempts + 1 })
        .eq("id", item.id);
      sentCount += 1;
    } catch (err) {
      const nextAttempts = item.attempts + 1;
      const backoffMs = Math.min(60 * 60 * 1000, 2 ** nextAttempts * 30 * 1000);
      await adminClient
        .from("outbox")
        .update({
          status: nextAttempts >= 5 ? "dead_letter" : "pending",
          attempts: nextAttempts,
          next_attempt_at: new Date(Date.now() + backoffMs).toISOString(),
          last_error: err instanceof Error ? err.message.slice(0, 200) : "Send error",
        })
        .eq("id", item.id);
    }
  }

  return { processed: items.length, sent: sentCount };
}
