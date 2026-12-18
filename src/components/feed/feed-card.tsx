import Link from "next/link";
import { Clock, Star, Trophy } from "lucide-react";
import SlugCover from "@/components/ui/slug-cover";
import Avatar from "@/components/ui/avatar";
import LikeButton from "@/components/social/like-button";
import Comments from "@/components/social/comments";
import { formatHours } from "@/lib/library";
import type { FeedItem, FeedKind } from "@/lib/feed";

const kindLabel: Record<FeedKind, string> = {
  session: "registrou uma sessão",
  review: "publicou uma resenha",
  completed: "zerou um jogo",
};

function formatWhen(item: FeedItem) {
  if (item.dateOnly) {
    return `em ${new Date(item.at).toLocaleDateString("pt-BR")}`;
  }
  const minutes = Math.floor((Date.now() - new Date(item.at).getTime()) / 60000);
  if (minutes < 1) return "agora";
  if (minutes < 60) return `há ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `há ${hours} ${hours === 1 ? "hora" : "horas"}`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `há ${days} ${days === 1 ? "dia" : "dias"}`;
  return `em ${new Date(item.at).toLocaleDateString("pt-BR")}`;
}

export default function FeedCard({
  item,
  viewerId,
}: {
  item: FeedItem;
  viewerId: string | null;
}) {
  return (
    <article className="bg-gameda-surface border border-gameda-border rounded-xl p-5 space-y-4 shadow-sm animate-fadeIn">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar
            src={item.user.avatarUrl}
            name={item.user.username}
            className="w-10 h-10 text-base"
          />
          <div className="min-w-0">
            <Link
              href={`/profile/${item.user.username}`}
              className="font-semibold text-gameda-text block truncate hover:text-gameda-primary transition-colors"
            >
              @{item.user.username}
            </Link>
            <span className="text-xs text-gameda-muted">
              {kindLabel[item.kind]} {formatWhen(item)}
            </span>
          </div>
        </div>
        {item.platform && (
          <span className="text-xs bg-gameda-primary/10 text-gameda-primary font-semibold px-2.5 py-1 rounded-full shrink-0">
            {item.platform}
          </span>
        )}
      </header>

      <div className="bg-gameda-bg rounded-lg p-4 flex gap-4 items-center border border-gameda-border">
        <SlugCover
          slug={item.game.slug}
          title={item.game.title}
          className="w-16 h-20 text-lg"
        />
        <div className="space-y-1 min-w-0">
          <Link
            href={`/game/${item.game.slug}`}
            className="font-bold text-gameda-text text-lg hover:text-gameda-primary transition-colors block"
          >
            {item.game.title}
          </Link>
          <div className="flex flex-wrap items-center gap-3 text-sm text-gameda-text">
            {item.minutes !== null && (
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4 text-gameda-primary" />
                {formatHours(item.minutes)}
                {item.kind === "review" && " jogadas"}
              </span>
            )}
            {item.kind === "completed" && (
              <span className="flex items-center gap-1 text-gameda-brown font-medium">
                <Trophy className="w-4 h-4" /> Zerado
              </span>
            )}
            {item.rating !== null && (
              <span className="flex items-center gap-1 text-gameda-brown font-medium">
                <Star className="w-4 h-4 fill-gameda-accent text-gameda-accent" />
                {item.rating}.0
              </span>
            )}
          </div>
          {item.text && (
            <p className="text-sm text-gameda-text italic pt-1 line-clamp-4 break-words">
              &quot;{item.text}&quot;
            </p>
          )}
        </div>
      </div>

      {item.targetId !== null && (item.kind === "session" || item.kind === "review") && (
        <footer className="pt-3 border-t flex flex-row gap-5 border-gameda-border space-y-3">
          <LikeButton
            target={{ kind: item.kind, id: item.targetId }}
            path="/"
            initialCount={item.likeCount}
            initialLiked={item.liked}
            viewerId={viewerId}
          />
          <Comments
            target={{ kind: item.kind, id: item.targetId }}
            path="/"
            comments={item.comments}
            viewerId={viewerId}
          />
        </footer>
      )}
    </article>
  );
}