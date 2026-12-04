import { MapPin } from "lucide-react";
import { Input } from "@/components/ui/input";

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
        <Input
          id="city"
          name="city"
          autoComplete="address-level2"
          className="pl-11 pr-4"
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
