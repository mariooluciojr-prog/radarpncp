import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { LiveSearchPreview } from "@/components/LiveSearchPreview";
import { Navbar } from "@/components/Navbar";
import { BRAZILIAN_UFS, SEO_CATEGORIES } from "@/lib/constants";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Licitações Públicas Abertas no PNCP por Estado e Categoria",
  description:
    "Pesquise pregões eletrônicos e dispensas de licitação abertas no Brasil em tempo real. Filtre por estado, cidade e segmento.",
};

export default async function LicitacoesHubPage() {
  const supabase = await createServerSupabaseClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  const isAuthenticated = Boolean(user);

  const topUfs = BRAZILIAN_UFS.filter((u) =>
    ["SP", "MG", "RJ", "PR", "RS", "SC", "BA", "DF", "GO", "PE", "CE", "ES"].includes(u.sigla)
  );

  return (
    <div className="min-h-screen bg-[#F6F5F0] text-[#111315]">
      <Navbar isAuthenticated={isAuthenticated} variant="light" />

      {/* CABEÇALHO EDITORIAL */}
      <section className="border-b border-[#E2E0D8] bg-[#F6F5F0] py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="font-mono text-[11px] text-[#7A828A]">
            <Link href="/" className="transition-colors hover:text-[#111315]">
              Início
            </Link>{" "}
            / <span className="font-semibold text-[#0B3B2E]">Editais Abertos</span>
          </div>

          <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <h1 className="font-editorial text-3xl font-medium tracking-tight text-[#111315] sm:text-4xl lg:text-5xl">
                Diretório nacional de licitações públicas.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#525961] sm:text-base">
                Pesquise pregões eletrônicos e dispensas publicados nos últimos dias direto na API
                oficial do PNCP, ou navegue por estado e segmento.
              </p>
            </div>

            <Link
              href={isAuthenticated ? "/dashboard" : "/login?mode=signup"}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-[#0B3B2E] px-5 py-3 text-sm font-semibold text-[#FAFAF7] transition-colors hover:bg-[#0E4F3D]"
            >
              Receber alertas no Telegram
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <LiveSearchPreview initialKeyword="" initialUf="" autoLoad />

        {/* DIRETÓRIO COMPLETO DOS 27 ESTADOS */}
        <section className="mt-16 border-t border-[#E2E0D8] pt-12">
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B3B2E]">
            Cobertura Nacional
          </div>
          <h2 className="font-editorial mt-1.5 text-3xl font-medium tracking-tight text-[#111315]">
            Explorar por Estado (27 UFs)
          </h2>
          <p className="mt-1 text-sm text-[#525961]">
            Acesse a página dedicada de cada unidade federativa com busca pré-filtrada.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {BRAZILIAN_UFS.map((uf) => (
              <Link
                key={uf.sigla}
                href={`/licitacoes/${uf.sigla.toLowerCase()}`}
                className="group flex items-center justify-between rounded-md border border-[#D8D5CB] bg-white px-3.5 py-2.5 transition-colors hover:border-[#0B3B2E] hover:bg-[#0B3B2E] hover:text-white"
              >
                <span className="truncate text-xs font-medium text-[#111315] group-hover:text-white">
                  {uf.nome}
                </span>
                <span className="ml-2 font-mono text-[11px] font-semibold text-[#0B3B2E] group-hover:text-[#8CE0BF]">
                  {uf.sigla}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* MATRIZ CATEGORIA x ESTADO */}
        <section className="mt-16 border-t border-[#E2E0D8] pt-12">
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B3B2E]">
            Segmentos
          </div>
          <h2 className="font-editorial mt-1.5 text-3xl font-medium tracking-tight text-[#111315]">
            Navegar por Categoria e Estado
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {SEO_CATEGORIES.map((cat) => (
              <div
                key={cat.slug}
                className="rounded-lg border border-[#D8D5CB] bg-white p-6 transition-colors hover:border-[#0B3B2E]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-editorial text-xl font-medium text-[#111315]">
                      {cat.label}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#525961]">{cat.description}</p>
                  </div>
                  <Link
                    href={`/licitacoes/sp/${cat.slug}`}
                    className="shrink-0 rounded border border-[#D8D5CB] p-1.5 text-[#111315] transition-colors hover:border-[#0B3B2E] hover:bg-[#0B3B2E] hover:text-white"
                    aria-label={`Ver ${cat.label}`}
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#ECEAE2] pt-4">
                  {topUfs.map((uf) => (
                    <Link
                      key={uf.sigla}
                      href={`/licitacoes/${uf.sigla.toLowerCase()}/${cat.slug}`}
                      className="rounded border border-[#E2E0D8] bg-[#FAFAF7] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#374151] transition-colors hover:border-[#0B3B2E] hover:bg-[#0B3B2E] hover:text-white"
                    >
                      {uf.sigla}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
