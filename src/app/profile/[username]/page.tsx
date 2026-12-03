import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import {
  Clock,
  Gamepad2,
  Lock,
  MessageSquare,
  Settings,
  Shield,
  Star,
} from "lucide-react";
import LoadingSpinner from "@/components/ui/loading-spinner";
import ProfileLibrary from "@/components/profile/profile-library";
import FollowButton from "@/components/profile/follow-button";
import LikeButton from "@/components/social/like-button";
import Comments from "@/components/social/comments";
import { createClient } from "@/lib/supabase/server";
import { formatHours, statusLabel, type LibraryGame } from "@/lib/library";
import { loadSocial } from "@/lib/social";
import Avatar from "@/components/ui/avatar";
import ReportButton from "@/components/social/report-button";
import BlockButton from "@/components/profile/block-button";
import type { Metadata } from "next";
import { createClient as createPublicClient } from "@supabase/supabase-js";
import StatsSummary from "@/components/profile/stats-summary";
import GoalCard from "@/components/goals/goal-card";


interface ProfilePageProps {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ resenhas?: string; sessoes?: string }>;
}

const REVIEWS_STEP = 10;
const SESSIONS_STEP = 5;
const MAX_PAGES = 10;

const toPage = (value?: string) =>
  Math.min(Math.max(parseInt(value ?? "1", 10) || 1, 1), MAX_PAGES);

interface EntryRow {
  id: number;
  status: string;
  games: { slug: string; title: string } | null;
  library_platforms:
    | { platform: string; sessions: { duration_minutes: number }[] | null }[]
    | null;
}

interface SessionRow {
  id: number;
  played_on: string;
  duration_minutes: number;
  comment: string | null;
  library_platforms: {
    platform: string;
    library_entries: { games: { slug: string; title: string } | null } | null;
  } | null;
}

interface ReviewRow {
  id: number;
  rating: number;
  body: string;
  minutes_at_review: number;
  created_at: string;
  games: { slug: string; title: string } | null;
}

function LockedBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-center gap-2 border border-dashed border-gameda-border bg-gameda-surface px-5 py-8 text-center text-sm text-gameda-muted">
      <Lock className="w-4 h-4" />
      {children}
    </div>
  );
}

function EmptyBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="border border-dashed border-gameda-brown/30 bg-gameda-surface px-5 py-9 text-center">
      <p className="gameda-kicker mb-2">Ainda sem registros</p>
      <p className="text-sm text-gameda-muted">{children}</p>
    </div>
  );
}

