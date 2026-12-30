import type { Edital } from "./types";

const PNCP_BASE_URL = "https://pncp.gov.br/api/consulta/v1";

interface PncpRawItem {
  numeroControlePNCP?: string;
  orgaoEntidade?: {
    cnpj?: string;
    razaoSocial?: string;
  };
  unidadeOrgao?: {
    ufSigla?: string;
    municipioNome?: string;
    nomeUnidade?: string;
  };
  objetoCompra?: string;
  modalidadeId?: number;
  modalidadeNome?: string;
  valorTotalEstimado?: number | null;
  dataPublicacaoPncp?: string;
  dataAberturaProposta?: string | null;
  dataEncerramentoProposta?: string | null;
  linkSistemaOrigem?: string | null;
  anoCompra?: number;
  sequencialCompra?: number;
}

interface PncpResponse {
  data?: PncpRawItem[];
  totalRegistros?: number;
  totalPaginas?: number;
  numeroPagina?: number;
}

export function formatPncpDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

function buildPncpDirectLink(item: PncpRawItem): string {
  const cnpj = item.orgaoEntidade?.cnpj?.replace(/\D/g, "");
  const ano = item.anoCompra;
  const seq = item.sequencialCompra;

  if (cnpj && ano && seq) {
    return `https://pncp.gov.br/app/editais/${cnpj}/${ano}/${seq}`;
  }

  return "https://pncp.gov.br/app/editais";
}

function normalizePncpItem(item: PncpRawItem): Edital | null {
  if (!item.numeroControlePNCP || !item.objetoCompra) {
    return null;
  }

  const uf = (item.unidadeOrgao?.ufSigla ?? "").toUpperCase();
  if (!uf) return null;

  return {
    numero_controle_pncp: item.numeroControlePNCP,
    orgao_cnpj: item.orgaoEntidade?.cnpj ?? "",
    orgao_nome: item.orgaoEntidade?.razaoSocial ?? "Órgão Público",
    unidade_nome: item.unidadeOrgao?.nomeUnidade ?? null,
    uf,
    municipio: item.unidadeOrgao?.municipioNome ?? null,
    objeto_compra: item.objetoCompra.trim(),
    modalidade_id: item.modalidadeId ?? 6,
    modalidade_nome: item.modalidadeNome ?? "Pregão - Eletrônico",
    valor_estimado:
      typeof item.valorTotalEstimado === "number" ? item.valorTotalEstimado : null,
    data_publicacao: item.dataPublicacaoPncp ?? new Date().toISOString(),
    data_abertura_proposta: item.dataAberturaProposta ?? null,
    data_encerramento_proposta: item.dataEncerramentoProposta ?? null,
    link_pncp: buildPncpDirectLink(item),
    link_sistema_origem: item.linkSistemaOrigem ?? null,
  };
}

export interface FetchPncpOptions {
  dataInicial?: Date;
  dataFinal?: Date;
  codigoModalidadeContratacao?: number;
  uf?: string;
  pagina?: number;
  tamanhoPagina?: number;
}

/**
 * Consulta a API pública oficial do PNCP (/contratacoes/publicacao).
 * Não exige chave de API e possui custo R$ 0.
 */
