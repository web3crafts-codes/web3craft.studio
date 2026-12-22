"use client";

import * as React from "react";
import { CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TurnstileWidget } from "@/components/public/turnstile-widget";

export function ContactForm() {
  const [submitted, setSubmitted] = React.useState<{
    receiptId: string;
    mode?: string;
  } | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [turnstileToken, setTurnstileToken] = React.useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const company = String(form.get("company") ?? "").trim();
    const phone = String(form.get("phone") ?? "").trim();
    const message = String(form.get("message") ?? "").trim();
    const consent = form.get("consent") === "on";

    if (name.length < 2 || !email.includes("@") || message.length < 10 || !consent) {
      setError(
        "Please provide your name, a valid email, a message of at least 10 characters, and confirm the privacy notice."
      );
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/public/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          company,
          phone,
          brief: message,
          source: "contact",
          consent: true,
          idempotencyKey: crypto.randomUUID(),
          ...(turnstileToken ? { turnstileToken } : {}),
        }),
      });
      const json = (await res.json()) as {
        data?: { receiptId: string; mode?: string };
        error?: { message?: string };
      };
      if (!res.ok || !json.data) {
        setError(json.error?.message ?? "Unable to submit message.");
        return;
      }
      setSubmitted(json.data);
    } catch {
      setError("Network error while submitting message.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-[16px] border border-[#BBD5C6] bg-mint/60 p-8 text-center"
      >
        <CheckCircle2 className="mx-auto h-10 w-10 text-forest" />
        <h2 className="mt-3 text-xl font-extrabold text-ink">
          Message received
        </h2>
        <p className="mt-2 text-sm text-muted">
          Receipt ID: <strong className="text-ink">{submitted.receiptId}</strong>
          {submitted.mode === "dev-mock"
            ? " (dev-mock mode — configure .env.local for live Supabase persistence)."
            : "."}
        </p>
        <Button
          variant="secondary"
          size="sm"
          className="mt-5"
          onClick={() => setSubmitted(null)}
        >
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 rounded-[16px] border border-border-subtle bg-white p-6 shadow-card sm:p-8"
    >
      <div className="rounded-[10px] border border-amber/40 bg-[#FDF5E4] px-3.5 py-2.5 text-xs font-medium text-[#6B4606]">
        Phase 1 UI Prototype: form validates locally and shows a mock receipt.
        Backend submission will be wired in Phase 3.
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="block text-sm font-semibold text-ink">
            Name <span className="text-forest">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            maxLength={100}
            className="mt-1.5 h-11 w-full rounded-[8px] border border-border-subtle bg-ivory px-3.5 text-sm text-ink focus:border-forest focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="block text-sm font-semibold text-ink">
            Email <span className="text-forest">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            maxLength={254}
            className="mt-1.5 h-11 w-full rounded-[8px] border border-border-subtle bg-ivory px-3.5 text-sm text-ink focus:border-forest focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-company" className="block text-sm font-semibold text-ink">
            Company (optional)
          </label>
          <input
            id="contact-company"
            name="company"
            type="text"
            maxLength={150}
            className="mt-1.5 h-11 w-full rounded-[8px] border border-border-subtle bg-ivory px-3.5 text-sm text-ink focus:border-forest focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="contact-phone" className="block text-sm font-semibold text-ink">
            Phone (optional)
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            maxLength={30}
            className="mt-1.5 h-11 w-full rounded-[8px] border border-border-subtle bg-ivory px-3.5 text-sm text-ink focus:border-forest focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-sm font-semibold text-ink">
          Message <span className="text-forest">*</span>
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          required
          maxLength={5000}
          className="mt-1.5 w-full rounded-[8px] border border-border-subtle bg-ivory p-3.5 text-sm text-ink focus:border-forest focus:bg-white focus:outline-none"
        />
      </div>

      <label className="flex items-start gap-2.5 text-xs text-muted cursor-pointer">
        <input
          type="checkbox"
          name="consent"
          required
          className="mt-0.5 h-4 w-4 accent-forest"
        />
        <span>
          I acknowledge the Privacy Policy notice (pending final legal review).
        </span>
      </label>

      <TurnstileWidget onToken={setTurnstileToken} />

      <Button type="submit" variant="primary" size="lg" disabled={submitting} className="w-full sm:w-auto">
        {submitting ? "Sending..." : "Send Message"}
        <Send aria-hidden="true" className="h-4 w-4" />
      </Button>
    </form>
  );
}
