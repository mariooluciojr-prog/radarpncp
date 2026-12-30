import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "https://editaisja.com.br").replace(
    /\/+$/,
    ""
  );
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/licitacoes"],
        disallow: ["/dashboard", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
