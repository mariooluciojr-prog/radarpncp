import { NextResponse } from "next/server";
import { cleanCnpj, isValidCnpj, lookupCnpjProfile } from "@/lib/cnpj";

export const revalidate = 86400;

export async function GET(
  _request: Request,
  context: { params: Promise<{ cnpj: string }> }
) {
  const { cnpj: rawCnpj } = await context.params;
  const cnpj = cleanCnpj(rawCnpj);

  if (!isValidCnpj(cnpj)) {
    return NextResponse.json(
      { error: "CNPJ inválido. Informe os 14 dígitos corretos." },
      { status: 400 }
    );
  }

  const profile = await lookupCnpjProfile(cnpj);
  if (!profile) {
    return NextResponse.json(
      { error: "Não foi possível consultar este CNPJ na Receita Federal no momento." },
      { status: 404 }
    );
  }

  return NextResponse.json({ profile });
}
