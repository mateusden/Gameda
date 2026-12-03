"use client";

import { useState } from "react";
import Link from "next/link";
import { Clock, Star } from "lucide-react";
import SlugCover from "@/components/ui/slug-cover";
import { statusTabs, type GameStatus, type LibraryGame } from "@/lib/library";

type Tab = "Todos" | GameStatus;
const tabs: Tab[] = ["Todos", ...statusTabs];

export default function ProfileLibrary({ games }: { games: LibraryGame[] }) {
  const [activeTab, setActiveTab] = useState<Tab>("Todos");
  const filtered = activeTab === "Todos" ? games : games.filter((game) => game.status === activeTab);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 border-b border-gameda-brown/20 pb-4">
        <span className="mr-2 text-[10px] font-bold uppercase tracking-[0.18em] text-gameda-muted">Filtrar</span>
        {tabs.map((tab) => {
          const count = tab === "Todos" ? games.length : games.filter((g) => g.status === tab).length;
          const isSelected = activeTab === tab;
          return (
            <button key={tab} onClick={() => setActiveTab(tab)} aria-pressed={isSelected}
              className={`flex cursor-pointer items-center gap-2 border px-3 py-2 text-xs font-semibold transition-all active:scale-95 ${isSelected ? "border-gameda-text bg-gameda-text text-[#F5F0E6]" : "border-gameda-border bg-gameda-surface text-gameda-muted hover:border-gameda-primary hover:text-gameda-text"}`}>
              {tab}
              <span className={`px-1.5 py-0.5 text-[10px] ${isSelected ? "bg-gameda-accent text-gameda-text" : "bg-gameda-bg text-gameda-muted"}`}>{count}</span>
            </button>
          );
        })}
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 animate-fadeIn">
          {filtered.map((game, index) => (
            <Link key={game.id} href={`/game/${game.slug}`} className="group flex min-w-0 items-stretch border border-gameda-brown/15 bg-gameda-surface transition-all duration-200 hover:-translate-y-0.5 hover:border-gameda-primary/60 hover:shadow-md">
              <div className="w-[4px] shrink-0 bg-gameda-sage transition-colors group-hover:bg-gameda-accent" />
              <div className="flex min-w-0 flex-1 gap-3 p-3 sm:gap-4 sm:p-4">
                <div className="shrink-0 border border-gameda-brown/15 bg-gameda-bg p-1">
                  <SlugCover slug={game.slug} title={game.title} className="h-24 w-[68px] text-base sm:h-28 sm:w-20" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col justify-center gap-2">
                  <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-gameda-accent">Arquivo / {String(index + 1).padStart(2, "0")}</span>
                  <h3 className="line-clamp-2 text-base font-bold leading-tight text-gameda-text transition-colors group-hover:text-gameda-primary sm:text-lg">{game.title}</h3>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="bg-gameda-sage px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-gameda-primary">{game.platform}</span>
                    {activeTab === "Todos" && <span className="border border-gameda-border px-2 py-1 text-[10px] font-medium text-gameda-muted">{game.status}</span>}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-gameda-muted">
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-gameda-primary" /> {game.hours}</span>
                    {game.status === "Zerado" && <span className="flex items-center gap-1 font-semibold text-gameda-brown"><Star className="h-3.5 w-3.5 fill-gameda-accent text-gameda-accent" /> Zerado</span>}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="border border-dashed border-gameda-brown/30 bg-gameda-surface px-6 py-14 text-center">
          <p className="gameda-kicker">Ainda não há registros</p>
          <p className="mt-2 text-sm text-gameda-muted">{activeTab === "Todos" ? "Nenhum jogo na biblioteca ainda." : `Nenhum jogo com o status "${activeTab}".`}</p>
        </div>
      )}
    </div>
  );
}
