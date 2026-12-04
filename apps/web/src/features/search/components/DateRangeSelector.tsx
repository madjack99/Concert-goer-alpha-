import type { DatePreset, SearchFormErrors } from "../model/search-form-model";

type DateRangeSelectorProps = {
  datePreset: DatePreset;
  startDate: string;
  endDate: string;
  errors: SearchFormErrors;
  today: string;
  onSelectPreset: (preset: DatePreset) => void;
  onDateChange: (field: "startDate" | "endDate", value: string) => void;
};

const presets: { value: DatePreset; label: string }[] = [
  { value: "30", label: "30 days" },
  { value: "60", label: "60 days" },
  { value: "90", label: "90 days" },
  { value: "custom", label: "Custom dates" },
];

export function DateRangeSelector({
  datePreset,
  startDate,
  endDate,
  errors,
  today,
  onSelectPreset,
  onDateChange,
}: DateRangeSelectorProps) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-medium text-slate-200">When are you free?</legend>
      <div
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
        role="group"
        aria-label="Concert date range"
      >
        {presets.map((preset) => (
          <button
            key={preset.value}
            type="button"
            aria-pressed={datePreset === preset.value}
            className={`min-h-10 rounded-lg border px-3 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-fuchsia-300/20 ${
              datePreset === preset.value
                ? "border-fuchsia-300/60 bg-fuchsia-300/15 text-fuchsia-100"
                : "border-white/10 bg-white/[0.025] text-slate-400 hover:border-white/20 hover:text-white"
            }`}
            onClick={() => onSelectPreset(preset.value)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div
        className={`mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 ${datePreset === "custom" ? "" : "opacity-45"}`}
      >
        <div>
          <label htmlFor="start-date" className="mb-2 block text-xs font-medium text-slate-400">
            From
          </label>
          <input
            id="start-date"
            type="date"
            min={today}
            disabled={datePreset !== "custom"}
            value={startDate}
            aria-invalid={Boolean(errors.startDate)}
            aria-describedby={errors.startDate ? "start-date-error" : undefined}
            className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm text-white outline-none [color-scheme:dark] focus:border-fuchsia-300/70 focus:ring-4 focus:ring-fuchsia-300/10 disabled:cursor-not-allowed"
            onChange={(event) => onDateChange("startDate", event.target.value)}
          />
          {errors.startDate && (
            <p id="start-date-error" className="mt-1.5 text-xs text-rose-300">
              {errors.startDate}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="end-date" className="mb-2 block text-xs font-medium text-slate-400">
            To
          </label>
          <input
            id="end-date"
            type="date"
            min={startDate || today}
            disabled={datePreset !== "custom"}
            value={endDate}
            aria-invalid={Boolean(errors.endDate)}
            aria-describedby={errors.endDate ? "end-date-error" : undefined}
            className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm text-white outline-none [color-scheme:dark] focus:border-fuchsia-300/70 focus:ring-4 focus:ring-fuchsia-300/10 disabled:cursor-not-allowed"
            onChange={(event) => onDateChange("endDate", event.target.value)}
          />
          {errors.endDate && (
            <p id="end-date-error" className="mt-1.5 text-xs text-rose-300">
              {errors.endDate}
            </p>
          )}
        </div>
      </div>
    </fieldset>
  );
}
