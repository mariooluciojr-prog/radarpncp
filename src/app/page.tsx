import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  Check,
  Filter,
  Radar,
  Send,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { LiveSearchPreview } from "@/components/LiveSearchPreview";
import { Navbar } from "@/components/Navbar";
import { SEO_CATEGORIES } from "@/lib/constants";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = await createServerSupabaseClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar isAuthenticated={Boolean(user)} />

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-white via-slate-50 to-slate-100/70">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-800">
              <Radar className="h-3.5 w-3.5" />
              Conectado à API oficial do PNCP (Governo Federal)
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Receba licitações públicas no{" "}
              <span className="text-emerald-600">Telegram</span> antes dos concorrentes
            </h1>

            <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
              Pare de perder horas pesquisando editais no portal do governo. Configure suas
              palavras-chave, estado e faixa de valor — o <strong>RadarPNCP</strong> monitora
              pregões eletrônicos e dispensas automaticamente e avisa você na hora.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href={user ? "/dashboard" : "/login?mode=signup"}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 sm:w-auto"
              >
                {user ? "Ir para Meu Painel" : "Criar Alerta Grátis Agora"}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/licitacoes"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 sm:w-auto"
              >
                Explorar Editais Abertos
              </Link>
            </div>

            <p className="mt-3 text-xs text-slate-500">
              Sem cartão de crédito • Comece grátis • Upgrade via Pix por apenas R$ 39,90/mês
            </p>
          </div>

          <div className="mx-auto mt-12 max-w-4xl">
            <LiveSearchPreview />
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section id="como-funciona" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Feito para MEIs e pequenas empresas venderem para o governo
          </h2>
          <p className="mt-3 text-slate-600">
            Enquanto softwares tradicionais custam R$ 400+/mês, o RadarPNCP entrega exatamente o que
            importa: velocidade e filtro cirúrgico.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Filter className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">1. Defina seus filtros</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Escolha as palavras-chave do seu ramo (ex: &quot;ar condicionado&quot;,
              &quot;notebook&quot;, &quot;limpeza&quot;), palavras de exclusão, estados e
              modalidades como Pregão Eletrônico e Dispensa.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Zap className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">2. Robô varre o PNCP</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Nosso monitor consulta continuamente a base oficial do Portal Nacional de
              Contratações Públicas, filtrando milhares de editais em segundos.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Send className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">3. Alerta direto no celular</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Assim que um edital compatível é publicado, você recebe o resumo com órgão, valor
              estimado, prazo e link direto no Telegram e no E-mail.
            </p>
          </div>
        </div>
      </section>

      {/* PREÇOS */}
      <section id="precos" className="border-y border-slate-200 bg-white py-16 sm:py-20">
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
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-8">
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
                    Até 2 palavras-chave
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-emerald-600" />
                    Monitoramento em 1 estado (UF)
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-emerald-600" />
                    Feed no painel + resumo por e-mail
                  </li>
                </ul>
              </div>

              <Link
                href="/login?mode=signup"
                className="mt-8 block w-full rounded-xl border border-slate-300 bg-white py-3 text-center text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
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
                    Cobertura nacional (todos os 27 estados)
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

      {/* SEO PROGRAMÁTICO — LINKS POR CATEGORIA */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Licitações abertas por segmento
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Acompanhe páginas atualizadas automaticamente com editais públicos do PNCP.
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
              className="group rounded-xl border border-slate-200 bg-white p-4 transition hover:border-emerald-400 hover:shadow-sm"
            >
              <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700">
                {cat.label}
              </h3>
              <p className="mt-1 line-clamp-2 text-xs text-slate-500">{cat.description}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white py-8">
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
