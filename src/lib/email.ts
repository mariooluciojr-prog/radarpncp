import { formatCurrencyBRL, formatDateBR } from "./constants";
import type { Edital } from "./types";

interface DigestItem {
  edital: Edital;
  ruleName: string;
  matchedKeywords: string[];
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Envia resumo de editais encontrados usando a API HTTP do Resend (plano gratuito: 3.000/mês).
 */
export async function sendEditaisDigestEmail(params: {
  to: string;
  userName?: string | null;
  items: DigestItem[];
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "EditaisJá <onboarding@resend.dev>";

  if (!apiKey || params.items.length === 0) {
    return false;
  }

  const cardsHtml = params.items
    .slice(0, 15)
    .map(({ edital, ruleName, matchedKeywords }) => {
      const local = edital.municipio ? `${edital.municipio}/${edital.uf}` : edital.uf;
      const objeto =
        edital.objeto_compra.length > 260
          ? `${edital.objeto_compra.slice(0, 257)}...`
          : edital.objeto_compra;

      return `
        <div style="border:1px solid #e2e8f0;border-radius:10px;padding:16px;margin-bottom:14px;background:#ffffff;">
          <div style="font-size:12px;color:#0f766e;font-weight:700;text-transform:uppercase;margin-bottom:6px;">
            Alerta: ${escapeHtml(ruleName)} • ${escapeHtml(edital.modalidade_nome)}
          </div>
          <div style="font-size:15px;font-weight:700;color:#0f172a;margin-bottom:6px;">
            ${escapeHtml(edital.orgao_nome)} (${escapeHtml(local)})
          </div>
          <p style="font-size:14px;color:#334155;line-height:1.5;margin:0 0 10px 0;">
            ${escapeHtml(objeto)}
          </p>
          <div style="font-size:13px;color:#475569;margin-bottom:12px;">
            <strong>Valor estimado:</strong> ${escapeHtml(formatCurrencyBRL(edital.valor_estimado))} &nbsp;|&nbsp;
            <strong>Publicado:</strong> ${formatDateBR(edital.data_publicacao)}
            ${
              matchedKeywords.length > 0
                ? `<br/><strong>Palavras-chave:</strong> ${escapeHtml(matchedKeywords.join(", "))}`
                : ""
            }
          </div>
          <a href="${edital.link_pncp}" style="display:inline-block;background:#0f766e;color:#ffffff;text-decoration:none;font-size:13px;font-weight:600;padding:8px 14px;border-radius:6px;">
            Abrir edital no PNCP →
          </a>
        </div>
      `;
    })
    .join("");

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "https://editaisja.com.br").replace(/\/+$/, "");
  const greeting = params.userName ? `Olá, ${escapeHtml(params.userName)}` : "Olá";

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;padding:20px;background:#f8fafc;">
      <div style="background:#0f172a;color:#ffffff;padding:20px 24px;border-radius:12px;margin-bottom:20px;">
        <div style="font-size:18px;font-weight:700;">📡 EditaisJá</div>
        <div style="font-size:14px;color:#cbd5e1;margin-top:4px;">
          ${greeting}! Encontramos <strong>${params.items.length}</strong> novo(s) edital(is) para os seus filtros.
        </div>
      </div>
      ${cardsHtml}
      <div style="text-align:center;font-size:12px;color:#64748b;margin-top:20px;">
        Gerencie seus filtros em <a href="${appUrl}/dashboard" style="color:#0f766e;">${appUrl}/dashboard</a>
      </div>
    </div>
  `;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [params.to],
      subject: `[EditaisJá] ${params.items.length} nova(s) licitação(ões) encontrada(s)`,
      html,
    }),
  });

  if (!res.ok) {
    const err = await res.text().catch(() => "");
    console.error(`[Resend] Falha no envio para ${params.to}: ${res.status} ${err}`);
    return false;
  }

  return true;
}

/**
 * Envia lembrete amigável de renovação via Pix quando o Plano Pro está a <= 3 dias de vencer.
 */
export async function sendRenewalReminderEmail(params: {
  to: string;
  userName?: string | null;
  daysLeft: number;
  expiresAt: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "EditaisJá <onboarding@resend.dev>";

  if (!apiKey) return false;

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "https://editaisja.com.br").replace(/\/+$/, "");
  const greeting = params.userName ? `Olá, ${escapeHtml(params.userName)}` : "Olá";
  const dayLabel = params.daysLeft <= 1 ? "amanhã" : `em ${params.daysLeft} dias`;

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;background:#f8fafc;">
      <div style="background:#070B14;color:#ffffff;padding:24px;border-radius:14px;">
        <div style="font-size:18px;font-weight:700;">📡 EditaisJá Pro</div>
        <h2 style="font-size:20px;margin:14px 0 8px 0;color:#ffffff;">
          ${greeting}, seu Plano Pro vence ${dayLabel}
        </h2>
        <p style="font-size:14px;color:#cbd5e1;line-height:1.6;margin:0 0 18px 0;">
          Como o pagamento é via Pix sem cobrança automática no cartão, estamos avisando antes
          (vencimento em <strong>${formatDateBR(params.expiresAt)}</strong>) para você não perder
          nenhum alerta de licitação no Telegram.
        </p>
        <a href="${appUrl}/dashboard#upgrade" style="display:inline-block;background:#10b981;color:#022c22;text-decoration:none;font-size:14px;font-weight:700;padding:12px 20px;border-radius:10px;">
          Renovar Plano Pro via Pix →
        </a>
      </div>
    </div>
  `;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [params.to],
      subject: `[EditaisJá] Seu Plano Pro vence ${dayLabel} — renove em 10s via Pix`,
      html,
    }),
  });

  return res.ok;
}
