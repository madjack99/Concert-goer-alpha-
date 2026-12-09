import { Button } from "@/components/ui/button";
import type { AccountUser } from "../api/account-api";

type SignedInAccountProps = {
  user: AccountUser;
  busy: boolean;
  onSavePreferences: () => void;
  onSignOut: () => void;
};

export function SignedInAccount({
  user,
  busy,
  onSavePreferences,
  onSignOut,
}: SignedInAccountProps) {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-medium text-white">{user.email}</p>
        <p className="mt-1 text-xs text-slate-400">
          Saved: {user.city || "No city yet"} · {user.favoriteArtists.length} favorite{" "}
          {user.favoriteArtists.length === 1 ? "artist" : "artists"}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" disabled={busy} onClick={onSavePreferences}>
          Save current search preferences
        </Button>
        <Button type="button" variant="outline" disabled={busy} onClick={onSignOut}>
          Sign out
        </Button>
      </div>
    </div>
  );
}
