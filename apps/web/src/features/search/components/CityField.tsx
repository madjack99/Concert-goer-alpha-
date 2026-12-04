import { MapPin } from 'lucide-react';

type CityFieldProps = {
  value: string;
  error?: string;
  onChange: (value: string) => void;
};

export function CityField({ value, error, onChange }: CityFieldProps) {
  return (
    <div>
      <label htmlFor="city" className="mb-2 block text-sm font-medium text-slate-200">
        City
      </label>
      <div className="relative">
        <MapPin
          aria-hidden="true"
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
        />
        <input
          id="city"
          name="city"
          autoComplete="address-level2"
          className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-fuchsia-300/70 focus:ring-4 focus:ring-fuchsia-300/10"
          placeholder="e.g. Warsaw"
          value={value}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "city-error" : undefined}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
      {error && (
        <p id="city-error" className="mt-2 text-sm text-rose-300">
          {error}
        </p>
      )}
    </div>
  );
}
