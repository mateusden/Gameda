import type { Metadata } from "next";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";

// Cliente anônimo, sem cookies: enxerga só o que um visitante (ou robô) pode ver.
// Perfis privados e resenhas ocultas ficam de fora pelas políticas do banco.
function publicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

interface ReviewSummary {
  id: number;
  rating: number;
  created_at: string;
  games: { slug: string };
}

/**
 * Lê TODAS as resenhas públicas (de um jogo ou de todos). O Supabase corta cada
 * resposta (1.000 linhas por padrão), então pagina pelo id até vir vazio.
 */
async function fetchPublicReviews(slug?: string) {
  const client = publicClient();
  const rows: ReviewSummary[] = [];
  let lastId = 0;

  for (;;) {
    let query = client
      .from("reviews")
      .select("id, rating, created_at, games!inner(slug)")
      .gt("id", lastId)
      .order("id")
      .limit(1000);
    if (slug) query = query.eq("games.slug", slug);

    const { data, error } = await query;
    if (error) throw new Error(`SEO: falha ao ler resenhas: ${error.message}`);
    if (data.length === 0) return rows;

    rows.push(...(data as unknown as ReviewSummary[]));
    lastId = rows[rows.length - 1].id;
  }
}

/**
 * Quantidade e média das resenhas públicas de um jogo. `null` se a consulta
 * falhar. A página mostra e declara nos dados estruturados estes mesmos números.
 */
export const getPublicRating = cache(async (slug: string) => {
  try {
    const rows = await fetchPublicReviews(slug);
    const total = rows.reduce((sum, row) => sum + row.rating, 0);
    return {
      count: rows.length,
      average: rows.length ? Math.round((total / rows.length) * 10) / 10 : 0,
    };
  } catch (error) {
    console.error(error);
    return null;
  }
});

/** Jogos com resenha pública, do mais recente ao mais antigo. Lança se falhar. */
export async function getReviewedGames() {
  const latest = new Map<string, string>();
  for (const row of await fetchPublicReviews()) {
    const current = latest.get(row.games.slug);
    if (!current || Date.parse(row.created_at) > Date.parse(current)) {
      latest.set(row.games.slug, row.created_at);
    }
  }
  return [...latest]
    .map(([slug, lastReview]) => ({ slug, lastReview }))
    .sort((a, b) => Date.parse(b.lastReview) - Date.parse(a.lastReview));
}

/** Metadados de uma página pública: canônica e prévia de link coerentes. */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  // Definir openGraph numa página apaga a imagem herdada da raiz: repetimos aqui.
  const images = [
    {
      url: "/opengraph-image",
      width: 1200,
      height: 630,
      alt: "Gameda: tudo o que você joga, num só lugar",
    },
  ];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type: "website",
      siteName: "Gameda",
      locale: "pt_BR",
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
