import { NextResponse } from "next/server";
import { z } from "zod";
import { PLAN_LIMITS } from "@/lib/constants";
import { isProActive } from "@/lib/mercadopago";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const updateSchema = z.object({
  is_active: z.boolean().optional(),
  name: z.string().trim().min(2).max(80).optional(),
  keywords: z.array(z.string().trim().min(2).max(50)).min(1).max(20).optional(),
  negative_keywords: z.array(z.string().trim().min(2).max(50)).max(20).optional(),
  ufs: z.array(z.string().trim().length(2).toUpperCase()).max(27).optional(),
  municipios: z.array(z.string().trim().min(2).max(60)).max(15).optional(),
  modalidades: z.array(z.number().int().positive()).min(1).max(10).optional(),
  min_value: z.number().nonnegative().nullable().optional(),
  max_value: z.number().nonnegative().nullable().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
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
  const parsed = updateSchema.safeParse(body);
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

  if (parsed.data.keywords && parsed.data.keywords.length > limits.maxKeywordsPerRule) {
    return NextResponse.json(
      {
        error: `Seu plano permite até ${limits.maxKeywordsPerRule} palavra(s)-chave por alerta.`,
        upgradeRequired: true,
      },
      { status: 403 }
    );
  }

  if (parsed.data.ufs && parsed.data.ufs.length > limits.maxUfsPerRule) {
    return NextResponse.json(
      {
        error: `Seu plano permite monitorar até ${limits.maxUfsPerRule} estado(s) por alerta.`,
        upgradeRequired: true,
      },
      { status: 403 }
    );
  }

  const updatePayload: Record<string, unknown> = { ...parsed.data };
  if (!limits.valueFilter) {
    delete updatePayload.min_value;
    delete updatePayload.max_value;
  }

  let { data, error } = await supabase
    .from("alert_rules")
    .update(updatePayload)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .single();

  if (error && error.message.includes("municipios")) {
    delete updatePayload.municipios;
    const retry = await supabase
      .from("alert_rules")
      .update(updatePayload)
      .eq("id", id)
      .eq("user_id", user.id)
      .select("*")
      .single();
    data = retry.data;
    error = retry.error;
  }

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ rule: data });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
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

  const { error } = await supabase
    .from("alert_rules")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
