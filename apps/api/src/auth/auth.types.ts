export type PublicUser = {
  id: string;
  email: string;
  city: string | null;
  favoriteArtists: string[];
};

export type UserPreferences = {
  city: string | null;
  favoriteArtists: string[];
};
