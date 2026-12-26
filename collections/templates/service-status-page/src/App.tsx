import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { StationsSection } from './components/StationsSection';
import { IncidentsSection } from './components/IncidentsSection';
import { SubscribeSection } from './components/SubscribeSection';
import { Footer } from './components/Footer';

export default function App() {
  return (
    <>
      <a
        href="#network"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-navy focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to network status
      </a>
      <Header />
      <main>
        <Hero />
        <StationsSection />
        <IncidentsSection />
        <SubscribeSection />
      </main>
      <Footer />
    </>
  );
}
