
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Status = "loading" | "ready" | "nosession";

function translateError(message: string) {
  if (message.includes("should be different")) return "A nova senha precisa ser diferente da atual.";
  if (message.includes("Password should be")) return "A senha precisa ter pelo menos 6 caracteres.";
  return "Não foi possível atualizar a senha. Tente de novo.";
}

export default function UpdatePasswordPage() {
  const router = useRouter();
  const [status, setStatus] = useState<Status>("loading");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    createClient()
      .auth.getUser()
      .then(({ data }) => setStatus(data.user ? "ready" : "nosession"));
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }
    if (password !== confirm) {
      setError("As senhas não são iguais.");
      return;
    }

    setSaving(true);
    const { error } = await createClient().auth.updateUser({ password });

    if (error) {
      setError(translateError(error.message));
      setSaving(false);
      return;
    }

    router.replace("/");
    router.refresh();
  };

  const inputClass =
    "w-full bg-gameda-bg/70 border border-gameda-border rounded-md px-3 py-3 text-sm text-gameda-text placeholder:text-gameda-muted focus:border-gameda-primary focus:bg-gameda-surface outline-none transition-colors";

  if (status === "loading") return null;

  if (status === "nosession") {
    return (
      <div className="mx-auto max-w-md py-8 sm:py-14">
        <div className="relative overflow-hidden border border-gameda-border bg-gameda-surface p-6 sm:p-9 shadow-sm space-y-4">
          <div className="absolute left-0 top-0 h-1 w-20 bg-gameda-accent" />
          <p className="gameda-kicker">Gameda / conta</p>
          <h1 className="gameda-display text-3xl sm:text-4xl font-bold text-gameda-text">
            Link expirado
          </h1>
          <p className="text-sm text-gameda-muted">
            Não encontramos uma sessão de recuperação. Peça um novo link.
          </p>
          <Link
            href="/recuperar-senha"
            className="inline-block bg-gameda-primary hover:bg-gameda-primary-dark text-white px-5 py-2.5 rounded-md font-semibold text-sm transition-colors"
          >
            Pedir novo link
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md py-8 sm:py-12">
      <div className="relative overflow-hidden border border-gameda-border bg-gameda-surface p-6 sm:p-9 shadow-sm space-y-6">
        <div className="absolute left-0 top-0 h-1 w-20 bg-gameda-accent" />
        <div className="space-y-2">
          <p className="gameda-kicker">Gameda / conta</p>
          <h1 className="gameda-display text-3xl sm:text-4xl font-bold text-gameda-text">
            Nova senha
          </h1>
          <p className="text-sm text-gameda-muted">
            Escolha a nova senha da sua conta.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-gameda-text">
              Nova senha
            </span>
            <input
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo de 6 caracteres"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-gameda-text">
              Repita a nova senha
            </span>
            <input
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className={inputClass}
            />
          </label>

          {error && (
            <p role="alert" className="text-sm text-gameda-danger font-medium">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gameda-primary hover:bg-gameda-primary-dark active:scale-95 disabled:opacity-60 text-white py-2.5 rounded-md font-semibold transition-all shadow-sm cursor-pointer"
          >
            {saving ? "Salvando..." : "Salvar nova senha"}
          </button>
        </form>
      </div>
    </div>
  );
}
