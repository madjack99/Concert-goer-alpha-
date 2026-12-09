import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { FormEvent } from "react";
import { CityField } from "./CityField";
import { ConcertResults } from "./ConcertResults";
import type { SearchStatus } from "./ConcertResults";
import { DateRangeSelector } from "./DateRangeSelector";
import { FavoriteArtistsField } from "./FavoriteArtistsField";
import type { ConcertSearchResult } from "../api/concert-search-api";
import type { DatePreset, SearchFormErrors, SearchFormValues } from "../model/search-form-model";

type SearchCriteriaFormProps = {
  values: SearchFormValues;
  artistDraft: string;
  errors: SearchFormErrors;
  status: SearchStatus;
  results: ConcertSearchResult[];
  searchError?: string;
  today: string;
  onValuesChange: (next: Partial<SearchFormValues>) => void;
  onArtistDraftChange: (value: string) => void;
  onAddArtist: () => void;
  onSelectPreset: (preset: DatePreset) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function SearchCriteriaForm({
  values,
  artistDraft,
  errors,
  status,
  results,
  searchError,
  today,
  onValuesChange,
  onArtistDraftChange,
  onAddArtist,
  onSelectPreset,
  onSubmit,
}: SearchCriteriaFormProps) {
  return (
    <Card className="p-5 sm:p-7">
      <header className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-fuchsia-300">
          Start exploring
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-white">Find your next show</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Tell us where you are and who you love.
        </p>
      </header>

      <form className="space-y-6" noValidate onSubmit={onSubmit}>
        <CityField
          value={values.city}
          error={errors.city}
          onChange={(city) => onValuesChange({ city })}
        />
        <FavoriteArtistsField
          artists={values.artists}
          draft={artistDraft}
          error={errors.artists}
          onDraftChange={onArtistDraftChange}
          onAdd={onAddArtist}
          onRemove={(artist) =>
            onValuesChange({ artists: values.artists.filter((item) => item !== artist) })
          }
        />
        <DateRangeSelector
          datePreset={values.datePreset}
          startDate={values.startDate}
          endDate={values.endDate}
          errors={errors}
          today={today}
          onSelectPreset={onSelectPreset}
          onDateChange={(field, value) => onValuesChange({ [field]: value })}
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
