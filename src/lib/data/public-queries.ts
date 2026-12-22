import { unstable_cache } from "next/cache";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/env";
import {
  FEATURED_WORK,
  getCategoryBySlug,
  getIndustryBySlug,
  getInsightBySlug,
  getServiceBySlug,
  getTeamMemberBySlug,
  getWorkBySlug,
  INDUSTRIES,
  INSIGHTS,
  SERVICES,
  TEAM_MEMBERS,
} from "@/lib/mock/public-data";
import type { PublicService } from "@/types/public";

const ICON_BY_SLUG: Record<
  string,
  { iconName: PublicService["iconName"]; iconBg: string; iconColor: string }
> = {
  "web-software-development": { iconName: "code", iconBg: "#E4F2EB", iconColor: "#086747" },
  "ai-business-automation": { iconName: "cpu", iconBg: "#F7EBDD", iconColor: "#A66A0D" },
  "seo-sem": { iconName: "search", iconBg: "#E4F2EB", iconColor: "#086747" },
  "google-business-solutions": { iconName: "map-pin", iconBg: "#F7EBDD", iconColor: "#A66A0D" },
  "design-branding": { iconName: "palette", iconBg: "#F8ECE5", iconColor: "#B36A2E" },
  "digital-marketing": { iconName: "megaphone", iconBg: "#F7EBDD", iconColor: "#A66A0D" },
  "infrastructure-maintenance": { iconName: "server", iconBg: "#E6EEF8", iconColor: "#305B8C" },
  "web3-development": { iconName: "box", iconBg: "#E4F2EB", iconColor: "#086747" },
};

export interface LivePublicBundle {
  services: {
    id: string;
    slug: string;
    title: string;
    summary: string;
    categoryName: string;
    iconName: PublicService["iconName"];
    iconBg: string;
    iconColor: string;
  }[];
  featuredWork: {
    id: string;
    slug: string;
    title: string;
    tags: string[];
    summary: string;
    image: string;
    imageAlt: string;
  }[];
  industries: {
    id: string;
    slug: string;
    title: string;
    summary: string;
  }[];
  team: {
    id: string;
    slug: string;
    publicName: string;
    role: string;
    photo: string;
    photoAlt: string;
  }[];
  insights: {
    id: string;
    slug: string;
    type: string;
    categoryLabel: string;
    badgeVariant: "teal" | "amber" | "forest";
    title: string;
    excerpt: string;
    image: string;
    imageAlt: string;
  }[];
}

