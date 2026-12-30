"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDownUp,
  ArrowUpRight,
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
  PNCP_MODALIDADES,
  formatCurrencyBRL,
  formatDateBR,
} from "@/lib/constants";
import type { Edital } from "@/lib/types";

type SortMode = "recent" | "deadline" | "value_desc" | "value_asc";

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
  const [modalidade, setModalidade] = useState("");
  const [minValue, setMinValue] = useState("");
  const [maxValue, setMaxValue] = useState("");
  const [sort, setSort] = useState<SortMode>("recent");
  const [showFilters, setShowFilters] = useState(false);

  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<Edital[] | null>(null);
  const [meta, setMeta] = useState<{ totalColetado: number; totalFiltrado: number } | null>(null);

  const activeAdvancedCount =
    (modalidade ? 1 : 0) + (minValue ? 1 : 0) + (maxValue ? 1 : 0);

  const executeSearch = useCallback(
    async (opts: {
      q: string;
      uf: string;
      modalidade: string;
      minValue: string;
      maxValue: string;
      sort: SortMode;
    }) => {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        if (opts.q.trim()) params.set("q", opts.q.trim());
        if (opts.uf) params.set("uf", opts.uf);
        if (opts.modalidade) params.set("modalidade", opts.modalidade);
        if (opts.minValue) params.set("minValue", opts.minValue);
        if (opts.maxValue) params.set("maxValue", opts.maxValue);
        params.set("sort", opts.sort);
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
    },
    []
  );

  useEffect(() => {
    if (autoLoad) {
      void executeSearch({
        q: initialKeyword,
        uf: initialUf,
        modalidade: "",
        minValue: "",
        maxValue: "",
        sort: "recent",
      });
    }
  }, [autoLoad, executeSearch, initialKeyword, initialUf]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setActivePreset(null);
    void executeSearch({ q: keyword, uf, modalidade, minValue, maxValue, sort });
  }

  function handleQuickChip(presetId: string, chipKeywords: string[]) {
    const query = chipKeywords.slice(0, 3).join(", ");
    setActivePreset(presetId);
    setKeyword(query);
    void executeSearch({ q: query, uf, modalidade, minValue, maxValue, sort });
  }

  function handleSortChange(nextSort: SortMode) {
    setSort(nextSort);
    if (results !== null) {
      void executeSearch({ q: keyword, uf, modalidade, minValue, maxValue, sort: nextSort });
    }
  }

  function handleClearAdvanced() {
    setModalidade("");
    setMinValue("");
    setMaxValue("");
    void executeSearch({ q: keyword, uf, modalidade: "", minValue: "", maxValue: "", sort });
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
    <div className="overflow-hidden rounded-lg border border-[#D8D5CB] bg-white shadow-[0_2px_12px_rgba(17,19,21,0.04)]">
      {/* Cabeçalho do Terminal de Consulta */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E6DE] bg-[#FAFAF7] px-5 py-3">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-[#0B3B2E]" />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#111315]">
            Consulta Direta — Base PNCP (Últimos 5 dias)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded border border-[#D8D5CB] bg-white px-2.5 py-1 text-xs text-[#525961]">
            <ArrowDownUp className="h-3.5 w-3.5 text-[#7A828A]" />
            <select
              value={sort}
              onChange={(e) => handleSortChange(e.target.value as SortMode)}
              className="bg-transparent text-xs font-medium text-[#111315] focus:outline-none"
              aria-label="Ordenar editais"
            >
              <option value="recent">Mais recentes</option>
              <option value="deadline">Encerra primeiro</option>
              <option value="value_desc">Maior valor</option>
              <option value="value_asc">Menor valor</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-medium transition-colors ${
              showFilters || activeAdvancedCount > 0
                ? "border-[#0B3B2E] bg-[#0B3B2E] text-[#FAFAF7]"
                : "border-[#D8D5CB] bg-white text-[#111315] hover:bg-[#F6F5F0]"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filtros
            {activeAdvancedCount > 0 && (
              <span className="ml-0.5 font-mono text-[10px]">({activeAdvancedCount})</span>
            )}
          </button>
        </div>
      </div>

      {/* Formulário de busca */}
      <div className="border-b border-[#E8E6DE] p-5">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
            <div className="relative sm:col-span-6">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#7A828A]" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setActivePreset(null);
                }}
                placeholder="Palavra-chave (ex: notebook, limpeza, reforma, medicamentos)..."
                className="w-full rounded-md border border-[#D8D5CB] bg-[#FAFAF7] py-2.5 pl-10 pr-3.5 text-sm text-[#111315] placeholder:text-[#7A828A] focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-3">
              <select
                value={uf}
                onChange={(e) => setUf(e.target.value)}
                className="w-full rounded-md border border-[#D8D5CB] bg-[#FAFAF7] px-3 py-2.5 text-sm font-medium text-[#111315] focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
              >
                <option value="">Todo o Brasil</option>
                {BRAZILIAN_UFS.map((item) => (
                  <option key={item.sigla} value={item.sigla}>
                    {item.sigla} — {item.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0B3B2E] px-5 py-2.5 text-sm font-semibold text-[#FAFAF7] transition-colors hover:bg-[#0E4F3D] disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                Consultar PNCP
              </button>
            </div>
          </div>

          {/* Filtros avançados */}
          {showFilters && (
            <div className="grid grid-cols-1 gap-3 rounded-md border border-[#E8E6DE] bg-[#FAFAF7] p-4 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#525961]">
                  Modalidade
                </label>
                <select
                  value={modalidade}
                  onChange={(e) => setModalidade(e.target.value)}
                  className="w-full rounded border border-[#D8D5CB] bg-white px-3 py-2 text-xs font-medium text-[#111315] focus:border-[#0B3B2E] focus:outline-none"
                >
                  <option value="">Pregão Eletrônico + Dispensa</option>
                  {PNCP_MODALIDADES.map((mod) => (
                    <option key={mod.id} value={String(mod.id)}>
                      {mod.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-3">
                <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#525961]">
                  Valor mínimo (R$)
                </label>
                <input
                  type="number"
                  min={0}
                  value={minValue}
                  onChange={(e) => setMinValue(e.target.value)}
                  placeholder="Ex: 10000"
                  className="w-full rounded border border-[#D8D5CB] bg-white px-3 py-2 font-mono text-xs text-[#111315] focus:border-[#0B3B2E] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#525961]">
                  Valor máximo (R$)
                </label>
                <input
                  type="number"
                  min={0}
                  value={maxValue}
                  onChange={(e) => setMaxValue(e.target.value)}
                  placeholder="Ex: 500000"
                  className="w-full rounded border border-[#D8D5CB] bg-white px-3 py-2 font-mono text-xs text-[#111315] focus:border-[#0B3B2E] focus:outline-none"
                />
              </div>

              <div className="flex items-end sm:col-span-1">
                <button
                  type="button"
                  onClick={handleClearAdvanced}
                  className="w-full rounded border border-[#D8D5CB] bg-white py-2 text-xs font-medium text-[#525961] transition-colors hover:bg-[#F6F5F0] hover:text-[#111315]"
                >
                  Limpar
                </button>
              </div>
            </div>
          )}
        </form>

        {/* Segmentos rápidos */}
        <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#7A828A]">
            Atalhos:
          </span>
          {ALERT_PRESETS.map((preset) => {
            const isSelected = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={loading}
                onClick={() => handleQuickChip(preset.id, preset.keywords)}
                className={`rounded border px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${
                  isSelected
                    ? "border-[#0B3B2E] bg-[#0B3B2E] text-[#FAFAF7]"
                    : "border-[#E2E0D8] bg-[#FAFAF7] text-[#374151] hover:border-[#0B3B2E] hover:text-[#0B3B2E]"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Erro */}
      {error && (
        <div className="border-b border-[#FECACA] bg-[#FEF2F2] px-5 py-3 text-sm text-[#991B1B]">
          {error}
        </div>
      )}

      {/* Skeleton loading limpo */}
      {loading && (
        <div className="divide-y divide-[#ECEAE2]">
          {[1, 2, 3].map((idx) => (
            <div key={idx} className="animate-pulse px-5 py-4">
              <div className="flex items-center justify-between">
                <div className="h-4 w-40 rounded bg-[#ECEAE2]" />
                <div className="h-4 w-24 rounded bg-[#ECEAE2]" />
              </div>
              <div className="mt-2.5 h-4 w-2/3 rounded bg-[#ECEAE2]" />
              <div className="mt-2 h-3.5 w-full rounded bg-[#F3F2EC]" />
            </div>
          ))}
        </div>
      )}

      {/* Lista tabular de resultados */}
      {!loading && results !== null && (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECEAE2] bg-[#FAFAF7] px-5 py-2.5 text-xs text-[#525961]">
            <span>
              Mostrando <strong className="font-mono text-[#111315]">{Math.min(results.length, 8)}</strong>{" "}
              de <strong className="font-mono text-[#111315]">{meta?.totalFiltrado ?? 0}</strong>{" "}
              editais compatíveis ({meta?.totalColetado ?? 0} analisados).
            </span>
            <Link
              href="/login?mode=signup"
              className="inline-flex items-center gap-1 font-semibold text-[#0B3B2E] underline-offset-4 hover:underline"
            >
              Salvar busca como alerta no Telegram
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {results.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-[#525961]">
              Nenhum edital encontrado com esses filtros nos últimos 5 dias. Experimente limpar os
              filtros ou consultar <strong>&quot;Todo o Brasil&quot;</strong>.
            </div>
          ) : (
            <div className="max-h-[460px] divide-y divide-[#ECEAE2] overflow-y-auto">
              {results.slice(0, 8).map((edital) => (
                <article
                  key={edital.numero_controle_pncp}
                  className="grid grid-cols-1 gap-3 px-5 py-4 transition-colors hover:bg-[#FAFAF7] md:grid-cols-12 md:items-center"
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

                    <h4 className="mt-1.5 text-sm font-semibold text-[#111315]">
                      {edital.orgao_nome}
                    </h4>
                    <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-[#525961]">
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
        </div>
      )}
    </div>
  );
}
