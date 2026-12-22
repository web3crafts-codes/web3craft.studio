import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, Badge } from "@/components/ui/primitives";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { CtaBanner } from "@/components/public/cta-banner";
import { getPublishedInsightDetail } from "@/lib/data/public-queries";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedInsightDetail(slug);
  if (!post) return { title: "Insight not found" };
  return { title: post.title, description: post.excerpt };
}

export default async function InsightDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPublishedInsightDetail(slug);
  if (!post) notFound();

  return (
    <>
      <article className="py-10 sm:py-12">
        <Container className="max-w-[900px]">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Insights", href: "/insights" },
              { label: post.title },
            ]}
          />
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant={post.badgeVariant}>{post.categoryLabel}</Badge>
            <span className="text-xs font-medium text-muted">
              {post.type === "research" ? "Research Note" : "Article"} •{" "}
              {post.readingTime} • {post.authorName}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-[42px]">
            {post.title}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            {post.excerpt}
          </p>

          <div className="mt-8 overflow-hidden rounded-[16px] border border-border-subtle bg-white shadow-card">
            <img
              src={post.image}
              alt={post.imageAlt}
              className="aspect-[16/9] w-full object-cover"
            />
          </div>

          <div className="mt-10 space-y-8">
            {post.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-xl font-extrabold text-ink">
                  {section.heading}
                </h2>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">
                  {section.body}
                </p>
              </section>
            ))}

            {post.methods && (
              <section className="rounded-[12px] border border-border-subtle bg-white p-5">
                <h2 className="text-base font-extrabold text-ink">Methods</h2>
                <p className="mt-1.5 text-sm text-muted">{post.methods}</p>
              </section>
            )}

            {post.limitations && (
              <section className="rounded-[12px] border border-border-subtle bg-ivory p-5">
                <h2 className="text-base font-extrabold text-ink">
                  Limitations
                </h2>
                <p className="mt-1.5 text-sm text-muted">{post.limitations}</p>
              </section>
            )}

            {post.references && post.references.length > 0 && (
              <section className="border-t border-border-subtle pt-6">
                <h2 className="text-base font-extrabold text-ink">
                  References
                </h2>
                <ul className="mt-2 space-y-1.5 text-sm text-muted">
                  {post.references.map((ref) => (
                    <li key={ref}>• {ref}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </Container>
      </article>
      <CtaBanner />
    </>
  );
}
