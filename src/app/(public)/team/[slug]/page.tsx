import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, Eyebrow, Badge } from "@/components/ui/primitives";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { CtaBanner } from "@/components/public/cta-banner";
import { getPublishedTeamDetail } from "@/lib/data/public-queries";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const member = await getPublishedTeamDetail(slug);
  if (!member) return { title: "Team member not found" };
  return { title: member.publicName, description: member.role };
}

export default async function TeamProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const member = await getPublishedTeamDetail(slug);
  if (!member) notFound();

  return (
    <>
      <section className="py-10 sm:py-12">
        <Container>
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Team", href: "/team" },
              { label: member.publicName },
            ]}
          />
          <div className="grid gap-8 rounded-[18px] border border-border-subtle bg-white p-6 shadow-card md:grid-cols-12 md:p-8">
            <div className="md:col-span-4">
              <img
                src={member.photo}
                alt={member.photoAlt}
                className="aspect-[4/4.3] w-full rounded-[14px] object-cover object-top"
              />
            </div>
            <div className="md:col-span-8">
              <Eyebrow>Public Profile Slot (Dev Preview)</Eyebrow>
              <h1 className="mt-3 text-3xl font-extrabold text-ink">
                {member.publicName}
              </h1>
              <p className="mt-1 text-base font-semibold text-forest">
                {member.role}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                {member.bio}
              </p>
              <div className="mt-6">
                <h2 className="text-xs font-bold uppercase tracking-wider text-muted">
                  Focus Skills
                </h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {member.skills.map((skill) => (
                    <Badge key={skill} variant="mint">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
              <p className="mt-6 rounded-[10px] bg-ivory p-3 text-xs text-muted">
                Public profiles are strictly separated from private staff
                accounts, credentials, and contact data.
              </p>
            </div>
          </div>
        </Container>
      </section>
      <CtaBanner />
    </>
  );
}
