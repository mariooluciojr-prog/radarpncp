import { BellRing, ExternalLink, Signal, Wifi } from "lucide-react";

export function TelegramMockup() {
  return (
    <div className="relative mx-auto w-full max-w-[400px]">
      {/* Aura esmeralda + azul sutil atrás do aparelho */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-[44px] bg-gradient-to-tr from-emerald-500/25 via-teal-400/10 to-sky-500/20 blur-3xl"
      />

      {/* Badge de atividade posicionado limpo acima da moldura (sem sobrepor texto) */}
      <div className="relative z-20 mb-3 flex justify-center sm:justify-end">
        <div className="inline-flex items-center gap-2.5 rounded-2xl border border-white/15 bg-slate-900/90 px-3.5 py-2 shadow-xl backdrop-blur-md">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
            <BellRing className="h-3.5 w-3.5" />
          </span>
          <div>
            <div className="text-[11px] font-bold text-white">+3 editais encontrados agora</div>
            <div className="font-mono text-[10px] text-emerald-400">R$ 1,77 mi em oportunidades</div>
          </div>
        </div>
      </div>

      {/* Moldura realista de Smartphone */}
      <div className="relative rounded-[36px] border border-white/15 bg-[#0C1220] p-2.5 shadow-[0_30px_90px_-15px_rgba(0,0,0,0.75)] ring-1 ring-white/5">
        <div className="overflow-hidden rounded-[28px] border border-slate-800/90 bg-[#0B111D]">
          {/* Status bar iOS/Android */}
          <div className="flex items-center justify-between bg-[#111928] px-5 pt-2.5 pb-1.5 text-[10px] font-semibold text-slate-300">
            <span className="font-mono">09:14</span>
            <div className="h-3.5 w-20 rounded-full bg-black/70" />
            <div className="flex items-center gap-1.5 text-slate-400">
              <Signal className="h-3 w-3" />
              <Wifi className="h-3 w-3" />
              <span className="font-mono text-[9px]">98%</span>
            </div>
          </div>

          {/* Header do Bot Telegram */}
          <div className="flex items-center justify-between border-b border-slate-800/80 bg-[#111928] px-4 py-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 text-xs font-extrabold text-slate-950 shadow-sm">
                RP
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                  RadarPNCP Alertas
                  <span className="rounded bg-sky-500/20 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-sky-300">
                    BOT
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-emerald-400">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  conectado à API oficial do PNCP
                </div>
              </div>
            </div>
          </div>

          {/* Feed de mensagens */}
          <div className="space-y-3 bg-[#090F1A] p-3.5 text-left text-[11.5px] leading-relaxed text-slate-200">
            <div className="mx-auto w-fit rounded-full bg-slate-800/80 px-2.5 py-0.5 text-[10px] font-medium text-slate-400">
              Hoje
            </div>

            {/* Mensagem 1 */}
            <div className="rounded-2xl rounded-tl-sm border border-slate-800 bg-[#131C2E] p-3.5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-white">🚨 Novo Edital — TI &amp; Redes SP</span>
                <span className="rounded-full bg-red-500/15 px-2 py-0.5 font-mono text-[9.5px] font-semibold text-red-300 ring-1 ring-red-500/30">
                  Encerra em 3d
                </span>
              </div>

              <div className="mt-2 space-y-1 text-[11px] text-slate-300">
                <div>
                  🏛 <strong className="text-white">INST. DE PREVIDÊNCIA DE SANTO ANDRÉ</strong>
                </div>
                <div className="flex flex-wrap items-center gap-x-2 text-slate-400">
                  <span>📍 Santo André/SP</span>
                  <span>•</span>
                  <span>Pregão Eletrônico</span>
                </div>
                <div className="font-mono text-[12px] font-bold text-emerald-400 tabular-nums">
                  💰 Valor estimado: R$ 85.010,67
                </div>
              </div>

              <p className="mt-2 line-clamp-2 border-l-2 border-emerald-500/50 pl-2.5 text-[10.5px] text-slate-400">
                Aquisição de infraestrutura de rede local, Access Points sem fio, switches
                gerenciáveis e firewall NGFW...
              </p>

              <div className="mt-2.5 flex items-center justify-between border-t border-slate-800/80 pt-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-400">
                  Abrir Edital no PNCP
                  <ExternalLink className="h-3 w-3" />
                </span>
                <span className="font-mono text-[9.5px] text-slate-500">09:14 ✓✓</span>
              </div>
            </div>

            {/* Mensagem 2 */}
            <div className="rounded-2xl rounded-tl-sm border border-slate-800 bg-[#131C2E] p-3.5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-white">🚨 Novo Edital — Manutenção</span>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[9.5px] font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
                  Aberto (14d)
                </span>
              </div>

              <div className="mt-2 space-y-1 text-[11px] text-slate-300">
                <div>
                  🏛 <strong className="text-white">MINISTÉRIO DA CIÊNCIA E TECNOLOGIA</strong>
                </div>
                <div className="flex flex-wrap items-center gap-x-2 text-slate-400">
                  <span>📍 São José dos Campos/SP</span>
                  <span>•</span>
                  <span>Pregão Eletrônico</span>
                </div>
                <div className="font-mono text-[12px] font-bold text-emerald-400 tabular-nums">
                  💰 Valor estimado: R$ 147.087,20
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between border-t border-slate-800/80 pt-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-400">
                  Abrir Edital no PNCP
                  <ExternalLink className="h-3 w-3" />
                </span>
                <span className="font-mono text-[9.5px] text-slate-500">09:14 ✓✓</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