export const getPublishedHomeBundle = unstable_cache(
  async (): Promise<LivePublicBundle> => {
    if (!isSupabaseConfigured()) {
      return {
        services: SERVICES.map((s) => ({
          id: s.id,
          slug: s.slug,
          title: s.title,
          summary: s.summary,
          categoryName: s.categoryName,
          iconName: s.iconName,
          iconBg: s.iconBg,
          iconColor: s.iconColor,
        })),
        featuredWork: FEATURED_WORK.map((w) => ({
          id: w.id,
          slug: w.slug,
          title: w.title,
          tags: w.tags,
          summary: w.summary,
          image: w.image,
          imageAlt: w.imageAlt,
        })),
        industries: INDUSTRIES.map((i) => ({
          id: i.id,
          slug: i.slug,
          title: i.title,
          summary: i.summary,
        })),
        team: TEAM_MEMBERS.map((t) => ({
          id: t.id,
          slug: t.slug,
          publicName: t.publicName,
          role: t.role,
          photo: t.photo,
          photoAlt: t.photoAlt,
        })),
        insights: INSIGHTS.map((p) => ({
          id: p.id,
          slug: p.slug,
          type: p.type,
          categoryLabel: p.categoryLabel,
          badgeVariant: p.badgeVariant,
          title: p.title,
          excerpt: p.excerpt,
          image: p.image,
          imageAlt: p.imageAlt,
        })),
      };
    }

    const supabase = createSupabasePublicClient();

  const [
    { data: svcRows },
    { data: csRows },
    { data: indRows },
    { data: tmRows },
    { data: insRows },
  ] = await Promise.all([
    supabase
      .from("services")
      .select("id, slug, title, summary, sort_order, service_categories(name)")
      .eq("status", "published")
      .order("sort_order", { ascending: true }),
    supabase
      .from("case_studies")
      .select("id, slug, title, summary, featured_rank, media_assets(object_key, alt)")
      .eq("status", "published")
      .eq("consent_status", "approved")
      .order("featured_rank", { ascending: true }),
    supabase
      .from("industries")
      .select("id, slug, title, summary")
      .eq("status", "published")
      .order("title", { ascending: true }),
    supabase
      .from("team_members")
      .select("id, slug, public_name, title, sort_order, media_assets(object_key, alt)")
      .eq("status", "published")
      .order("sort_order", { ascending: true }),
    supabase
      .from("insights")
      .select("id, slug, type, title, excerpt, media_assets(object_key, alt)")
      .eq("status", "published")
      .order("published_at", { ascending: false }),
  ]);

  return {
    services: (svcRows ?? []).map((row) => {
      const icon = ICON_BY_SLUG[row.slug] ?? {
        iconName: "code" as const,
        iconBg: "#E4F2EB",
        iconColor: "#086747",
      };
      const cat = Array.isArray(row.service_categories)
        ? row.service_categories[0]
        : row.service_categories;
      return {
        id: row.id,
        slug: row.slug,
        title: row.title,
        summary: row.summary,
        categoryName: cat?.name ?? "Digital Service",
        ...icon,
      };
    }),
    featuredWork: (csRows ?? []).map((row) => {
      const media = Array.isArray(row.media_assets)
        ? row.media_assets[0]
        : row.media_assets;
      return {
        id: row.id,
        slug: row.slug,
        title: row.title,
        tags: row.summary ? row.summary.split("•").map((t: string) => t.trim()) : ["Case Study"],
        summary: row.summary,
        image: media?.object_key ?? "/images/work-ecommerce.jpg",
        imageAlt: media?.alt ?? row.title,
      };
    }),
    industries: (indRows ?? []).map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      summary: row.summary,
    })),
    team: (tmRows ?? []).map((row) => {
      const media = Array.isArray(row.media_assets)
        ? row.media_assets[0]
        : row.media_assets;
      return {
        id: row.id,
        slug: row.slug,
        publicName: row.public_name,
        role: row.title,
        photo: media?.object_key ?? "/images/team-1.jpg",
        photoAlt: media?.alt ?? row.public_name,
      };
    }),
    insights: (insRows ?? []).map((row, index) => {
      const media = Array.isArray(row.media_assets)
        ? row.media_assets[0]
        : row.media_assets;
      return {
        id: row.id,
        slug: row.slug,
        type: row.type,
        categoryLabel: row.type === "research" ? "STRATEGY" : index === 1 ? "SEO" : "GUIDE",
        badgeVariant:
          row.type === "research" ? "forest" : index === 1 ? "amber" : "teal",
        title: row.title,
        excerpt: row.excerpt,
        image: media?.object_key ?? "/images/insight-automation.jpg",
        imageAlt: media?.alt ?? row.title,
      };
    }),
  };
  },
  ["public-home-bundle"],
  { revalidate: 60, tags: ["public-content"] }
);

export async function getPublishedServiceDetail(slug: string) {
  const mock = getServiceBySlug(slug);
  if (!isSupabaseConfigured()) return mock ?? null;

  const supabase = createSupabasePublicClient();
  const { data } = await supabase
    .from("services")
    .select("id, slug, title, summary, body, service_categories(slug, name)")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (!data) return null;
  const cat = Array.isArray(data.service_categories)
    ? data.service_categories[0]
    : data.service_categories;
  const icon = ICON_BY_SLUG[data.slug] ?? {
    iconName: "code" as const,
    iconBg: "#E4F2EB",
    iconColor: "#086747",
  };

  return {
    id: data.id,
    slug: data.slug,
    categorySlug: (cat?.slug ?? mock?.categorySlug ?? "engineering") as PublicService["categorySlug"],
    categoryName: cat?.name ?? mock?.categoryName ?? "Digital Services",
    title: data.title,
    shortTitle: mock?.shortTitle ?? data.title,
    summary: data.summary,
    description: data.body || data.summary || mock?.description || "",
    ...icon,
    problem: mock?.problem ?? "Structured digital engineering tailored to your operational goals.",
    solution: mock?.solution ?? (data.body || data.summary),
    deliverables: mock?.deliverables ?? [],
    benefits: mock?.benefits ?? [],
    technologies: mock?.technologies ?? ["Next.js", "TypeScript", "Supabase"],
    faqs: mock?.faqs ?? [],
    relatedSlugs: mock?.relatedSlugs ?? [],
  };
}

