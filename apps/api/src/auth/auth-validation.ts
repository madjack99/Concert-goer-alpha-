import { BadRequestException } from "@nestjs/common";
import type { UserPreferences } from "./auth.types";

export type AuthCredentials = { email: string; password: string };

function asRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object") {
    throw new BadRequestException("Account details are required.");
  }
  return value as Record<string, unknown>;
}

export function parseRegistration(input: unknown) {
  const body = asRecord(input);
  const credentials = parseCredentials(body, true);
  const preferences = parsePreferences(body, false);
  return { ...credentials, ...preferences };
}

export function parseLogin(input: unknown): AuthCredentials {
  const body = asRecord(input);
  return parseCredentials(body, false);
}

function parseCredentials(
  body: Record<string, unknown>,
  validateEmailFormat: boolean,
): AuthCredentials {
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = body.password;

  if (validateEmailFormat && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new BadRequestException("Enter a valid email address.");
  }
  if (typeof password !== "string") {
    throw new BadRequestException("Email and password are required.");
  }
  if (validateEmailFormat && (password.length < 10 || Buffer.byteLength(password) > 72)) {
    throw new BadRequestException(
      "Password must be at least 10 characters and no more than 72 bytes.",
    );
  }
  if (!email) throw new BadRequestException("Email and password are required.");

  return { email, password };
}

export function parsePreferenceUpdate(input: unknown): UserPreferences {
  return parsePreferences(asRecord(input), true);
}

function parsePreferences(body: Record<string, unknown>, requireArtists: boolean): UserPreferences {
  if (body.city !== undefined && typeof body.city !== "string") {
    throw new BadRequestException("City must be a string.");
  }
  const city = typeof body.city === "string" ? body.city.trim() : "";
  if (city.length > 120) throw new BadRequestException("City must be 120 characters or fewer.");

  const requestedArtists = requireArtists ? body.favoriteArtists : (body.favoriteArtists ?? []);
  if (
    !Array.isArray(requestedArtists) ||
    requestedArtists.length > 50 ||
    requestedArtists.some((artist) => typeof artist !== "string" || !artist.trim())
  ) {
    throw new BadRequestException("Provide up to 50 non-empty favorite artist names.");
  }

  const uniqueArtists = new Map<string, string>();
  for (const artist of requestedArtists as string[]) {
    const trimmed = artist.trim();
    const key = trimmed.toLocaleLowerCase();
    if (!uniqueArtists.has(key)) uniqueArtists.set(key, trimmed);
  }

  return { city: city || null, favoriteArtists: [...uniqueArtists.values()] };
}
