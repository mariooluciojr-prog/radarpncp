import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, MapPin, Share2 } from "lucide-react";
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

export const revalidate = 3600;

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
    <div className="min-h-screen bg-[#F6F5F0] text-[#111315]">
      <Navbar isAuthenticated={isAuthenticated} variant="light" />

      <section className="border-b border-[#E2E0D8] bg-[#F6F5F0] py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="font-mono text-[11px] text-[#7A828A]">
            <Link href="/" className="transition-colors hover:text-[#111315]">
              Início
            </Link>{" "}
            /{" "}
            <Link href="/licitacoes" className="transition-colors hover:text-[#111315]">
              Editais
            </Link>{" "}
            /{" "}
            <Link
              href={`/licitacoes/${ufObj.sigla.toLowerCase()}`}
              className="transition-colors hover:text-[#111315]"
            >
              {ufObj.sigla}
            </Link>{" "}
            / <span className="font-semibold text-[#0B3B2E]">{catObj.label}</span>
          </div>

          <h1 className="font-editorial mt-4 text-3xl font-medium tracking-tight text-[#111315] sm:text-4xl">
            Licitações de {catObj.label} em {ufObj.nome} ({ufObj.sigla})
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#525961]">
            {catObj.description}
          </p>

          {/* Barra de conversão em Verde-Floresta */}
          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-lg bg-[#0B3B2E] p-5 text-[#FAFAF7] sm:flex-row sm:items-center">
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#8CE0BF]">
                Monitoramento Automático no Telegram
              </div>
              <p className="mt-1 text-sm text-[#EAF4EF]">
                Receba novos editais de <strong className="text-white">{catObj.label}</strong> em{" "}
                <strong className="text-white">{ufObj.sigla}</strong> assim que publicados no PNCP.
              </p>
            </div>
            <Link
              href={isAuthenticated ? "/dashboard" : "/login?mode=signup"}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#F6F5F0] px-5 py-2.5 text-xs font-semibold text-[#0B3B2E] transition-colors hover:bg-white"
            >
              Criar alerta gratuito
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-[#525961]">
            <strong className="font-mono text-[#111315]">{editais.length}</strong> edital(is)
            publicado(s) nos últimos 7 dias em {ufObj.sigla}:
          </div>
          <Link
            href={`/licitacoes/${ufObj.sigla.toLowerCase()}`}
            className="text-xs font-semibold text-[#0B3B2E] underline-offset-4 hover:underline"
          >
            ← Ver todos os segmentos em {ufObj.sigla}
          </Link>
        </div>

        {editais.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#D8D5CB] bg-white p-10 text-center">
            <p className="text-sm text-[#525961]">
              Nenhum edital publicado nos últimos 7 dias para essa combinação exata. Ative um alerta
              gratuito para ser avisado assim que o próximo for publicado.
            </p>
            <Link
              href="/licitacoes"
              className="mt-4 inline-block text-sm font-semibold text-[#0B3B2E] underline-offset-4 hover:underline"
            >
              Consultar em todo o Brasil →
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-[#D8D5CB] bg-white divide-y divide-[#ECEAE2]">
            {editais.map((edital) => (
              <article
                key={edital.numero_controle_pncp}
                className="grid grid-cols-1 gap-4 p-5 transition-colors hover:bg-[#FAFAF7] md:grid-cols-12 md:items-center"
              >
                <div className="md:col-span-8">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-mono font-semibold uppercase tracking-wide text-[#0B3B2E]">
                      {edital.modalidade_nome}
                    </span>
                    <span className="text-[#D8D5CB]">•</span>
                    <span className="inline-flex items-center gap-1 text-[#525961]">
                      <MapPin className="h-3 w-3 text-[#7A828A]" />
                      {edital.municipio ? `${edital.municipio}/${edital.uf}` : edital.uf}
                    </span>
                    <span className="text-[#D8D5CB]">•</span>
                    <span className="font-mono text-[#7A828A]">
                      {formatDateBR(edital.data_publicacao)}
                    </span>
                    <DeadlineBadge isoDate={edital.data_encerramento_proposta} />
                  </div>

                  <h2 className="mt-2 text-base font-semibold text-[#111315]">
                    {edital.orgao_nome}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-[#525961]">
                    {edital.objeto_compra}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F0EFE9] pt-3 md:col-span-4 md:flex-col md:items-end md:border-t-0 md:pt-0">
                  <div className="text-left md:text-right">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#7A828A]">
                      Valor estimado
                    </div>
                    <div className="font-mono text-sm font-semibold text-[#111315] tabular-nums">
                      {formatCurrencyBRL(edital.valor_estimado)}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <a
                      href={buildWhatsappShareUrl(edital)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#525961] transition-colors hover:text-[#0B3B2E]"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                    <a
                      href={edital.link_pncp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded border border-[#111315] px-3 py-1.5 text-xs font-semibold text-[#111315] transition-colors hover:bg-[#111315] hover:text-white"
                    >
                      Ver no PNCP
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
