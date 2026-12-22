"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function AcceptInvitePage() {
  const router = useRouter();
  const [initializing, setInitializing] = React.useState(true);
  const [hasSession, setHasSession] = React.useState(false);
  const [email, setEmail] = React.useState<string | null>(null);
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [isRecovery, setIsRecovery] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [status, setStatus] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    let mounted = true;

    async function bootstrapSession() {
      try {
        const supabase = createSupabaseBrowserClient();
        const url = new URL(window.location.href);
        const mode = url.searchParams.get("mode");
        const hashParams = new URLSearchParams(
          window.location.hash.startsWith("#")
            ? window.location.hash.slice(1)
            : ""
        );
        const hashType = hashParams.get("type");
        if (mounted && (mode === "recovery" || hashType === "recovery")) {
          setIsRecovery(true);
        }

        const hashError =
          hashParams.get("error_description") ?? url.searchParams.get("error_description");
        if (hashError) {
          if (mounted) {
            setError(hashError);
            setInitializing(false);
          }
          return;
        }

        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");
        const code = url.searchParams.get("code");
        const tokenHash = url.searchParams.get("token_hash");
        const otpType = url.searchParams.get("type");

        if (accessToken && refreshToken) {
          const { error: sessionErr } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          // Clear sensitive tokens from browser address bar
          window.history.replaceState(
            null,
            "",
            window.location.pathname + window.location.search
          );
          if (sessionErr) {
            if (mounted) {
              setError(sessionErr.message);
              setInitializing(false);
            }
            return;
          }
        } else if (code) {
          const { error: exchangeErr } =
            await supabase.auth.exchangeCodeForSession(code);
          if (exchangeErr) {
            if (mounted) {
              setError(exchangeErr.message);
              setInitializing(false);
            }
            return;
          }
        } else if (
          tokenHash &&
          (otpType === "invite" || otpType === "recovery" || otpType === "email")
        ) {
          const { error: otpErr } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: otpType,
          });
          if (otpErr) {
            if (mounted) {
              setError(otpErr.message);
              setInitializing(false);
            }
            return;
          }
        }

        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!mounted) return;
        if (!user) {
          setError(
            "Invitation or reset link is missing or expired. Please request a new invite or use Forgot Password."
          );
          setHasSession(false);
        } else {
          setHasSession(true);
          setEmail(user.email ?? null);
        }
      } catch {
        if (mounted) {
          setError("Unable to verify invitation link. Check Supabase configuration.");
        }
      } finally {
        if (mounted) setInitializing(false);
      }
    }

    bootstrapSession();
    return () => {
      mounted = false;
    };
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 12) {
      setError("Password must be at least 12 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: updateErr } = await supabase.auth.updateUser({
        password,
      });

      if (updateErr) {
        setError(updateErr.message);
        return;
      }

      setStatus("Password saved — redirecting to MFA verification...");
      router.push("/admin/mfa");
    } catch {
      setError("Unable to save password. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="flex items-center gap-2 text-forest">
        <UserPlus className="h-5 w-5" />
        <h1 className="text-xl font-extrabold text-ink">
          {isRecovery ? "Set New Password" : "Accept Staff Invitation"}
        </h1>
      </div>
      <p className="text-xs text-muted">
        {email
          ? `Setting password for ${email}. After saving, you will complete MFA (2FA) to open the Admin Panel.`
          : "Set your staff password (minimum 12 characters) and enroll MFA to activate your account."}
      </p>

      {error && (
        <div
          role="alert"
          className="rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
        >
          {error}
        </div>
      )}

      {status && (
        <div
          role="status"
          className="rounded-[8px] border border-[#BEE0CE] bg-mint px-3 py-2 text-xs font-semibold text-deep-green"
        >
          {status}
        </div>
      )}

      {initializing ? (
        <p className="text-xs text-muted">Verifying your invitation link...</p>
      ) : hasSession ? (
        <>
          <div>
            <label htmlFor="inv-pw" className="block text-xs font-bold text-ink">
              New Password
            </label>
            <input
              id="inv-pw"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={12}
              placeholder="Minimum 12 characters"
              className="mt-1 h-10 w-full rounded-[8px] border border-border-subtle bg-ivory px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="inv-pw-confirm"
              className="block text-xs font-bold text-ink"
            >
              Confirm Password
            </label>
            <input
              id="inv-pw-confirm"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={12}
              placeholder="Re-enter your password"
              className="mt-1 h-10 w-full rounded-[8px] border border-border-subtle bg-ivory px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            disabled={submitting}
            className="w-full"
          >
            {submitting
              ? "Saving Password..."
              : isRecovery
                ? "Save Password & Continue to MFA"
                : "Activate Account & Enroll MFA"}
          </Button>
        </>
      ) : (
        <div className="space-y-2 text-center">
          <Link
            href="/admin/reset-password"
            className="block text-xs font-semibold text-forest hover:underline"
          >
            Request a Password Reset Link
          </Link>
          <Link
            href="/admin/login"
            className="block text-xs font-semibold text-muted hover:underline"
          >
            Back to Sign In
          </Link>
        </div>
      )}
    </form>
  );
}
