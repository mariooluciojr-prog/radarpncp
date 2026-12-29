import { formatCurrencyBRL, formatDateBR } from "./constants";
import type { Edital } from "./types";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function sendTelegramMessage(chatId: string, htmlText: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    console.warn("[Telegram] TELEGRAM_BOT_TOKEN não configurado.");
    return false;
  }

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: htmlText,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
  });

  if (!res.ok) {
    const err = await res.text().catch(() => "");
    console.error(`[Telegram] Erro ao enviar mensagem para ${chatId}: ${res.status} ${err}`);
    return false;
  }

  return true;
}

export function formatEditalTelegramMessage(
  edital: Edital,
  ruleName: string,
  matchedKeywords: string[]
): string {
  const objetoCurto =
    edital.objeto_compra.length > 320
      ? `${edital.objeto_compra.slice(0, 317)}...`
      : edital.objeto_compra;

  const local = edital.municipio ? `${edital.municipio}/${edital.uf}` : edital.uf;
  const tags =
    matchedKeywords.length > 0
      ? `\n🏷 <b>Palavras-chave:</b> ${escapeHtml(matchedKeywords.join(", "))}`
      : "";

  const encerramento = edital.data_encerramento_proposta
    ? `\n⏰ <b>Encerramento:</b> ${formatDateBR(edital.data_encerramento_proposta)}`
    : "";

  return [
    `🚨 <b>Novo Edital Encontrado — ${escapeHtml(ruleName)}</b>`,
    ``,
    `🏛 <b>Órgão:</b> ${escapeHtml(edital.orgao_nome)}`,
    `📍 <b>Local:</b> ${escapeHtml(local)}`,
    `📋 <b>Modalidade:</b> ${escapeHtml(edital.modalidade_nome)}`,
    `💰 <b>Valor estimado:</b> ${escapeHtml(formatCurrencyBRL(edital.valor_estimado))}`,
    `📅 <b>Publicado em:</b> ${formatDateBR(edital.data_publicacao)}${encerramento}${tags}`,
    ``,
    `📝 <b>Objeto:</b>`,
    escapeHtml(objetoCurto),
    ``,
    `🔗 <a href="${edital.link_pncp}">Abrir Edital no PNCP</a>`,
  ].join("\n");
}
