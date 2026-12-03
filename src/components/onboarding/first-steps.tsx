import Link from "next/link";
import { Check, Circle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export default async function FirstSteps() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = (data?.claims?.sub as string | undefined) ?? null;
  if (!userId) return null;

  const [profile, library, following] = await Promise.all([
    supabase
      .from("profiles")
      .select("avatar_url, bio")
      .eq("id", userId)
      .maybeSingle(),
    supabase
      .from("library_entries")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
    supabase
      .from("follows")
      .select("following_id", { count: "exact", head: true })
      .eq("follower_id", userId),
  ]);

  // Se alguma consulta falhar, melhor não mostrar nada do que mostrar errado
  if (profile.error || library.error || following.error) return null;

  const steps = [
    {
      done: Boolean(profile.data?.avatar_url && profile.data?.bio?.trim()),
      label: "Complete seu perfil com foto e bio",
      href: "/settings/profile",
    },
    {
      done: (library.count ?? 0) > 0,
      label: "Adicione seu primeiro jogo à biblioteca",
      href: "/jogadores",
    },
    {
      done: (following.count ?? 0) > 0,
      label: "Siga alguém para ver o que está jogando",
      href: "/explore",
    },
  ];

  const doneCount = steps.filter((step) => step.done).length;
  if (doneCount === steps.length) return null;

  return (
    <section className="relative overflow-hidden border border-gameda-border bg-gameda-surface p-5 sm:p-6 shadow-sm space-y-5">\n      <div className="absolute left-0 top-0 h-1 w-16 bg-gameda-accent" />
      <div className="flex items-center justify-between gap-3">
        <div>\n          <p className="gameda-kicker mb-1">Gameda / começo</p>\n          <h2 className="gameda-display text-xl font-bold text-gameda-text">Primeiros passos</h2>\n        </div>
        <span className="text-xs font-semibold text-gameda-primary bg-gameda-sage/70 px-2.5 py-1 rounded-md">
          {doneCount} de {steps.length}
        </span>
      </div>

      <ul className="space-y-1 divide-y divide-gameda-border/70">
        {steps.map((step) => (
          <li key={step.label}>
            {step.done ? (
              <span className="flex items-center gap-3 px-2 py-3 text-sm text-gameda-muted line-through">
                <Check className="w-5 h-5 shrink-0 text-gameda-primary" />
                {step.label}
              </span>
            ) : (
              <Link
                href={step.href}
                className="flex items-center gap-3 px-2 py-3 text-sm font-medium text-gameda-text hover:bg-gameda-sage/50 transition-colors"
              >
                <Circle className="w-5 h-5 shrink-0 text-gameda-muted" />
                {step.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}