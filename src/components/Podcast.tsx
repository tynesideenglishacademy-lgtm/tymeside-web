import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Navigation from './Navigation';
import Footer from './Footer';
import { usePageMeta } from '../hooks/usePageMeta';

const platforms = [
  { name: 'Spotify', url: 'https://open.spotify.com/show/033s6H8nHnCxf7dASKfAuh' },
  { name: 'Amazon Music', url: 'https://music.amazon.com/podcasts/b27fc0ba-e707-463b-8d14-8f10fe76e937/tyneside-english-academy' },
];

const episodes = [
  { title: 'There is / There are: Describing Your World', level: 'A2', id: '6RnaK6JsEB1QL5ko3voyBb' },
  { title: 'Question Words: Who, What, Where, When, Why, How', level: 'A2', id: '7LyZ2pYvPKfHwB34bY9bG' },
  { title: 'Polite requests and offers: can / could / would / will', level: 'A2', id: '3iyqiz3A8MOHV4OkxjYi1V' },
  { title: 'First and Second Conditionals (A2–B1)', level: 'A2–B1', id: '5oUj3GyRlUPgWKhmVKMotm' },
  { title: 'Present Perfect vs Past Simple (B1): Which one?', level: 'B1', id: '2SjQcw25WqngsKz6i1bp7X' },
];

export default function Podcast() {
  const { i18n } = useTranslation();
  const english = i18n.resolvedLanguage?.startsWith('en');
  const description = english
    ? 'Practise listening with short English lessons from Tyneside English Academy. Explore useful vocabulary, grammar and common mistakes for Spanish speakers.'
    : 'Practica la comprensión oral con lecciones breves de Tyneside English Academy. Aprende vocabulario, repasa gramática y descubre cómo evitar errores frecuentes al hablar inglés.';

  usePageMeta({ title: 'Tyneside Talks | Tyneside English Academy', description, path: '/podcast' });

  return (
    <>
      <a href="#podcast-main" className="skip-link">{english ? 'Skip to podcast' : 'Ir al pódcast'}</a>
      <Navigation />
      <main id="podcast-main" className="resources-page">
        <header className="resources-hero">
          <div className="container resources-hero-grid">
            <div>
              <p className="resources-eyebrow">Tyneside English Academy</p>
              <h1>Tyneside Talks</h1>
            </div>
            <div className="resources-hero-copy">
              <p>{description}</p>
              <div className="resources-hero-actions">
                {platforms.map(({ name, url }) => (
                  <a key={name} href={url} className="btn-editorial-primary">
                    {english ? 'Listen on' : 'Escuchar en'} {name}
                  </a>
                ))}
              </div>
              <Link to="/recursos" className="resources-inline-link">
                {english ? 'Explore more English practice' : 'Más recursos para practicar inglés'} →
              </Link>
            </div>
          </div>
        </header>
        <section className="resources-path" aria-labelledby="podcast-episodes">
          <div className="container">
            <div className="resources-section-intro">
              <h2 id="podcast-episodes">{english ? 'Choose an episode by level' : 'Elige un episodio por nivel'}</h2>
            </div>
            <div className="resources-level-list">
              {episodes.map(({ title, level, id }) => (
                <article key={id}>
                  <span>{level}</span>
                  <h3 lang="en">{title}</h3>
                  <a href={`https://open.spotify.com/episode/${id}`} aria-label={`${english ? 'Listen to' : 'Escuchar'} ${title}`}>
                    {english ? 'Listen on Spotify' : 'Escuchar en Spotify'} ↗
                  </a>
                </article>
              ))}
            </div>
            <Link to="/clases-speaking" className="resources-inline-link">
              {english ? 'Explore speaking classes' : 'Conoce las clases de speaking'} →
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
