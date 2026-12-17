import { Link } from 'react-router';

import { ROUTES } from '@/shared/config';

export function HomeHero() {
  return (
    <section className="hero" aria-labelledby="home-hero-title">
      <p className="eyebrow">D&amp;D · Фантастический мир Таланар</p>
      <h1 id="home-hero-title">Настольные ролевые игры в мире Таланар</h1>
      <p className="lead">
        Таланар — вымышленный фантастический мир для настольных ролевых игр по системе Dungeons
        &amp; Dragons. Здесь собраны описание мира, карта и информация о мастере, который проводит
        игры.
      </p>
      <div className="hero__actions">
        <Link to={ROUTES.worldMap} className="button">
          Открыть карту мира
        </Link>
      </div>
    </section>
  );
}
