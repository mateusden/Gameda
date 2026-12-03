
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface EditableProfile {
  id: string;
  username: string;
  display_name: string;
  bio: string | null;
  is_private: boolean;
  show_library: boolean;
  show_sessions: boolean;
  show_reviews: boolean;
}

export default function EditProfileForm({
  profile,
}: {
  profile: EditableProfile;
}) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(profile.display_name);
  const [username, setUsername] = useState(profile.username);
  const [bio, setBio] = useState(profile.bio ?? "");
  const [isPrivate, setIsPrivate] = useState(profile.is_private);
  const [showLibrary, setShowLibrary] = useState(profile.show_library);
  const [showSessions, setShowSessions] = useState(profile.show_sessions);
  const [showReviews, setShowReviews] = useState(profile.show_reviews);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!/^[a-z0-9_]{3,20}$/.test(username)) {
      setError("O @ precisa ter de 3 a 20 caracteres: letras minúsculas, números ou _.");
      return;
    }
    if (!displayName.trim()) {
      setError("O nome não pode ficar vazio.");
      return;
    }

    setSaving(true);
    const supabase = createClient();
    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        display_name: displayName.trim(),
        username,
        bio: bio.trim() || null,
        is_private: isPrivate,
        show_library: showLibrary,
        show_sessions: showSessions,
        show_reviews: showReviews,
      })
      .eq("id", profile.id);

    if (updateError) {
      setError(
        updateError.code === "23505"
          ? "Esse @ já está em uso. Escolha outro."
          : "Não foi possível salvar. Tente de novo."
      );
      setSaving(false);
      return;
    }

    // Avisa o cabeçalho para atualizar o nome
    window.dispatchEvent(new Event("profile-updated"));
    router.push(`/profile/${username}`);
    router.refresh();
  };

  const inputClass =
    "w-full bg-gameda-bg/70 border border-gameda-border rounded-md px-3 py-3 text-sm text-gameda-text placeholder:text-gameda-muted focus:border-gameda-primary focus:bg-gameda-surface outline-none transition-colors";

  const toggles = [
    { label: "Perfil privado", hint: "Só você vê suas informações e ninguém pode te seguir.", value: isPrivate, set: setIsPrivate },
    { label: "Mostrar biblioteca", hint: "Seus jogos e status.", value: showLibrary, set: setShowLibrary },
    { label: "Mostrar sessões", hint: "Seu histórico de jogatinas.", value: showSessions, set: setShowSessions },
    { label: "Mostrar resenhas", hint: "Suas avaliações dos jogos.", value: showReviews, set: setShowReviews },
  ];

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-gameda-border bg-gameda-surface p-5 sm:p-7 space-y-7"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-gameda-text">Nome</span>
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            maxLength={50}
            className={inputClass}
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-gameda-text">Nome de usuário</span>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gameda-muted">@</span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
              maxLength={20}
              className={`${inputClass} pl-7`}
            />
          </div>
        </label>
      </div>

      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-gameda-text">Bio</span>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          maxLength={280}
          rows={3}
          placeholder="Conte um pouco sobre o que você joga..."
          className={`${inputClass} resize-none`}
        />
        <span className="block text-xs text-gameda-muted text-right">{bio.length}/280</span>
      </label>

      <fieldset className="space-y-0 border-t border-gameda-border pt-5">
        <legend className="mb-3 text-sm font-bold uppercase tracking-wider text-gameda-text">Privacidade</legend>
        {toggles.map((item) => (
          <label
            key={item.label}
            className="flex items-center justify-between gap-4 border-b border-gameda-border/80 py-4 cursor-pointer first:border-t first:border-gameda-border"
          >
            <span>
              <span className="block text-sm font-medium text-gameda-text">{item.label}</span>
              <span className="block text-xs text-gameda-muted">{item.hint}</span>
            </span>
            <input
              type="checkbox"
              checked={item.value}
              onChange={(e) => item.set(e.target.checked)}
              className="h-5 w-5 shrink-0 accent-gameda-primary cursor-pointer"
            />
          </label>
        ))}
      </fieldset>

      {error && (
        <p role="alert" className="text-sm text-gameda-danger font-medium">
          {error}
        </p>
      )}

      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-4 py-2.5 rounded-md text-sm font-semibold text-gameda-text hover:bg-gameda-sage/50 transition-colors cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={saving}
          className="bg-gameda-primary hover:bg-gameda-primary-dark active:scale-95 disabled:opacity-60 text-white px-5 py-2.5 rounded-md font-semibold text-sm transition-all shadow-sm cursor-pointer"
        >
          {saving ? "Salvando..." : "Salvar"}
        </button>
      </div>
    </form>
  );
}
