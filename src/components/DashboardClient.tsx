"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Bell,
  Building2,
  CheckCircle2,
  Circle,
  Crown,
  ExternalLink,
  Flame,
  FlaskConical,
  Loader2,
  LogOut,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  ScanSearch,
  Search,
  Send,
  Share2,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { CheckoutButton } from "@/components/CheckoutButton";
import { DeadlineBadge } from "@/components/DeadlineBadge";
import { EditalRaioXModal } from "@/components/EditalRaioXModal";
import { LiveSearchPreview } from "@/components/LiveSearchPreview";
import type { CnpjProfile } from "@/lib/cnpj";
import {
  ALERT_PRESETS,
  BRAZILIAN_UFS,
  PLAN_LIMITS,
  PNCP_MODALIDADES,
  formatCompactBRL,
  formatCurrencyBRL,
  formatDateBR,
  getDeadlineInfo,
} from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import type {
  AlertDeliveryWithEdital,
  AlertRule,
  DeliveryStatus,
  Edital,
  UserProfile,
} from "@/lib/types";

interface DashboardClientProps {
  profile: UserProfile;
  isPro: boolean;
  initialRules: AlertRule[];
  initialDeliveries: AlertDeliveryWithEdital[];
}

interface TestRuleResult {
  totalAnalisado: number;
  totalCompativel: number;
  sample: Array<Edital & { matched_keywords?: string[] }>;
}

