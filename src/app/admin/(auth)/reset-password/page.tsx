"use client";

import * as React from "react";
import Link from "next/link";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function ResetPasswordPage() {
  const [email, setEmail] = React.useState("");
  const [sent, setSent] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const redirectTo = `${window.location.origin}/admin/accept-invite?mode=recovery`;
      await supabase.auth.resetPasswordForEmail(trimmed, { redirectTo });
      // Always show generic confirmation to prevent account enumeration
      setSent(true);
    } catch {
      setError("Unable to send reset request. Check Supabase configuration.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="flex items-center gap-2 text-forest">
        <KeyRound className="h-5 w-5" />
        <h1 className="text-xl font-extrabold text-ink">Reset Password</h1>
      </div>
      <p className="text-xs text-muted">
        Enter your staff email to receive a password setup / recovery link via
        Supabase Auth.
      </p>

      {error && (
        <div
          role="alert"
          className="rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
        >
          {error}
        </div>
      )}

      {sent ? (
        <div
          role="status"
          className="rounded-[8px] border border-[#BEE0CE] bg-mint p-3 text-xs text-deep-green"
        >
          If an active staff account matches that email, recovery instructions
          have been sent. Click the link in your email to set your password and
          complete MFA.
        </div>
      ) : (
        <>
          <div>
            <label htmlFor="reset-email" className="block text-xs font-bold text-ink">
              Staff Email
            </label>
            <input
              id="reset-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="staff@yourdomain.com"
              className="mt-1 h-10 w-full rounded-[8px] border border-border-subtle bg-ivory px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
            />
          </div>
          <Button
            type="submit"
            variant="primary"
            disabled={loading}
            className="w-full"
          >
            {loading ? "Sending Reset Link..." : "Request Reset Link"}
          </Button>
        </>
      )}

      <div className="text-center">
        <Link href="/admin/login" className="text-xs font-semibold text-forest hover:underline">
          Back to Sign In
        </Link>
      </div>
    </form>
  );
}
