import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { CtaBanner } from "@/components/public/cta-banner";
import { getPublishedHomeBundle } from "@/lib/data/public-queries";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Industries",
  description: "Industries served by Web3Craft across web engineering, automation, and growth.",
};

export default async function IndustriesPage() {
  const { industries } = await getPublishedHomeBundle();

  return (
    <>
      <section className="py-10 sm:py-12">
        <Container>
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Industries" }]} />
          <Eyebrow>Industries</Eyebrow>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-[42px]">
            Built around real sector workflows.
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted">
            Explore published industries and matching digital capabilities.
          </p>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {industries.map((industry) => (
              <Link
                key={industry.id}
                href={`/industries/${industry.slug}`}
                className="group rounded-[14px] border border-border-subtle bg-white p-6 shadow-card transition-all hover:border-forest/40 hover:shadow-card-hover"
              >
                <h2 className="text-xl font-bold text-ink group-hover:text-forest">
                  {industry.title}
                </h2>
                <p className="mt-2 text-sm text-muted">{industry.summary}</p>
                <div className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-forest">
                  View industry solutions <ArrowUpRight className="h-4 w-4" />
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>
      <CtaBanner />
    </>
  );
}
