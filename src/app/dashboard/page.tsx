import { redirect } from "next/navigation";
import { DashboardClient } from "@/components/DashboardClient";
import { Navbar } from "@/components/Navbar";
import { isProActive } from "@/lib/mercadopago";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { AlertDeliveryWithEdital, AlertRule, UserProfile } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return (
      <div className="min-h-screen bg-[#F6F5F0]">
        <Navbar variant="light" />
        <main className="mx-auto max-w-2xl px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Configure o Supabase</h1>
          <p className="mt-2 text-sm text-slate-600">
            Copie <code>.env.example</code> para <code>.env.local</code> e preencha suas chaves do
            Supabase para habilitar autenticação e banco de dados.
          </p>
        </main>
      </div>
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard");
  }

  const [{ data: profileData }, { data: rulesData }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase
      .from("alert_rules")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  // Busca deliveries com coluna `status` (fallback gracioso caso migration_v2 ainda não tenha rodado)
  const deliveriesWithStatus = await supabase
    .from("alert_deliveries")
    .select(
      "id, rule_id, numero_controle_pncp, channel, matched_keywords, status, sent_at, editais(*)"
    )
    .eq("user_id", user.id)
    .eq("channel", "dashboard")
    .order("sent_at", { ascending: false })
    .limit(60);

  let initialDeliveries: AlertDeliveryWithEdital[] = [];
  if (deliveriesWithStatus.error && deliveriesWithStatus.error.message.includes("status")) {
    const fallback = await supabase
      .from("alert_deliveries")
      .select("id, rule_id, numero_controle_pncp, channel, matched_keywords, sent_at, editais(*)")
      .eq("user_id", user.id)
      .eq("channel", "dashboard")
      .order("sent_at", { ascending: false })
      .limit(60);
    initialDeliveries = (fallback.data ?? []) as unknown as AlertDeliveryWithEdital[];
  } else {
    initialDeliveries = (deliveriesWithStatus.data ?? []) as unknown as AlertDeliveryWithEdital[];
  }

  const profile: UserProfile = (profileData as UserProfile | null) ?? {
    id: user.id,
    email: user.email ?? "",
    full_name: (user.user_metadata?.full_name as string | undefined) ?? null,
    plan: "free",
    plan_expires_at: null,
    telegram_chat_id: null,
    telegram_username: null,
    telegram_link_token: null,
    telegram_link_expires_at: null,
    email_alerts_enabled: true,
    telegram_alerts_enabled: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  return (
    <div className="min-h-screen bg-[#F6F5F0]">
      <Navbar isAuthenticated variant="light" />
      <DashboardClient
        profile={profile}
        isPro={isProActive(profile)}
        initialRules={(rulesData ?? []) as AlertRule[]}
        initialDeliveries={initialDeliveries}
      />
    </div>
  );
}
