"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, X } from "lucide-react";
import { approveRequest, rejectRequest } from "@/app/actions/admin";

const inputClass =
  "w-full bg-gameda-bg border border-gameda-border rounded-lg px-3 py-2 text-sm text-gameda-text placeholder:text-gameda-muted outline-none focus:border-gameda-primary/60";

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
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="block space-y-1">
          <span className="text-xs font-medium text-gameda-text">
            Slug da IGDB (obrigatório para aprovar)
          </span>
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="ex.: hollow-knight-silksong"
            maxLength={100}
            className={inputClass}
          />
        </label>
        <label className="block space-y-1">
         <span className="text-xs font-medium text-gameda-text">Observação (opcional)</span>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={300}
            className={inputClass}
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="text-sm text-gameda-danger font-medium">
          {error}
        </p>
      )}

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => rejectRequest(requestId, note))}
           className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-gameda-text hover:bg-gameda-sage/50 disabled:opacity-60 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4 text-gameda-danger" />
          Recusar
        </button>
        <button
          type="button"
          disabled={pending || !slug.trim()}
          onClick={() => run(() => approveRequest(requestId, slug, note))}
          className="flex items-center gap-1.5 bg-gameda-primary hover:bg-gameda-primary-dark disabled:opacity-60 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer"
        >
          <Check className="w-4 h-4" />
          Aprovar
        </button>
      </div>
    </div>
  );
}