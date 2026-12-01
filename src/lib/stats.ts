import type { SupabaseClient } from "@supabase/supabase-js";

interface Row {
  played_on: string;
  duration_minutes: number;
  library_platforms: {
    platform: string;
    library_entries: { games: { slug: string; title: string } | null } | null;
  } | null;
}

export interface Stats {
  sessionCount: number;
  totalMinutes: number;
  monthMinutes: number;
  streak: number;
  completedThisYear: number;
  topGames: { slug: string; title: string; minutes: number }[];
  platforms: { name: string; minutes: number }[];
  months: { key: string; label: string; minutes: number }[];
}

const TZ = "America/Sao_Paulo";

function addDays(iso: string, n: number) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export async function loadStats(supabase: SupabaseClient, userId: string): Promise<Stats> {
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: TZ });
  const year = today.slice(0, 4);

  const [sessionsRes, completedRes] = await Promise.all([
    supabase
      .from("sessions")
      .select(
        "played_on, duration_minutes, library_platforms(platform, library_entries(games(slug, title)))",
      )
      .eq("user_id", userId)
      .order("played_on", { ascending: false })
      .limit(1000), // limite padrão da API; cobre as 1000 sessões mais recentes
    supabase
      .from("library_entries")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("completed_at", `${year}-01-01`),
  ]);

  const rows = (sessionsRes.data ?? []) as unknown as Row[];

  let totalMinutes = 0;
  const byGame = new Map<string, { slug: string; title: string; minutes: number }>();
  const byPlatform = new Map<string, number>();
  const byMonth = new Map<string, number>();
  const days = new Set<string>();

  for (const r of rows) {
    totalMinutes += r.duration_minutes;
    days.add(r.played_on);
    byMonth.set(r.played_on.slice(0, 7), (byMonth.get(r.played_on.slice(0, 7)) ?? 0) + r.duration_minutes);

    const platform = r.library_platforms?.platform;
    if (platform) byPlatform.set(platform, (byPlatform.get(platform) ?? 0) + r.duration_minutes);

    const game = r.library_platforms?.library_entries?.games;
    if (game) {
      const cur = byGame.get(game.slug) ?? { ...game, minutes: 0 };
      cur.minutes += r.duration_minutes;
      byGame.set(game.slug, cur);
    }
  }

  // Sequência atual: dias seguidos até hoje (ou até ontem, se hoje ainda não teve sessão)
  let cursor = days.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  // Últimos 6 meses
  const [ty, tm] = today.split("-").map(Number);
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(Date.UTC(ty, tm - 1 - (5 - i), 1));
    const key = d.toISOString().slice(0, 7);
    return {
      key,
      label: d.toLocaleDateString("pt-BR", { month: "short", timeZone: "UTC" }).replace(".", ""),
      minutes: byMonth.get(key) ?? 0,
    };
  });

  return {
    sessionCount: rows.length,
    totalMinutes,
    monthMinutes: byMonth.get(today.slice(0, 7)) ?? 0,
    streak,
    completedThisYear: completedRes.count ?? 0,
    topGames: [...byGame.values()].sort((a, b) => b.minutes - a.minutes).slice(0, 5),
    platforms: [...byPlatform.entries()]
      .map(([name, minutes]) => ({ name, minutes }))
      .sort((a, b) => b.minutes - a.minutes),
    months,
  };
}