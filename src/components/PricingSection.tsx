"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";

interface PricingSectionProps {
  isAuthenticated: boolean;
}

export function PricingSection({ isAuthenticated }: PricingSectionProps) {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const isYearly = billing === "yearly";

  return (
    <section id="precos" className="border-b border-[#E2E0D8] bg-[#F6F5F0] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 border-b border-[#E2E0D8] pb-8 md:flex-row md:items-end">
          <div className="max-w-xl">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B3B2E]">
              Planos &amp; Assinatura
            </span>
            <h2 className="font-editorial mt-2 text-3xl font-medium tracking-tight text-[#111315] sm:text-4xl">
              Estrutura transparente, sem fidelidade nem cartão obrigatório.
            </h2>
          </div>

          {/* Seletor Mensal / Anual */}
          <div className="inline-flex w-fit items-center rounded-md border border-[#D8D5CB] bg-white p-1">
            <button
              type="button"
              onClick={() => setBilling("monthly")}
              className={`rounded px-4 py-2 text-xs font-semibold transition-colors ${
                !isYearly
                  ? "bg-[#111315] text-white"
                  : "text-[#525961] hover:text-[#111315]"
              }`}
            >
              Mensal
            </button>
            <button
              type="button"
              onClick={() => setBilling("yearly")}
              className={`inline-flex items-center gap-2 rounded px-4 py-2 text-xs font-semibold transition-colors ${
                isYearly
                  ? "bg-[#111315] text-white"
                  : "text-[#525961] hover:text-[#111315]"
              }`}
            >
              Anual
              <span
                className={`font-mono text-[10px] ${
                  isYearly ? "text-[#8CE0BF]" : "text-[#0B3B2E]"
                }`}
              >
                -27%
              </span>
            </button>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* STARTER GRÁTIS */}
          <div className="flex flex-col justify-between rounded-lg border border-[#D8D5CB] bg-white p-8 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between border-b border-[#ECEAE2] pb-4">
                <h3 className="font-editorial text-2xl font-medium text-[#111315]">Starter</h3>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#7A828A]">
                  Entrada
                </span>
              </div>

              <div className="mt-6 flex items-baseline gap-2">
                <span className="font-mono text-4xl font-semibold text-[#111315] tabular-nums">
                  R$ 0
                </span>
                <span className="text-xs text-[#7A828A]">/ sem prazo de expiração</span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#525961]">
                Para validar seu segmento nas compras públicas e acompanhar 1 estado no painel.
              </p>

              <ul className="mt-7 space-y-3 border-t border-[#ECEAE2] pt-6 text-sm text-[#374151]">
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0B3B2E]" />
                  <span>1 regra de monitoramento ativa no PNCP</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0B3B2E]" />
                  <span>Até 2 palavras-chave + palavras negativas + município</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0B3B2E]" />
                  <span>Cobertura em 1 estado (UF)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0B3B2E]" />
                  <span>Painel com Mini-CRM (Salvar/Descartar) e e-mail</span>
                </li>
              </ul>
            </div>

            <Link
              href={isAuthenticated ? "/dashboard" : "/login?mode=signup"}
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#111315] bg-white py-3 text-sm font-semibold text-[#111315] transition-colors hover:bg-[#111315] hover:text-white"
            >
              {isAuthenticated ? "Acessar painel" : "Começar gratuitamente"}
            </Link>
          </div>

          {/* PLANO PRO */}
          <div className="flex flex-col justify-between rounded-lg border border-[#0B3B2E] bg-[#0B3B2E] p-8 text-[#FAFAF7] lg:col-span-7">
            <div>
              <div className="flex items-center justify-between border-b border-white/15 pb-4">
                <h3 className="font-editorial text-2xl font-medium text-white">Plano Pro</h3>
                <span className="rounded border border-[#8CE0BF]/40 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#8CE0BF]">
                  Operação Completa
                </span>
              </div>

              <div className="mt-6 flex flex-wrap items-baseline justify-between gap-4">
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-4xl font-semibold text-white tabular-nums">
                    {isYearly ? "R$ 29,08" : "R$ 39,90"}
                  </span>
                  <span className="text-xs text-[#B7D5C8]">/ mês</span>
                </div>
                <span className="font-mono text-xs text-[#8CE0BF]">
                  {isYearly
                    ? "R$ 349,00 via Pix por 12 meses (economia de R$ 129,80)"
                    : "Ou R$ 349,00 no ciclo anual via Pix (-27%)"}
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#D3E5DD]">
                Para empresas, MEIs e consultores que precisam reagir rápido assim que o edital é
                publicado no PNCP.
              </p>

              <div className="mt-7 grid grid-cols-1 gap-3 border-t border-white/15 pt-6 text-sm text-[#EAF4EF] sm:grid-cols-2">
                <div className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8CE0BF]" />
                  <span>
                    <strong className="text-white">Alertas no Telegram</strong> em tempo real
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8CE0BF]" />
                  <span>Até 10 regras simultâneas por segmento</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8CE0BF]" />
                  <span>Até 15 palavras-chave por regra</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8CE0BF]" />
                  <span>Todos os 27 estados + municípios</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8CE0BF]" />
                  <span>Filtro por valor mínimo e máximo</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8CE0BF]" />
                  <span>Lembrete de renovação 3 dias antes</span>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-6 sm:flex-row sm:items-center">
              <div className="text-xs leading-relaxed text-[#B7D5C8]">
                Pagamento via <strong className="text-white">Pix (Mercado Pago)</strong>.<br />
                Liberação imediata • Garantia de 7 dias (CDC).
              </div>
              <Link
                href={isAuthenticated ? "/dashboard#upgrade" : "/login?mode=signup"}
                className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-md bg-[#F6F5F0] px-6 py-3 text-sm font-semibold text-[#0B3B2E] transition-colors hover:bg-white sm:w-auto"
              >
                Ativar Plano Pro
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
