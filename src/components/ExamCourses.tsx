import { Link, useLocation } from 'react-router-dom';
import { EXAM_INTEREST, examCourses } from '../content/examCourses';
import { campaignParams, serviceContactUrl } from '../lib/enquiryContext';
import { usePageMeta } from '../hooks/usePageMeta';
import Navigation from './Navigation';
import Footer from './Footer';

type ExamSlug = keyof typeof examCourses;
type PageSlug = Exclude<ExamSlug, 'aptis-oposiciones'> | 'examenes-ingles' | 'que-certificado-de-ingles-necesito';

export function ExamPractice({ slug, english }: { slug: ExamSlug; english?: boolean }) {
  const exam = examCourses[slug];

  return (
    <article id={`practica-${slug}`}>
      <h3>{EXAM_INTEREST[slug]}</h3>
      <p lang="en">{exam.practice}</p>
      {!english && <p>{exam.focus}</p>}
      <a href={exam.official}>{english ? 'Exam provider resources' : 'Recursos del proveedor del examen'} →</a>
    </article>
  );
}

export default function ExamCourses({ slug }: { slug: PageSlug }) {
  const { search } = useLocation();
  const hub = slug === 'examenes-ingles';
  const guide = slug === 'que-certificado-de-ingles-necesito';
  const exam = slug in examCourses ? examCourses[slug as ExamSlug] : undefined;
  const title = exam?.title ?? (guide
    ? 'Qué certificado de inglés necesitas para tu convocatoria o universidad'
    : 'Preparación de exámenes de inglés en Murcia');
  const description = exam?.intro ?? (guide
    ? 'Cómo comprobar el certificado, el nivel y los plazos que te exige una oposición, universidad o empleador.'
    : 'Cambridge C2 Proficiency, Aptis ESOL, LanguageCert e IELTS Academic. Consulta qué examen necesitas y cómo prepararlo en Tyneside.');
  const contactUrl = serviceContactUrl(exam ? slug as ExamSlug : 'examenes-ingles', search, `/${slug}`);

  const campaign = campaignParams(search);
  const campaignQuery = campaign.size ? `?${campaign}` : '';

  usePageMeta({ title: `${title} | Tyneside`, description, path: `/${slug}` });

  return (
    <>
      <a className="skip-link" href="#exam-main">Ir al contenido principal</a>
      <Navigation />
      <main id="exam-main" className="resources-page exam-courses-page" lang="es">
        <header className="resources-hero">
          <div className="container resources-hero-grid">
            <h1>{title}</h1>
            <div className="resources-hero-copy">
              <p>{description}</p>
              <Link to={contactUrl} className="btn-editorial-primary" rel="nofollow">
                Consulta tu examen
              </Link>
            </div>
          </div>
        </header>

        {hub && (
          <section className="resources-tools">
            <div className="container">
              <div className="resources-section-intro resources-section-intro-light"><h2>Elige tu preparación</h2></div>
              <div className="resources-tool-grid exam-options-grid">
                {(Object.keys(examCourses) as ExamSlug[]).map(course => (
                  <article key={course}>
                    <h3>{EXAM_INTEREST[course]}</h3>
                    <p>{examCourses[course].format}</p>
                    <Link to={`/${course}${campaignQuery}`}>Ver preparación →</Link>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {!guide && (
          <section className="resources-tools">
            <div className="container">
              <div className="resources-section-intro resources-section-intro-light">
                <h2>{exam ? 'Cómo te preparamos' : 'Antes de elegir examen'}</h2>
                <p>{exam?.format ?? 'La convocatoria, universidad o empleador determina qué titulación y qué puntuación acepta.'}</p>
              </div>
              <div className="resources-tool-grid">
                <article><h3>Requisitos y nivel inicial</h3><p>Revisamos la titulación, el plazo y tu nivel actual para proponerte un plan.</p><Link to="/level-test">Haz la prueba de nivel →</Link></article>
                <article><h3>Práctica y feedback</h3><p>Trabajamos con tareas cronometradas y correcciones individuales de expresión oral y escrita.</p><Link to={exam ? `/recursos#practica-${slug}` : "/recursos#exam-practice"}>Prueba un ejercicio →</Link></article>
                <article><h3>Precio e inscripción</h3><p>En la propuesta te indicamos las horas, materiales, correcciones y simulacros incluidos, junto con la tarifa del curso y la tasa del examen por separado. Te orientamos para inscribirte con el proveedor oficial.</p><Link to={`/que-certificado-de-ingles-necesito${campaignQuery}`}>Consulta la guía de certificados →</Link></article>
              </div>
            </div>
          </section>
        )}

        {guide && (
          <section className="resources-tools">
            <div className="container">
              <div className="resources-section-intro resources-section-intro-light"><h2>Qué comprobar antes de pagar</h2></div>
              <div className="resources-tool-grid">
                <article><h3>1. Abre el requisito oficial</h3><p>Busca las bases y anexos de tu convocatoria o la página de admisión del programa exacto. Guarda el enlace y la fecha límite.</p></article>
                <article><h3>2. Comprueba la versión y la puntuación</h3><p>Anota el nombre completo del examen, el nivel o banda global y cualquier mínimo por destreza. Revisa si aceptan la modalidad online y si exigen un resultado reciente.</p></article>
                <article><h3>3. Cuenta hacia atrás</h3><p>Comprueba las plazas, la fecha de examen, cuándo se publican los resultados y cuándo debes entregarlos. Si las bases son ambiguas, consulta por escrito a la entidad.</p><Link to={`/examenes-ingles${campaignQuery}`}>Ver opciones de preparación →</Link></article>
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
