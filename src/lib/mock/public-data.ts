import type {
  ProcessStep,
  PublicCaseStudy,
  PublicIndustry,
  PublicInsight,
  PublicService,
  PublicTeamMember,
  ServiceCategory,
  ServiceFaq,
  TechnologyItem,
} from "@/types/public";

export const IS_DEV_MOCK_MODE = true;

export const TECHNOLOGIES: TechnologyItem[] = [
  { name: "Next.js", monogram: "N", accent: "#14231F" },
  { name: "React", monogram: "R", accent: "#087EA4" },
  { name: "Node.js", monogram: "JS", accent: "#3C873A" },
  { name: "AWS", monogram: "AWS", accent: "#C98A18" },
  { name: "Supabase", monogram: "S", accent: "#086747" },
  { name: "OpenAI", monogram: "AI", accent: "#14231F" },
];

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: "cat-engineering",
    slug: "engineering",
    name: "Engineering",
    description: "Custom websites, full-stack web apps, and scalable digital platforms.",
    sortOrder: 1,
  },
  {
    id: "cat-automation",
    slug: "automation-ai",
    name: "AI & Automation",
    description: "Practical workflow automation, integrations, and AI-assisted systems.",
    sortOrder: 2,
  },
  {
    id: "cat-growth",
    slug: "growth-marketing",
    name: "Search & Growth",
    description: "Technical SEO, local search, Google Business Profile, and paid acquisition.",
    sortOrder: 3,
  },
  {
    id: "cat-design",
    slug: "design-brand",
    name: "Design & Brand",
    description: "UI/UX design, brand identity, and maintainable visual systems.",
    sortOrder: 4,
  },
  {
    id: "cat-web3",
    slug: "web3-infra",
    name: "Web3 & Infrastructure",
    description: "Deployment, security hardening, maintenance, and selective Web3 builds.",
    sortOrder: 5,
  },
];

