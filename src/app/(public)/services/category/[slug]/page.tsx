import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ServiceIcon } from "@/components/public/service-icon";
import { FaqAccordion } from "@/components/ui/accordion";
import { CtaBanner } from "@/components/public/cta-banner";
import { getPublishedCategoryDetail } from "@/lib/data/public-queries";
import { GENERAL_FAQS } from "@/lib/mock/public-data";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPublishedCategoryDetail(slug);
  if (!data) return { title: "Category not found" };
  return { title: data.category.name, description: data.category.description };
}

export default async function ServiceCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getPublishedCategoryDetail(slug);
  if (!data) notFound();

  const { category, services: items } = data;

  return (
    <>
      <section className="py-10 sm:py-12">
        <Container>
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Services", href: "/services" },
              { label: category.name },
            ]}
          />
          <Eyebrow>Service Category</Eyebrow>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-[42px]">
            {category.name}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted">
            {category.description}
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((service) => (
              <Link
                key={service.id}
                href={`/services/${service.slug}`}
                className="group rounded-[12px] border border-border-subtle bg-white p-6 shadow-card transition-all hover:border-forest/40 hover:shadow-card-hover"
              >
                <div
                  className="inline-flex h-11 w-11 items-center justify-center rounded-[10px]"
                  style={{
                    backgroundColor: service.iconBg,
                    color: service.iconColor,
                  }}
                >
                  <ServiceIcon name={service.iconName} />
                </div>
                <h2 className="mt-4 text-lg font-bold text-ink group-hover:text-forest">
                  {service.title}
                </h2>
                <p className="mt-2 text-sm text-muted">{service.description}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-forest">
                  Explore service <ArrowUpRight className="h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-12 max-w-3xl">
            <h2 className="mb-4 text-2xl font-extrabold text-ink">
              Common Questions
            </h2>
            <FaqAccordion items={GENERAL_FAQS.slice(0, 3)} />
          </div>
        </Container>
      </section>
      <CtaBanner />
    </>
  );
}
