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

  const filtered =
    activeTab === "Todos" ? games : games.filter((game) => game.status === activeTab);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const count =
            tab === "Todos" ? games.length : games.filter((g) => g.status === tab).length;
          const isSelected = activeTab === tab;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              aria-pressed={isSelected}
              className={`px-3.5 py-1.5 rounded-xl text-sm font-medium transition-all flex items-center gap-2 cursor-pointer active:scale-95 ${
                isSelected
                  ? "bg-gameda-primary text-white shadow-sm"
                 : "bg-gameda-surface text-gameda-text hover:bg-gameda-sage/50 border border-gameda-border"
              }`}
            >
              {tab}
              <span
                className={`text-xs px-1.5 py-0.5 rounded-full ${
                  isSelected ? "bg-white/20 text-white" : "bg-gameda-sage text-gameda-text"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-fadeIn">
          {filtered.map((game) => (
            <Link
              key={game.id}
              href={`/game/${game.slug}`}
              className="bg-gameda-surface border border-gameda-border rounded-xl p-3 shadow-sm hover:border-gameda-primary/50 hover:shadow-md transition-all duration-200 flex gap-3 items-center group"
            >
              <SlugCover slug={game.slug} title={game.title} className="w-14 h-20 text-base" />
              <div className="space-y-1.5 min-w-0">
                <h3 className="font-bold text-gameda-text leading-tight group-hover:text-gameda-primary transition-colors truncate">
                  {game.title}
                </h3>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-block text-xs font-semibold text-gameda-primary bg-gameda-primary/10 px-2 py-0.5 rounded-md">
                    {game.platform}
                  </span>
                  {activeTab === "Todos" && (
                    <span className="inline-block text-xs font-medium text-gameda-text bg-gameda-sage px-2 py-0.5 rounded-md">
                      {game.status}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 text-xs text-gameda-muted">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-gameda-primary" /> {game.hours}
                  </span>
                  {game.status === "Zerado" && (
                    <span className="flex items-center gap-1 text-amber-700 font-medium">
                      <Star className="w-3.5 h-3.5 fill-gameda-accent text-gameda-accent" /> Zerado
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="py-8 text-center bg-gameda-surface rounded-xl border border-dashed border-gameda-border">
          <p className="text-gameda-muted text-sm">
            {activeTab === "Todos"
              ? "Nenhum jogo na biblioteca ainda."
              : `Nenhum jogo com o status "${activeTab}".`}
          </p>
        </div>
      )}
    </div>
  );
}