export async function fetchPncpPublicacoes(
  options: FetchPncpOptions = {}
): Promise<{ editais: Edital[]; totalRegistros: number }> {
  const now = new Date();
  const defaultStart = new Date(now);
  defaultStart.setDate(now.getDate() - 3);

  const params = new URLSearchParams({
    dataInicial: formatPncpDate(options.dataInicial ?? defaultStart),
    dataFinal: formatPncpDate(options.dataFinal ?? now),
    codigoModalidadeContratacao: String(options.codigoModalidadeContratacao ?? 6),
    pagina: String(options.pagina ?? 1),
    tamanhoPagina: String(Math.min(Math.max(options.tamanhoPagina ?? 50, 10), 50)),
  });

  if (options.uf && options.uf.length === 2) {
    params.set("uf", options.uf.toUpperCase());
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch(
      `${PNCP_BASE_URL}/contratacoes/publicacao?${params.toString()}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          "User-Agent": "RadarPNCP/1.0 (+https://radarpncp.vercel.app)",
        },
        signal: controller.signal,
        next: { revalidate: 900 },
      }
    );

    if (res.status === 204) {
      return { editais: [], totalRegistros: 0 };
    }

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`PNCP API erro HTTP ${res.status}: ${errText.slice(0, 200)}`);
    }

    const payload = (await res.json()) as PncpResponse;
    const rawItems = Array.isArray(payload.data) ? payload.data : [];
    const editais = rawItems
      .map(normalizePncpItem)
      .filter((item): item is Edital => item !== null);

    return {
      editais,
      totalRegistros: payload.totalRegistros ?? editais.length,
    };
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Busca múltiplos editais recentes combinando Pregão Eletrônico (6) e Dispensa (8),
 * que representam a maior parte das oportunidades para PMEs e MEIs.
 */
export async function fetchRecentEditaisBatch(params: {
  uf?: string;
  daysBack?: number;
  modalidades?: number[];
  maxPagesPerModalidade?: number;
}): Promise<Edital[]> {
  const now = new Date();
  const start = new Date(now);
  start.setDate(now.getDate() - (params.daysBack ?? 2));

  const modalidades = params.modalidades ?? [6, 8];
  const maxPages = params.maxPagesPerModalidade ?? 2;
  const dedup = new Map<string, Edital>();

  for (const mod of modalidades) {
    for (let page = 1; page <= maxPages; page++) {
      try {
        const { editais } = await fetchPncpPublicacoes({
          dataInicial: start,
          dataFinal: now,
          codigoModalidadeContratacao: mod,
          uf: params.uf,
          pagina: page,
          tamanhoPagina: 50,
        });

        for (const edital of editais) {
          dedup.set(edital.numero_controle_pncp, edital);
        }

        if (editais.length < 50) {
          break;
        }
      } catch (error) {
        console.error(`[PNCP] Falha na modalidade ${mod} pág ${page}:`, error);
        break;
      }
    }
  }

  return Array.from(dedup.values()).sort(
    (a, b) => new Date(b.data_publicacao).getTime() - new Date(a.data_publicacao).getTime()
  );
}

export interface PncpPurchaseCoords {
  cnpj: string;
  ano: number;
  sequencial: number;
}

/**
 * Extrai (cnpj, ano, sequencial) de um link PNCP ou do numero_controle_pncp.
 */
export function parsePncpPurchaseCoords(
  linkPncp?: string | null,
  numeroControlePncp?: string | null
): PncpPurchaseCoords | null {
  if (linkPncp) {
    const match = linkPncp.match(/\/editais\/(\d{14})\/(\d{4})\/(\d+)/);
    if (match) {
      return {
        cnpj: match[1],
        ano: Number(match[2]),
        sequencial: Number(match[3]),
      };
    }
  }

  if (numeroControlePncp) {
    const match = numeroControlePncp.match(/^(\d{14})-\d+-0*(\d+)\/(\d{4})$/);
    if (match) {
      return {
        cnpj: match[1],
        ano: Number(match[3]),
        sequencial: Number(match[2]),
      };
    }
  }

  return null;
}

export interface PncpEditalItem {
  numeroItem: number;
  descricao: string;
  quantidade: number | null;
  unidadeMedida: string | null;
  valorUnitarioEstimado: number | null;
  valorTotal: number | null;
  tipoBeneficioNome: string | null;
  isMeEppExclusive: boolean;
  isMeEppQuota: boolean;
  orcamentoSigiloso: boolean;
}

export interface PncpEditalArquivo {
  sequencialDocumento: number;
  titulo: string;
  tipoDocumentoNome: string;
  downloadUrl: string;
}

export interface PncpEditalDetails {
  coords: PncpPurchaseCoords;
  items: PncpEditalItem[];
  files: PncpEditalArquivo[];
  summary: {
    totalItems: number;
    hasMeEppExclusive: boolean;
    hasMeEppQuota: boolean;
    exclusiveItemsCount: number;
  };
}

interface RawPncpItemDetail {
  numeroItem?: number;
  descricao?: string;
  materialOuServicoNome?: string;
  quantidade?: number | null;
  unidadeMedida?: string | null;
  valorUnitarioEstimado?: number | null;
  valorTotal?: number | null;
  tipoBeneficioId?: number | null;
  tipoBeneficioNome?: string | null;
  orcamentoSigiloso?: boolean;
}

interface RawPncpArquivo {
  sequencialDocumento?: number;
  titulo?: string;
  tipoDocumentoNome?: string;
  url?: string | null;
}

/**
 * Consulta diretamente na API pública do PNCP os itens (com flag ME/EPP) e os arquivos/PDFs do edital.
 */
export async function fetchPncpEditalDetails(
  coords: PncpPurchaseCoords
): Promise<PncpEditalDetails> {
  const base = `https://pncp.gov.br/api/pncp/v1/orgaos/${coords.cnpj}/compras/${coords.ano}/${coords.sequencial}`;
  const headers = {
    Accept: "application/json",
    "User-Agent": "RadarPNCP/1.0 (+https://radarpncp-xi.vercel.app)",
  };

  const fetchWithTimeout = async (url: string) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const res = await fetch(url, { headers, signal: controller.signal, next: { revalidate: 3600 } });
      if (!res.ok || res.status === 204) return [];
      const data = (await res.json()) as unknown;
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    } finally {
      clearTimeout(timer);
    }
  };

  const [rawItems, rawFiles] = await Promise.all([
    fetchWithTimeout(`${base}/itens?pagina=1&tamanhoPagina=50`),
    fetchWithTimeout(`${base}/arquivos?pagina=1&tamanhoPagina=20`),
  ]);

  const items: PncpEditalItem[] = (rawItems as RawPncpItemDetail[])
    .filter((i) => typeof i.numeroItem === "number" || Boolean(i.descricao))
    .map((i, idx) => {
      const benefitName = i.tipoBeneficioNome ?? null;
      const benefitNorm = (benefitName ?? "").toLowerCase();
      const isMeEppExclusive =
        i.tipoBeneficioId === 1 || benefitNorm.includes("exclusiv");
      const isMeEppQuota =
        i.tipoBeneficioId === 3 || benefitNorm.includes("cota");

      return {
        numeroItem: i.numeroItem ?? idx + 1,
        descricao: (i.descricao ?? i.materialOuServicoNome ?? "Item sem descrição").trim(),
        quantidade: typeof i.quantidade === "number" ? i.quantidade : null,
        unidadeMedida: i.unidadeMedida ?? null,
        valorUnitarioEstimado:
          typeof i.valorUnitarioEstimado === "number" ? i.valorUnitarioEstimado : null,
        valorTotal: typeof i.valorTotal === "number" ? i.valorTotal : null,
        tipoBeneficioNome: benefitName,
        isMeEppExclusive,
        isMeEppQuota,
        orcamentoSigiloso: Boolean(i.orcamentoSigiloso),
      };
    });

  const files: PncpEditalArquivo[] = (rawFiles as RawPncpArquivo[])
    .filter((f) => typeof f.sequencialDocumento === "number")
    .map((f) => ({
      sequencialDocumento: f.sequencialDocumento!,
      titulo: (f.titulo ?? f.tipoDocumentoNome ?? "Documento do Edital").trim(),
      tipoDocumentoNome: f.tipoDocumentoNome ?? "Anexo",
      downloadUrl: f.url || `${base}/arquivos/${f.sequencialDocumento}`,
    }));

  const exclusiveItemsCount = items.filter((i) => i.isMeEppExclusive).length;

  return {
    coords,
    items,
    files,
    summary: {
      totalItems: items.length,
      hasMeEppExclusive: exclusiveItemsCount > 0,
      hasMeEppQuota: items.some((i) => i.isMeEppQuota),
      exclusiveItemsCount,
    },
  };
}
