import { Music2, Plus, X } from 'lucide-react';
import type { KeyboardEvent } from 'react';

type FavoriteArtistsFieldProps = {
  artists: string[];
  draft: string;
  error?: string;
  onDraftChange: (value: string) => void;
  onAdd: () => void;
  onRemove: (artist: string) => void;
};

export function FavoriteArtistsField({
  artists,
  draft,
  error,
  onDraftChange,
  onAdd,
  onRemove,
}: FavoriteArtistsFieldProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      onAdd();
    }
  }

  return (
    <div>
      <label htmlFor="artist-draft" className="mb-2 block text-sm font-medium text-slate-200">
        Favorite artists
      </label>
      <div className="flex gap-2">
        <div className="relative min-w-0 flex-1">
          <Music2
            aria-hidden="true"
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
          />
          <input
            id="artist-draft"
            name="artist-draft"
            className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-fuchsia-300/70 focus:ring-4 focus:ring-fuchsia-300/10"
            placeholder="Type an artist name"
            value={draft}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "artists-error" : "artists-help"}
            onKeyDown={handleKeyDown}
            onChange={(event) => onDraftChange(event.target.value)}
          />
        </div>
        <button
          type="button"
          className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.07] text-white transition hover:border-fuchsia-300/50 hover:bg-fuchsia-300/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-fuchsia-300/20"
          aria-label="Add favorite artist"
          onClick={onAdd}
        >
          <Plus size={19} />
        </button>
      </div>
      <p id="artists-help" className="mt-2 text-xs text-slate-500">
        Press Enter or use the plus button to add each artist.
      </p>
      {error && (
        <p id="artists-error" className="mt-2 text-sm text-rose-300">
          {error}
        </p>
      )}
      {artists.length > 0 && (
        <ul aria-label="Favorite artists added" className="mt-3 flex flex-wrap gap-2">
          {artists.map((artist) => (
            <li key={artist}>
              <span className="inline-flex items-center gap-2 rounded-full border border-fuchsia-300/20 bg-fuchsia-300/[0.08] py-1.5 pl-3 pr-1.5 text-sm text-fuchsia-100">
                {artist}
                <button
                  type="button"
                  className="grid h-6 w-6 place-items-center rounded-full text-fuchsia-200/70 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-200"
                  aria-label={`Remove ${artist}`}
                  onClick={() => onRemove(artist)}
                >
                  <X size={14} />
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
