import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useState } from "react";
import type { FormEvent } from "react";
import { searchConcerts } from "../api/concert-search-api";
import {
  createSearchRequest,
  getPresetRange,
  toDateInputValue,
  validateSearchForm,
} from "../model/search-form-model";
import type { DatePreset, SearchFormErrors, SearchFormValues } from "../model/search-form-model";
import { CityField } from "./CityField";
import { DateRangeSelector } from "./DateRangeSelector";
import { FavoriteArtistsField } from "./FavoriteArtistsField";
import { ConcertResults } from "./ConcertResults";
import type { SearchStatus } from "./ConcertResults";

export function ConcertSearchForm() {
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
  const [results, setResults] = useState<Awaited<ReturnType<typeof searchConcerts>>["results"]>([]);
  const [searchError, setSearchError] = useState<string>();

  function updateValues(next: Partial<SearchFormValues>) {
    setValues((current) => ({ ...current, ...next }));
    setErrors({});
    setStatus("idle");
    setResults([]);
    setSearchError(undefined);
  }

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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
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
      setStatus(response.results.length > 0 ? "success" : "empty");
    } catch (error) {
      setSearchError(
        error instanceof Error
          ? error.message
          : "We couldn't load concert results. Please try again.",
      );
      setStatus("error");
    }
  }

  return (
    <Card className="p-5 sm:p-7">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-fuchsia-300">
          Start exploring
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-white">Find your next show</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Tell us where you are and who you love.
        </p>
      </div>
      <form className="space-y-6" noValidate onSubmit={handleSubmit}>
        <CityField
          value={values.city}
          error={errors.city}
          onChange={(city) => updateValues({ city })}
        />
        <FavoriteArtistsField
          artists={values.artists}
          draft={artistDraft}
          error={errors.artists}
          onDraftChange={setArtistDraft}
          onAdd={addArtist}
          onRemove={(artist) =>
            updateValues({ artists: values.artists.filter((item) => item !== artist) })
          }
        />
        <DateRangeSelector
          datePreset={values.datePreset}
          startDate={values.startDate}
          endDate={values.endDate}
          errors={errors}
          today={today}
          onSelectPreset={selectPreset}
          onDateChange={(field, value) => updateValues({ [field]: value })}
        />
        <Button
          type="submit"
          disabled={status === "loading"}
          className="h-12 w-full px-5 text-sm font-bold focus-visible:ring-fuchsia-200/30 active:translate-y-px"
        >
          {status === "loading" ? "Searching…" : "Search concerts"}
        </Button>
        <ConcertResults
          status={status}
          city={values.city.trim()}
          results={results}
          error={searchError}
        />
      </form>
    </Card>
  );
}
