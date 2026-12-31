import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { getReviewedGames } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  // Uma hora: resenha apagada ou perfil que virou privado sai logo do mapa
  cacheLife("hours");

  let games: Awaited<ReturnType<typeof getReviewedGames>> = [];
  try {
    games = await getReviewedGames();
  } catch (error) {
    // Lançar mantém a última versão boa em cache, em vez de guardar um mapa sem
    // jogos. Só no build não há versão anterior: segue com as páginas fixas.
    if (process.env.NEXT_PHASE !== "phase-production-build") throw error;
    console.error(error);
  }

  return [
    { url: `${SITE_URL}/` },
    { url: `${SITE_URL}/explore` },
    { url: `${SITE_URL}/termos` },
    { url: `${SITE_URL}/privacidade` },
    // Um sitemap aceita 50.000 URLs; acima disso será preciso dividir
    ...games.slice(0, 49_000).map((game) => ({
      url: `${SITE_URL}/game/${game.slug}`,
      lastModified: game.lastReview,
    })),
  ];
}
