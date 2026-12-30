import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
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
            <FileText className="h-3.5 w-3.5" />
            Documento Legal
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Termos de Uso — RadarPNCP
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Última atualização: Dezembro de 2026
          </p>
        </div>
      </section>

      <main className="relative z-10 mx-auto -mt-8 max-w-4xl px-4 pb-20 sm:px-6">
        <article className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 shadow-sm sm:p-10">
          <section>
            <h2 className="text-lg font-bold text-slate-900">1. Objeto e Independência</h2>
            <p className="mt-2">
              O <strong>RadarPNCP</strong> é uma plataforma privada e independente de tecnologia que
              monitora e organiza informações públicas de contratações disponibilizadas pela API
              oficial do Portal Nacional de Contratações Públicas (PNCP — gov.br, instituído pela
              Lei nº 14.133/2021). O RadarPNCP <strong>não possui vínculo governamental</strong> e
              não representa nenhum órgão público.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900">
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
            <h2 className="text-lg font-bold text-slate-900">
              3. Planos, Pagamentos via Pix e Renovação
            </h2>
            <p className="mt-2">
              O RadarPNCP oferece um <strong>Plano Grátis</strong> com limites reduzidos e o{" "}
              <strong>Plano Pro</strong> (mensal ou anual), pago via Pix através do Mercado Pago. Os
              pagamentos via Pix não geram cobrança automática em cartão de crédito: ao término do
              período contratado (30 ou 365 dias), o usuário decide livremente se deseja renovar ou
              retornar automaticamente ao Plano Grátis, sem multas nem fidelidade.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900">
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
            <h2 className="text-lg font-bold text-slate-900">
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

          <section className="border-t border-slate-100 pt-5 text-xs text-slate-500">
            Consulte também nossa{" "}
            <Link href="/privacidade" className="font-semibold text-emerald-700 hover:underline">
              Política de Privacidade (LGPD)
            </Link>
            .
          </section>
        </article>
      </main>
    </div>
  );
}
