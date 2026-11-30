import type { SupabaseClient } from "@supabase/supabase-js";
import type { CommentItem } from "@/components/social/comments";

export type FeedKind = "session" | "review" | "completed";
export type FeedScope = "following" | "discover";

export interface FeedItem {
  key: string;
  kind: FeedKind;
  at: string; // ISO, usado para ordenar
  dateOnly: boolean; // mantido por compatibilidade com a home
  user: { username: string; avatarUrl: string | null };
  game: { slug: string; title: string };
  platform: string | null;
  minutes: number | null;
  rating: number | null;
  text: string | null;
  targetId: number | null; // id da sessão ou resenha (null em "zerou")
  likeCount: number;
  liked: boolean;
  comments: CommentItem[];
}

export const FEED_PAGE_SIZE = 20;

interface SessionRow {
  id: number;
  user_id: string;
  played_on: string;
  created_at: string;
  duration_minutes: number;
  comment: string | null;
  library_platforms: {
    platform: string;
    library_entries: { games: { slug: string; title: string } | null } | null;
  } | null;
}

interface ReviewRow {
  id: number;
  user_id: string;
  rating: number;
  body: string;
  minutes_at_review: number;
  created_at: string;
  games: { slug: string; title: string } | null;
}

interface CompletedRow {
  id: number;
  user_id: string;
  completed_at: string;
  games: { slug: string; title: string } | null;
  library_platforms: { platform: string }[] | null;
}

interface LikeRow {
  review_id: number | null;
  session_id: number | null;
  user_id: string;
}

type CommentRow = CommentItem & { review_id: number | null; session_id: number | null };

