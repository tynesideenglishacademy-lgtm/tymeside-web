import { useEffect, useState } from 'react';
import { useTranslation, Trans } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { submitLead } from '../lib/submitLead';
import { Honeypot } from './Honeypot';
import { trackEvent } from '../lib/analytics';
import { CONSENT_CHANGED_EVENT, readPreferences, allowMap } from '../lib/consent';
import SectionHeader from './SectionHeader';
import { RequiredMark } from './RequiredMark';
import { EXAM_INTEREST } from '../content/examCourses';
import { enquiryContext, selectedInterest } from '../lib/enquiryContext';

const Contact = () => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const [formData, setFormData] = useState({
    name: '',
    // Honeypot. Always empty for a real visitor; see Honeypot.tsx.
    website: '',
    phone: '',
    email: '',
    organisation: '',
    message: '',
    // Deliberately empty. This used to default to a Young Learners option,
    // which meant every lead who ignored the dropdown was written to the
    // leads table as an under-6 enquiry they never made. The select is now
    // `required` with a disabled placeholder, so the visitor has to choose.
    course: '',
    gdpr: false
  });

  const isExamEnquiry = Object.values(EXAM_INTEREST).some(interest => interest === formData.course);
  const english = i18n.resolvedLanguage?.startsWith('en');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const interest = selectedInterest(location.search);
    if (interest) setFormData(prev => ({ ...prev, course: interest }));
  }, [location.search]);

  // Map consent is independent of fonts and error monitoring.
  const [mapConsent, setMapConsent] = useState(() => readPreferences()?.maps === true);

  useEffect(() => {
    const onConsentChange = () => setMapConsent(readPreferences()?.maps === true);
    window.addEventListener(CONSENT_CHANGED_EVENT, onConsentChange);
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, onConsentChange);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setFormData(prev => ({ ...prev, [name]: val }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || !formData.name || !formData.phone || !formData.email || !formData.course || !formData.gdpr) return;

    setIsSubmitting(true);
    setFailed(false);

    // Bound every field before it reaches the database. The inputs already cap
    // length in the browser, but a crafted request could still POST arbitrary
    // sizes straight at Supabase.
    const name = formData.name.trim().slice(0, 120);
    const phone = formData.phone.trim().slice(0, 40);
    const email = formData.email.trim().slice(0, 160);
    const organisation = formData.organisation.trim().slice(0, 160);
    const message = formData.message.trim().slice(0, 1200);

    try {
      // submitLead resolves only once the row is actually stored, and throws
      // otherwise. Showing the success screen for a lead we never kept is how a
      // parent ends up believing they enquired while nobody ever calls back.
      await submitLead({
        source: 'contact',
        name,
        phone,
        email,
        notes: [
          ...enquiryContext(location.search).notes,
          `Curso o servicio: ${formData.course}`,
          organisation && `Centro / empresa: ${organisation}`,
          message && `Mensaje: ${message}`
        ].filter(Boolean).join('\n'),
        website: formData.website
      });

      setSubmitted(true);
      trackEvent('lead_submitted', { form: 'contact', course: formData.course, landing: enquiryContext(location.search).landing });
    } catch (err) {
      console.error('Lead capture failed:', err);
      setFailed(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="section-light" style={{
      padding: 'var(--section-y) 0',
      backgroundColor: '#F8FAFC',
      color: 'var(--color-deep-navy)',
      position: 'relative'
    }}>
      <div className="container">
        
        <SectionHeader
          section="contact"
          label={t('contact.badge')}
          title={formData.course ? t('contact.service_title', { service: formData.course }) : t('contact.title')}
          lead={formData.course ? t('contact.service_desc') : t('contact.desc')}
          align="center"
        />

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '3.5rem',
          alignItems: 'start'
        }}>
          
          {/* Form Side */}
          <div style={{
            backgroundColor: '#FFFFFF',
            padding: '3rem',
            borderRadius: 'var(--radius-lg)',
            boxShadow: '0 12px 32px rgba(9, 19, 30, 0.07)',
            border: '1px solid var(--color-border-light)'
          }}>
            {submitted ? (
              <div role="status" style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                <div style={{
                  width: '72px',
                  height: '72px',
                  backgroundColor: 'var(--color-gold-soft)',
                  color: 'var(--color-gold-ink)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1.5rem',
                  fontSize: '2rem'
                }}>
                  ✓
                </div>
                <h3 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--color-ink)', marginBottom: '1rem' }}>
                  {t('contact.success_title')}
                </h3>
                <p style={{ fontSize: '1rem', color: 'var(--color-ink-muted)', lineHeight: 1.6, marginBottom: '2rem' }}>
                  {t('contact.success_desc')}
                </p>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({ name: '', website: '', phone: '', email: '', organisation: '', message: '', course: '', gdpr: false });
                  }}
                  className="btn-gold"
                  style={{ padding: '0.8rem 1.8rem', fontSize: '0.95rem' }}
                >
                  {t('contact.send_another')}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <Honeypot value={formData.website} onChange={handleChange} />


                {failed && (
                  <div role="alert" style={{
                    padding: '1.1rem 1.25rem',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'rgba(190, 40, 40, 0.07)',
                    border: '1px solid rgba(190, 40, 40, 0.25)'
                  }}>
                    <p style={{ fontWeight: 700, color: 'var(--color-required)', marginBottom: '0.35rem' }}>
                      {t('contact.error_title')}
                    </p>
                    <p style={{ fontSize: '0.95rem', color: 'var(--color-ink-muted)', lineHeight: 1.55 }}>
                      {t('contact.error_desc')}
                    </p>
                  </div>
                )}

                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--color-ink-muted)' }}>
                  {t('contact.form_required_note')}
                </p>

                <div>
                  <label htmlFor="contact-name" style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-ink-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.6rem' }}>{t('contact.form_name')}<RequiredMark /></label>
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    autoComplete="name"
                    required
                    maxLength={120}
                    placeholder={t('contact.form_name')}
                    className="premium-input"
                  />
                </div>

                <div>
                  <label htmlFor="contact-phone" style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-ink-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.6rem' }}>{t('contact.form_phone')}<RequiredMark /></label>
                  <input
                    id="contact-phone"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    autoComplete="tel"
                    inputMode="tel"
                    required
                    maxLength={40}
                    placeholder="+34 600 000 000"
                    className="premium-input"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-ink-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.6rem' }}>{t('contact.form_email')}<RequiredMark /></label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    spellCheck={false}
                    required
                    maxLength={160}
                    placeholder="hola@ejemplo.com"
                    className="premium-input"
                  />
                </div>

                <div>
                  <label htmlFor="contact-course" style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-ink-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.6rem' }}>{t('contact.form_course')}<RequiredMark /></label>
                  <select id="contact-course" name="course" value={formData.course} onChange={handleChange} required className="premium-input">
                    <option value="" disabled>{t('contact.form_course_placeholder')}</option>
                    <option value="Tyneside Explorers (3-5 años)">{t('contact.courses.yl36')}</option>
                    <option value="YLE Primaria (6-12 años)">{t('contact.courses.yle612')}</option>
                    <option value="Cambridge Adolescentes (ESO/Bachillerato)">{t('contact.courses.teens')}</option>
                    <option value="Cambridge Adultos (B1, B2, C1, C2)">{t('contact.courses.adults')}</option>
                    {Object.entries(EXAM_INTEREST).map(([slug, interest]) => (
                      <option key={slug} value={interest}>{english && slug === 'examenes-ingles' ? 'English certificate advice' : interest}</option>
                    ))}
                    <option value="Clases de conversación">{t('courses.speaking_title')}</option>
                    <option value="Cursos intensivos">{t('courses.intensive_title')}</option>
                    <option value="FUNDAE / Formación Empresas">{t('contact.courses.fundae')}</option>
                    <option value="Clases particulares One to One">{t('contact.courses.one2one')}</option>
                    <option value="Servicios escolares y extraescolares">{t('contact.courses.schools')}</option>
                    <option value="Traducción e interpretación">{t('contact.courses.translation')}</option>
                    <option value="Viajes e inmersión en Newcastle">{t('contact.courses.newcastle')}</option>
                    <option value="Trabaja con nosotros">{t('contact.courses.careers')}</option>
                    <option value="Otro">{t('contact.courses.other')}</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-organisation" style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-ink-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.6rem' }}>{t('contact.form_organisation')}</label>
                  <input
                    id="contact-organisation"
                    type="text"
                    name="organisation"
                    value={formData.organisation}
                    onChange={handleChange}
                    autoComplete="organization"
                    maxLength={160}
                    placeholder={t('contact.form_organisation_placeholder')}
                    className="premium-input"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-ink-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.6rem' }}>{t('contact.form_message')}</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    maxLength={1200}
                    rows={4}
                    placeholder={isExamEnquiry
                      ? (english ? 'Purpose, institution, deadline, required score, and current level' : 'Finalidad, entidad, fecha límite, nivel o puntuación exigidos y nivel actual')
                      : t('contact.form_message_placeholder')}
                    className="premium-input"
                    style={{ resize: 'vertical', minHeight: '7rem' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'flex-start', marginTop: '0.5rem' }}>
                  <input
                    type="checkbox"
                    id="gdpr"
                    name="gdpr"
                    checked={formData.gdpr}
                    onChange={handleChange}
                    required
                    style={{ marginTop: '0.25rem', width: '18px', height: '18px', accentColor: 'var(--color-gold)' }}
                  />
                  <label htmlFor="gdpr" style={{ fontSize: '0.85rem', color: 'var(--color-ink-muted)', lineHeight: 1.5 }}>
                    <Trans i18nKey="contact.form_gdpr">
                      He leído y acepto la
                      <Link to="/privacidad" style={{ color: 'var(--color-gold-ink)', textDecoration: 'underline' }}>
                        Política de Privacidad
                      </Link>
                      y consiento el tratamiento de mis datos.
                    </Trans>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                  className="btn-gold"
                  style={{ width: '100%', padding: '1.1rem', marginTop: '0.5rem', opacity: isSubmitting ? 0.7 : 1 }}
                >
                  {isSubmitting && <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" style={{ animation: 'spin 1s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>}
                  {isSubmitting ? t('contact.sending') : failed ? t('contact.retry') : t('contact.submit')}
                </button>

              </form>
            )}
          </div>

          {/* Map and Info Side */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            
            {/* Map Frame */}
            <div style={{
              width: '100%',
              height: '320px',
              backgroundColor: '#E2E8F0',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              boxShadow: '0 12px 32px rgba(9, 19, 30, 0.08)',
              border: '1px solid var(--color-border-light)'
            }}>
              {mapConsent ? (
                <iframe
                  src="https://www.google.com/maps?q=Plaza+Tom%C3%A1s+y+Valiente+6,+Puente+Tocinos,+Murcia&output=embed"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen={false}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Tyneside Academy Location"
                ></iframe>
              ) : (
                <div style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '1rem',
                  padding: '1.5rem',
                  textAlign: 'center'
                }}>
                  <p style={{ fontSize: '0.9rem', color: 'var(--color-ink-muted)', lineHeight: 1.5, maxWidth: '30ch' }}>
                    {t('contact.map_consent_notice')}
                  </p>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ padding: '0.65rem 1.4rem', fontSize: '0.88rem' }}
                    onClick={allowMap}
                  >
                    {t('contact.map_consent_button')}
                  </button>
                </div>
              )}
            </div>

            {/* Contact Details */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'flex', gap: '1.2rem', alignItems: 'center' }}>
                <div style={{ width: '52px', height: '52px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-gold-soft)', color: 'var(--color-gold-strong)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                </div>
                <div>
                  <p style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-ink-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.2rem' }}>{t('contact.label_address')}</p>
                  <p style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-ink)' }}>{t('contact.address')}</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1.2rem', alignItems: 'center' }}>
                <div style={{ width: '52px', height: '52px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-gold-soft)', color: 'var(--color-gold-strong)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                </div>
                <div>
                  <p style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-ink-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.2rem' }}>{t('contact.label_phone')}</p>
                  <p style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-ink)', display: 'flex', flexWrap: 'wrap', gap: '0.35rem 1rem' }}>
                    <a href="tel:+34605661212">{t('contact.phone')}</a>
                    <a href="tel:+34868056729">868 056 729</a>
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1.2rem', alignItems: 'center' }}>
                <div style={{ width: '52px', height: '52px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-gold-soft)', color: 'var(--color-gold-strong)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                </div>
                <div>
                  <p style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-ink-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.2rem' }}>{t('contact.label_email')}</p>
                  <p style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-ink)' }}><a href="mailto:secretaria@tynesideacademy.com">secretaria@tynesideacademy.com</a></p>
                </div>
              </div>
            </div>

          </div>
          
        </div>

      </div>
    </section>
  );
};

export default Contact;
