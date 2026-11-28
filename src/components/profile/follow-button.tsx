"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserCheck, UserPlus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface FollowButtonProps {
  profileId: string;
  viewerId: string | null;
  initialFollowing: boolean;
}

export default function FollowButton({ profileId, viewerId, initialFollowing }: FollowButtonProps) {
  const router = useRouter();
  const [following, setFollowing] = useState(initialFollowing);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!viewerId) {
    return (
      <Link
        href="/login"
        className="flex items-center gap-2 bg-gameda-primary hover:bg-gameda-primary-dark text-white px-4 py-2.5 rounded-xl font-medium transition-colors shadow-sm text-sm"
      >
        <UserPlus className="w-4 h-4" />
        Seguir
      </Link>
    );
  }

  const toggle = async () => {
    setPending(true);
    setError(null);
    const supabase = createClient();

    if (following) {
      const { error } = await supabase
        .from("follows")
        .delete()
        .eq("follower_id", viewerId)
        .eq("following_id", profileId);
      if (error) setError("Não foi possível deixar de seguir.");
      else setFollowing(false);
    } else {
      const { error } = await supabase
        .from("follows")
        .insert({ follower_id: viewerId, following_id: profileId });
      if (error) setError("Não foi possível seguir este perfil.");
      else setFollowing(true);
    }

    setPending(false);
    router.refresh();
  };

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all text-sm cursor-pointer disabled:opacity-60 active:scale-95 ${
          following
            ? "bg-gameda-bg hover:bg-gameda-sage/50 text-gameda-text border border-gameda-border"
            : "bg-gameda-primary hover:bg-gameda-primary-dark text-white shadow-sm"
        }`}
      >
        {following ? <UserCheck className="w-4 h-4 text-gameda-primary" /> : <UserPlus className="w-4 h-4" />}
        {following ? "Seguindo" : "Seguir"}
      </button>
      {error && (
        <span role="alert" className="text-xs text-gameda-danger font-medium">
          {error}
        </span>
      )}
    </div>
  );
}