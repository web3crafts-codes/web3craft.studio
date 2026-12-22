import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container, Eyebrow, Badge } from "@/components/ui/primitives";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { CtaBanner } from "@/components/public/cta-banner";
import { getPublishedHomeBundle } from "@/lib/data/public-queries";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Insights",
  description: "Practical guides, SEO notes, and digital strategy insights from Web3Craft.",
};

export default async function InsightsPage() {
  const { insights } = await getPublishedHomeBundle();

  return (
    <>
      <section className="py-10 sm:py-12">
        <Container>
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Insights" }]} />
          <Eyebrow>Research & Insights</Eyebrow>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-[42px]">
            Guides, research & practical thinking.
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted">
            Published articles and research notes from Supabase.
          </p>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {insights.map((post) => (
              <Link
                key={post.id}
                href={`/insights/${post.slug}`}
                className="group flex flex-col overflow-hidden rounded-[14px] border border-border-subtle bg-white shadow-card transition-all hover:-translate-y-0.5 hover:border-forest/40 hover:shadow-card-hover"
              >
                <div className="overflow-hidden bg-mint/30">
                  <img
                    src={post.image}
                    alt={post.imageAlt}
                    className="aspect-[16/10] w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div>
                    <Badge variant={post.badgeVariant}>
                      {post.categoryLabel}
                    </Badge>
                  </div>
                  <h2 className="mt-3 text-lg font-bold leading-snug text-ink group-hover:text-forest">
                    {post.title}
                  </h2>
                  <p className="mt-2 flex-1 text-sm text-muted">
                    {post.excerpt}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-forest">
                    Read {post.type} <ArrowUpRight className="h-4 w-4" />
                  </div>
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
