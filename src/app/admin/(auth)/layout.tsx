import Link from "next/link";
import { BrandLogo } from "@/components/public/brand-logo";
import { NonProdBanner } from "@/components/admin/admin-ui";

export default function AdminAuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F7F5] px-4 py-10">
      <div className="mb-6 flex flex-col items-center gap-3">
        <BrandLogo />
        <span className="rounded-full border border-border-subtle bg-white px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-muted">
          Staff Portal Prototype
        </span>
      </div>
      <div className="w-full max-w-[440px] space-y-4">
        <NonProdBanner />
        <div className="rounded-[16px] border border-border-subtle bg-white p-6 shadow-card sm:p-8">
          {children}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-muted">
          <Link href="/admin/login" className="hover:text-forest">Login</Link>
          <Link href="/admin/mfa" className="hover:text-forest">MFA Challenge</Link>
          <Link href="/admin/accept-invite" className="hover:text-forest">Accept Invite</Link>
          <Link href="/admin/reset-password" className="hover:text-forest">Reset Password</Link>
          <Link href="/admin/dashboard" className="font-semibold text-forest">Dashboard →</Link>
        </div>
      </div>
    </div>
  );
}
