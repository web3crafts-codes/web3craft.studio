"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TurnstileWidget } from "@/components/public/turnstile-widget";
import { BUDGET_BANDS, SERVICES, TIMELINE_OPTIONS } from "@/lib/mock/public-data";
import { cn } from "@/lib/utils";

export function ProjectEnquiryForm() {
  const searchParams = useSearchParams();
  const initialService = searchParams.get("service");

  const [selectedServices, setSelectedServices] = React.useState<string[]>(
    initialService ? [initialService] : []
  );
  const [submitted, setSubmitted] = React.useState<{
    receiptId: string;
    mode?: string;
  } | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [turnstileToken, setTurnstileToken] = React.useState("");

  React.useEffect(() => {
    if (initialService && !selectedServices.includes(initialService)) {
      setSelectedServices((prev) => [...prev, initialService]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialService]);

  function toggleService(slug: string) {
    setSelectedServices((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const company = String(form.get("company") ?? "").trim();
    const phone = String(form.get("phone") ?? "").trim();
    const budgetBand = String(form.get("budget") ?? "");
    const timeline = String(form.get("timeline") ?? "");
    const brief = String(form.get("brief") ?? "").trim();
    const consent = form.get("consent") === "on";

    if (name.length < 2 || !email.includes("@") || brief.length < 10 || !consent) {
      setError(
        "Please fill in your name, a valid email, a short project brief (10+ characters), and accept the privacy acknowledgement."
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
          brief,
          serviceSlugs: selectedServices,
          budgetBand,
          timeline,
          source: "start-a-project",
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
        setError(json.error?.message ?? "Unable to submit enquiry.");
        return;
      }
      setSubmitted(json.data);
    } catch {
      setError("Network error while submitting enquiry.");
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
        <h2 className="mt-3 text-2xl font-extrabold text-ink">
          Project enquiry received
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
          Submit another enquiry
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6 rounded-[18px] border border-border-subtle bg-white p-6 shadow-card sm:p-8"
    >
      <div className="rounded-[10px] border border-amber/40 bg-[#FDF5E4] px-3.5 py-2.5 text-xs font-medium text-[#6B4606]">
        Phase 1 UI Prototype: local validation and mock receipt only. Public
        file uploads are disabled in v1.
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      <div>
        <span className="block text-sm font-bold text-ink">
          Which services are you interested in?
        </span>
        <div className="mt-3 flex flex-wrap gap-2">
          {SERVICES.map((svc) => {
            const active = selectedServices.includes(svc.slug);
            return (
              <button
                key={svc.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleService(svc.slug)}
                className={cn(
                  "min-h-[38px] rounded-[8px] border px-3 text-xs font-bold transition-colors cursor-pointer",
                  active
                    ? "border-forest bg-forest text-white"
                    : "border-border-subtle bg-ivory text-ink hover:bg-mint"
                )}
              >
                {svc.title}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="enq-name" className="block text-sm font-semibold text-ink">
            Name <span className="text-forest">*</span>
          </label>
          <input
            id="enq-name"
            name="name"
            type="text"
            required
            className="mt-1.5 h-11 w-full rounded-[8px] border border-border-subtle bg-ivory px-3.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="enq-email" className="block text-sm font-semibold text-ink">
            Email <span className="text-forest">*</span>
          </label>
          <input
            id="enq-email"
            name="email"
            type="email"
            required
            className="mt-1.5 h-11 w-full rounded-[8px] border border-border-subtle bg-ivory px-3.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="enq-company" className="block text-sm font-semibold text-ink">
            Company (optional)
          </label>
          <input
            id="enq-company"
            name="company"
            type="text"
            className="mt-1.5 h-11 w-full rounded-[8px] border border-border-subtle bg-ivory px-3.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="enq-phone" className="block text-sm font-semibold text-ink">
            Phone (optional)
          </label>
          <input
            id="enq-phone"
            name="phone"
            type="tel"
            className="mt-1.5 h-11 w-full rounded-[8px] border border-border-subtle bg-ivory px-3.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="enq-budget" className="block text-sm font-semibold text-ink">
            Budget Band
          </label>
          <select
            id="enq-budget"
            name="budget"
            className="mt-1.5 h-11 w-full rounded-[8px] border border-border-subtle bg-ivory px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
          >
            {BUDGET_BANDS.map((band) => (
              <option key={band} value={band}>
                {band}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="enq-timeline" className="block text-sm font-semibold text-ink">
            Timeline
          </label>
          <select
            id="enq-timeline"
            name="timeline"
            className="mt-1.5 h-11 w-full rounded-[8px] border border-border-subtle bg-ivory px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
          >
            {TIMELINE_OPTIONS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="enq-brief" className="block text-sm font-semibold text-ink">
          Project Brief <span className="text-forest">*</span>
        </label>
        <textarea
          id="enq-brief"
          name="brief"
          rows={5}
          required
          placeholder="Tell us about your goals, current site/tools, and what success looks like..."
          className="mt-1.5 w-full rounded-[8px] border border-border-subtle bg-ivory p-3.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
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
          I acknowledge that this prototype form stores nothing live and agree
          to the Privacy Policy placeholder notice.
        </span>
      </label>

      <TurnstileWidget onToken={setTurnstileToken} />

      <Button type="submit" variant="primary" size="lg" disabled={submitting} className="w-full sm:w-auto">
        {submitting ? "Submitting..." : "Submit Project Enquiry"}
        <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
      </Button>
    </form>
  );
}