export const SERVICES: PublicService[] = [
  {
    id: "svc-web",
    slug: "web-software-development",
    categorySlug: "engineering",
    categoryName: "Engineering",
    title: "Web & Software Development",
    shortTitle: "Web Dev",
    summary: "Websites, web apps, e-commerce and custom solutions.",
    description:
      "Fast, accessible, SEO-ready websites and custom web applications architected for maintainability and clean growth.",
    iconName: "code",
    iconBg: "#E4F2EB",
    iconColor: "#086747",
    problem:
      "Outdated sites and rigid templates slow down teams, hurt search visibility, and create friction for customers.",
    solution:
      "We design and engineer modular Next.js and TypeScript applications backed by structured databases and clear content workflows.",
    deliverables: [
      {
        title: "Responsive Web Design & Engineering",
        description: "Mobile-first interfaces tested across desktop, tablet, and narrow mobile screens.",
      },
      {
        title: "Custom Web Applications & Portals",
        description: "Role-based workflows, structured data models, and secure API contracts.",
      },
      {
        title: "Performance & Technical SEO Foundation",
        description: "Semantic HTML, clean metadata, fast page loads, and maintainable components.",
      },
    ],
    benefits: [
      "Clear architecture that scales without unnecessary complexity",
      "Strong accessibility and mobile usability from day one",
      "Clean handoff with documentation and type-safe code",
    ],
    technologies: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase", "Vercel"],
    faqs: [
      {
        question: "Do you build custom web applications as well as marketing sites?",
        answer: "Yes. We build both public-facing websites and structured internal web applications.",
      },
      {
        question: "Will our team be able to manage content?",
        answer: "Yes. We structure content models and admin workflows so updates stay safe and consistent.",
      },
    ],
    relatedSlugs: ["design-branding", "infrastructure-maintenance", "seo-sem"],
  },
  {
    id: "svc-ai",
    slug: "ai-business-automation",
    categorySlug: "automation-ai",
    categoryName: "AI & Automation",
    title: "AI & Business Automation",
    shortTitle: "AI & Automation",
    summary: "AI agents, chatbots, workflow automation and integrations.",
    description:
      "Reduce repetitive manual work by connecting your tools, structuring data flows, and applying practical AI with human oversight.",
    iconName: "cpu",
    iconBg: "#F7EBDD",
    iconColor: "#A66A0D",
    problem:
      "Teams lose hours every week copying data across spreadsheets, inboxes, CRMs, and reporting tools.",
    solution:
      "We map your real operational workflow first, then implement reliable, auditable automations and carefully scoped AI assistants.",
    deliverables: [
      {
        title: "Workflow Mapping & Integration Design",
        description: "Clear blueprint of triggers, validations, error handling, and fallbacks.",
      },
      {
        title: "CRM & Lead Intake Automation",
        description: "Structured capture, deduplication, notification routing, and status tracking.",
      },
      {
        title: "Scoped AI Assistants",
        description: "Grounded internal helpers with clear boundaries and review controls.",
      },
    ],
    benefits: [
      "Less manual data entry and fewer dropped follow-ups",
      "Predictable retry and error handling instead of fragile scripts",
      "Human-in-the-loop controls where accuracy matters",
    ],
    technologies: ["TypeScript", "OpenAI", "Supabase", "Webhooks", "REST APIs"],
    faqs: [
      {
        question: "Do we need AI for every automation?",
        answer: "No. Deterministic workflows are often simpler, cheaper, and more reliable; we use AI where it genuinely adds value.",
      },
    ],
    relatedSlugs: ["web-software-development", "digital-marketing", "infrastructure-maintenance"],
  },
  {
    id: "svc-seo",
    slug: "seo-sem",
    categorySlug: "growth-marketing",
    categoryName: "Search & Growth",
    title: "SEO & SEM",
    shortTitle: "SEO & SEM",
    summary: "Technical SEO, local SEO, keyword strategy and Google Ads.",
    description:
      "Build durable organic visibility with clean technical foundations, helpful content architecture, and disciplined search campaigns.",
    iconName: "search",
    iconBg: "#E4F2EB",
    iconColor: "#086747",
    problem:
      "Even great websites stay invisible when crawl structure, metadata, intent alignment, or local signals are missing.",
    solution:
      "We pair technical site health with structured service/location pages, clear measurement, and honest reporting.",
    deliverables: [
      {
        title: "Technical SEO Audit & Fixes",
        description: "Canonical rules, sitemaps, structured data, internal links, and Core Web Vitals.",
      },
      {
        title: "Search Content & Keyword Architecture",
        description: "Service and topic planning built around real customer questions.",
      },
      {
        title: "Search Campaign Setup",
        description: "Focused landing pages, conversion tracking, and disciplined ad structure.",
      },
    ],
    benefits: [
      "Clean, indexable site structure without spammy tactics",
      "Transparent reporting with no guaranteed ranking gimmicks",
      "Better alignment between search intent and landing pages",
    ],
    technologies: ["Next.js SEO", "Google Search Console", "Schema.org", "Analytics"],
    faqs: [
      {
        question: "Do you guarantee first-page rankings?",
        answer: "No reputable agency can guarantee search rankings. We focus on technical quality, relevant content, and measurable improvements.",
      },
    ],
    relatedSlugs: ["google-business-solutions", "digital-marketing", "web-software-development"],
  },
  {
    id: "svc-gbp",
    slug: "google-business-solutions",
    categorySlug: "growth-marketing",
    categoryName: "Search & Growth",
    title: "Google Business Solutions",
    shortTitle: "Google Business",
    summary: "Profile setup, optimization and authentic review management.",
    description:
      "Help local customers find accurate business details, services, and trustworthy information on Google Search and Maps.",
    iconName: "map-pin",
    iconBg: "#F7EBDD",
    iconColor: "#A66A0D",
    problem:
      "Incomplete or inconsistent business listings confuse customers and weaken local discovery.",
    solution:
      "We standardize profile categories, service descriptions, imagery, and authentic customer review workflows.",
    deliverables: [
      {
        title: "Profile Setup & Accuracy Audit",
        description: "Categories, hours, service areas, links, and NAP consistency.",
      },
      {
        title: "Ongoing Content & Service Updates",
        description: "Structured updates that keep your profile accurate and helpful.",
      },
      {
        title: "Authentic Review Response Playbook",
        description: "Ethical processes to invite genuine feedback and respond thoughtfully.",
      },
    ],
    benefits: [
      "Accurate local presence across Search and Maps",
      "Clearer customer paths to call, visit, or enquire",
      "Policy-compliant reputation management",
    ],
    technologies: ["Google Business Profile", "Local Schema", "Search Console"],
    faqs: [
      {
        question: "Do you generate or buy reviews?",
        answer: "Never. We only support authentic, policy-compliant review workflows with real customers.",
      },
    ],
    relatedSlugs: ["seo-sem", "digital-marketing", "design-branding"],
  },
  {
    id: "svc-design",
    slug: "design-branding",
    categorySlug: "design-brand",
    categoryName: "Design & Brand",
    title: "Design & Branding",
    shortTitle: "Design",
    summary: "UI/UX design, brand identity and visual systems.",
    description:
      "Cohesive digital interfaces, typography systems, and visual identities built to feel calm, trustworthy, and unmistakably yours.",
    iconName: "palette",
    iconBg: "#F8ECE5",
    iconColor: "#B36A2E",
    problem:
      "Disconnected visuals and inconsistent layouts make products harder to trust and slower to evolve.",
    solution:
      "We craft practical design systems, component libraries, and brand rules that translate cleanly from Figma to code.",
    deliverables: [
      {
        title: "UI/UX Architecture & Wireframes",
        description: "User flows, responsive layouts, and accessible interaction patterns.",
      },
      {
        title: "Visual Identity & Design Tokens",
        description: "Palette, typography, spacing, iconography, and card/button guidelines.",
      },
      {
        title: "Reusable Component Specs",
        description: "Documented states for loading, empty, error, hover, and focus.",
      },
    ],
    benefits: [
      "Consistent look and feel across marketing pages and admin tools",
      "Faster feature delivery using reusable UI tokens",
      "Accessible contrast and readable typography by default",
    ],
    technologies: ["Design Systems", "Tailwind CSS", "WCAG 2.2 AA", "Responsive Grids"],
    faqs: [
      {
        question: "Can you refresh an existing site without rebuilding everything?",
        answer: "Yes. We can start with a design token system and key landing pages before expanding.",
      },
    ],
    relatedSlugs: ["web-software-development", "digital-marketing", "seo-sem"],
  },
  {
    id: "svc-marketing",
    slug: "digital-marketing",
    categorySlug: "growth-marketing",
    categoryName: "Search & Growth",
    title: "Digital Marketing",
    shortTitle: "Marketing",
    summary: "Social media, paid ads and lead generation.",
    description:
      "Structured multi-channel campaigns connecting clear messaging, landing pages, and clean lead capture.",
    iconName: "megaphone",
    iconBg: "#F7EBDD",
    iconColor: "#A66A0D",
    problem:
      "Scattered posts and generic ads attract clicks without turning attention into qualified enquiries.",
    solution:
      "We align audience messaging, creative assets, landing pages, and enquiry tracking under one clear strategy.",
    deliverables: [
      {
        title: "Channel & Messaging Strategy",
        description: "Focused positioning, content pillars, and offer clarity.",
      },
      {
        title: "Campaign & Landing Page Alignment",
        description: "Dedicated pages matched to campaign intent and mobile speed.",
      },
      {
        title: "Enquiry Funnel Tracking",
        description: "Clean attribution of qualified submissions without invasive tracking.",
      },
    ],
    benefits: [
      "Cohesive message from ad/post to enquiry form",
      "Less wasted spend on unfocused audiences",
      "Practical reporting tied to real enquiries",
    ],
    technologies: ["Landing Pages", "Paid Social", "Search Ads", "Privacy-Aware Analytics"],
    faqs: [
      {
        question: "Do you handle both content and landing pages?",
        answer: "Yes. Keeping strategy, copy, and landing pages together avoids conversion leaks.",
      },
    ],
    relatedSlugs: ["seo-sem", "google-business-solutions", "design-branding"],
  },
  {
    id: "svc-infra",
    slug: "infrastructure-maintenance",
    categorySlug: "web3-infra",
    categoryName: "Web3 & Infrastructure",
    title: "Infrastructure & Maintenance",
    shortTitle: "Infra & Maint.",
    summary: "Deployment, performance and security.",
    description:
      "Keep your web platform dependable with structured deployments, access controls, dependency updates, and monitoring.",
    iconName: "server",
    iconBg: "#E6EEF8",
    iconColor: "#305B8C",
    problem:
      "Unmaintained websites accumulate broken dependencies, slow pages, and preventable security risks.",
    solution:
      "We implement clean staging/production separation, least-privilege access, backups, and practical security reviews.",
    deliverables: [
      {
        title: "Hosting & Environment Setup",
        description: "Isolated development, staging, and production configurations.",
      },
      {
        title: "Security Hardening & Reviews",
        description: "Access control checks, headers, validation, and OWASP ASVS-guided review.",
      },
      {
        title: "Ongoing Care & Updates",
        description: "Dependency upgrades, uptime checks, and backup verification.",
      },
    ],
    benefits: [
      "Predictable releases with rollback clarity",
      "Lower risk from stale packages or misconfigured permissions",
      "Peace of mind without maintaining a full internal ops team",
    ],
    technologies: ["Vercel", "Supabase", "AWS", "PostgreSQL RLS", "CI/CD"],
    faqs: [
      {
        question: "Do you claim any site is 100% unhackable?",
        answer: "No. Security is a continuous discipline. We engineer against realistic threats and verify against OWASP ASVS Level 2.",
      },
    ],
    relatedSlugs: ["web-software-development", "web3-development", "ai-business-automation"],
  },
  {
    id: "svc-web3",
    slug: "web3-development",
    categorySlug: "web3-infra",
    categoryName: "Web3 & Infrastructure",
    title: "Web3 Development",
    shortTitle: "Web3 Dev",
    summary: "Blockchain integrations, dApps and Web3 solutions.",
    description:
      "Selective, security-conscious Web3 product interfaces and wallet/protocol integrations built alongside conventional web standards.",
    iconName: "box",
    iconBg: "#E4F2EB",
    iconColor: "#086747",
    problem:
      "Many Web3 interfaces feel confusing, fragile, or over-engineered for everyday users.",
    solution:
      "We apply clear UX, strict input validation, and clean modular web engineering when a project genuinely calls for Web3.",
    deliverables: [
      {
        title: "dApp Frontends & Wallet UX",
        description: "Clear transaction states, error recovery, and responsive layouts.",
      },
      {
        title: "Protocol & API Integrations",
        description: "Read-only indexing, verification flows, and structured off-chain state.",
      },
      {
        title: "Security-Minded Architecture",
        description: "Clear separation between public UI, off-chain backend, and on-chain actions.",
      },
    ],
    benefits: [
      "Approachable interfaces that match modern web usability",
      "Practical scoping—Web3 only where it solves a real problem",
      "Clean TypeScript codebase with maintainable integration layers",
    ],
    technologies: ["Next.js", "TypeScript", "EVM Tooling", "Supabase"],
    faqs: [
      {
        question: "Is Web3Craft exclusively a blockchain agency?",
        answer: "No. We are a multi-service digital agency. Web3 is one capability alongside web engineering, automation, design, and growth.",
      },
    ],
    relatedSlugs: ["web-software-development", "infrastructure-maintenance", "design-branding"],
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: "01",
    title: "Discover",
    description: "Understand your goals and challenges.",
    badgeColor: "#064536",
  },
  {
    number: "02",
    title: "Plan",
    description: "Define the right strategy and solution.",
    badgeColor: "#086747",
  },
  {
    number: "03",
    title: "Build",
    description: "Design, develop and bring it to life.",
    badgeColor: "#3D8569",
  },
  {
    number: "04",
    title: "Grow",
    description: "Optimize, measure and scale.",
    badgeColor: "#C98A18",
  },
];

