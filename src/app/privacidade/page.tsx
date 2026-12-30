import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Política de Privacidade (LGPD)",
  description:
    "Como o EditaisJá trata, protege e respeita os seus dados pessoais conforme a LGPD (Lei 13.709/2018).",
};

export default async function PrivacidadePage() {
  const supabase = await createServerSupabaseClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;

  return (
    <div className="min-h-screen bg-[#F6F5F0] text-[#111315]">
      <Navbar isAuthenticated={Boolean(user)} variant="light" />

      <section className="border-b border-[#E2E0D8] bg-[#F6F5F0] py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#525961] transition-colors hover:text-[#111315]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar para a página inicial
          </Link>
          <div className="mt-5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B3B2E]">
            Conformidade LGPD — Lei nº 13.709/2018
          </div>
          <h1 className="font-editorial mt-2 text-3xl font-medium tracking-tight text-[#111315] sm:text-4xl">
            Política de Privacidade
          </h1>
          <p className="mt-2 font-mono text-xs text-[#7A828A]">
            Última atualização: Dezembro de 2026
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <article className="space-y-7 rounded-lg border border-[#D8D5CB] bg-white p-7 text-sm leading-relaxed text-[#374151] sm:p-10">
          <section>
            <h2 className="font-editorial text-xl font-medium text-[#111315]">
              1. Quais Dados Coletamos
            </h2>
            <p className="mt-2">
              Coletamos apenas o mínimo necessário para operar o serviço de monitoramento:
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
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
            <h2 className="font-editorial text-xl font-medium text-[#111315]">
              2. Finalidade e Compartilhamento
            </h2>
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
            <h2 className="font-editorial text-xl font-medium text-[#111315]">
              3. Segurança dos Dados
            </h2>
            <p className="mt-2">
              Toda comunicação trafega criptografada via HTTPS/TLS. No banco de dados PostgreSQL,
              aplicamos políticas estritas de <strong>Row Level Security (RLS)</strong> garantindo
              que cada usuário acesse somente as próprias regras, alertas e histórico.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-xl font-medium text-[#111315]">
              4. Seus Direitos como Titular (LGPD)
            </h2>
            <p className="mt-2">
              A qualquer momento você pode acessar, corrigir ou excluir suas regras diretamente no
              painel, desconectar o bot do Telegram ou solicitar a exclusão definitiva da sua conta
              e de todos os dados associados (art. 18 da LGPD).
            </p>
          </section>

          <section className="border-t border-[#ECEAE2] pt-5 text-xs text-[#525961]">
            Consulte também nossos{" "}
            <Link
              href="/termos"
              className="font-semibold text-[#0B3B2E] underline-offset-4 hover:underline"
            >
              Termos de Uso
            </Link>
            .
          </section>
        </article>
      </main>
    </div>
  );
}
