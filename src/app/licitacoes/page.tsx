import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BellRing, Globe2, MapPin } from "lucide-react";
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
    <div className="min-h-screen bg-slate-50">
      <Navbar isAuthenticated={isAuthenticated} variant="dark" />

      {/* HERO ESCURO EXECUTIVO */}
      <section className="relative overflow-hidden bg-[#070B14] pb-20 pt-12 text-white">
        <div aria-hidden="true" className="bg-grid-dark pointer-events-none absolute inset-0" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-80 w-[760px] -translate-x-1/2 rounded-full bg-gradient-to-b from-emerald-500/20 via-teal-500/10 to-transparent blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-xs text-slate-400">
            <Link href="/" className="transition hover:text-white">
              Início
            </Link>{" "}
            / <span className="font-semibold text-emerald-400">Licitações Abertas</span>
          </div>

          <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
                <Globe2 className="h-3.5 w-3.5" />
                Diretório Público • API Oficial PNCP (gov.br)
              </div>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Licitações Públicas Abertas no Brasil
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
                Pesquise pregões eletrônicos e dispensas publicados nos últimos dias em tempo real
                ou navegue pelos segmentos e estados abaixo.
              </p>
            </div>

            <Link
              href={isAuthenticated ? "/dashboard" : "/login?mode=signup"}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
            >
              <BellRing className="h-4 w-4" />
              Receber no Telegram
            </Link>
          </div>
        </div>
      </section>

      {/* CONSOLE DE BUSCA AO VIVO SOBREPOSTO */}
      <main className="relative z-10 mx-auto -mt-12 max-w-6xl px-4 pb-20 sm:px-6">
        <LiveSearchPreview initialKeyword="" initialUf="" autoLoad />

        {/* DIRETÓRIO COMPLETO DOS 27 ESTADOS */}
        <section className="mt-14">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-700">
            Cobertura Nacional
          </span>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
            Explorar Licitações por Estado (27 UFs)
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Acesse a página dedicada de qualquer estado brasileiro com busca ao vivo pré-filtrada.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {BRAZILIAN_UFS.map((uf) => (
              <Link
                key={uf.sigla}
                href={`/licitacoes/${uf.sigla.toLowerCase()}`}
                className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-2xs transition hover:border-emerald-400 hover:bg-emerald-50/50"
              >
                <span className="truncate text-xs font-semibold text-slate-800 group-hover:text-emerald-900">
                  {uf.nome}
                </span>
                <span className="ml-2 rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-bold text-slate-600 group-hover:bg-emerald-600 group-hover:text-white">
                  {uf.sigla}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* MATRIZ CATEGORIA x ESTADO */}
        <section className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-700">
                Diretório por Segmento
              </span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
                Navegar por Categoria e Estado
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Páginas atualizadas automaticamente de hora em hora com oportunidades abertas do
                PNCP.
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {SEO_CATEGORIES.map((cat) => (
              <div
                key={cat.slug}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-emerald-300 hover:shadow-md hover:shadow-slate-200/50"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{cat.label}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">{cat.description}</p>
                  </div>
                  <Link
                    href={`/licitacoes/sp/${cat.slug}`}
                    className="shrink-0 rounded-lg bg-emerald-50 p-2 text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
                    aria-label={`Ver ${cat.label}`}
                  >
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-4">
                  <MapPin className="mr-1 h-3.5 w-3.5 text-slate-400" />
                  {topUfs.map((uf) => (
                    <Link
                      key={uf.sigla}
                      href={`/licitacoes/${uf.sigla.toLowerCase()}/${cat.slug}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 transition hover:border-emerald-600 hover:bg-emerald-600 hover:text-white"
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
