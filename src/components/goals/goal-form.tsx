"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteGoal, saveGoal } from "@/app/actions/goals";

export default function GoalForm({ current }: { current: number | null }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(String(current ?? 10));
  const [error, setError] = useState<string | null>(null);

  const run = (action: () => Promise<{ ok: true } | { ok: false; error: string }>) => {
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setOpen(false);
      router.refresh();
    });
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-sm font-medium text-gameda-primary hover:text-gameda-primary-dark transition-colors cursor-pointer"
      >
        {current ? "Editar meta" : "Definir meta"}
      </button>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(() => saveGoal(Number(value)));
      }}
      className="flex flex-wrap items-center gap-2"
    >
      <input
        type="number"
        min={1}
        max={1000}
        required
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-label="Quantos jogos você quer zerar este ano"
        className="w-24 bg-gameda-bg border border-gameda-border rounded-lg px-3 py-1.5 text-sm text-gameda-text outline-none focus:border-gameda-primary/60"
      />
      <span className="text-sm text-gameda-muted">jogos zerados</span>
      <button
        type="submit"
        disabled={pending}
        className="bg-gameda-primary hover:bg-gameda-primary-dark disabled:opacity-60 text-white px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer"
      >
        {pending ? "Salvando..." : "Salvar"}
      </button>
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="px-2 py-1.5 text-sm font-medium text-gameda-text hover:bg-gameda-sage/50 rounded-lg transition-colors cursor-pointer"
      >
        Cancelar
      </button>
      {current && (
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => deleteGoal())}
          className="px-2 py-1.5 text-sm font-medium text-gameda-danger hover:bg-gameda-danger/10 rounded-lg transition-colors cursor-pointer"
        >
          Remover
        </button>
      )}
      {error && (
        <p role="alert" className="w-full text-sm font-medium text-gameda-danger">
          {error}
        </p>
      )}
    </form>
  );
}