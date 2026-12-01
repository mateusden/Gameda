import { Target } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import GoalForm from "@/components/goals/goal-form";

const TZ = "America/Sao_Paulo";

export default async function GoalCard({
  userId,
  isOwn,
}: {
  userId: string;
  isOwn: boolean;
}) {
  const supabase = await createClient();
  const year = Number(new Date().toLocaleDateString("sv-SE", { timeZone: TZ }).slice(0, 4));

  const [goalRes, doneRes] = await Promise.all([
    supabase.from("goals").select("target").eq("user_id", userId).eq("year", year).maybeSingle(),
    supabase
      .from("library_entries")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("completed_at", `${year}-01-01`),
  ]);

  const target = (goalRes.data?.target as number | undefined) ?? null;
  const done = doneRes.count ?? 0;

  // Quem não é o dono só vê se existe meta
  if (!target && !isOwn) return null;

  const percent = target ? Math.min(Math.round((done / target) * 100), 100) : 0;

  return (
    <section className="bg-gameda-surface border border-gameda-border rounded-xl p-5 shadow-sm space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-gameda-text flex items-center gap-2">
          <Target className="w-5 h-5 text-gameda-primary" />
          Meta de {year}
        </h2>
        {target && (
          <span className="text-sm font-semibold text-gameda-text">
            {done} de {target}
          </span>
        )}
      </div>

      {target ? (
        <>
          <div
            className="h-2.5 rounded-full bg-gameda-bg overflow-hidden"
            role="progressbar"
            aria-valuenow={done}
            aria-valuemin={0}
            aria-valuemax={target}
            aria-label={`${done} de ${target} jogos zerados em ${year}`}
          >
            <div className="h-full rounded-full bg-gameda-primary" style={{ width: `${percent}%` }} />
          </div>
          <p className="text-xs text-gameda-muted">
            {done >= target
              ? "Meta cumprida! 🎉"
              : `Faltam ${target - done} ${target - done === 1 ? "jogo" : "jogos"} para zerar este ano.`}
          </p>
        </>
      ) : (
        <p className="text-sm text-gameda-muted">
          Quantos jogos você quer zerar em {year}? Defina uma meta e acompanhe o progresso.
        </p>
      )}

      {isOwn && <GoalForm current={target} />}
    </section>
  );
}