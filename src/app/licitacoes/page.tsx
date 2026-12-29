import type { Metadata } from "next";
import Link from "next/link";
import { LiveSearchPreview } from "@/components/LiveSearchPreview";
import { Navbar } from "@/components/Navbar";
import { BRAZILIAN_UFS, SEO_CATEGORIES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Licitações Públicas Abertas no PNCP por Estado e Categoria",
  description:
    "Pesquise pregões eletrônicos e dispensas de licitação abertas no Brasil em tempo real. Filtre por estado, cidade e segmento.",
};

export default function LicitacoesHubPage() {
  const topUfs = BRAZILIAN_UFS.filter((u) =>
    ["SP", "MG", "RJ", "PR", "RS", "SC", "BA", "DF", "GO", "PE", "CE", "ES"].includes(u.sigla)
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Licitações Públicas Abertas no Brasil (PNCP)
          </h1>
          <p className="mt-2 text-slate-600">
            Faça uma busca instantânea nos editais publicados recentemente ou navegue por estado e
            segmento abaixo.
          </p>
        </div>

        <div className="mt-6">
          <LiveSearchPreview initialKeyword="" initialUf="" />
        </div>

        <section className="mt-12">
          <h2 className="text-xl font-bold text-slate-900">Navegar por Categoria e Estado</h2>
          <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
            {SEO_CATEGORIES.map((cat) => (
              <div
                key={cat.slug}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <h3 className="text-base font-bold text-slate-900">{cat.label}</h3>
                <p className="mt-1 text-xs text-slate-500">{cat.description}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {topUfs.map((uf) => (
                    <Link
                      key={uf.sigla}
                      href={`/licitacoes/${uf.sigla.toLowerCase()}/${cat.slug}`}
                      className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-emerald-600 hover:text-white"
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
