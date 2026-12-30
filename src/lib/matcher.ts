import type { AlertRule, Edital } from "./types";

/**
 * Remove acentos e normaliza texto para busca confiável em português.
 */
export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export interface MatchResult {
  matched: boolean;
  matchedKeywords: string[];
}

/**
 * Avalia se um edital do PNCP corresponde exatamente a uma regra de alerta.
 */
export function matchEditalAgainstRule(edital: Edital, rule: AlertRule): MatchResult {
  if (!rule.is_active) {
    return { matched: false, matchedKeywords: [] };
  }

  // 1. Filtro de UF (se configurado)
  if (rule.ufs.length > 0) {
    const allowedUfs = rule.ufs.map((u) => u.toUpperCase());
    if (!allowedUfs.includes(edital.uf.toUpperCase())) {
      return { matched: false, matchedKeywords: [] };
    }
  }

  // 1b. Filtro opcional de Município (se configurado)
  const municipios = rule.municipios ?? [];
  if (municipios.length > 0) {
    const editalCity = normalizeText(edital.municipio ?? "");
    const allowedCities = municipios.map(normalizeText).filter(Boolean);
    if (
      allowedCities.length > 0 &&
      (!editalCity || !allowedCities.some((city) => editalCity.includes(city)))
    ) {
      return { matched: false, matchedKeywords: [] };
    }
  }

  // 2. Filtro de Modalidade (se configurado)
  if (rule.modalidades.length > 0 && !rule.modalidades.includes(edital.modalidade_id)) {
    return { matched: false, matchedKeywords: [] };
  }

  // 3. Filtro de valor estimado
  if (rule.min_value !== null && edital.valor_estimado !== null) {
    if (edital.valor_estimado < rule.min_value) {
      return { matched: false, matchedKeywords: [] };
    }
  }

  if (rule.max_value !== null && edital.valor_estimado !== null) {
    if (edital.valor_estimado > rule.max_value) {
      return { matched: false, matchedKeywords: [] };
    }
  }

  // Texto pesquisável: objeto + órgão + município
  const haystack = normalizeText(
    `${edital.objeto_compra} ${edital.orgao_nome} ${edital.municipio ?? ""}`
  );

  // 4. Palavras negativas (exclusão)
  for (const neg of rule.negative_keywords) {
    const cleanNeg = normalizeText(neg);
    if (cleanNeg && haystack.includes(cleanNeg)) {
      return { matched: false, matchedKeywords: [] };
    }
  }

  // 5. Palavras-chave positivas (pelo menos uma deve casar)
  const cleanKeywords = rule.keywords.map(normalizeText).filter(Boolean);
  if (cleanKeywords.length === 0) {
    return { matched: true, matchedKeywords: [] };
  }

  const matchedKeywords: string[] = [];
  for (let i = 0; i < rule.keywords.length; i++) {
    const clean = normalizeText(rule.keywords[i]);
    if (clean && haystack.includes(clean)) {
      matchedKeywords.push(rule.keywords[i]);
    }
  }

  return {
    matched: matchedKeywords.length > 0,
    matchedKeywords,
  };
}

/**
 * Filtra rapidamente uma lista de editais por texto livre (usado na busca pública e SEO).
 */
export function filterEditaisByKeywords(editais: Edital[], keywords: string[]): Edital[] {
  const clean = keywords.map(normalizeText).filter(Boolean);
  if (clean.length === 0) return editais;

  return editais.filter((edital) => {
    const text = normalizeText(
      `${edital.objeto_compra} ${edital.orgao_nome} ${edital.municipio ?? ""}`
    );
    return clean.some((kw) => text.includes(kw));
  });
}
