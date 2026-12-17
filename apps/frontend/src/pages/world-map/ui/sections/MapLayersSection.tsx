import { MAP_LAYERS } from '../../model/content';

export function MapLayersSection() {
  return (
    <section className="section" aria-labelledby="map-layers-title">
      <h2 id="map-layers-title">Что будет на карте</h2>
      <div className="grid">
        {MAP_LAYERS.map((layer) => (
          <article key={layer.title} className="card">
            <h3>{layer.title}</h3>
            <p>{layer.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
