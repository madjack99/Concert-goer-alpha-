import type { PublicUser } from "./auth.types";

export function toPublicUser(user: {
  id: string;
  email: string;
  city: string | null;
  favoriteArtists: { name: string }[];
}): PublicUser {
  return {
    id: user.id,
    email: user.email,
    city: user.city,
    favoriteArtists: user.favoriteArtists.map((artist) => artist.name),
  };
}
