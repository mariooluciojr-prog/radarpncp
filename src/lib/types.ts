export type PlanType = "free" | "pro";
export type PlanCycle = "monthly" | "yearly";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  plan: PlanType;
  plan_expires_at: string | null;
  telegram_chat_id: string | null;
  telegram_username: string | null;
  telegram_link_token: string | null;
  telegram_link_expires_at: string | null;
  email_alerts_enabled: boolean;
  telegram_alerts_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface AlertRule {
  id: string;
  user_id: string;
  name: string;
  keywords: string[];
  negative_keywords: string[];
  ufs: string[];
  municipios?: string[];
  modalidades: number[];
  min_value: number | null;
  max_value: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Edital {
  numero_controle_pncp: string;
  orgao_cnpj: string;
  orgao_nome: string;
  unidade_nome: string | null;
  uf: string;
  municipio: string | null;
  objeto_compra: string;
  modalidade_id: number;
  modalidade_nome: string;
  valor_estimado: number | null;
  data_publicacao: string;
  data_abertura_proposta: string | null;
  data_encerramento_proposta: string | null;
  link_pncp: string;
  link_sistema_origem: string | null;
}

export type DeliveryStatus = "new" | "saved" | "dismissed";

export interface AlertDeliveryWithEdital {
  id: string;
  rule_id: string | null;
  numero_controle_pncp: string;
  channel: "telegram" | "email" | "dashboard";
  matched_keywords: string[];
  status?: DeliveryStatus;
  sent_at: string;
  editais: Edital | null;
}

export interface PlanLimits {
  maxRules: number;
  maxKeywordsPerRule: number;
  maxUfsPerRule: number;
  realtimeTelegram: boolean;
  valueFilter: boolean;
}
