"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Loader2, MapPin, Search, Share2, Sparkles } from "lucide-react";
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
}

export function LiveSearchPreview({
  initialKeyword = "informática",
  initialUf = "SP",
}: LiveSearchPreviewProps) {
  const [keyword, setKeyword] = useState(initialKeyword);
  const [uf, setUf] = useState(initialUf);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<Edital[] | null>(null);
  const [meta, setMeta] = useState<{ totalColetado: number; totalFiltrado: number } | null>(null);

  async function executeSearch(searchKeyword: string, searchUf: string) {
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
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void executeSearch(keyword, uf);
  }

  function handleQuickChip(chipKeywords: string[]) {
    const query = chipKeywords.slice(0, 3).join(", ");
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
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
          <Sparkles className="h-4 w-4" />
          Teste ao vivo direto da API oficial do PNCP — sem precisar criar conta
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
          Pregões + Dispensas (últimos 5 dias)
        </span>
      </div>

      {/* Chips rápidos de 1 clique */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500">Testar segmento:</span>
        {ALERT_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            disabled={loading}
            onClick={() => handleQuickChip(preset.keywords)}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800 disabled:opacity-50"
          >
            <span>{preset.icon}</span>
            {preset.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="sm:col-span-6">
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Ex: limpeza, notebook, ar condicionado, papelaria..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            value={uf}
            onChange={(e) => setUf(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-3 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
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
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Buscar Agora
          </button>
        </div>
      </form>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {results !== null && (
        <div className="mt-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>
              Encontramos <strong className="text-slate-900">{meta?.totalFiltrado ?? 0}</strong>{" "}
              editais compatíveis (de {meta?.totalColetado ?? 0} analisados).
            </span>
            <Link
              href="/login?mode=signup"
              className="font-semibold text-emerald-700 hover:underline"
            >
              Receber alertas automáticos dessa busca no Telegram →
            </Link>
          </div>

          {results.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600">
              Nenhum edital encontrado com essa palavra-chave nos últimos 5 dias. Tente outro nicho
              nos botões acima ou selecione &quot;Todo o Brasil&quot;.
            </div>
          ) : (
            <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
              {results.slice(0, 10).map((edital) => (
                <div
                  key={edital.numero_controle_pncp}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-emerald-300 hover:bg-white"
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
                  <h4 className="mt-2 text-sm font-bold text-slate-900">{edital.orgao_nome}</h4>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">{edital.objeto_compra}</p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      {formatCurrencyBRL(edital.valor_estimado)}
                    </span>
                    <div className="flex items-center gap-3">
                      <a
                        href={buildWhatsappShareUrl(edital)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-emerald-700"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                        WhatsApp
                      </a>
                      <a
                        href={edital.link_pncp}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        Ver no PNCP
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
