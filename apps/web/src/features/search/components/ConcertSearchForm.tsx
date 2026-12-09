import { AccountPanel } from "@/features/account/components/AccountPanel";
import { useConcertSearch } from "../hooks/useConcertSearch";
import { SearchCriteriaForm } from "./SearchCriteriaForm";

export function ConcertSearchForm() {
  const search = useConcertSearch();

  return (
    <div className="space-y-5">
      <SearchCriteriaForm
        values={search.values}
        artistDraft={search.artistDraft}
        errors={search.errors}
        status={search.status}
        results={search.results}
        searchError={search.searchError}
        today={search.today}
        onValuesChange={search.updateValues}
        onArtistDraftChange={search.setArtistDraft}
        onAddArtist={search.addArtist}
        onSelectPreset={search.selectPreset}
        onSubmit={search.submitSearch}
      />
      <AccountPanel
        currentCity={search.values.city}
        currentFavoriteArtists={search.values.artists}
        onPreferencesLoaded={search.applySavedPreferences}
      />
    </div>
  );
}
