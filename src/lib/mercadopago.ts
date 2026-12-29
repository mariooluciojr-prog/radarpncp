import crypto from "crypto";
import { PLAN_PRICING } from "./constants";
import type { PlanCycle, UserProfile } from "./types";

const MP_API_BASE = "https://api.mercadopago.com";

export interface PixPaymentResponse {
  mpPaymentId: string;
  status: string;
  amount: number;
  qrCode: string;
  qrCodeBase64: string;
  ticketUrl: string | null;
}

/**
 * Cria uma cobrança Pix instantânea via API oficial do Mercado Pago.
 */
export async function createMercadoPagoPixPayment(params: {
  userId: string;
  email: string;
  fullName?: string | null;
  cycle: PlanCycle;
}): Promise<PixPaymentResponse> {
  const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
  if (!accessToken) {
    throw new Error("MERCADO_PAGO_ACCESS_TOKEN não configurado.");
  }

  const plan = PLAN_PRICING[params.cycle];
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const [firstName, ...rest] = (params.fullName || "Cliente RadarPNCP").trim().split(" ");
  const lastName = rest.join(" ") || "Brasil";

  const idempotencyKey = crypto.randomUUID();
  const isPublicHttps = appUrl.startsWith("https://");

  const body: Record<string, unknown> = {
    transaction_amount: plan.amount,
    description: plan.description,
    payment_method_id: "pix",
    external_reference: `${params.userId}:${params.cycle}`,
    payer: {
      email: params.email,
      first_name: firstName,
      last_name: lastName,
    },
    metadata: {
      user_id: params.userId,
      plan_cycle: params.cycle,
    },
  };

  if (isPublicHttps) {
    body.notification_url = `${appUrl}/api/billing/webhook`;
  }

  const res = await fetch(`${MP_API_BASE}/v1/payments`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "X-Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify(body),
  });

  const data = (await res.json()) as {
    id?: number | string;
    status?: string;
    transaction_amount?: number;
    message?: string;
    point_of_interaction?: {
      transaction_data?: {
        qr_code?: string;
        qr_code_base64?: string;
        ticket_url?: string;
      };
    };
  };

  if (!res.ok || !data.id) {
    throw new Error(`Erro Mercado Pago (${res.status}): ${data.message ?? "Falha ao gerar Pix"}`);
  }

  const txData = data.point_of_interaction?.transaction_data;
  if (!txData?.qr_code || !txData?.qr_code_base64) {
    throw new Error("Mercado Pago não retornou os dados do QR Code Pix.");
  }

  return {
    mpPaymentId: String(data.id),
    status: data.status ?? "pending",
    amount: data.transaction_amount ?? plan.amount,
    qrCode: txData.qr_code,
    qrCodeBase64: txData.qr_code_base64,
    ticketUrl: txData.ticket_url ?? null,
  };
}

export interface MercadoPagoPaymentDetails {
  id: string;
  status: string;
  external_reference?: string;
  transaction_amount?: number;
  metadata?: {
    user_id?: string;
    plan_cycle?: PlanCycle;
  };
}

/**
 * Consulta o status real de um pagamento diretamente no Mercado Pago
 * (nunca confiamos apenas no payload recebido no webhook).
 */
export async function getMercadoPagoPayment(
  paymentId: string
): Promise<MercadoPagoPaymentDetails | null> {
  const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
  if (!accessToken) {
    throw new Error("MERCADO_PAGO_ACCESS_TOKEN não configurado.");
  }

  const res = await fetch(`${MP_API_BASE}/v1/payments/${encodeURIComponent(paymentId)}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
  });

  if (!res.ok) {
    return null;
  }

  const data = (await res.json()) as MercadoPagoPaymentDetails & { id: number | string };
  return {
    ...data,
    id: String(data.id),
  };
}

/**
 * Verifica se o usuário possui assinatura Pro ativa e dentro da validade.
 */
export function isProActive(profile: Pick<UserProfile, "plan" | "plan_expires_at"> | null): boolean {
  if (!profile || profile.plan !== "pro") return false;
  if (!profile.plan_expires_at) return true;
  return new Date(profile.plan_expires_at).getTime() > Date.now();
}
