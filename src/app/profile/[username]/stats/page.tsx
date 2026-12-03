import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import LoadingSpinner from "@/components/ui/loading-spinner";
import { createClient } from "@/lib/supabase/server";
import { formatHours } from "@/lib/library";
import { loadStats } from "@/lib/stats";

interface PageProps {
  params: Promise<{ username: string }>;
}

async function StatsContent({ params }: PageProps) {
  const { username } = await params;
  await connection();

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const viewerId = (claimsData?.claims?.sub as string | undefined) ?? null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, username, display_name, is_private, show_sessions")
    .eq("username", username)
    .maybeSingle();

  if (!profile) notFound();

  const isOwn = viewerId === profile.id;
  const canSee = isOwn || (!profile.is_private && profile.show_sessions);

  const header = (
    <div className="space-y-2">
      <Link
        href={`/profile/${profile.username}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-gameda-muted hover:text-gameda-primary transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />@{profile.username}
      </Link>
      <h1 className="text-3xl font-bold tracking-tight text-gameda-text">Estatísticas</h1>
    </div>
  );

  if (!canSee) {
    return (
      <div className="mx-auto max-w-3xl space-y-6 pb-12">
        {header}
        <div className="py-8 text-center bg-gameda-surface rounded-xl border border-dashed border-gameda-border flex items-center justify-center gap-2 text-sm text-gameda-muted">
          <Lock className="w-4 h-4" />
          {profile.display_name} não compartilha as sessões.
        </div>
      </div>
    );
  }

  const stats = await loadStats(supabase, profile.id);
  const maxMonth = Math.max(...stats.months.map((m) => m.minutes), 1);
  const maxGame = Math.max(...stats.topGames.map((g) => g.minutes), 1);
  const maxPlatform = Math.max(...stats.platforms.map((p) => p.minutes), 1);

  const cards = [
    { label: "Horas totais", value: formatHours(stats.totalMinutes) },
    { label: "Sessões", value: String(stats.sessionCount) },
    { label: "Sequência atual", value: stats.streak === 1 ? "1 dia" : `${stats.streak} dias` },
    { label: "Zerados este ano", value: String(stats.completedThisYear) },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-8 pb-12">
      {header}

      {stats.sessionCount === 0 ? (
        <div className="py-8 text-center bg-gameda-surface rounded-xl border border-dashed border-gameda-border text-sm text-gameda-muted">
          Nenhuma sessão registrada ainda.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {cards.map((c) => (
              <div
                key={c.label}
                className="bg-gameda-surface border border-gameda-border rounded-xl p-4 text-center shadow-sm"
              >
                <span className="block text-xl font-bold text-gameda-text">{c.value}</span>
                <span className="text-xs text-gameda-muted font-medium">{c.label}</span>
              </div>
            ))}
          </div>

          <section className="bg-gameda-surface border border-gameda-border rounded-xl p-5 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-gameda-text">Horas por mês</h2>
            <div className="flex items-end justify-between gap-3 h-40">
              {stats.months.map((m) => (
                <div key={m.key} className="flex flex-1 flex-col items-center justify-end gap-1 h-full">
                  <span className="text-xs text-gameda-muted">
                    {m.minutes > 0 ? formatHours(m.minutes) : ""}
                  </span>
                  <div
                    className="w-full rounded-t-md bg-gameda-primary"
                    style={{ height: `${Math.max((m.minutes / maxMonth) * 100, m.minutes > 0 ? 4 : 0)}%` }}
                  />
                  <span className="text-xs font-medium text-gameda-text capitalize">{m.label}</span>
                </div>
              ))}
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="bg-gameda-surface border border-gameda-border rounded-xl p-5 shadow-sm space-y-3">
              <h2 className="text-lg font-bold text-gameda-text">Jogos mais jogados</h2>
              {stats.topGames.map((g) => (
                <div key={g.slug} className="space-y-1">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <Link
                      href={`/game/${g.slug}`}
                      className="font-medium text-gameda-text hover:text-gameda-primary transition-colors truncate"
                    >
                      {g.title}
                    </Link>
                    <span className="text-gameda-muted shrink-0">{formatHours(g.minutes)}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-gameda-bg">
                    <div
                      className="h-full rounded-full bg-gameda-primary"
                      style={{ width: `${(g.minutes / maxGame) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </section>

            <section className="bg-gameda-surface border border-gameda-border rounded-xl p-5 shadow-sm space-y-3">
              <h2 className="text-lg font-bold text-gameda-text">Por plataforma</h2>
              {stats.platforms.map((p) => (
                <div key={p.name} className="space-y-1">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium text-gameda-text truncate">{p.name}</span>
                    <span className="text-gameda-muted shrink-0">{formatHours(p.minutes)}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-gameda-bg">
                    <div
                      className="h-full rounded-full bg-gameda-accent"
                      style={{ width: `${(p.minutes / maxPlatform) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </section>
          </div>
        </>
      )}
    </div>
  );
}

export default function StatsPage({ params }: PageProps) {
  return (
    <Suspense fallback={<LoadingSpinner text="Carregando estatísticas..." />}>
      <StatsContent params={params} />
    </Suspense>
  );
}