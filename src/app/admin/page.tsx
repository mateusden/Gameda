import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock3, Gamepad2, History, Inbox } from "lucide-react";
import LoadingSpinner from "@/components/ui/loading-spinner";
import RequestActions from "@/components/admin/request-actions";
import { createClient } from "@/lib/supabase/server";

interface RequestRow {
  id: number;
  requested_by: string;
  title: string;
  platform: string | null;
  notes: string | null;
  status: "pendente" | "aprovado" | "rejeitado";
  igdb_slug: string | null;
  admin_note: string | null;
  created_at: string;
}

const statusStyle: Record<RequestRow["status"], string> = {
  pendente: "border-gameda-brown/20 bg-gameda-brown/10 text-gameda-brown",
  aprovado: "border-gameda-primary/20 bg-gameda-primary/10 text-gameda-primary",
  rejeitado: "border-gameda-danger/20 bg-gameda-danger/10 text-gameda-danger",
};

async function AdminContent() {
  await connection();

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) notFound();

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) notFound();

  const [pendingRes, doneRes] = await Promise.all([
    supabase
      .from("game_requests")
      .select("id, requested_by, title, platform, notes, status, igdb_slug, admin_note, created_at")
      .eq("status", "pendente")
      .order("created_at", { ascending: true }),
    supabase
      .from("game_requests")
      .select("id, requested_by, title, platform, notes, status, igdb_slug, admin_note, created_at")
      .neq("status", "pendente")
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const pending = (pendingRes.data ?? []) as RequestRow[];
  const done = (doneRes.data ?? []) as RequestRow[];

  const userIds = [...new Set([...pending, ...done].map((r) => r.requested_by))];
  const { data: profilesData } = userIds.length
    ? await supabase.from("profiles").select("id, username").in("id", userIds)
    : { data: [] };
  const usernameOf = new Map(
    (profilesData ?? []).map((p) => [p.id as string, p.username as string])
  );

  const who = (id: string) => {
    const username = usernameOf.get(id);
    return username ? (
      <Link href={`/profile/${username}`} className="font-semibold text-gameda-primary transition-colors hover:text-gameda-primary-dark">
        @{username}
      </Link>
    ) : (
      <span className="font-semibold">Usuário</span>
    );
  };

  return (
    <div className="mx-auto max-w-4xl space-y-10 pb-16">
      <header className="relative overflow-hidden border-b border-gameda-border pb-7">
        <div className="absolute right-0 top-0 hidden select-none font-heading text-[9rem] leading-none text-gameda-brown/[0.045] sm:block">G</div>
        <p className="gameda-kicker mb-3 flex items-center gap-2">
          <span className="h-2 w-2 bg-gameda-accent" />
          Gameda / administração
        </p>
        <div className="relative flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-2xl">
            <h1 className="gameda-display text-4xl font-bold text-gameda-text sm:text-5xl">Pedidos de jogos<span className="text-gameda-accent">.</span></h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-gameda-muted">
              Revise sugestões da comunidade, confira os dados na IGDB e mantenha o catálogo em movimento.
            </p>
          </div>
          <div className="flex items-center gap-2 border-l-2 border-gameda-accent pl-3">
            <span className="font-heading text-3xl font-bold tabular-nums text-gameda-text">{pending.length}</span>
            <span className="max-w-16 text-[0.65rem] font-bold uppercase leading-tight tracking-[0.14em] text-gameda-muted">na fila</span>
          </div>
        </div>
      </header>

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-gameda-border pb-3">
          <div>
            <p className="gameda-kicker mb-1">Aguardando revisão</p>
            <h2 className="font-heading text-2xl font-bold tracking-tight text-gameda-text">Pendentes</h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gameda-muted">
            <Clock3 className="h-3.5 w-3.5 text-gameda-accent" />
            {pending.length} {pending.length === 1 ? "pedido" : "pedidos"}
          </span>
        </div>

        {pending.length === 0 ? (
          <div className="gameda-grain border border-dashed border-gameda-border bg-gameda-surface px-5 py-12 text-center">
            <Inbox className="mx-auto mb-3 h-7 w-7 text-gameda-primary/60" strokeWidth={1.5} />
            <p className="font-heading text-lg font-bold text-gameda-text">Tudo em dia.</p>
            <p className="mt-1 text-sm text-gameda-muted">Nenhum pedido pendente por enquanto.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pending.map((request, index) => (
              <article
                key={request.id}
                className="overflow-hidden border border-gameda-border bg-gameda-surface shadow-[0_2px_8px_rgba(52,58,53,0.035)]"
              >
                <div className="flex items-start gap-3 p-4 sm:gap-5 sm:p-6">
                  <span className="hidden pt-1 font-heading text-sm font-bold tabular-nums text-gameda-accent sm:block">{String(index + 1).padStart(2, "0")}</span>
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="break-words font-heading text-xl font-bold tracking-tight text-gameda-text">{request.title}</h3>
                      {request.platform && (
                        <span className="inline-flex shrink-0 items-center gap-1.5 border border-gameda-border bg-gameda-bg px-2 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-gameda-muted">
                          <Gamepad2 className="h-3 w-3" />
                          {request.platform}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gameda-muted">
                      {who(request.requested_by)} <span className="px-1 text-gameda-accent">/</span> {new Date(request.created_at).toLocaleDateString("pt-BR")}
                    </p>
                    {request.notes && (
                      <p className="whitespace-pre-line break-words border-l-2 border-gameda-sage pl-3 pt-1 text-sm leading-relaxed text-gameda-text">
                        {request.notes}
                      </p>
                    )}
                  </div>
                </div>
                <div className="border-t border-gameda-border bg-gameda-bg/55 px-4 py-4 sm:px-6">
                  <RequestActions requestId={request.id} />
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-gameda-border pb-3">
          <div>
            <p className="gameda-kicker mb-1">Registro de decisões</p>
            <h2 className="font-heading text-2xl font-bold tracking-tight text-gameda-text">Últimos analisados</h2>
          </div>
          <History className="h-5 w-5 text-gameda-brown/60" strokeWidth={1.6} />
        </div>

        {done.length === 0 ? (
          <div className="border border-dashed border-gameda-border px-5 py-8 text-center text-sm text-gameda-muted">
            <CheckCircle2 className="mx-auto mb-2 h-5 w-5 text-gameda-primary/60" />
            Nada analisado ainda.
          </div>
        ) : (
          <div className="divide-y divide-gameda-border border-y border-gameda-border">
            {done.map((request) => (
              <div key={request.id} className="flex items-start justify-between gap-3 py-4">
                <div className="min-w-0 space-y-1">
                  <p className="break-words font-heading font-bold text-gameda-text">{request.title}</p>
                  <p className="break-words text-xs leading-relaxed text-gameda-muted">
                    {who(request.requested_by)}
                    {request.igdb_slug && (
                      <>
                        {" "}<span className="px-1 text-gameda-accent">/</span>{" "}
                        <Link href={`/game/${request.igdb_slug}`} className="text-gameda-primary transition-colors hover:text-gameda-primary-dark">
                          /game/{request.igdb_slug}
                        </Link>
                      </>
                    )}
                    {request.admin_note && ` • ${request.admin_note}`}
                  </p>
                </div>
                <span className={`shrink-0 border px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-wider ${statusStyle[request.status]}`}>
                  {request.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<LoadingSpinner text="Carregando pedidos..." />}>
      <AdminContent />
    </Suspense>
  );
}
