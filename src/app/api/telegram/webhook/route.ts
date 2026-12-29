import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { sendTelegramMessage } from "@/lib/telegram";

interface TelegramUpdate {
  message?: {
    text?: string;
    chat?: {
      id?: number;
      username?: string;
      first_name?: string;
    };
  };
}

export async function POST(request: Request) {
  const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (webhookSecret) {
    const incomingSecret = request.headers.get("x-telegram-bot-api-secret-token");
    if (incomingSecret !== webhookSecret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const update = (await request.json().catch(() => null)) as TelegramUpdate | null;
  const chatId = update?.message?.chat?.id ? String(update.message.chat.id) : null;
  const text = (update?.message?.text ?? "").trim();
  const username = update?.message?.chat?.username ?? null;

  if (!chatId || !text) {
    return NextResponse.json({ ok: true });
  }

  const admin = createAdminSupabaseClient();

  if (text.startsWith("/start")) {
    const parts = text.split(/\s+/);
    const token = parts[1];

    if (!token) {
      await sendTelegramMessage(
        chatId,
        [
          "👋 <b>Bem-vindo ao RadarPNCP!</b>",
          "",
          "Para conectar sua conta e receber alertas automáticos de licitações:",
          "1. Acesse seu painel no RadarPNCP",
          '2. Clique em <b>"Conectar Telegram"</b>',
          "3. Abra o link gerado por lá para vincular automaticamente.",
        ].join("\n")
      );
      return NextResponse.json({ ok: true });
    }

    const { data: profile, error } = await admin
      .from("profiles")
      .select("id, email, telegram_link_expires_at")
      .eq("telegram_link_token", token)
      .single();

    if (error || !profile) {
      await sendTelegramMessage(
        chatId,
        "❌ Link de conexão inválido ou já utilizado. Gere um novo link no painel do RadarPNCP."
      );
      return NextResponse.json({ ok: true });
    }

    if (
      profile.telegram_link_expires_at &&
      new Date(profile.telegram_link_expires_at).getTime() < Date.now()
    ) {
      await sendTelegramMessage(
        chatId,
        "⏰ Este link expirou. Volte ao painel do RadarPNCP e clique em 'Conectar Telegram' novamente."
      );
      return NextResponse.json({ ok: true });
    }

    await admin
      .from("profiles")
      .update({
        telegram_chat_id: chatId,
        telegram_username: username,
        telegram_link_token: null,
        telegram_link_expires_at: null,
        telegram_alerts_enabled: true,
      })
      .eq("id", profile.id);

    await sendTelegramMessage(
      chatId,
      [
        "✅ <b>Telegram conectado com sucesso!</b>",
        "",
        `Conta vinculada: <code>${profile.email}</code>`,
        "Sempre que novos editais compatíveis com seus filtros forem publicados no PNCP, você será avisado aqui.",
      ].join("\n")
    );

    return NextResponse.json({ ok: true });
  }

  if (text === "/status") {
    const { data: profile } = await admin
      .from("profiles")
      .select("email, plan, plan_expires_at")
      .eq("telegram_chat_id", chatId)
      .single();

    if (!profile) {
      await sendTelegramMessage(
        chatId,
        "ℹ️ Este chat ainda não está vinculado a nenhuma conta RadarPNCP."
      );
    } else {
      await sendTelegramMessage(
        chatId,
        [
          "📡 <b>Status do RadarPNCP</b>",
          `Conta: <code>${profile.email}</code>`,
          `Plano: <b>${profile.plan.toUpperCase()}</b>`,
        ].join("\n")
      );
    }

    return NextResponse.json({ ok: true });
  }

  await sendTelegramMessage(
    chatId,
    "Comandos disponíveis:\n/status — ver conta vinculada\n/start — conectar sua conta pelo painel"
  );

  return NextResponse.json({ ok: true });
}
