import { BadRequestException, Injectable } from "@nestjs/common";
import { concertFixtures } from "./concert-search.fixtures";
import type {
  ConcertFixture,
  ConcertSearchRequest,
  ConcertSearchResponse,
  ConcertSearchResult,
} from "./concert-search.types";

function normalizeArtistName(value: string) {
  return value.trim().toLocaleLowerCase().replace(/\s+/g, " ");
}

function validateRequest(input: unknown): ConcertSearchRequest {
  if (!input || typeof input !== "object") {
    throw new BadRequestException("A search request body is required.");
  }

  const body = input as Record<string, unknown>;
  const validDate = (value: unknown): value is string => {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  };

  if (typeof body.city !== "string" || !body.city.trim()) {
    throw new BadRequestException("City is required.");
  }
  if (
    !Array.isArray(body.artists) ||
    body.artists.length === 0 ||
    body.artists.some((artist) => typeof artist !== "string" || !artist.trim())
  ) {
    throw new BadRequestException("At least one favorite artist is required.");
  }
  if (!validDate(body.startDate) || !validDate(body.endDate) || body.endDate < body.startDate) {
    throw new BadRequestException("A valid date range is required.");
  }

  return {
    city: body.city.trim(),
    artists: [...new Set((body.artists as string[]).map((artist) => artist.trim()))],
    startDate: body.startDate,
    endDate: body.endDate,
  };
}

export function classifyConcertMatch(
  fixture: ConcertFixture,
  preferredArtists: string[],
): Pick<ConcertSearchResult, "matchType" | "matchedFavoriteArtist"> | null {
  const preferredByNormalizedName = new Map(
    preferredArtists.map((artist) => [normalizeArtistName(artist), artist]),
  );
  const exactMatch = preferredByNormalizedName.get(normalizeArtistName(fixture.artist));
  if (exactMatch) return { matchType: "exact", matchedFavoriteArtist: exactMatch };

  const relatedMatch = fixture.relatedArtists?.find((artist) =>
    preferredByNormalizedName.has(normalizeArtistName(artist)),
  );
  if (!relatedMatch) return null;

  return {
    matchType: "similar",
    matchedFavoriteArtist: preferredByNormalizedName.get(normalizeArtistName(relatedMatch))!,
  };
}

export function normalizeConcertEvent(
  fixture: ConcertFixture,
  today = new Date(),
): Omit<ConcertSearchResult, "matchType" | "matchedFavoriteArtist"> {
  const date = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  date.setUTCDate(date.getUTCDate() + fixture.daysFromToday);
  return {
    id: fixture.id,
    artist: fixture.artist,
    venue: fixture.venue,
    city: fixture.city,
    date: date.toISOString().slice(0, 10),
    ticketUrl: fixture.ticketUrl,
  };
}

@Injectable()
export class ConcertSearchService {
  search(input: unknown): ConcertSearchResponse {
    const request = validateRequest(input);
    const today = new Date();
    const results: ConcertSearchResult[] = [];

    for (const fixture of concertFixtures) {
      if (normalizeArtistName(fixture.city) !== normalizeArtistName(request.city)) continue;
      const match = classifyConcertMatch(fixture, request.artists);
      if (!match) continue;

      const event = normalizeConcertEvent(fixture, today);
      if (event.date < request.startDate || event.date > request.endDate) continue;
      results.push({ ...event, ...match });
    }

    results.sort(
      (left, right) =>
        left.date.localeCompare(right.date) || left.artist.localeCompare(right.artist),
    );

    return {
      city: request.city,
      startDate: request.startDate,
      endDate: request.endDate,
      results,
    };
  }
}