export async function loadFeed(
  supabase: SupabaseClient,
  viewerId: string,
  limit = FEED_PAGE_SIZE,
  scope: FeedScope = "following"
) {
  const { data: follows } = await supabase
    .from("follows")
    .select("following_id")
    .eq("follower_id", viewerId);

  const followingIds = (follows ?? []).map((f) => f.following_id as string);
  if (scope === "following" && followingIds.length === 0) {
    return { items: [] as FeedItem[], followingCount: 0, hasMore: false };
  }

  // following: só quem eu sigo. discover: todo mundo, menos eu e quem eu já sigo.
  // A privacidade (perfil privado, show_* e bloqueios) é aplicada pelas políticas do banco.
  const userOp = scope === "following" ? "in" : "not.in";
  const userList = `(${(scope === "following" ? followingIds : [viewerId, ...followingIds]).join(",")})`;

  // Pede um item a mais em cada consulta só para saber se existe próxima página
  const fetchLimit = limit + 1;

  const [sessionsRes, reviewsRes, completedRes] = await Promise.all([
    supabase
      .from("sessions")
      .select(
        "id, user_id, played_on, created_at, duration_minutes, comment, library_platforms(platform, library_entries(games(slug, title)))"
      )
      .filter("user_id", userOp, userList)
      .order("created_at", { ascending: false })
      .limit(fetchLimit),
    supabase
      .from("reviews")
      .select("id, user_id, rating, body, minutes_at_review, created_at, games(slug, title)")
      .filter("user_id", userOp, userList)
      .order("created_at", { ascending: false })
      .limit(fetchLimit),
    supabase
      .from("library_entries")
      .select("id, user_id, completed_at, games(slug, title), library_platforms(platform)")
      .filter("user_id", userOp, userList)
      .not("completed_at", "is", null)
      .order("completed_at", { ascending: false })
      .limit(fetchLimit),
  ]);

  const sessionRows = (sessionsRes.data ?? []) as unknown as SessionRow[];
  const reviewRows = (reviewsRes.data ?? []) as unknown as ReviewRow[];
  const completedRows = (completedRes.data ?? []) as unknown as CompletedRow[];

  // Perfis só dos autores que apareceram
  const authorIds = [
    ...new Set([...sessionRows, ...reviewRows, ...completedRows].map((r) => r.user_id)),
  ];
  const { data: profilesData } =
    authorIds.length > 0
      ? await supabase.from("profiles").select("id, username, avatar_url").in("id", authorIds)
      : { data: [] };

  const profiles = new Map(
    (profilesData ?? []).map((p) => [
      p.id as string,
      { username: p.username as string, avatarUrl: (p.avatar_url as string | null) ?? null },
    ])
  );

  const items: FeedItem[] = [];

  for (const s of sessionRows) {
    const game = s.library_platforms?.library_entries?.games;
    const user = profiles.get(s.user_id);
    if (!game || !user) continue;
    items.push({
      key: `session-${s.id}`,
      kind: "session",
      at: s.created_at,
      dateOnly: false,
      user,
      game,
      platform: s.library_platforms?.platform ?? null,
      minutes: s.duration_minutes,
      rating: null,
      text: s.comment,
      targetId: s.id,
      likeCount: 0,
      liked: false,
      comments: [],
    });
  }

  for (const r of reviewRows) {
    const user = profiles.get(r.user_id);
    if (!r.games || !user) continue;
    items.push({
      key: `review-${r.id}`,
      kind: "review",
      at: r.created_at,
      dateOnly: false,
      user,
      game: r.games,
      platform: null,
      minutes: r.minutes_at_review,
      rating: r.rating,
      text: r.body,
      targetId: r.id,
      likeCount: 0,
      liked: false,
      comments: [],
    });
  }

  for (const c of completedRows) {
    const user = profiles.get(c.user_id);
    if (!c.games || !user) continue;
    items.push({
      key: `completed-${c.id}`,
      kind: "completed",
      at: c.completed_at,
      dateOnly: false,
      user,
      game: c.games,
      platform: (c.library_platforms ?? []).map((p) => p.platform).join(", ") || null,
      minutes: null,
      rating: null,
      text: null,
      targetId: null,
      likeCount: 0,
      liked: false,
      comments: [],
    });
  }

  items.sort((a, b) => b.at.localeCompare(a.at));
  const hasMore = items.length > limit;
  const top = items.slice(0, limit);

  // Curtidas e comentários só dos itens que ficaram
  const reviewIds = top.filter((i) => i.kind === "review").map((i) => i.targetId as number);
  const sessionIds = top.filter((i) => i.kind === "session").map((i) => i.targetId as number);

  const fetchLikes = async (column: "review_id" | "session_id", ids: number[]) => {
    if (ids.length === 0) return [] as LikeRow[];
    const { data } = await supabase
      .from("likes")
      .select("review_id, session_id, user_id")
      .in(column, ids);
    return (data ?? []) as LikeRow[];
  };

  const fetchComments = async (column: "review_id" | "session_id", ids: number[]) => {
    if (ids.length === 0) return [] as CommentRow[];
    const { data } = await supabase
      .from("comments")
      .select(
        "id, user_id, review_id, session_id, parent_id, body, created_at, profiles(username, avatar_url)"
      )
      .in(column, ids)
      .order("created_at", { ascending: true });
    return (data ?? []) as unknown as CommentRow[];
  };

  const [reviewLikes, sessionLikes, reviewComments, sessionComments] = await Promise.all([
    fetchLikes("review_id", reviewIds),
    fetchLikes("session_id", sessionIds),
    fetchComments("review_id", reviewIds),
    fetchComments("session_id", sessionIds),
  ]);

  for (const item of top) {
    if (item.targetId === null) continue;
    const isReview = item.kind === "review";
    const likes = (isReview ? reviewLikes : sessionLikes).filter((l) =>
      isReview ? l.review_id === item.targetId : l.session_id === item.targetId
    );
    item.likeCount = likes.length;
    item.liked = likes.some((l) => l.user_id === viewerId);
    item.comments = (isReview ? reviewComments : sessionComments).filter((c) =>
      isReview ? c.review_id === item.targetId : c.session_id === item.targetId
    );
  }

  return { items: top, followingCount: followingIds.length, hasMore };
}