export function DashboardClient({
  profile,
  isPro,
  initialRules,
  initialDeliveries,
}: DashboardClientProps) {
  const router = useRouter();
  const limits = PLAN_LIMITS[isPro ? "pro" : "free"];

  const [rules, setRules] = useState<AlertRule[]>(initialRules);
  const [deliveries, setDeliveries] = useState<AlertDeliveryWithEdital[]>(initialDeliveries);
  const [tab, setTab] = useState<"alerts" | "feed" | "search">("alerts");

  // Formulário de regra (criação ou edição)
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [keywordsText, setKeywordsText] = useState("");
  const [negativeText, setNegativeText] = useState("");
  const [selectedUfs, setSelectedUfs] = useState<string[]>(["SP"]);
  const [municipiosText, setMunicipiosText] = useState("");
  const [selectedModalidades, setSelectedModalidades] = useState<number[]>([6, 8]);
  const [minValue, setMinValue] = useState("");
  const [maxValue, setMaxValue] = useState("");
  const [savingRule, setSavingRule] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Teste instantâneo de regra
  const [testingRule, setTestingRule] = useState(false);
  const [testResult, setTestResult] = useState<TestRuleResult | null>(null);

  // Preenchimento automático por CNPJ
  const [cnpjQuickInput, setCnpjQuickInput] = useState("");
  const [cnpjQuickLoading, setCnpjQuickLoading] = useState(false);
  const [cnpjAppliedNote, setCnpjAppliedNote] = useState<string | null>(null);

  // Modal de Raio-X do edital no Mini-CRM
  const [raioxEdital, setRaioxEdital] = useState<Edital | null>(null);

  // Se o usuário veio da busca por CNPJ na Home e ainda não tem regras, pré-preenche automaticamente
  useEffect(() => {
    if (initialRules.length > 0) return;
    try {
      const raw =
        localStorage.getItem("editaisja_cnpj_draft") ??
        localStorage.getItem("radarpncp_cnpj_draft");
      if (!raw) return;
      const draft = JSON.parse(raw) as {
        name?: string;
        keywords?: string[];
        uf?: string;
        municipio?: string;
      };
      if (draft.name) setName(draft.name);
      if (Array.isArray(draft.keywords) && draft.keywords.length > 0) {
        setKeywordsText(draft.keywords.slice(0, limits.maxKeywordsPerRule).join(", "));
      }
      if (draft.uf && draft.uf.length === 2) setSelectedUfs([draft.uf]);
      if (draft.municipio) setMunicipiosText(draft.municipio);
      setCnpjAppliedNote("Sugestão carregada automaticamente do CNPJ consultado na página inicial.");
      localStorage.removeItem("editaisja_cnpj_draft");
      localStorage.removeItem("radarpncp_cnpj_draft");
    } catch {
      // Ignora erro de storage
    }
  }, [initialRules.length, limits.maxKeywordsPerRule]);

  // Filtros do Mini-CRM de editais
  const [feedFilter, setFeedFilter] = useState<"active" | "saved" | "urgent" | "dismissed">(
    "active"
  );
  const [feedSearch, setFeedSearch] = useState("");
  const [crmNotice, setCrmNotice] = useState<string | null>(null);

  // Vínculo com Telegram
  const [telegramLink, setTelegramLink] = useState<string | null>(null);
  const [loadingTelegram, setLoadingTelegram] = useState(false);

  // KPIs calculados em tempo real
  const kpis = useMemo(() => {
    const activeDeliveries = deliveries.filter((d) => (d.status ?? "new") !== "dismissed");
    const savedCount = deliveries.filter((d) => d.status === "saved").length;
    const totalOpportunityValue = activeDeliveries.reduce((sum, item) => {
      const v = item.editais?.valor_estimado;
      return typeof v === "number" && v > 0 ? sum + v : sum;
    }, 0);
    const activeRulesCount = rules.filter((r) => r.is_active).length;

    return {
      totalCaptured: activeDeliveries.length,
      savedCount,
      totalOpportunityValue,
      activeRulesCount,
    };
  }, [deliveries, rules]);

  // Lista filtrada do Mini-CRM
  const filteredDeliveries = useMemo(() => {
    const q = feedSearch.trim().toLowerCase();
    return deliveries.filter((item) => {
      const status = item.status ?? "new";
      const edital = item.editais;
      if (!edital) return false;

      if (feedFilter === "active" && status === "dismissed") return false;
      if (feedFilter === "saved" && status !== "saved") return false;
      if (feedFilter === "dismissed" && status !== "dismissed") return false;
      if (feedFilter === "urgent") {
        if (status === "dismissed") return false;
        const info = getDeadlineInfo(edital.data_encerramento_proposta);
        if (info.daysLeft === null || info.daysLeft < 0 || info.daysLeft > 5) return false;
      }

      if (q) {
        const hay =
          `${edital.orgao_nome} ${edital.objeto_compra} ${edital.municipio ?? ""} ${edital.uf} ${item.matched_keywords.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [deliveries, feedFilter, feedSearch]);

  const showOnboarding = rules.length === 0 || !profile.telegram_chat_id;

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  function resetForm() {
    setEditingRuleId(null);
    setName("");
    setKeywordsText("");
    setNegativeText("");
    setMunicipiosText("");
    setSelectedUfs(["SP"]);
    setSelectedModalidades([6, 8]);
    setMinValue("");
    setMaxValue("");
    setFormError(null);
    setTestResult(null);
  }

  function applyPreset(presetId: string) {
    const preset = ALERT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setName(preset.name);
    setKeywordsText(preset.keywords.slice(0, limits.maxKeywordsPerRule).join(", "));
    setNegativeText(preset.negativeKeywords.join(", "));
    setCnpjAppliedNote(null);
    setFormError(null);
    setTestResult(null);
  }

  async function handleFillByCnpj() {
    const digits = cnpjQuickInput.replace(/\D/g, "");
    if (digits.length !== 14) {
      setFormError("Digite os 14 dígitos do CNPJ para preencher automaticamente.");
      return;
    }

    setCnpjQuickLoading(true);
    setFormError(null);
    setCnpjAppliedNote(null);

    try {
      const res = await fetch(`/api/cnpj/${digits}`);
      const data = (await res.json()) as { profile?: CnpjProfile; error?: string };
      if (!res.ok || !data.profile) {
        throw new Error(data.error ?? "Não foi possível consultar este CNPJ.");
      }

      const prof = data.profile;
      setName(prof.suggestedRuleName);
      setKeywordsText(prof.suggestedKeywords.slice(0, limits.maxKeywordsPerRule).join(", "));
      if (prof.uf) setSelectedUfs([prof.uf]);
      setMunicipiosText(prof.municipio || "");
      setCnpjAppliedNote(
        `${prof.nomeFantasia || prof.razaoSocial} (${prof.porte}) — CNAE: ${prof.cnaePrincipal.descricao}`
      );
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Erro ao consultar CNPJ.");
    } finally {
      setCnpjQuickLoading(false);
    }
  }

  function startEditRule(rule: AlertRule) {
    setEditingRuleId(rule.id);
    setName(rule.name);
    setKeywordsText(rule.keywords.join(", "));
    setNegativeText(rule.negative_keywords.join(", "));
    setSelectedUfs(rule.ufs.length > 0 ? rule.ufs : ["SP"]);
    setMunicipiosText((rule.municipios ?? []).join(", "));
    setSelectedModalidades(rule.modalidades.length > 0 ? rule.modalidades : [6, 8]);
    setMinValue(rule.min_value !== null ? String(rule.min_value) : "");
    setMaxValue(rule.max_value !== null ? String(rule.max_value) : "");
    setFormError(null);
    setTestResult(null);
    setTab("alerts");
  }

  function toggleUf(sigla: string) {
    setSelectedUfs((prev) => {
      if (prev.includes(sigla)) {
        return prev.filter((u) => u !== sigla);
      }
      if (prev.length >= limits.maxUfsPerRule) {
        return isPro ? [...prev, sigla] : [sigla];
      }
      return [...prev, sigla];
    });
  }

  function toggleModalidade(id: number) {
    setSelectedModalidades((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  }

  function parseRuleForm() {
    const keywords = keywordsText
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);

    const negative_keywords = negativeText
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);

    const municipios = municipiosText
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);

    return {
      name,
      keywords,
      negative_keywords,
      ufs: selectedUfs,
      municipios,
      modalidades: selectedModalidades.length > 0 ? selectedModalidades : [6, 8],
      min_value: minValue ? Number(minValue) : null,
      max_value: maxValue ? Number(maxValue) : null,
    };
  }

  async function handleSaveRule(e: React.FormEvent) {
    e.preventDefault();
    setSavingRule(true);
    setFormError(null);

    const payload = parseRuleForm();

    try {
      const endpoint = editingRuleId ? `/api/alerts/${editingRuleId}` : "/api/alerts";
      const method = editingRuleId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { rule?: AlertRule; error?: string };
      if (!res.ok || !data.rule) {
        throw new Error(data.error ?? "Erro ao salvar alerta.");
      }

      if (editingRuleId) {
        setRules((prev) => prev.map((r) => (r.id === editingRuleId ? data.rule! : r)));
      } else {
        setRules((prev) => [data.rule!, ...prev]);
      }

      resetForm();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Erro ao salvar alerta.");
    } finally {
      setSavingRule(false);
    }
  }

  async function handleTestRule() {
    const payload = parseRuleForm();
    if (payload.keywords.length === 0) {
      setFormError("Informe ao menos 1 palavra-chave para testar.");
      return;
    }

    setTestingRule(true);
    setFormError(null);
    setTestResult(null);

    try {
      const res = await fetch("/api/alerts/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as TestRuleResult & { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Falha ao testar regra.");
      }
      setTestResult(data);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Erro ao testar regra.");
    } finally {
      setTestingRule(false);
    }
  }

  async function handleDeleteRule(id: string) {
    const res = await fetch(`/api/alerts/${id}`, { method: "DELETE" });
    if (res.ok) {
      setRules((prev) => prev.filter((r) => r.id !== id));
      if (editingRuleId === id) resetForm();
    }
  }

  async function handleToggleRule(rule: AlertRule) {
    const res = await fetch(`/api/alerts/${rule.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !rule.is_active }),
    });
    if (res.ok) {
      setRules((prev) =>
        prev.map((r) => (r.id === rule.id ? { ...r, is_active: !r.is_active } : r))
      );
    }
  }

  async function handleUpdateDeliveryStatus(id: string, nextStatus: DeliveryStatus) {
    const previous = deliveries;
    setCrmNotice(null);
    setDeliveries((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: nextStatus } : d))
    );

    const res = await fetch(`/api/deliveries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });

    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setDeliveries(previous);
      setCrmNotice(data.error ?? "Não foi possível atualizar o status.");
    }
  }

  async function handleGenerateTelegramLink() {
    setLoadingTelegram(true);
    try {
      const res = await fetch("/api/telegram/link-token", { method: "POST" });
      const data = (await res.json()) as { deepLink?: string };
      if (data.deepLink) {
        setTelegramLink(data.deepLink);
      }
    } finally {
      setLoadingTelegram(false);
    }
  }

  function buildWhatsappShareUrl(edital: Edital) {
    const local = edital.municipio ? `${edital.municipio}/${edital.uf}` : edital.uf;
    const text = [
      `📡 *Licitação encontrada no EditaisJá*`,
      `🏛 *Órgão:* ${edital.orgao_nome} (${local})`,
      `💰 *Valor estimado:* ${formatCurrencyBRL(edital.valor_estimado)}`,
      `📅 *Encerramento:* ${formatDateBR(edital.data_encerramento_proposta)}`,
      `📝 *Objeto:* ${edital.objeto_compra.slice(0, 240)}`,
      `🔗 *Edital:* ${edital.link_pncp}`,
    ].join("\n");
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* CABEÇALHO EDITORIAL DO PAINEL */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D8D5CB] pb-6">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B3B2E]">
              Painel de Operações
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                isPro
                  ? "border-[#0B3B2E] bg-[#0B3B2E] text-[#FAFAF7]"
                  : "border-[#D8D5CB] bg-white text-[#525961]"
              }`}
            >
              {isPro && <Crown className="h-3 w-3 text-[#8CE0BF]" />}
              {isPro ? "Plano Pro" : "Starter Grátis"}
            </span>
          </div>
          <h1 className="font-editorial mt-1.5 text-3xl font-medium tracking-tight text-[#111315]">
            Olá, {profile.full_name || profile.email}
          </h1>
          <p className="mt-1 text-xs text-[#525961]">
            {isPro && profile.plan_expires_at
              ? `Assinatura Pro ativa até ${formatDateBR(profile.plan_expires_at)}`
              : `Uso atual: ${rules.length}/${limits.maxRules} alerta • até ${limits.maxKeywordsPerRule} palavras-chave • ${limits.maxUfsPerRule} UF`}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-2 rounded-md border border-[#D8D5CB] bg-white px-3.5 py-2 text-xs font-semibold text-[#374151] transition-colors hover:border-[#111315] hover:text-[#111315]"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sair
        </button>
      </div>

      {/* BARRA DE KPIS ESTILO RELATÓRIO FINANCEIRO */}
      <div className="mt-6 grid grid-cols-2 divide-y divide-[#E2E0D8] overflow-hidden rounded-lg border border-[#D8D5CB] bg-white lg:grid-cols-4 lg:divide-x lg:divide-y-0">
        <div className="p-5">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#7A828A]">
            Volume Capturado
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-[#0B3B2E] tabular-nums">
            {kpis.totalOpportunityValue > 0 ? formatCompactBRL(kpis.totalOpportunityValue) : "R$ 0"}
          </div>
          <div className="mt-0.5 text-xs text-[#525961]">em oportunidades ativas</div>
        </div>

        <div className="p-5">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#7A828A]">
            Editais Capturados
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-[#111315] tabular-nums">
            {kpis.totalCaptured}
          </div>
          <div className="mt-0.5 text-xs text-[#525961]">{kpis.savedCount} salvo(s) como favorito</div>
        </div>

        <div className="p-5">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#7A828A]">
            Regras Ativas
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-[#111315] tabular-nums">
            {kpis.activeRulesCount}
            <span className="text-sm font-normal text-[#7A828A]">/{limits.maxRules}</span>
          </div>
          <div className="mt-0.5 text-xs text-[#525961]">varredura PNCP a cada 4h</div>
        </div>

        <div className="p-5">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#7A828A]">
            Canal Telegram
          </div>
          <div className="mt-1.5 text-xl font-semibold text-[#111315]">
            {profile.telegram_chat_id ? "Conectado" : "Pendente"}
          </div>
          <div className="mt-0.5 font-mono text-xs text-[#525961]">
            {profile.telegram_username ? `@${profile.telegram_username}` : "Vincule abaixo"}
          </div>
        </div>
      </div>

      {/* CHECKLIST DE ONBOARDING */}
      {showOnboarding && (
        <div className="mt-5 rounded-lg border border-[#C6DFD4] bg-[#EFF7F3] p-4">
          <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0B3B2E]">
            Primeiros passos — ative seu radar em 3 etapas
          </div>
          <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div className="flex items-center gap-2 rounded border border-[#D5E7DF] bg-white px-3 py-2 text-xs font-medium text-[#111315]">
              {rules.length > 0 ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0B3B2E]" />
              ) : (
                <Circle className="h-4 w-4 shrink-0 text-[#C9C6BC]" />
              )}
              <span>1. Criar primeira regra de alerta</span>
            </div>
            <div className="flex items-center gap-2 rounded border border-[#D5E7DF] bg-white px-3 py-2 text-xs font-medium text-[#111315]">
              {profile.telegram_chat_id ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0B3B2E]" />
              ) : (
                <Circle className="h-4 w-4 shrink-0 text-[#C9C6BC]" />
              )}
              <span>2. Conectar seu Telegram</span>
            </div>
            <div className="flex items-center gap-2 rounded border border-[#D5E7DF] bg-white px-3 py-2 text-xs font-medium text-[#111315]">
              {deliveries.length > 0 ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0B3B2E]" />
              ) : (
                <Circle className="h-4 w-4 shrink-0 text-[#C9C6BC]" />
              )}
              <span>3. Favoritar editais capturados</span>
            </div>
          </div>
        </div>
      )}

      {/* TELEGRAM + UPGRADE PIX */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* TELEGRAM */}
        <div className="rounded-lg border border-[#D8D5CB] bg-white p-5 lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#525961]">
                Notificações Mobile
              </div>
              <h2 className="font-editorial mt-0.5 text-xl font-medium text-[#111315]">
                Bot do Telegram
              </h2>
              <p className="mt-0.5 text-xs text-[#525961]">
                {profile.telegram_chat_id
                  ? `Conectado (${profile.telegram_username ? `@${profile.telegram_username}` : "Chat vinculado"})`
                  : "Vincule sua conta em 1 clique para receber alertas no celular."}
              </p>
            </div>
            {profile.telegram_chat_id && (
              <span className="rounded border border-[#C6DFD4] bg-[#EFF7F3] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#0B3B2E]">
                ATIVO
              </span>
            )}
          </div>

          <div className="mt-4">
            {telegramLink ? (
              <div className="rounded border border-[#D8D5CB] bg-[#FAFAF7] p-3 text-xs text-[#374151]">
                Abra o link abaixo e toque em <strong>Iniciar (Start)</strong> no Telegram:
                <a
                  href={telegramLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded bg-[#0B3B2E] px-4 py-2 text-xs font-semibold text-[#FAFAF7] hover:bg-[#0E4F3D]"
                >
                  Abrir Bot no Telegram
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleGenerateTelegramLink}
                disabled={loadingTelegram}
                className="inline-flex items-center gap-2 rounded-md border border-[#111315] bg-[#111315] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B3B2E] hover:border-[#0B3B2E] disabled:opacity-60"
              >
                {loadingTelegram ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                {profile.telegram_chat_id ? "Reconectar Telegram" : "Conectar Telegram"}
              </button>
            )}
            {!isPro && (
              <p className="mt-2 text-[11px] text-[#92400E]">
                Você já pode conectar agora; o envio automático no Telegram é liberado no Plano Pro.
              </p>
            )}
          </div>
        </div>

        {/* UPGRADE PIX EM VERDE-FLORESTA */}
        <div
          id="upgrade"
          className="flex flex-col justify-between rounded-lg border border-[#0B3B2E] bg-[#0B3B2E] p-5 text-[#FAFAF7] lg:col-span-7"
        >
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#8CE0BF]">
              {isPro ? "Renovação via Pix" : "Plano Pro • Liberação Imediata via Pix"}
            </div>
            <h2 className="font-editorial mt-1 text-xl font-medium text-white">
              Alertas em tempo real no Telegram e cobertura nos 27 estados.
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#D3E5DD]">
              Até 10 regras simultâneas, 15 palavras-chave por regra, filtro por município e faixa
              de valor estimado. Sem cartão de crédito e sem fidelidade.
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <CheckoutButton
              cycle="monthly"
              label="Pro Mensal — R$ 39,90 (Pix)"
              className="inline-flex items-center gap-2 rounded-md bg-[#F6F5F0] px-4 py-2.5 text-xs font-semibold text-[#0B3B2E] transition-colors hover:bg-white"
            />
            <CheckoutButton
              cycle="yearly"
              label="Pro Anual — R$ 349 (27% OFF)"
              className="inline-flex items-center gap-2 rounded-md border border-white/30 bg-transparent px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/10"
            />
          </div>
        </div>
      </div>

      {/* ABAS DO WORKSPACE */}
      <div className="mt-8 flex flex-wrap gap-6 border-b border-[#D8D5CB]">
        <button
          type="button"
          onClick={() => setTab("alerts")}
          className={`border-b-2 pb-3 text-sm font-semibold transition-colors ${
            tab === "alerts"
              ? "border-[#0B3B2E] text-[#0B3B2E]"
              : "border-transparent text-[#525961] hover:text-[#111315]"
          }`}
        >
          Meus Alertas ({rules.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("feed")}
          className={`border-b-2 pb-3 text-sm font-semibold transition-colors ${
            tab === "feed"
              ? "border-[#0B3B2E] text-[#0B3B2E]"
              : "border-transparent text-[#525961] hover:text-[#111315]"
          }`}
        >
          Editais Capturados ({kpis.totalCaptured})
        </button>
        <button
          type="button"
          onClick={() => setTab("search")}
          className={`border-b-2 pb-3 text-sm font-semibold transition-colors ${
            tab === "search"
              ? "border-[#0B3B2E] text-[#0B3B2E]"
              : "border-transparent text-[#525961] hover:text-[#111315]"
          }`}
        >
          Busca ao Vivo PNCP
        </button>
      </div>

      {/* CONTEÚDO: ALERTAS */}
      {tab === "alerts" && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* FORMULÁRIO */}
          <form
            onSubmit={handleSaveRule}
            className="space-y-4 rounded-lg border border-[#D8D5CB] bg-white p-5 lg:col-span-5"
          >
            <div className="flex items-center justify-between border-b border-[#ECEAE2] pb-3">
              <h3 className="flex items-center gap-2 font-editorial text-xl font-medium text-[#111315]">
                {editingRuleId ? (
                  <>
                    <Pencil className="h-4 w-4 text-[#0B3B2E]" />
                    Editar Alerta
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 text-[#0B3B2E]" />
                    Novo Alerta
                  </>
                )}
              </h3>
              {editingRuleId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-semibold text-[#525961] hover:text-[#111315]"
                >
                  Cancelar
                </button>
              )}
            </div>

            {/* PREENCHIMENTO AUTOMÁTICO PELO CNPJ */}
            {!editingRuleId && (
              <div className="rounded-md border border-[#C6DFD4] bg-[#EFF7F3] p-3">
                <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0B3B2E]">
                  <Building2 className="h-3.5 w-3.5" />
                  Preencher pelo CNPJ (puxa CNAE + Cidade/UF)
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cnpjQuickInput}
                    onChange={(e) => setCnpjQuickInput(e.target.value)}
                    placeholder="00.000.000/0001-00"
                    className="w-full rounded border border-[#C6DFD4] bg-white px-2.5 py-1.5 font-mono text-xs text-[#111315] focus:border-[#0B3B2E] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleFillByCnpj}
                    disabled={cnpjQuickLoading}
                    className="inline-flex shrink-0 items-center gap-1 rounded bg-[#0B3B2E] px-3 py-1.5 text-xs font-semibold text-[#FAFAF7] transition-colors hover:bg-[#0E4F3D] disabled:opacity-60"
                  >
                    {cnpjQuickLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Puxar CNAE
                  </button>
                </div>
                {cnpjAppliedNote && (
                  <p className="mt-2 text-[11px] leading-snug text-[#0B3B2E]">{cnpjAppliedNote}</p>
                )}
              </div>
            )}

            {/* MODELOS PRONTOS EM 1 CLIQUE */}
            {!editingRuleId && (
              <div>
                <div className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#7A828A]">
                  Modelos prontos por nicho:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ALERT_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset.id)}
                      className="rounded border border-[#E2E0D8] bg-[#FAFAF7] px-2.5 py-1 text-[11px] font-medium text-[#374151] transition-colors hover:border-[#0B3B2E] hover:text-[#0B3B2E]"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#525961]">
                Nome do alerta
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Notebooks e Servidores SP"
                className="w-full rounded-md border border-[#D8D5CB] bg-[#FAFAF7] px-3 py-2 text-sm text-[#111315] focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#525961]">
                Palavras-chave (vírgula — máx. {limits.maxKeywordsPerRule})
              </label>
              <input
                type="text"
                required
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                placeholder="Ex: notebook, computador, monitor"
                className="w-full rounded-md border border-[#D8D5CB] bg-[#FAFAF7] px-3 py-2 text-sm text-[#111315] focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#525961]">
                Palavras negativas (opcional)
              </label>
              <input
                type="text"
                value={negativeText}
                onChange={(e) => setNegativeText(e.target.value)}
                placeholder="Ex: locação, veicular"
                className="w-full rounded-md border border-[#D8D5CB] bg-[#FAFAF7] px-3 py-2 text-sm text-[#111315] focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#525961]">
                Estados (UF) — máx. {limits.maxUfsPerRule}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {BRAZILIAN_UFS.map((uf) => {
                  const active = selectedUfs.includes(uf.sigla);
                  return (
                    <button
                      key={uf.sigla}
                      type="button"
                      onClick={() => toggleUf(uf.sigla)}
                      className={`rounded border px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                        active
                          ? "border-[#0B3B2E] bg-[#0B3B2E] text-[#FAFAF7]"
                          : "border-[#E2E0D8] bg-[#FAFAF7] text-[#525961] hover:border-[#0B3B2E]"
                      }`}
                    >
                      {uf.sigla}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#525961]">
                Municípios específicos (opcional)
              </label>
              <input
                type="text"
                value={municipiosText}
                onChange={(e) => setMunicipiosText(e.target.value)}
                placeholder="Ex: São Paulo, Campinas, Santo André"
                className="w-full rounded-md border border-[#D8D5CB] bg-[#FAFAF7] px-3 py-2 text-sm text-[#111315] focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#525961]">
                Modalidades
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PNCP_MODALIDADES.map((mod) => {
                  const active = selectedModalidades.includes(mod.id);
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => toggleModalidade(mod.id)}
                      className={`rounded border px-2.5 py-1 text-xs font-medium transition-colors ${
                        active
                          ? "border-[#0B3B2E] bg-[#EFF7F3] text-[#0B3B2E]"
                          : "border-[#E2E0D8] bg-white text-[#525961]"
                      }`}
                    >
                      {mod.nome}
                    </button>
                  );
                })}
              </div>
            </div>

            {isPro && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#525961]">
                    Valor mín. (R$)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={minValue}
                    onChange={(e) => setMinValue(e.target.value)}
                    placeholder="10000"
                    className="w-full rounded-md border border-[#D8D5CB] bg-[#FAFAF7] px-3 py-2 font-mono text-xs text-[#111315]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#525961]">
                    Valor máx. (R$)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={maxValue}
                    onChange={(e) => setMaxValue(e.target.value)}
                    placeholder="500000"
                    className="w-full rounded-md border border-[#D8D5CB] bg-[#FAFAF7] px-3 py-2 font-mono text-xs text-[#111315]"
                  />
                </div>
              </div>
            )}

            {formError && (
              <div className="rounded border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#991B1B]">
                {formError}
              </div>
            )}

            {/* RESULTADO DO TESTE INSTANTÂNEO */}
            {testResult && (
              <div className="rounded-md border border-[#C6DFD4] bg-[#EFF7F3] p-3.5 text-xs">
                <div className="flex items-center justify-between font-semibold text-[#0B3B2E]">
                  <span>
                    {testResult.totalCompativel} edital(is) compatível(is) nos últimos 5 dias
                  </span>
                  <button
                    type="button"
                    onClick={() => setTestResult(null)}
                    className="text-[#0B3B2E] hover:text-[#111315]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-0.5 font-mono text-[11px] text-[#525961]">
                  Analisados {testResult.totalAnalisado} editais recentes do PNCP.
                </p>
                {testResult.sample.length > 0 && (
                  <ul className="mt-2 space-y-1.5">
                    {testResult.sample.slice(0, 3).map((e) => (
                      <li
                        key={e.numero_controle_pncp}
                        className="rounded border border-[#D5E7DF] bg-white p-2 text-[11px]"
                      >
                        <div className="font-semibold text-[#111315]">
                          {e.orgao_nome} ({e.municipio ? `${e.municipio}/${e.uf}` : e.uf})
                        </div>
                        <div className="line-clamp-1 text-[#525961]">{e.objeto_compra}</div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleTestRule}
                disabled={testingRule}
                className="flex items-center justify-center gap-1.5 rounded-md border border-[#111315] bg-white py-2.5 text-xs font-semibold text-[#111315] transition-colors hover:bg-[#111315] hover:text-white disabled:opacity-60"
              >
                {testingRule ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <FlaskConical className="h-3.5 w-3.5" />
                )}
                Testar Regra Agora
              </button>

              <button
                type="submit"
                disabled={savingRule}
                className="flex items-center justify-center gap-1.5 rounded-md bg-[#0B3B2E] py-2.5 text-xs font-semibold text-[#FAFAF7] transition-colors hover:bg-[#0E4F3D] disabled:opacity-60"
              >
                {savingRule ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Bell className="h-3.5 w-3.5" />
                )}
                {editingRuleId ? "Atualizar Alerta" : "Salvar Regra"}
              </button>
            </div>
          </form>

          {/* LISTA DE REGRAS */}
          <div className="space-y-3 lg:col-span-7">
            {rules.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#D8D5CB] bg-white p-10 text-center">
                <Bell className="mx-auto h-7 w-7 text-[#9CA3AF]" />
                <h3 className="font-editorial mt-3 text-xl font-medium text-[#111315]">
                  Nenhuma regra cadastrada
                </h3>
                <p className="mt-1 text-xs text-[#525961]">
                  Escolha um modelo pronto no formulário ao lado ou digite suas palavras-chave para
                  iniciar o monitoramento.
                </p>
              </div>
            ) : (
              rules.map((rule) => (
                <div
                  key={rule.id}
                  className={`rounded-lg border bg-white p-5 transition-colors ${
                    editingRuleId === rule.id
                      ? "border-[#0B3B2E] ring-1 ring-[#0B3B2E]"
                      : "border-[#D8D5CB]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-base font-semibold text-[#111315]">{rule.name}</h4>
                        <span
                          className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                            rule.is_active
                              ? "border-[#C6DFD4] bg-[#EFF7F3] text-[#0B3B2E]"
                              : "border-[#E2E0D8] bg-[#F6F5F0] text-[#7A828A]"
                          }`}
                        >
                          {rule.is_active ? "Ativo" : "Pausado"}
                        </span>
                      </div>

                      <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono text-[11px]">
                        {rule.keywords.map((kw) => (
                          <span
                            key={kw}
                            className="rounded border border-[#C6DFD4] bg-[#EFF7F3] px-2 py-0.5 text-[#0B3B2E]"
                          >
                            +{kw}
                          </span>
                        ))}
                        {rule.negative_keywords.map((neg) => (
                          <span
                            key={neg}
                            className="rounded border border-[#FECACA] bg-[#FEF2F2] px-2 py-0.5 text-[#991B1B]"
                          >
                            -{neg}
                          </span>
                        ))}
                        {rule.ufs.map((uf) => (
                          <span
                            key={uf}
                            className="rounded border border-[#D8D5CB] bg-[#FAFAF7] px-2 py-0.5 font-semibold text-[#111315]"
                          >
                            {uf}
                          </span>
                        ))}
                        {(rule.municipios ?? []).map((city) => (
                          <span
                            key={city}
                            className="inline-flex items-center gap-1 rounded border border-[#D8D5CB] bg-white px-2 py-0.5 text-[#374151]"
                          >
                            <MapPin className="h-3 w-3 text-[#0B3B2E]" />
                            {city}
                          </span>
                        ))}
                      </div>

                      {(rule.min_value !== null || rule.max_value !== null) && (
                        <p className="mt-2 font-mono text-[11px] text-[#525961]">
                          Faixa: {formatCurrencyBRL(rule.min_value)} até{" "}
                          {formatCurrencyBRL(rule.max_value)}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEditRule(rule)}
                        className="rounded p-1.5 text-[#525961] transition-colors hover:bg-[#F6F5F0] hover:text-[#111315]"
                        title="Editar regra"
                        aria-label="Editar regra"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleRule(rule)}
                        className="rounded border border-[#D8D5CB] px-2.5 py-1 text-xs font-medium text-[#374151] transition-colors hover:border-[#111315] hover:text-[#111315]"
                      >
                        {rule.is_active ? "Pausar" : "Ativar"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteRule(rule.id)}
                        className="rounded p-1.5 text-[#7A828A] transition-colors hover:bg-[#FEF2F2] hover:text-[#991B1B]"
                        title="Excluir regra"
                        aria-label="Excluir regra"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* CONTEÚDO: MINI-CRM DE EDITAIS CAPTURADOS */}
      {tab === "feed" && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-col justify-between gap-3 rounded-lg border border-[#D8D5CB] bg-white p-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setFeedFilter("active")}
                className={`rounded border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  feedFilter === "active"
                    ? "border-[#111315] bg-[#111315] text-white"
                    : "border-[#E2E0D8] bg-[#FAFAF7] text-[#525961] hover:text-[#111315]"
                }`}
              >
                Todos ({kpis.totalCaptured})
              </button>
              <button
                type="button"
                onClick={() => setFeedFilter("saved")}
                className={`inline-flex items-center gap-1 rounded border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  feedFilter === "saved"
                    ? "border-[#B45309] bg-[#B45309] text-white"
                    : "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]"
                }`}
              >
                <Star className="h-3.5 w-3.5" />
                Salvos ({kpis.savedCount})
              </button>
              <button
                type="button"
                onClick={() => setFeedFilter("urgent")}
                className={`inline-flex items-center gap-1 rounded border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  feedFilter === "urgent"
                    ? "border-[#991B1B] bg-[#991B1B] text-white"
                    : "border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]"
                }`}
              >
                <Flame className="h-3.5 w-3.5" />
                Encerram em breve
              </button>
              <button
                type="button"
                onClick={() => setFeedFilter("dismissed")}
                className={`rounded border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  feedFilter === "dismissed"
                    ? "border-[#525961] bg-[#525961] text-white"
                    : "border-[#E2E0D8] bg-[#FAFAF7] text-[#7A828A]"
                }`}
              >
                Descartados
              </button>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#7A828A]" />
              <input
                type="text"
                value={feedSearch}
                onChange={(e) => setFeedSearch(e.target.value)}
                placeholder="Filtrar órgão, cidade ou objeto..."
                className="w-full rounded-md border border-[#D8D5CB] bg-[#FAFAF7] py-2 pl-9 pr-3 text-xs text-[#111315] focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {crmNotice && (
            <div className="rounded border border-[#FDE68A] bg-[#FFFBEB] px-4 py-2.5 text-xs text-[#92400E]">
              {crmNotice}
            </div>
          )}

          {filteredDeliveries.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#D8D5CB] bg-white p-10 text-center text-sm text-[#525961]">
              Nenhum edital encontrado neste filtro.
            </div>
          ) : (
            <div className="overflow-hidden rounded-lg border border-[#D8D5CB] bg-white divide-y divide-[#ECEAE2]">
              {filteredDeliveries.map((item) => {
                const edital = item.editais;
                if (!edital) return null;
                const status = item.status ?? "new";
                const isSaved = status === "saved";
                const isDismissed = status === "dismissed";

                return (
                  <article
                    key={item.id}
                    className={`p-5 transition-colors hover:bg-[#FAFAF7] ${
                      isSaved ? "bg-[#FFFDF7]" : ""
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-semibold uppercase tracking-wide text-[#0B3B2E]">
                          {edital.modalidade_nome}
                        </span>
                        <DeadlineBadge isoDate={edital.data_encerramento_proposta} />
                      </div>
                      <span className="font-mono text-[#7A828A]">
                        {edital.municipio ? `${edital.municipio}/${edital.uf}` : edital.uf} •{" "}
                        {formatDateBR(edital.data_publicacao)}
                      </span>
                    </div>

                    <h4 className="mt-2 text-base font-semibold text-[#111315]">
                      {edital.orgao_nome}
                    </h4>
                    <p className="mt-1 text-sm leading-relaxed text-[#525961]">
                      {edital.objeto_compra}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0EFE9] pt-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-semibold text-[#111315] tabular-nums">
                          {formatCurrencyBRL(edital.valor_estimado)}
                        </span>
                        {item.matched_keywords.map((kw) => (
                          <span
                            key={kw}
                            className="rounded border border-[#E2E0D8] bg-[#FAFAF7] px-2 py-0.5 font-mono text-[11px] text-[#525961]"
                          >
                            #{kw}
                          </span>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setRaioxEdital(edital)}
                          className="inline-flex items-center gap-1 rounded border border-[#0B3B2E] bg-[#EFF7F3] px-2.5 py-1.5 text-xs font-semibold text-[#0B3B2E] transition-colors hover:bg-[#0B3B2E] hover:text-[#FAFAF7]"
                        >
                          <ScanSearch className="h-3.5 w-3.5" />
                          Raio-X
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateDeliveryStatus(item.id, isSaved ? "new" : "saved")
                          }
                          className={`inline-flex items-center gap-1 rounded border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                            isSaved
                              ? "border-[#F59E0B] bg-[#FFFBEB] text-[#92400E]"
                              : "border-[#D8D5CB] bg-white text-[#525961] hover:border-[#111315] hover:text-[#111315]"
                          }`}
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${isSaved ? "fill-[#D97706] text-[#D97706]" : ""}`}
                          />
                          {isSaved ? "Salvo" : "Salvar"}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateDeliveryStatus(item.id, isDismissed ? "new" : "dismissed")
                          }
                          className="inline-flex items-center gap-1 rounded border border-[#D8D5CB] bg-white px-2.5 py-1.5 text-xs font-medium text-[#525961] transition-colors hover:border-[#111315] hover:text-[#111315]"
                        >
                          {isDismissed ? (
                            <>
                              <RotateCcw className="h-3.5 w-3.5" />
                              Restaurar
                            </>
                          ) : (
                            <>
                              <X className="h-3.5 w-3.5" />
                              Descartar
                            </>
                          )}
                        </button>

                        <a
                          href={buildWhatsappShareUrl(edital)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded border border-[#D8D5CB] bg-white px-2.5 py-1.5 text-xs font-medium text-[#525961] transition-colors hover:border-[#0B3B2E] hover:text-[#0B3B2E]"
                        >
                          <Share2 className="h-3.5 w-3.5" />
                          WhatsApp
                        </a>

                        <a
                          href={edital.link_pncp}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded border border-[#111315] bg-[#111315] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0B3B2E] hover:border-[#0B3B2E]"
                        >
                          Abrir Edital
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* CONTEÚDO: BUSCA AO VIVO */}
      {tab === "search" && (
        <div className="mt-6">
          <LiveSearchPreview autoLoad={false} />
        </div>
      )}

      {/* GAVETA DE RAIO-X DO EDITAL */}
      <EditalRaioXModal edital={raioxEdital} onClose={() => setRaioxEdital(null)} />
    </div>
  );
}
