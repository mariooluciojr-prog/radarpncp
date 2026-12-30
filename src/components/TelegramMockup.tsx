import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function TelegramMockup() {
  return (
    <div className="overflow-hidden rounded-lg border border-[#D8D5CB] bg-white shadow-[0_2px_12px_rgba(17,19,21,0.04)]">
      {/* Barra de despacho */}
      <div className="flex items-center justify-between border-b border-[#E8E6DE] bg-[#111315] px-4 py-2.5 text-white">
        <div className="flex items-center gap-2.5">
          <span className="flex h-6 w-6 items-center justify-center rounded bg-[#0B3B2E] font-mono text-[10px] font-semibold text-[#8CE0BF]">
            RP
          </span>
          <div>
            <div className="text-xs font-semibold leading-none">RadarPNCP Alertas</div>
            <div className="mt-0.5 font-mono text-[10px] text-[#9CA3AF]">
              Telegram Bot • Exemplo real
            </div>
          </div>
        </div>
        <span className="font-mono text-[10px] text-[#8CE0BF]">09:14</span>
      </div>

      {/* Mensagens formatadas */}
      <div className="divide-y divide-[#ECEAE2] bg-[#FAFAF7]">
        <div className="p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0B3B2E]">
              Regra: TI &amp; Redes SP
            </span>
            <span className="rounded border border-[#FECACA] bg-[#FEF2F2] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#991B1B]">
              Encerra em 3d
            </span>
          </div>

          <div className="mt-1.5 text-xs font-semibold text-[#111315]">
            INST. DE PREVIDÊNCIA DE SANTO ANDRÉ
          </div>
          <div className="mt-0.5 text-[11px] text-[#525961]">
            Santo André/SP • Pregão Eletrônico
          </div>

          <p className="mt-2 line-clamp-2 border-l-2 border-[#0B3B2E] pl-2.5 text-[11px] leading-relaxed text-[#525961]">
            Aquisição de equipamentos de infraestrutura de rede local, Access Points sem fio,
            switches gerenciáveis e firewall NGFW...
          </p>

          <div className="mt-2.5 flex items-center justify-between pt-1">
            <span className="font-mono text-xs font-semibold text-[#111315] tabular-nums">
              R$ 85.010,67
            </span>
            <Link
              href="/licitacoes/sp/ti-e-informatica"
              className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#0B3B2E] underline-offset-4 transition-colors hover:underline"
            >
              Ver editais de TI em SP
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        <div className="p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0B3B2E]">
              Regra: Manutenção SP
            </span>
            <span className="rounded border border-[#C6DFD4] bg-[#EFF7F3] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#0B3B2E]">
              Aberto (14d)
            </span>
          </div>

          <div className="mt-1.5 text-xs font-semibold text-[#111315]">
            MINISTÉRIO DA CIÊNCIA, TECNOLOGIA E INOVAÇÕES
          </div>
          <div className="mt-0.5 text-[11px] text-[#525961]">
            São José dos Campos/SP • Pregão Eletrônico
          </div>

          <div className="mt-2.5 flex items-center justify-between pt-1">
            <span className="font-mono text-xs font-semibold text-[#111315] tabular-nums">
              R$ 147.087,20
            </span>
            <Link
              href="/licitacoes/sp/manutencao-e-engenharia"
              className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#0B3B2E] underline-offset-4 transition-colors hover:underline"
            >
              Ver editais de Manutenção
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
