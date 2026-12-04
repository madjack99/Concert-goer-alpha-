import type { ApiHealthStatus } from "../hooks/useApiHealth";

type ApiStatusIndicatorProps = {
  status: ApiHealthStatus;
};

const labels: Record<ApiHealthStatus, string> = {
  loading: "Connecting",
  connected: "API online",
  error: "API offline",
};

export function ApiStatusIndicator({ status }: ApiStatusIndicatorProps) {
  const dotClass = {
    loading: "animate-pulse bg-slate-300",
    connected: "bg-emerald-300",
    error: "bg-rose-300",
  }[status];

  return (
    <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-slate-300">
      <span aria-hidden="true" className={`h-2 w-2 rounded-full ${dotClass}`} />
      <span role={status === "error" ? "alert" : "status"}>{labels[status]}</span>
    </div>
  );
}
