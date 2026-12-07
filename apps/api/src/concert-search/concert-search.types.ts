export type ConcertSearchRequest = {
  city: string;
  artists: string[];
  startDate: string;
  endDate: string;
};

export type ConcertSearchResult = {
  id: string;
  artist: string;
  venue: string;
  city: string;
  date: string;
  ticketUrl: string;
  matchType: "exact" | "similar";
  matchedFavoriteArtist: string;
};

export type ConcertSearchResponse = {
  city: string;
  startDate: string;
  endDate: string;
  results: ConcertSearchResult[];
};

export type ConcertFixture = {
  id: string;
  artist: string;
  venue: string;
  city: string;
  daysFromToday: number;
  ticketUrl: string;
  relatedArtists?: string[];
};
