"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Award,
  CheckSquare,
  Download,
  FileText,
  Loader2,
  MapPin,
  Package,
  Share2,
  Square,
  X,
} from "lucide-react";
import { DeadlineBadge } from "@/components/DeadlineBadge";
import { formatCurrencyBRL, formatDateBR } from "@/lib/constants";
import type { PncpEditalDetails } from "@/lib/pncp";
import type { Edital } from "@/lib/types";

interface EditalRaioXModalProps {
  edital: Edital | null;
  onClose: () => void;
}

const BASIC_DOCS_CHECKLIST = [
  {
    id: "cnpj",
    label: "Cartão CNPJ / CCMEI (atividade compatível com o objeto)",
  },
  {
    id: "cnd_federal",
    label: "Certidão Negativa Federal + INSS (Receita Federal / PGFN)",
  },
  {
    id: "fgts",
    label: "Certificado de Regularidade do FGTS (CRF Caixa)",
  },
  {
    id: "cndt",
    label: "Certidão Negativa de Débitos Trabalhistas (CNDT / TST)",
  },
  {
    id: "estadual_municipal",
    label: "Certidões Negativas Estadual e Municipal (da sede da empresa)",
  },
  {
    id: "sicaf",
    label: "Cadastro ativo no Compras.gov.br / SICAF ou portal de disputa",
  },
];

