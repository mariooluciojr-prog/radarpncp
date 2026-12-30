import { NextResponse } from "next/server";
import { z } from "zod";
import { PLAN_LIMITS } from "@/lib/constants";
import { isProActive } from "@/lib/mercadopago";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const createAlertSchema = z.object({
  name: z.string().trim().min(2, "Informe um nome para o alerta").max(80),
  keywords: z
    .array(z.string().trim().min(2).max(50))
    .min(1, "Informe pelo menos 1 palavra-chave")
    .max(20),
  negative_keywords: z.array(z.string().trim().min(2).max(50)).max(20).optional().default([]),
  ufs: z.array(z.string().trim().length(2).toUpperCase()).max(27).optional().default([]),
  municipios: z.array(z.string().trim().min(2).max(60)).max(15).optional().default([]),
  modalidades: z.array(z.number().int().positive()).min(1).max(10).optional().default([6, 8]),
  min_value: z.number().nonnegative().nullable().optional().default(null),
  max_value: z.number().nonnegative().nullable().optional().default(null),
});

export async function GET() {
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

  const { data, error } = await supabase
    .from("alert_rules")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ rules: data ?? [] });
}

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

  const json = await request.json().catch(() => null);
  const parsed = createAlertSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
      { status: 400 }
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("plan, plan_expires_at")
    .eq("id", user.id)
    .single();

  const plan = isProActive(profile) ? "pro" : "free";
  const limits = PLAN_LIMITS[plan];

  const { count } = await supabase
    .from("alert_rules")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  if ((count ?? 0) >= limits.maxRules) {
    return NextResponse.json(
      {
        error: `Seu plano ${plan.toUpperCase()} permite até ${limits.maxRules} alerta(s). Faça upgrade para o Pro para criar até 10 alertas.`,
        upgradeRequired: true,
      },
      { status: 403 }
    );
  }

  if (parsed.data.keywords.length > limits.maxKeywordsPerRule) {
    return NextResponse.json(
      {
        error: `Seu plano permite até ${limits.maxKeywordsPerRule} palavra(s)-chave por alerta.`,
        upgradeRequired: true,
      },
      { status: 403 }
    );
  }

  if (parsed.data.ufs.length > limits.maxUfsPerRule) {
    return NextResponse.json(
      {
        error: `Seu plano permite monitorar até ${limits.maxUfsPerRule} estado(s) por alerta.`,
        upgradeRequired: true,
      },
      { status: 403 }
    );
  }

  const payload: Record<string, unknown> = {
    user_id: user.id,
    name: parsed.data.name,
    keywords: parsed.data.keywords,
    negative_keywords: parsed.data.negative_keywords,
    ufs: parsed.data.ufs,
    municipios: parsed.data.municipios,
    modalidades: parsed.data.modalidades,
    min_value: limits.valueFilter ? parsed.data.min_value : null,
    max_value: limits.valueFilter ? parsed.data.max_value : null,
  };

  let { data, error } = await supabase
    .from("alert_rules")
    .insert(payload)
    .select("*")
    .single();

  // Compatibilidade caso a migração v2 ainda não tenha sido rodada no Supabase
  if (error && error.message.includes("municipios")) {
    delete payload.municipios;
    const retry = await supabase.from("alert_rules").insert(payload).select("*").single();
    data = retry.data;
    error = retry.error;
  }

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ rule: data }, { status: 201 });
}
