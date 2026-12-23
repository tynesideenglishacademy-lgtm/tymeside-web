import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { chooseLanguage } from '../i18n';
import { PRE_ENROLMENT_URL } from '../lib/enrolmentLinks';

const Navigation = () => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() =>
    typeof window !== 'undefined' ? window.scrollY > 28 : false
  );

  useEffect(() => {
    let frame = 0;
    const update = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        setScrolled(window.scrollY > 28);
      });
    };

    window.addEventListener('scroll', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [mobileMenuOpen]);

  const toggleLanguage = () => {
    const currentLang = i18n.language || 'es';
    const newLang = currentLang.startsWith('es') ? 'en' : 'es';
    void chooseLanguage(newLang);
  };

  const currentLangDisplay = (i18n.language || 'es').startsWith('en') ? 'EN' : 'ES';

  return (
    <nav className={`floating-navbar editorial-navbar refined-navbar${scrolled || mobileMenuOpen ? ' is-solid' : ''}`}>
      <div className="navbar-container">
        <Link to="/" className="navbar-logo" aria-label="Tyneside English Academy, inicio">
          <img src="/logo-light-nav-160.webp" alt="Tyneside English Academy" width={160} height={93} />
        </Link>

        {/* Desktop Nav Links */}
        <div className="navbar-links">
          <a href="/#courses" className="navbar-link">{t('nav.courses')}</a>
          <a href="/#exam-prep" className="navbar-link">{t('nav.exams')}</a>
          <Link to="/recursos" className={`navbar-link${location.pathname === '/recursos' ? ' is-active' : ''}`} aria-current={location.pathname === '/recursos' ? 'page' : undefined}>{t('nav.resources', { defaultValue: currentLangDisplay === 'EN' ? 'Resources' : 'Recursos' })}</Link>
          <a href="/#services" className="navbar-link">{t('nav.services')}</a>
          <a href="/#contact" className="navbar-link">{t('nav.contact')}</a>
          <Link reloadDocument to="/alumnos" className={`navbar-link navbar-student-link${location.pathname === '/alumnos' ? ' is-active' : ''}`} aria-current={location.pathname === '/alumnos' ? 'page' : undefined}>{t('nav.students_short')}</Link>

          <button onClick={toggleLanguage} className="navbar-lang-btn" aria-label={t('nav.toggle_language')} title={t('nav.toggle_language')}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M2 12h20" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>
            {currentLangDisplay}
          </button>

          {/* Pre-enrolment, not the full form: the full one asks for IBAN, DNI
              and medical data and must not be the public link. */}
          <a href={PRE_ENROLMENT_URL} className="navbar-link" style={{ fontWeight: 700 }}>
            {t('nav.preenrol', { defaultValue: 'Matrícula' })}
          </a>
          <Link to="/level-test" className="btn-editorial-nav">
            {t('nav.enroll')}
          </Link>
        </div>

        {/* Mobile Toggle Button */}
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{
            display: 'none',
            background: 'none',
            border: 'none',
            color: 'white',
            cursor: 'pointer',
            padding: '0.5rem'
          }}
          className="mobile-menu-btn"
          aria-label={mobileMenuOpen ? t('nav.close_menu') : t('nav.open_menu')}
          aria-expanded={mobileMenuOpen}
        >
          {/* The icon mirrors the state it will produce on the next tap: a
              burger to open, an X to close. A static burger while the drawer
              is open gave no affordance for closing it. */}
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {mobileMenuOpen
              ? <path d="M18 6 6 18M6 6l12 12"></path>
              : <path d="M4 6h16M4 12h16M4 18h16"></path>}
          </svg>
        </button>
      </div>

      {/* Mobile Drawer (visible when open on small screens) */}
      {mobileMenuOpen && (
        <div className="mobile-nav-drawer">
          <a href="/#courses" onClick={() => setMobileMenuOpen(false)} className="navbar-link">{t('nav.courses')}</a>
          <a href="/#exam-prep" onClick={() => setMobileMenuOpen(false)} className="navbar-link">{t('nav.exams')}</a>
          <Link to="/recursos" onClick={() => setMobileMenuOpen(false)} className={`navbar-link${location.pathname === '/recursos' ? ' is-active' : ''}`} aria-current={location.pathname === '/recursos' ? 'page' : undefined}>{t('nav.resources', { defaultValue: currentLangDisplay === 'EN' ? 'Resources' : 'Recursos' })}</Link>
          <a href="/#services" onClick={() => setMobileMenuOpen(false)} className="navbar-link">{t('nav.services')}</a>
          <a href="/#contact" onClick={() => setMobileMenuOpen(false)} className="navbar-link">{t('nav.contact')}</a>
          <Link reloadDocument to="/alumnos" onClick={() => setMobileMenuOpen(false)} className={`navbar-link navbar-student-link${location.pathname === '/alumnos' ? ' is-active' : ''}`} aria-current={location.pathname === '/alumnos' ? 'page' : undefined}>{t('nav.students')}</Link>
          <a href={PRE_ENROLMENT_URL} onClick={() => setMobileMenuOpen(false)} className="navbar-link" style={{ fontWeight: 700 }}>
            {t('nav.preenrol', { defaultValue: 'Matrícula' })}
          </a>
          <div className="mobile-nav-actions">
            <button onClick={toggleLanguage} className="navbar-lang-btn" aria-label={t('nav.toggle_language')} title={t('nav.toggle_language')}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M2 12h20" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>
              {currentLangDisplay}
            </button>
            <Link to="/level-test" onClick={() => setMobileMenuOpen(false)} className="btn-editorial-nav" style={{ width: '100%', textAlign: 'center' }}>
              {t('nav.enroll')}
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navigation;
