import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, Eyebrow, Badge } from "@/components/ui/primitives";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { CtaBanner } from "@/components/public/cta-banner";
import { getPublishedWorkDetail } from "@/lib/data/public-queries";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const work = await getPublishedWorkDetail(slug);
  if (!work) return { title: "Case study not found" };
  return { title: work.title, description: work.summary };
}

export default async function WorkDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const work = await getPublishedWorkDetail(slug);
  if (!work) notFound();

  return (
    <>
      <section className="py-10 sm:py-12">
        <Container>
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Work", href: "/work" },
              { label: work.title },
            ]}
          />

          <Eyebrow>{work.clientLabel}</Eyebrow>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-[42px]">
            {work.title}
          </h1>
          <div className="mt-3 flex flex-wrap gap-2">
            {work.tags.map((t: string) => (
              <Badge key={t} variant="mint">
                {t}
              </Badge>
            ))}
          </div>

          <div className="mt-8 overflow-hidden rounded-[18px] border border-border-subtle bg-white shadow-card">
            <img
              src={work.image}
              alt={work.imageAlt}
              className="aspect-[16/9] max-h-[520px] w-full object-cover"
            />
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-[14px] border border-border-subtle bg-white p-6 shadow-card">
              <h2 className="text-lg font-extrabold text-ink">Challenge</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {work.challenge}
              </p>
            </div>
            <div className="rounded-[14px] border border-border-subtle bg-white p-6 shadow-card">
              <h2 className="text-lg font-extrabold text-ink">Approach</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {work.approach}
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-[14px] border border-dashed border-border-subtle bg-mint/40 p-6">
            <h2 className="text-base font-extrabold text-ink">
              Verified Results Slot
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              {work.verifiedMetricsNote}
            </p>
          </div>
        </Container>
      </section>
      <CtaBanner />
    </>
  );
}