export const FEATURED_WORK: PublicCaseStudy[] = [
  {
    id: "work-1",
    slug: "ecommerce-platform-preview",
    title: "E-commerce Platform",
    tags: ["Web Development", "Design", "Automation"],
    summary:
      "Illustrative showcase slot demonstrating how a published e-commerce and web platform case study will appear once real project data is approved.",
    clientLabel: "Dev Preview — Placeholder Slot",
    challenge:
      "Placeholder narrative slot. Final problem statement will be populated from an approved client case study inside the Admin Panel.",
    approach:
      "Placeholder narrative slot outlining architecture, design system, responsive storefront, and automated order/enquiry workflow.",
    image: "/images/work-ecommerce.jpg",
    imageAlt: "Laptop on a wooden desk displaying a modern dark-green e-commerce website interface",
    featuredRank: 1,
    serviceSlugs: ["web-software-development", "design-branding", "ai-business-automation"],
    industrySlugs: ["retail-ecommerce", "hospitality-food"],
    isDevPreview: true,
    previewNote: "Dev preview slot — replace with verified client project before launch.",
    verifiedMetricsNote: "No invented metrics displayed. Verified results appear here after approval.",
  },
  {
    id: "work-2",
    slug: "business-automation-system-preview",
    title: "Business Automation System",
    tags: ["AI Automation", "Integration", "Workflow"],
    summary:
      "Illustrative showcase slot demonstrating how a published automation and analytics dashboard case study will appear once approved.",
    clientLabel: "Dev Preview — Placeholder Slot",
    challenge:
      "Placeholder narrative slot. Real operational challenge will be entered and approved via the Admin Panel.",
    approach:
      "Placeholder narrative slot describing workflow mapping, structured database design, notification automation, and reporting dashboard.",
    image: "/images/work-automation.jpg",
    imageAlt: "Tablet on a stand showing a clean green-and-white analytics and automation dashboard",
    featuredRank: 2,
    serviceSlugs: ["ai-business-automation", "web-software-development", "infrastructure-maintenance"],
    industrySlugs: ["professional-services", "saas-technology"],
    isDevPreview: true,
    previewNote: "Dev preview slot — replace with verified client project before launch.",
    verifiedMetricsNote: "No invented metrics displayed. Verified results appear here after approval.",
  },
];

