export type ServiceCategorySlug =
  | "engineering"
  | "automation-ai"
  | "growth-marketing"
  | "design-brand"
  | "web3-infra";

export interface ServiceCategory {
  id: string;
  slug: ServiceCategorySlug;
  name: string;
  description: string;
  sortOrder: number;
}

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ServiceFeature {
  title: string;
  description: string;
}

export interface PublicService {
  id: string;
  slug: string;
  categorySlug: ServiceCategorySlug;
  categoryName: string;
  title: string;
  shortTitle: string;
  summary: string;
  description: string;
  iconName:
    | "code"
    | "cpu"
    | "search"
    | "map-pin"
    | "palette"
    | "megaphone"
    | "server"
    | "box";
  iconBg: string;
  iconColor: string;
  problem: string;
  solution: string;
  deliverables: ServiceFeature[];
  benefits: string[];
  technologies: string[];
  faqs: ServiceFaq[];
  relatedSlugs: string[];
}

export interface PublicIndustry {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  challenges: string[];
  solutions: string[];
  relatedServiceSlugs: string[];
  faqs: ServiceFaq[];
}

export interface PublicCaseStudy {
  id: string;
  slug: string;
  title: string;
  tags: string[];
  summary: string;
  clientLabel: string;
  challenge: string;
  approach: string;
  image: string;
  imageAlt: string;
  featuredRank: number | null;
  serviceSlugs: string[];
  industrySlugs: string[];
  isDevPreview: boolean;
  previewNote: string;
  verifiedMetricsNote: string;
}

export interface PublicTeamMember {
  id: string;
  slug: string;
  publicName: string;
  role: string;
  bio: string;
  skills: string[];
  photo: string;
  photoAlt: string;
  isDevPreview: boolean;
}

export type InsightType = "article" | "research";

export interface PublicInsight {
  id: string;
  slug: string;
  type: InsightType;
  categoryLabel: string;
  badgeVariant: "teal" | "amber" | "forest";
  topicSlug: string;
  topicName: string;
  title: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  authorName: string;
  readingTime: string;
  sections: { heading: string; body: string }[];
  references?: string[];
  methods?: string;
  limitations?: string;
  isDevPreview: boolean;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
  badgeColor: string;
}

export interface TechnologyItem {
  name: string;
  monogram: string;
  accent: string;
}
