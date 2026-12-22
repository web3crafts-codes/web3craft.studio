import type { Metadata } from "next";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Draft terms of service structure for Web3Craft — pending legal review.",
};

export default function TermsPage() {
  return (
    <section className="py-10 sm:py-12">
      <Container className="max-w-[820px]">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Terms" }]} />
        <Eyebrow>Legal — Pending Review</Eyebrow>
        <h1 className="mt-3 text-3xl font-extrabold text-ink sm:text-[40px]">
          Terms of Service
        </h1>
        <div className="mt-6 rounded-[12px] border border-amber/40 bg-[#FDF5E4] p-4 text-sm text-[#6B4606]">
          Placeholder structure only. Final agency terms, IP ownership, scope
          rules, and liability language require legal review prior to launch.
        </div>
        <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted">
          <section>
            <h2 className="text-lg font-bold text-ink">1. Website Scope</h2>
            <p className="mt-2">
              Information on this site provides an overview of Web3Craft
              services and does not constitute a binding service agreement.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-bold text-ink">2. Project Engagements</h2>
            <p className="mt-2">
              All client engagements are governed by separate written statements
              of work approved by both parties.
            </p>
          </section>
        </div>
      </Container>
    </section>
  );
}
