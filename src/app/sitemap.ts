import type { MetadataRoute } from "next";
import { BRAZILIAN_UFS, SEO_CATEGORIES } from "@/lib/constants";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://radarpncp.vercel.app";
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/licitacoes`, lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: `${baseUrl}/login`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  // Gera automaticamente 27 UFs x 8 categorias = 216 URLs de SEO Programático
  const seoRoutes: MetadataRoute.Sitemap = [];
  for (const uf of BRAZILIAN_UFS) {
    for (const cat of SEO_CATEGORIES) {
      seoRoutes.push({
        url: `${baseUrl}/licitacoes/${uf.sigla.toLowerCase()}/${cat.slug}`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 0.8,
      });
    }
  }

  return [...staticRoutes, ...seoRoutes];
}
