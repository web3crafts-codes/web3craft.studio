import type { MetadataRoute } from "next";
import { getPublishedHomeBundle } from "@/lib/data/public-queries";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");
  const now = new Date();
  const { services, featuredWork, industries, insights, team } =
    await getPublishedHomeBundle();

  const staticRoutes = [
    "",
    "/services",
    "/work",
    "/industries",
    "/about",
    "/team",
    "/insights",
    "/contact",
    "/start-a-project",
    "/privacy",
    "/terms",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
  }));

  return [
    ...staticRoutes,
    ...services.map((s) => ({ url: `${baseUrl}/services/${s.slug}`, lastModified: now })),
    ...featuredWork.map((w) => ({ url: `${baseUrl}/work/${w.slug}`, lastModified: now })),
    ...industries.map((i) => ({ url: `${baseUrl}/industries/${i.slug}`, lastModified: now })),
    ...insights.map((p) => ({ url: `${baseUrl}/insights/${p.slug}`, lastModified: now })),
    ...team.map((t) => ({ url: `${baseUrl}/team/${t.slug}`, lastModified: now })),
  ];
}
