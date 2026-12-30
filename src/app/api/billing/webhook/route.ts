import { NextResponse } from "next/server";
import { PLAN_PRICING } from "@/lib/constants";
import { getMercadoPagoPayment } from "@/lib/mercadopago";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { sendTelegramMessage } from "@/lib/telegram";
import type { PlanCycle } from "@/lib/types";

interface MercadoPagoWebhookBody {
  type?: string;
  action?: string;
  data?: {
    id?: string | number;
  };
}

export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const body = (await request.json().catch(() => ({}))) as MercadoPagoWebhookBody;

  const topic = body.type ?? searchParams.get("topic") ?? searchParams.get("type");
  const paymentId =
    body.data?.id !== undefined
      ? String(body.data.id)
      : searchParams.get("data.id") ?? searchParams.get("id");

  if (!paymentId || (topic && topic !== "payment")) {
    return NextResponse.json({ received: true });
  }

  try {
    // Sempre valida o status real diretamente na API do Mercado Pago
    const payment = await getMercadoPagoPayment(paymentId);
    if (!payment) {
      return NextResponse.json({ received: true, warning: "payment_not_found" });
    }

    const admin = createAdminSupabaseClient();

    // Atualiza o registro local de pagamento
    const { data: localPayment } = await admin
      .from("payments")
      .update({
        status: payment.status,
        raw_payload: payment,
      })
      .eq("mp_payment_id", payment.id)
      .select("user_id, plan_cycle")
      .maybeSingle();

    if (payment.status !== "approved") {
      return NextResponse.json({ received: true, status: payment.status });
    }

    // Resolve userId e cycle pelo banco ou external_reference ("userId:cycle")
    let userId = localPayment?.user_id ?? payment.metadata?.user_id;
    let cycle: PlanCycle =
      (localPayment?.plan_cycle as PlanCycle) ?? payment.metadata?.plan_cycle ?? "monthly";

    if (!userId && payment.external_reference?.includes(":")) {
      const [refUser, refCycle] = payment.external_reference.split(":");
      userId = refUser;
      if (refCycle === "monthly" || refCycle === "yearly") {
        cycle = refCycle;
      }
    }

    if (!userId) {
      return NextResponse.json({ received: true, warning: "missing_user_id" });
    }

    const { data: currentProfile } = await admin
      .from("profiles")
      .select("email, full_name, plan_expires_at, telegram_chat_id")
      .eq("id", userId)
      .single();

    const daysToAdd = PLAN_PRICING[cycle].days;
    const baseTime =
      currentProfile?.plan_expires_at &&
      new Date(currentProfile.plan_expires_at).getTime() > Date.now()
        ? new Date(currentProfile.plan_expires_at).getTime()
        : Date.now();

    const newExpiresAt = new Date(baseTime + daysToAdd * 24 * 60 * 60 * 1000).toISOString();

    await admin
      .from("profiles")
      .update({
        plan: "pro",
        plan_expires_at: newExpiresAt,
      })
      .eq("id", userId);

    if (currentProfile?.telegram_chat_id) {
      await sendTelegramMessage(
        currentProfile.telegram_chat_id,
        [
          "🎉 <b>Plano EditaisJá Pro ativado!</b>",
          "",
          "Seu pagamento via Pix foi confirmado. Agora você tem alertas em tempo real, até 10 regras de monitoramento e cobertura em todos os 27 estados.",
        ].join("\n")
      );
    }

    // Notifica o dono do SaaS no Telegram pessoal sobre a nova venda
    const adminChatId = process.env.ADMIN_TELEGRAM_CHAT_ID;
    if (adminChatId) {
      const amount = payment.transaction_amount ?? PLAN_PRICING[cycle].amount;
      await sendTelegramMessage(
        adminChatId,
        [
          "💰 <b>Nova Venda Confirmada — EditaisJá!</b>",
          "",
          `📦 <b>Plano:</b> ${PLAN_PRICING[cycle].label}`,
          `💵 <b>Valor:</b> R$ ${amount.toFixed(2).replace(".", ",")}`,
          `👤 <b>Cliente:</b> ${currentProfile?.full_name || "Sem nome"} (${currentProfile?.email || userId})`,
          `🧾 <b>MP Payment ID:</b> <code>${payment.id}</code>`,
        ].join("\n")
      );
    }

    return NextResponse.json({
      received: true,
      upgraded: true,
      userId,
      planExpiresAt: newExpiresAt,
    });
  } catch (error) {
    console.error("[Webhook Mercado Pago]", error);
    return NextResponse.json({ error: "Erro ao processar webhook" }, { status: 500 });
  }
}
