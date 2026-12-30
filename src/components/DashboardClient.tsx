"use client";

import { useMemo, useState } from "react";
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
  Search,
  Send,
  Share2,
  Star,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react";
import { CheckoutButton } from "@/components/CheckoutButton";
import { DeadlineBadge } from "@/components/DeadlineBadge";
import { LiveSearchPreview } from "@/components/LiveSearchPreview";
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
    setFormError(null);
    setTestResult(null);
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
      `📡 *Licitação encontrada no RadarPNCP*`,
      `🏛 *Órgão:* ${edital.orgao_nome} (${local})`,
      `💰 *Valor estimado:* ${formatCurrencyBRL(edital.valor_estimado)}`,
      `📅 *Encerramento:* ${formatDateBR(edital.data_encerramento_proposta)}`,
      `📝 *Objeto:* ${edital.objeto_compra.slice(0, 240)}`,
      `🔗 *Edital:* ${edital.link_pncp}`,
    ].join("\n");
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }

  return (
    <div>
      {/* CABEÇALHO ESCURO EXECUTIVO + KPIS EM GLASSMORPHISM */}
      <section className="relative overflow-hidden bg-[#070B14] pb-20 pt-8 text-white">
        <div aria-hidden="true" className="bg-grid-dark pointer-events-none absolute inset-0" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-80 w-[820px] -translate-x-1/2 rounded-full bg-gradient-to-b from-emerald-500/20 via-teal-500/10 to-transparent blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  Olá, {profile.full_name || profile.email}
                </h1>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 font-mono text-[11px] font-bold uppercase ${
                    isPro
                      ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30"
                      : "bg-white/10 text-slate-300 ring-1 ring-white/15"
                  }`}
                >
                  {isPro && <Crown className="h-3.5 w-3.5" />}
                  {isPro ? "Plano Pro" : "Plano Grátis"}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-400">
                {isPro && profile.plan_expires_at
                  ? `Assinatura Pro ativa até ${formatDateBR(profile.plan_expires_at)}`
                  : `Limite atual: ${rules.length}/${limits.maxRules} alerta • até ${limits.maxKeywordsPerRule} palavras-chave • ${limits.maxUfsPerRule} UF`}
              </p>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 backdrop-blur-sm transition hover:bg-white/10 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              Sair
            </button>
          </div>

          {/* 4 CARDS DE KPI EM GLASSMORPHISM */}
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
              <div className="flex items-center justify-between text-xs font-medium text-slate-400">
                <span>Volume Capturado</span>
                <TrendingUp className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="mt-2 font-mono text-xl font-extrabold text-emerald-400 tabular-nums">
                {kpis.totalOpportunityValue > 0
                  ? formatCompactBRL(kpis.totalOpportunityValue)
                  : "R$ 0"}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">em oportunidades ativas</div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
              <div className="flex items-center justify-between text-xs font-medium text-slate-400">
                <span>Editais Capturados</span>
                <Bell className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="mt-2 font-mono text-xl font-extrabold text-white tabular-nums">
                {kpis.totalCaptured}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                {kpis.savedCount} marcado(s) como favorito ⭐
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
              <div className="flex items-center justify-between text-xs font-medium text-slate-400">
                <span>Alertas Ativos</span>
                <Flame className="h-4 w-4 text-amber-400" />
              </div>
              <div className="mt-2 font-mono text-xl font-extrabold text-white tabular-nums">
                {kpis.activeRulesCount}
                <span className="text-sm font-medium text-slate-500">/{limits.maxRules}</span>
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">monitorando PNCP a cada 4h</div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
              <div className="flex items-center justify-between text-xs font-medium text-slate-400">
                <span>Canal Telegram</span>
                <Send className="h-4 w-4 text-sky-400" />
              </div>
              <div className="mt-2 text-xl font-extrabold text-white">
                {profile.telegram_chat_id ? "Conectado" : "Pendente"}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                {profile.telegram_username ? `@${profile.telegram_username}` : "Vincule abaixo"}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTEÚDO PRINCIPAL SOBREPONDO SUAVEMENTE O CABEÇALHO */}
      <div className="relative z-10 mx-auto -mt-10 max-w-6xl px-4 pb-16 sm:px-6">
        {/* CHECKLIST DE ONBOARDING (SÓ APARECE ATÉ CONCLUIR) */}
        {showOnboarding && (
          <div className="mb-5 rounded-3xl border border-emerald-200 bg-white p-5 shadow-md shadow-slate-200/60">
            <div className="text-xs font-bold uppercase tracking-wide text-emerald-800">
              Configure seu Radar em 3 passos rápidos
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-700">
                {rules.length > 0 ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-slate-300" />
                )}
                <span>1. Criar sua primeira regra de alerta</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-700">
                {profile.telegram_chat_id ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-slate-300" />
                )}
                <span>2. Conectar seu Telegram em 1 clique</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-700">
                {deliveries.length > 0 ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-slate-300" />
                )}
                <span>3. Receber e favoritar editais</span>
              </div>
            </div>
          </div>
        )}

        {/* CARTÃO DE TELEGRAM + UPGRADE */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* TELEGRAM */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-md shadow-slate-200/50">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-600">
                <Send className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Alertas no Telegram</h2>
                <p className="text-xs text-slate-500">
                  {profile.telegram_chat_id
                    ? `Conectado (${profile.telegram_username ? `@${profile.telegram_username}` : "Chat vinculado"})`
                    : "Conecte seu Telegram para receber editais no celular."}
                </p>
              </div>
            </div>
            {profile.telegram_chat_id && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Ativo
              </span>
            )}
          </div>

          <div className="mt-4">
            {telegramLink ? (
              <div className="rounded-xl border border-sky-200 bg-sky-50 p-3 text-xs text-sky-900">
                Clique abaixo para abrir o bot no Telegram e aperte <strong>Iniciar (Start)</strong>:
                <a
                  href={telegramLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700"
                >
                  Abrir Bot no Telegram
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleGenerateTelegramLink}
                disabled={loadingTelegram}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
              >
                {loadingTelegram ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                {profile.telegram_chat_id ? "Reconectar Telegram" : "Conectar Telegram Agora"}
              </button>
            )}
            {!isPro && (
              <p className="mt-2 text-xs text-amber-700">
                Obs.: Você já pode conectar agora; o disparo automático no Telegram é exclusivo do
                Plano Pro.
              </p>
            )}
          </div>
        </div>

        {/* UPGRADE PIX */}
        <div
          id="upgrade"
          className="relative overflow-hidden rounded-3xl border border-emerald-500/40 bg-[#0B1120] p-6 text-white shadow-xl"
        >
          <div className="flex items-center gap-2 text-emerald-400">
            <Crown className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">
              {isPro ? "Renovar ou Estender Plano Pro" : "Desbloqueie o Plano Pro via Pix"}
            </span>
          </div>
          <p className="mt-2 text-sm text-slate-300">
            Alertas instantâneos no Telegram, até 10 regras, 15 palavras-chave por regra, todos os
            27 estados + filtro por valor estimado.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <CheckoutButton
              cycle="monthly"
              label="Pro Mensal — R$ 39,90 (Pix)"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
            />
            <CheckoutButton
              cycle="yearly"
              label="Pro Anual — R$ 349 (27% OFF)"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-transparent px-4 py-2.5 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/10"
            />
          </div>
        </div>
      </div>

      {/* ABAS */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setTab("alerts")}
          className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
            tab === "alerts"
              ? "border-emerald-600 text-emerald-700"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          Meus Alertas ({rules.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("feed")}
          className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
            tab === "feed"
              ? "border-emerald-600 text-emerald-700"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          Editais Capturados ({kpis.totalCaptured})
        </button>
        <button
          type="button"
          onClick={() => setTab("search")}
          className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
            tab === "search"
              ? "border-emerald-600 text-emerald-700"
              : "border-transparent text-slate-500 hover:text-slate-900"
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
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                {editingRuleId ? (
                  <>
                    <Pencil className="h-4 w-4 text-emerald-600" />
                    Editar Alerta
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 text-emerald-600" />
                    Novo Alerta de Licitações
                  </>
                )}
              </h3>
              {editingRuleId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  Cancelar edição
                </button>
              )}
            </div>

            {/* MODELOS PRONTOS EM 1 CLIQUE */}
            {!editingRuleId && (
              <div>
                <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Modelos prontos (preenche em 1 clique):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ALERT_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800"
                    >
                      <span>{preset.icon}</span>
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Nome do alerta
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Notebooks e Servidores SP"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Palavras-chave (separadas por vírgula — máx. {limits.maxKeywordsPerRule})
              </label>
              <input
                type="text"
                required
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                placeholder="Ex: notebook, computador, monitor"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Palavras negativas (opcional — exclui editais com esses termos)
              </label>
              <input
                type="text"
                value={negativeText}
                onChange={(e) => setNegativeText(e.target.value)}
                placeholder="Ex: locação, veicular"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Estados (UF) — máx. {limits.maxUfsPerRule} no seu plano
              </label>
              <div className="flex flex-wrap gap-1.5">
                {BRAZILIAN_UFS.map((uf) => {
                  const active = selectedUfs.includes(uf.sigla);
                  return (
                    <button
                      key={uf.sigla}
                      type="button"
                      onClick={() => toggleUf(uf.sigla)}
                      className={`rounded-lg px-2 py-1 text-xs font-semibold transition ${
                        active
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {uf.sigla}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Municípios específicos (opcional — vazio = todo o estado)
              </label>
              <input
                type="text"
                value={municipiosText}
                onChange={(e) => setMunicipiosText(e.target.value)}
                placeholder="Ex: São Paulo, Campinas, Santo André"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Modalidades
              </label>
              <div className="flex flex-wrap gap-2">
                {PNCP_MODALIDADES.map((mod) => {
                  const active = selectedModalidades.includes(mod.id);
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => toggleModalidade(mod.id)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                        active
                          ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                          : "border-slate-200 bg-white text-slate-600"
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
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Valor mín. (R$)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={minValue}
                    onChange={(e) => setMinValue(e.target.value)}
                    placeholder="Ex: 10000"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Valor máx. (R$)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={maxValue}
                    onChange={(e) => setMaxValue(e.target.value)}
                    placeholder="Ex: 500000"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}

            {formError && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {formError}
              </div>
            )}

            {/* RESULTADO DO TESTE INSTANTÂNEO */}
            {testResult && (
              <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 text-xs">
                <div className="flex items-center justify-between font-bold text-sky-900">
                  <span>
                    🧪 {testResult.totalCompativel} edital(is) compatível(is) nos últimos 5 dias
                  </span>
                  <button
                    type="button"
                    onClick={() => setTestResult(null)}
                    className="text-sky-600 hover:text-sky-900"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-0.5 text-[11px] text-sky-700">
                  Analisados {testResult.totalAnalisado} editais recentes do PNCP.
                </p>
                {testResult.sample.length > 0 && (
                  <ul className="mt-2 space-y-1.5">
                    {testResult.sample.slice(0, 3).map((e) => (
                      <li
                        key={e.numero_controle_pncp}
                        className="rounded-lg bg-white p-2 text-[11px] text-slate-700 shadow-2xs"
                      >
                        <div className="font-bold text-slate-900">
                          {e.orgao_nome} ({e.municipio ? `${e.municipio}/${e.uf}` : e.uf})
                        </div>
                        <div className="line-clamp-1 text-slate-600">{e.objeto_compra}</div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleTestRule}
                disabled={testingRule}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
              >
                {testingRule ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FlaskConical className="h-4 w-4 text-sky-600" />
                )}
                Testar Regra Agora
              </button>

              <button
                type="submit"
                disabled={savingRule}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
              >
                {savingRule ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Bell className="h-4 w-4" />
                )}
                {editingRuleId ? "Atualizar Alerta" : "Salvar Regra"}
              </button>
            </div>
          </form>

          {/* LISTA DE REGRAS */}
          <div className="space-y-3 lg:col-span-7">
            {rules.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <Bell className="mx-auto h-8 w-8 text-slate-400" />
                <h3 className="mt-3 text-sm font-bold text-slate-900">
                  Você ainda não criou nenhum alerta
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Clique em um dos modelos prontos ao lado para preencher automaticamente ou digite
                  suas palavras-chave.
                </p>
              </div>
            ) : (
              rules.map((rule) => (
                <div
                  key={rule.id}
                  className={`rounded-2xl border bg-white p-5 shadow-xs transition ${
                    editingRuleId === rule.id
                      ? "border-emerald-500 ring-2 ring-emerald-500/20"
                      : "border-slate-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-base font-bold text-slate-900">{rule.name}</h4>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            rule.is_active
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {rule.is_active ? "Ativo" : "Pausado"}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {rule.keywords.map((kw) => (
                          <span
                            key={kw}
                            className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800"
                          >
                            {kw}
                          </span>
                        ))}
                        {rule.negative_keywords.map((neg) => (
                          <span
                            key={neg}
                            className="rounded-md bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700"
                          >
                            -{neg}
                          </span>
                        ))}
                        {rule.ufs.map((uf) => (
                          <span
                            key={uf}
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700"
                          >
                            {uf}
                          </span>
                        ))}
                        {(rule.municipios ?? []).map((city) => (
                          <span
                            key={city}
                            className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-2 py-0.5 text-xs font-medium text-sky-800"
                          >
                            <MapPin className="h-3 w-3" />
                            {city}
                          </span>
                        ))}
                      </div>

                      {(rule.min_value !== null || rule.max_value !== null) && (
                        <p className="mt-2 text-xs text-slate-500">
                          Faixa de valor: {formatCurrencyBRL(rule.min_value)} até{" "}
                          {formatCurrencyBRL(rule.max_value)}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEditRule(rule)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        title="Editar regra"
                        aria-label="Editar regra"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleRule(rule)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        {rule.is_active ? "Pausar" : "Ativar"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteRule(rule.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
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
          {/* BARRA DE FILTROS DO MINI-CRM */}
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setFeedFilter("active")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  feedFilter === "active"
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                Todos ({kpis.totalCaptured})
              </button>
              <button
                type="button"
                onClick={() => setFeedFilter("saved")}
                className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  feedFilter === "saved"
                    ? "bg-amber-500 text-slate-950"
                    : "bg-amber-50 text-amber-800 hover:bg-amber-100"
                }`}
              >
                <Star className="h-3.5 w-3.5" />
                Salvos ({kpis.savedCount})
              </button>
              <button
                type="button"
                onClick={() => setFeedFilter("urgent")}
                className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  feedFilter === "urgent"
                    ? "bg-red-600 text-white"
                    : "bg-red-50 text-red-700 hover:bg-red-100"
                }`}
              >
                <Flame className="h-3.5 w-3.5" />
                Encerram em breve
              </button>
              <button
                type="button"
                onClick={() => setFeedFilter("dismissed")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  feedFilter === "dismissed"
                    ? "bg-slate-700 text-white"
                    : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                }`}
              >
                Descartados
              </button>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={feedSearch}
                onChange={(e) => setFeedSearch(e.target.value)}
                placeholder="Filtrar órgão, cidade ou objeto..."
                className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {crmNotice && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
              {crmNotice}
            </div>
          )}

          {filteredDeliveries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              Nenhum edital encontrado neste filtro.
            </div>
          ) : (
            filteredDeliveries.map((item) => {
              const edital = item.editais;
              if (!edital) return null;
              const status = item.status ?? "new";
              const isSaved = status === "saved";
              const isDismissed = status === "dismissed";

              return (
                <div
                  key={item.id}
                  className={`group relative rounded-2xl border bg-white p-5 pl-6 shadow-xs transition hover:shadow-md hover:shadow-slate-200/50 ${
                    isSaved
                      ? "border-amber-300 ring-1 ring-amber-200"
                      : "border-slate-200/90 hover:border-emerald-300"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-4 left-0 top-4 w-1 rounded-r-full ${
                      isSaved ? "bg-amber-400" : "bg-emerald-500/80 group-hover:bg-emerald-600"
                    }`}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                        {edital.modalidade_nome}
                      </span>
                      <DeadlineBadge isoDate={edital.data_encerramento_proposta} />
                    </div>
                    <span className="text-slate-500">
                      {edital.municipio ? `${edital.municipio}/${edital.uf}` : edital.uf} •
                      Publicado em {formatDateBR(edital.data_publicacao)}
                    </span>
                  </div>

                  <h4 className="mt-2.5 flex items-center gap-1.5 text-base font-bold text-slate-900">
                    <Building2 className="h-4 w-4 shrink-0 text-slate-400" />
                    <span>{edital.orgao_nome}</span>
                  </h4>
                  <p className="mt-1 text-sm text-slate-600">{edital.objeto_compra}</p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-extrabold text-slate-900 tabular-nums">
                        {formatCurrencyBRL(edital.valor_estimado)}
                      </span>
                      {item.matched_keywords.map((kw) => (
                        <span
                          key={kw}
                          className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
                        >
                          #{kw}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateDeliveryStatus(item.id, isSaved ? "new" : "saved")
                        }
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                          isSaved
                            ? "border-amber-300 bg-amber-50 text-amber-800"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <Star className={`h-3.5 w-3.5 ${isSaved ? "fill-amber-400 text-amber-500" : ""}`} />
                        {isSaved ? "Salvo" : "Salvar"}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateDeliveryStatus(item.id, isDismissed ? "new" : "dismissed")
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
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
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-emerald-300 hover:text-emerald-700"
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
                        Abrir Edital
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* CONTEÚDO: BUSCA AO VIVO */}
      {tab === "search" && (
        <div className="mt-6">
          <LiveSearchPreview autoLoad={false} />
        </div>
      )}
      </div>
    </div>
  );
}
