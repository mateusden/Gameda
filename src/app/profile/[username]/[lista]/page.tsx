import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import Avatar from "@/components/ui/avatar";
import LoadingSpinner from "@/components/ui/loading-spinner";
import { createClient } from "@/lib/supabase/server";
import FollowButton from "@/components/profile/follow-button";

interface PageProps {
  params: Promise<{ username: string; lista: string }>;
}

const LIMIT = 50;

async function FollowListContent({ params }: PageProps) {
  const { username, lista } = await params;
  if (lista !== "seguidores" && lista !== "seguindo") notFound();

  await connection();

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const viewerId = (claimsData?.claims?.sub as string | undefined) ?? null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, username, display_name, is_private")
    .eq("username", username)
    .maybeSingle();

  if (!profile) notFound();

  const isOwn = viewerId === profile.id;
  const canSee = isOwn || !profile.is_private;
  const title = lista === "seguidores" ? "Seguidores" : "Seguindo";

  let people: {
    id: string;
    username: string;
    display_name: string;
    avatar_url: string | null;
    is_private: boolean;
  }[] = [];
  const followingSet = new Set<string>();

  if (canSee) {
    // seguidores: quem tem following_id = perfil; seguindo: quem tem follower_id = perfil
    const ownColumn = lista === "seguidores" ? "following_id" : "follower_id";
    const otherColumn = lista === "seguidores" ? "follower_id" : "following_id";

    const { data: rows } = await supabase
      .from("follows")
      .select(otherColumn)
      .eq(ownColumn, profile.id)
      .limit(LIMIT);

    const ids = ((rows ?? []) as unknown as Record<string, string>[]).map(
      (r) => r[otherColumn],
    );

    if (ids.length > 0) {
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, username, display_name, avatar_url, is_private")
        .in("id", ids);
      people = profiles ?? [];

      if (viewerId) {
        const { data: mine } = await supabase
          .from("follows")
          .select("following_id")
          .eq("follower_id", viewerId)
          .in("following_id", ids);
        for (const row of mine ?? [])
          followingSet.add(row.following_id as string);
      }
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-1 pb-12 sm:px-0">
      <div className="space-y-2">
        <Link
          href={`/profile/${profile.username}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gameda-muted hover:text-gameda-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />@{profile.username}
        </Link>
        <h1 className="gameda-display text-3xl tracking-tight text-gameda-text sm:text-4xl">
          {title}
        </h1>
      </div>

      {!canSee ? (
        <div className="py-8 text-center bg-gameda-surface rounded-xl border border-dashed border-gameda-border flex items-center justify-center gap-2 text-sm text-gameda-muted">
          <Lock className="w-4 h-4" />
          {profile.display_name} não compartilha essa lista.
        </div>
      ) : people.length === 0 ? (
        <div className="py-8 text-center bg-gameda-surface rounded-xl border border-dashed border-gameda-border text-sm text-gameda-muted">
          {lista === "seguidores"
            ? "Ninguém segue este perfil ainda."
            : "Ainda não segue ninguém."}
        </div>
      ) : (
        <ul className="space-y-2">
          {people.map((person) => (
            <li
              key={person.id}
              className="flex min-w-0 items-center gap-3 border-b border-gameda-border bg-gameda-surface px-2 py-3 sm:px-3"
            >
              <Link
                href={`/profile/${person.username}`}
                className="flex min-w-0 flex-1 items-center gap-3 group"
              >
                <Avatar
                  src={person.avatar_url}
                  name={person.username}
                  className="h-10 w-10 shrink-0 text-base"
                />
                <div className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-gameda-text transition-colors group-hover:text-gameda-primary sm:text-base">
                    @{person.username}
                  </span>
                  <span className="block truncate text-xs text-gameda-muted">
                    {person.display_name}
                  </span>
                </div>
              </Link>

              {person.id !== viewerId &&
                (!person.is_private || followingSet.has(person.id)) && (
                  <div className="shrink-0">
                    <FollowButton
                      profileId={person.id}
                      viewerId={viewerId}
                      initialFollowing={followingSet.has(person.id)}
                    />
                  </div>
                )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function FollowListPage({ params }: PageProps) {
  return (
    <Suspense fallback={<LoadingSpinner text="Carregando..." />}>
      <FollowListContent params={params} />
    </Suspense>
  );
}