export const INDUSTRIES: PublicIndustry[] = [
  {
    id: "ind-retail",
    slug: "retail-ecommerce",
    title: "Retail & E-commerce",
    summary: "Fast storefronts, structured catalogs, search visibility, and order workflow automation.",
    description:
      "Digital platforms designed to make browsing, discovery, and customer enquiries effortless across mobile and desktop.",
    challenges: [
      "Slow mobile pages causing abandoned sessions",
      "Disconnected catalog, marketing, and customer support workflows",
    ],
    solutions: [
      "Performance-tuned Next.js storefronts and landing pages",
      "Structured SEO, Google Business optimization, and automated follow-ups",
    ],
    relatedServiceSlugs: ["web-software-development", "seo-sem", "digital-marketing"],
    faqs: [
      {
        question: "Can you improve an existing store's speed and search visibility?",
        answer: "Yes. We audit performance, structure, and customer journeys before recommending targeted rebuilds or upgrades.",
      },
    ],
  },
  {
    id: "ind-services",
    slug: "professional-services",
    title: "Professional Services",
    summary: "Trust-focused websites, structured enquiry funnels, local SEO, and workflow systems.",
    description:
      "Clear digital positioning and calm, reliable intake systems for advisory, consulting, and service-led businesses.",
    challenges: [
      "Unclear service offerings and scattered enquiry emails",
      "Limited visibility in local and high-intent search",
    ],
    solutions: [
      "Structured service pages with preselected enquiry flows",
      "Google Business Profile optimization and CRM intake automation",
    ],
    relatedServiceSlugs: ["google-business-solutions", "seo-sem", "ai-business-automation"],
    faqs: [
      {
        question: "How do enquiry forms avoid spam and lost leads?",
        answer: "In production, forms use server-side validation, rate limiting, bot checks, idempotency, and database-backed queues.",
      },
    ],
  },
  {
    id: "ind-hospitality",
    slug: "hospitality-food",
    title: "Hospitality & Local Business",
    summary: "Mobile-first websites, local discovery, authentic review workflows, and brand clarity.",
    description:
      "Help nearby customers find accurate details, explore offerings quickly, and get in touch without friction.",
    challenges: [
      "Outdated mobile menus or inconsistent business listings",
      "Difficulty standing out in local map results",
    ],
    solutions: [
      "Bright, appetizing mobile-first web experiences",
      "Google Business Profile tuning and authentic review playbooks",
    ],
    relatedServiceSlugs: ["google-business-solutions", "design-branding", "web-software-development"],
    faqs: [
      {
        question: "Do mobile users get the same content as desktop?",
        answer: "Yes. Layouts adapt cleanly down to narrow phones while keeping all essential information intact.",
      },
    ],
  },
  {
    id: "ind-saas",
    slug: "saas-technology",
    title: "SaaS & Technology",
    summary: "Product marketing sites, design systems, documentation, and internal admin tooling.",
    description:
      "Modular frontends, clean technical SEO, and thoughtful UI systems for growing software teams.",
    challenges: [
      "Marketing sites drifting out of sync with product design",
      "Technical debt slowing down content and landing page updates",
    ],
    solutions: [
      "Shared component systems in React, TypeScript, and Tailwind CSS",
      "Structured CMS workflows with draft/review/publish governance",
    ],
    relatedServiceSlugs: ["web-software-development", "design-branding", "infrastructure-maintenance"],
    faqs: [
      {
        question: "Can we collaborate with your team on ongoing releases?",
        answer: "Yes. We build clean repositories with clear documentation and structured review workflows.",
      },
    ],
  },
];

