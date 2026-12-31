import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import ExploreView from "@/components/explore/explore-view";
import { getPopularGames } from "@/lib/igdb";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Explorar jogos",
  description:
    "Busque no catálogo do Gameda, veja jogos em destaque e adicione à sua biblioteca.",
  path: "/explore",
});

// Destaques no HTML: visíveis para buscadores e sem esperar o JavaScript
async function Featured() {
  await connection();
  const games = await getPopularGames(12);

  return (
    <ExploreView
      initialFeatured={games.map((game) => ({
        slug: game.slug,
        title: game.name,
        genre: game.genres.join(" / "),
        platforms: game.platforms,
        coverUrl: game.coverUrl,
      }))}
    />
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<ExploreView />}>
      <Featured />
    </Suspense>
  );
}
