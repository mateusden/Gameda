
"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { CheckCircle2, PlusCircle } from "lucide-react";
import { requestGame } from "@/app/actions/requests";
import { createClient } from "@/lib/supabase/client";

const inputClass =
  "w-full bg-gameda-bg border border-gameda-border rounded-lg px-3 py-2 text-sm text-gameda-text placeholder:text-gameda-muted outline-none focus:border-gameda-primary/60";

export default function RequestGame({ initialTitle }: { initialTitle: string }) {
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(initialTitle);
  const [platform, setPlatform] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    createClient()
      .auth.getUser()
      .then(({ data }) => setLoggedIn(Boolean(data.user)));
  }, []);

  if (sent) {
    return (
      <p className="inline-flex items-center gap-2 text-sm font-medium text-gameda-primary">
        <CheckCircle2 className="w-5 h-5" />
        Pedido enviado! Vamos analisar e adicionar ao catálogo.
      </p>
    );
  }

  if (loggedIn === false) {
    return (
      <Link
        href="/login"
        className="inline-flex items-center gap-2 bg-gameda-primary hover:bg-gameda-primary-dark text-white px-4 py-2.5 rounded-xl font-medium transition-colors shadow-sm"
      >
        <PlusCircle className="w-5 h-5" />
        Entre para solicitar inclusão
      </Link>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setTitle(initialTitle);
          setOpen(true);
        }}
        className="inline-flex items-center gap-2 bg-gameda-primary hover:bg-gameda-primary-dark active:scale-95 text-white px-4 py-2.5 rounded-xl font-medium transition-all shadow-sm cursor-pointer"
      >
        <PlusCircle className="w-5 h-5" />
        Solicitar inclusão
      </button>
    );
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await requestGame(title, platform, notes);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSent(true);
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-md text-left space-y-3 bg-gameda-bg border border-gameda-border rounded-xl p-4 animate-fadeIn"
    >
      <label className="block space-y-1">
        <span className="text-xs font-medium text-gameda-text">
          Nome do jogo
        </span>
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={120}
          className={`${inputClass} bg-gameda-surface`}
        />
      </label>

      <label className="block space-y-1">
        <span className="text-xs font-medium text-gameda-text">
          Plataforma (opcional)
        </span>
        <input
          value={platform}
          onChange={(e) => setPlatform(e.target.value)}
          maxLength={60}
          placeholder="Ex.: PC, Switch"
          className={`${inputClass} bg-gameda-surface`}
        />
      </label>

      <label className="block space-y-1">
        <span className="text-xs font-medium text-gameda-text">
          Observação ou link (opcional)
        </span>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          maxLength={500}
          rows={2}
          className={`${inputClass} bg-gameda-surface resize-none`}
        />
      </label>

      {error && (
        <p role="alert" className="text-sm text-gameda-danger font-medium">
          {error}
        </p>
      )}

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="px-3 py-2 rounded-lg text-sm font-medium text-gameda-text hover:bg-gameda-sage/50 transition-colors cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={pending}
          className="bg-gameda-primary hover:bg-gameda-primary-dark disabled:opacity-60 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer"
        >
          {pending ? "Enviando..." : "Enviar pedido"}
        </button>
      </div>
    </form>
  );
}
