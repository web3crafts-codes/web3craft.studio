import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Code2,
  Cpu,
  Layers,
  Megaphone,
  Play,
  Rocket,
} from "lucide-react";
import { Container, Eyebrow, Badge } from "@/components/ui/primitives";
import { LinkButton } from "@/components/ui/button";
import { ServiceIcon } from "@/components/public/service-icon";
import { CtaBanner } from "@/components/public/cta-banner";
import { FaqAccordion } from "@/components/ui/accordion";
import {
  AwsLogo,
  NextJsLogo,
  NodeJsLogo,
  OpenAiLogo,
  ReactLogo,
  SupabaseLogo,
} from "@/components/public/tech-logos";
import { getPublishedHomeBundle } from "@/lib/data/public-queries";
import { GENERAL_FAQS, PROCESS_STEPS } from "@/lib/mock/public-data";

export const revalidate = 60;

export default async function HomePage() {
  const { services, featuredWork, industries, team, insights } =
    await getPublishedHomeBundle();
  return (
    <>
      {/* 1. HERO */}
      <section className="hero-wave-bg relative overflow-x-clip">
        {/* Organic layered wave ribbons matching reference hero texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <svg
            viewBox="0 0 1440 620"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full"
          >
            <defs>
              <linearGradient id="heroWaveSoft" x1="600" y1="40" x2="1440" y2="540" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#E4F2EB" stopOpacity="0.2" />
                <stop offset="55%" stopColor="#C8E3D4" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#9FCAB3" stopOpacity="0.6" />
              </linearGradient>
              <linearGradient id="heroWaveDeep" x1="920" y1="0" x2="1440" y2="380" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#358264" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#086747" stopOpacity="0.52" />
              </linearGradient>
              <linearGradient id="heroWaveRibbon" x1="560" y1="360" x2="1420" y2="120" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F6F4EE" stopOpacity="0" />
                <stop offset="45%" stopColor="#CFE6D9" stopOpacity="0.75" />
                <stop offset="100%" stopColor="#E4F2EB" stopOpacity="0.4" />
              </linearGradient>
            </defs>
            <path
              d="M540 470C670 360 760 220 960 155C1140 96 1295 110 1440 35V490C1255 490 1050 485 835 485C700 485 600 482 540 470Z"
              fill="url(#heroWaveSoft)"
            />
            <path
              d="M1010 0H1440V250C1320 230 1210 175 1110 105C1055 68 1028 32 1010 0Z"
              fill="url(#heroWaveDeep)"
            />
            <path
              d="M520 485C665 445 775 305 945 235C1110 167 1275 195 1440 125V330C1275 385 1105 375 935 425C790 468 655 510 520 485Z"
              fill="url(#heroWaveRibbon)"
            />
            <ellipse
              cx="220"
              cy="90"
              rx="280"
              ry="150"
              fill="#E4F2EB"
              fillOpacity="0.45"
            />
          </svg>
        </div>

        <Container className="relative z-10 pb-10 pt-8 sm:pb-12 sm:pt-10 lg:pb-12 lg:pt-10">
          <div className="grid items-center gap-6 md:grid-cols-1 lg:grid-cols-12 lg:gap-4 min-[900px]:grid-cols-12">
            {/* Hero Copy */}
            <div className="text-center min-[900px]:col-span-6 min-[900px]:text-left lg:col-span-6">
              <div className="inline-flex items-center rounded-full border border-[#7EB49A] bg-ivory/85 px-4 py-1 text-[11px] font-bold uppercase tracking-[0.09em] text-forest">
                Digital Solutions Agency
              </div>

              <h1 className="mt-4 text-[28px] font-extrabold leading-[1.08] tracking-[-0.028em] text-ink max-[320px]:text-[24px] sm:text-[40px] md:text-[46px] xl:text-[58px] 2xl:text-[62px]">
                <span className="block">We Build Digital</span>
                <span className="block">Solutions That</span>
                <span className="relative inline-block text-forest sm:whitespace-nowrap">
                  Grow Your Business.
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 340 16"
                    fill="none"
                    className="absolute -bottom-2 left-0 h-3.5 w-full text-amber"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M4 12C95 2 225 2 336 10"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              <p className="mx-auto mt-6 max-w-[490px] text-[15px] leading-relaxed text-muted sm:text-[17px] min-[900px]:mx-0">
                Web, automation, marketing and growth solutions to build, scale
                and accelerate your brand online.
              </p>

              {/* Desktop / tablet split CTAs */}
              <div className="mt-7 hidden flex-wrap items-center gap-3.5 min-[900px]:flex">
                <LinkButton href="/start-a-project" variant="primary" size="lg" className="h-12 px-7 text-[15px]">
                  Start a Project
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </LinkButton>
                <LinkButton href="/work" variant="secondary" size="lg" className="h-12 px-7 text-[15px]">
                  Explore Our Work
                  <Play aria-hidden="true" className="h-3.5 w-3.5 fill-current" />
                </LinkButton>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="relative min-[900px]:col-span-6 lg:col-span-6 lg:-mr-3">
              <div className="relative mx-auto w-full max-w-[780px]">
                <Image
                  src="/images/hero-laptop-1.png"
                  alt="Modern laptop displaying Web3Craft on a pale marble shelf beside a green potted plant"
                  width={1408}
                  height={768}
                  priority
                  sizes="(max-width: 900px) 100vw, 50vw"
                  className="h-auto w-full object-contain drop-shadow-[0_18px_28px_rgba(20,35,31,0.12)]"
                />

                {/* Tilted warm-ivory floating icon badges matching sample */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[24%] top-[4%] hidden h-12 w-12 -rotate-6 items-center justify-center rounded-[13px] bg-[#FAF8F2] text-forest shadow-[0_10px_24px_-6px_rgba(20,35,31,0.16)] sm:flex"
                >
                  <Code2 className="h-5 w-5" />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-[3%] top-[9%] hidden h-12 w-12 rotate-6 items-center justify-center rounded-[13px] bg-[#FAF8F2] text-amber shadow-[0_10px_24px_-6px_rgba(20,35,31,0.16)] sm:flex"
                >
                  <Cpu className="h-5 w-5" />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[12%] top-[24%] hidden h-11 w-11 -rotate-6 items-center justify-center rounded-[13px] bg-[#FAF8F2] text-[#B36A2E] shadow-[0_10px_24px_-6px_rgba(20,35,31,0.16)] sm:flex"
                >
                  <Megaphone className="h-4 w-4" />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[17%] top-[46%] hidden h-11 w-11 -rotate-6 items-center justify-center rounded-[13px] bg-[#FAF8F2] text-deep-green shadow-[0_10px_24px_-6px_rgba(20,35,31,0.16)] md:flex"
                >
                  <Layers className="h-4 w-4" />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-[11%] right-[5%] hidden h-12 w-12 rotate-6 items-center justify-center rounded-[13px] bg-[#FAF8F2] text-forest shadow-[0_10px_24px_-6px_rgba(20,35,31,0.16)] sm:flex"
                >
                  <Rocket className="h-5 w-5" />
                </div>
              </div>

              {/* Mobile / compact stacked CTAs matching mobile mockup */}
              <div className="mt-5 flex flex-col gap-2.5 sm:mx-auto sm:max-w-[420px] sm:flex-row sm:justify-center min-[900px]:hidden">
                <LinkButton
                  href="/start-a-project"
                  variant="primary"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  Start a Project
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </LinkButton>
                <LinkButton
                  href="/work"
                  variant="secondary"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  Explore Our Work
                  <Play aria-hidden="true" className="h-3.5 w-3.5 fill-current" />
                </LinkButton>
              </div>
            </div>
          </div>

          {/* 2. TECHNOLOGIES STRIP (not client endorsements) */}
          <div className="mt-10 rounded-[16px] border border-border-subtle/80 bg-white px-4 py-4 shadow-card sm:px-7 sm:py-5">
            <div className="flex items-center gap-4 sm:gap-6">
              <div className="hidden shrink-0 border-r border-border-subtle pr-6 md:block">
                <p className="text-[15px] font-extrabold leading-tight text-ink">
                  Trusted
                  <br />
                  Technologies
                </p>
              </div>

              <div className="marquee-container relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
                <div className="animate-tech-marquee items-center">
                  {[0, 1].map((dup) => (
                    <div
                      key={dup}
                      aria-hidden={dup === 1 ? true : undefined}
                      className="flex shrink-0 items-center gap-8 pr-8 sm:gap-12 sm:pr-12"
                    >
                      <NextJsLogo />
                      <ReactLogo />
                      <NodeJsLogo />
                      <AwsLogo />
                      <SupabaseLogo />
                      <OpenAiLogo />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 3. OUR SERVICES (8 tiles) */}
      <section className="py-12 sm:py-16">
        <Container>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="text-center lg:col-span-3 lg:text-left">
              <Eyebrow>Our Services</Eyebrow>
              <h2 className="mt-3 text-[28px] font-extrabold leading-[1.15] tracking-tight text-ink sm:text-[32px]">
                End-to-end{" "}
                <span className="text-forest">digital services</span> for your
                business.
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted lg:mx-0">
                From building powerful websites to automating workflows and
                growing your brand, we provide complete digital solutions under
                one roof.
              </p>
              <div className="mt-6">
                <LinkButton href="/services" variant="primary" size="md">
                  View All Services
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </LinkButton>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 min-[320px]:grid-cols-2 md:grid-cols-4 lg:col-span-9 lg:gap-4">
              {services.map((service) => (
                <Link
                  key={service.id}
                  href={`/services/${service.slug}`}
                  className="group relative flex flex-col justify-between rounded-[12px] border border-border-subtle bg-white p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-forest/40 hover:shadow-card-hover sm:p-5"
                >
                  <div>
                    <div
                      className="inline-flex h-10 w-10 items-center justify-center rounded-[10px]"
                      style={{
                        backgroundColor: service.iconBg,
                        color: service.iconColor,
                      }}
                    >
                      <ServiceIcon name={service.iconName} className="h-5 w-5" />
                    </div>
                    <h3 className="mt-3.5 text-[14px] font-bold leading-snug text-ink group-hover:text-forest sm:text-[15px]">
                      {service.title}
                    </h3>
                    <p className="mt-1.5 hidden text-[12.5px] leading-relaxed text-muted sm:block">
                      {service.summary}
                    </p>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-border-subtle bg-ivory text-forest transition-colors group-hover:border-forest group-hover:bg-forest group-hover:text-white"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* 4. FEATURED WORK (Deep Green Band) */}
      <section className="py-4 sm:py-6">
        <Container>
          <div className="deep-green-band rounded-[20px] p-6 text-white shadow-card sm:p-8 lg:p-10">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-3">
                <Eyebrow dark>Featured Work</Eyebrow>
                <h2 className="mt-3 text-[28px] font-extrabold leading-[1.12] tracking-tight sm:text-[32px]">
                  Selected projects that deliver{" "}
                  <span className="italic font-semibold text-[#F3D999]">
                    real impact.
                  </span>
                </h2>
                <p className="mt-2.5 text-xs text-[#C6DCD2]">
                  Dev preview slots — illustrative layout pending approved real
                  case studies.
                </p>
                <div className="mt-6">
                  <LinkButton href="/work" variant="white" size="md">
                    View All Projects
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                  </LinkButton>
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2 lg:col-span-9">
                {featuredWork.map((item) => (
                  <Link
                    key={item.id}
                    href={`/work/${item.slug}`}
                    className="group flex flex-col overflow-hidden rounded-[14px] border border-white/15 bg-white/5 transition-all duration-200 hover:border-white/35 hover:bg-white/10"
                  >
                    <div className="relative overflow-hidden bg-deep-green">
                      <Image
                        src={item.image}
                        alt={item.imageAlt}
                        width={800}
                        height={500}
                        sizes="(max-width: 768px) 100vw, 40vw"
                        className="aspect-[16/10] w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-ink/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-xs">
                        Dev Preview
                      </span>
                    </div>
                    <div className="flex items-end justify-between gap-4 p-4">
                      <div>
                        <h3 className="text-[17px] font-bold text-white">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs text-[#CBE0D7]">
                          {item.tags.join(" • ")}
                        </p>
                      </div>
                      <span
                        aria-hidden="true"
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/25 text-white transition-colors group-hover:bg-white group-hover:text-deep-green"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 5. ABOUT & PROCESS SPLIT */}
      <section className="py-12 sm:py-16">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            {/* About */}
            <div className="grid items-center gap-6 sm:grid-cols-12 lg:col-span-6">
              <div className="sm:col-span-7">
                <Eyebrow>About Web3Craft</Eyebrow>
                <h2 className="mt-3 text-[26px] font-extrabold leading-[1.16] tracking-tight text-ink sm:text-[30px]">
                  A digital partner for long-term growth.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  A multi-service digital agency that combines technology,
                  creativity and growth strategy to help businesses build,
                  automate and scale.
                </p>
                <Link
                  href="/about"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-forest transition-colors hover:text-deep-green"
                >
                  Learn More About Us
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </div>
              <div className="sm:col-span-5">
                <div className="overflow-hidden rounded-[16px] border border-border-subtle bg-white shadow-card">
                  <Image
                    src="/images/about-x-sculpture.jpg"
                    alt="Sculpted emerald-green and brushed-gold X emblem on a pale stone pedestal"
                    width={600}
                    height={600}
                    sizes="(max-width: 640px) 100vw, 240px"
                    className="aspect-square w-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Process */}
            <div className="lg:col-span-6 lg:border-l lg:border-border-subtle lg:pl-10">
              <Eyebrow>Our Process</Eyebrow>
              <h2 className="mt-3 text-[26px] font-extrabold leading-[1.16] tracking-tight text-ink sm:text-[30px]">
                A clear path from idea to impact.
              </h2>

              <div className="relative mt-7 grid grid-cols-2 gap-5 sm:grid-cols-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-8 right-8 top-5 hidden h-[2px] bg-border-subtle sm:block"
                />
                {PROCESS_STEPS.map((step) => (
                  <div key={step.number} className="relative flex flex-col items-center text-center">
                    <div
                      className="relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-full text-xs font-extrabold text-white shadow-xs"
                      style={{ backgroundColor: step.badgeColor }}
                    >
                      {step.number}
                    </div>
                    <h3 className="mt-3 text-[15px] font-bold text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      {step.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 6. INDUSTRIES STRIP */}
      <section className="border-y border-border-subtle/70 bg-white/60 py-10 sm:py-12">
        <Container>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Eyebrow>Industries</Eyebrow>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-[28px]">
                Tailored to the way your sector operates.
              </h2>
            </div>
            <Link
              href="/industries"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-bold text-forest hover:text-deep-green"
            >
              Explore Industries
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {industries.map((industry) => (
              <Link
                key={industry.id}
                href={`/industries/${industry.slug}`}
                className="group rounded-[12px] border border-border-subtle bg-white p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-forest/40 hover:shadow-card-hover"
              >
                <h3 className="text-[15px] font-bold text-ink group-hover:text-forest">
                  {industry.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  {industry.summary}
                </p>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* 7. OUR TEAM */}
      <section className="py-12 sm:py-16">
        <Container>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4">
              <Eyebrow>Our Team</Eyebrow>
              <h2 className="mt-3 text-[28px] font-extrabold leading-[1.15] tracking-tight text-ink sm:text-[32px]">
                A focused team that gets things done.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Designers, developers, marketers and strategists working
                together for your success.
              </p>
              <p className="mt-2 text-xs text-muted/80">
                Placeholder portrait slots for UI layout review — real bios and
                approved photos managed via Admin Panel.
              </p>
              <Link
                href="/team"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-forest transition-colors hover:text-deep-green"
              >
                Meet the Team
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:col-span-8">
              {team.map((member) => (
                <Link
                  key={member.id}
                  href={`/team/${member.slug}`}
                  className="group overflow-hidden rounded-[12px] border border-border-subtle bg-white shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-forest/40"
                >
                  <div className="overflow-hidden bg-mint/30">
                    <Image
                      src={member.photo}
                      alt={member.photoAlt}
                      width={400}
                      height={420}
                      sizes="(max-width: 640px) 50vw, 200px"
                      className="aspect-[4/4.2] w-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-3">
                    <div className="text-[13px] font-bold text-ink group-hover:text-forest">
                      {member.publicName}
                    </div>
                    <div className="text-[11px] text-muted">{member.role}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* 8. INSIGHTS */}
      <section className="py-6 sm:py-10">
        <Container>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-3">
              <Eyebrow>Insights</Eyebrow>
              <h2 className="mt-3 text-[28px] font-extrabold leading-[1.15] tracking-tight text-ink sm:text-[32px]">
                Research, insights and creative thinking.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Explore practical guides, industry insights and experimented
                ideas from our team.
              </p>
              <Link
                href="/insights"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-forest transition-colors hover:text-deep-green"
              >
                View All Insights
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-9">
              {insights.map((post) => (
                <Link
                  key={post.id}
                  href={`/insights/${post.slug}`}
                  className="group flex flex-col overflow-hidden rounded-[12px] border border-border-subtle bg-white shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-forest/40 hover:shadow-card-hover"
                >
                  <div className="overflow-hidden bg-mint/30">
                    <Image
                      src={post.image}
                      alt={post.imageAlt}
                      width={640}
                      height={400}
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className="aspect-[16/10] w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div>
                      <Badge variant={post.badgeVariant}>
                        {post.categoryLabel}
                      </Badge>
                    </div>
                    <h3 className="mt-3 text-[15px] font-bold leading-snug text-ink group-hover:text-forest">
                      {post.title}
                      <ArrowUpRight
                        aria-hidden="true"
                        className="ml-1 inline-block h-3.5 w-3.5 text-forest"
                      />
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* 9. FAQ */}
      <section className="py-10 sm:py-14">
        <Container>
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Eyebrow>FAQ</Eyebrow>
              <h2 className="mt-3 text-[26px] font-extrabold leading-tight tracking-tight text-ink sm:text-[30px]">
                Clear answers before we start.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Still have questions about how Web3Craft works? Reach out
                anytime and we’ll respond directly.
              </p>
            </div>
            <div className="lg:col-span-8">
              <FaqAccordion items={GENERAL_FAQS} />
            </div>
          </div>
        </Container>
      </section>

      {/* 10. FINAL CTA */}
      <CtaBanner />
    </>
  );
}
