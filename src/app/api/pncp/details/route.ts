import { NextResponse } from "next/server";
import { fetchPncpEditalDetails, parsePncpPurchaseCoords } from "@/lib/pncp";

export const revalidate = 3600;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const link = searchParams.get("link");
  const pncpId = searchParams.get("pncpId");
  const cnpj = searchParams.get("cnpj");
  const ano = searchParams.get("ano");
  const seq = searchParams.get("seq");

  const coords =
    cnpj && ano && seq
      ? { cnpj: cnpj.replace(/\D/g, ""), ano: Number(ano), sequencial: Number(seq) }
      : parsePncpPurchaseCoords(link, pncpId);

  if (!coords || coords.cnpj.length !== 14 || !coords.ano || !coords.sequencial) {
    return NextResponse.json(
      { error: "Identificador PNCP inválido para carregar o Raio-X." },
      { status: 400 }
    );
  }

  try {
    const details = await fetchPncpEditalDetails(coords);
    return NextResponse.json(details);
  } catch (error) {
    console.error("[API /pncp/details]", error);
    return NextResponse.json(
      { error: "Não foi possível carregar os itens deste edital no PNCP agora." },
      { status: 502 }
    );
  }
}
