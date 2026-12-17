import { PROJECT_FEATURES } from '../../model/content';

export function AboutProjectSection() {
  return (
    <section className="section" aria-labelledby="about-project-title">
      <h2 id="about-project-title">О проекте</h2>
      <p className="section__lead">
        Проект объединяет мир Таланар и игры, которые в нём проходят. Мы начинаем с описания и
        карты, а дальше будем добавлять материалы: регионы, персонажей, события и заметки для
        игроков.
      </p>
      <div className="grid">
        {PROJECT_FEATURES.map((feature) => (
          <article key={feature.title} className="card">
            <h3>{feature.title}</h3>
            <p>{feature.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
