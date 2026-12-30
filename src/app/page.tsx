import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  Check,
  ChevronDown,
  Filter,
  Minus,
  Radar,
  Send,
  ShieldCheck,
  X,
  Zap,
} from "lucide-react";
import { LiveSearchPreview } from "@/components/LiveSearchPreview";
import { Navbar } from "@/components/Navbar";
import { TelegramMockup } from "@/components/TelegramMockup";
import { SEO_CATEGORIES } from "@/lib/constants";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const FAQ_ITEMS = [
  {
    q: "Serve para MEI e pequenas empresas que estão começando agora?",
    a: "Sim! O RadarPNCP foi desenhado justamente para MEIs, MEs e EPPs. Por padrão, já monitoramos Pregão Eletrônico e Dispensa de Licitação (que costuma ter menos burocracia e valores ideais para pequenos fornecedores).",
  },
  {
    q: "De onde vêm os editais? Os dados são confiáveis?",
    a: "Todos os dados vêm diretamente da API pública oficial do PNCP (Portal Nacional de Contratações Públicas — gov.br). Cada alerta traz o link oficial direto para o edital no portal do governo.",
  },
  {
    q: "Preciso cadastrar cartão de crédito para usar ou assinar o Pro?",
    a: "Não. O Plano Grátis não pede nenhum dado financeiro. Quando quiser ativar o Plano Pro (R$ 39,90/mês ou R$ 349/ano), o pagamento é feito via Pix com liberação automática em segundos — sem cobrança surpresa no cartão.",
  },
  {
    q: "Qual a diferença do Plano Grátis para o Plano Pro?",
    a: "No Grátis você monitora 1 regra (2 palavras-chave e 1 estado) com painel e e-mail. No Pro você libera alertas em tempo real no Telegram, até 10 regras, 15 palavras-chave + palavras negativas, todos os 27 estados, filtro por município e filtro por faixa de valor.",
  },
  {
    q: "Como evito receber editais que não têm nada a ver com meu negócio?",
    a: "Você pode combinar palavras-chave específicas, palavras negativas (ex.: excluir 'locação' ou 'veicular'), filtrar apenas pela sua cidade/estado, escolher as modalidades e ainda clicar em 'Testar regra agora' antes de salvar.",
  },
];

