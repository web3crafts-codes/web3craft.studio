"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    if (!email.includes("@") || password.length < 8) {
      setError("Invalid credentials.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        // Generic error message to prevent account enumeration
        setError("Invalid credentials or inactive staff account.");
        return;
      }

      const { data: aalData } =
        await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aalData?.currentLevel === "aal2") {
        router.push("/admin/dashboard");
      } else {
        router.push("/admin/mfa");
      }
    } catch {
      setError("Unable to sign in. Check Supabase configuration.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="flex items-center gap-2 text-forest">
        <Lock className="h-5 w-5" />
        <h1 className="text-xl font-extrabold text-ink">Staff Sign In</h1>
      </div>
      <p className="text-xs text-muted">
        Authenticated via Supabase Auth + mandatory MFA AAL2.
      </p>

      {error && (
        <div role="alert" className="rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="login-email" className="block text-xs font-bold text-ink">
          Staff Email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          required
          placeholder="staff@yourdomain.com"
          className="mt-1 h-10 w-full rounded-[8px] border border-border-subtle bg-ivory px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="login-pw" className="block text-xs font-bold text-ink">
            Password
          </label>
          <Link href="/admin/reset-password" className="text-xs font-semibold text-forest hover:underline">
            Forgot password?
          </Link>
        </div>
        <input
          id="login-pw"
          name="password"
          type="password"
          required
          className="mt-1 h-10 w-full rounded-[8px] border border-border-subtle bg-ivory px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
        />
      </div>

      <Button type="submit" variant="primary" disabled={loading} className="w-full">
        {loading ? "Signing in..." : "Continue to MFA Challenge"}
      </Button>
    </form>
  );
}
