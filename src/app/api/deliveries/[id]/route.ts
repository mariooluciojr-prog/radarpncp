import { NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const statusSchema = z.object({
  status: z.enum(["new", "saved", "dismissed"]),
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
  const parsed = statusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Status inválido." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("alert_deliveries")
    .update({ status: parsed.data.status })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id, status")
    .single();

  if (error) {
    return NextResponse.json(
      {
        error: error.message.includes("status")
          ? "Execute o SQL supabase/migration_v2_ux.sql no Supabase para habilitar Salvar/Descartar."
          : error.message,
      },
      { status: 500 }
    );
  }

  return NextResponse.json({ delivery: data });
}
