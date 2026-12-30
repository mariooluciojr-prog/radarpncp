import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Termos de Uso",
  description:
    "Termos e condições de uso da plataforma RadarPNCP para monitoramento de licitações públicas.",
};

export default async function TermosPage() {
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
            Documento Legal
          </div>
          <h1 className="font-editorial mt-2 text-3xl font-medium tracking-tight text-[#111315] sm:text-4xl">
            Termos de Uso — RadarPNCP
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
              1. Objeto e Independência
            </h2>
            <p className="mt-2">
              O <strong>RadarPNCP</strong> é uma plataforma privada e independente de tecnologia que
              monitora e organiza informações públicas de contratações disponibilizadas pela API
              oficial do Portal Nacional de Contratações Públicas (PNCP — gov.br, instituído pela
              Lei nº 14.133/2021). O RadarPNCP <strong>não possui vínculo governamental</strong> e
              não representa nenhum órgão público.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-xl font-medium text-[#111315]">
              2. Conferência Oficial dos Editais
            </h2>
            <p className="mt-2">
              Nossos alertas têm caráter estritamente informativo e de produtividade. Prazos,
              valores estimados, retificações, suspensões ou impugnações são de responsabilidade
              exclusiva do órgão promotor da licitação. Antes de elaborar ou enviar qualquer
              proposta, o usuário compromete-se a acessar o link oficial do PNCP/sistema de origem e
              ler o edital completo.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-xl font-medium text-[#111315]">
              3. Planos, Pagamentos via Pix e Renovação
            </h2>
            <p className="mt-2">
              O RadarPNCP oferece um <strong>Plano Starter Grátis</strong> com limites reduzidos e o{" "}
              <strong>Plano Pro</strong> (mensal ou anual), pago via Pix através do Mercado Pago. Os
              pagamentos via Pix não geram cobrança automática em cartão de crédito: ao término do
              período contratado (30 ou 365 dias), o usuário decide livremente se deseja renovar ou
              retornar automaticamente ao Plano Grátis, sem multas nem fidelidade.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-xl font-medium text-[#111315]">
              4. Direito de Arrependimento e Reembolso
            </h2>
            <p className="mt-2">
              Em conformidade com o art. 49 do Código de Defesa do Consumidor (Lei nº 8.078/1990), o
              assinante do Plano Pro pode solicitar o cancelamento e reembolso integral do valor pago
              em até <strong>7 (sete) dias corridos</strong> após a contratação, bastando entrar em
              contato informando o e-mail da conta e o comprovante do Pix.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-xl font-medium text-[#111315]">
              5. Disponibilidade e Uso Adequado
            </h2>
            <p className="mt-2">
              Empregamos boas práticas de engenharia para manter o monitoramento contínuo; contudo,
              eventuais instabilidades na API pública do PNCP ou em serviços terceiros (Telegram,
              e-mail) podem atrasar temporariamente a entrega de alertas. É proibido utilizar a
              plataforma para scraping abusivo, revenda não autorizada de acessos ou tentativa de
              violação de segurança.
            </p>
          </section>

          <section className="border-t border-[#ECEAE2] pt-5 text-xs text-[#525961]">
            Consulte também nossa{" "}
            <Link
              href="/privacidade"
              className="font-semibold text-[#0B3B2E] underline-offset-4 hover:underline"
            >
              Política de Privacidade (LGPD)
            </Link>
            .
          </section>
        </article>
      </main>
    </div>
  );
}