export function EditalRaioXModal({ edital, onClose }: EditalRaioXModalProps) {
  const [loading, setLoading] = useState(false);
  const [details, setDetails] = useState<PncpEditalDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"items" | "files" | "checklist">("items");
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!edital) return;

    let cancelled = false;
    setLoading(true);
    setError(null);
    setDetails(null);
    setActiveTab("items");

    const params = new URLSearchParams({
      link: edital.link_pncp,
      pncpId: edital.numero_controle_pncp,
    });

    fetch(`/api/pncp/details?${params.toString()}`)
      .then(async (res) => {
        const data = (await res.json()) as PncpEditalDetails & { error?: string };
        if (!res.ok) throw new Error(data.error ?? "Erro ao carregar Raio-X.");
        if (!cancelled) setDetails(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Erro ao consultar detalhes no PNCP.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [edital]);

  if (!edital) return null;

  const local = edital.municipio ? `${edital.municipio}/${edital.uf}` : edital.uf;
  const whatsappText = [
    `📡 *Raio-X de Licitação (EditaisJá)*`,
    `🏛 *Órgão:* ${edital.orgao_nome} (${local})`,
    `💰 *Valor estimado:* ${formatCurrencyBRL(edital.valor_estimado)}`,
    `📅 *Encerramento:* ${formatDateBR(edital.data_encerramento_proposta)}`,
    details?.summary.hasMeEppExclusive
      ? `✅ *Benefício:* Participação Exclusiva ME/EPP`
      : null,
    `📝 *Objeto:* ${edital.objeto_compra.slice(0, 260)}`,
    `🔗 *Edital oficial:* ${edital.link_pncp}`,
  ]
    .filter(Boolean)
    .join("\n");

  const checkedCount = Object.values(checkedDocs).filter(Boolean).length;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#111315]/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-2xl flex-col border-l border-[#D8D5CB] bg-[#FAFAF7] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* TOPO */}
        <div className="border-b border-[#E2E0D8] bg-white px-6 py-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0B3B2E]">
                  Raio-X Oficial PNCP
                </span>
                <span className="text-[#D8D5CB]">•</span>
                <span className="font-mono text-[11px] text-[#525961]">
                  {edital.modalidade_nome}
                </span>
                <DeadlineBadge isoDate={edital.data_encerramento_proposta} />
              </div>

              <h2 className="font-editorial mt-2 text-2xl font-medium leading-snug text-[#111315]">
                {edital.orgao_nome}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#525961]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#7A828A]" />
                  {local}
                </span>
                <span className="font-mono text-[11px] text-[#7A828A]">
                  PNCP: {edital.numero_controle_pncp}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded border border-[#E2E0D8] p-1.5 text-[#525961] transition-colors hover:bg-[#F6F5F0] hover:text-[#111315]"
              aria-label="Fechar Raio-X"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* SELO DE EXCLUSIVIDADE ME/EPP (LC 123/2006) */}
          {details?.summary.hasMeEppExclusive && (
            <div className="mt-3.5 flex items-center gap-2.5 rounded-md border border-[#0B3B2E] bg-[#0B3B2E] px-3.5 py-2 text-xs text-[#FAFAF7]">
              <Award className="h-4 w-4 shrink-0 text-[#8CE0BF]" />
              <div>
                <strong className="text-white">
                  Participação Exclusiva ME/EPP detectada ({details.summary.exclusiveItemsCount}{" "}
                  {details.summary.exclusiveItemsCount === 1 ? "item" : "itens"})
                </strong>{" "}
                — grandes empresas não podem disputar esses itens (LC 123/2006).
              </div>
            </div>
          )}

          {!details?.summary.hasMeEppExclusive && details?.summary.hasMeEppQuota && (
            <div className="mt-3.5 flex items-center gap-2.5 rounded-md border border-[#C6DFD4] bg-[#EFF7F3] px-3.5 py-2 text-xs text-[#0B3B2E]">
              <Award className="h-4 w-4 shrink-0" />
              <span>
                <strong>Cota Reservada ME/EPP:</strong> este edital possui itens reservados para
                micro e pequenas empresas.
              </span>
            </div>
          )}
        </div>

        {/* CORPO ROLÁVEL */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* Resumo financeiro & datas */}
          <div className="grid grid-cols-3 divide-x divide-[#E2E0D8] rounded-md border border-[#D8D5CB] bg-white">
            <div className="p-3.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#7A828A]">
                Valor estimado
              </div>
              <div className="mt-1 font-mono text-sm font-semibold text-[#111315] tabular-nums">
                {formatCurrencyBRL(edital.valor_estimado)}
              </div>
            </div>
            <div className="p-3.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#7A828A]">
                Publicação
              </div>
              <div className="mt-1 font-mono text-sm font-medium text-[#111315]">
                {formatDateBR(edital.data_publicacao)}
              </div>
            </div>
            <div className="p-3.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#7A828A]">
                Encerramento
              </div>
              <div className="mt-1 font-mono text-sm font-medium text-[#111315]">
                {formatDateBR(edital.data_encerramento_proposta)}
              </div>
            </div>
          </div>

          {/* Objeto completo */}
          <div className="mt-4 rounded-md border border-[#E2E0D8] bg-white p-4">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#7A828A]">
              Objeto Completo da Contratação
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-[#111315]">{edital.objeto_compra}</p>
          </div>

          {/* ABAS INTERNAS */}
          <div className="mt-5 flex gap-5 border-b border-[#D8D5CB]">
            <button
              type="button"
              onClick={() => setActiveTab("items")}
              className={`inline-flex items-center gap-1.5 border-b-2 pb-2.5 text-xs font-semibold transition-colors ${
                activeTab === "items"
                  ? "border-[#0B3B2E] text-[#0B3B2E]"
                  : "border-transparent text-[#525961] hover:text-[#111315]"
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              Itens ({details?.items.length ?? 0})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("files")}
              className={`inline-flex items-center gap-1.5 border-b-2 pb-2.5 text-xs font-semibold transition-colors ${
                activeTab === "files"
                  ? "border-[#0B3B2E] text-[#0B3B2E]"
                  : "border-transparent text-[#525961] hover:text-[#111315]"
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              Editais &amp; Anexos ({details?.files.length ?? 0})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("checklist")}
              className={`inline-flex items-center gap-1.5 border-b-2 pb-2.5 text-xs font-semibold transition-colors ${
                activeTab === "checklist"
                  ? "border-[#0B3B2E] text-[#0B3B2E]"
                  : "border-transparent text-[#525961] hover:text-[#111315]"
              }`}
            >
              <CheckSquare className="h-3.5 w-3.5" />
              Checklist MEI/ME ({checkedCount}/{BASIC_DOCS_CHECKLIST.length})
            </button>
          </div>

          {/* CONTEÚDO DAS ABAS */}
          <div className="mt-4">
            {loading && activeTab !== "checklist" && (
              <div className="flex items-center justify-center gap-2 rounded-md border border-[#E2E0D8] bg-white py-10 text-xs text-[#525961]">
                <Loader2 className="h-4 w-4 animate-spin text-[#0B3B2E]" />
                Consultando itens e arquivos oficiais no PNCP...
              </div>
            )}

            {!loading && error && activeTab !== "checklist" && (
              <div className="rounded-md border border-[#FECACA] bg-[#FEF2F2] p-4 text-xs text-[#991B1B]">
                {error} Você ainda pode abrir diretamente o link oficial no rodapé abaixo.
              </div>
            )}

            {/* TAB 1: ITENS */}
            {!loading && !error && activeTab === "items" && (
              <div className="overflow-hidden rounded-md border border-[#D8D5CB] bg-white">
                {!details || details.items.length === 0 ? (
                  <div className="p-6 text-center text-xs text-[#525961]">
                    O órgão ainda não publicou itens detalhados individualmente na API do PNCP.
                    Consulte os arquivos anexos ou o portal oficial.
                  </div>
                ) : (
                  <div className="divide-y divide-[#ECEAE2]">
                    {details.items.map((item) => (
                      <div key={item.numeroItem} className="p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-semibold text-[#7A828A]">
                            ITEM #{item.numeroItem}
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {item.isMeEppExclusive && (
                              <span className="rounded border border-[#C6DFD4] bg-[#EFF7F3] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#0B3B2E]">
                                EXCLUSIVO ME/EPP
                              </span>
                            )}
                            {!item.isMeEppExclusive && item.isMeEppQuota && (
                              <span className="rounded border border-[#FDE68A] bg-[#FFFBEB] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#92400E]">
                                COTA ME/EPP
                              </span>
                            )}
                          </div>
                        </div>

                        <p className="mt-1.5 text-xs leading-relaxed text-[#111315]">
                          {item.descricao}
                        </p>

                        <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[11px] text-[#525961]">
                          <span>
                            Qtd:{" "}
                            <strong className="text-[#111315]">
                              {item.quantidade ?? "—"} {item.unidadeMedida ?? ""}
                            </strong>
                          </span>
                          <span>
                            Unitário:{" "}
                            <strong className="text-[#111315]">
                              {item.orcamentoSigiloso
                                ? "Sigiloso"
                                : formatCurrencyBRL(item.valorUnitarioEstimado)}
                            </strong>
                          </span>
                          <span>
                            Total:{" "}
                            <strong className="text-[#0B3B2E]">
                              {item.orcamentoSigiloso
                                ? "Sigiloso"
                                : formatCurrencyBRL(item.valorTotal)}
                            </strong>
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: ARQUIVOS */}
            {!loading && !error && activeTab === "files" && (
              <div className="overflow-hidden rounded-md border border-[#D8D5CB] bg-white">
                {!details || details.files.length === 0 ? (
                  <div className="p-6 text-center text-xs text-[#525961]">
                    Nenhum arquivo listado diretamente na API. Abra o link oficial no PNCP abaixo
                    para baixar o edital.
                  </div>
                ) : (
                  <div className="divide-y divide-[#ECEAE2]">
                    {details.files.map((file) => (
                      <div
                        key={file.sequencialDocumento}
                        className="flex items-center justify-between gap-3 p-4"
                      >
                        <div className="min-w-0">
                          <div className="font-mono text-[10px] uppercase tracking-wider text-[#0B3B2E]">
                            {file.tipoDocumentoNome}
                          </div>
                          <div className="truncate text-xs font-semibold text-[#111315]">
                            {file.titulo}
                          </div>
                        </div>
                        <a
                          href={file.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1.5 rounded border border-[#111315] px-3 py-1.5 text-xs font-semibold text-[#111315] transition-colors hover:bg-[#111315] hover:text-white"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Baixar
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: CHECKLIST MEI / ME */}
            {activeTab === "checklist" && (
              <div className="rounded-md border border-[#D8D5CB] bg-white p-4">
                <p className="text-xs leading-relaxed text-[#525961]">
                  Conferência rápida dos documentos básicos exigidos na maioria das dispensas e
                  pregões eletrônicos (sempre confirme exigências técnicas extras no PDF do edital):
                </p>
                <ul className="mt-3 divide-y divide-[#ECEAE2]">
                  {BASIC_DOCS_CHECKLIST.map((doc) => {
                    const checked = Boolean(checkedDocs[doc.id]);
                    return (
                      <li key={doc.id} className="py-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            setCheckedDocs((prev) => ({ ...prev, [doc.id]: !prev[doc.id] }))
                          }
                          className="flex w-full items-start gap-2.5 text-left text-xs"
                        >
                          {checked ? (
                            <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#0B3B2E]" />
                          ) : (
                            <Square className="mt-0.5 h-4 w-4 shrink-0 text-[#9CA3AF]" />
                          )}
                          <span
                            className={
                              checked ? "text-[#7A828A] line-through" : "font-medium text-[#111315]"
                            }
                          >
                            {doc.label}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* RODAPÉ FIXO DO DRAWER */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E0D8] bg-white px-6 py-4">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(whatsappText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#D8D5CB] px-3.5 py-2 text-xs font-semibold text-[#111315] transition-colors hover:border-[#0B3B2E] hover:text-[#0B3B2E]"
          >
            <Share2 className="h-3.5 w-3.5" />
            Enviar no WhatsApp
          </a>

          <div className="flex items-center gap-2">
            {edital.link_sistema_origem && (
              <a
                href={edital.link_sistema_origem}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-[#111315] px-3.5 py-2 text-xs font-semibold text-[#111315] transition-colors hover:bg-[#111315] hover:text-white"
              >
                Portal de Disputa
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
            <a
              href={edital.link_pncp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-md bg-[#0B3B2E] px-4 py-2 text-xs font-semibold text-[#FAFAF7] transition-colors hover:bg-[#0E4F3D]"
            >
              Abrir no PNCP
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
