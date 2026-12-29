import type { PlanLimits, PlanType } from "./types";

export const BRAZILIAN_UFS = [
  { sigla: "AC", nome: "Acre" },
  { sigla: "AL", nome: "Alagoas" },
  { sigla: "AP", nome: "Amapá" },
  { sigla: "AM", nome: "Amazonas" },
  { sigla: "BA", nome: "Bahia" },
  { sigla: "CE", nome: "Ceará" },
  { sigla: "DF", nome: "Distrito Federal" },
  { sigla: "ES", nome: "Espírito Santo" },
  { sigla: "GO", nome: "Goiás" },
  { sigla: "MA", nome: "Maranhão" },
  { sigla: "MT", nome: "Mato Grosso" },
  { sigla: "MS", nome: "Mato Grosso do Sul" },
  { sigla: "MG", nome: "Minas Gerais" },
  { sigla: "PA", nome: "Pará" },
  { sigla: "PB", nome: "Paraíba" },
  { sigla: "PR", nome: "Paraná" },
  { sigla: "PE", nome: "Pernambuco" },
  { sigla: "PI", nome: "Piauí" },
  { sigla: "RJ", nome: "Rio de Janeiro" },
  { sigla: "RN", nome: "Rio Grande do Norte" },
  { sigla: "RS", nome: "Rio Grande do Sul" },
  { sigla: "RO", nome: "Rondônia" },
  { sigla: "RR", nome: "Roraima" },
  { sigla: "SC", nome: "Santa Catarina" },
  { sigla: "SP", nome: "São Paulo" },
  { sigla: "SE", nome: "Sergipe" },
  { sigla: "TO", nome: "Tocantins" },
] as const;

export const PNCP_MODALIDADES = [
  { id: 6, nome: "Pregão - Eletrônico" },
  { id: 8, nome: "Dispensa de Licitação" },
  { id: 4, nome: "Concorrência - Eletrônica" },
  { id: 7, nome: "Pregão - Presencial" },
  { id: 9, nome: "Inexigibilidade" },
] as const;

export const PLAN_LIMITS: Record<PlanType, PlanLimits> = {
  free: {
    maxRules: 1,
    maxKeywordsPerRule: 2,
    maxUfsPerRule: 1,
    realtimeTelegram: false,
    valueFilter: false,
  },
  pro: {
    maxRules: 10,
    maxKeywordsPerRule: 15,
    maxUfsPerRule: 27,
    realtimeTelegram: true,
    valueFilter: true,
  },
};

export const PLAN_PRICING = {
  monthly: {
    amount: 39.9,
    days: 30,
    label: "Plano Pro Mensal",
    description: "RadarPNCP Pro — 30 dias de alertas automáticos no Telegram e E-mail",
  },
  yearly: {
    amount: 349.0,
    days: 365,
    label: "Plano Pro Anual (27% OFF)",
    description: "RadarPNCP Pro — 12 meses de alertas automáticos no Telegram e E-mail",
  },
} as const;

export interface SeoCategory {
  slug: string;
  label: string;
  description: string;
  keywords: string[];
}

export const SEO_CATEGORIES: SeoCategory[] = [
  {
    slug: "ti-e-informatica",
    label: "TI, Software e Informática",
    description:
      "Editais de computadores, notebooks, servidores, licenças de software, desenvolvimento web e suporte de TI.",
    keywords: ["informática", "software", "computador", "notebook", "servidor", "rede", "tecnologia"],
  },
  {
    slug: "limpeza-e-conservacao",
    label: "Limpeza e Conservação",
    description:
      "Licitações de serviços terceirizados de limpeza predial, higienização, zeladoria e insumos de limpeza.",
    keywords: ["limpeza", "conservação", "higienização", "asseio", "descartáveis"],
  },
  {
    slug: "manutencao-e-engenharia",
    label: "Manutenção Predial e Engenharia",
    description:
      "Obras públicas, reformas, manutenção elétrica, hidráulica, climatização e projetos de engenharia.",
    keywords: ["manutenção", "reforma", "engenharia", "ar condicionado", "elétrica", "obra"],
  },
  {
    slug: "papelaria-e-escritorio",
    label: "Papelaria e Material de Escritório",
    description:
      "Editais para fornecimento de papel A4, toners, mobiliário corporativo e suprimentos de expediente.",
    keywords: ["papelaria", "expediente", "escritório", "toner", "mobiliário", "cadeira"],
  },
  {
    slug: "saude-e-medicamentos",
    label: "Saúde, Clínicas e Materiais Hospitalares",
    description:
      "Licitações de medicamentos, equipamentos médicos, exames laboratoriais e insumos hospitalares.",
    keywords: ["hospitalar", "medicamento", "saúde", "odontológico", "laboratório", "clínica"],
  },
  {
    slug: "alimentacao-e-merenda",
    label: "Alimentação, Merenda e Coffee Break",
    description:
      "Editais para fornecimento de gêneros alimentícios, marmitas, merenda escolar e kits lanche.",
    keywords: ["alimentício", "alimento", "merenda", "coffee break", "refeição", "hortifruti"],
  },
  {
    slug: "transporte-e-frota",
    label: "Transporte, Locação de Veículos e Peças",
    description:
      "Licitações de locação de veículos, manutenção de frota, pneus, peças automotivas e transporte escolar.",
    keywords: ["veículo", "frota", "transporte", "pneu", "automotivo", "locação"],
  },
  {
    slug: "seguranca-e-monitoramento",
    label: "Segurança Patrimonial e CFTV",
    description:
      "Editais de vigilância, câmeras de segurança, controle de acesso, alarmes e portaria.",
    keywords: ["vigilância", "segurança", "cftv", "câmera", "monitoramento", "portaria"],
  },
];

export function formatCurrencyBRL(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "Sigiloso / Não informado";
  }
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function formatDateBR(isoDate: string | null | undefined): string {
  if (!isoDate) return "—";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}
