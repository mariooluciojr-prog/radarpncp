"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  CheckCircle2,
  Crown,
  ExternalLink,
  Loader2,
  LogOut,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import { CheckoutButton } from "@/components/CheckoutButton";
import { LiveSearchPreview } from "@/components/LiveSearchPreview";
import {
  BRAZILIAN_UFS,
  PLAN_LIMITS,
  PNCP_MODALIDADES,
  formatCurrencyBRL,
  formatDateBR,
} from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import type { AlertDeliveryWithEdital, AlertRule, UserProfile } from "@/lib/types";

interface DashboardClientProps {
  profile: UserProfile;
  isPro: boolean;
  initialRules: AlertRule[];
  deliveries: AlertDeliveryWithEdital[];
}

export function DashboardClient({
  profile,
  isPro,
  initialRules,
  deliveries,
}: DashboardClientProps) {
  const router = useRouter();
  const limits = PLAN_LIMITS[isPro ? "pro" : "free"];

  const [rules, setRules] = useState<AlertRule[]>(initialRules);
  const [tab, setTab] = useState<"alerts" | "feed" | "search">("alerts");

  // Formulário de nova regra
  const [name, setName] = useState("");
  const [keywordsText, setKeywordsText] = useState("");
  const [negativeText, setNegativeText] = useState("");
  const [selectedUfs, setSelectedUfs] = useState<string[]>(["SP"]);
  const [selectedModalidades, setSelectedModalidades] = useState<number[]>([6, 8]);
  const [minValue, setMinValue] = useState("");
  const [maxValue, setMaxValue] = useState("");
  const [savingRule, setSavingRule] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Vínculo com Telegram
  const [telegramLink, setTelegramLink] = useState<string | null>(null);
  const [loadingTelegram, setLoadingTelegram] = useState(false);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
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

  async function handleCreateRule(e: React.FormEvent) {
    e.preventDefault();
    setSavingRule(true);
    setFormError(null);

    const keywords = keywordsText
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);

    const negative_keywords = negativeText
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);

    try {
      const res = await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          keywords,
          negative_keywords,
          ufs: selectedUfs,
          modalidades: selectedModalidades.length > 0 ? selectedModalidades : [6, 8],
          min_value: minValue ? Number(minValue) : null,
          max_value: maxValue ? Number(maxValue) : null,
        }),
      });

      const data = (await res.json()) as { rule?: AlertRule; error?: string };
      if (!res.ok || !data.rule) {
        throw new Error(data.error ?? "Erro ao salvar alerta.");
      }

      setRules((prev) => [data.rule!, ...prev]);
      setName("");
      setKeywordsText("");
      setNegativeText("");
      setMinValue("");
      setMaxValue("");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Erro ao criar alerta.");
    } finally {
      setSavingRule(false);
    }
  }

  async function handleDeleteRule(id: string) {
    const res = await fetch(`/api/alerts/${id}`, { method: "DELETE" });
    if (res.ok) {
      setRules((prev) => prev.filter((r) => r.id !== id));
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

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* HEADER DO PAINEL */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-slate-900">
              Olá, {profile.full_name || profile.email}
            </h1>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-bold uppercase ${
                isPro
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-slate-200 text-slate-700"
              }`}
            >
              {isPro && <Crown className="h-3.5 w-3.5" />}
              {isPro ? "Plano Pro" : "Plano Grátis"}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {isPro && profile.plan_expires_at
              ? `Assinatura Pro ativa até ${formatDateBR(profile.plan_expires_at)}`
              : `Limite atual: ${rules.length}/${limits.maxRules} alerta • até ${limits.maxKeywordsPerRule} palavras-chave • ${limits.maxUfsPerRule} UF`}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
        >
          <LogOut className="h-4 w-4" />
          Sair
        </button>
      </div>

      {/* CARTÃO DE TELEGRAM + UPGRADE */}
      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* TELEGRAM */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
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
          className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-slate-900 to-slate-800 p-5 text-white shadow-sm"
        >
          <div className="flex items-center gap-2 text-emerald-400">
            <Crown className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">
              {isPro ? "Renovar ou Estender Plano Pro" : "Desbloqueie o Plano Pro via Pix"}
            </span>
          </div>
          <p className="mt-2 text-sm text-slate-300">
            Alertas instantâneos no Telegram, até 10 regras, 15 palavras-chave por regra, todos os
            27 estados e filtro por valor estimado.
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
      <div className="mt-8 flex gap-2 border-b border-slate-200">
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
          Editais Capturados ({deliveries.length})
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
            onSubmit={handleCreateRule}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5"
          >
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Plus className="h-4 w-4 text-emerald-600" />
              Novo Alerta de Licitações
            </h3>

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
                placeholder="Ex: locação, manutenção"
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

            <button
              type="submit"
              disabled={savingRule}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {savingRule ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bell className="h-4 w-4" />}
              Salvar Regra de Alerta
            </button>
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
                  Use o formulário ao lado para cadastrar suas palavras-chave e começar a monitorar
                  o PNCP automaticamente.
                </p>
              </div>
            ) : (
              rules.map((rule) => (
                <div
                  key={rule.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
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
                        {rule.ufs.map((uf) => (
                          <span
                            key={uf}
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700"
                          >
                            {uf}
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

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleRule(rule)}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        {rule.is_active ? "Pausar" : "Ativar"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteRule(rule.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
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

      {/* CONTEÚDO: FEED DE EDITAIS CAPTURADOS */}
      {tab === "feed" && (
        <div className="mt-6 space-y-3">
          {deliveries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              Nenhum edital capturado ainda. Assim que o robô rodar (a cada 4h), todos os editais
              compatíveis com seus alertas aparecerão aqui.
            </div>
          ) : (
            deliveries.map((item) => {
              const edital = item.editais;
              if (!edital) return null;
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="rounded-md bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800">
                      {edital.modalidade_nome}
                    </span>
                    <span className="text-slate-500">
                      {edital.municipio ? `${edital.municipio}/${edital.uf}` : edital.uf} •
                      Publicado em {formatDateBR(edital.data_publicacao)}
                    </span>
                  </div>
                  <h4 className="mt-2 text-base font-bold text-slate-900">{edital.orgao_nome}</h4>
                  <p className="mt-1 text-sm text-slate-600">{edital.objeto_compra}</p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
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
                    <a
                      href={edital.link_pncp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      Abrir Edital no PNCP
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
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
          <LiveSearchPreview />
        </div>
      )}
    </div>
  );
}
