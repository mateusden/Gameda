import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowUpRight, PlusCircle } from "lucide-react";
import LoadingSpinner from "@/components/ui/loading-spinner";
import ProfileLibrary from "@/components/profile/profile-library";
import { createClient } from "@/lib/supabase/server";
import { formatHours, loadLibrary } from "@/lib/library";

async function LibraryContent() {
  await connection();

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub as string | undefined;
  if (!userId) redirect("/login");

  const { games, totalMinutes } = await loadLibrary(supabase, userId);

  return (
    <div className="space-y-8 pb-12 sm:space-y-10">
      <section className="relative overflow-hidden border-b border-gameda-brown/25 pb-7 pt-3 sm:pb-9">
        <div className="absolute right-0 top-0 hidden h-full w-[34%] bg-gameda-sage/45 md:block" />
        <div className="absolute -right-4 top-3 hidden h-36 w-36 rotate-12 border border-gameda-primary/25 md:block" />
        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="gameda-kicker flex items-center gap-2"><span className="h-2 w-2 bg-gameda-accent" /> Seu arquivo de jogos</p>
            <h1 className="gameda-display mt-3 text-5xl text-gameda-text sm:text-6xl">Minha<br className="sm:hidden"/> biblioteca<span className="text-gameda-accent">.</span></h1>
            <p className="mt-4 text-sm text-gameda-muted sm:text-base">
              {games.length} {games.length === 1 ? "jogo" : "jogos"} guardados <span className="px-1 text-gameda-accent">/</span> {formatHours(totalMinutes)} registradas
            </p>
          </div>
          <Link href="/explore" className="inline-flex items-center gap-3 self-start bg-gameda-primary px-5 py-3 font-semibold text-[#F5F0E6] transition-colors hover:bg-gameda-primary-dark sm:self-auto">
            <PlusCircle className="h-5 w-5" /> Adicionar jogo <ArrowUpRight size={17}/>
          </Link>
        </div>
        <div className="relative mt-7 flex items-center gap-3">
          <span className="h-[3px] w-12 bg-gameda-accent" />
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gameda-brown">Play / Pause / Complete / Repeat</span>
        </div>
      </section>

      <ProfileLibrary games={games} />
    </div>
  );
}

export default function LibraryPage() {
  return (
    <Suspense fallback={<LoadingSpinner text="Carregando biblioteca..." />}>
      <LibraryContent />
    </Suspense>
  );
}
