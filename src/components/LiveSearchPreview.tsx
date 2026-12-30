"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Loader2,
  MapPin,
  Search,
  Share2,
  SlidersHorizontal,
} from "lucide-react";
import { DeadlineBadge } from "@/components/DeadlineBadge";
import {
  ALERT_PRESETS,
  BRAZILIAN_UFS,
  formatCurrencyBRL,
  formatDateBR,
} from "@/lib/constants";
import type { Edital } from "@/lib/types";

interface LiveSearchPreviewProps {
  initialKeyword?: string;
  initialUf?: string;
  autoLoad?: boolean;
}

export function LiveSearchPreview({
  initialKeyword = "aquisição",
  initialUf = "SP",
  autoLoad = true,
}: LiveSearchPreviewProps) {
  const [keyword, setKeyword] = useState(initialKeyword);
  const [uf, setUf] = useState(initialUf);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<Edital[] | null>(null);
  const [meta, setMeta] = useState<{ totalColetado: number; totalFiltrado: number } | null>(null);

  const executeSearch = useCallback(async (searchKeyword: string, searchUf: string) => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (searchKeyword.trim()) params.set("q", searchKeyword.trim());
      if (searchUf) params.set("uf", searchUf);
      params.set("days", "5");

      const res = await fetch(`/api/pncp/search?${params.toString()}`);
      const data = (await res.json()) as {
        editais?: Edital[];
        totalColetado?: number;
        totalFiltrado?: number;
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error ?? "Erro ao consultar PNCP.");
      }

      setResults(data.editais ?? []);
      setMeta({
        totalColetado: data.totalColetado ?? 0,
        totalFiltrado: data.totalFiltrado ?? 0,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado na busca.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (autoLoad) {
      void executeSearch(initialKeyword, initialUf);
    }
  }, [autoLoad, executeSearch, initialKeyword, initialUf]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setActivePreset(null);
    void executeSearch(keyword, uf);
  }

  function handleQuickChip(presetId: string, chipKeywords: string[]) {
    const query = chipKeywords.slice(0, 3).join(", ");
    setActivePreset(presetId);
    setKeyword(query);
    void executeSearch(query, uf);
  }

  function buildWhatsappShareUrl(edital: Edital) {
    const local = edital.municipio ? `${edital.municipio}/${edital.uf}` : edital.uf;
    const text = [
      `📡 *Oportunidade de Licitação (RadarPNCP)*`,
      `🏛 *Órgão:* ${edital.orgao_nome} (${local})`,
      `💰 *Valor estimado:* ${formatCurrencyBRL(edital.valor_estimado)}`,
      `📝 *Objeto:* ${edital.objeto_compra.slice(0, 220)}`,
      `🔗 *Edital oficial:* ${edital.link_pncp}`,
    ].join("\n");
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_24px_70px_-20px_rgba(15,23,42,0.18)] ring-1 ring-slate-900/5">
      {/* Barra superior estilo Console de Produto */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/80 px-5 py-3.5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Explorador ao vivo • API Oficial PNCP
          </span>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px] text-slate-500">
          <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
          Pregões Eletrônicos + Dispensas (últimos 5 dias)
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {/* Barra de busca unificada */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-2 shadow-inner sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setActivePreset(null);
              }}
              placeholder="Digite palavras-chave (ex: notebook, limpeza, reforma, medicamentos)..."
              className="w-full rounded-xl bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>

          <div className="hidden h-7 w-px bg-slate-200 sm:block" />

          <div className="sm:w-48">
            <select
              value={uf}
              onChange={(e) => setUf(e.target.value)}
              className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            >
              <option value="">Todo o Brasil</option>
              {BRAZILIAN_UFS.map((item) => (
                <option key={item.sigla} value={item.sigla}>
                  {item.sigla} — {item.nome}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Consultar
          </button>
        </form>

        {/* Chips rápidos por nicho */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500">Explorar segmento:</span>
          {ALERT_PRESETS.map((preset) => {
            const isSelected = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={loading}
                onClick={() => handleQuickChip(preset.id, preset.keywords)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition disabled:opacity-50 ${
                  isSelected
                    ? "border-emerald-600 bg-emerald-600 text-white shadow-xs"
                    : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                }`}
              >
                <span>{preset.icon}</span>
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Erro */}
        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Skeleton loading elegante */}
        {loading && (
          <div className="mt-5 space-y-3">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="animate-pulse rounded-2xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="flex items-center justify-between">
                  <div className="h-5 w-36 rounded-md bg-slate-200" />
                  <div className="h-4 w-28 rounded-md bg-slate-200" />
                </div>
                <div className="mt-3 h-4 w-2/3 rounded bg-slate-200" />
                <div className="mt-2 h-3.5 w-full rounded bg-slate-200/70" />
                <div className="mt-3 flex items-center justify-between">
                  <div className="h-5 w-28 rounded bg-slate-200" />
                  <div className="h-7 w-24 rounded-lg bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Resultados ao vivo */}
        {!loading && results !== null && (
          <div className="mt-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>
                Exibindo <strong className="text-slate-900">{Math.min(results.length, 6)}</strong>{" "}
                de <strong className="text-slate-900">{meta?.totalFiltrado ?? 0}</strong> editais
                compatíveis ({meta?.totalColetado ?? 0} verificados agora).
              </span>
              <Link
                href="/login?mode=signup"
                className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
              >
                Transformar esta busca em alerta automático no Telegram
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {results.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-8 text-center text-sm text-slate-600">
                Nenhum edital publicado nos últimos 5 dias para essa combinação exata. Tente clicar
                em um dos segmentos acima ou mudar o estado para{" "}
                <strong>&quot;Todo o Brasil&quot;</strong>.
              </div>
            ) : (
              <div className="max-h-[440px] space-y-2.5 overflow-y-auto pr-1">
                {results.slice(0, 6).map((edital) => (
                  <article
                    key={edital.numero_controle_pncp}
                    className="group relative rounded-2xl border border-slate-200/90 bg-white p-4 pl-5 transition hover:border-emerald-300 hover:shadow-md hover:shadow-slate-200/50"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute bottom-3 left-0 top-3 w-1 rounded-r-full bg-emerald-500/80 transition group-hover:bg-emerald-600"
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

                    <h4 className="mt-2 flex items-center gap-1.5 text-sm font-bold text-slate-900">
                      <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">{edital.orgao_nome}</span>
                    </h4>
                    <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-slate-600">
                      {edital.objeto_compra}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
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
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-600"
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
          </div>
        )}
      </div>
    </div>
  );
}
