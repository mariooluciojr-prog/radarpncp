"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BellRing, Check, QrCode, ShieldCheck } from "lucide-react";

interface PricingSectionProps {
  isAuthenticated: boolean;
}

export function PricingSection({ isAuthenticated }: PricingSectionProps) {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const isYearly = billing === "yearly";

  return (
    <section id="precos" className="relative border-y border-slate-200 bg-slate-50 py-20 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <QrCode className="h-3.5 w-3.5" />
            Pagamento via Pix • Sem cartão e sem fidelidade
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Planos claros para quem quer resultado
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Comece gratuitamente sem prazo de expiração. Faça upgrade na hora quando quiser alertas
            em tempo real no Telegram.
          </p>

          {/* Toggle Mensal / Anual */}
          <div className="mt-7 inline-flex items-center rounded-2xl border border-slate-200 bg-white p-1 shadow-xs">
            <button
              type="button"
              onClick={() => setBilling("monthly")}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                !isYearly ? "bg-slate-900 text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Mensal
            </button>
            <button
              type="button"
              onClick={() => setBilling("yearly")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                isYearly ? "bg-slate-900 text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Anual
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-700">
                -27%
              </span>
            </button>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* PLANO GRÁTIS */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900">Starter Grátis</h3>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  Para começar
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-600">
                Ideal para validar o mercado público e monitorar seu segmento em 1 estado.
              </p>

              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="font-mono text-4xl font-extrabold text-slate-900 tabular-nums">
                  R$ 0
                </span>
                <span className="text-sm text-slate-500">/ para sempre</span>
              </div>

              <div className="my-6 h-px bg-slate-100" />

              <ul className="space-y-3.5 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    <strong>1 regra</strong> de monitoramento ativa no PNCP
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Até 2 palavras-chave + palavras negativas + filtro por município</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Cobertura em 1 estado (UF)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Painel com Mini-CRM (Salvar/Descartar) e resumo por e-mail</span>
                </li>
              </ul>
            </div>

            <Link
              href={isAuthenticated ? "/dashboard" : "/login?mode=signup"}
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 py-3.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              {isAuthenticated ? "Acessar Meu Painel" : "Criar Conta Grátis"}
            </Link>
          </div>

          {/* PLANO PRO */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-emerald-500/50 bg-[#0B1120] p-8 text-white shadow-2xl shadow-emerald-950/20">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-emerald-500/15 blur-3xl"
            />

            <div className="relative">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xl font-bold text-white">Plano Pro</h3>
                <span className="rounded-full bg-emerald-500 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-slate-950">
                  Recomendado
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-300">
                Para empresas, MEIs e consultores que disputam editais toda semana.
              </p>

              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="font-mono text-4xl font-extrabold text-white tabular-nums">
                  {isYearly ? "R$ 29,08" : "R$ 39,90"}
                </span>
                <span className="text-sm text-slate-400">/ mês</span>
              </div>
              <p className="mt-1 font-mono text-xs text-emerald-400">
                {isYearly
                  ? "Cobrado R$ 349,00 por 12 meses via Pix (economia de R$ 129,80)"
                  : "Ou R$ 349,00 no plano anual (economize 27%)"}
              </p>

              <div className="my-6 h-px bg-white/10" />

              <ul className="space-y-3.5 text-sm text-slate-200">
                <li className="flex items-start gap-2.5">
                  <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>
                    <strong className="text-white">Alertas em tempo real no Telegram</strong> direto
                    no seu celular
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>Até 10 regras simultâneas (separe por linha de produto ou região)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>Até 15 palavras-chave por regra + palavras negativas ilimitadas</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>Cobertura nacional (todos os 27 estados + filtro por municípios)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>Filtro por valor estimado mínimo e máximo</span>
                </li>
              </ul>
            </div>

            <div className="relative mt-8">
              <Link
                href={isAuthenticated ? "/dashboard#upgrade" : "/login?mode=signup"}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
              >
                Ativar Plano Pro via Pix
                <ArrowRight className="h-4 w-4" />
              </Link>
              <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                Processado com segurança pelo Mercado Pago • Liberação automática
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
