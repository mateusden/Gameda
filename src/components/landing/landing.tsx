import Link from "next/link";
import { Clock, Gamepad2, MessageSquare, Users } from "lucide-react";
import GameCover from "@/components/ui/game-cover";
import { getPopularGames } from "@/lib/igdb";
import { Suspense } from "react";
import WeeklyReleases from "@/components/home/weekly-releases";

const features = [
  {
    icon: Gamepad2,
    title: "Sua biblioteca, do seu jeito",
    text: "Organize o que você quer jogar, está jogando, zerou ou pausou. Um jogo, várias plataformas.",
  },
  {
    icon: Clock,
    title: "Registre cada sessão",
    text: "Anote quanto tempo jogou e como foi. No fim, você sabe de verdade quantas horas dedicou a cada jogo.",
  },
  {
    icon: MessageSquare,
    title: "Resenhas com contexto",
    text: "Cada resenha mostra quantas horas a pessoa tinha de jogo quando escreveu. Opinião com contexto.",
  },
  {
    icon: Users,
    title: "Veja o que seus amigos jogam",
    text: "Siga outros jogadores, curta e comente. Perfis públicos por padrão, com controle de privacidade.",
  },
];

export default async function Landing() {
  const popular = await getPopularGames(6);

  return (
    <div className="space-y-16 pb-12">
      {/* Hero */}
      <section className="bg-gameda-surface border border-gameda-border rounded-2xl px-6 py-12 sm:px-12 sm:py-16 shadow-sm text-center space-y-6">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-gameda-text max-w-3xl mx-auto">
          Tudo o que você joga, num só lugar.
        </h1>
        <p className="text-base sm:text-lg text-gameda-muted max-w-2xl mx-auto">
          O Gameda é a rede social para quem gosta de videogame: monte sua
          biblioteca, registre suas sessões, escreva resenhas e acompanhe seus
          amigos.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/login?modo=criar"
            className="bg-gameda-primary hover:bg-gameda-primary-dark active:scale-95 text-white px-6 py-3 rounded-xl font-medium transition-all shadow-sm"
          >
            Criar conta grátis
          </Link>
          <Link
            href="/explore"
            className="bg-gameda-bg hover:bg-gameda-sage/50 border border-gameda-border text-gameda-text px-6 py-3 rounded-xl font-medium transition-colors"
          >
            Explorar jogos
          </Link>
        </div>
      </section>

      {/* Funcionalidades */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {features.map(({ icon: Icon, title, text }) => (
          <div
            key={title}
            className="bg-gameda-surface border border-gameda-border rounded-xl p-6 shadow-sm space-y-2"
          >
            <Icon className="w-6 h-6 text-gameda-primary" />
            <h2 className="text-lg font-bold text-gameda-text">{title}</h2>
            <p className="text-sm text-gameda-muted leading-relaxed">{text}</p>
          </div>
        ))}
      </section>

      {/* Lançamentos da semana */}
      <Suspense fallback={null}>
        <WeeklyReleases />
      </Suspense>

      {/* Jogos populares */}
      {popular.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-gameda-text">
            Jogos que já estão no catálogo
          </h2>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {popular.map((game) => (
              <Link
                key={game.slug}
                href={`/game/${game.slug}`}
                title={game.name}
                className="block hover:opacity-90 transition-opacity"
              >
                <GameCover
                  title={game.name}
                  coverUrl={game.coverUrl}
                  className="w-full aspect-3/4 text-xl"
                />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Chamada final */}
      <section className="text-center space-y-3">
        <h2 className="text-2xl font-bold text-gameda-text">
          Pronto para começar a sua biblioteca?
        </h2>
        <Link
          href="/login?modo=criar"
          className="inline-block bg-gameda-primary hover:bg-gameda-primary-dark active:scale-95 text-white px-6 py-3 rounded-xl font-medium transition-all shadow-sm"
        >
          Criar conta grátis
        </Link>
        <p className="text-xs text-gameda-muted">
          Gratuito. Para maiores de 16 anos.
        </p>
      </section>
    </div>
  );
}
