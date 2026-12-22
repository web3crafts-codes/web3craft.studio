"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function AdminMfaPage() {
  const router = useRouter();
  const [code, setCode] = React.useState("");
  const [factorId, setFactorId] = React.useState<string | null>(null);
  const [qrSvg, setQrSvg] = React.useState<string | null>(null);
  const [secret, setSecret] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    let mounted = true;
    async function initMfa() {
      try {
        const supabase = createSupabaseBrowserClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          if (mounted) setError("No active session found. Please sign in first.");
          return;
        }

        const { data: factors, error: listErr } =
          await supabase.auth.mfa.listFactors();
        if (listErr) {
          if (mounted) setError(listErr.message);
          return;
        }

        const verifiedTotp = factors?.totp.find((f) => f.status === "verified");
        if (verifiedTotp) {
          if (mounted) setFactorId(verifiedTotp.id);
          return;
        }

        // Remove stale unverified TOTP factors so re-enrollment succeeds cleanly
        const unverified = (factors?.all ?? []).filter(
          (f) => f.factor_type === "totp" && f.status === "unverified"
        );
        for (const f of unverified) {
          await supabase.auth.mfa.unenroll({ factorId: f.id });
        }

        const { data: enrolled, error: enrollError } =
          await supabase.auth.mfa.enroll({
            factorType: "totp",
            friendlyName: `Web3Craft-${Date.now()}`,
          });

        if (enrollError || !enrolled) {
          if (mounted) {
            setError(
              enrollError?.message ??
                "Unable to enroll TOTP MFA. Ensure TOTP MFA is enabled in Supabase Authentication settings."
            );
          }
          return;
        }
        if (mounted) {
          setFactorId(enrolled.id);
          setQrSvg(enrolled.totp.qr_code);
          setSecret(enrolled.totp.secret);
        }
      } catch {
        if (mounted) setError("Unable to initialize MFA challenge.");
      }
    }
    initMfa();
    return () => {
      mounted = false;
    };
  }, []);

  async function onVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d{6}$/.test(code.trim())) {
      setError("Enter a valid 6-digit authenticator code.");
      return;
    }
    if (!factorId) {
      setError("No MFA factor initialized. Please sign in again.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: verifyError } =
        await supabase.auth.mfa.challengeAndVerify({
          factorId,
          code: code.trim(),
        });

      if (verifyError) {
        setError(verifyError.message || "Invalid authenticator code. Please try again.");
        return;
      }

      router.push("/admin/dashboard");
    } catch {
      setError("Unable to verify MFA code.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onVerify} noValidate className="space-y-4">
      <div className="flex items-center gap-2 text-forest">
        <ShieldCheck className="h-5 w-5" />
        <h1 className="text-xl font-extrabold text-ink">MFA Verification (AAL2)</h1>
      </div>
      <p className="text-xs text-muted">
        All privileged admin routes and RLS policies require active staff status
        and MFA Assurance Level 2.
      </p>

      {qrSvg && (
        <div className="rounded-[10px] border border-border-subtle bg-ivory p-4 text-center">
          <p className="mb-2 text-xs font-semibold text-ink">
            Scan this QR code with your Authenticator app, then enter the 6-digit code:
          </p>
          <img
            src={qrSvg}
            alt="TOTP MFA Enrollment QR Code"
            className="mx-auto h-40 w-40 rounded bg-white p-2"
          />
          {secret && (
            <p className="mt-2 break-all font-mono text-[11px] text-muted">
              Manual key: <span className="font-bold text-ink">{secret}</span>
            </p>
          )}
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
          {error}{" "}
          <Link href="/admin/login" className="font-bold underline">
            Sign in
          </Link>
        </div>
      )}

      <div>
        <label htmlFor="mfa-code" className="block text-xs font-bold text-ink">
          6-Digit TOTP Code
        </label>
        <input
          id="mfa-code"
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="000000"
          className="mt-1 h-11 w-full rounded-[8px] border border-border-subtle bg-ivory px-3 text-center text-lg font-bold tracking-[0.35em] focus:border-forest focus:bg-white focus:outline-none"
        />
      </div>

      <Button type="submit" variant="primary" disabled={loading || !factorId} className="w-full">
        {loading ? "Verifying..." : "Verify & Open Dashboard"}
      </Button>
    </form>
  );
}
