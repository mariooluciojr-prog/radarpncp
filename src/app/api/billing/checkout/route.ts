import { NextResponse } from "next/server";
import { z } from "zod";
import { PLAN_PRICING } from "@/lib/constants";
import { createMercadoPagoPixPayment, getMercadoPagoPayment } from "@/lib/mercadopago";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { PlanCycle } from "@/lib/types";

const checkoutSchema = z.object({
  cycle: z.enum(["monthly", "yearly"]),
});

export async function POST(request: Request) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase não configurado." }, { status: 500 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    return NextResponse.json({ error: "Faça login para assinar o Plano Pro." }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Ciclo de plano inválido." }, { status: 400 });
  }

  try {
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .single();

    const pix = await createMercadoPagoPixPayment({
      userId: user.id,
      email: user.email,
      fullName: profile?.full_name,
      cycle: parsed.data.cycle,
    });

    const admin = createAdminSupabaseClient();
    await admin.from("payments").insert({
      user_id: user.id,
      mp_payment_id: pix.mpPaymentId,
      plan_cycle: parsed.data.cycle,
      amount: pix.amount,
      status: pix.status,
      qr_code: pix.qrCode,
      qr_code_base64: pix.qrCodeBase64,
    });

    return NextResponse.json({
      paymentId: pix.mpPaymentId,
      status: pix.status,
      amount: pix.amount,
      cycle: parsed.data.cycle,
      label: PLAN_PRICING[parsed.data.cycle].label,
      qrCode: pix.qrCode,
      qrCodeBase64: pix.qrCodeBase64,
      ticketUrl: pix.ticketUrl,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao gerar Pix.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * Permite que a interface verifique em tempo real se o Pix já foi compensado.
 */
export async function GET(request: Request) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase não configurado." }, { status: 500 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const paymentId = searchParams.get("paymentId");
  if (!paymentId) {
    return NextResponse.json({ error: "paymentId obrigatório." }, { status: 400 });
  }

  const { data: localPayment } = await supabase
    .from("payments")
    .select("mp_payment_id, status, plan_cycle")
    .eq("mp_payment_id", paymentId)
    .eq("user_id", user.id)
    .single();

  if (!localPayment) {
    return NextResponse.json({ error: "Pagamento não encontrado." }, { status: 404 });
  }

  if (localPayment.status === "approved") {
    return NextResponse.json({ status: "approved" });
  }

  // Consulta diretamente o Mercado Pago caso o webhook ainda esteja em trânsito
  const mpPayment = await getMercadoPagoPayment(paymentId).catch(() => null);
  if (mpPayment && mpPayment.status === "approved") {
    const admin = createAdminSupabaseClient();
    const cycle = (localPayment.plan_cycle as PlanCycle) || "monthly";
    const days = PLAN_PRICING[cycle].days;
    const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

    await admin
      .from("payments")
      .update({ status: "approved", raw_payload: mpPayment })
      .eq("mp_payment_id", paymentId);

    await admin
      .from("profiles")
      .update({ plan: "pro", plan_expires_at: expiresAt })
      .eq("id", user.id);

    return NextResponse.json({ status: "approved", planExpiresAt: expiresAt });
  }

  return NextResponse.json({ status: mpPayment?.status ?? localPayment.status });
}
