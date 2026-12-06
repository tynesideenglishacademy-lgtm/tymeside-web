import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Navigation from './Navigation';
import Footer from './Footer';
import { usePageMeta } from '../hooks/usePageMeta';

const platforms = [
  { name: 'Spotify', url: 'https://open.spotify.com/show/033s6H8nHnCxf7dASKfAuh' },
  { name: 'Amazon Music', url: 'https://music.amazon.com/podcasts/b27fc0ba-e707-463b-8d14-8f10fe76e937/tyneside-english-academy' },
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
      </main>
      <Footer />
    </>
  );
}
