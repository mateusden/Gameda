import Link from "next/link";
import { BarChart3 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatHours } from "@/lib/library";
import { loadStats } from "@/lib/stats";

export default async function StatsSummary({
  userId,
  username,
}: {
  userId: string;
  username: string;
}) {
  const supabase = await createClient();
  const stats = await loadStats(supabase, userId);

  const items = [
    { label: "Horas este mês", value: formatHours(stats.monthMinutes) },
    { label: "Mais jogado", value: stats.topGames[0]?.title ?? "—" },
    {
      label: "Sequência",
      value: stats.streak === 1 ? "1 dia" : `${stats.streak} dias`,
    },
  ];

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-gameda-text flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-gameda-primary" />
          Estatísticas
        </h2>
        {stats.sessionCount > 0 && (
          <Link
            href={`/profile/${username}/stats`}
            className="text-sm font-medium text-gameda-primary hover:text-gameda-primary-dark transition-colors"
          >
            Ver mais →
          </Link>
        )}
      </div>

      {stats.sessionCount === 0 ? (
        <div className="border border-dashed border-gameda-brown/30 bg-gameda-surface px-5 py-9 text-center">
          <p className="gameda-kicker mb-2">Estatísticas / em construção</p>
          <p className="text-sm text-gameda-muted">Registre sessões para começar a acompanhar seu ritmo de jogo.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {items.map((item) => (
            <div
              key={item.label}
              className="bg-gameda-surface border border-gameda-border rounded-xl p-4 shadow-sm min-w-0"
            >
              <span className="block text-lg font-bold text-gameda-text truncate">{item.value}</span>
              <span className="text-xs text-gameda-muted font-medium">{item.label}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}