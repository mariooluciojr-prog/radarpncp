import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, BellRing, Building2, MapPin, Share2 } from "lucide-react";
import { DeadlineBadge } from "@/components/DeadlineBadge";
import { Navbar } from "@/components/Navbar";
import {
  BRAZILIAN_UFS,
  SEO_CATEGORIES,
  formatCurrencyBRL,
  formatDateBR,
} from "@/lib/constants";
import { filterEditaisByKeywords } from "@/lib/matcher";
import { fetchRecentEditaisBatch } from "@/lib/pncp";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Edital } from "@/lib/types";

export const revalidate = 3600; // Revalida a cada 1 hora (SEO rápido e custo R$ 0)

interface PageProps {
  params: Promise<{
    uf: string;
    categoria: string;
  }>;
}

function resolveRoute(ufParam: string, categoriaParam: string) {
  const ufObj = BRAZILIAN_UFS.find((u) => u.sigla.toLowerCase() === ufParam.toLowerCase());
  const catObj = SEO_CATEGORIES.find((c) => c.slug === categoriaParam.toLowerCase());
  return { ufObj, catObj };
}

function buildWhatsappShareUrl(edital: Edital) {
  const local = edital.municipio ? `${edital.municipio}/${edital.uf}` : edital.uf;
  const text = [
    `📡 *Licitação encontrada no RadarPNCP*`,
    `🏛 *Órgão:* ${edital.orgao_nome} (${local})`,
    `💰 *Valor estimado:* ${formatCurrencyBRL(edital.valor_estimado)}`,
    `📝 *Objeto:* ${edital.objeto_compra.slice(0, 220)}`,
    `🔗 *Edital:* ${edital.link_pncp}`,
  ].join("\n");
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { uf, categoria } = await params;
  const { ufObj, catObj } = resolveRoute(uf, categoria);

  if (!ufObj || !catObj) {
    return { title: "Licitações não encontradas" };
  }

  return {
    title: `Licitações de ${catObj.label} em ${ufObj.nome} (${ufObj.sigla})`,
    description: `Veja pregões eletrônicos e dispensas de licitação abertas de ${catObj.label} em ${ufObj.nome} (${ufObj.sigla}). Atualizado automaticamente via PNCP.`,
  };
}

export default async function ProgrammaticSeoPage({ params }: PageProps) {
  const { uf, categoria } = await params;
  const { ufObj, catObj } = resolveRoute(uf, categoria);

  if (!ufObj || !catObj) {
    notFound();
  }

  const supabase = await createServerSupabaseClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  const isAuthenticated = Boolean(user);

  let editais: Edital[] = [];
  try {
    const raw = await fetchRecentEditaisBatch({
      uf: ufObj.sigla,
      daysBack: 7,
      modalidades: [6, 8],
      maxPagesPerModalidade: 2,
    });
    editais = filterEditaisByKeywords(raw, catObj.keywords);
  } catch {
    editais = [];
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar isAuthenticated={isAuthenticated} variant="dark" />

      {/* CABEÇALHO ESCURO EXECUTIVO */}
      <section className="relative overflow-hidden bg-[#070B14] pb-14 pt-10 text-white">
        <div aria-hidden="true" className="bg-grid-dark pointer-events-none absolute inset-0" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-72 w-[720px] -translate-x-1/2 rounded-full bg-gradient-to-b from-emerald-500/20 via-teal-500/10 to-transparent blur-3xl"
        />

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
          <div className="text-xs text-slate-400">
            <Link href="/" className="transition hover:text-white">
              Início
            </Link>{" "}
            /{" "}
            <Link href="/licitacoes" className="transition hover:text-white">
              Licitações
            </Link>{" "}
            /{" "}
            <Link
              href={`/licitacoes/${ufObj.sigla.toLowerCase()}`}
              className="transition hover:text-white"
            >
              {ufObj.sigla}
            </Link>{" "}
            / <span className="font-semibold text-emerald-400">{catObj.label}</span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Licitações de {catObj.label} em {ufObj.nome} ({ufObj.sigla})
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
            {catObj.description}
          </p>

          {/* CTA INTEGRADO NO HERO */}
          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-md sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                <BellRing className="h-4 w-4" />
                Monitoramento Automático no Telegram
              </div>
              <p className="mt-1 text-sm text-slate-200">
                Seja avisado assim que novos editais de <strong>{catObj.label}</strong> em{" "}
                <strong>{ufObj.sigla}</strong> forem publicados no PNCP.
              </p>
            </div>
            <Link
              href={isAuthenticated ? "/dashboard" : "/login?mode=signup"}
              className="shrink-0 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
            >
              Criar Alerta Grátis →
            </Link>
          </div>
        </div>
      </section>

      {/* LISTA DE EDITAIS */}
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm font-semibold text-slate-700">
            <span className="font-mono font-bold text-slate-900">{editais.length}</span> edital(is)
            recente(s) nos últimos 7 dias em {ufObj.sigla}:
          </div>
          <Link
            href="/licitacoes"
            className="text-xs font-semibold text-emerald-700 hover:underline"
          >
            ← Ver outros estados e categorias
          </Link>
        </div>

        <div className="space-y-3.5">
          {editais.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="text-sm text-slate-600">
                Nenhum edital publicado nos últimos 7 dias para essa combinação exata. Ative um
                alerta grátis para ser avisado assim que o próximo for publicado!
              </p>
              <Link
                href="/licitacoes"
                className="mt-4 inline-block text-sm font-semibold text-emerald-700 hover:underline"
              >
                Fazer busca personalizada em todo o Brasil →
              </Link>
            </div>
          ) : (
            editais.map((edital) => (
              <article
                key={edital.numero_controle_pncp}
                className="group relative rounded-2xl border border-slate-200/90 bg-white p-5 pl-6 shadow-xs transition hover:border-emerald-300 hover:shadow-md hover:shadow-slate-200/50"
              >
                <span
                  aria-hidden="true"
                  className="absolute bottom-4 left-0 top-4 w-1 rounded-r-full bg-emerald-500/80 transition group-hover:bg-emerald-600"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                      {edital.modalidade_nome}
                    </span>
                    <DeadlineBadge isoDate={edital.data_encerramento_proposta} />
                  </div>
                  <span className="flex items-center gap-1 text-slate-500">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {edital.municipio ? `${edital.municipio}/${edital.uf}` : edital.uf} •{" "}
                    {formatDateBR(edital.data_publicacao)}
                  </span>
                </div>

                <h2 className="mt-2.5 flex items-center gap-1.5 text-base font-bold text-slate-900">
                  <Building2 className="h-4 w-4 shrink-0 text-slate-400" />
                  <span>{edital.orgao_nome}</span>
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {edital.objeto_compra}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                  <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                    {formatCurrencyBRL(edital.valor_estimado)}
                  </span>
                  <div className="flex items-center gap-3">
                    <a
                      href={buildWhatsappShareUrl(edital)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-emerald-700"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                    <a
                      href={edital.link_pncp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-600"
                    >
                      Ver Edital no PNCP
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
