import { MapLayersSection } from './sections/MapLayersSection';
import { MapPlaceholderSection } from './sections/MapPlaceholderSection';
import { WorldMapHero } from './sections/WorldMapHero';

export function WorldMapPage() {
  return (
    <main className="page">
      <WorldMapHero />
      <MapPlaceholderSection />
      <MapLayersSection />
    </main>
  );
}
