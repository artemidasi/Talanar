import { AboutMasterSection } from './sections/AboutMasterSection';
import { AboutProjectSection } from './sections/AboutProjectSection';
import { HomeHero } from './sections/HomeHero';

export function HomePage() {
  return (
    <main className="page">
      <HomeHero />
      <AboutProjectSection />
      <AboutMasterSection />
    </main>
  );
}
