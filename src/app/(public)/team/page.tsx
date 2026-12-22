import type { Metadata } from "next";
import Link from "next/link";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { CtaBanner } from "@/components/public/cta-banner";
import { getPublishedHomeBundle } from "@/lib/data/public-queries";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Team",
  description: "Meet the Web3Craft internal team.",
};

export default async function TeamPage() {
  const { team } = await getPublishedHomeBundle();

  return (
    <>
      <section className="py-10 sm:py-12">
        <Container>
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Team" }]} />
          <Eyebrow>Our Team</Eyebrow>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-[42px]">
            A focused internal team.
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted">
            Published public profiles from Supabase (strictly separated from
            private staff accounts).
          </p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member) => (
              <Link
                key={member.id}
                href={`/team/${member.slug}`}
                className="group overflow-hidden rounded-[14px] border border-border-subtle bg-white shadow-card transition-all hover:-translate-y-0.5 hover:border-forest/40 hover:shadow-card-hover"
              >
                <div className="relative overflow-hidden bg-mint/30">
                  <img
                    src={member.photo}
                    alt={member.photoAlt}
                    className="aspect-[4/4.3] w-full object-cover object-top"
                  />
                </div>
                <div className="p-4">
                  <h2 className="text-base font-bold text-ink group-hover:text-forest">
                    {member.publicName}
                  </h2>
                  <p className="text-xs font-medium text-forest">
                    {member.role}
                  </p>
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
