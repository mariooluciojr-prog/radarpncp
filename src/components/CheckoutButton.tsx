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
          "inline-flex items-center justify-center gap-2 rounded-md bg-[#0B3B2E] px-5 py-2.5 text-sm font-semibold text-[#FAFAF7] transition-colors hover:bg-[#0E4F3D] disabled:opacity-60"
        }
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <QrCode className="h-4 w-4" />}
        {label}
      </button>

      {error && <p className="mt-2 text-xs text-[#991B1B]">{error}</p>}

      {pixData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111315]/70 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-lg border border-[#D8D5CB] bg-[#FAFAF7] p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setPixData(null)}
              className="absolute right-4 top-4 rounded p-1 text-[#7A828A] hover:bg-[#ECEAE2] hover:text-[#111315]"
              aria-label="Fechar"
            >
              <X className="h-5 w-5" />
            </button>

            {pixData.status === "approved" ? (
              <div className="py-6 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md bg-[#0B3B2E] text-[#FAFAF7]">
                  <Crown className="h-6 w-6" />
                </div>
                <h3 className="font-editorial mt-4 text-2xl font-medium text-[#111315]">
                  Plano Pro ativado
                </h3>
                <p className="mt-2 text-sm text-[#525961]">
                  Seu pagamento Pix foi confirmado. Alertas em tempo real no Telegram e limites Pro
                  já estão liberados.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setPixData(null);
                    window.location.reload();
                  }}
                  className="mt-5 w-full rounded-md bg-[#0B3B2E] py-3 text-sm font-semibold text-[#FAFAF7] hover:bg-[#0E4F3D]"
                >
                  Continuar no painel
                </button>
              </div>
            ) : (
              <div>
                <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0B3B2E]">
                  Pagamento via Pix • Mercado Pago
                </div>
                <h3 className="font-editorial mt-1 text-2xl font-medium text-[#111315]">
                  {pixData.label}
                </h3>
                <p className="mt-1 text-sm text-[#525961]">
                  Valor:{" "}
                  <strong className="font-mono text-[#111315]">
                    R$ {pixData.amount.toFixed(2).replace(".", ",")}
                  </strong>{" "}
                  • Liberação automática após confirmação
                </p>

                <div className="my-5 flex justify-center rounded-md border border-[#E2E0D8] bg-white p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`data:image/png;base64,${pixData.qrCodeBase64}`}
                    alt="QR Code Pix Mercado Pago"
                    className="h-52 w-52"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#525961]">
                    Pix Copia e Cola
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={pixData.qrCode}
                      className="w-full rounded border border-[#D8D5CB] bg-white px-3 py-2 font-mono text-xs text-[#111315]"
                    />
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex shrink-0 items-center gap-1 rounded bg-[#111315] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0B3B2E]"
                    >
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      {copied ? "Copiado" : "Copiar"}
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-center gap-2 rounded border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-xs font-medium text-[#92400E]">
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
