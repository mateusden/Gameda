import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import Form from "next/form";
import { Lock, Search } from "lucide-react";
import Avatar from "@/components/ui/avatar";
import LoadingSpinner from "@/components/ui/loading-spinner";
import { createClient } from "@/lib/supabase/server";

type PlayersSearchParams = Promise<{ q?: string }>;

interface PlayerRow {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  is_private: boolean;
}

// @ automático de quem ainda não escolheu o próprio
const AUTO_USERNAME = "^user_[0-9a-f]{10}$";

// Tira caracteres que têm significado especial na consulta
function cleanTerm(raw: string) {
  return raw
    .replace(/^@/, "")
    .replace(/[%,()"\\*]/g, " ")
    .trim()
    .slice(0, 40);
}

async function Players({ searchParams }: { searchParams: PlayersSearchParams }) {
  const { q } = await searchParams;
  const term = cleanTerm(q ?? "");
  const searching = term.length >= 2;

  await connection();

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const viewerId = (data?.claims?.sub as string | undefined) ?? null;

  let query = supabase
    .from("profiles")
    .select("id, username, display_name, avatar_url, is_private");

  if (viewerId) query = query.neq("id", viewerId);

  const { data: rows } = searching
    ? await query
        .or(`username.ilike.%${term}%,display_name.ilike.%${term}%`)
        .order("username")
        .limit(24)
    : await query
        .not("username", "match", AUTO_USERNAME)
        .order("created_at", { ascending: false })
        .limit(12);

  const players = (rows ?? []) as PlayerRow[];

  return (
    <div className="space-y-8 pb-12">
      <div className="border-b border-gameda-border pb-6 space-y-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gameda-text">
            Jogadores
          </h1>
          <p className="text-gameda-text text-sm sm:text-base mt-1">
            Encontre pessoas para seguir e ver o que elas estão jogando.
          </p>
        </div>

        <Form action="/jogadores" className="relative block max-w-xl">
          <label>
            <span className="sr-only">Buscar jogadores</span>
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gameda-muted" />
            <input
              type="search"
              name="q"
              defaultValue={q ?? ""}
              placeholder="Buscar por @usuário ou nome..."
              className="w-full bg-gameda-surface border border-gameda-border rounded-xl pl-12 pr-4 py-3 text-sm text-gameda-text placeholder:text-gameda-muted focus:border-gameda-primary/60 outline-none transition-colors"
            />
          </label>
        </Form>

        {q && !searching && (
          <p className="text-sm text-gameda-muted">
            Digite pelo menos 2 letras para buscar.
          </p>
        )}
      </div>

      <h2 className="text-lg font-bold text-gameda-text">
        {searching ? `Resultados para "${term}"` : "Quem entrou recentemente"}
      </h2>

      {players.length === 0 ? (
        <div className="py-12 text-center bg-gameda-surface rounded-xl border border-dashed border-gameda-border space-y-1">
          <p className="font-semibold text-gameda-text">
            {searching ? "Nenhum jogador encontrado" : "Ainda não há jogadores para mostrar"}
          </p>
          {searching && (
            <p className="text-sm text-gameda-muted">
              Tente outro nome ou confira o @ digitado.
            </p>
          )}
        </div>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
          {players.map((player) => (
            <li key={player.id}>
              <Link
                href={`/profile/${player.username}`}
                className="bg-gameda-surface border border-gameda-border rounded-xl p-4 shadow-sm hover:border-gameda-primary/50 hover:shadow-md transition-all duration-200 flex items-center gap-3 group"
              >
                <Avatar
                  src={player.avatar_url}
                  name={player.username}
                  className="w-12 h-12 text-lg"
                />
                <div className="min-w-0 flex-1">
                  <span className="font-semibold text-gameda-text block truncate group-hover:text-gameda-primary transition-colors">
                    {player.display_name || player.username}
                  </span>
                  <span className="text-xs text-gameda-muted block truncate">
                    @{player.username}
                  </span>
                </div>
                {player.is_private && (
                  <Lock
                    className="w-4 h-4 shrink-0 text-gameda-muted"
                    aria-label="Perfil privado"
                  />
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function PlayersPage({
  searchParams,
}: {
  searchParams: PlayersSearchParams;
}) {
  return (
    <Suspense fallback={<LoadingSpinner text="Carregando jogadores..." />}>
      <Players searchParams={searchParams} />
    </Suspense>
  );
}