export async function getPublishedCategoryDetail(slug: string) {
  const mock = getCategoryBySlug(slug);
  if (!isSupabaseConfigured()) {
    if (!mock) return null;
    return {
      category: mock,
      services: SERVICES.filter((s) => s.categorySlug === mock.slug),
    };
  }

  const supabase = createSupabasePublicClient();
  const { data: cat } = await supabase
    .from("service_categories")
    .select("id, slug, name, description, sort_order")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (!cat) return null;

  const { data: svcs } = await supabase
    .from("services")
    .select("id, slug, title, summary")
    .eq("category_id", cat.id)
    .eq("status", "published")
    .order("sort_order", { ascending: true });

  return {
    category: {
      id: cat.id,
      slug: cat.slug as NonNullable<typeof mock>["slug"],
      name: cat.name,
      description: cat.description,
      sortOrder: cat.sort_order,
    },
    services: (svcs ?? []).map((s) => {
      const icon = ICON_BY_SLUG[s.slug] ?? {
        iconName: "code" as const,
        iconBg: "#E4F2EB",
        iconColor: "#086747",
      };
      return {
        id: s.id,
        slug: s.slug,
        title: s.title,
        summary: s.summary,
        description: s.summary,
        ...icon,
      };
    }),
  };
}

export async function getPublishedWorkDetail(slug: string) {
  const mock = getWorkBySlug(slug);
  if (!isSupabaseConfigured()) return mock ?? null;

  const supabase = createSupabasePublicClient();
  const { data } = await supabase
    .from("case_studies")
    .select("id, slug, title, public_client_label, challenge, solution, summary, media_assets(object_key, alt)")
    .eq("slug", slug)
    .eq("status", "published")
    .eq("consent_status", "approved")
    .maybeSingle();

  if (!data) return null;
  const media = Array.isArray(data.media_assets)
    ? data.media_assets[0]
    : data.media_assets;

  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    clientLabel: data.public_client_label,
    tags: data.summary ? data.summary.split("•").map((t: string) => t.trim()) : ["Case Study"],
    summary: data.summary,
    challenge: data.challenge || mock?.challenge || "",
    approach: data.solution || mock?.approach || "",
    image: media?.object_key ?? mock?.image ?? "/images/work-ecommerce.jpg",
    imageAlt: media?.alt ?? data.title,
    verifiedMetricsNote:
      mock?.verifiedMetricsNote ?? "Verified results appear here once approved.",
  };
}

export async function getPublishedIndustryDetail(slug: string) {
  const mock = getIndustryBySlug(slug);
  if (!isSupabaseConfigured()) return mock ?? null;

  const supabase = createSupabasePublicClient();
  const { data } = await supabase
    .from("industries")
    .select("id, slug, title, summary, body")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (!data) return null;
  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    summary: data.summary,
    description: data.body || data.summary,
    challenges: mock?.challenges ?? ["Fragmented digital tools and manual workflows"],
    solutions: mock?.solutions ?? [data.summary],
    relatedServiceSlugs: mock?.relatedServiceSlugs ?? [],
    faqs: mock?.faqs ?? [],
  };
}

