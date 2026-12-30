import { NextResponse } from "next/server";
import { SEO_CATEGORIES } from "@/lib/constants";

export async function GET() {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "https://radarpncp-xi.vercel.app").replace(
    /\/+$/,
    ""
  );

  const categoryLines = SEO_CATEGORIES.map(
    (cat) => `- [${cat.label}](${baseUrl}/licitacoes/sp/${cat.slug}): ${cat.description}`
  ).join("\n");

  const content = `# RadarPNCP

> Plataforma brasileira de monitoramento automático de licitações públicas integrada à API oficial do PNCP (Portal Nacional de Contratações Públicas — Lei 14.133/2021). Filtra pregões eletrônicos e dispensas de licitação por palavras-chave, palavras negativas, estado, município e faixa de valor, enviando alertas instantâneos no Telegram e por e-mail.

- Website: ${baseUrl}
- Primary Language: pt-BR
- Público-alvo: MEIs, microempresas (ME), pequenas empresas (EPP), distribuidoras e consultores de licitação no Brasil.
- Fonte de dados: API pública oficial do PNCP (pncp.gov.br).

## Planos e Preços

- [Plano Starter Grátis (R$ 0/mês)](${baseUrl}/#precos): 1 regra de monitoramento, até 2 palavras-chave, 1 estado (UF), filtro por município, Mini-CRM de editais e resumo por e-mail. Sem cartão de crédito.
- [Plano Pro Mensal (R$ 39,90/mês via Pix)](${baseUrl}/#precos): Alertas instantâneos no Telegram, até 10 regras simultâneas, até 15 palavras-chave por regra, palavras negativas, todos os 27 estados + municípios e filtro por valor estimado.
- [Plano Pro Anual (R$ 349,00/ano via Pix — 27% OFF)](${baseUrl}/#precos): Todos os recursos do Plano Pro por 12 meses, sem cobrança recorrente em cartão de crédito.

## Páginas Principais

- [Página Inicial e Busca ao Vivo PNCP](${baseUrl}/): Explorador gratuito ao vivo com filtros de modalidade, valor e ordenação.
- [Diretório Nacional de Licitações (27 Estados)](${baseUrl}/licitacoes): Consulta aberta por estado e categoria.
- [Painel do Assinante](${baseUrl}/dashboard): Criação/edição de alertas, teste instantâneo de regras, conexão com Telegram e Mini-CRM.
- [Login e Cadastro Grátis](${baseUrl}/login): Acesso ou criação de conta gratuita em menos de 1 minuto.
- [Termos de Uso](${baseUrl}/termos): Regras de uso, independência institucional e garantia de 7 dias (CDC).
- [Política de Privacidade (LGPD)](${baseUrl}/privacidade): Tratamento de dados conforme a Lei 13.709/2018.

## Segmentos Monitorados (Exemplos)

${categoryLines}

## Optional

- [Documentação Completa para LLMs](/llms-full.txt): ${baseUrl}/llms-full.txt
- [Mapa do Site XML](/sitemap.xml): ${baseUrl}/sitemap.xml
`;

  return new NextResponse(content, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
