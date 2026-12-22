import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ServicesExplorer } from "@/components/public/services-explorer";
import { CtaBanner } from "@/components/public/cta-banner";
import { INDUSTRIES } from "@/lib/mock/public-data";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Explore Web3Craft digital services across web development, AI automation, SEO/SEM, Google Business solutions, design, marketing, infrastructure, and Web3.",
};

export default function ServicesPage() {
  return (
    <>
      <section className="py-10 sm:py-12">
        <Container>
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Services" }]} />
          <div className="max-w-2xl">
            <Eyebrow>Our Services</Eyebrow>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-[42px]">
              End-to-end digital services under one roof.
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-muted sm:text-base">
              Browse capabilities by category or search for the solution your
              business needs.
            </p>
          </div>

          <div className="mt-8">
            <Suspense
              fallback={
                <div className="h-48 animate-pulse rounded-[14px] border border-border-subtle bg-white" />
              }
            >
              <ServicesExplorer />
            </Suspense>
          </div>
        </Container>
      </section>

      <section className="border-t border-border-subtle/70 bg-white/60 py-10">
        <Container>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-extrabold text-ink">Related Industries</h2>
            <Link
              href="/industries"
              className="inline-flex items-center gap-1 text-sm font-bold text-forest hover:text-deep-green"
            >
              View all <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {INDUSTRIES.map((ind) => (
              <Link
                key={ind.id}
                href={`/industries/${ind.slug}`}
                className="rounded-[12px] border border-border-subtle bg-white p-4 shadow-card transition-colors hover:border-forest/40"
              >
                <div className="text-sm font-bold text-ink">{ind.title}</div>
                <p className="mt-1 text-xs text-muted">{ind.summary}</p>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <CtaBanner />
    </>
  );
}
