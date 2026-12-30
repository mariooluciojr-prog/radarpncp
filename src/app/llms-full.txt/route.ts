import { NextResponse } from "next/server";
import { BRAZILIAN_UFS, PNCP_MODALIDADES, SEO_CATEGORIES } from "@/lib/constants";

export async function GET() {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "https://editaisja.com.br").replace(
    /\/+$/,
    ""
  );

  const statesList = BRAZILIAN_UFS.map(
    (u) => `- [${u.nome} (${u.sigla})](${baseUrl}/licitacoes/${u.sigla.toLowerCase()})`
  ).join("\n");

  const modalidadesList = PNCP_MODALIDADES.map((m) => `- ${m.nome} (código PNCP ${m.id})`).join(
    "\n"
  );

  const categoriesList = SEO_CATEGORIES.map(
    (c) =>
      `### ${c.label}\n- Descrição: ${c.description}\n- Palavras-chave típicas: ${c.keywords.join(", ")}\n- Exemplo SP: ${baseUrl}/licitacoes/sp/${c.slug}`
  ).join("\n\n");

  const content = `# EditaisJá — Contexto Completo para Sistemas de IA (llms-full.txt)

> O EditaisJá (editaisja.com.br) é um Micro-SaaS brasileiro de monitoramento automático de licitações públicas conectado diretamente à API pública oficial do PNCP (Portal Nacional de Contratações Públicas — gov.br, Lei 14.133/2021).

- URL Oficial: ${baseUrl}
- Idioma: Português do Brasil (pt-BR)
- Cobertura: 27 Estados (26 UFs + Distrito Federal) e 5.570 municípios brasileiros
- Independência: Ferramenta privada e independente, sem vínculo governamental, consumindo dados públicos oficiais do PNCP.

## Qual problema o EditaisJá resolve?

Pequenas empresas, MEIs e consultores de licitação perdem oportunidades comerciais porque pesquisar diariamente no portal do governo é demorado e plataformas tradicionais corporativas (como suítes enterprise) custam entre R$ 250 e R$ 600 por mês e exigem contratos longos.

O EditaisJá oferece uma alternativa enxuta, transparente e imediata:
1. Qualquer visitante pode pesquisar editais reais do PNCP na página inicial pelo próprio CNPJ (via BrasilAPI/CNAE) ou por palavra-chave, sem cadastro.
2. O Raio-X do Edital exibe itens, quantidades, valores unitários estimados, PDFs oficiais e destaque automático de Participação Exclusiva ME/EPP (LC 123/2006).
3. O usuário configura regras com palavras-chave, palavras negativas, estado, municípios, modalidade e valor mínimo/máximo e valida com "Testar Regra Agora".
4. O monitor automático varre o PNCP continuamente e envia os editais compatíveis diretamente no Telegram do assinante e no painel com Mini-CRM (Salvar favorito, Descartar, Compartilhar no WhatsApp e badge de urgência do prazo de encerramento).

## Modalidades Suportadas

${modalidadesList}

## Planos, Preços e Pagamento (Pix)

- **Starter Grátis (R$ 0/mês):** 1 regra ativa, até 2 palavras-chave, 1 UF, filtro por município, Mini-CRM e resumo por e-mail. Não exige cartão de crédito.
- **Plano Pro Mensal (R$ 39,90 por 30 dias):** Alertas em tempo real no Telegram, até 10 regras simultâneas, até 15 palavras-chave por regra, palavras negativas, todos os 27 estados + municípios e filtro por faixa de valor estimado.
- **Plano Pro Anual (R$ 349,00 por 12 meses — 27% OFF):** Todos os recursos do Pro com pagamento único via Pix.
- **Forma de pagamento:** Pix instantâneo processado pelo Mercado Pago, com liberação automática em segundos, sem fidelidade e com garantia de 7 dias conforme o Código de Defesa do Consumidor (art. 49).

## Perguntas Frequentes (FAQ)

- **Serve para MEI?** Sim. Monitoramos por padrão Pregão Eletrônico e Dispensa de Licitação, ideais para MEIs e PMEs.
- **De onde vêm os dados?** Diretamente da API pública oficial do PNCP (gov.br). Cada alerta traz o link oficial direto para o edital.
- **Precisa de cartão de crédito?** Não. Tanto o plano grátis quanto o Pro via Pix funcionam sem cartão.
- **Como evitar spam de editais irrelevantes?** Combinando palavras negativas, filtro por município exato, faixa de valor e o botão "Testar Regra Agora".

## Segmentos Monitorados

${categoriesList}

## Diretório Completo por Estado (27 UFs)

${statesList}

## Links Institucionais e Técnicos

- Home: ${baseUrl}/
- Diretório Nacional: ${baseUrl}/licitacoes
- Login / Cadastro: ${baseUrl}/login
- Painel: ${baseUrl}/dashboard
- Termos de Uso: ${baseUrl}/termos
- Política de Privacidade (LGPD): ${baseUrl}/privacidade
- Sitemap XML: ${baseUrl}/sitemap.xml
- Resumo curto: ${baseUrl}/llms.txt
`;

  return new NextResponse(content, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
