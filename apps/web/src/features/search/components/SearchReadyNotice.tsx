import { Check } from "lucide-react";
import type { SearchRequest } from "../model/search-form-model";

type SearchReadyNoticeProps = {
  request: SearchRequest;
};

function displayDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function SearchReadyNotice({ request }: SearchReadyNoticeProps) {
  return (
    <div
      role="status"
      className="flex gap-3 rounded-xl border border-emerald-300/20 bg-emerald-300/[0.07] p-4 text-sm text-emerald-100"
    >
      <Check aria-hidden="true" size={18} className="mt-0.5 shrink-0 text-emerald-300" />
      <p>
        Search ready for <strong>{request.city}</strong> with {request.artists.length}{" "}
        {request.artists.length === 1 ? "artist" : "artists"}, from {displayDate(request.startDate)} to{" "}
        {" "}
        {displayDate(request.endDate)}.
      </p>
    </div>
  );
}
