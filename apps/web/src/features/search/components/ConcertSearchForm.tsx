import { Search } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";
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
import { SearchReadyNotice } from "./SearchReadyNotice";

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
  const [request, setRequest] = useState<ReturnType<typeof createSearchRequest> | null>(null);

  function updateValues(next: Partial<SearchFormValues>) {
    setValues((current) => ({ ...current, ...next }));
    setErrors({});
    setRequest(null);
  }

  function addArtist() {
    const artist = artistDraft.trim();
    if (!artist) return;
    if (!values.artists.some((existing) => existing.toLocaleLowerCase() === artist.toLocaleLowerCase())) {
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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateSearchForm(values, today);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setRequest(null);
      return;
    }
    setRequest(createSearchRequest(values, new Date(`${today}T00:00:00`)));
  }

  return (
    <section className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl shadow-black/20 backdrop-blur sm:p-7">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-fuchsia-300">Start exploring</p>
        <h2 className="mt-2 text-2xl font-semibold text-white">Find your next show</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">Tell us where you are and who you love.</p>
      </div>
      <form className="space-y-6" noValidate onSubmit={handleSubmit}>
        <CityField value={values.city} error={errors.city} onChange={(city) => updateValues({ city })} />
        <FavoriteArtistsField
          artists={values.artists}
          draft={artistDraft}
          error={errors.artists}
          onDraftChange={setArtistDraft}
          onAdd={addArtist}
          onRemove={(artist) => updateValues({ artists: values.artists.filter((item) => item !== artist) })}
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
        <button type="submit" className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-fuchsia-300 px-5 text-sm font-bold text-slate-950 shadow-lg shadow-fuchsia-950/20 transition hover:bg-fuchsia-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-fuchsia-200/30 active:translate-y-px">
          <Search size={17} /> Preview search
        </button>
        {request && <SearchReadyNotice request={request} />}
      </form>
    </section>
  );
}
