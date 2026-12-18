import Link from "next/link";
import { connection } from "next/server";
import { CalendarDays } from "lucide-react";
import GameCover from "@/components/ui/game-cover";
import { getReleasesBetween } from "@/lib/igdb";

const DAY = 24 * 60 * 60;

// Segunda a domingo da semana atual, no fuso de São Paulo
function currentWeek() {
  const ymd = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Sao_Paulo",
  }).format(new Date());
  const today = new Date(`${ymd}T00:00:00Z`);
  const sinceMonday = (today.getUTCDay() + 6) % 7;
  const start = today.getTime() / 1000 - sinceMonday * DAY;
  return { start, end: start + 7 * DAY - 1 };
}

export default async function WeeklyReleases({ wide = false }: {wide?: boolean}) {
  await connection(); // usa a data atual: precisa ser dinâmico

  const { start, end } = currentWeek();
  const games = await getReleasesBetween(start, end, 6);
  if (games.length === 0) return null;

  const nowUnix = Date.now() / 1000;
  const sorted = [...games].sort(
    (a, b) => (a.releaseDate ?? 0) - (b.releaseDate ?? 0),
  );

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-bold text-gameda-text flex items-center gap-2">
        <CalendarDays className="w-5 h-5 text-gameda-primary" />
        Lançamentos da semana
      </h2>

            <div className={wide ? "grid grid-cols-1 sm:grid-cols-2 gap-2" : "space-y-1"}>
        {sorted.map((game) => {
          const released = (game.releaseDate ?? 0) <= nowUnix;
          const date = game.releaseDate
            ? new Date(game.releaseDate * 1000).toLocaleDateString("pt-BR", {
                weekday: "short",
                day: "2-digit",
                month: "2-digit",
                timeZone: "UTC",
              })
            : "";
          return (
            <Link
              key={game.slug}
              href={`/game/${game.slug}`}
              className="flex items-center gap-3 p-2 hover:bg-gameda-sage/50 rounded-lg transition-colors group"
            >
              <GameCover
                title={game.name}
                coverUrl={game.coverUrl}
                className="w-10 h-14 text-sm"
              />
              <div className="flex-1 min-w-0">
                <span className="font-medium text-gameda-text text-sm block group-hover:text-gameda-primary transition-colors truncate">
                  {game.name}
                </span>
                <span className="text-xs text-gameda-muted block truncate">
                  {date}
                  {game.platforms.length > 0 &&
                    ` · ${game.platforms.slice(0, 2).join(", ")}`}
                </span>
              </div>
              <span
                className={`text-xs font-semibold px-2 py-1 rounded-md ${
                  released
                    ? "text-gameda-primary bg-gameda-primary/10"
                    : "text-gameda-brown bg-gameda-accent/20"
                }`}
              >
                {released ? "Já saiu" : "Em breve"}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
