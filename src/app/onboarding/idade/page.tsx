"use client";

import { Suspense, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { saveBirthDate } from "@/app/actions/age";
import { brToIso, isOldEnough, maskDate, MIN_AGE } from "@/lib/age";

function AgeForm() {
  const router = useRouter();
  const params = useSearchParams();
  const rawNext = params.get("next") ?? "/";
  // Só aceita caminhos do próprio site
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/";

  const [date, setDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const iso = brToIso(date);
    if (!iso) {
      setError("Data inválida. Use dia/mês/ano, por exemplo 15/11/2000.");
      return;
    }
    if (!isOldEnough(iso)) {
      setError(`O Gameda é para maiores de ${MIN_AGE} anos.`);
      return;
    }

    startTransition(async () => {
      const result = await saveBirthDate(iso);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.replace(next);
      router.refresh();
    });
  };

  const handleSignOut = async () => {
    await createClient().auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-md py-8 sm:py-12">
      <div className="relative overflow-hidden border border-gameda-border bg-gameda-surface p-6 sm:p-9 shadow-sm space-y-6">
        <div className="absolute left-0 top-0 h-1 w-20 bg-gameda-accent" />
        <div className="space-y-2">
          <p className="gameda-kicker">Gameda / boas-vindas</p>
          <h1 className="gameda-display text-3xl sm:text-4xl font-bold text-gameda-text">
            Só mais uma coisa
          </h1>
          <p className="text-sm text-gameda-muted">
            O Gameda é para maiores de {MIN_AGE} anos. Informe sua data de nascimento para
            continuar. Ela não aparece no seu perfil nem é usada para anúncios.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-gameda-text">Data de nascimento</span>
            <input
              type="text"
              inputMode="numeric"
              required
              value={date}
              onChange={(e) => setDate(maskDate(e.target.value))}
              placeholder="dd/mm/aaaa"
              maxLength={10}
              className="w-full bg-gameda-bg border border-gameda-border rounded-md px-3 py-3 text-sm text-gameda-text placeholder:text-gameda-muted focus:border-gameda-primary outline-none transition-colors"
            />
          </label>

          {error && (
            <p role="alert" className="text-sm text-gameda-danger font-medium">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="w-full bg-gameda-primary hover:bg-gameda-primary-dark active:scale-95 disabled:opacity-60 text-white py-2.5 rounded-md font-semibold transition-all shadow-sm cursor-pointer"
          >
            {pending ? "Salvando..." : "Continuar"}
          </button>
        </form>

        <button
          type="button"
          onClick={handleSignOut}
          className="w-full text-sm text-gameda-muted hover:text-gameda-danger transition-colors cursor-pointer"
        >
          Sair da conta
        </button>
      </div>
    </div>
  );
}

export default function AgePage() {
  return (
    <Suspense fallback={null}>
      <AgeForm />
    </Suspense>
  );
}