function MoreLink({ href }: { href: string }) {
  return (
    <div className="text-center">
      <Link
        href={href}
        scroll={false}
        className="inline-block bg-gameda-surface hover:bg-gameda-sage/50 border border-gameda-border text-gameda-text px-5 py-2 rounded-xl font-medium text-sm transition-colors"
      >
        Ver mais
      </Link>
    </div>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;

  // Cliente sem cookies: o generateMetadata não pode ler sessão com cacheComponents.
  // A leitura de perfis é pública no banco (política "perfis: leitura").
  const supabase = createPublicClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );

  const { data: profile } = await supabase
    .from("profiles")
    .select("username, display_name, bio, is_private")
    .eq("username", username)
    .maybeSingle();

  if (!profile) return { title: "Perfil não encontrado" };

  const title = `@${profile.username}`;

  // Perfil privado: nada além do @ e de um texto genérico (sem bio, sem nome)
  const description = profile.is_private
    ? "Este perfil é privado."
    : profile.bio?.trim()
      ? profile.bio.trim().slice(0, 150)
      : `Veja a biblioteca, as sessões e as resenhas de ${profile.display_name} no Gameda.`;

  return {
    title,
    description,
    openGraph: {
      title: `${title} no Gameda`,
      description,
      type: "profile",
      siteName: "Gameda",
      locale: "pt_BR",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} no Gameda`,
      description,
    },
  };
}

async function ProfileContent({ params, searchParams }: ProfilePageProps) {
  const { username } = await params;
  const query = await searchParams;
  await connection();

  const reviewsPage = toPage(query.resenhas);
  const sessionsPage = toPage(query.sessoes);
  const reviewsLimit = REVIEWS_STEP * reviewsPage;
  const sessionsLimit = SESSIONS_STEP * sessionsPage;

  const supabase = await createClient();

  const { data: claimsData } = await supabase.auth.getClaims();
  const viewerId = (claimsData?.claims?.sub as string | undefined) ?? null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username)
    .maybeSingle();

  if (!profile) {
    return (
      <div className="max-w-5xl mx-auto py-12">
        <div className="py-12 text-center bg-gameda-surface rounded-xl border border-dashed border-gameda-border space-y-2">
          <p className="font-semibold text-gameda-text">Perfil não encontrado</p>
          <p className="text-sm text-gameda-muted">
            Não existe ninguém com o @{username}.
          </p>
        </div>
      </div>
    );
  }

  const isOwn = viewerId === profile.id;
  const canSeeLibrary = isOwn || (!profile.is_private && profile.show_library);
  const canSeeSessions =
    isOwn || (!profile.is_private && profile.show_sessions);
  const canSeeReviews = isOwn || (!profile.is_private && profile.show_reviews);
  const profilePath = `/profile/${profile.username}`;

  const { data: blockRow } =
    viewerId && !isOwn
      ? await supabase
          .from("blocks")
          .select("blocked_id")
          .eq("blocker_id", viewerId)
          .eq("blocked_id", profile.id)
          .maybeSingle()
      : { data: null };
  const iBlocked = Boolean(blockRow);

  // Monta o link de "Ver mais" preservando o outro parâmetro
  const moreHref = (next: { resenhas?: number; sessoes?: number }) => {
    const qs = new URLSearchParams();
    const r = next.resenhas ?? reviewsPage;
    const s = next.sessoes ?? sessionsPage;
    if (r > 1) qs.set("resenhas", String(r));
    if (s > 1) qs.set("sessoes", String(s));
    const text = qs.toString();
    return text ? `${profilePath}?${text}` : profilePath;
  };

  // Pede um item a mais só para saber se existe próxima página
  const [
    followersRes,
    followingRes,
    entriesRes,
    sessionsRes,
    reviewsRes,
    followRes,
  ] = await Promise.all([
    supabase
      .from("follows")
      .select("*", { count: "exact", head: true })
      .eq("following_id", profile.id),
    supabase
      .from("follows")
      .select("*", { count: "exact", head: true })
      .eq("follower_id", profile.id),
    canSeeLibrary
      ? supabase
          .from("library_entries")
          .select(
            "id, status, games(slug, title), library_platforms(platform, sessions(duration_minutes))",
          )
          .eq("user_id", profile.id)
      : Promise.resolve({ data: [] }),
    canSeeSessions
      ? supabase
          .from("sessions")
          .select(
            "id, played_on, duration_minutes, comment, library_platforms(platform, library_entries(games(slug, title)))",
          )
          .eq("user_id", profile.id)
          .order("played_on", { ascending: false })
          .order("id", { ascending: false })
          .limit(sessionsLimit + 1)
      : Promise.resolve({ data: [] }),
    canSeeReviews
      ? supabase
          .from("reviews")
          .select(
            "id, rating, body, minutes_at_review, created_at, games(slug, title)",
          )
          .eq("user_id", profile.id)
          .order("created_at", { ascending: false })
          .limit(reviewsLimit + 1)
      : Promise.resolve({ data: [] }),
    viewerId && !isOwn
      ? supabase
          .from("follows")
          .select("follower_id")
          .eq("follower_id", viewerId)
          .eq("following_id", profile.id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const entries = ((entriesRes.data ?? []) as unknown as EntryRow[]).filter(
    (e) => e.games,
  );

  const sessionRows = (sessionsRes.data ?? []) as unknown as SessionRow[];
  const hasMoreSessions = sessionRows.length > sessionsLimit;
  const sessions = sessionRows.slice(0, sessionsLimit);

  const reviewRows = (reviewsRes.data ?? []) as unknown as ReviewRow[];
  const hasMoreReviews = reviewRows.length > reviewsLimit;
  const reviews = reviewRows.slice(0, reviewsLimit).filter((r) => r.games);

  const [sessionSocial, reviewSocial] = await Promise.all([
    loadSocial(
      supabase,
      "session",
      sessions.map((s) => s.id),
      viewerId,
    ),
    loadSocial(
      supabase,
      "review",
      reviews.map((r) => r.id),
      viewerId,
    ),
  ]);

  let totalMinutes = 0;
  const games: LibraryGame[] = entries.map((entry) => {
    const platforms = entry.library_platforms ?? [];
    const minutes = platforms.reduce(
      (sum, p) =>
        sum + (p.sessions ?? []).reduce((s, x) => s + x.duration_minutes, 0),
      0,
    );
    totalMinutes += minutes;
    return {
      id: entry.id,
      slug: entry.games!.slug,
      title: entry.games!.title,
      platform: platforms.map((p) => p.platform).join(", ") || "—",
      hours: formatHours(minutes),
      status: statusLabel[entry.status] ?? "Quero jogar",
    };
  });
  const canSeeFollowLists = isOwn || !profile.is_private
  const stats: { value: string | number; label: string; href?: string }[] = [
    {
      value: canSeeLibrary
        ? games.filter((g) => g.status === "Zerado").length
        : "—",
      label: "Jogos Zerados",
    },
    {
      value: canSeeLibrary ? formatHours(totalMinutes) : "—",
      label: "Horas Registradas",
    },
    {
      value: followingRes.count ?? 0,
      label: "Seguindo",
      href: canSeeFollowLists ? `${profilePath}/seguindo` : undefined,
    },
    {
      value: followersRes.count ?? 0,
      label: "Seguidores",
      href: canSeeFollowLists ? `${profilePath}/seguidores` : undefined,
    },
  ];

  const memberSince = new Date(profile.created_at).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="mx-auto max-w-6xl space-y-10 pb-16">
      {/* Cabeçalho do perfil */}
      <div className="relative overflow-hidden border-b border-gameda-brown/25 bg-gameda-surface/70 px-5 py-7 sm:px-8 sm:py-9 space-y-6">
        <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex min-w-0 w-full items-center gap-4 sm:gap-5">
            <Avatar
              src={profile.avatar_url}
              name={profile.username}
              className="h-20 w-20 shrink-0 border-2 border-gameda-accent text-2xl sm:h-24 sm:w-24 sm:text-3xl"
            />
            <div className="min-w-0 flex-1 space-y-1">
              <h1 className="gameda-display max-w-full break-all text-2xl leading-tight text-gameda-text sm:text-3xl lg:text-4xl">
                @{profile.username}
              </h1>
              <p className="mt-1 break-words text-sm font-semibold capitalize tracking-wide text-gameda-primary sm:text-base">
                {profile.display_name}
              </p>
              <p className="text-xs text-gameda-muted pt-1">
                Membro desde {memberSince}
              </p>
            </div>
          </div>

          {isOwn ? (
            <Link
              href="/settings/profile"
              className="flex items-center gap-2 bg-gameda-bg hover:bg-gameda-sage/50 text-gameda-text px-4 py-2.5 rounded-xl font-medium transition-colors border border-gameda-border text-sm"
            >
              <Settings className="w-4 h-4 text-gameda-primary" />
              Editar Perfil
            </Link>
          ) : (
            !profile.is_private &&
            !iBlocked && (
              <FollowButton
                profileId={profile.id}
                viewerId={viewerId}
                initialFollowing={Boolean(followRes.data)}
              />
            )
          )}
          {!isOwn && (
            <BlockButton
              profileId={profile.id}
              username={profile.username}
              viewerId={viewerId}
              initialBlocked={iBlocked}
            />
          )}
          {!isOwn && (
            <ReportButton
              viewerId={viewerId}
              target={{ kind: "profile", id: profile.id }}
              label="Denunciar"
            />
          )}
        </div>

        {profile.bio && (
          <p className="text-sm sm:text-base text-gameda-text max-w-2xl">
            {profile.bio}
          </p>
        )}

        {profile.is_private && (
          <div className="flex items-start gap-3 rounded-xl border border-gameda-border bg-gameda-bg px-4 py-3 text-sm text-gameda-text">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-gameda-primary" />
            <p>
              {isOwn
                ? "Seu perfil está privado: só você vê suas informações e ninguém pode te seguir. Para mudar isso, vá em Editar Perfil."
                : `Este perfil é privado. ${profile.display_name} não compartilha a biblioteca, as resenhas nem as sessões e não aceita novos seguidores.`}
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 border-t border-gameda-border pt-5 sm:grid-cols-4">
          {stats.map((stat) => {
            const card = (
              <>
                <span className="block text-2xl font-semibold leading-none tabular-nums text-gameda-text sm:text-3xl">
                  {stat.value}
                </span>
                <span className="mt-2 block text-[10px] font-semibold uppercase tracking-[0.1em] text-gameda-muted sm:text-[11px]">
                  {stat.label}
                </span>
              </>
            );
            const base =
              "group block min-w-0 border-t-2 border-gameda-border bg-gameda-surface px-3 py-4 text-left transition-colors hover:border-gameda-primary hover:bg-gameda-sage/20";

            return stat.href ? (
              <Link
                key={stat.label}
                href={stat.href}
                className={base}
              >
                {card}
              </Link>
            ) : (
              <div key={stat.label} className={base}>
                {card}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(250px,1fr)] lg:gap-12">
        <div className="min-w-0 space-y-12">
          {/* Meta do ano */}
          {canSeeLibrary && (
            <Suspense fallback={null}>
              <GoalCard userId={profile.id} isOwn={isOwn} />
            </Suspense>
          )}
          
          {/* Estatísticas */}
          {canSeeSessions && (
            <Suspense fallback={<LoadingSpinner text="Carregando estatísticas..." />}>
              <StatsSummary userId={profile.id} username={profile.username} />
            </Suspense>
          )}
          
          {/* Biblioteca */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-gameda-text flex items-center gap-2">
              <Gamepad2 className="w-5 h-5 text-gameda-primary" />
              Biblioteca
            </h2>
            {canSeeLibrary ? (
              <ProfileLibrary games={games} />
            ) : (
              <LockedBox>
                {profile.display_name} não compartilha a biblioteca.
              </LockedBox>
            )}
          </section>

          {/* Resenhas */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-gameda-text flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-gameda-primary" />
              Resenhas
            </h2>

            {!canSeeReviews ? (
              <LockedBox>
                {profile.display_name} não compartilha as resenhas.
              </LockedBox>
            ) : reviews.length === 0 ? (
              <EmptyBox>Nenhuma resenha publicada ainda.</EmptyBox>
            ) : (
              <>
                <div className="space-y-4">
                  {reviews.map((review) => {
                    const social = reviewSocial.get(review.id);
                    return (
                      <div
                        key={review.id}
                        className="bg-gameda-surface border border-gameda-border rounded-xl p-5 space-y-3 shadow-sm"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <Link
                            href={`/game/${review.games!.slug}`}
                            className="font-bold text-gameda-text hover:text-gameda-primary transition-colors truncate"
                          >
                            {review.games!.title}
                          </Link>
                          <div className="flex items-center gap-3 shrink-0">
                            <div className="flex items-center gap-1 text-xs text-amber-700 font-medium">
                              <Star className="w-3.5 h-3.5 fill-gameda-accent text-gameda-accent" />
                              {review.rating}.0
                            </div>
                            {!isOwn && (
                              <ReportButton
                                viewerId={viewerId}
                                target={{ kind: "review", id: review.id }}
                              />
                            )}
                          </div>
                        </div>
                        <div className="text-xs text-gameda-muted">
                          {new Date(review.created_at).toLocaleDateString(
                            "pt-BR",
                          )}{" "}
                          • {formatHours(review.minutes_at_review)} jogadas
                        </div>
                        <p className="text-sm text-gameda-text leading-relaxed whitespace-pre-line break-words">
                          {review.body}
                        </p>
                        <div className="pt-3 border-t border-gameda-border space-y-3">
                          <LikeButton
                            target={{ kind: "review", id: review.id }}
                            path={profilePath}
                            initialCount={social?.likeCount ?? 0}
                            initialLiked={social?.liked ?? false}
                            viewerId={viewerId}
                          />
                          <Comments
                            target={{ kind: "review", id: review.id }}
                            path={profilePath}
                            comments={social?.comments ?? []}
                            viewerId={viewerId}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                {hasMoreReviews && reviewsPage < MAX_PAGES && (
                  <MoreLink href={moreHref({ resenhas: reviewsPage + 1 })} />
                )}
              </>
            )}
          </section>

          {/* Atividades recentes */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-gameda-text flex items-center gap-2">
              <Clock className="w-5 h-5 text-gameda-primary" />
              Atividades Recentes
            </h2>

            {!canSeeSessions ? (
              <LockedBox>
                {profile.display_name} não compartilha as sessões.
              </LockedBox>
            ) : sessions.length === 0 ? (
              <EmptyBox>Nenhuma sessão registrada ainda.</EmptyBox>
            ) : (
              <>
                <div className="space-y-4">
                  {sessions.map((session) => {
                    const game =
                      session.library_platforms?.library_entries?.games;
                    const social = sessionSocial.get(session.id);
                    return (
                      <div
                        key={session.id}
                        className="bg-gameda-surface border border-gameda-border rounded-xl p-5 space-y-3 shadow-sm"
                      >
                        <div className="flex items-center justify-between text-xs text-gameda-muted">
                          <span className="font-semibold text-gameda-primary bg-gameda-primary/10 px-2 py-0.5 rounded">
                            {session.library_platforms?.platform ?? "—"}
                          </span>
                          <span className="flex items-center gap-3">
                            {new Date(
                              `${session.played_on}T00:00:00`,
                            ).toLocaleDateString("pt-BR")}
                            {!isOwn && (
                              <ReportButton
                                viewerId={viewerId}
                                target={{ kind: "session", id: session.id }}
                              />
                            )}
                          </span>
                        </div>
                        <h3 className="font-bold text-gameda-text text-base">
                          {game ? (
                            <Link
                              href={`/game/${game.slug}`}
                              className="hover:text-gameda-primary transition-colors"
                            >
                              {game.title}
                            </Link>
                          ) : (
                            "Jogo"
                          )}{" "}
                          <span className="font-normal text-sm text-gameda-text">
                            — sessão de {formatHours(session.duration_minutes)}
                          </span>
                        </h3>
                        {session.comment && (
                          <p className="text-sm text-gameda-text italic break-words">
                            &quot;{session.comment}&quot;
                          </p>
                        )}
                        <div className="pt-3 border-t border-gameda-border space-y-3">
                          <LikeButton
                            target={{ kind: "session", id: session.id }}
                            path={profilePath}
                            initialCount={social?.likeCount ?? 0}
                            initialLiked={social?.liked ?? false}
                            viewerId={viewerId}
                          />
                          <Comments
                            target={{ kind: "session", id: session.id }}
                            path={profilePath}
                            comments={social?.comments ?? []}
                            viewerId={viewerId}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                {hasMoreSessions && sessionsPage < MAX_PAGES && (
                  <MoreLink href={moreHref({ sessoes: sessionsPage + 1 })} />
                )}
              </>
            )}
          </section>
        </div>

        {/* Privacidade */}
        <aside className="space-y-6">
          <div className="bg-gameda-surface border border-gameda-border rounded-xl p-5 space-y-4 shadow-sm">
            <h2 className="text-lg font-bold text-gameda-text flex items-center gap-2">
              <Shield className="w-5 h-5 text-gameda-primary" />
              Privacidade e status
            </h2>
            <p className="text-xs text-gameda-text leading-relaxed">
              O perfil de{" "}
              <strong className="text-gameda-primary">{profile.display_name}</strong>{" "}
              é{" "}
              <strong className="text-gameda-primary">
                {profile.is_private ? "Privado" : "Público"}
              </strong>
              {profile.is_private
                ? ": só a própria pessoa vê as informações."
                : ", permitindo que outros usuários vejam o que ela escolheu compartilhar."}
            </p>
            {isOwn && (
              <Link
                href="/library"
                className="block w-full text-center bg-gameda-primary hover:bg-gameda-primary-dark text-white py-2.5 rounded-xl font-medium text-sm transition-colors shadow-sm"
              >
                Gerenciar minha biblioteca
              </Link>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function ProfilePage({
  params,
  searchParams,
}: ProfilePageProps) {
  return (
    <Suspense fallback={<LoadingSpinner text="Carregando perfil..." />}>
      <ProfileContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}