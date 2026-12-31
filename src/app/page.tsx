import { Suspense } from "react";
import type { Metadata } from "next";
import JsonLd from "@/components/seo/json-ld";
import { pageMetadata } from "@/lib/seo";
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/site";
import { connection } from "next/server";
import Link from "next/link";
import { PlusCircle, Compass, Users, Goal } from "lucide-react";
import SlugCover from "@/components/ui/slug-cover";
import LoadingSpinner from "@/components/ui/loading-spinner";
import FeedCard from "@/components/feed/feed-card";
import { createClient } from "@/lib/supabase/server";
import { loadFeed, FEED_PAGE_SIZE } from "@/lib/feed";
import { loadRecommendations } from "@/lib/recommendations";
import FirstSteps from "@/components/onboarding/first-steps";
import Landing from "@/components/landing/landing";
import GoalCard from "@/components/goals/goal-card";
import WeeklyReleases from "@/components/home/weekly-releases";

const HOME_TITLE = "Gameda: biblioteca de jogos, sessões e resenhas";

export const metadata: Metadata = {
  ...pageMetadata({ title: HOME_TITLE, description: SITE_DESCRIPTION, path: "/" }),
  title: { absolute: HOME_TITLE },
};

const MAX_FEED_PAGES = 10;

type HomeSearchParams = Promise<{ feed?: string }>;

async function Recommendations() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const viewerId = (data?.claims?.sub as string | undefined) ?? null;
  const items = await loadRecommendations(supabase, viewerId);

  if (items.length === 0) {
    return (
      <p className="text-sm text-gameda-muted">
        Sem recomendações por enquanto.
      </p>
    );
  }

  return (
    <div className="space-y-1">
      {items.map((jogo) => (
        <Link
          key={jogo.slug}
          href={`/game/${jogo.slug}`}
          className="flex items-center gap-3 p-2 hover:bg-gameda-sage/50 rounded-lg transition-colors group"
        >
          <SlugCover
            slug={jogo.slug}
            title={jogo.title}
            className="w-10 h-14 text-sm"
          />
          <div className="flex-1 min-w-0">
            <span className="font-medium text-gameda-text text-sm block group-hover:text-gameda-primary transition-colors truncate">
              {jogo.title}
            </span>
            <span className="text-xs text-gameda-muted block truncate">
              {jogo.fromGameda > 0
                ? `Em ${jogo.fromGameda} ${jogo.fromGameda === 1 ? "biblioteca" : "bibliotecas"}`
                : jogo.genre || "Popular"}
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

function EmptyBox({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="py-12 text-center bg-gameda-surface rounded-xl border border-dashed border-gameda-border space-y-2">
      <p className="font-semibold text-gameda-text">{title}</p>
      {children && <p className="text-sm text-gameda-muted">{children}</p>}
    </div>
  );
}

const DISCOVER_SIZE = 10;

async function Discover() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const viewerId = (data?.claims?.sub as string | undefined) ?? null;
  if (!viewerId) return null;

  const { items } = await loadFeed(supabase, viewerId, DISCOVER_SIZE, "discover");

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-gameda-text flex items-center gap-2 border-b border-gameda-brown/20 pb-3">
        <Compass className="w-5 h-5 text-gameda-primary" />
        Descobrir
      </h2>
      <p className="text-sm text-gameda-muted -mt-2">
        Atividades recentes de jogadores que você ainda não segue.
      </p>

      {items.length === 0 ? (
        <EmptyBox title="Nada para descobrir por enquanto">
          Quando mais gente compartilhar sessões e resenhas, elas aparecem aqui.
        </EmptyBox>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <FeedCard key={item.key} item={item} viewerId={viewerId} />
          ))}
        </div>
      )}
    </section>
  );
}