export default async function HomePage() {
  const supabase = await createServerSupabaseClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar isAuthenticated={Boolean(user)} />

      {/* HERO SPLIT COM MOCKUP REAL DO TELEGRAM */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-white via-slate-50 to-slate-100/70">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-12 sm:px-6 sm:pt-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Texto */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-800">
                <Radar className="h-3.5 w-3.5" />
                Conectado à API oficial do PNCP (Governo Federal)
              </div>

              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                Receba licitações públicas no{" "}
                <span className="text-emerald-600">Telegram</span> antes dos concorrentes
              </h1>

              <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                Pare de perder horas garimpando o portal do governo. Configure suas palavras-chave,
                cidade/estado e faixa de valor — o <strong>RadarPNCP</strong> varre pregões
                eletrônicos e dispensas automaticamente e avisa você no celular.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link
                  href={user ? "/dashboard" : "/login?mode=signup"}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700"
                >
                  {user ? "Ir para Meu Painel" : "Criar Alerta Grátis Agora"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#busca-ao-vivo"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Testar Busca ao Vivo
                </a>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500">
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-emerald-600" />
                  Comece grátis sem cartão
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-emerald-600" />
                  Upgrade via Pix (R$ 39,90/mês)
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-emerald-600" />
                  Ideal para MEI e PME
                </span>
              </div>
            </div>

            {/* Mockup Visual do Telegram */}
            <div className="lg:col-span-5">
              <TelegramMockup />
            </div>
          </div>

          {/* BUSCA AO VIVO */}
          <div id="busca-ao-vivo" className="mx-auto mt-14 max-w-5xl scroll-mt-20">
            <LiveSearchPreview />
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section id="como-funciona" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Do cadastro ao primeiro alerta em menos de 2 minutos
          </h2>
          <p className="mt-3 text-slate-600">
            Sem reuniões comerciais, sem contratos anuais obrigatórios e sem telas complicadas.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Filter className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              1. Escolha seu nicho ou palavras-chave
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Use nossos modelos prontos de 1 clique ou personalize com palavras negativas,
              município, estado e valor mínimo. Teste sua regra na hora antes de salvar.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Zap className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              2. Robô monitora o PNCP automaticamente
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Nossa automação consulta a base oficial do governo ao longo do dia, filtrando pregões
              eletrônicos e dispensas de licitação sem duplicidade.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Send className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              3. Receba no Telegram e organize no painel
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Cada oportunidade chega com órgão, valor estimado, prazo de encerramento e link
              direto. Salve favoritos e compartilhe no WhatsApp com 1 clique.
            </p>
          </div>
        </div>
      </section>

      {/* TABELA COMPARATIVA CONTRA CONCORRENTES */}
      <section id="comparativo" className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Por que empresas trocam buscas manuais e suítes caras pelo RadarPNCP?
            </h2>
            <p className="mt-3 text-slate-600">
              O essencial para encontrar e vencer licitações, por uma fração do preço.
            </p>
          </div>

          <div className="mt-10 overflow-x-auto rounded-2xl border border-slate-200 shadow-sm">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="p-4 font-bold text-slate-700">Recurso</th>
                  <th className="p-4 text-center font-semibold text-slate-500">
                    Portal PNCP Manual
                  </th>
                  <th className="p-4 text-center font-semibold text-slate-500">
                    Plataformas Tradicionais
                  </th>
                  <th className="bg-emerald-50 p-4 text-center font-extrabold text-emerald-800">
                    RadarPNCP
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                <tr>
                  <td className="p-4 font-medium text-slate-900">Investimento mensal</td>
                  <td className="p-4 text-center text-slate-600">Grátis (custa seu tempo)</td>
                  <td className="p-4 text-center text-slate-600">R$ 250 a R$ 600/mês</td>
                  <td className="bg-emerald-50/50 p-4 text-center font-bold text-emerald-700">
                    Grátis ou R$ 39,90/mês
                  </td>
                </tr>
                <tr>
                  <td className="p-4 font-medium text-slate-900">Alertas automáticos no Telegram</td>
                  <td className="p-4 text-center">
                    <X className="mx-auto h-4 w-4 text-red-400" />
                  </td>
                  <td className="p-4 text-center">
                    <Minus className="mx-auto h-4 w-4 text-slate-400" />
                  </td>
                  <td className="bg-emerald-50/50 p-4 text-center">
                    <Check className="mx-auto h-5 w-5 text-emerald-600" />
                  </td>
                </tr>
                <tr>
                  <td className="p-4 font-medium text-slate-900">
                    Teste ao vivo sem cadastro / sem vendedor
                  </td>
                  <td className="p-4 text-center">
                    <Check className="mx-auto h-4 w-4 text-slate-400" />
                  </td>
                  <td className="p-4 text-center">
                    <X className="mx-auto h-4 w-4 text-red-400" />
                  </td>
                  <td className="bg-emerald-50/50 p-4 text-center">
                    <Check className="mx-auto h-5 w-5 text-emerald-600" />
                  </td>
                </tr>
                <tr>
                  <td className="p-4 font-medium text-slate-900">
                    Filtro por palavras negativas e município
                  </td>
                  <td className="p-4 text-center">
                    <X className="mx-auto h-4 w-4 text-red-400" />
                  </td>
                  <td className="p-4 text-center">
                    <Check className="mx-auto h-4 w-4 text-emerald-600" />
                  </td>
                  <td className="bg-emerald-50/50 p-4 text-center">
                    <Check className="mx-auto h-5 w-5 text-emerald-600" />
                  </td>
                </tr>
                <tr>
                  <td className="p-4 font-medium text-slate-900">
                    Pagamento via Pix sem fidelidade
                  </td>
                  <td className="p-4 text-center text-slate-400">—</td>
                  <td className="p-4 text-center">
                    <X className="mx-auto h-4 w-4 text-red-400" />
                  </td>
                  <td className="bg-emerald-50/50 p-4 text-center">
                    <Check className="mx-auto h-5 w-5 text-emerald-600" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* PREÇOS */}
      <section id="precos" className="border-y border-slate-200 bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Preço transparente, sem contrato de fidelidade
            </h2>
            <p className="mt-3 text-slate-600">
              Comece gratuitamente e libere o Plano Pro via Pix na hora quando quiser escalar.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
            {/* FREE */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Plano Grátis</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Ideal para testar e acompanhar seu nicho em 1 estado.
                </p>
                <div className="mt-6 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-slate-900">R$ 0</span>
                  <span className="text-sm text-slate-500">/mês</span>
                </div>

                <ul className="mt-6 space-y-3 text-sm text-slate-700">
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-emerald-600" />1 regra de monitoramento ativa
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-emerald-600" />
                    Até 2 palavras-chave + filtro por município
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-emerald-600" />
                    Monitoramento em 1 estado (UF)
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-emerald-600" />
                    Painel com triagem (Salvar/Descartar) + e-mail
                  </li>
                </ul>
              </div>

              <Link
                href="/login?mode=signup"
                className="mt-8 block w-full rounded-xl border border-slate-300 bg-slate-50 py-3 text-center text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
              >
                Começar Grátis
              </Link>
            </div>

            {/* PRO */}
            <div className="relative flex flex-col justify-between rounded-2xl border-2 border-emerald-600 bg-slate-900 p-8 text-white shadow-xl">
              <span className="absolute -top-3 right-6 rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold uppercase tracking-wide text-slate-950">
                Mais Popular
              </span>

              <div>
                <h3 className="text-lg font-bold">Plano Pro</h3>
                <p className="mt-1 text-sm text-slate-300">
                  Para empresas que querem disputar licitações toda semana.
                </p>
                <div className="mt-6 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold">R$ 39,90</span>
                  <span className="text-sm text-slate-400">/mês</span>
                </div>
                <p className="mt-1 text-xs text-emerald-400">
                  Ou R$ 349,00 no plano anual (27% de desconto via Pix)
                </p>

                <ul className="mt-6 space-y-3 text-sm text-slate-200">
                  <li className="flex items-center gap-2.5">
                    <BellRing className="h-4 w-4 text-emerald-400" />
                    <strong>Alertas instantâneos no Telegram</strong>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-emerald-400" />
                    Até 10 regras de monitoramento simultâneas
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-emerald-400" />
                    Até 15 palavras-chave por regra + palavras negativas
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-emerald-400" />
                    Cobertura nacional (todos os 27 estados + municípios)
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-emerald-400" />
                    Filtro por valor estimado mínimo e máximo
                  </li>
                </ul>
              </div>

              <Link
                href={user ? "/dashboard#upgrade" : "/login?mode=signup"}
                className="mt-8 block w-full rounded-xl bg-emerald-500 py-3 text-center text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
              >
                Ativar Plano Pro via Pix
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ — QUEBRA DE OBJEÇÕES */}
      <section id="faq" className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Perguntas Frequentes
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Tudo o que você precisa saber antes de configurar seu primeiro alerta.
          </p>
        </div>

        <div className="mt-8 space-y-3">
          {FAQ_ITEMS.map((item) => (
            <details
              key={item.q}
              className="group rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-slate-900">
                <span>{item.q}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* SEO PROGRAMÁTICO — LINKS POR CATEGORIA */}
      <section className="border-t border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Licitações abertas por segmento
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Páginas atualizadas automaticamente com editais públicos do PNCP em todos os
                estados.
              </p>
            </div>
            <Link
              href="/licitacoes"
              className="text-sm font-semibold text-emerald-700 hover:underline"
            >
              Ver todos os estados e categorias →
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SEO_CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/licitacoes/sp/${cat.slug}`}
                className="group rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-emerald-400 hover:bg-white hover:shadow-sm"
              >
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700">
                  {cat.label}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-slate-500">{cat.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-slate-50 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>
              RadarPNCP — Dados oficiais consumidos da API pública do PNCP (gov.br).
            </span>
          </div>
          <div>© {new Date().getFullYear()} RadarPNCP. Todos os direitos reservados.</div>
        </div>
      </footer>
    </div>
  );
}
