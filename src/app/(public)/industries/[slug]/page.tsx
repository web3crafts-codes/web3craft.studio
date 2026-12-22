import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { FaqAccordion } from "@/components/ui/accordion";
import { CtaBanner } from "@/components/public/cta-banner";
import { getPublishedIndustryDetail } from "@/lib/data/public-queries";
import { SERVICES } from "@/lib/mock/public-data";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const industry = await getPublishedIndustryDetail(slug);
  if (!industry) return { title: "Industry not found" };
  return { title: industry.title, description: industry.summary };
}

export default async function IndustryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const industry = await getPublishedIndustryDetail(slug);
  if (!industry) notFound();

  const relatedServices = SERVICES.filter((s) =>
    industry.relatedServiceSlugs.includes(s.slug)
  );

  return (
    <>
      <section className="py-10 sm:py-12">
        <Container>
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Industries", href: "/industries" },
              { label: industry.title },
            ]}
          />
          <Eyebrow>Industry Focus</Eyebrow>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-[42px]">
            {industry.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted">
            {industry.description}
          </p>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-[14px] border border-border-subtle bg-white p-6 shadow-card">
              <h2 className="text-lg font-extrabold text-ink">
                Typical Challenges
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm text-muted">
                {industry.challenges.map((c) => (
                  <li key={c}>• {c}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-[14px] border border-[#CBE4D6] bg-mint/55 p-6 shadow-card">
              <h2 className="text-lg font-extrabold text-ink">
                Matching Solutions
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm text-ink">
                {industry.solutions.map((s) => (
                  <li key={s} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-10">
            <h2 className="text-2xl font-extrabold text-ink">
              Related Services
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {relatedServices.map((service) => (
                <Link
                  key={service.id}
                  href={`/services/${service.slug}`}
                  className="group rounded-[12px] border border-border-subtle bg-white p-5 shadow-card hover:border-forest/40"
                >
                  <h3 className="text-base font-bold text-ink group-hover:text-forest">
                    {service.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-muted">{service.summary}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-forest">
                    Explore <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {industry.faqs.length > 0 && (
            <div className="mt-10 max-w-3xl">
              <h2 className="mb-4 text-2xl font-extrabold text-ink">FAQs</h2>
              <FaqAccordion items={industry.faqs} />
            </div>
          )}
        </Container>
      </section>
      <CtaBanner />
    </>
  );
}
