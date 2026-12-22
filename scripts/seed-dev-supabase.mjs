import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadLocalEnv() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  const vars = {};
  fs.readFileSync(envPath, "utf8")
    .split(/\r?\n/)
    .forEach((line) => {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.+?)\s*$/);
      if (m) vars[m[1]] = m[2].replace(/^['"]|['"]$/g, "");
    });
  return vars;
}

const env = loadLocalEnv();
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const now = new Date().toISOString();

async function seed() {
  // 1. Seed 5 Service Categories
  const categoriesInput = [
    {
      slug: "engineering",
      name: "Engineering",
      description: "Custom websites, full-stack web apps, and scalable digital platforms.",
      sort_order: 1,
      status: "published",
      published_at: now,
    },
    {
      slug: "automation-ai",
      name: "AI & Automation",
      description: "Practical workflow automation, integrations, and AI-assisted systems.",
      sort_order: 2,
      status: "published",
      published_at: now,
    },
    {
      slug: "growth-marketing",
      name: "Search & Growth",
      description: "Technical SEO, local search, Google Business Profile, and paid acquisition.",
      sort_order: 3,
      status: "published",
      published_at: now,
    },
    {
      slug: "design-brand",
      name: "Design & Brand",
      description: "UI/UX design, brand identity, and maintainable visual systems.",
      sort_order: 4,
      status: "published",
      published_at: now,
    },
    {
      slug: "web3-infra",
      name: "Web3 & Infrastructure",
      description: "Deployment, security hardening, maintenance, and selective Web3 builds.",
      sort_order: 5,
      status: "published",
      published_at: now,
    },
  ];

  const { data: categories, error: catErr } = await supabase
    .from("service_categories")
    .upsert(categoriesInput, { onConflict: "slug" })
    .select("id, slug");
  if (catErr) throw catErr;
  const catMap = Object.fromEntries(categories.map((c) => [c.slug, c.id]));

  // 2. Seed 8 Services mapped to their Categories
  const servicesInput = [
    {
      category_id: catMap["engineering"],
      slug: "web-software-development",
      title: "Web & Software Development",
      summary: "Websites, web apps, e-commerce and custom solutions.",
      body: "Fast, accessible, SEO-ready websites and custom web applications architected for maintainability and clean growth.",
      sort_order: 1,
      status: "published",
      published_at: now,
    },
    {
      category_id: catMap["automation-ai"],
      slug: "ai-business-automation",
      title: "AI & Business Automation",
      summary: "AI agents, chatbots, workflow automation and integrations.",
      body: "Reduce repetitive manual work by connecting your tools, structuring data flows, and applying practical AI with human oversight.",
      sort_order: 2,
      status: "published",
      published_at: now,
    },
    {
      category_id: catMap["growth-marketing"],
      slug: "seo-sem",
      title: "SEO & SEM",
      summary: "Technical SEO, local SEO, keyword strategy and Google Ads.",
      body: "Build durable organic visibility with clean technical foundations, helpful content architecture, and disciplined search campaigns.",
      sort_order: 3,
      status: "published",
      published_at: now,
    },
    {
      category_id: catMap["growth-marketing"],
      slug: "google-business-solutions",
      title: "Google Business Solutions",
      summary: "Profile setup, optimization and authentic review management.",
      body: "Help local customers find accurate business details, services, and trustworthy information on Google Search and Maps.",
      sort_order: 4,
      status: "published",
      published_at: now,
    },
    {
      category_id: catMap["design-brand"],
      slug: "design-branding",
      title: "Design & Branding",
      summary: "UI/UX design, brand identity and visual systems.",
      body: "Cohesive digital interfaces, typography systems, and visual identities built to feel calm, trustworthy, and unmistakably yours.",
      sort_order: 5,
      status: "published",
      published_at: now,
    },
    {
      category_id: catMap["growth-marketing"],
      slug: "digital-marketing",
      title: "Digital Marketing",
      summary: "Social media, paid ads and lead generation.",
      body: "Structured multi-channel campaigns connecting clear messaging, landing pages, and clean lead capture.",
      sort_order: 6,
      status: "published",
      published_at: now,
    },
    {
      category_id: catMap["web3-infra"],
      slug: "infrastructure-maintenance",
      title: "Infrastructure & Maintenance",
      summary: "Deployment, performance and security.",
      body: "Keep your web platform dependable with structured deployments, access controls, dependency updates, and monitoring.",
      sort_order: 7,
      status: "published",
      published_at: now,
    },
    {
      category_id: catMap["web3-infra"],
      slug: "web3-development",
      title: "Web3 Development",
      summary: "Blockchain integrations, dApps and Web3 solutions.",
      body: "Selective, security-conscious Web3 product interfaces and wallet/protocol integrations built alongside conventional web standards.",
      sort_order: 8,
      status: "published",
      published_at: now,
    },
  ];

  const { error: svcErr } = await supabase
    .from("services")
    .upsert(servicesInput, { onConflict: "slug" });
  if (svcErr) throw svcErr;

  // 3. Seed Media Assets (matching public/images/)
  const mediaInput = [
    {
      bucket: "public-assets",
      object_key: "/images/work-ecommerce.jpg",
      mime: "image/jpeg",
      bytes: 586953,
      alt: "Laptop on a wooden desk displaying a modern dark-green e-commerce website interface",
      visibility: "public",
      scan_status: "validated",
    },
    {
      bucket: "public-assets",
      object_key: "/images/work-automation.jpg",
      mime: "image/jpeg",
      bytes: 471158,
      alt: "Tablet on a stand showing a clean green-and-white analytics and automation dashboard",
      visibility: "public",
      scan_status: "validated",
    },
    {
      bucket: "public-assets",
      object_key: "/images/insight-automation.jpg",
      mime: "image/jpeg",
      bytes: 494356,
      alt: "Sleek dark laptop on a bright ivory desk beside a green potted plant",
      visibility: "public",
      scan_status: "validated",
    },
    {
      bucket: "public-assets",
      object_key: "/images/insight-seo.jpg",
      mime: "image/jpeg",
      bytes: 480778,
      alt: "Minimalist silver magnifying glass on a white surface next to a small green plant",
      visibility: "public",
      scan_status: "validated",
    },
    {
      bucket: "public-assets",
      object_key: "/images/insight-strategy.jpg",
      mime: "image/jpeg",
      bytes: 443009,
      alt: "Brushed-gold king chess piece standing on a light marble chessboard in warm daylight",
      visibility: "public",
      scan_status: "validated",
    },
    {
      bucket: "public-assets",
      object_key: "/images/team-1.jpg",
      mime: "image/jpeg",
      bytes: 593886,
      alt: "Placeholder studio portrait for Engineering Lead slot",
      visibility: "public",
      scan_status: "validated",
    },
    {
      bucket: "public-assets",
      object_key: "/images/team-2.jpg",
      mime: "image/jpeg",
      bytes: 557744,
      alt: "Placeholder studio portrait for Product Design Lead slot",
      visibility: "public",
      scan_status: "validated",
    },
    {
      bucket: "public-assets",
      object_key: "/images/team-3.jpg",
      mime: "image/jpeg",
      bytes: 566388,
      alt: "Placeholder studio portrait for Automation Specialist slot",
      visibility: "public",
      scan_status: "validated",
    },
    {
      bucket: "public-assets",
      object_key: "/images/team-4.jpg",
      mime: "image/jpeg",
      bytes: 604321,
      alt: "Placeholder studio portrait for Growth Strategist slot",
      visibility: "public",
      scan_status: "validated",
    },
  ];

  const { data: mediaRows, error: medErr } = await supabase
    .from("media_assets")
    .upsert(mediaInput, { onConflict: "object_key" })
    .select("id, object_key");
  if (medErr) throw medErr;
  const mediaMap = Object.fromEntries(mediaRows.map((m) => [m.object_key, m.id]));

  // 4. Seed 2 Sample Case Studies (clearly marked Dev Preview Slot)
  const caseStudiesInput = [
    {
      slug: "ecommerce-platform-preview",
      title: "E-commerce Platform",
      public_client_label: "Sample Project Slot 1 [Edit/Replace in Admin]",
      summary: "Web Development • Design • Automation",
      challenge: "Sample challenge text — edit or replace this case study inside Admin → Case Studies.",
      solution: "Sample solution text — edit or replace this case study inside Admin → Case Studies.",
      cover_id: mediaMap["/images/work-ecommerce.jpg"],
      consent_status: "approved",
      featured_rank: 1,
      status: "published",
      published_at: now,
    },
    {
      slug: "business-automation-system-preview",
      title: "Business Automation System",
      public_client_label: "Sample Project Slot 2 [Edit/Replace in Admin]",
      summary: "AI Automation • Integration • Workflow",
      challenge: "Sample challenge text — edit or replace this case study inside Admin → Case Studies.",
      solution: "Sample solution text — edit or replace this case study inside Admin → Case Studies.",
      cover_id: mediaMap["/images/work-automation.jpg"],
      consent_status: "approved",
      featured_rank: 2,
      status: "published",
      published_at: now,
    },
  ];

  const { error: csErr } = await supabase
    .from("case_studies")
    .upsert(caseStudiesInput, { onConflict: "slug" });
  if (csErr) throw csErr;

  // 5. Seed 4 Industries
  const industriesInput = [
    {
      slug: "retail-ecommerce",
      title: "Retail & E-commerce",
      summary: "Fast storefronts, structured catalogs, search visibility, and order workflow automation.",
      body: "Digital platforms designed to make browsing, discovery, and customer enquiries effortless across mobile and desktop.",
      status: "published",
      published_at: now,
    },
    {
      slug: "professional-services",
      title: "Professional Services",
      summary: "Trust-focused websites, structured enquiry funnels, local SEO, and workflow systems.",
      body: "Clear digital positioning and calm, reliable intake systems for advisory, consulting, and service-led businesses.",
      status: "published",
      published_at: now,
    },
    {
      slug: "hospitality-food",
      title: "Hospitality & Local Business",
      summary: "Mobile-first websites, local discovery, authentic review workflows, and brand clarity.",
      body: "Help nearby customers find accurate details, explore offerings quickly, and get in touch without friction.",
      status: "published",
      published_at: now,
    },
    {
      slug: "saas-technology",
      title: "SaaS & Technology",
      summary: "Product marketing sites, design systems, documentation, and internal admin tooling.",
      body: "Modular frontends, clean technical SEO, and thoughtful UI systems for growing software teams.",
      status: "published",
      published_at: now,
    },
  ];

  const { error: indErr } = await supabase
    .from("industries")
    .upsert(industriesInput, { onConflict: "slug" });
  if (indErr) throw indErr;

  // 6. Seed 3 Insights
  const insightsInput = [
    {
      slug: "practical-guide-to-business-automation",
      type: "article",
      title: "A Practical Guide to Business Automation",
      excerpt: "How to spot repetitive bottlenecks, map clean data flows, and introduce reliable automation without fragile complexity.",
      body: "Before selecting any tool or AI model, document how work actually moves from enquiry to delivery—including edge cases, approvals, and error handling.",
      cover_id: mediaMap["/images/insight-automation.jpg"],
      status: "published",
      published_at: now,
    },
    {
      slug: "local-seo-get-found-in-your-area",
      type: "article",
      title: "Local SEO: How to Get Found in Your Area",
      excerpt: "Foundational steps for accurate business listings, clean local service pages, and authentic customer feedback.",
      body: "Ensure your business name, categories, service areas, hours, and contact links match across your website and Google Business Profile.",
      cover_id: mediaMap["/images/insight-seo.jpg"],
      status: "published",
      published_at: now,
    },
    {
      slug: "building-a-digital-presence-that-grows",
      type: "research",
      title: "Building a Digital Presence That Actually Grows",
      excerpt: "Connecting brand clarity, fast responsive websites, search fundamentals, and structured lead capture into one system.",
      body: "A website works best when design, content architecture, SEO, and enquiry handling are planned together instead of bolted on separately.",
      cover_id: mediaMap["/images/insight-strategy.jpg"],
      status: "published",
      published_at: now,
    },
  ];

  const { error: insErr } = await supabase
    .from("insights")
    .upsert(insightsInput, { onConflict: "slug" });
  if (insErr) throw insErr;

  // 7. Seed 4 Team Profile Slots
  const teamInput = [
    {
      slug: "engineering-lead-slot",
      public_name: "Engineering Lead",
      title: "Architecture & Full-Stack",
      bio: "Dev preview profile slot — edit or replace in Admin → Team Profiles.",
      photo_id: mediaMap["/images/team-1.jpg"],
      skills: ["Next.js", "TypeScript", "PostgreSQL", "Security"],
      sort_order: 1,
      status: "published",
      published_at: now,
    },
    {
      slug: "design-lead-slot",
      public_name: "Product Design Lead",
      title: "UI/UX & Design Systems",
      bio: "Dev preview profile slot — edit or replace in Admin → Team Profiles.",
      photo_id: mediaMap["/images/team-2.jpg"],
      skills: ["UI/UX", "Design Systems", "Accessibility", "Brand"],
      sort_order: 2,
      status: "published",
      published_at: now,
    },
    {
      slug: "automation-lead-slot",
      public_name: "Automation Specialist",
      title: "AI & Integrations",
      bio: "Dev preview profile slot — edit or replace in Admin → Team Profiles.",
      photo_id: mediaMap["/images/team-3.jpg"],
      skills: ["Workflows", "APIs", "AI Systems", "Data"],
      sort_order: 3,
      status: "published",
      published_at: now,
    },
    {
      slug: "growth-lead-slot",
      public_name: "Growth Strategist",
      title: "SEO, SEM & Local",
      bio: "Dev preview profile slot — edit or replace in Admin → Team Profiles.",
      photo_id: mediaMap["/images/team-4.jpg"],
      skills: ["Technical SEO", "Local Search", "Content", "Analytics"],
      sort_order: 4,
      status: "published",
      published_at: now,
    },
  ];

  const { error: tmErr } = await supabase
    .from("team_members")
    .upsert(teamInput, { onConflict: "slug" });
  if (tmErr) throw tmErr;

  console.log("Seed complete: 5 categories, 8 services, 9 media_assets, 2 case_studies, 4 industries, 3 insights, 4 team_members.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