export const TEAM_MEMBERS: PublicTeamMember[] = [
  {
    id: "tm-1",
    slug: "engineering-lead-slot",
    publicName: "Engineering Lead",
    role: "Architecture & Full-Stack",
    bio: "Dev preview profile slot. Approved public bio, skills, and links will be published from the Admin Panel.",
    skills: ["Next.js", "TypeScript", "PostgreSQL", "Security"],
    photo: "/images/team-1.jpg",
    photoAlt: "Placeholder studio portrait for Engineering Lead slot",
    isDevPreview: true,
  },
  {
    id: "tm-2",
    slug: "design-lead-slot",
    publicName: "Product Design Lead",
    role: "UI/UX & Design Systems",
    bio: "Dev preview profile slot. Approved public bio, skills, and links will be published from the Admin Panel.",
    skills: ["UI/UX", "Design Systems", "Accessibility", "Brand"],
    photo: "/images/team-2.jpg",
    photoAlt: "Placeholder studio portrait for Product Design Lead slot",
    isDevPreview: true,
  },
  {
    id: "tm-3",
    slug: "automation-lead-slot",
    publicName: "Automation Specialist",
    role: "AI & Integrations",
    bio: "Dev preview profile slot. Approved public bio, skills, and links will be published from the Admin Panel.",
    skills: ["Workflows", "APIs", "AI Systems", "Data"],
    photo: "/images/team-3.jpg",
    photoAlt: "Placeholder studio portrait for Automation Specialist slot",
    isDevPreview: true,
  },
  {
    id: "tm-4",
    slug: "growth-lead-slot",
    publicName: "Growth Strategist",
    role: "SEO, SEM & Local",
    bio: "Dev preview profile slot. Approved public bio, skills, and links will be published from the Admin Panel.",
    skills: ["Technical SEO", "Local Search", "Content", "Analytics"],
    photo: "/images/team-4.jpg",
    photoAlt: "Placeholder studio portrait for Growth Strategist slot",
    isDevPreview: true,
  },
];

