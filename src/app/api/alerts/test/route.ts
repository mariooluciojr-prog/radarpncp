import { NextResponse } from "next/server";
import { z } from "zod";
import { matchEditalAgainstRule } from "@/lib/matcher";
import { fetchRecentEditaisBatch } from "@/lib/pncp";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { AlertRule } from "@/lib/types";

const testRuleSchema = z.object({
  keywords: z.array(z.string().trim().min(2).max(50)).min(1, "Informe ao menos 1 palavra-chave"),
  negative_keywords: z.array(z.string().trim()).optional().default([]),
  ufs: z.array(z.string().trim().length(2).toUpperCase()).optional().default([]),
  municipios: z.array(z.string().trim()).optional().default([]),
  modalidades: z.array(z.number().int().positive()).optional().default([6, 8]),
  min_value: z.number().nonnegative().nullable().optional().default(null),
  max_value: z.number().nonnegative().nullable().optional().default(null),
});

export async function POST(request: Request) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase não configurado." }, { status: 500 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = testRuleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Preencha ao menos 1 palavra-chave." },
      { status: 400 }
    );
  }

  try {
    const singleUf = parsed.data.ufs.length === 1 ? parsed.data.ufs[0] : undefined;
    const editais = await fetchRecentEditaisBatch({
      uf: singleUf,
      daysBack: 5,
      modalidades: parsed.data.modalidades.length > 0 ? parsed.data.modalidades : [6, 8],
      maxPagesPerModalidade: 2,
    });

    const draftRule: AlertRule = {
      id: "draft",
      user_id: user.id,
      name: "Teste",
      keywords: parsed.data.keywords,
      negative_keywords: parsed.data.negative_keywords,
      ufs: parsed.data.ufs,
      municipios: parsed.data.municipios,
      modalidades: parsed.data.modalidades,
      min_value: parsed.data.min_value,
      max_value: parsed.data.max_value,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const matched = editais
      .map((edital) => ({ edital, res: matchEditalAgainstRule(edital, draftRule) }))
      .filter((item) => item.res.matched);

    return NextResponse.json({
      totalAnalisado: editais.length,
      totalCompativel: matched.length,
      sample: matched.slice(0, 4).map((m) => ({
        ...m.edital,
        matched_keywords: m.res.matchedKeywords,
      })),
    });
  } catch {
    return NextResponse.json(
      { error: "Não foi possível consultar o PNCP agora. Tente novamente." },
      { status: 502 }
    );
  }
}
