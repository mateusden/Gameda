"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type GoalResult = { ok: true } | { ok: false; error: string };

const TZ = "America/Sao_Paulo";

export async function saveGoal(target: number): Promise<GoalResult> {
  if (!Number.isInteger(target) || target < 1 || target > 1000) {
    return { ok: false, error: "A meta precisa ser entre 1 e 1000 jogos." };
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = (data?.claims?.sub as string | undefined) ?? null;
  if (!userId) return { ok: false, error: "Entre na sua conta." };

  const year = Number(new Date().toLocaleDateString("sv-SE", { timeZone: TZ }).slice(0, 4));

  const { error } = await supabase
    .from("goals")
    .upsert(
      { user_id: userId, year, target, updated_at: new Date().toISOString() },
      { onConflict: "user_id,year" },
    );

  if (error) return { ok: false, error: "Não foi possível salvar a meta." };

  revalidatePath("/");
  revalidatePath("/profile/[username]", "page");
  return { ok: true };
}

export async function deleteGoal(): Promise<GoalResult> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = (data?.claims?.sub as string | undefined) ?? null;
  if (!userId) return { ok: false, error: "Entre na sua conta." };

  const year = Number(new Date().toLocaleDateString("sv-SE", { timeZone: TZ }).slice(0, 4));

  const { error } = await supabase.from("goals").delete().eq("user_id", userId).eq("year", year);
  if (error) return { ok: false, error: "Não foi possível remover a meta." };

  revalidatePath("/");
  revalidatePath("/profile/[username]", "page");
  return { ok: true };
}