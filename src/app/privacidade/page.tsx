import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Política de Privacidade (LGPD)",
  description:
    "Como o RadarPNCP trata, protege e respeita os seus dados pessoais conforme a LGPD (Lei 13.709/2018).",
};

export default async function PrivacidadePage() {
  const supabase = await createServerSupabaseClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar isAuthenticated={Boolean(user)} variant="dark" />

      <section className="relative overflow-hidden bg-[#070B14] pb-16 pt-12 text-white">
        <div aria-hidden="true" className="bg-grid-dark pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar para a página inicial
          </Link>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Conformidade LGPD — Lei nº 13.709/2018
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Política de Privacidade
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Última atualização: Dezembro de 2026
          </p>
        </div>
      </section>

      <main className="relative z-10 mx-auto -mt-8 max-w-4xl px-4 pb-20 sm:px-6">
        <article className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 shadow-sm sm:p-10">
          <section>
            <h2 className="text-lg font-bold text-slate-900">1. Quais Dados Coletamos</h2>
            <p className="mt-2">
              Coletamos apenas o mínimo necessário para operar o serviço de monitoramento:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>
                <strong>Dados de conta:</strong> nome ou razão social informada e endereço de e-mail
                para autenticação.
              </li>
              <li>
                <strong>Preferências de monitoramento:</strong> regras de palavras-chave, estados,
                municípios, modalidades, faixa de valor e editais favoritados/descartados.
              </li>
              <li>
                <strong>Integração Telegram (opcional):</strong> identificador de chat (
                <code>chat_id</code>) e username público fornecidos apenas quando você vincula o
                bot voluntariamente.
              </li>
              <li>
                <strong>Registros de pagamento:</strong> identificador da transação Pix retornado
                pelo Mercado Pago para ativar seu Plano Pro. <strong>Não armazenamos</strong> dados
                de cartão de crédito, senhas bancárias ou chaves Pix pessoais.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900">2. Finalidade e Compartilhamento</h2>
            <p className="mt-2">
              Seus dados são utilizados exclusivamente para autenticar sua conta, cruzar editais do
              PNCP com seus filtros, enviar alertas nos canais escolhidos e confirmar pagamentos
              Pix. <strong>Nunca vendemos nem cedemos</strong> listas de e-mails ou dados de
              clientes para terceiros ou fins publicitários.
            </p>
            <p className="mt-2">
              Para operação técnica, utilizamos provedores confiáveis de infraestrutura: Supabase
              (banco de dados com isolamento Row Level Security), Vercel (hospedagem HTTPS),
              Mercado Pago (processamento Pix), Telegram Bot API e Resend (e-mails transacionais).
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900">3. Segurança dos Dados</h2>
            <p className="mt-2">
              Toda comunicação trafega criptografada via HTTPS/TLS. No banco de dados PostgreSQL,
              aplicamos políticas estritas de <strong>Row Level Security (RLS)</strong> garantindo
              que cada usuário acesse somente as próprias regras, alertas e histórico.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900">
              4. Seus Direitos como Titular (LGPD)
            </h2>
            <p className="mt-2">
              A qualquer momento você pode acessar, corrigir ou excluir suas regras diretamente no
              painel, desconectar o bot do Telegram ou solicitar a exclusão definitiva da sua conta
              e de todos os dados associados (art. 18 da LGPD).
            </p>
          </section>

          <section className="border-t border-slate-100 pt-5 text-xs text-slate-500">
            Consulte também nossos{" "}
            <Link href="/termos" className="font-semibold text-emerald-700 hover:underline">
              Termos de Uso
            </Link>
            .
          </section>
        </article>
      </main>
    </div>
  );
}
