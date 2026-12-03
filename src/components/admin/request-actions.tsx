"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, X } from "lucide-react";
import { approveRequest, rejectRequest } from "@/app/actions/admin";

const inputClass =
  "w-full bg-gameda-surface border border-gameda-border rounded-none px-3 py-2.5 text-sm text-gameda-text placeholder:text-gameda-muted/70 outline-none transition-colors focus:border-gameda-primary focus:ring-1 focus:ring-gameda-primary/20";

export default function RequestActions({ requestId }: { requestId: number }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [slug, setSlug] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  const run = (action: () => Promise<{ ok: true } | { ok: false; error: string }>) => {
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="text-[0.68rem] font-bold uppercase tracking-wider text-gameda-muted">
            Slug da IGDB <span className="normal-case tracking-normal text-gameda-accent">(obrigatório)</span>
          </span>
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="ex.: hollow-knight-silksong"
            maxLength={100}
            className={inputClass}
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-[0.68rem] font-bold uppercase tracking-wider text-gameda-muted">Observação <span className="normal-case tracking-normal">(opcional)</span></span>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={300}
            className={inputClass}
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="border-l-2 border-gameda-danger bg-gameda-danger/5 px-3 py-2 text-sm font-medium text-gameda-danger">
          {error}
        </p>
      )}

      <div className="flex flex-col-reverse items-stretch justify-end gap-2 sm:flex-row sm:items-center">
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => rejectRequest(requestId, note))}
          className="inline-flex cursor-pointer items-center justify-center gap-2 border border-gameda-border px-4 py-2.5 text-sm font-bold text-gameda-text transition-colors hover:border-gameda-danger/40 hover:bg-gameda-danger/5 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <X className="h-4 w-4 text-gameda-danger" />
          Recusar
        </button>
        <button
          type="button"
          disabled={pending || !slug.trim()}
          onClick={() => run(() => approveRequest(requestId, slug, note))}
          className="inline-flex cursor-pointer items-center justify-center gap-2 bg-gameda-primary px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-gameda-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Check className="h-4 w-4" />
          Aprovar pedido
        </button>
      </div>
    </div>
  );
}
