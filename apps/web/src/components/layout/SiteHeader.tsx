import { Music2 } from "lucide-react";
import { ApiStatusIndicator } from "../../features/api-status/components/ApiStatusIndicator";
import type { ApiHealthStatus } from "../../features/api-status/hooks/useApiHealth";

type SiteHeaderProps = {
  apiStatus: ApiHealthStatus;
};

export function SiteHeader({ apiStatus }: SiteHeaderProps) {
  return (
    <nav className="flex items-center justify-between" aria-label="Main navigation">
      <a className="inline-flex items-center gap-3 text-white no-underline" href="#home">
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-fuchsia-400 text-slate-950 shadow-lg shadow-fuchsia-950/30">
          <Music2 size={20} strokeWidth={2.5} />
        </span>
        <span className="text-sm font-bold tracking-wide sm:text-base">AFTERGLOW</span>
      </a>
      <ApiStatusIndicator status={apiStatus} />
    </nav>
  );
}
