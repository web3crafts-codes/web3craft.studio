import type { Metadata } from "next";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Draft privacy policy structure for Web3Craft — pending legal review.",
};

export default function PrivacyPage() {
  return (
    <section className="py-10 sm:py-12">
      <Container className="max-w-[820px]">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]} />
        <Eyebrow>Legal — Pending Review</Eyebrow>
        <h1 className="mt-3 text-3xl font-extrabold text-ink sm:text-[40px]">
          Privacy Policy
        </h1>
        <div className="mt-6 rounded-[12px] border border-amber/40 bg-[#FDF5E4] p-4 text-sm text-[#6B4606]">
          Placeholder structure only. Final data collection, retention windows,
          processors, rights, and contact details require legal review prior to
          production launch.
        </div>
        <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted">
          <section>
            <h2 className="text-lg font-bold text-ink">1. Data We Collect</h2>
            <p className="mt-2">
              In production, Web3Craft will collect only the minimal information
              you voluntarily submit through contact and project enquiry forms.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-bold text-ink">2. Purpose & Retention</h2>
            <p className="mt-2">
              Enquiry details are used solely to review and respond to your
              request. Retention periods will be documented before launch.
            </p>
          </section>
        </div>
      </Container>
    </section>
  );
}
