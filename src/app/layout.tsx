import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "RadarPNCP — Alertas Automáticos de Licitações Públicas no Telegram",
    template: "%s | RadarPNCP",
  },
  description:
    "Monitore automaticamente pregões eletrônicos e dispensas de licitação direto da API oficial do PNCP. Receba alertas filtrados no Telegram e E-mail a partir de R$ 0.",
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
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
