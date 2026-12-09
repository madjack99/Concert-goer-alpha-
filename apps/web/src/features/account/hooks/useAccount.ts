import { useEffect, useState } from "react";
import {
  getCurrentUser,
  saveAccountPreferences,
  signInOrRegister,
  signOut as signOutAccount,
} from "../api/account-api";
import type { AccountUser } from "../api/account-api";

export type AccountMode = "register" | "login";

type UseAccountOptions = {
  onPreferencesLoaded: (user: AccountUser) => void;
};

export function useAccount({ onPreferencesLoaded }: UseAccountOptions) {
  const [user, setUser] = useState<AccountUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [mode, setMode] = useState<AccountMode>("register");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [message, setMessage] = useState<string>();

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((currentUser) => {
        if (!active) return;
        setUser(currentUser);
        if (currentUser) onPreferencesLoaded(currentUser);
      })
      .catch(() => {
        if (active) setError("We couldn't check your account right now.");
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [onPreferencesLoaded]);

  async function authenticate(city: string, favoriteArtists: string[]) {
    setBusy(true);
    setError(undefined);
    setMessage(undefined);
    try {
      const currentUser = await signInOrRegister(mode, email, password, {
        city,
        favoriteArtists,
      });
      setUser(currentUser);
      setPassword("");
      onPreferencesLoaded(currentUser);
      setMessage(mode === "register" ? "Your account is ready." : "You're signed in.");
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }

  async function savePreferences(city: string, favoriteArtists: string[]) {
    setBusy(true);
    setError(undefined);
    setMessage(undefined);
    try {
      const currentUser = await saveAccountPreferences(city, favoriteArtists);
      setUser(currentUser);
      onPreferencesLoaded(currentUser);
      setMessage("Your city and favorite artists are saved.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save preferences.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    setError(undefined);
    setMessage(undefined);
    try {
      await signOutAccount();
      setUser(null);
      setMessage("You have signed out.");
    } catch (signOutError) {
      setError(signOutError instanceof Error ? signOutError.message : "Unable to sign out.");
    } finally {
      setBusy(false);
    }
  }

  return {
    user,
    checking,
    mode,
    setMode,
    email,
    setEmail,
    password,
    setPassword,
    busy,
    error,
    message,
    authenticate,
    savePreferences,
    signOut,
  };
}
