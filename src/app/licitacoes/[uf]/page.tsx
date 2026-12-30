import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BellRing, MapPin } from "lucide-react";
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
    <div className="min-h-screen bg-slate-50">
      <Navbar isAuthenticated={isAuthenticated} variant="dark" />

      {/* HERO ESCURO EXECUTIVO DO ESTADO */}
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
            /{" "}
            <Link href="/licitacoes" className="transition hover:text-white">
              Licitações
            </Link>{" "}
            / <span className="font-semibold text-emerald-400">{ufObj.nome} ({ufObj.sigla})</span>
          </div>

          <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
                <MapPin className="h-3.5 w-3.5" />
                Estado monitorado • PNCP Oficial ({ufObj.sigla})
              </div>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Licitações Públicas Abertas em {ufObj.nome} ({ufObj.sigla})
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
                Explore pregões eletrônicos e dispensas publicados recentemente em prefeituras e
                órgãos de <strong>{ufObj.nome}</strong>, filtre por valor ou prazo e ative alertas
                automáticos no Telegram.
              </p>
            </div>

            <Link
              href={isAuthenticated ? "/dashboard" : "/login?mode=signup"}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
            >
              <BellRing className="h-4 w-4" />
              Criar Alerta para {ufObj.sigla}
            </Link>
          </div>
        </div>
      </section>

      <main className="relative z-10 mx-auto -mt-12 max-w-6xl px-4 pb-20 sm:px-6">
        {/* CONSOLE PRÉ-FILTRADO NO ESTADO */}
        <LiveSearchPreview initialKeyword="" initialUf={ufObj.sigla} autoLoad />

        {/* SEGMENTOS NESTE ESTADO */}
        <section className="mt-14">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Segmentos de Licitação em {ufObj.nome} ({ufObj.sigla})
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Escolha seu ramo para ver editais filtrados especificamente para {ufObj.nome}.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SEO_CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/licitacoes/${ufObj.sigla.toLowerCase()}/${cat.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-400 hover:shadow-md hover:shadow-slate-200/50"
              >
                <div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700">
                    {cat.label}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                    {cat.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  Ver em {ufObj.sigla}
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* OUTROS ESTADOS */}
        <section className="mt-14 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900">Explorar outros estados</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {BRAZILIAN_UFS.map((item) => {
              const current = item.sigla === ufObj.sigla;
              return (
                <Link
                  key={item.sigla}
                  href={`/licitacoes/${item.sigla.toLowerCase()}`}
                  className={`rounded-xl border px-3 py-1.5 font-mono text-xs font-semibold transition ${
                    current
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800"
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
