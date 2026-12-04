import { AppShell } from "./components/layout/AppShell";
import { DiscoveryIntro } from "./components/layout/DiscoveryIntro";
import { SiteFooter } from "./components/layout/SiteFooter";
import { SiteHeader } from "./components/layout/SiteHeader";
import { useApiHealth } from "./features/api-status/hooks/useApiHealth";
import { ConcertSearchForm } from "./features/search/components/ConcertSearchForm";

export default function App() {
  const apiStatus = useApiHealth();

  return (
    <AppShell>
      <SiteHeader apiStatus={apiStatus} />
      <section
        id="home"
        className="grid items-start gap-10 pb-16 pt-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:pt-20"
      >
        <DiscoveryIntro />
        <ConcertSearchForm />
      </section>
      <SiteFooter />
    </AppShell>
  );
}
