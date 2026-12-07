import type { SearchRequest } from "../model/search-form-model";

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

export async function searchConcerts(request: SearchRequest): Promise<ConcertSearchResponse> {
  const response = await fetch("/api/concert-search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error("We couldn't search concerts right now. Please try again.");
  }

  return (await response.json()) as ConcertSearchResponse;
}
