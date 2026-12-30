import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { LiveSearchPreview } from "@/components/LiveSearchPreview";
import { Navbar } from "@/components/Navbar";
import { BRAZILIAN_UFS, SEO_CATEGORIES } from "@/lib/constants";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const revalidate = 3600;

interface StatePageProps {
  params: Promise<{
    uf: string;
  }>;
}

function findUf(ufParam: string) {
  return BRAZILIAN_UFS.find((u) => u.sigla.toLowerCase() === ufParam.toLowerCase());
}

export async function generateMetadata({ params }: StatePageProps): Promise<Metadata> {
  const { uf } = await params;
  const ufObj = findUf(uf);

  if (!ufObj) {
    return { title: "Estado não encontrado" };
  }

  return {
    title: `Licitações Públicas Abertas em ${ufObj.nome} (${ufObj.sigla})`,
    description: `Consulte pregões eletrônicos e dispensas de licitação abertas em ${ufObj.nome} (${ufObj.sigla}) em tempo real direto do PNCP. Filtre por segmento, valor e prazo.`,
  };
}

export default async function StateLicitacoesPage({ params }: StatePageProps) {
  const { uf } = await params;
  const ufObj = findUf(uf);

  if (!ufObj) {
    notFound();
  }

  const supabase = await createServerSupabaseClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  const isAuthenticated = Boolean(user);

  return (
    <div className="min-h-screen bg-[#F6F5F0] text-[#111315]">
      <Navbar isAuthenticated={isAuthenticated} variant="light" />

      <section className="border-b border-[#E2E0D8] bg-[#F6F5F0] py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="font-mono text-[11px] text-[#7A828A]">
            <Link href="/" className="transition-colors hover:text-[#111315]">
              Início
            </Link>{" "}
            /{" "}
            <Link href="/licitacoes" className="transition-colors hover:text-[#111315]">
              Editais
            </Link>{" "}
            / <span className="font-semibold text-[#0B3B2E]">{ufObj.nome} ({ufObj.sigla})</span>
          </div>

          <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <h1 className="font-editorial text-3xl font-medium tracking-tight text-[#111315] sm:text-4xl lg:text-5xl">
                Licitações públicas em {ufObj.nome}{" "}
                <span className="font-mono text-2xl font-normal text-[#0B3B2E]">({ufObj.sigla})</span>
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#525961] sm:text-base">
                Consulte pregões eletrônicos e dispensas publicados recentemente por prefeituras e
                órgãos públicos em <strong>{ufObj.nome}</strong>.
              </p>
            </div>

            <Link
              href={isAuthenticated ? "/dashboard" : "/login?mode=signup"}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-[#0B3B2E] px-5 py-3 text-sm font-semibold text-[#FAFAF7] transition-colors hover:bg-[#0E4F3D]"
            >
              Criar alerta para {ufObj.sigla}
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <LiveSearchPreview initialKeyword="" initialUf={ufObj.sigla} autoLoad />

        {/* SEGMENTOS NESTE ESTADO */}
        <section className="mt-16 border-t border-[#E2E0D8] pt-12">
          <h2 className="font-editorial text-3xl font-medium tracking-tight text-[#111315]">
            Segmentos em {ufObj.nome} ({ufObj.sigla})
          </h2>
          <p className="mt-1 text-sm text-[#525961]">
            Selecione seu ramo de atuação para ver editais filtrados especificamente neste estado.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SEO_CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/licitacoes/${ufObj.sigla.toLowerCase()}/${cat.slug}`}
                className="group flex flex-col justify-between rounded-lg border border-[#D8D5CB] bg-white p-5 transition-colors hover:border-[#0B3B2E]"
              >
                <div>
                  <h3 className="font-editorial text-lg font-medium text-[#111315] group-hover:text-[#0B3B2E]">
                    {cat.label}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#525961]">
                    {cat.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#0B3B2E]">
                  VER EM {ufObj.sigla}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* OUTROS ESTADOS */}
        <section className="mt-14 rounded-lg border border-[#D8D5CB] bg-white p-6">
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525961]">
            Trocar estado
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {BRAZILIAN_UFS.map((item) => {
              const current = item.sigla === ufObj.sigla;
              return (
                <Link
                  key={item.sigla}
                  href={`/licitacoes/${item.sigla.toLowerCase()}`}
                  className={`rounded border px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                    current
                      ? "border-[#0B3B2E] bg-[#0B3B2E] text-[#FAFAF7]"
                      : "border-[#E2E0D8] bg-[#FAFAF7] text-[#374151] hover:border-[#0B3B2E] hover:text-[#0B3B2E]"
                  }`}
                >
                  {item.sigla} — {item.nome}
                </Link>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
