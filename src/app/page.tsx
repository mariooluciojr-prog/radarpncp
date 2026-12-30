import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Minus, Plus, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { LiveSearchPreview } from "@/components/LiveSearchPreview";
import { Navbar } from "@/components/Navbar";
import { PricingSection } from "@/components/PricingSection";
import { TelegramMockup } from "@/components/TelegramMockup";
import { SEO_CATEGORIES } from "@/lib/constants";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const FAQ_ITEMS = [
  {
    q: "Serve para MEI e pequenas empresas que estão começando agora?",
    a: "Sim. O RadarPNCP foi desenhado justamente para MEIs, MEs e EPPs. Por padrão, monitoramos Pregão Eletrônico e Dispensa de Licitação — modalidade mais ágil e ideal para quem está dando os primeiros passos nas vendas públicas.",
  },
  {
    q: "De onde vêm os editais? Os dados são oficiais?",
    a: "Todos os editais são consultados diretamente na API pública oficial do PNCP (Portal Nacional de Contratações Públicas — gov.br, instituído pela Lei 14.133/2021). Cada alerta traz o link direto para o edital oficial no portal do governo.",
  },
  {
    q: "Preciso cadastrar cartão de crédito para usar ou assinar o Pro?",
    a: "Não. O Plano Grátis não exige nenhum dado financeiro. Quando decidir ativar o Plano Pro (R$ 39,90/mês ou R$ 349/ano), o pagamento é feito via Pix pelo Mercado Pago com liberação automática em segundos — sem cobranças automáticas surpresa.",
  },
  {
    q: "Como evito receber alertas de editais que não servem para minha empresa?",
    a: "Você combina palavras-chave específicas, palavras negativas (ex.: excluir 'locação' ou 'veicular'), filtro por estado e municípios exatos, faixa de valor estimado e ainda pode clicar em 'Testar Regra Agora' antes de salvar.",
  },
  {
    q: "Qual a diferença entre o Plano Grátis e o Plano Pro?",
    a: "No Grátis você monitora 1 regra (2 palavras-chave e 1 estado) com acesso completo ao painel, Mini-CRM e e-mail. No Pro você libera alertas em tempo real no Telegram, até 10 regras, 15 palavras-chave por regra, todos os 27 estados e filtro por valor.",
  },
];

