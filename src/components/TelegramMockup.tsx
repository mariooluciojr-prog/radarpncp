import { ExternalLink, Radio } from "lucide-react";

export function TelegramMockup() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      {/* Glow decorativo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-emerald-500/20 via-sky-500/15 to-transparent blur-2xl"
      />

      <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 shadow-2xl">
        {/* Header estilo Telegram */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/95 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-slate-950 shadow-sm">
              <Radio className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-sm font-bold text-white">
                RadarPNCP Alertas
                <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">
                  BOT
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-emerald-400">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                monitorando PNCP ao vivo
              </div>
            </div>
          </div>
          <span className="text-[11px] font-medium text-slate-400">agora</span>
        </div>

        {/* Mensagens reais simuladas */}
        <div className="space-y-3 p-4 text-left text-xs leading-relaxed text-slate-200">
          {/* Card 1 */}
          <div className="rounded-2xl rounded-tl-sm border border-slate-800 bg-slate-900 p-3.5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-white">🚨 Novo Edital — TI &amp; Redes SP</span>
              <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] font-semibold text-red-300">
                Encerra em 3d
              </span>
            </div>

            <div className="mt-2 space-y-1 text-[11.5px] text-slate-300">
              <div>
                🏛 <strong className="text-white">Órgão:</strong> INST. DE PREVIDÊNCIA DE SANTO ANDRÉ
              </div>
              <div>
                📍 <strong className="text-white">Local:</strong> Santo André/SP • Pregão Eletrônico
              </div>
              <div>
                💰 <strong className="text-emerald-400">Valor estimado: R$ 85.010,67</strong>
              </div>
              <div>
                🏷 <strong className="text-white">Match:</strong>{" "}
                <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-emerald-300">
                  switch
                </span>{" "}
                <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-emerald-300">
                  rede
                </span>
              </div>
            </div>

            <p className="mt-2 line-clamp-2 border-l-2 border-emerald-500/60 pl-2.5 text-[11px] text-slate-400">
              Aquisição de equipamentos de infraestrutura de rede local, pontos de acesso sem fio e
              switches gerenciáveis...
            </p>

            <div className="mt-2.5 flex items-center justify-between border-t border-slate-800 pt-2">
              <span className="inline-flex items-center gap-1 font-semibold text-sky-400">
                Abrir Edital no PNCP
                <ExternalLink className="h-3 w-3" />
              </span>
              <span className="text-[10px] text-slate-500">09:14 ✓✓</span>
            </div>
          </div>

          {/* Card 2 */}
          <div className="rounded-2xl rounded-tl-sm border border-slate-800 bg-slate-900 p-3.5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-white">🚨 Novo Edital — Manutenção Predial</span>
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                Dispensa
              </span>
            </div>

            <div className="mt-2 space-y-1 text-[11.5px] text-slate-300">
              <div>
                🏛 <strong className="text-white">Órgão:</strong> MINISTÉRIO DA CIÊNCIA E TECNOLOGIA
              </div>
              <div>
                📍 <strong className="text-white">Local:</strong> São José dos Campos/SP
              </div>
              <div>
                💰 <strong className="text-emerald-400">Valor estimado: R$ 147.087,20</strong>
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-between border-t border-slate-800 pt-2">
              <span className="inline-flex items-center gap-1 font-semibold text-sky-400">
                Abrir Edital no PNCP
                <ExternalLink className="h-3 w-3" />
              </span>
              <span className="text-[10px] text-slate-500">09:14 ✓✓</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
