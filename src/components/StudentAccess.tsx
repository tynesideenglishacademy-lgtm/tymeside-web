import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const StudentAccess = () => {
  const { t, i18n } = useTranslation();
  const english = i18n.resolvedLanguage?.startsWith('en');

  return (
    <section className="student-access-band" aria-labelledby="student-access-title">
      <div className="container">
        <h2 id="student-access-title">{english ? 'Practise English beyond the classroom' : 'Practica inglés fuera de clase'}</h2>
        <div className="homepage-learning-links">
          <article>
            <h3>{english ? 'Free English practice' : 'Practica gratis'}</h3>
            <p>{english
              ? 'Find your level, try a full practice exam or use our exam exercises and guides.'
              : 'Descubre tu nivel, haz un simulacro completo o practica con nuestros ejercicios y guías.'}</p>
            <Link to="/level-test" className="text-link">{t('resources.test')}</Link>
            <Link to="/examen-prueba-ingles" className="text-link">{t('resources.practice_exam')}</Link>
            <Link to="/recursos" className="text-link">{t('nav.resources')}</Link>
          </article>
          <article>
            <h3>{t('student_area.label')}</h3>
            <p>{t('student_area.home_desc')}</p>
            <Link reloadDocument to="/alumnos" className="text-link">{t('student_area.open')}</Link>
          </article>
          <article>
            <h3>Tyneside Talks</h3>
            <p>{english
              ? 'Hear English in use, explore North East culture and follow the academy on Instagram.'
              : 'Escucha inglés en contexto, descubre la cultura del noreste de Inglaterra y sigue a la academia en Instagram.'}</p>
            <Link to="/podcast" className="text-link">{english ? 'Listen to the podcast' : 'Escucha el pódcast'}</Link>
            <a href="https://www.instagram.com/tyneside_english_academy/" className="text-link">Instagram</a>
          </article>
        </div>
      </div>
    </section>
  );
};

export default StudentAccess;
