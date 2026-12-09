import { useCallback, useState } from "react";
import type { FormEvent } from "react";
import { searchConcerts } from "../api/concert-search-api";
import type { ConcertSearchResult } from "../api/concert-search-api";
import {
  createSearchRequest,
  getPresetRange,
  toDateInputValue,
  validateSearchForm,
} from "../model/search-form-model";
import type { DatePreset, SearchFormErrors, SearchFormValues } from "../model/search-form-model";
import type { SearchStatus } from "../components/ConcertResults";

type SavedPreferences = {
  city: string | null;
  favoriteArtists: string[];
};

export function useConcertSearch() {
  const today = toDateInputValue(new Date());
  const [values, setValues] = useState<SearchFormValues>(() => ({
    city: "",
    artists: [],
    datePreset: "30",
    ...getPresetRange(30),
  }));
  const [artistDraft, setArtistDraft] = useState("");
  const [errors, setErrors] = useState<SearchFormErrors>({});
  const [status, setStatus] = useState<SearchStatus>("idle");
  const [results, setResults] = useState<ConcertSearchResult[]>([]);
  const [searchError, setSearchError] = useState<string>();

  function updateValues(next: Partial<SearchFormValues>) {
    setValues((current) => ({ ...current, ...next }));
    setErrors({});
    setStatus("idle");
    setResults([]);
    setSearchError(undefined);
  }

  const applySavedPreferences = useCallback((user: SavedPreferences) => {
    setValues((current) => ({
      ...current,
      city: user.city ?? "",
      artists: user.favoriteArtists,
    }));
  }, []);

  function addArtist() {
    const artist = artistDraft.trim();
    if (!artist) return;
    if (
      !values.artists.some(
        (existing) => existing.toLocaleLowerCase() === artist.toLocaleLowerCase(),
      )
    ) {
      updateValues({ artists: [...values.artists, artist] });
    }
    setArtistDraft("");
  }

  function selectPreset(preset: DatePreset) {
    if (preset === "custom") {
      updateValues({ datePreset: preset });
      return;
    }
    const range = getPresetRange(Number(preset) as 30 | 60 | 90, new Date(`${today}T00:00:00`));
    updateValues({ datePreset: preset, ...range });
  }

  async function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateSearchForm(values, today);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setStatus("idle");
      setResults([]);
      return;
    }

    setStatus("loading");
    setSearchError(undefined);
    try {
      const response = await searchConcerts(
        createSearchRequest(values, new Date(`${today}T00:00:00`)),
      );
      setResults(response.results);
      setStatus(response.results.length ? "success" : "empty");
    } catch (error) {
      setSearchError(
        error instanceof Error
          ? error.message
          : "We couldn't load concert results. Please try again.",
      );
      setStatus("error");
    }
  }

  return {
    values,
    artistDraft,
    setArtistDraft,
    errors,
    status,
    results,
    searchError,
    today,
    updateValues,
    addArtist,
    selectPreset,
    submitSearch,
    applySavedPreferences,
  };
}
