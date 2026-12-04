import { useEffect, useState } from "react";

export type ApiHealthStatus = "loading" | "connected" | "error";

export function useApiHealth(): ApiHealthStatus {
  const [status, setStatus] = useState<ApiHealthStatus>("loading");

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/health", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("API responded with " + response.status);
        return response.json() as Promise<{ status: string }>;
      })
      .then((data) => setStatus(data.status === "ok" ? "connected" : "error"))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setStatus("error");
      });

    return () => controller.abort();
  }, []);

  return status;
}
