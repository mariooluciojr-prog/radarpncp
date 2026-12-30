import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "RadarPNCP — Inteligência e Alertas de Licitações Públicas no Telegram",
    template: "%s | RadarPNCP",
  },
  description:
    "Monitore automaticamente pregões eletrônicos e dispensas de licitação direto da API oficial do PNCP (Lei 14.133/2021). Receba alertas filtrados no Telegram e E-mail.",
  keywords: [
    "licitações públicas",
    "PNCP",
    "alerta de licitações",
    "pregão eletrônico",
    "dispensa de licitação",
    "vender para o governo",
    "MEI licitação",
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
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased selection:bg-emerald-200 selection:text-emerald-950">
        {children}
      </body>
    </html>
  );
}
