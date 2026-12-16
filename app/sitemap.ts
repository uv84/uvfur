import type { MetadataRoute } from "next";
import { getActiveProductSlugs } from "@/lib/catalog";

function getSiteOrigin() {
  const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const deploymentHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
    process.env.VERCEL_URL?.trim();
  const origin =
    configuredOrigin ||
    (deploymentHost ? `https://${deploymentHost}` : "http://localhost:3000");

  return new URL(origin).origin;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getSiteOrigin();
  const productSlugs = await getActiveProductSlugs();

  return [
    {
      url: `${origin}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${origin}/products`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${origin}/contact-us`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...productSlugs.map((slug) => ({
      url: `${origin}/products/${encodeURIComponent(slug)}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
