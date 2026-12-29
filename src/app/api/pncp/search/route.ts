import { NextResponse } from "next/server";
import { filterEditaisByKeywords } from "@/lib/matcher";
import { fetchRecentEditaisBatch } from "@/lib/pncp";

export const revalidate = 600;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();
  const uf = (searchParams.get("uf") ?? "").trim().toUpperCase();
  const modalidadeParam = searchParams.get("modalidade");
  const daysBack = Math.min(Math.max(Number(searchParams.get("days") ?? 3) || 3, 1), 15);

  const modalidades =
    modalidadeParam && Number(modalidadeParam) > 0 ? [Number(modalidadeParam)] : [6, 8];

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

    const filtered = keywords.length > 0 ? filterEditaisByKeywords(editais, keywords) : editais;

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
