import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BellRing, ExternalLink, MapPin } from "lucide-react";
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
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="text-xs text-slate-500">
          <Link href="/" className="hover:underline">
            Início
          </Link>{" "}
          /{" "}
          <Link href="/licitacoes" className="hover:underline">
            Licitações
          </Link>{" "}
          / <span className="font-semibold text-slate-800">{ufObj.sigla}</span>
        </div>

        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
          Licitações de {catObj.label} em {ufObj.nome} ({ufObj.sigla})
        </h1>
        <p className="mt-2 text-sm text-slate-600">{catObj.description}</p>

        {/* CTA DE CONVERSÃO */}
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl bg-slate-900 p-6 text-white sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-emerald-400">
              <BellRing className="h-4 w-4" />
              Monitoramento Automático
            </div>
            <h2 className="mt-1 text-lg font-bold">
              Receba novos editais de {catObj.label} ({ufObj.sigla}) no Telegram
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              Crie um alerta grátis e seja avisado assim que novas oportunidades forem publicadas no
              PNCP.
            </p>
          </div>
          <Link
            href="/login?mode=signup"
            className="shrink-0 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
          >
            Criar Alerta Grátis →
          </Link>
        </div>

        {/* LISTA DE EDITAIS */}
        <div className="mt-8 space-y-4">
          <div className="text-sm font-semibold text-slate-700">
            {editais.length} edital(is) recente(s) encontrado(s) nos últimos 7 dias:
          </div>

          {editais.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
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
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800">
                      {edital.modalidade_nome}
                    </span>
                    <DeadlineBadge isoDate={edital.data_encerramento_proposta} />
                  </div>
                  <span className="flex items-center gap-1 text-slate-500">
                    <MapPin className="h-3.5 w-3.5" />
                    {edital.municipio ? `${edital.municipio}/${edital.uf}` : edital.uf} •{" "}
                    {formatDateBR(edital.data_publicacao)}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-bold text-slate-900">{edital.orgao_nome}</h3>
                <p className="mt-1 text-sm text-slate-600">{edital.objeto_compra}</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900">
                    Valor estimado: {formatCurrencyBRL(edital.valor_estimado)}
                  </span>
                  <a
                    href={edital.link_pncp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    Ver Edital Oficial no PNCP
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
