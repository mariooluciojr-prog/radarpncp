import { normalizeText } from "./matcher";

export interface CnpjCnae {
  codigo: string;
  descricao: string;
}

export interface CnpjProfile {
  cnpj: string;
  cnpjFormatted: string;
  razaoSocial: string;
  nomeFantasia: string | null;
  uf: string;
  municipio: string;
  porte: string;
  isMeEpp: boolean;
  cnaePrincipal: CnpjCnae;
  cnaesSecundarios: CnpjCnae[];
  suggestedKeywords: string[];
  suggestedRuleName: string;
}

export function cleanCnpj(raw: string): string {
  return raw.replace(/\D/g, "");
}

export function formatCnpj(digits: string): string {
  const c = cleanCnpj(digits);
  if (c.length !== 14) return digits;
  return `${c.slice(0, 2)}.${c.slice(2, 5)}.${c.slice(5, 8)}/${c.slice(8, 12)}-${c.slice(12, 14)}`;
}

/**
 * Validação oficial dos dígitos verificadores do CNPJ.
 */
export function isValidCnpj(raw: string): boolean {
  const cnpj = cleanCnpj(raw);
  if (cnpj.length !== 14 || /^(\d)\1+$/.test(cnpj)) return false;

  const calcDigit = (slice: string, weights: number[]) => {
    const sum = slice
      .split("")
      .reduce((acc, num, idx) => acc + Number(num) * weights[idx], 0);
    const mod = sum % 11;
    return mod < 2 ? 0 : 11 - mod;
  };

  const d1 = calcDigit(cnpj.slice(0, 12), [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const d2 = calcDigit(cnpj.slice(0, 13), [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return Number(cnpj[12]) === d1 && Number(cnpj[13]) === d2;
}

const SECTOR_KEYWORD_RULES: Array<{ triggers: string[]; keywords: string[]; label: string }> = [
  {
    label: "TI e Informática",
    triggers: ["informatica", "software", "computador", "processamento de dados", "tecnologia da informacao", "suporte tecnico", "telecomunicac", "rede"],
    keywords: ["informática", "computador", "notebook", "software", "suporte", "rede"],
  },
  {
    label: "Limpeza e Conservação",
    triggers: ["limpeza", "conservacao", "higienizacao", "zeladoria", "dedetizacao", "imunizacao", "pragas"],
    keywords: ["limpeza", "conservação", "higienização", "descartáveis", "dedetização"],
  },
  {
    label: "Climatização e Refrigeração",
    triggers: ["ar condicionado", "refrigeracao", "climatizacao", "ventilacao"],
    keywords: ["ar condicionado", "climatização", "refrigeração", "split", "manutenção"],
  },
  {
    label: "Engenharia, Obras e Manutenção",
    triggers: ["engenharia", "construcao", "reforma", "obra", "instalacao eletrica", "hidraulica", "pintura", "alvenaria", "arquitetura"],
    keywords: ["manutenção predial", "reforma", "engenharia", "elétrica", "obra"],
  },
  {
    label: "Papelaria e Escritório",
    triggers: ["papelaria", "escritorio", "expediente", "livraria", "cartucho", "toner", "impressora"],
    keywords: ["papelaria", "expediente", "escritório", "toner", "papel"],
  },
  {
    label: "Saúde e Hospitalar",
    triggers: ["medicamento", "farmac", "hospitalar", "odontolog", "medico", "laborator", "saude", "diagnostico", "fisioterap"],
    keywords: ["hospitalar", "medicamento", "saúde", "odontológico", "laboratório"],
  },
  {
    label: "Alimentação e Merenda",
    triggers: ["aliment", "restaurante", "refeic", "padaria", "supermercado", "hortifruti", "buffet", "catering", "bebida"],
    keywords: ["alimentício", "merenda", "refeição", "coffee break", "hortifruti"],
  },
  {
    label: "Transporte, Frota e Peças",
    triggers: ["transporte", "veiculo", "automotiv", "pneu", "oficina mecanica", "locacao de automov", "frete", "logistica"],
    keywords: ["veículo", "frota", "pneu", "peça automotiva", "transporte"],
  },
  {
    label: "Segurança e Monitoramento",
    triggers: ["vigilancia", "seguranca", "monitoramento", "alarme", "portaria", "cftv"],
    keywords: ["vigilância", "segurança", "monitoramento", "cftv", "portaria"],
  },
  {
    label: "Gráfica e Comunicação Visual",
    triggers: ["grafica", "impressao", "publicidade", "comunicacao visual", "brinde", "sinalizacao"],
    keywords: ["gráfica", "impressão", "sinalização", "banner", "comunicação"],
  },
  {
    label: "Mobiliário e Marcenaria",
    triggers: ["movel", "moveis", "mobiliario", "marcenaria", "cadeira", "estofado"],
    keywords: ["mobiliário", "cadeira", "mesa", "armário", "móveis"],
  },
  {
    label: "Uniformes e Têxtil",
    triggers: ["confeccao", "vestuario", "uniforme", "tecido", "calcado", "epi"],
    keywords: ["uniforme", "vestuário", "epi", "confecção", "tecido"],
  },
  {
    label: "Eventos e Audiovisual",
    triggers: ["evento", "sonorizacao", "iluminacao", "palco", "fotografia", "filmagem", "audiovisual"],
    keywords: ["evento", "sonorização", "iluminação", "audiovisual", "estrutura"],
  },
  {
    label: "Jardinagem e Paisagismo",
    triggers: ["paisagismo", "jardinagem", "poda", "area verde", "agropecuar"],
    keywords: ["jardinagem", "paisagismo", "poda", "roçagem", "áreas verdes"],
  },
  {
    label: "Consultoria, Contabilidade e Treinamento",
    triggers: ["contabil", "consultoria", "treinamento", "capacitacao", "auditoria", "juridic"],
    keywords: ["consultoria", "treinamento", "capacitação", "auditoria", "assessoria"],
  },
];

const STOP_WORDS = new Set([
  "comercio",
  "varejista",
  "atacadista",
  "servicos",
  "servico",
  "atividades",
  "atividade",
  "outras",
  "outros",
  "outro",
  "especificados",
  "especificadas",
  "anteriormente",
  "geral",
  "nao",
  "para",
  "com",
  "sem",
  "por",
  "dos",
  "das",
  "nos",
  "nas",
  "uma",
  "uns",
  "artigos",
  "produtos",
  "materiais",
  "material",
  "equipamentos",
  "equipamento",
  "pecas",
  "acessorios",
  "fabricacao",
  "instalacao",
  "manutencao",
  "reparacao",
  "locacao",
  "gestao",
  "apoio",
]);

function deriveKeywordsFromCnaes(cnaes: CnpjCnae[]): { keywords: string[]; sectorLabel: string } {
  const combinedNorm = normalizeText(cnaes.map((c) => c.descricao).join(" "));
  const foundKeywords = new Set<string>();
  let sectorLabel = "";

  for (const rule of SECTOR_KEYWORD_RULES) {
    if (rule.triggers.some((t) => combinedNorm.includes(t))) {
      if (!sectorLabel) sectorLabel = rule.label;
      for (const kw of rule.keywords) {
        foundKeywords.add(kw);
      }
    }
  }

  // Se o CNAE for muito específico e não bateu em um setor macro, extrai substantivos úteis da descrição
  if (foundKeywords.size < 3 && cnaes[0]?.descricao) {
    const rawWords = cnaes[0].descricao
      .split(/[\s,;/()-]+/)
      .map((w) => w.trim())
      .filter((w) => w.length >= 4);

    for (const word of rawWords) {
      const norm = normalizeText(word);
      if (norm && !STOP_WORDS.has(norm) && !/^\d+$/.test(norm)) {
        foundKeywords.add(word.toLowerCase());
      }
      if (foundKeywords.size >= 5) break;
    }
  }

  return {
    keywords: Array.from(foundKeywords).slice(0, 6),
    sectorLabel: sectorLabel || cnaes[0]?.descricao.slice(0, 40) || "Oportunidades PNCP",
  };
}

interface BrasilApiResponse {
  cnpj?: string;
  razao_social?: string;
  nome_fantasia?: string;
  uf?: string;
  municipio?: string;
  porte?: string;
  opcao_pelo_mei?: boolean | null;
  cnae_fiscal?: number | string;
  cnae_fiscal_descricao?: string;
  cnaes_secundarios?: Array<{ codigo?: number | string; descricao?: string }>;
}

interface ReceitaWsResponse {
  status?: string;
  message?: string;
  cnpj?: string;
  nome?: string;
  fantasia?: string;
  uf?: string;
  municipio?: string;
  porte?: string;
  atividade_principal?: Array<{ code?: string; text?: string }>;
  atividades_secundarias?: Array<{ code?: string; text?: string }>;
}

async function fetchFromBrasilApi(cnpj: string): Promise<CnpjProfile | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${cnpj}`, {
      headers: { Accept: "application/json", "User-Agent": "EditaisJa/1.0" },
      signal: controller.signal,
      next: { revalidate: 86400 },
    });

    if (!res.ok) return null;
    const data = (await res.json()) as BrasilApiResponse;
    if (!data.razao_social) return null;

    const cnaePrincipal: CnpjCnae = {
      codigo: String(data.cnae_fiscal ?? ""),
      descricao: data.cnae_fiscal_descricao ?? "",
    };

    const cnaesSecundarios: CnpjCnae[] = (data.cnaes_secundarios ?? [])
      .filter((c) => c.descricao && c.codigo)
      .slice(0, 8)
      .map((c) => ({
        codigo: String(c.codigo),
        descricao: c.descricao ?? "",
      }));

    const porteRaw = data.opcao_pelo_mei ? "MEI" : (data.porte ?? "NÃO INFORMADO");
    const porteNorm = normalizeText(porteRaw);
    const isMeEpp =
      Boolean(data.opcao_pelo_mei) ||
      porteNorm.includes("micro") ||
      porteNorm.includes("pequeno") ||
      porteNorm === "me" ||
      porteNorm === "epp";

    const { keywords, sectorLabel } = deriveKeywordsFromCnaes([
      cnaePrincipal,
      ...cnaesSecundarios.slice(0, 3),
    ]);

    const uf = (data.uf ?? "").toUpperCase();
    return {
      cnpj,
      cnpjFormatted: formatCnpj(cnpj),
      razaoSocial: data.razao_social,
      nomeFantasia: data.nome_fantasia?.trim() || null,
      uf,
      municipio: data.municipio ?? "",
      porte: porteRaw,
      isMeEpp,
      cnaePrincipal,
      cnaesSecundarios,
      suggestedKeywords: keywords,
      suggestedRuleName: uf ? `${sectorLabel} (${uf})` : sectorLabel,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchFromReceitaWs(cnpj: string): Promise<CnpjProfile | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(`https://receitaws.com.br/v1/cnpj/${cnpj}`, {
      headers: { Accept: "application/json", "User-Agent": "EditaisJa/1.0" },
      signal: controller.signal,
      next: { revalidate: 86400 },
    });

    if (!res.ok) return null;
    const data = (await res.json()) as ReceitaWsResponse;
    if (data.status === "ERROR" || !data.nome) return null;

    const main = data.atividade_principal?.[0];
    const cnaePrincipal: CnpjCnae = {
      codigo: main?.code ?? "",
      descricao: main?.text ?? "",
    };

    const cnaesSecundarios: CnpjCnae[] = (data.atividades_secundarias ?? [])
      .filter((c) => c.text && c.code && c.code !== "00.00-0-00")
      .slice(0, 8)
      .map((c) => ({
        codigo: c.code ?? "",
        descricao: c.text ?? "",
      }));

    const porteRaw = data.porte ?? "NÃO INFORMADO";
    const porteNorm = normalizeText(porteRaw);
    const isMeEpp =
      porteNorm.includes("micro") ||
      porteNorm.includes("pequeno") ||
      porteNorm === "me" ||
      porteNorm === "epp" ||
      porteNorm === "mei";

    const { keywords, sectorLabel } = deriveKeywordsFromCnaes([
      cnaePrincipal,
      ...cnaesSecundarios.slice(0, 3),
    ]);

    const uf = (data.uf ?? "").toUpperCase();
    return {
      cnpj,
      cnpjFormatted: formatCnpj(cnpj),
      razaoSocial: data.nome,
      nomeFantasia: data.fantasia?.trim() || null,
      uf,
      municipio: data.municipio ?? "",
      porte: porteRaw,
      isMeEpp,
      cnaePrincipal,
      cnaesSecundarios,
      suggestedKeywords: keywords,
      suggestedRuleName: uf ? `${sectorLabel} (${uf})` : sectorLabel,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function lookupCnpjProfile(rawCnpj: string): Promise<CnpjProfile | null> {
  const cnpj = cleanCnpj(rawCnpj);
  if (!isValidCnpj(cnpj)) return null;

  const fromBrasilApi = await fetchFromBrasilApi(cnpj);
  if (fromBrasilApi) return fromBrasilApi;

  return fetchFromReceitaWs(cnpj);
}
