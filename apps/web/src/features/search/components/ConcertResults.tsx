import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { ConcertSearchResult } from "../api/concert-search-api";

export type SearchStatus = "idle" | "loading" | "error" | "empty" | "success";

type ConcertResultsProps = {
  status: SearchStatus;
  city: string;
  results: ConcertSearchResult[];
  error?: string;
};

function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function ConcertResults({ status, city, results, error }: ConcertResultsProps) {
  if (status === "idle") return null;

  if (status === "loading") {
    return (
      <div
        role="status"
        className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-sm text-slate-300"
      >
        Looking for shows in {city}…
      </div>
    );
  }

  if (status === "error") {
    return (
      <Alert role="alert" variant="destructive">
        <p>{error ?? "We couldn't load concert results. Please try again."}</p>
      </Alert>
    );
  }

  if (status === "empty") {
    return (
      <Alert role="status" className="block border-white/10 bg-white/[0.03] text-slate-300">
        No matching shows found in {city} for those dates. Try another city, date range, or artist.
      </Alert>
    );
  }

  return (
    <section aria-label={`Concert results in ${city}`} className="space-y-3">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-white">Shows in {city}</h3>
          <p className="mt-1 text-sm text-slate-400">{results.length} matching events</p>
        </div>
      </div>
      <ul className="space-y-3">
        {results.map((result) => (
          <li key={result.id}>
            <Card className="gap-3 p-4 shadow-none sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h4 className="font-semibold text-white">{result.artist}</h4>
                <p className="mt-1 text-sm text-slate-400">
                  {result.venue} <span aria-hidden="true">·</span> {formatDate(result.date)}
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  {result.matchType === "exact"
                    ? `Matches your favorite artist ${result.matchedFavoriteArtist}`
                    : `Related to ${result.matchedFavoriteArtist}`}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <Badge variant={result.matchType === "exact" ? "default" : "secondary"}>
                  {result.matchType === "exact" ? "Your artist" : "Related act"}
                </Badge>
                <a
                  href={result.ticketUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-semibold text-fuchsia-200 underline-offset-4 hover:underline"
                >
                  Tickets
                </a>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