export default async function HomePage() {
  const supabase = await createServerSupabaseClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  const isAuthenticated = Boolean(user);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <div className="min-h-screen bg-[#F6F5F0] text-[#111315]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* FAIXA INSTITUCIONAL DISCRETA */}
      <div className="border-b border-[#07291F] bg-[#0B3B2E] px-4 py-2 text-[#D3E5DD]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
          <span>PNCP • LEI 14.133/2021 — MONITORAMENTO DE COMPRAS PÚBLICAS</span>
          <span className="hidden text-[#8CE0BF] sm:inline">
            27 UFs e 5.570 municípios • Fonte oficial gov.br
          </span>
        </div>
      </div>

      <Navbar isAuthenticated={isAuthenticated} variant="light" />

      {/* ================================================================
          1. HERO EDITORIAL ASSIMÉTRICO COM FOTOGRAFIA ARQUITETÔNICA REAL
      ================================================================ */}
      <section className="border-b border-[#E2E0D8] bg-[#F6F5F0]">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Coluna Editorial (7 cols) */}
            <div className="flex flex-col justify-between lg:col-span-7 lg:pt-4">
              <div>
                <div className="flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B3B2E]">
                  <span className="h-px w-8 bg-[#0B3B2E]" />
                  Inteligência em Licitações
                </div>

                <h1 className="font-editorial mt-5 text-[2.65rem] font-medium leading-[1.04] tracking-[-0.02em] text-[#111315] sm:text-[3.5rem] lg:text-[4rem]">
                  Encontre licitações certas{" "}
                  <em className="font-normal italic text-[#0B3B2E]">antes do mercado.</em>
                </h1>

                <p className="mt-6 max-w-xl text-base leading-relaxed text-[#525961] sm:text-[17px]">
                  Substitua horas de busca manual em portais públicos por um monitoramento contínuo
                  da API oficial do PNCP. Configure palavras-chave, cidade e valor — receba cada
                  oportunidade relevante direto no seu <strong className="text-[#111315]">Telegram</strong>.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href={isAuthenticated ? "/dashboard" : "/login?mode=signup"}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0B3B2E] px-6 py-3.5 text-sm font-semibold text-[#FAFAF7] transition-colors hover:bg-[#0E4F3D]"
                  >
                    {isAuthenticated ? "Abrir meu painel" : "Criar alerta gratuito"}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a
                    href="#busca-ao-vivo"
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-[#111315] bg-transparent px-6 py-3.5 text-sm font-semibold text-[#111315] transition-colors hover:bg-[#111315] hover:text-white"
                  >
                    Consultar editais agora
                  </a>
                </div>
              </div>

              {/* Índice técnico de credibilidade (100% factual) */}
              <div className="mt-12 grid grid-cols-3 gap-6 border-t border-[#D8D5CB] pt-7">
                <div>
                  <div className="font-mono text-2xl font-semibold text-[#111315] tabular-nums">
                    27 UFs
                  </div>
                  <div className="mt-1 text-xs text-[#525961]">5.570 municípios monitorados</div>
                </div>
                <div>
                  <div className="font-mono text-2xl font-semibold text-[#0B3B2E] tabular-nums">
                    R$ 39,90
                  </div>
                  <div className="mt-1 text-xs text-[#525961]">Plano Pro via Pix, sem cartão</div>
                </div>
                <div>
                  <div className="font-mono text-2xl font-semibold text-[#111315] tabular-nums">
                    gov.br
                  </div>
                  <div className="mt-1 text-xs text-[#525961]">API pública oficial do PNCP</div>
                </div>
              </div>
            </div>

            {/* Coluna Fotográfica + Cartão de Despacho Real (5 cols) */}
            <div className="lg:col-span-5">
              <figure className="overflow-hidden rounded-lg border border-[#D8D5CB] bg-white p-2 shadow-[0_2px_16px_rgba(17,19,21,0.05)]">
                <div className="relative aspect-[4/4.6] overflow-hidden rounded bg-[#E8E6DE]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/editorial-civic.jpg"
                    alt="Arquitetura cívica modernista brasileira em concreto travertino e vidro"
                    className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
                  />
                  {/* Despacho real ancorado na base da fotografia */}
                  <div className="absolute inset-x-3 bottom-3 rounded-md border border-[#111315]/10 bg-[#FAFAF7]/95 p-3.5 shadow-lg backdrop-blur-sm">
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0B3B2E]">
                      <span>Despacho PNCP • Telegram</span>
                      <span className="text-[#991B1B]">Encerra em 3d</span>
                    </div>
                    <div className="mt-1 text-xs font-semibold text-[#111315]">
                      Inst. de Previdência de Santo André (SP)
                    </div>
                    <div className="mt-1 flex items-center justify-between text-xs">
                      <span className="text-[#525961]">Pregão Eletrônico • Infraestrutura TI</span>
                      <span className="font-mono font-semibold text-[#0B3B2E] tabular-nums">
                        R$ 85.010,67
                      </span>
                    </div>
                  </div>
                </div>
                <figcaption className="flex items-center justify-between px-1.5 pt-2.5 font-mono text-[10px] uppercase tracking-wider text-[#7A828A]">
                  <span>Compras Públicas • Brasil</span>
                  <span>Pregão &amp; Dispensa</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          2. TERMINAL DE BUSCA AO VIVO (FAIXA BRANCA DE CONTRASTE)
      ================================================================ */}
      <section id="busca-ao-vivo" className="scroll-mt-20 border-b border-[#E2E0D8] bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-xl">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B3B2E]">
                Teste por CNPJ ou palavra-chave, sem cadastro
              </span>
              <h2 className="font-editorial mt-2 text-3xl font-medium tracking-tight text-[#111315] sm:text-4xl">
                Consulte editais publicados agora mesmo no PNCP.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#525961]">
              Digite seu CNPJ para buscar automaticamente pelos seus CNAEs, ou abra o{" "}
              <strong className="text-[#111315]">Raio-X</strong> para ver itens, PDFs e selo
              Exclusivo ME/EPP.
            </p>
          </div>

          <LiveSearchPreview initialKeyword="aquisição" initialUf="SP" autoLoad />
        </div>
      </section>

      {/* ================================================================
          3. METODOLOGIA — GRADE EDITORIAL ASSIMÉTRICA (01 A 04)
      ================================================================ */}
      <section id="recursos" className="border-b border-[#E2E0D8] bg-[#F6F5F0] py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Coluna Esquerda fixa com o exemplo real do Telegram */}
            <div className="space-y-6 lg:col-span-5">
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B3B2E]">
                  Metodologia de operação
                </span>
                <h2 className="font-editorial mt-2 text-3xl font-medium leading-[1.12] tracking-tight text-[#111315] sm:text-4xl">
                  Projetado para a rotina real de quem disputa editais toda semana.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#525961]">
                  Eliminamos telas burocráticas e entregamos exatamente o que decide uma boa
                  participação: filtro preciso, prazo visível e alerta rápido.
                </p>
              </div>

              <TelegramMockup />
            </div>

            {/* Coluna Direita — Linhas arquitetônicas numeradas */}
            <div className="divide-y divide-[#D8D5CB] border-y border-[#D8D5CB] lg:col-span-7">
              <div className="py-7 first:pt-0">
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-xs font-semibold text-[#0B3B2E]">01</span>
                  <div className="flex-1">
                    <h3 className="font-editorial text-2xl font-medium text-[#111315]">
                      Configuração em 10 segundos pelo CNPJ + filtros cirúrgicos
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#525961]">
                      Digite seu CNPJ para puxarmos automaticamente seus CNAEs e cidade/estado, ou
                      combine termos positivos, <strong>palavras negativas</strong>, modalidade e
                      valor mínimo/máximo.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2 font-mono text-[11px]">
                      <span className="rounded border border-[#C6DFD4] bg-[#EFF7F3] px-2 py-0.5 text-[#0B3B2E]">
                        +notebook
                      </span>
                      <span className="rounded border border-[#C6DFD4] bg-[#EFF7F3] px-2 py-0.5 text-[#0B3B2E]">
                        +servidor
                      </span>
                      <span className="rounded border border-[#FECACA] bg-[#FEF2F2] px-2 py-0.5 text-[#991B1B]">
                        -locação
                      </span>
                      <span className="rounded border border-[#D8D5CB] bg-white px-2 py-0.5 text-[#111315]">
                        São Paulo, Campinas
                      </span>
                      <span className="rounded border border-[#D8D5CB] bg-white px-2 py-0.5 text-[#111315]">
                        R$ 20k – R$ 500k
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="py-7">
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-xs font-semibold text-[#0B3B2E]">02</span>
                  <div className="flex-1">
                    <h3 className="font-editorial text-2xl font-medium text-[#111315]">
                      Teste sua regra antes de salvar
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#525961]">
                      Não precisa esperar horas para descobrir se uma palavra-chave ficou ampla ou
                      restrita demais. O botão <strong>Testar Regra Agora</strong> cruza seu filtro
                      com os editais dos últimos 5 dias no PNCP em segundos.
                    </p>
                  </div>
                </div>
              </div>

              <div className="py-7">
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-xs font-semibold text-[#0B3B2E]">03</span>
                  <div className="flex-1">
                    <h3 className="font-editorial text-2xl font-medium text-[#111315]">
                      Raio-X de Itens, Selo Exclusivo ME/EPP e Mini-CRM
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#525961]">
                      Sem sair do RadarPNCP, abra o <strong>Raio-X do Edital</strong> para ver todos
                      os itens, valores unitários, PDFs oficiais, selo de{" "}
                      <strong>Exclusividade ME/EPP (LC 123/2006)</strong> e checklist de certidões.
                    </p>
                  </div>
                </div>
              </div>

              <div className="py-7">
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-xs font-semibold text-[#0B3B2E]">04</span>
                  <div className="flex-1">
                    <h3 className="font-editorial text-2xl font-medium text-[#111315]">
                      Do MEI local à distribuidora nacional
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#525961]">
                      Acompanhe Dispensas de Licitação no seu município ou monitore Pregões
                      Eletrônicos e Concorrências nos 27 estados simultaneamente — com link oficial
                      direto para cada processo no gov.br.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          4. FAIXA DE CONTRASTE EM VERDE-FLORESTA — COMPARATIVO
      ================================================================ */}
      <section id="comparativo" className="border-b border-[#07291F] bg-[#0B3B2E] py-20 text-[#FAFAF7]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 border-b border-white/15 pb-8 md:flex-row md:items-end">
            <div className="max-w-xl">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8CE0BF]">
                Comparativo de mercado
              </span>
              <h2 className="font-editorial mt-2 text-3xl font-medium tracking-tight text-white sm:text-4xl">
                O mesmo resultado, sem pagar caro por isso.
              </h2>
            </div>
            <p className="max-w-sm text-sm text-[#D3E5DD]">
              Compare o RadarPNCP com a consulta manual no portal do governo e com suítes
              corporativas tradicionais.
            </p>
          </div>

          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/20 font-mono text-[11px] uppercase tracking-wider text-[#B7D5C8]">
                  <th className="py-4 pr-4 font-medium">Critério</th>
                  <th className="px-4 py-4 text-center font-medium">PNCP Manual</th>
                  <th className="px-4 py-4 text-center font-medium">Suítes Tradicionais</th>
                  <th className="bg-white/10 px-5 py-4 text-center font-semibold text-white">
                    RadarPNCP
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                <tr>
                  <td className="py-4 pr-4 font-medium text-white">Investimento mensal</td>
                  <td className="px-4 py-4 text-center text-[#B7D5C8]">Grátis (gasta horas/dia)</td>
                  <td className="px-4 py-4 text-center font-mono text-[#D3E5DD]">
                    R$ 250 – R$ 600
                  </td>
                  <td className="bg-white/10 px-5 py-4 text-center font-mono font-semibold text-[#8CE0BF]">
                    R$ 0 ou R$ 39,90
                  </td>
                </tr>
                <tr>
                  <td className="py-4 pr-4 font-medium text-white">
                    Alertas automáticos no Telegram
                  </td>
                  <td className="px-4 py-4 text-center">
                    <X className="mx-auto h-4 w-4 text-white/35" />
                  </td>
                  <td className="px-4 py-4 text-center">
                    <Minus className="mx-auto h-4 w-4 text-white/45" />
                  </td>
                  <td className="bg-white/10 px-5 py-4 text-center">
                    <Check className="mx-auto h-4 w-4 text-[#8CE0BF]" />
                  </td>
                </tr>
                <tr>
                  <td className="py-4 pr-4 font-medium text-white">
                    Autoatendimento sem vendedor nem reunião
                  </td>
                  <td className="px-4 py-4 text-center">
                    <Check className="mx-auto h-4 w-4 text-white/45" />
                  </td>
                  <td className="px-4 py-4 text-center">
                    <X className="mx-auto h-4 w-4 text-white/35" />
                  </td>
                  <td className="bg-white/10 px-5 py-4 text-center">
                    <Check className="mx-auto h-4 w-4 text-[#8CE0BF]" />
                  </td>
                </tr>
                <tr>
                  <td className="py-4 pr-4 font-medium text-white">
                    Palavras negativas + município + teste instantâneo
                  </td>
                  <td className="px-4 py-4 text-center">
                    <X className="mx-auto h-4 w-4 text-white/35" />
                  </td>
                  <td className="px-4 py-4 text-center">
                    <Check className="mx-auto h-4 w-4 text-[#8CE0BF]" />
                  </td>
                  <td className="bg-white/10 px-5 py-4 text-center">
                    <Check className="mx-auto h-4 w-4 text-[#8CE0BF]" />
                  </td>
                </tr>
                <tr>
                  <td className="py-4 pr-4 font-medium text-white">
                    Pagamento via Pix sem fidelidade
                  </td>
                  <td className="px-4 py-4 text-center text-white/40">—</td>
                  <td className="px-4 py-4 text-center">
                    <X className="mx-auto h-4 w-4 text-white/35" />
                  </td>
                  <td className="bg-white/10 px-5 py-4 text-center">
                    <Check className="mx-auto h-4 w-4 text-[#8CE0BF]" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ================================================================
          5. PLANOS E PREÇOS
      ================================================================ */}
      <PricingSection isAuthenticated={isAuthenticated} />

      {/* ================================================================
          6. FAQ ASSIMÉTRICO EM 2 COLUNAS
      ================================================================ */}
      <section id="faq" className="border-b border-[#E2E0D8] bg-white py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B3B2E]">
                Esclarecimentos
              </span>
              <h2 className="font-editorial mt-2 text-3xl font-medium tracking-tight text-[#111315]">
                Perguntas frequentes
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#525961]">
                Transparência total sobre origem dos dados, segurança LGPD e funcionamento dos
                planos via Pix.
              </p>
              <div className="mt-6 flex flex-wrap gap-4 text-xs font-semibold text-[#0B3B2E]">
                <Link href="/termos" className="underline-offset-4 hover:underline">
                  Ler Termos de Uso →
                </Link>
                <Link href="/privacidade" className="underline-offset-4 hover:underline">
                  Política LGPD →
                </Link>
              </div>
            </div>

            <div className="divide-y divide-[#E2E0D8] border-y border-[#E2E0D8] lg:col-span-8">
              {FAQ_ITEMS.map((item) => (
                <details key={item.q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-semibold text-[#111315]">
                    <span>{item.q}</span>
                    <Plus className="h-4 w-4 shrink-0 text-[#7A828A] transition-transform duration-200 group-open:rotate-45 group-open:text-[#0B3B2E]" />
                  </summary>
                  <p className="mt-3 pr-8 text-sm leading-relaxed text-[#525961]">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          7. DIRETÓRIO RÁPIDO + CHAMADA FINAL
      ================================================================ */}
      <section className="bg-[#F6F5F0] py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-6 rounded-lg border border-[#D8D5CB] bg-white p-8 sm:p-10 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="font-editorial text-3xl font-medium tracking-tight text-[#111315]">
                Configure seu primeiro radar em menos de dois minutos.
              </h2>
              <p className="mt-2 text-sm text-[#525961]">
                Comece gratuitamente hoje e passe a receber editais relevantes direto no seu
                Telegram.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href={isAuthenticated ? "/dashboard" : "/login?mode=signup"}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0B3B2E] px-6 py-3 text-sm font-semibold text-[#FAFAF7] transition-colors hover:bg-[#0E4F3D]"
              >
                {isAuthenticated ? "Ir para o painel" : "Criar conta gratuita"}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/licitacoes"
                className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#D8D5CB] bg-[#FAFAF7] px-5 py-3 text-sm font-semibold text-[#111315] transition-colors hover:border-[#111315]"
              >
                Diretório por estado
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          8. RODAPÉ INSTITUCIONAL
      ================================================================ */}
      <footer className="border-t border-[#1F2429] bg-[#111315] text-[#9CA3AF]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <BrandLogo theme="dark" />
              <p className="mt-4 text-xs leading-relaxed text-[#9CA3AF]">
                Plataforma brasileira independente de monitoramento de compras públicas, conectada
                aos dados abertos oficiais do PNCP (Lei nº 14.133/2021).
              </p>
              <div className="mt-4 font-mono text-[11px] text-[#8CE0BF]">
                ● Monitoramento PNCP ativo
              </div>
            </div>

            <div className="md:col-span-2">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
                Navegação
              </h3>
              <ul className="mt-4 space-y-2.5 text-xs">
                <li>
                  <Link href="/licitacoes" className="transition-colors hover:text-white">
                    Editais Abertos
                  </Link>
                </li>
                <li>
                  <Link href="/#recursos" className="transition-colors hover:text-white">
                    Metodologia
                  </Link>
                </li>
                <li>
                  <Link href="/#comparativo" className="transition-colors hover:text-white">
                    Comparativo
                  </Link>
                </li>
                <li>
                  <Link href="/#precos" className="transition-colors hover:text-white">
                    Planos
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="transition-colors hover:text-white">
                    Painel
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
                Segmentos no PNCP
              </h3>
              <ul className="mt-4 space-y-2.5 text-xs">
                {SEO_CATEGORIES.slice(0, 5).map((cat) => (
                  <li key={cat.slug}>
                    <Link
                      href={`/licitacoes/sp/${cat.slug}`}
                      className="transition-colors hover:text-white"
                    >
                      {cat.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
                Transparência
              </h3>
              <p className="mt-4 text-xs leading-relaxed text-[#9CA3AF]">
                Sem vínculo governamental. Pagamentos Pix processados pelo Mercado Pago; não
                armazenamos dados bancários ou de cartão.
              </p>
              <div className="mt-4 flex flex-wrap gap-4 text-xs">
                <Link href="/termos" className="text-[#E5E7EB] transition-colors hover:text-white">
                  Termos de Uso
                </Link>
                <Link
                  href="/privacidade"
                  className="text-[#E5E7EB] transition-colors hover:text-white"
                >
                  Privacidade (LGPD)
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#6B7280] sm:flex-row">
            <span>© {new Date().getFullYear()} RadarPNCP. Todos os direitos reservados.</span>
            <span>Inteligência em licitações públicas no Brasil.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
