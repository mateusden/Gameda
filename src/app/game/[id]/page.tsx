import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import {
  Clock,
  Star,
  Calendar,
  Building2,
  Tag,
  MessageSquare,
} from "lucide-react";
import GameCover from "@/components/ui/game-cover";
import LoadingSpinner from "@/components/ui/loading-spinner";
import GameActions, { type StatusKey } from "@/components/game/game-actions";
import ReviewForm, { DeleteReviewButton } from "@/components/game/review-form";
import { getGameBySlug } from "@/lib/igdb";
import { formatHours } from "@/lib/library";
import { createClient } from "@/lib/supabase/server";
import Avatar from "@/components/ui/avatar";
import LikeButton from "@/components/social/like-button";
import Comments, { type CommentItem } from "@/components/social/comments";
import SessionCard from "@/components/game/session-card";
import EditableReview from "@/components/game/editable-review";
import ReportButton from "@/components/social/report-button";
import type { Metadata } from "next";
import JsonLd from "@/components/seo/json-ld";
import { getPublicRating } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

interface GameDetailPageProps {
  params: Promise<{ id: string }>;
}

interface EntryRow {
  id: number;
  status: StatusKey;
  library_platforms:
    | {
        platform: string;
        sessions:
          | {
              id: number;
              played_on: string;
              duration_minutes: number;
              comment: string | null;
            }[]
          | null;
      }[]
    | null;
}

interface ReviewRow {
  id: number;
  user_id: string;
  rating: number;
  body: string;
  minutes_at_review: number;
  created_at: string;
  profiles: {
    display_name: string;
    username: string;
    avatar_url: string | null;
  } | null;
}

export async function generateMetadata({
  params,
}: GameDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  // O token da IGDB usa a hora atual: só pode rodar na requisição
  await connection();
  const [game, rating] = await Promise.all([
    getGameBySlug(id),
    getPublicRating(id),
  ]);

  // Só entra na busca quem tem conteúdo próprio (resenha pública). Sem isso a
  // página repete o catálogo da IGDB. Falha na consulta (null) não desindexa.
  const robots =
    rating?.count === 0 ? { index: false, follow: true } : undefined;

  if (!game) return { title: "Jogo não encontrado", robots };

  const year = game.releaseYear ? ` (${game.releaseYear})` : "";
  const developer = game.developers[0] ? `, de ${game.developers[0]}` : "";
  const platforms = game.platforms.slice(0, 3).join(", ");
  const description = `${game.name}${year}${developer}${
    platforms ? `. Plataformas: ${platforms}` : ""
  }. Resenhas de jogadores e registro de sessões no Gameda.`;
  const path = `/game/${game.slug}`;

  // Sem "images": a imagem vem do opengraph-image.tsx desta rota
  return {
    title: game.name,
    description,
    robots,
    alternates: { canonical: path },
    openGraph: {
      title: game.name,
      description,
      url: path,
      type: "website",
      siteName: "Gameda",
      locale: "pt_BR",
    },
    twitter: {
      card: "summary_large_image",
      title: game.name,
      description,
    },
  };
}

