import { NextResponse } from "next/server";
import { formatDateBR } from "@/lib/constants";
import { sendEditaisDigestEmail, sendRenewalReminderEmail } from "@/lib/email";
import { matchEditalAgainstRule } from "@/lib/matcher";
import { isProActive } from "@/lib/mercadopago";
import { fetchRecentEditaisBatch } from "@/lib/pncp";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { formatEditalTelegramMessage, sendTelegramMessage } from "@/lib/telegram";
import type { AlertRule, Edital, UserProfile } from "@/lib/types";

export const maxDuration = 60;

interface AlertRuleWithProfile extends AlertRule {
  profiles: UserProfile | null;
}

function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const authHeader = request.headers.get("authorization");
  return authHeader === `Bearer ${secret}`;
}

async function runSync(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const admin = createAdminSupabaseClient();

  try {
    // 1. Coleta editais recentes de Pregão Eletrônico (6) e Dispensa (8) na API oficial do PNCP
    const editais = await fetchRecentEditaisBatch({
      daysBack: 2,
      modalidades: [6, 8],
      maxPagesPerModalidade: 3,
    });

    if (editais.length === 0) {
      return NextResponse.json({
        ok: true,
        fetched: 0,
        saved: 0,
        telegramSent: 0,
        emailsSent: 0,
      });
    }

    // 2. Faz upsert no PostgreSQL (alimenta também as páginas de SEO programático)
    const rowsToUpsert = editais.map((e) => ({
      numero_controle_pncp: e.numero_controle_pncp,
      orgao_cnpj: e.orgao_cnpj,
      orgao_nome: e.orgao_nome,
      unidade_nome: e.unidade_nome,
      uf: e.uf,
      municipio: e.municipio,
      objeto_compra: e.objeto_compra,
      modalidade_id: e.modalidade_id,
      modalidade_nome: e.modalidade_nome,
      valor_estimado: e.valor_estimado,
      data_publicacao: e.data_publicacao,
      data_abertura_proposta: e.data_abertura_proposta,
      data_encerramento_proposta: e.data_encerramento_proposta,
      link_pncp: e.link_pncp,
      link_sistema_origem: e.link_sistema_origem,
    }));

    const { error: upsertError } = await admin
      .from("editais")
      .upsert(rowsToUpsert, { onConflict: "numero_controle_pncp" });

    if (upsertError) {
      throw new Error(`Erro ao salvar editais: ${upsertError.message}`);
    }

    // 3. Carrega todas as regras ativas com os dados do usuário
    const { data: rulesData, error: rulesError } = await admin
      .from("alert_rules")
      .select("*, profiles(*)")
      .eq("is_active", true);

    if (rulesError) {
      throw new Error(`Erro ao ler regras: ${rulesError.message}`);
    }

    const rules = (rulesData ?? []) as unknown as AlertRuleWithProfile[];

    // 4. Carrega entregas já realizadas para este lote de editais (deduplicação)
    const pncpIds = editais.map((e) => e.numero_controle_pncp);
    const { data: existingDeliveries } = await admin
      .from("alert_deliveries")
      .select("user_id, numero_controle_pncp, channel")
      .in("numero_controle_pncp", pncpIds);

    const deliveredSet = new Set(
      (existingDeliveries ?? []).map(
        (d) => `${d.user_id}:${d.numero_controle_pncp}:${d.channel}`
      )
    );

    let telegramSent = 0;
    let emailsSent = 0;
    let dashboardMatches = 0;

    // Agrupa matches por usuário para enviar 1 único e-mail consolidado por execução
    const emailDigestByUser = new Map<
      string,
      {
        profile: UserProfile;
        items: Array<{ edital: Edital; rule: AlertRule; matchedKeywords: string[] }>;
      }
    >();

    for (const rule of rules) {
      const profile = rule.profiles;
      if (!profile) continue;

      const userIsPro = isProActive(profile);

      for (const edital of editais) {
        const result = matchEditalAgainstRule(edital, rule);
        if (!result.matched) continue;

        // A) Registra no feed do painel do usuário (Grátis e Pro)
        const dashKey = `${profile.id}:${edital.numero_controle_pncp}:dashboard`;
        if (!deliveredSet.has(dashKey)) {
          await admin.from("alert_deliveries").insert({
            user_id: profile.id,
            rule_id: rule.id,
            numero_controle_pncp: edital.numero_controle_pncp,
            channel: "dashboard",
            matched_keywords: result.matchedKeywords,
          });
          deliveredSet.add(dashKey);
          dashboardMatches++;
        }

        // B) Envio em tempo real no Telegram (exclusivo Plano Pro)
        const tgKey = `${profile.id}:${edital.numero_controle_pncp}:telegram`;
        if (
          userIsPro &&
          profile.telegram_alerts_enabled &&
          profile.telegram_chat_id &&
          !deliveredSet.has(tgKey)
        ) {
          const msg = formatEditalTelegramMessage(edital, rule.name, result.matchedKeywords);
          const ok = await sendTelegramMessage(profile.telegram_chat_id, msg);
          if (ok) {
            await admin.from("alert_deliveries").insert({
              user_id: profile.id,
              rule_id: rule.id,
              numero_controle_pncp: edital.numero_controle_pncp,
              channel: "telegram",
              matched_keywords: result.matchedKeywords,
            });
            deliveredSet.add(tgKey);
            telegramSent++;
          }
        }

        // C) Acumula para digest de E-mail (Grátis e Pro, respeitando dedup)
        const emailKey = `${profile.id}:${edital.numero_controle_pncp}:email`;
        if (profile.email_alerts_enabled && profile.email && !deliveredSet.has(emailKey)) {
          const entry = emailDigestByUser.get(profile.id) ?? { profile, items: [] };
          entry.items.push({ edital, rule, matchedKeywords: result.matchedKeywords });
          emailDigestByUser.set(profile.id, entry);
          deliveredSet.add(emailKey);
        }
      }
    }

    // 5. Dispara os resumos por E-mail via Resend
    for (const [, { profile, items }] of emailDigestByUser.entries()) {
      const ok = await sendEditaisDigestEmail({
        to: profile.email,
        userName: profile.full_name,
        items: items.map((i) => ({
          edital: i.edital,
          ruleName: i.rule.name,
          matchedKeywords: i.matchedKeywords,
        })),
      });

      if (ok) {
        emailsSent++;
        const deliveryRows = items.map((i) => ({
          user_id: profile.id,
          rule_id: i.rule.id,
          numero_controle_pncp: i.edital.numero_controle_pncp,
          channel: "email" as const,
          matched_keywords: i.matchedKeywords,
        }));
        await admin
          .from("alert_deliveries")
          .upsert(deliveryRows, { onConflict: "user_id,numero_controle_pncp,channel" });
      }
    }

    // 6. Lembrete automático de renovação Pro (<= 3 dias antes de vencer, sem duplicidade)
    let renewalRemindersSent = 0;
    const nowIso = new Date().toISOString();
    const inThreeDaysIso = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "https://editaisja.com.br").replace(/\/+$/, "");

    const expiringQuery = await admin
      .from("profiles")
      .select("id, email, full_name, plan_expires_at, telegram_chat_id, renewal_reminder_sent_for")
      .eq("plan", "pro")
      .gt("plan_expires_at", nowIso)
      .lte("plan_expires_at", inThreeDaysIso);

    if (!expiringQuery.error && expiringQuery.data) {
      for (const prof of expiringQuery.data) {
        if (!prof.plan_expires_at) continue;
        if (prof.renewal_reminder_sent_for === prof.plan_expires_at) continue;

        const daysLeft = Math.max(
          1,
          Math.ceil(
            (new Date(prof.plan_expires_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
          )
        );
        const dayText = daysLeft === 1 ? "amanhã" : `em ${daysLeft} dias`;

        let sentAny = false;

        if (prof.telegram_chat_id) {
          const okTg = await sendTelegramMessage(
            prof.telegram_chat_id,
            [
              `⏳ <b>Seu Plano EditaisJá Pro vence ${dayText} (${formatDateBR(prof.plan_expires_at)})</b>`,
              "",
              "Como o pagamento é via Pix (sem cobrança surpresa no cartão), avisamos antes para seus alertas em tempo real não pararem.",
              "",
              `🔗 <a href="${appUrl}/dashboard#upgrade">Renovar Plano Pro via Pix em 10 segundos</a>`,
            ].join("\n")
          );
          if (okTg) sentAny = true;
        }

        if (prof.email) {
          const okEmail = await sendRenewalReminderEmail({
            to: prof.email,
            userName: prof.full_name,
            daysLeft,
            expiresAt: prof.plan_expires_at,
          });
          if (okEmail) sentAny = true;
        }

        if (sentAny) {
          await admin
            .from("profiles")
            .update({ renewal_reminder_sent_for: prof.plan_expires_at })
            .eq("id", prof.id);
          renewalRemindersSent++;
        }
      }
    }

    return NextResponse.json({
      ok: true,
      fetched: editais.length,
      rulesEvaluated: rules.length,
      dashboardMatches,
      telegramSent,
      emailsSent,
      renewalRemindersSent,
      executedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[CRON /api/cron/sync-pncp]", error);
    const message = error instanceof Error ? error.message : "Erro interno no cron";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  return runSync(request);
}

export async function GET(request: Request) {
  return runSync(request);
}
