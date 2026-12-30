import { NextResponse } from "next/server";
import { filterEditaisByKeywords } from "@/lib/matcher";
import { fetchRecentEditaisBatch } from "@/lib/pncp";

export const revalidate = 600;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();
  const uf = (searchParams.get("uf") ?? "").trim().toUpperCase();
  const modalidadeParam = searchParams.get("modalidade");
  const minValueParam = searchParams.get("minValue");
  const maxValueParam = searchParams.get("maxValue");
  const sort = searchParams.get("sort") ?? "recent";
  const daysBack = Math.min(Math.max(Number(searchParams.get("days") ?? 5) || 5, 1), 15);

  const modalidades =
    modalidadeParam && Number(modalidadeParam) > 0 ? [Number(modalidadeParam)] : [6, 8];

  const minValue = minValueParam && !Number.isNaN(Number(minValueParam)) ? Number(minValueParam) : null;
  const maxValue = maxValueParam && !Number.isNaN(Number(maxValueParam)) ? Number(maxValueParam) : null;

  try {
    const editais = await fetchRecentEditaisBatch({
      uf: uf.length === 2 ? uf : undefined,
      daysBack,
      modalidades,
      maxPagesPerModalidade: 2,
    });

    const keywords = q
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    let filtered = keywords.length > 0 ? filterEditaisByKeywords(editais, keywords) : [...editais];

    if (minValue !== null) {
      filtered = filtered.filter(
        (e) => e.valor_estimado !== null && e.valor_estimado >= minValue
      );
    }

    if (maxValue !== null) {
      filtered = filtered.filter(
        (e) => e.valor_estimado !== null && e.valor_estimado <= maxValue
      );
    }

    const nowMs = Date.now();
    if (sort === "value_desc") {
      filtered.sort((a, b) => (b.valor_estimado ?? -1) - (a.valor_estimado ?? -1));
    } else if (sort === "value_asc") {
      filtered.sort(
        (a, b) =>
          (a.valor_estimado ?? Number.MAX_SAFE_INTEGER) -
          (b.valor_estimado ?? Number.MAX_SAFE_INTEGER)
      );
    } else if (sort === "deadline") {
      filtered.sort((a, b) => {
        const aTime = a.data_encerramento_proposta
          ? new Date(a.data_encerramento_proposta).getTime()
          : Number.MAX_SAFE_INTEGER;
        const bTime = b.data_encerramento_proposta
          ? new Date(b.data_encerramento_proposta).getTime()
          : Number.MAX_SAFE_INTEGER;

        const aFuture = aTime >= nowMs ? aTime : Number.MAX_SAFE_INTEGER - 1;
        const bFuture = bTime >= nowMs ? bTime : Number.MAX_SAFE_INTEGER - 1;
        return aFuture - bFuture;
      });
    } else {
      filtered.sort(
        (a, b) => new Date(b.data_publicacao).getTime() - new Date(a.data_publicacao).getTime()
      );
    }

    return NextResponse.json({
      totalColetado: editais.length,
      totalFiltrado: filtered.length,
      editais: filtered.slice(0, 30),
    });
  } catch (error) {
    console.error("[API /pncp/search]", error);
    return NextResponse.json(
      {
        error: "Não foi possível consultar a API do PNCP no momento. Tente novamente em instantes.",
        editais: [],
      },
      { status: 502 }
    );
  }
}
