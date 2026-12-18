"use client";

import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Plus, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { logSession } from "@/app/actions/library";

interface Option {
  slug: string;
  title: string;
  status: string;
  platforms: string[];
}

interface Row {
  status: string;
  updated_at: string | null;
  games: { slug: string; title: string } | null;
  library_platforms: { platform: string }[] | null;
}

const fieldClass =
  "w-full bg-gameda-bg border border-gameda-border rounded-md px-3 py-3 text-sm text-gameda-text placeholder:text-gameda-muted outline-none focus:border-gameda-primary/60";

const today = () => new Date().toLocaleDateString("sv-SE");

export default function QuickSession() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<Option[] | null>(null);

  const [slug, setSlug] = useState("");
  const [platform, setPlatform] = useState("");
  const [date, setDate] = useState(today());
  const [hours, setHours] = useState("1");
  const [mins, setMins] = useState("0");
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Só aparece para quem está logado
  useEffect(() => {
    const supabase = createClient();
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (active) setUserId(data.user?.id ?? null);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setTimeout(() => active && setUserId(session?.user.id ?? null), 0);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Carrega a biblioteca sempre que abrir (jogando primeiro, depois os mais recentes)
  useEffect(() => {
    if (!open || !userId) return;
    let active = true;
    setOptions(null);
    setError(null);
    setDone(false);
    setDate(today());

    createClient()
      .from("library_entries")
      .select("status, updated_at, games(slug, title), library_platforms(platform)")
      .eq("user_id", userId)
      .then(({ data }) => {
        if (!active) return;
        const rows = ((data ?? []) as unknown as Row[]).filter((r) => r.games);
        rows.sort((a, b) => {
          const pa = a.status === "jogando" ? 0 : 1;
          const pb = b.status === "jogando" ? 0 : 1;
          if (pa !== pb) return pa - pb;
          return (b.updated_at ?? "").localeCompare(a.updated_at ?? "");
        });
        const list = rows.map((r) => ({
          slug: r.games!.slug,
          title: r.games!.title,
          status: r.status,
          platforms: (r.library_platforms ?? []).map((p) => p.platform),
        }));
        setOptions(list);
        setSlug(list[0]?.slug ?? "");
        setPlatform(list[0]?.platforms[0] ?? "");
      });

    return () => {
      active = false;
    };
  }, [open, userId]);

  // Foco: entra no modal, fica preso nele e volta ao botão ao fechar. Esc fecha
  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      const dialog = dialogRef.current;
      if (e.key !== "Tab" || !dialog) return;

      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          "a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)",
        ),
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const outside = !dialog.contains(document.activeElement);

      if (e.shiftKey && (outside || document.activeElement === first)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (outside || document.activeElement === last)) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      trigger?.focus();
    };
  }, [open]);

  if (!userId) return null;

  const current = options?.find((o) => o.slug === slug);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (date > today()) {
      setError("A data não pode estar no futuro.");
      return;
    }
    const total = Number(hours || 0) * 60 + Number(mins || 0);

    setSaving(true);
    const result = await logSession({
      slug,
      platform,
      playedOn: date,
      minutes: total,
      comment,
    });
    setSaving(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setDone(true);
    setComment("");
    router.refresh();
    setTimeout(() => setOpen(false), 1000);
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Registrar sessão"
        title="Registrar sessão"
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-gameda-primary text-white transition-colors hover:bg-gameda-primary-dark"
      >
        <Plus size={20} strokeWidth={2.2} />
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-gameda-text/40 p-4 sm:items-center"
            onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
          >
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label="Registrar sessão"
              className="relative w-full max-w-md space-y-5 overflow-hidden border border-gameda-border bg-gameda-surface p-5 sm:p-6 shadow-lg animate-fadeIn"
            >
              <div className="absolute left-0 top-0 h-1 w-20 bg-gameda-accent" />
              <div className="flex items-center justify-between border-b border-gameda-border pb-4">
                <div>
                  <p className="gameda-kicker mb-1">Gameda / atividade</p>
                  <h2 className="gameda-display text-xl font-bold text-gameda-text">Registrar sessão</h2>
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Fechar"
                  className="cursor-pointer text-gameda-muted hover:text-gameda-text"
                >
                  <X size={20} />
                </button>
              </div>

              {options === null ? (
                <p className="py-6 text-center text-sm text-gameda-muted">Carregando...</p>
              ) : options.length === 0 ? (
                <p className="py-6 text-center text-sm text-gameda-muted">
                  Sua biblioteca está vazia.{" "}
                  <Link
                    href="/explore"
                    onClick={() => setOpen(false)}
                    className="font-semibold text-gameda-primary hover:text-gameda-primary-dark"
                  >
                    Adicione um jogo
                  </Link>{" "}
                  para registrar sessões.
                </p>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-gameda-text">Jogo</span>
                    <select
                      value={slug}
                      onChange={(e) => {
                        setSlug(e.target.value);
                        const next = options.find((o) => o.slug === e.target.value);
                        setPlatform(next?.platforms[0] ?? "");
                      }}
                      className={fieldClass}
                    >
                      {options.map((o) => (
                        <option key={o.slug} value={o.slug}>
                          {o.title}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-gameda-text">Plataforma</span>
                      <select
                        value={platform}
                        onChange={(e) => setPlatform(e.target.value)}
                        className={fieldClass}
                      >
                        {(current?.platforms ?? []).map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-gameda-text">Data</span>
                      <input
                        type="date"
                        required
                        value={date}
                        max={today()}
                        onChange={(e) => setDate(e.target.value)}
                        className={fieldClass}
                      />
                    </label>
                  </div>

                  <div className="space-y-1">
                    <span className="text-xs font-medium text-gameda-text">Duração</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        max={24}
                        value={hours}
                        onChange={(e) => setHours(e.target.value)}
                        aria-label="Horas"
                        className={fieldClass}
                      />
                      <span className="text-sm text-gameda-muted">h</span>
                      <input
                        type="number"
                        min={0}
                        max={59}
                        value={mins}
                        onChange={(e) => setMins(e.target.value)}
                        aria-label="Minutos"
                        className={fieldClass}
                      />
                      <span className="text-sm text-gameda-muted">min</span>
                    </div>
                  </div>

                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-gameda-text">
                      Comentário (opcional)
                    </span>
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      maxLength={500}
                      rows={2}
                      placeholder="Como foi essa sessão?"
                      className={`${fieldClass} resize-none`}
                    />
                  </label>

                  {error && (
                    <p role="alert" className="text-sm font-medium text-gameda-danger">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={saving || done || !platform}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-gameda-primary py-3 text-sm font-semibold text-white transition-colors hover:bg-gameda-primary-dark disabled:opacity-60"
                  >
                    {done ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" /> Sessão registrada!
                      </>
                    ) : saving ? (
                      "Salvando..."
                    ) : (
                      "Salvar sessão"
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}