async function Feed({ searchParams }: { searchParams: HomeSearchParams }) {
  const { feed } = await searchParams;
  const page = Math.min(
    Math.max(parseInt(feed ?? "1", 10) || 1, 1),
    MAX_FEED_PAGES,
  );

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const viewerId = (data?.claims?.sub as string | undefined) ?? null;

  if (!viewerId) {
    return (
      <EmptyBox title="Entre para ver o que seus amigos estão jogando">
        <Link
          href="/login"
          className="font-semibold text-gameda-primary hover:text-gameda-primary-dark"
        >
          Entrar ou criar conta
        </Link>
      </EmptyBox>
    );
  }

  const { items, followingCount, hasMore } = await loadFeed(
    supabase,
    viewerId,
    FEED_PAGE_SIZE * page,
  );

  if (followingCount === 0) {
    return (
      <EmptyBox title="Seu feed está vazio por enquanto">
        Siga outros jogadores para ver o que eles estão jogando. Comece por{" "}
        <Link
          href="/jogadores"
          className="font-semibold text-gameda-primary hover:text-gameda-primary-dark"
        >
          Jogadores
        </Link>
        .
      </EmptyBox>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyBox title="Ainda não há atividades">
        Quem você segue ainda não registrou sessões, resenhas nem zerou jogos
        (ou não compartilha).
      </EmptyBox>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <FeedCard key={item.key} item={item} viewerId={viewerId} />
      ))}

      {hasMore && page < MAX_FEED_PAGES && (
        <div className="text-center pt-2">
          <Link
            href={`/?feed=${page + 1}`}
            scroll={false}
            className="inline-block bg-gameda-surface hover:bg-gameda-sage/50 border border-gameda-border text-gameda-text px-5 py-2.5 rounded-xl font-medium text-sm transition-colors"
          >
            Ver mais atividades
          </Link>
        </div>
      )}
    </div>
  );
}

function HomeLoggedIn({
  searchParams,
  viewerId,
}: {
  searchParams: HomeSearchParams;
  viewerId: string;
}) {
  return (
    <div className="space-y-8 pb-12">
      <section className="relative overflow-hidden border border-gameda-brown/20 bg-gameda-surface p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <h1 className="gameda-display text-3xl sm:text-4xl text-gameda-text">
            Bem-vindo de volta ao Gameda.
          </h1>
          <p className="text-gameda-text max-w-xl text-sm sm:text-base">
            Organize sua biblioteca, registre suas sessões de jogatina e veja o
            que seus amigos estão jogando hoje.
          </p>
        </div>
        <Link
          href="/library"
          className="flex items-center gap-2 bg-gameda-primary hover:bg-gameda-primary-dark active:scale-95 text-[#F5F0E6] px-5 py-3 font-semibold transition-all shrink-0"
        >
          <PlusCircle className="w-5 h-5" />
          Adicionar à biblioteca
        </Link>
      </section>

      <Suspense fallback={null}>
        <FirstSteps />
      </Suspense>

      <Suspense fallback={null}>
        <GoalCard userId={viewerId} isOwn />
      </Suspense>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold text-gameda-text flex items-center gap-2">
            <Users className="w-5 h-5 text-gameda-primary" />
            Atividades de quem você segue
          </h2>
          <Suspense fallback={<LoadingSpinner text="Carregando feed..." />}>
            <Feed searchParams={searchParams} />
          </Suspense>

          <Suspense fallback={<LoadingSpinner text="Carregando descobertas..." />}>
            <Discover />
          </Suspense>
        </div>

        <div className="space-y-8">
          <Suspense fallback={null}>
            <WeeklyReleases />
          </Suspense>
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-gameda-text">Recomendações</h2>
            <Suspense fallback={<LoadingSpinner text="Carregando..." />}>
              <Recommendations />
            </Suspense>
          </section>
        </div>
      </div>
    </div>
  );
}

async function HomeGate({ searchParams }: { searchParams: HomeSearchParams }) {
  await connection();

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const viewerId = (data?.claims?.sub as string | undefined) ?? null;

  if (!viewerId) {
    return (
      <>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "Gameda",
            url: `${SITE_URL}/`,
            description: SITE_DESCRIPTION,
            inLanguage: "pt-BR",
          }}
        />
        <Landing />
      </>
    );
  }
  return <HomeLoggedIn searchParams={searchParams} viewerId={viewerId} />;
}

export default function Home({
  searchParams,
}: {
  searchParams: HomeSearchParams;
}) {
  return (
    <Suspense fallback={<LoadingSpinner text="Carregando..." />}>
      <HomeGate searchParams={searchParams} />
    </Suspense>
  );
}
