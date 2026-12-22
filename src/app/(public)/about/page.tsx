import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { CtaBanner } from "@/components/public/cta-banner";
import { PROCESS_STEPS, TEAM_MEMBERS } from "@/lib/mock/public-data";

export const metadata: Metadata = {
  title: "About",
  description:
    "Web3Craft is an internal-team, multi-service digital agency combining engineering, automation, design, and growth strategy.",
};

export default function AboutPage() {
  return (
    <>
      <section className="py-10 sm:py-12">
        <Container>
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} />

          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Eyebrow>About Web3Craft</Eyebrow>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-[42px]">
                A digital partner built for long-term clarity and growth.
              </h1>
              <p className="mt-4 text-base leading-relaxed text-muted">
                Web3Craft is an internal-team, multi-service digital agency—not
                a freelancer marketplace and not exclusively a blockchain shop.
                We bring engineering, practical AI & workflow automation,
                search/local growth, design systems, and infrastructure under
                one roof so your digital presence works as a cohesive system.
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-[18px] border border-border-subtle bg-white shadow-card">
                <img
                  src="/images/about-x-sculpture.jpg"
                  alt="Sculpted emerald-green and brushed-gold X emblem on a pale stone pedestal"
                  className="aspect-square max-h-[340px] w-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {[
              {
                title: "Engineering With Discipline",
                body: "Strict TypeScript, clean architecture, responsive layouts, and security treated as a foundation rather than an afterthought.",
              },
              {
                title: "Honest Claims & Transparency",
                body: "No fabricated statistics, fake reviews, or guaranteed-ranking promises. Every recommendation stays grounded in real evidence.",
              },
              {
                title: "One Cohesive Process",
                body: "Design, development, SEO, and enquiry handling are planned together so nothing falls through the cracks at handoff.",
              },
            ].map((val) => (
              <div
                key={val.title}
                className="rounded-[14px] border border-border-subtle bg-white p-6 shadow-card"
              >
                <h2 className="text-lg font-bold text-ink">{val.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {val.body}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-[16px] border border-border-subtle bg-white p-6 shadow-card sm:p-8">
            <Eyebrow>Our Process</Eyebrow>
            <h2 className="mt-2 text-2xl font-extrabold text-ink">
              Discover → Plan → Build → Grow
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {PROCESS_STEPS.map((step) => (
                <div key={step.number} className="rounded-[12px] bg-ivory p-4">
                  <div
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full text-xs font-extrabold text-white"
                    style={{ backgroundColor: step.badgeColor }}
                  >
                    {step.number}
                  </div>
                  <h3 className="mt-3 text-base font-bold text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-2xl font-extrabold text-ink">Team Slots</h2>
              <Link
                href="/team"
                className="inline-flex items-center gap-1 text-sm font-bold text-forest hover:text-deep-green"
              >
                View all <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {TEAM_MEMBERS.map((m) => (
                <Link
                  key={m.id}
                  href={`/team/${m.slug}`}
                  className="overflow-hidden rounded-[12px] border border-border-subtle bg-white shadow-card hover:border-forest/40"
                >
                  <img
                    src={m.photo}
                    alt={m.photoAlt}
                    className="aspect-[4/4.2] w-full object-cover object-top"
                  />
                  <div className="p-3">
                    <div className="text-sm font-bold text-ink">
                      {m.publicName}
                    </div>
                    <div className="text-xs text-muted">{m.role}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </Container>
      </section>
      <CtaBanner />
    </>
  );
}
