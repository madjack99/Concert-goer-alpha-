import {
  classifyConcertMatch,
  ConcertSearchService,
  normalizeConcertEvent,
} from "./concert-search.service";
import type { ConcertFixture } from "./concert-search.types";

const fixture: ConcertFixture = {
  id: "fixture-1",
  artist: "Thom Yorke",
  venue: "COS Torwar",
  city: "Warsaw",
  daysFromToday: 20,
  ticketUrl: "https://example.com/tickets/fixture-1",
  relatedArtists: ["Radiohead"],
};

describe("concert search matching and normalization", () => {
  it("classifies an exact match without case sensitivity", () => {
    expect(classifyConcertMatch({ ...fixture, artist: "Radiohead" }, ["radiohead"])).toEqual({
      matchType: "exact",
      matchedFavoriteArtist: "radiohead",
    });
  });

  it("classifies a related act and attributes the preferred artist", () => {
    expect(classifyConcertMatch(fixture, ["Radiohead"])).toEqual({
      matchType: "similar",
      matchedFavoriteArtist: "Radiohead",
    });
  });

  it("ignores unrelated acts", () => {
    expect(classifyConcertMatch(fixture, ["Björk"])).toBeNull();
  });

  it("normalizes fixture dates and event fields", () => {
    expect(normalizeConcertEvent(fixture, new Date("2026-01-01T23:00:00.000Z"))).toEqual({
      id: "fixture-1",
      artist: "Thom Yorke",
      venue: "COS Torwar",
      city: "Warsaw",
      date: "2026-01-21",
      ticketUrl: "https://example.com/tickets/fixture-1",
    });
  });
});

describe("ConcertSearchService", () => {
  const service = new ConcertSearchService();

  it("filters by city, preferred artists, and inclusive date range", () => {
    const today = new Date();
    const start = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()),
    );
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 30);

    const response = service.search({
      city: " warsaw ",
      artists: ["Radiohead"],
      startDate: start.toISOString().slice(0, 10),
      endDate: end.toISOString().slice(0, 10),
    });

    expect(response.city).toBe("warsaw");
    expect(response.results.map((result) => result.matchType)).toEqual([
      "exact",
      "similar",
      "similar",
    ]);
    expect(response.results.map((result) => result.artist)).toEqual([
      "Radiohead",
      "Thom Yorke",
      "The Smile",
    ]);
    expect(response.results.every((result) => result.matchedFavoriteArtist === "Radiohead")).toBe(
      true,
    );
  });

  it("returns an empty result list when a city has no matching fixtures", () => {
    const response = service.search({
      city: "Reykjavik",
      artists: ["Radiohead"],
      startDate: "2026-01-01",
      endDate: "2026-12-31",
    });

    expect(response.results).toEqual([]);
  });

  it("rejects malformed search criteria", () => {
    expect(() =>
      service.search({
        city: "Warsaw",
        artists: [],
        startDate: "2026-01-01",
        endDate: "2026-02-01",
      }),
    ).toThrow("At least one favorite artist is required.");
  });
});