async function GameContent({ params }: GameDetailPageProps) {
  const { id } = await params;
  await connection();
  const igdbGame = await getGameBySlug(id);

  if (!igdbGame) {
    return (
      <div className="max-w-5xl mx-auto py-12">
        <div className="py-12 text-center bg-gameda-surface rounded-xl border border-dashed border-gameda-border space-y-2">
          <p className="font-semibold text-gameda-text">Jogo não encontrado</p>
          <p className="text-sm text-gameda-muted">
            Não achamos nenhum jogo com o endereço &quot;{id}&quot;.
          </p>
        </div>
      </div>
    );
  }

  const info = {
    title: igdbGame.name,
    developer: igdbGame.developers.join(", ") || "Desconhecida",
    genre: igdbGame.genres.join(" / ") || "—",
    platforms: igdbGame.platforms,
    releaseYear: igdbGame.releaseYear ?? "—",
    description: igdbGame.summary ?? "Sem descrição disponível.",
    coverUrl: igdbGame.coverUrl,
  };

  const rating = await getPublicRating(id);

  // Dados do banco (a linha em "games" só existe depois que alguém adiciona o jogo)
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const viewerId = (claimsData?.claims?.sub as string | undefined) ?? null;

  const { data: gameRow } = await supabase
    .from("games")
    .select("id")
    .eq("slug", id)
    .maybeSingle();

  let entry: EntryRow | null = null;
  let reviews: ReviewRow[] = [];
  let likeRows: { review_id: number; user_id: string }[] = [];
  let commentRows: (CommentItem & { review_id: number })[] = [];

  if (gameRow) {
    const [entryRes, reviewsRes] = await Promise.all([
      viewerId
        ? supabase
            .from("library_entries")
            .select(
              "id, status, library_platforms(platform, sessions(id, played_on, duration_minutes, comment))",
            )
            .eq("user_id", viewerId)
            .eq("game_id", gameRow.id)
            .maybeSingle()
        : Promise.resolve({ data: null }),
      supabase
        .from("reviews")
        .select(
          "id, user_id, rating, body, minutes_at_review, created_at, profiles(display_name, username, avatar_url)",
        )
        .eq("game_id", gameRow.id)
        .order("created_at", { ascending: false })
        .limit(20),
    ]);
    entry = (entryRes.data as unknown as EntryRow | null) ?? null;
    reviews = (reviewsRes.data ?? []) as unknown as ReviewRow[];

    if (reviews.length > 0) {
      const { data: likesData } = await supabase
        .from("likes")
        .select("review_id, user_id")
        .in(
          "review_id",
          reviews.map((r) => r.id),
        );
      likeRows = likesData ?? [];

      const { data: commentsData } = await supabase
        .from("comments")
        .select(
          "id, user_id, review_id, parent_id, body, created_at, profiles(username, avatar_url)",
        )
        .in(
          "review_id",
          reviews.map((r) => r.id),
        )
        .order("created_at", { ascending: true });
      commentRows = (commentsData ?? []) as unknown as (CommentItem & {
        review_id: number;
      })[];
    }
  }

  const mySessions = (entry?.library_platforms ?? [])
    .flatMap((p) =>
      (p.sessions ?? []).map((s) => ({ ...s, platform: p.platform })),
    )
    .sort((a, b) => b.played_on.localeCompare(a.played_on) || b.id - a.id);
  const totalMinutes = mySessions.reduce(
    (sum, s) => sum + s.duration_minutes,
    0,
  );

  const entryPlatforms = Array.from(
    new Set([
      ...(entry?.library_platforms ?? []).map((p) => p.platform),
      ...info.platforms,
    ]),
  );

  const canReview = Boolean(viewerId && entry && totalMinutes > 0);
  const needsSession = Boolean(viewerId && entry && totalMinutes === 0);

  const likeCount = new Map<number, number>();
  const likedByMe = new Set<number>();
  for (const like of likeRows) {
    likeCount.set(like.review_id, (likeCount.get(like.review_id) ?? 0) + 1);
    if (like.user_id === viewerId) likedByMe.add(like.review_id);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-12 pb-16">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "VideoGame",
          name: igdbGame.name,
          url: `${SITE_URL}/game/${igdbGame.slug}`,
          image: igdbGame.coverUrl ?? undefined,
          genre: igdbGame.genres.length ? igdbGame.genres : undefined,
          gamePlatform: igdbGame.platforms.length
            ? igdbGame.platforms
            : undefined,
          creator: igdbGame.developers.length
            ? igdbGame.developers.map((name) => ({
                "@type": "Organization",
                name,
              }))
            : undefined,
          datePublished: igdbGame.releaseDate
            ? new Date(igdbGame.releaseDate * 1000).toISOString().slice(0, 10)
            : undefined,
          aggregateRating: rating?.count
            ? {
                "@type": "AggregateRating",
                ratingValue: rating.average,
                ratingCount: rating.count,
                bestRating: 5,
                worstRating: 1,
              }
            : undefined,
        }}
      />
      {/* Informações gerais do jogo */}
      <div className="grid grid-cols-1 gap-8 border-b border-gameda-brown/25 pb-9 pt-3 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-10">
        <GameCover
          priority
          sizes="(max-width: 768px) 100vw, 240px"
          title={info.title}
          coverUrl={info.coverUrl}
          className="h-[22rem] w-full text-5xl md:h-[21rem] md:w-60"
        />

        <div className="space-y-4 flex-1">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              {info.platforms.map((platform) => (
                <span
                  key={platform}
                  className="text-xs font-semibold bg-gameda-primary/10 text-gameda-primary px-2.5 py-0.5 rounded-md"
                >
                  {platform}
                </span>
              ))}
            </div>
            <h1 className="gameda-display pt-1 text-4xl text-gameda-text sm:text-5xl">
              {info.title}
            </h1>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gameda-text">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-gameda-primary shrink-0" />
              <span>
                <strong>Desenvolvedora:</strong> {info.developer}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-gameda-primary shrink-0" />
              <span>
                <strong>Gênero:</strong> {info.genre}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gameda-primary shrink-0" />
              <span>
                <strong>Lançamento:</strong> {info.releaseYear}
              </span>
            </div>
          </div>

          <p
            lang={igdbGame.summary ? "en" : undefined}
            className="text-sm sm:text-base text-gameda-text leading-relaxed pt-2"
          >
            {info.description}
          </p>
          {igdbGame.summary && (
            <p className="text-xs text-gameda-muted">
              Descrição original em inglês (fonte: IGDB).
            </p>
          )}

          <div className="pt-4 border-t border-gameda-border">
            <GameActions
              slug={igdbGame.slug}
              platforms={info.platforms}
              viewerId={viewerId}
              entry={
                entry
                  ? {
                      status: entry.status,
                      platforms: (entry.library_platforms ?? []).map(
                        (p) => p.platform,
                      ),
                    }
                  : null
              }
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(300px,1fr)] lg:gap-14">
        {/* Minhas sessões */}
        <div className="min-w-0 space-y-7">
          <h2 className="text-xl font-bold text-gameda-text flex items-center gap-2">
            <Clock className="w-5 h-5 text-gameda-primary" />
            Meu histórico de sessões
            {entry && (
              <span className="text-base font-medium text-gameda-muted">
                ({formatHours(totalMinutes)} totais)
              </span>
            )}
          </h2>

          {!viewerId ? (
            <div className="py-8 text-center bg-gameda-surface rounded-xl border border-dashed border-gameda-border text-sm text-gameda-muted">
              <Link
                href="/login"
                className="font-semibold text-gameda-primary hover:text-gameda-primary-dark"
              >
                Entre
              </Link>{" "}
              para registrar suas sessões.
            </div>
          ) : !entry ? (
            <div className="py-8 text-center bg-gameda-surface rounded-xl border border-dashed border-gameda-border text-sm text-gameda-muted">
              Adicione o jogo à biblioteca para registrar sessões.
            </div>
          ) : mySessions.length === 0 ? (
            <div className="py-8 text-center bg-gameda-surface rounded-xl border border-dashed border-gameda-border text-sm text-gameda-muted">
              Nenhuma sessão registrada ainda.
            </div>
          ) : (
            <div className="space-y-3">
              {mySessions.map((session) => (
                <SessionCard
                  key={session.id}
                  id={session.id}
                  slug={igdbGame.slug}
                  platform={session.platform}
                  playedOn={session.played_on}
                  minutes={session.duration_minutes}
                  comment={session.comment}
                  platforms={entryPlatforms}
                />
              ))}
            </div>
          )}
        </div>

        {/* Resenhas */}
        <div className="space-y-6">
          <h2 className="text-lg font-bold text-gameda-text flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-gameda-primary" />
            Resenhas
          </h2>

          {rating && rating.count > 0 && (
            <p className="flex items-center gap-1.5 text-sm text-gameda-muted">
              <Star
                aria-hidden
                className="w-4 h-4 fill-gameda-accent text-gameda-accent"
              />
              Média {rating.average.toLocaleString("pt-BR", { minimumFractionDigits: 1 })}{" "}
              de 5 em {rating.count}{" "}
              {rating.count === 1 ? "resenha pública" : "resenhas públicas"}
            </p>
          )}

          {canReview && (
            <ReviewForm
              slug={igdbGame.slug}
              playedLabel={formatHours(totalMinutes)}
            />
          )}
          {needsSession && (
            <p className="text-xs text-gameda-muted bg-gameda-surface border border-gameda-border rounded-xl px-4 py-3">
              Registre pelo menos uma sessão para poder escrever uma resenha.
            </p>
          )}

          {reviews.length === 0 ? (
            <div className="py-8 text-center bg-gameda-surface rounded-xl border border-dashed border-gameda-border text-sm text-gameda-muted">
              Ainda não há resenhas deste jogo.
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="bg-gameda-surface border border-gameda-border rounded-xl p-5 space-y-3 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    {review.profiles ? (
                      <Link
                        href={`/profile/${review.profiles.username}`}
                        className="flex items-center gap-2 font-semibold text-gameda-text text-sm hover:text-gameda-primary transition-colors"
                      >
                        <Avatar
                          src={review.profiles.avatar_url}
                          name={review.profiles.username}
                          className="w-7 h-7 text-xs"
                        />
                        @{review.profiles.username}
                      </Link>
                    ) : (
                      <span className="font-semibold text-gameda-text text-sm">
                        Usuário
                      </span>
                    )}
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1 text-xs text-gameda-brown font-medium">
                        <Star className="w-3.5 h-3.5 fill-gameda-accent text-gameda-accent" />
                        {review.rating}.0
                      </div>
                      {review.user_id === viewerId && (
                        <DeleteReviewButton
                          reviewId={review.id}
                          slug={igdbGame.slug}
                        />
                      )}
                      {review.user_id !== viewerId && (
                        <ReportButton
                          viewerId={viewerId}
                          target={{ kind: "review", id: review.id }}
                        />
                      )}
                    </div>
                  </div>
                  <div className="text-xs text-gameda-muted">
                    {new Date(review.created_at).toLocaleDateString("pt-BR")} •{" "}
                    {formatHours(review.minutes_at_review)} jogadas
                  </div>
                  <EditableReview
                    reviewId={review.id}
                    slug={igdbGame.slug}
                    rating={review.rating}
                    body={review.body}
                    canEdit={review.user_id === viewerId}
                  />
                  <div className="pt-3 border-t border-gameda-border flex-row flex gap-5">
                    <div className="flex items-center gap-5">
                      <LikeButton
                        target={{ kind: "review", id: review.id }}
                        path={`/game/${igdbGame.slug}`}
                        initialCount={likeCount.get(review.id) ?? 0}
                        initialLiked={likedByMe.has(review.id)}
                        viewerId={viewerId}
                      />
                    </div>
                    <Comments
                      target={{ kind: "review", id: review.id }}
                      path={`/game/${igdbGame.slug}`}
                      comments={commentRows.filter(
                        (c) => c.review_id === review.id,
                      )}
                      viewerId={viewerId}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function GameDetailPage({ params }: GameDetailPageProps) {
  return (
    <Suspense fallback={<LoadingSpinner text="Carregando jogo..." />}>
      <GameContent params={params} />
    </Suspense>
  );
}
