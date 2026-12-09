import type { FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import type { AccountUser } from "../api/account-api";
import { useAccount } from "../hooks/useAccount";
import { AccountAuthForm } from "./AccountAuthForm";
import { SignedInAccount } from "./SignedInAccount";

type AccountPanelProps = {
  currentCity: string;
  currentFavoriteArtists: string[];
  onPreferencesLoaded: (user: AccountUser) => void;
};

export function AccountPanel({
  currentCity,
  currentFavoriteArtists,
  onPreferencesLoaded,
}: AccountPanelProps) {
  const account = useAccount({ onPreferencesLoaded });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void account.authenticate(currentCity, currentFavoriteArtists);
  }

  return (
    <Card className="p-5 sm:p-6">
      <header className="mb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-fuchsia-300">
          Your account
        </p>
        <h2 className="mt-2 text-xl font-semibold text-white">Keep your favorites close</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Sign in to save your city and favorite artists for next time.
        </p>
      </header>

      {account.checking ? (
        <p role="status" className="text-sm text-slate-400">
          Checking your account…
        </p>
      ) : account.user ? (
        <SignedInAccount
          user={account.user}
          busy={account.busy}
          onSavePreferences={() =>
            void account.savePreferences(currentCity, currentFavoriteArtists)
          }
          onSignOut={() => void account.signOut()}
        />
      ) : (
        <AccountAuthForm
          mode={account.mode}
          email={account.email}
          password={account.password}
          busy={account.busy}
          onModeChange={account.setMode}
          onEmailChange={account.setEmail}
          onPasswordChange={account.setPassword}
          onSubmit={handleSubmit}
        />
      )}

      {account.error && (
        <Alert variant="destructive" className="mt-4">
          <p>{account.error}</p>
        </Alert>
      )}
      {account.message && (
        <Alert
          role="status"
          className="mt-4 border-emerald-300/20 bg-emerald-300/[0.07] text-emerald-100"
        >
          <p>{account.message}</p>
        </Alert>
      )}
    </Card>
  );
}
