import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Clock3, Gamepad2, MessageSquare, Users } from "lucide-react";
import GameCover from "@/components/ui/game-cover";
import { getPopularGames } from "@/lib/igdb";
import { Suspense } from "react";
import WeeklyReleases from "@/components/home/weekly-releases";

const features = [
  { number: "01", icon: Gamepad2, title: "Sua biblioteca", text: "Tudo o que você quer jogar, está jogando ou já deixou para trás. Organizado do seu jeito." },
  { number: "02", icon: Clock3, title: "Suas sessões", text: "Registre o tempo, acompanhe sua jornada e veja quanto de cada jogo faz parte da sua história." },
  { number: "03", icon: MessageSquare, title: "Suas opiniões", text: "Escreva resenhas com contexto: suas horas de jogo também contam uma história." },
  { number: "04", icon: Users, title: "Sua comunidade", text: "Encontre jogadores, acompanhe descobertas e veja o que anda movimentando as bibliotecas." },
];

export default async function Landing() {
  const popular = await getPopularGames(6);

  return (
    <div className="space-y-20 pb-16 sm:space-y-28">
      <section className="relative isolate overflow-hidden border border-gameda-brown/20 bg-gameda-surface">
        <div className="absolute inset-y-0 right-0 -z-10 hidden w-[42%] bg-gameda-sage/65 md:block" />
        <div className="absolute -right-16 -top-20 -z-10 h-72 w-72 rounded-full border-[1px] border-gameda-primary/20 md:right-[8%] md:top-10 md:h-96 md:w-96" />
        <div className="absolute right-[14%] top-24 -z-10 hidden h-56 w-56 rotate-12 border border-gameda-accent/40 md:block" />
        <div className="grid min-h-[490px] md:grid-cols-[1.15fr_0.85fr]">
          <div className="flex flex-col items-start justify-center px-6 py-14 sm:px-12 sm:py-20 lg:px-16">
            <p className="gameda-kicker mb-6 flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-gameda-accent" />
              Um lugar para quem joga
            </p>
            <h1 className="gameda-display max-w-3xl text-5xl text-gameda-text sm:text-6xl lg:text-7xl">
              Jogos fazem parte da <span className="text-gameda-primary">sua história.</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-relaxed text-gameda-muted sm:text-lg">
              Guarde o que jogou, registre suas sessões, escreva sobre suas experiências e descubra o que outras pessoas estão jogando.
            </p>
            <div className="mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link href="/login?modo=criar" className="group inline-flex items-center justify-center gap-3 bg-gameda-primary px-6 py-3.5 font-semibold text-[#F5F0E6] transition-colors hover:bg-gameda-primary-dark">
                Criar conta grátis <ArrowUpRight size={18} />
              </Link>
              <Link href="/explore" className="inline-flex items-center justify-center gap-3 border border-gameda-brown/30 px-6 py-3.5 font-semibold text-gameda-text transition-colors hover:bg-gameda-bg">
                Explorar jogos <ArrowDownRight size={18} />
              </Link>
            </div>
            <p className="mt-7 text-xs text-gameda-muted">Gratuito. Para maiores de 16 anos.</p>
          </div>
          <div className="relative hidden min-h-[490px] items-center justify-center overflow-hidden md:flex">
            <div className="absolute left-10 top-10 rotate-[-8deg] border border-gameda-brown/20 bg-gameda-bg p-2 shadow-xl">
              <div className="h-52 w-36 bg-[#D97942] p-3 text-[#343A35]">
                <span className="text-[9px] font-bold uppercase tracking-[0.2em]">Play / Record / Repeat</span>
                <div className="mt-14 text-4xl font-bold leading-[0.85]">YOUR<br/>NEXT<br/>WORLD.</div>
                <div className="mt-3 h-1 w-10 bg-gameda-text" />
              </div>
            </div>
            <div className="absolute right-12 top-16 rotate-[7deg] border border-gameda-brown/20 bg-gameda-surface p-2 shadow-xl">
              <div className="flex h-44 w-32 flex-col justify-between bg-gameda-primary p-3 text-[#F5F0E6]">
                <span className="text-[9px] uppercase tracking-[0.18em]">Gameda archive</span>
                <span className="text-3xl font-bold leading-none">PLAY<br/>YOUR<br/>WAY.</span>
                <span className="text-[9px]">EST. 2026</span>
              </div>
            </div>
            <div className="absolute bottom-12 left-[22%] rotate-[4deg] border border-gameda-brown/20 bg-gameda-surface p-2 shadow-xl">
              <div className="flex h-48 w-36 flex-col justify-between bg-gameda-brown p-3 text-[#F5F0E6]">
                <span className="text-[9px] uppercase tracking-[0.18em]">A personal collection</span>
                <span className="text-4xl font-bold leading-[0.85]">KEEP<br/>THE<br/>MOMENT.</span>
                <span className="text-[9px] text-[#E8A06C]">GAMEDA / 001</span>
              </div>
            </div>
            <span className="absolute bottom-8 right-8 gameda-kicker">Your games. Your pace.</span>
            <span className="absolute left-8 top-1/2 -translate-y-1/2 text-xs font-bold tracking-[0.25em] text-gameda-primary [writing-mode:vertical-rl]">A PLAYER'S JOURNAL</span>
          </div>
        </div>
      </section>

      <section className="grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="gameda-kicker">O que é o Gameda</p>
          <h2 className="gameda-display mt-4 text-4xl text-gameda-text sm:text-5xl">Mais do que uma lista de jogos.</h2>
          <p className="mt-5 max-w-md leading-relaxed text-gameda-muted">Um espaço para acompanhar sua relação com os jogos — do primeiro contato até aquela história que fica com você.</p>
          <div className="mt-8 h-1 w-20 bg-gameda-accent" />
        </div>
        <div className="grid sm:grid-cols-2">
          {features.map(({ number, icon: Icon, title, text }, index) => (
            <article key={number} className={`border-t border-gameda-brown/25 py-7 sm:p-7 ${index % 2 === 0 ? "sm:border-r" : ""}`}>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-gameda-accent">{number} / 04</span>
                <Icon className="h-5 w-5 text-gameda-primary" strokeWidth={1.7} />
              </div>
              <h3 className="mt-8 text-xl font-bold text-gameda-text">{title}</h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-gameda-muted">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <Suspense fallback={null}>
        <WeeklyReleases />
      </Suspense>

      {popular.length > 0 && (
        <section className="space-y-7">
          <div className="flex flex-col justify-between gap-4 border-b border-gameda-brown/25 pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="gameda-kicker">Comece por aqui</p>
              <h2 className="gameda-display mt-2 text-4xl text-gameda-text sm:text-5xl">Um catálogo para explorar.</h2>
            </div>
            <Link href="/explore" className="inline-flex items-center gap-2 text-sm font-semibold text-gameda-primary transition-colors hover:text-gameda-primary-dark">Ver todos os jogos <ArrowUpRight size={16}/></Link>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6 sm:gap-5">
            {popular.map((game, index) => (
              <Link key={game.slug} href={`/game/${game.slug}`} title={game.name} className={`group block ${index % 2 === 1 ? "sm:translate-y-5" : ""}`}>
                <div className="overflow-hidden border border-gameda-brown/15 bg-gameda-bg p-1 transition-transform duration-300 group-hover:-translate-y-1">
                  <GameCover title={game.name} coverUrl={game.coverUrl} className="aspect-3/4 w-full text-xl" />
                </div>
                <p className="mt-2 line-clamp-1 text-xs font-semibold text-gameda-text transition-colors group-hover:text-gameda-primary sm:text-sm">{game.name}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="relative overflow-hidden bg-gameda-brown px-6 py-12 text-[#F5F0E6] sm:px-12 sm:py-16">
        <div className="absolute -right-8 -top-16 h-64 w-64 rounded-full border border-[#F5F0E6]/20" />
        <div className="absolute -right-2 -top-10 h-52 w-52 rounded-full border border-gameda-accent/50" />
        <p className="gameda-kicker text-[#E8A06C]">Sua próxima história começa aqui</p>
        <div className="mt-4 flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
          <h2 className="gameda-display max-w-2xl text-4xl sm:text-6xl">Monte sua biblioteca. Faça parte da conversa.</h2>
          <Link href="/login?modo=criar" className="inline-flex shrink-0 items-center justify-center gap-3 bg-gameda-accent px-6 py-3.5 font-semibold text-gameda-text transition-colors hover:bg-[#E58A55]">Criar conta <ArrowUpRight size={18}/></Link>
        </div>
      </section>
    </div>
  );
}
