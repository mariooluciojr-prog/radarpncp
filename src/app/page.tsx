import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  Filter,
  Globe2,
  MapPin,
  Minus,
  Send,
  Share2,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";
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
    <div className="min-h-screen bg-slate-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <Navbar isAuthenticated={isAuthenticated} variant="dark" />

      {/* ================================================================
          1. EXECUTIVE DARK HERO
      ================================================================ */}
      <section className="relative overflow-hidden bg-[#070B14] text-white">
        {/* Textura de grid + iluminação radial */}
        <div aria-hidden="true" className="bg-grid-dark pointer-events-none absolute inset-0" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[960px] -translate-x-1/2 rounded-full bg-gradient-to-b from-emerald-500/20 via-teal-500/10 to-transparent blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 pb-24 pt-14 sm:px-6 sm:pb-28 sm:pt-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Coluna Esquerda */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 backdrop-blur-sm">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                API Oficial PNCP • Lei 14.133/2021
              </div>

              <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
                Encontre licitações certas{" "}
                <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-sky-400 bg-clip-text text-transparent">
                  antes dos seus concorrentes
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Chega de perder horas garimpando portais públicos. Configure suas palavras-chave,
                cidade e faixa de valor — o <strong className="text-white">RadarPNCP</strong>{" "}
                monitora pregões e dispensas automaticamente e entrega as oportunidades mastigadas
                no seu <strong className="text-white">Telegram</strong>.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href={isAuthenticated ? "/dashboard" : "/login?mode=signup"}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400"
                >
                  {isAuthenticated ? "Abrir Meu Painel" : "Criar Alerta Grátis Agora"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#busca-ao-vivo"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/10"
                >
                  Explorar Editais ao Vivo
                </a>
              </div>

              {/* Métricas reais e verificáveis */}
              <div className="mt-10 grid grid-cols-2 gap-4 border-t border-white/10 pt-7 sm:grid-cols-4">
                <div>
                  <div className="font-mono text-xl font-bold text-white tabular-nums">27 UFs</div>
                  <div className="mt-0.5 text-xs text-slate-400">Cobertura nacional</div>
                </div>
                <div>
                  <div className="font-mono text-xl font-bold text-white tabular-nums">5.570</div>
                  <div className="mt-0.5 text-xs text-slate-400">Municípios no PNCP</div>
                </div>
                <div>
                  <div className="font-mono text-xl font-bold text-emerald-400 tabular-nums">
                    R$ 39,90
                  </div>
                  <div className="mt-0.5 text-xs text-slate-400">Plano Pro via Pix</div>
                </div>
                <div>
                  <div className="font-mono text-xl font-bold text-white tabular-nums">100%</div>
                  <div className="mt-0.5 text-xs text-slate-400">Fonte oficial gov.br</div>
                </div>
              </div>
            </div>

            {/* Coluna Direita — Smartphone Mockup */}
            <div className="lg:col-span-5">
              <TelegramMockup />
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          2. CONSOLE DE BUSCA AO VIVO (SOBREPONDO O HERO)
      ================================================================ */}
      <section id="busca-ao-vivo" className="relative z-10 -mt-12 scroll-mt-24 px-4 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <LiveSearchPreview initialKeyword="aquisição" initialUf="SP" autoLoad />
        </div>
      </section>

      {/* ================================================================
          3. BENTO GRID ASSIMÉTRICO DE RECURSOS
      ================================================================ */}
      <section id="recursos" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-700">
            Arquitetura de precisão
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Construído para a rotina real de quem disputa licitações
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Sem dezenas de menus confusos. Apenas as ferramentas que economizam horas toda semana e
            aumentam sua taxa de participação.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* BENTO 1 (GRANDE): Filtros cirúrgicos com mini-UI */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 shadow-sm lg:col-span-7">
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70">
                <Filter className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-slate-900">
                Filtros cirúrgicos — zero spam de editais fora do seu ramo
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Combine palavras-chave, palavras negativas, município específico, modalidade e faixa
                de valor. Antes de salvar, clique em <strong>Testar Regra Agora</strong> e veja os
                matches reais dos últimos 5 dias.
              </p>
            </div>

            {/* Mini-interface ilustrativa de filtros */}
            <div className="mt-6 rounded-2xl border border-slate-200/90 bg-slate-50 p-4">
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded-lg bg-emerald-100 px-2.5 py-1 font-semibold text-emerald-900">
                  + notebook
                </span>
                <span className="rounded-lg bg-emerald-100 px-2.5 py-1 font-semibold text-emerald-900">
                  + servidor
                </span>
                <span className="rounded-lg bg-red-100 px-2.5 py-1 font-semibold text-red-800">
                  - locação
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-sky-100 px-2.5 py-1 font-semibold text-sky-900">
                  <MapPin className="h-3 w-3" />
                  São Paulo, Campinas
                </span>
                <span className="rounded-lg bg-slate-200 px-2.5 py-1 font-mono font-semibold text-slate-800">
                  R$ 20k – R$ 500k
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-200/80 pt-2.5 text-xs">
                <span className="font-semibold text-slate-700">
                  🧪 Teste instantâneo no PNCP: <span className="text-emerald-700">12 editais compatíveis</span>
                </span>
                <span className="font-mono text-[11px] text-slate-400">0.8s</span>
              </div>
            </div>
          </div>

          {/* BENTO 2 (DARK): Velocidade no Telegram */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-800 bg-[#0B1120] p-7 text-white shadow-sm lg:col-span-5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-sky-500/20 blur-3xl"
            />
            <div className="relative">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400 ring-1 ring-sky-400/25">
                <Send className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-white">
                Alertas direto no Telegram, prontos para decidir
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Conecte sua conta em 1 clique sem precisar configurar nada técnico. Cada aviso chega
                com órgão, cidade, valor estimado, prazo e link oficial do edital.
              </p>
            </div>

            <div className="relative mt-6 space-y-2.5">
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs backdrop-blur-sm">
                <span className="font-medium text-slate-200">Pregão • Prefeitura de Guarulhos</span>
                <span className="font-mono font-bold text-emerald-400">R$ 214 mil</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs backdrop-blur-sm">
                <span className="font-medium text-slate-200">Dispensa • Hospital Estadual SP</span>
                <span className="font-mono font-bold text-emerald-400">R$ 48,5 mil</span>
              </div>
            </div>
          </div>

          {/* BENTO 3: Mini-CRM de Oportunidades */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 shadow-sm lg:col-span-5">
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-200/80">
                <Star className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-slate-900">
                Mini-CRM e urgência de prazo no painel
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Favorite os editais que vai disputar, descarte ruído, filtre os que encerram em
                breve e envie o resumo pronto para o seu sócio no WhatsApp em 1 clique.
              </p>
            </div>

            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-700">
                  <Clock className="h-3 w-3" />
                  Encerra em 2d
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-800">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                    Salvo
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600">
                    <Share2 className="h-3 w-3" />
                    WhatsApp
                  </span>
                </div>
              </div>
              <div className="mt-2.5 flex items-center justify-between border-t border-slate-200/70 pt-2 text-xs">
                <span className="text-slate-500">Volume capturado na semana</span>
                <span className="font-mono font-bold text-slate-900">R$ 1,77 mi</span>
              </div>
            </div>
          </div>

          {/* BENTO 4 (GRANDE): Cobertura Nacional + Modalidades */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 shadow-sm lg:col-span-7">
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 ring-1 ring-slate-200">
                <Globe2 className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-slate-900">
                Do MEI local à distribuidora nacional
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Acompanhe <strong>Dispensas de Licitação</strong> na sua cidade ou monitore{" "}
                <strong>Pregões Eletrônicos</strong> e <strong>Concorrências</strong> em todos os
                27 estados simultaneamente — com modelos prontos de 1 clique por segmento.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {["SP", "MG", "RJ", "PR", "RS", "SC", "BA", "DF", "GO", "PE", "CE", "+16 UFs"].map(
                (uf) => (
                  <span
                    key={uf}
                    className={`rounded-xl border px-3 py-1.5 font-mono text-xs font-semibold ${
                      uf.startsWith("+")
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border-slate-200 bg-slate-50 text-slate-700"
                    }`}
                  >
                    {uf}
                  </span>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          4. TABELA COMPARATIVA EXECUTIVA
      ================================================================ */}
      <section id="comparativo" className="border-t border-slate-200 bg-white py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              O mesmo resultado, sem pagar caro por isso
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Compare na prática o RadarPNCP com a busca manual e com suítes corporativas pesadas.
            </p>
          </div>

          <div className="mt-10 overflow-x-auto rounded-3xl border border-slate-200 shadow-sm">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="p-4 pl-6 font-bold text-slate-700">Critério</th>
                  <th className="p-4 text-center font-semibold text-slate-500">PNCP Manual</th>
                  <th className="p-4 text-center font-semibold text-slate-500">
                    Suítes Tradicionais
                  </th>
                  <th className="bg-emerald-600 p-4 text-center font-extrabold text-white">
                    RadarPNCP
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                <tr>
                  <td className="p-4 pl-6 font-medium text-slate-900">Custo mensal</td>
                  <td className="p-4 text-center text-slate-500">Grátis (gasta horas/dia)</td>
                  <td className="p-4 text-center font-mono text-slate-600">R$ 250 – R$ 600</td>
                  <td className="bg-emerald-50/70 p-4 text-center font-mono font-bold text-emerald-800">
                    R$ 0 ou R$ 39,90
                  </td>
                </tr>
                <tr>
                  <td className="p-4 pl-6 font-medium text-slate-900">
                    Alertas automáticos no Telegram
                  </td>
                  <td className="p-4 text-center">
                    <X className="mx-auto h-4 w-4 text-red-400" />
                  </td>
                  <td className="p-4 text-center">
                    <Minus className="mx-auto h-4 w-4 text-slate-400" />
                  </td>
                  <td className="bg-emerald-50/70 p-4 text-center">
                    <Check className="mx-auto h-5 w-5 text-emerald-600" />
                  </td>
                </tr>
                <tr>
                  <td className="p-4 pl-6 font-medium text-slate-900">
                    Autoatendimento sem reunião comercial
                  </td>
                  <td className="p-4 text-center">
                    <Check className="mx-auto h-4 w-4 text-slate-400" />
                  </td>
                  <td className="p-4 text-center">
                    <X className="mx-auto h-4 w-4 text-red-400" />
                  </td>
                  <td className="bg-emerald-50/70 p-4 text-center">
                    <Check className="mx-auto h-5 w-5 text-emerald-600" />
                  </td>
                </tr>
                <tr>
                  <td className="p-4 pl-6 font-medium text-slate-900">
                    Palavras negativas + município + teste instantâneo
                  </td>
                  <td className="p-4 text-center">
                    <X className="mx-auto h-4 w-4 text-red-400" />
                  </td>
                  <td className="p-4 text-center">
                    <Check className="mx-auto h-4 w-4 text-emerald-600" />
                  </td>
                  <td className="bg-emerald-50/70 p-4 text-center">
                    <Check className="mx-auto h-5 w-5 text-emerald-600" />
                  </td>
                </tr>
                <tr>
                  <td className="p-4 pl-6 font-medium text-slate-900">
                    Pagamento via Pix sem fidelidade
                  </td>
                  <td className="p-4 text-center text-slate-400">—</td>
                  <td className="p-4 text-center">
                    <X className="mx-auto h-4 w-4 text-red-400" />
                  </td>
                  <td className="bg-emerald-50/70 p-4 text-center">
                    <Check className="mx-auto h-5 w-5 text-emerald-600" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ================================================================
          5. PREÇOS INTERATIVOS (MENSAL / ANUAL)
      ================================================================ */}
      <PricingSection isAuthenticated={isAuthenticated} />

      {/* ================================================================
          6. FAQ
      ================================================================ */}
      <section id="faq" className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Perguntas Frequentes
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Respostas diretas sobre dados oficiais, planos e funcionamento do monitoramento.
          </p>
        </div>

        <div className="mt-10 space-y-3">
          {FAQ_ITEMS.map((item) => (
            <details
              key={item.q}
              className="group rounded-2xl border border-slate-200 bg-white px-6 py-4 shadow-2xs transition hover:border-slate-300"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-slate-900">
                <span>{item.q}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition group-open:rotate-180 group-open:text-emerald-600" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ================================================================
          7. CTA FINAL DE CONVERSÃO
      ================================================================ */}
      <section className="px-4 pb-20 sm:px-6">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-slate-800 bg-[#070B14] px-6 py-14 text-center text-white shadow-2xl sm:px-12">
          <div aria-hidden="true" className="bg-grid-dark pointer-events-none absolute inset-0" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-0 h-64 w-[540px] -translate-x-1/2 rounded-full bg-emerald-500/20 blur-3xl"
          />

          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Pronto para monitorar licitações no piloto automático?
            </h2>
            <p className="mt-3 text-base text-slate-300">
              Crie sua conta grátis em menos de 1 minuto, teste suas palavras-chave ao vivo e
              conecte seu Telegram.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href={isAuthenticated ? "/dashboard" : "/login?mode=signup"}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-7 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400"
              >
                {isAuthenticated ? "Ir para o Painel" : "Criar Minha Conta Grátis"}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/licitacoes"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Ver diretório por estado
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          8. FOOTER EXECUTIVO MULTI-COLUNAS
      ================================================================ */}
      <footer className="border-t border-slate-800 bg-[#070B14] text-slate-400">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            {/* Marca */}
            <div className="md:col-span-4">
              <BrandLogo theme="dark" />
              <p className="mt-4 text-xs leading-relaxed text-slate-400">
                Plataforma independente de monitoramento e alertas inteligentes de compras públicas,
                integrada diretamente aos dados abertos oficiais do PNCP (Lei 14.133/2021).
              </p>
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Monitoramento PNCP operacional
              </div>
            </div>

            {/* Produto */}
            <div className="md:col-span-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">Produto</h3>
              <ul className="mt-4 space-y-2.5 text-xs">
                <li>
                  <Link href="/licitacoes" className="transition hover:text-white">
                    Buscar Editais
                  </Link>
                </li>
                <li>
                  <Link href="/#recursos" className="transition hover:text-white">
                    Recursos
                  </Link>
                </li>
                <li>
                  <Link href="/#comparativo" className="transition hover:text-white">
                    Comparativo
                  </Link>
                </li>
                <li>
                  <Link href="/#precos" className="transition hover:text-white">
                    Preços
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="transition hover:text-white">
                    Acessar Painel
                  </Link>
                </li>
              </ul>
            </div>

            {/* Segmentos SEO */}
            <div className="md:col-span-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Segmentos Populares
              </h3>
              <ul className="mt-4 space-y-2.5 text-xs">
                {SEO_CATEGORIES.slice(0, 5).map((cat) => (
                  <li key={cat.slug}>
                    <Link
                      href={`/licitacoes/sp/${cat.slug}`}
                      className="transition hover:text-white"
                    >
                      {cat.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Transparência */}
            <div className="md:col-span-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Transparência &amp; Segurança
              </h3>
              <div className="mt-4 space-y-3 text-xs leading-relaxed">
                <p className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>
                    Pagamentos Pix processados pelo Mercado Pago. Não armazenamos dados bancários ou
                    de cartão.
                  </span>
                </p>
                <p className="text-[11px] text-slate-500">
                  O RadarPNCP não possui vínculo governamental; utilizamos a API pública oficial do
                  Portal Nacional de Contratações Públicas (gov.br).
                </p>
                <div className="flex flex-wrap gap-4 pt-1 text-xs">
                  <Link href="/termos" className="text-slate-300 transition hover:text-white">
                    Termos de Uso
                  </Link>
                  <Link href="/privacidade" className="text-slate-300 transition hover:text-white">
                    Privacidade (LGPD)
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
            <span>© {new Date().getFullYear()} RadarPNCP. Todos os direitos reservados.</span>
            <span>Feito no Brasil para quem vende para o setor público.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
