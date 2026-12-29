"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Crown, Loader2, QrCode, X } from "lucide-react";
import type { PlanCycle } from "@/lib/types";

interface CheckoutButtonProps {
  cycle: PlanCycle;
  label: string;
  className?: string;
  onSuccess?: () => void;
}

interface PixModalState {
  paymentId: string;
  amount: number;
  label: string;
  qrCode: string;
  qrCodeBase64: string;
  status: string;
}

export function CheckoutButton({ cycle, label, className, onSuccess }: CheckoutButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pixData, setPixData] = useState<PixModalState | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleStartPix() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cycle }),
      });
      const data = (await res.json()) as PixModalState & { error?: string };

      if (!res.ok) {
        throw new Error(data.error ?? "Não foi possível gerar o Pix.");
      }

      setPixData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao iniciar pagamento.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!pixData || pixData.status === "approved") return;

    const timer = setInterval(async () => {
      try {
        const res = await fetch(
          `/api/billing/checkout?paymentId=${encodeURIComponent(pixData.paymentId)}`
        );
        const data = (await res.json()) as { status?: string };
        if (data.status === "approved") {
          setPixData((prev) => (prev ? { ...prev, status: "approved" } : null));
          clearInterval(timer);
          onSuccess?.();
        }
      } catch {
        // Ignora erro transitório de rede durante polling
      }
    }, 4000);

    return () => clearInterval(timer);
  }, [pixData, onSuccess]);

  async function handleCopy() {
    if (!pixData?.qrCode) return;
    await navigator.clipboard.writeText(pixData.qrCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <>
      <button
        type="button"
        onClick={handleStartPix}
        disabled={loading}
        className={
          className ??
          "inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
        }
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <QrCode className="h-4 w-4" />}
        {label}
      </button>

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}

      {pixData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setPixData(null)}
              className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Fechar"
            >
              <X className="h-5 w-5" />
            </button>

            {pixData.status === "approved" ? (
              <div className="py-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Crown className="h-7 w-7" />
                </div>
                <h3 className="mt-4 text-xl font-bold text-slate-900">Plano Pro Ativado!</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Seu pagamento Pix foi confirmado. Seus alertas em tempo real e limites Pro já
                  estão liberados.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setPixData(null);
                    window.location.reload();
                  }}
                  className="mt-5 w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  Continuar no Painel
                </button>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2 text-emerald-700">
                  <QrCode className="h-5 w-5" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Pagamento Instantâneo via Pix
                  </span>
                </div>
                <h3 className="mt-1 text-lg font-bold text-slate-900">{pixData.label}</h3>
                <p className="text-sm text-slate-500">
                  Valor:{" "}
                  <strong className="text-slate-900">
                    R$ {pixData.amount.toFixed(2).replace(".", ",")}
                  </strong>{" "}
                  • Liberação automática em segundos
                </p>

                <div className="my-5 flex justify-center rounded-xl border border-slate-200 bg-slate-50 p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`data:image/png;base64,${pixData.qrCodeBase64}`}
                    alt="QR Code Pix Mercado Pago"
                    className="h-52 w-52 rounded-lg"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-600">
                    Pix Copia e Cola:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={pixData.qrCode}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-700"
                    />
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      {copied ? "Copiado" : "Copiar"}
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Aguardando confirmação do Pix...
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
