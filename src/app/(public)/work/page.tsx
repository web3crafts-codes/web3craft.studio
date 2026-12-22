import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container, Eyebrow, Badge } from "@/components/ui/primitives";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { CtaBanner } from "@/components/public/cta-banner";
import { getPublishedHomeBundle } from "@/lib/data/public-queries";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Work",
  description: "Published case studies and project showcase slots for Web3Craft.",
};

export default async function WorkPage() {
  const { featuredWork } = await getPublishedHomeBundle();

  return (
    <>
      <section className="py-10 sm:py-12">
        <Container>
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Work" }]} />
          <div className="max-w-2xl">
            <Eyebrow>Featured Work</Eyebrow>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-[42px]">
              Case studies & project showcase.
            </h1>
            <p className="mt-3 text-base text-muted">
              Showing published, consent-approved case studies from Supabase.
            </p>
          </div>

          {featuredWork.length === 0 ? (
            <div className="mt-8 rounded-[14px] border border-dashed border-border-subtle bg-white p-10 text-center text-sm text-muted">
              No published case studies yet.
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {featuredWork.map((item) => (
                <Link
                  key={item.id}
                  href={`/work/${item.slug}`}
                  className="group overflow-hidden rounded-[16px] border border-border-subtle bg-white shadow-card transition-all hover:-translate-y-0.5 hover:border-forest/40 hover:shadow-card-hover"
                >
                  <div className="relative overflow-hidden bg-deep-green">
                    <img
                      src={item.image}
                      alt={item.imageAlt}
                      className="aspect-[16/10] w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="p-6">
                    <div className="flex flex-wrap gap-1.5">
                      {item.tags.map((tag) => (
                        <Badge key={tag} variant="mint">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    <h2 className="mt-3 text-xl font-bold text-ink group-hover:text-forest">
                      {item.title}
                    </h2>
                    <p className="mt-2 text-sm text-muted">{item.summary}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-forest">
                      View case study <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Container>
      </section>
      <CtaBanner />
    </>
  );
}
