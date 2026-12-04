import { CalendarDays } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="flex flex-col gap-2 border-t border-white/[0.08] pt-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
      <span>Good shows. Great stories.</span>
      <span className="inline-flex items-center gap-2">
        <CalendarDays size={14} /> Your dates, your call
      </span>
    </footer>
  );
}
