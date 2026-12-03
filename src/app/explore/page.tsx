"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import SlugCover from "@/components/ui/slug-cover";
import RequestGame from "@/components/explore/request-game";
import { useGameSearch, type SearchResult } from "@/hooks/use-game-search";

export default function ExplorePage() {
  const [query, setQuery] = useState("");
  const [featured, setFeatured] = useState<SearchResult[]>([]);
  const [featuredLoading, setFeaturedLoading] = useState(true);
  const { results, loading } = useGameSearch(query, 18);

  useEffect(() => {
    let active = true;
    fetch("/api/featured")
      .then((res) => (res.ok ? res.json() : { results: [] }))
      .then((data) => {
        if (active) setFeatured(data.results ?? []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setFeaturedLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const isSearching = query.trim().length >= 2;
  const games = isSearching ? results : featured;

  return (
    <div className="space-y-9 pb-16">
      <div className="relative overflow-hidden border-b border-gameda-brown/25 pb-8 pt-3 sm:pb-10 space-y-5">
        <div>
          <h1 className="gameda-display mt-3 text-5xl text-gameda-text sm:text-6xl">Explorar<span className="text-gameda-accent">.</span></h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-gameda-muted sm:text-base">
            Descubra jogos no catálogo do Gameda.
          </p>
        </div>

        <label className="relative block max-w-xl">
          <span className="sr-only">Buscar jogos</span>
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gameda-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome do jogo..."
            className="w-full bg-gameda-surface border border-gameda-border rounded-xl pl-12 pr-4 py-3 text-sm text-gameda-text placeholder:text-gameda-muted focus:border-gameda-primary/60 outline-none transition-colors"
          />
        </label>
      </div>

      {!isSearching && <h2 className="text-lg font-bold text-gameda-text">Em destaque</h2>}

      {((isSearching && loading) || (!isSearching && featuredLoading)) && games.length === 0 && (
        <p className="text-sm text-gameda-muted">
          {isSearching ? "Buscando..." : "Carregando destaques..."}
        </p>
      )}

      {games.length > 0 && (
        <div className="grid grid-cols-1 gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 animate-fadeIn">
          {games.map((game) => (
            <Link
              key={game.slug}
              href={`/game/${game.slug}`}
              className="group flex items-start gap-4 border-t border-gameda-border bg-transparent py-5 transition-colors hover:border-gameda-accent"
            >
              <SlugCover
                slug={game.slug}
                title={game.title}
                coverUrl={game.coverUrl}
                className="h-32 w-[5.5rem] text-xl"
              />
              <div className="space-y-2 flex-1 min-w-0">
                <h3 className="font-heading text-xl font-bold leading-tight text-gameda-text transition-colors group-hover:text-gameda-primary">
                  {game.title}
                </h3>
                {game.genre && <p className="text-xs text-gameda-muted">{game.genre}</p>}
                <div className="flex flex-wrap gap-1.5">
                  {game.platforms.slice(0, 3).map((platform) => (
                    <span
                      key={platform}
                      className="text-xs font-semibold text-gameda-primary bg-gameda-primary/10 px-2 py-0.5 rounded-md"
                    >
                      {platform}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {isSearching && !loading && games.length === 0 && (
        <div className="py-12 text-center bg-gameda-surface rounded-xl border border-dashed border-gameda-border space-y-4">
          <div className="space-y-1">
            <p className="font-semibold text-gameda-text">
              Nenhum jogo encontrado para &quot;{query.trim()}&quot;
            </p>
            <p className="text-sm text-gameda-muted">
              Não achou o que procurava? Você pode pedir a inclusão no catálogo.
            </p>
          </div>
          <RequestGame initialTitle={query.trim()} />
        </div>
      )}
    </div>
  );
}