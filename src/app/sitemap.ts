import type { MetadataRoute } from "next";
import { BRAZILIAN_UFS, SEO_CATEGORIES } from "@/lib/constants";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "https://editaisja.com.br").replace(
    /\/+$/,
    ""
  );
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/licitacoes`, lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: `${baseUrl}/login`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/termos`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: `${baseUrl}/privacidade`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  ];

  // 27 páginas completas de Estado (/licitacoes/sp, /licitacoes/mg, ...)
  const stateRoutes: MetadataRoute.Sitemap = BRAZILIAN_UFS.map((uf) => ({
    url: `${baseUrl}/licitacoes/${uf.sigla.toLowerCase()}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.85,
  }));

  // 27 UFs x 8 categorias = 216 URLs de SEO Programático
  const categoryRoutes: MetadataRoute.Sitemap = [];
  for (const uf of BRAZILIAN_UFS) {
    for (const cat of SEO_CATEGORIES) {
      categoryRoutes.push({
        url: `${baseUrl}/licitacoes/${uf.sigla.toLowerCase()}/${cat.slug}`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 0.8,
      });
    }
  }

  return [...staticRoutes, ...stateRoutes, ...categoryRoutes];
}
