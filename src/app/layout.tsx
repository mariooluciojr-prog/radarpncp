import type { Metadata } from "next";
import "./globals.css";

const APP_URL = (process.env.NEXT_PUBLIC_APP_URL ?? "https://editaisja.com.br").replace(
  /\/+$/,
  ""
);

const TELEGRAM_BOT = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME?.replace(/^@/, "");

const SITE_TITLE = "EditaisJá — Alertas de Licitações do PNCP no Telegram";
const SITE_DESCRIPTION =
  "Monitore pregões eletrônicos e dispensas direto da API oficial do PNCP. Busque pelo CNPJ e receba alertas no Telegram a partir de R$ 0.";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | EditaisJá",
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: APP_URL,
    siteName: "EditaisJá",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  keywords: [
    "EditaisJá",
    "licitações públicas",
    "editais abertos",
    "PNCP",
    "alerta de licitações",
    "pregão eletrônico",
    "dispensa de licitação",
    "vender para o governo",
    "MEI licitação",
  ],
};

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${APP_URL}/#organization`,
      name: "EditaisJá",
      url: APP_URL,
      logo: `${APP_URL}/icon.svg`,
      sameAs: TELEGRAM_BOT ? [`https://t.me/${TELEGRAM_BOT}`] : [APP_URL],
      description:
        "Plataforma brasileira independente de monitoramento e alertas inteligentes de licitações públicas integrada à API oficial do PNCP (Lei 14.133/2021).",
      areaServed: {
        "@type": "Country",
        name: "Brazil",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${APP_URL}/#website`,
      url: APP_URL,
      name: "EditaisJá",
      inLanguage: "pt-BR",
      publisher: { "@id": `${APP_URL}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: `${APP_URL}/licitacoes?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${APP_URL}/#software`,
      name: "EditaisJá",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web, Telegram",
      inLanguage: "pt-BR",
      url: APP_URL,
      description: SITE_DESCRIPTION,
      publisher: { "@id": `${APP_URL}/#organization` },
      offers: [
        {
          "@type": "Offer",
          name: "Plano Starter Grátis",
          price: "0.00",
          priceCurrency: "BRL",
          availability: "https://schema.org/InStock",
        },
        {
          "@type": "Offer",
          name: "Plano Pro Mensal (Pix)",
          price: "39.90",
          priceCurrency: "BRL",
          availability: "https://schema.org/InStock",
        },
        {
          "@type": "Offer",
          name: "Plano Pro Anual (Pix)",
          price: "349.00",
          priceCurrency: "BRL",
          availability: "https://schema.org/InStock",
        },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400;1,6..72,500&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />
      </head>
      <body className="min-h-screen bg-[#F6F5F0] font-sans text-[#111315] antialiased selection:bg-[#0B3B2E] selection:text-[#F6F5F0]">
        {children}
      </body>
    </html>
  );
}
