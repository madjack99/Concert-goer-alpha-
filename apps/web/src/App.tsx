import { useEffect, useState } from 'react';

type HealthStatus = 'loading' | 'connected' | 'error';

export default function App() {
  const [status, setStatus] = useState<HealthStatus>('loading');

  useEffect(() => {
    const controller = new AbortController();

    fetch('/api/health', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error('API responded with ' + response.status);
        }
        return response.json() as Promise<{ status: string }>;
      })
      .then((data) => {
        setStatus(data.status === 'ok' ? 'connected' : 'error');
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setStatus('error');
      });

    return () => controller.abort();
  }, []);

  const message = {
    loading: 'Connecting to the API...',
    connected: 'API connected',
    error: 'Could not reach the API. Start the Nest.js server and try again.',
  }[status];

  return (
    <main className="min-h-screen px-6 py-16 sm:px-10">
      <section className="mx-auto flex max-w-3xl flex-col gap-10">
        <header className="space-y-4">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-fuchsia-300">
            Live music, closer to home
          </p>
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-white sm:text-6xl">
            Find your next favorite night out.
          </h1>
          <p className="max-w-xl text-lg leading-8 text-slate-300">
            Concert discovery for the artists you already love and the ones you might discover.
          </p>
        </header>

        <div
          aria-live="polite"
          className={
            'flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ' +
            (status === 'error'
              ? 'border-rose-400/40 bg-rose-400/10 text-rose-100'
              : status === 'connected'
                ? 'border-emerald-300/30 bg-emerald-300/10 text-emerald-100'
                : 'border-slate-700 bg-slate-900/70 text-slate-200')
          }
          role={status === 'error' ? 'alert' : 'status'}
        >
          <span
            aria-hidden="true"
            className={
              'h-2.5 w-2.5 rounded-full ' +
              (status === 'error'
                ? 'bg-rose-300'
                : status === 'connected'
                  ? 'bg-emerald-300'
                  : 'animate-pulse bg-slate-300')
            }
          />
          {message}
        </div>
      </section>
    </main>
  );
}
