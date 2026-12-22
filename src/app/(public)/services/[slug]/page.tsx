import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { Container, Eyebrow, Badge } from "@/components/ui/primitives";
import { LinkButton } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ServiceIcon } from "@/components/public/service-icon";
import { FaqAccordion } from "@/components/ui/accordion";
import { CtaBanner } from "@/components/public/cta-banner";
import { getPublishedServiceDetail } from "@/lib/data/public-queries";
import { SERVICES } from "@/lib/mock/public-data";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getPublishedServiceDetail(slug);
  if (!service) return { title: "Service not found" };
  return { title: service.title, description: service.description };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = await getPublishedServiceDetail(slug);
  if (!service) notFound();

  const related = SERVICES.filter((s) => service.relatedSlugs.includes(s.slug));

  return (
    <>
      <section className="hero-wave-bg border-b border-border-subtle/70 py-10 sm:py-14">
        <Container>
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Services", href: "/services" },
              {
                label: service.categoryName,
                href: `/services/category/${service.categorySlug}`,
              },
              { label: service.title },
            ]}
          />
          <div className="max-w-3xl">
            <div
              className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-[12px]"
              style={{
                backgroundColor: service.iconBg,
                color: service.iconColor,
              }}
            >
              <ServiceIcon name={service.iconName} className="h-6 w-6" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-[44px]">
              {service.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
              {service.description}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <LinkButton
                href={`/start-a-project?service=${service.slug}`}
                variant="primary"
                size="lg"
              >
                Start a {service.shortTitle} Project
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </LinkButton>
              <LinkButton href="/work" variant="secondary" size="lg">
                View Work Slots
              </LinkButton>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-12">
        <Container>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-[14px] border border-border-subtle bg-white p-6 shadow-card">
              <Eyebrow>The Challenge</Eyebrow>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">
                {service.problem}
              </p>
            </div>
            <div className="rounded-[14px] border border-[#CBE4D6] bg-mint/55 p-6 shadow-card">
              <Eyebrow>Our Approach</Eyebrow>
              <p className="mt-3 text-[15px] leading-relaxed text-ink">
                {service.solution}
              </p>
            </div>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="text-2xl font-extrabold text-ink">Deliverables</h2>
              <div className="mt-4 grid gap-4">
                {service.deliverables.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-[12px] border border-border-subtle bg-white p-5 shadow-card"
                  >
                    <h3 className="text-base font-bold text-ink">{item.title}</h3>
                    <p className="mt-1.5 text-sm text-muted">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-[12px] border border-border-subtle bg-white p-6 shadow-card">
                <h2 className="text-lg font-extrabold text-ink">Key Benefits</h2>
                <ul className="mt-4 space-y-3">
                  {service.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2.5 text-sm text-muted">
                      <CheckCircle2
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0 text-forest"
                      />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[12px] border border-border-subtle bg-white p-6 shadow-card">
                <h2 className="text-lg font-extrabold text-ink">Technologies</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {service.technologies.map((tech) => (
                    <Badge key={tech} variant="mint">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {service.faqs.length > 0 && (
            <div className="mt-12 max-w-3xl">
              <h2 className="mb-4 text-2xl font-extrabold text-ink">
                Service FAQs
              </h2>
              <FaqAccordion items={service.faqs} />
            </div>
          )}

          {related.length > 0 && (
            <div className="mt-12 border-t border-border-subtle pt-10">
              <h2 className="text-2xl font-extrabold text-ink">
                Related Services
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                {related.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/services/${rel.slug}`}
                    className="group rounded-[12px] border border-border-subtle bg-white p-5 shadow-card transition-colors hover:border-forest/40"
                  >
                    <h3 className="text-base font-bold text-ink group-hover:text-forest">
                      {rel.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-muted">{rel.summary}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </Container>
      </section>

      <CtaBanner
        title={`Ready to discuss ${service.shortTitle}?`}
        ctaHref={`/start-a-project?service=${service.slug}`}
      />
    </>
  );
}
