import { CalendarDays, MapPin } from 'lucide-react';

export function DiscoveryIntro() {
  return (
    <div className="max-w-xl">
      <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-fuchsia-300/20 bg-fuchsia-300/[0.07] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-fuchsia-200">
        <span className="h-1.5 w-1.5 rounded-full bg-fuchsia-300" />
        Your city. Your soundtrack.
      </p>
      <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
        Make room for a <span className="text-fuchsia-300">great night.</span>
      </h1>
      <p className="mt-5 max-w-lg text-base leading-7 text-slate-300 sm:text-lg">
        Find upcoming shows from the artists you love, plus new bands that belong on your playlist.
      </p>

      <div className="mt-8 hidden items-center gap-4 text-sm text-slate-400 lg:flex">
        <span className="inline-flex items-center gap-2">
          <MapPin size={16} className="text-fuchsia-300" /> One city at a time
        </span>
        <span aria-hidden="true" className="h-1 w-1 rounded-full bg-slate-600" />
        <span className="inline-flex items-center gap-2">
          <CalendarDays size={16} className="text-fuchsia-300" /> Dates that work for you
        </span>
      </div>
    </div>
  );
}
