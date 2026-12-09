export type AccountUser = {
  id: string;
  email: string;
  city: string | null;
  favoriteArtists: string[];
};

type AccountResponse = { user: AccountUser };

async function readUser(response: Response): Promise<AccountUser> {
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { message?: string };
    throw new Error(body.message ?? "Something went wrong. Please try again.");
  }
  return ((await response.json()) as AccountResponse).user;
}

export async function getCurrentUser(): Promise<AccountUser | null> {
  const response = await fetch("/api/auth/me");
  if (response.status === 401) return null;
  return readUser(response);
}

export async function signInOrRegister(
  mode: "login" | "register",
  email: string,
  password: string,
  preferences: { city: string; favoriteArtists: string[] },
): Promise<AccountUser> {
  const response = await fetch(`/api/auth/${mode === "login" ? "login" : "register"}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email,
      password,
      ...(mode === "register" ? preferences : {}),
    }),
  });
  return readUser(response);
}

export async function saveAccountPreferences(
  city: string,
  favoriteArtists: string[],
): Promise<AccountUser> {
  const response = await fetch("/api/auth/preferences", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ city, favoriteArtists }),
  });
  return readUser(response);
}

export async function signOut(): Promise<void> {
  const response = await fetch("/api/auth/session", { method: "DELETE" });
  if (!response.ok) throw new Error("We couldn't sign you out. Please try again.");
}