export const INSIGHTS: PublicInsight[] = [
  {
    id: "ins-1",
    slug: "practical-guide-to-business-automation",
    type: "article",
    categoryLabel: "GUIDE",
    badgeVariant: "teal",
    topicSlug: "automation",
    topicName: "Automation",
    title: "A Practical Guide to Business Automation",
    excerpt:
      "How to spot repetitive bottlenecks, map clean data flows, and introduce reliable automation without fragile complexity.",
    image: "/images/insight-automation.jpg",
    imageAlt: "Sleek dark laptop on a bright ivory desk beside a green potted plant",
    authorName: "Web3Craft Team",
    readingTime: "5 min read",
    sections: [
      {
        heading: "Start With the Real Workflow",
        body: "Before selecting any tool or AI model, document how work actually moves from enquiry to delivery—including edge cases, approvals, and error handling.",
      },
      {
        heading: "Prefer Simple, Observable Steps",
        body: "Reliable automation relies on clear inputs, idempotent actions, retry queues, and human review whenever an exception happens.",
      },
      {
        heading: "Measure What Matters",
        body: "Evaluate automation by reduced rework, faster response times, and data consistency—not by how many tools are chained together.",
      },
    ],
    isDevPreview: true,
  },
  {
    id: "ins-2",
    slug: "local-seo-get-found-in-your-area",
    type: "article",
    categoryLabel: "SEO",
    badgeVariant: "amber",
    topicSlug: "seo",
    topicName: "SEO",
    title: "Local SEO: How to Get Found in Your Area",
    excerpt:
      "Foundational steps for accurate business listings, clean local service pages, and authentic customer feedback.",
    image: "/images/insight-seo.jpg",
    imageAlt: "Minimalist silver magnifying glass on a white surface next to a small green plant",
    authorName: "Web3Craft Team",
    readingTime: "4 min read",
    sections: [
      {
        heading: "Keep Business Details Consistent",
        body: "Ensure your business name, categories, service areas, hours, and contact links match across your website and Google Business Profile.",
      },
      {
        heading: "Build Helpful Service Pages",
        body: "Give each core service a dedicated, clearly written page answering real customer questions instead of cramming everything onto one page.",
      },
      {
        heading: "Earn Authentic Reviews",
        body: "Ask satisfied real customers for honest feedback and respond politely to every review. Never purchase or fabricate ratings.",
      },
    ],
    isDevPreview: true,
  },
  {
    id: "ins-3",
    slug: "building-a-digital-presence-that-grows",
    type: "research",
    categoryLabel: "STRATEGY",
    badgeVariant: "forest",
    topicSlug: "strategy",
    topicName: "Strategy",
    title: "Building a Digital Presence That Actually Grows",
    excerpt:
      "Connecting brand clarity, fast responsive websites, search fundamentals, and structured lead capture into one system.",
    image: "/images/insight-strategy.jpg",
    imageAlt: "Brushed-gold king chess piece standing on a light marble chessboard in warm daylight",
    authorName: "Web3Craft Team",
    readingTime: "6 min read",
    sections: [
      {
        heading: "Treat Your Website as an Operating System",
        body: "A website works best when design, content architecture, SEO, and enquiry handling are planned together instead of bolted on separately.",
      },
      {
        heading: "Design for Every Viewport",
        body: "From wide desktop displays to narrow 320px phones, clear hierarchy and fast load times keep visitors oriented and confident.",
      },
      {
        heading: "Iterate From Verified Signals",
        body: "Review real enquiry quality, search queries, and technical performance regularly to decide what to improve next.",
      },
    ],
    methods: "Structured qualitative synthesis of Web3Craft's internal planning and architecture checklist.",
    limitations: "Illustrative strategy guide created for the Phase 1 UI prototype; no fabricated benchmark claims included.",
    references: [
      "Google Search Central — Sitemaps & Crawling Documentation",
      "W3C — Web Content Accessibility Guidelines (WCAG) 2.2",
    ],
    isDevPreview: true,
  },
];