export async function getPublishedInsightDetail(slug: string) {
  const mock = getInsightBySlug(slug);
  if (!isSupabaseConfigured()) return mock ?? null;

  const supabase = createSupabasePublicClient();
  const { data } = await supabase
    .from("insights")
    .select("id, slug, type, title, excerpt, body, media_assets(object_key, alt)")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (!data) return null;
  const media = Array.isArray(data.media_assets)
    ? data.media_assets[0]
    : data.media_assets;

  return {
    id: data.id,
    slug: data.slug,
    type: data.type as "article" | "research",
    categoryLabel: data.type === "research" ? "STRATEGY" : "GUIDE",
    badgeVariant: (data.type === "research" ? "forest" : "teal") as "forest" | "teal",
    title: data.title,
    excerpt: data.excerpt,
    image: media?.object_key ?? mock?.image ?? "/images/insight-automation.jpg",
    imageAlt: media?.alt ?? data.title,
    authorName: mock?.authorName ?? "Web3Craft Team",
    readingTime: mock?.readingTime ?? "4 min read",
    sections: mock?.sections ?? [{ heading: "Overview", body: data.body || data.excerpt }],
    methods: mock?.methods,
    limitations: mock?.limitations,
    references: mock?.references,
  };
}

export async function getPublishedTeamDetail(slug: string) {
  const mock = getTeamMemberBySlug(slug);
  if (!isSupabaseConfigured()) return mock ?? null;

  const supabase = createSupabasePublicClient();
  const { data } = await supabase
    .from("team_members")
    .select("id, slug, public_name, title, bio, skills, media_assets(object_key, alt)")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (!data) return null;
  const media = Array.isArray(data.media_assets)
    ? data.media_assets[0]
    : data.media_assets;

  return {
    id: data.id,
    slug: data.slug,
    publicName: data.public_name,
    role: data.title,
    bio: data.bio || mock?.bio || "",
    skills: Array.isArray(data.skills) ? (data.skills as string[]) : mock?.skills ?? [],
    photo: media?.object_key ?? mock?.photo ?? "/images/team-1.jpg",
    photoAlt: media?.alt ?? data.public_name,
  };
}

export interface PublicSocialLinks {
  linkedin: string;
  instagram: string;
  youtube: string;
  x: string;
}

export interface PublicSiteSettings {
  agencyName: string;
  publicContactEmail: string;
  socialLinks: PublicSocialLinks;
}

const DEFAULT_PUBLIC_SETTINGS: PublicSiteSettings = {
  agencyName: "Web3Craft",
  publicContactEmail: "",
  socialLinks: {
    linkedin: "",
    instagram: "",
    youtube: "",
    x: "",
  },
};

function sanitizeExternalHttpUrl(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.toString()
      : "";
  } catch {
    return "";
  }
}

async function fetchPublicSiteSettingsUncached(): Promise<PublicSiteSettings> {
  if (!isSupabaseConfigured()) return DEFAULT_PUBLIC_SETTINGS;

  try {
    const supabase = createSupabasePublicClient();
    const { data } = await supabase
      .from("site_settings")
      .select("validated_value")
      .eq("key", "agency_profile")
      .eq("visibility", "public")
      .maybeSingle();

    const value = (data?.validated_value ?? {}) as Record<string, unknown>;
    const rawSocial = (value.socialLinks ?? {}) as Record<string, unknown>;

    return {
      agencyName:
        typeof value.agencyName === "string" && value.agencyName.trim()
          ? value.agencyName.trim()
          : DEFAULT_PUBLIC_SETTINGS.agencyName,
      publicContactEmail:
        typeof value.publicContactEmail === "string"
          ? value.publicContactEmail.trim()
          : "",
      socialLinks: {
        linkedin: sanitizeExternalHttpUrl(rawSocial.linkedin),
        instagram: sanitizeExternalHttpUrl(rawSocial.instagram),
        youtube: sanitizeExternalHttpUrl(rawSocial.youtube),
        x: sanitizeExternalHttpUrl(rawSocial.x),
      },
    };
  } catch {
    return DEFAULT_PUBLIC_SETTINGS;
  }
}

export const getPublicSiteSettings = unstable_cache(
  fetchPublicSiteSettingsUncached,
  ["public-site-settings-v1"],
  { revalidate: 300, tags: ["public-settings"] }
);
