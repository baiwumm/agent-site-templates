import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ComponentsSection } from './components/ComponentsSection';
import { IncidentsSection } from './components/IncidentsSection';
import { SubscribeSection } from './components/SubscribeSection';
import { Footer } from './components/Footer';

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <ComponentsSection />
        <IncidentsSection />
        <SubscribeSection />
      </main>
      <Footer />
    </>
  );
}