export const GENERAL_FAQS: ServiceFaq[] = [
  {
    question: "What kind of agency is Web3Craft?",
    answer:
      "Web3Craft is an internal-team, multi-service digital agency. We combine web engineering, AI/business automation, SEO/SEM, Google Business solutions, design, digital marketing, infrastructure, and selective Web3 development.",
  },
  {
    question: "Are you a freelancer marketplace or strictly a blockchain agency?",
    answer:
      "Neither. Projects are handled by our internal multidisciplinary team, and Web3 is just one service area alongside core web, automation, design, and growth capabilities.",
  },
  {
    question: "How do we start a project?",
    answer:
      "Share your goals through the Start a Project form or Contact page. We begin with a Discover conversation to clarify scope, priorities, and the right technical path.",
  },
  {
    question: "Do you handle security, accessibility, and SEO from the start?",
    answer:
      "Yes. Semantic HTML, responsive layouts across desktop/tablet/mobile, WCAG 2.2 AA accessibility practices, technical SEO, and least-privilege security are built into our architecture—not patched on at the end.",
  },
];

export const BUDGET_BANDS = [
  "Exploring / Need guidance [TBD]",
  "Small scoped project [TBD]",
  "Standard website or automation [TBD]",
  "Custom platform / Multi-service [TBD]",
];

export const TIMELINE_OPTIONS = [
  "Flexible / Planning phase [TBD]",
  "Within 1 month [TBD]",
  "1–3 months [TBD]",
  "3+ months [TBD]",
];

export function getServiceBySlug(slug: string): PublicService | undefined {
  return SERVICES.find((s) => s.slug === slug);
}

export function getCategoryBySlug(slug: string): ServiceCategory | undefined {
  return SERVICE_CATEGORIES.find((c) => c.slug === slug);
}

export function getIndustryBySlug(slug: string): PublicIndustry | undefined {
  return INDUSTRIES.find((i) => i.slug === slug);
}

export function getWorkBySlug(slug: string): PublicCaseStudy | undefined {
  return FEATURED_WORK.find((w) => w.slug === slug);
}

export function getTeamMemberBySlug(slug: string): PublicTeamMember | undefined {
  return TEAM_MEMBERS.find((t) => t.slug === slug);
}

export function getInsightBySlug(slug: string): PublicInsight | undefined {
  return INSIGHTS.find((i) => i.slug === slug);
}
