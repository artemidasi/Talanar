import { SESSION_FORMATS } from '../../model/content';

export function AboutMasterSection() {
  return (
    <section className="section" aria-labelledby="about-master-title">
      <h2 id="about-master-title">О мастере</h2>
      <p className="section__lead">
        Игры ведёт мастер Таланара. Он создаёт сюжеты, готовит персонажей и ведёт сессии так,
        чтобы в игру могли включиться и новички, и опытные игроки.
      </p>
      <div className="grid grid--two">
        {SESSION_FORMATS.map((format) => (
          <article key={format.title} className="card">
            <h3>{format.title}</h3>
            <p>{format.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
