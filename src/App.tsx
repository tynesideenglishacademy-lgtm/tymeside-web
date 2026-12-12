import { Suspense, lazy, useEffect, useLayoutEffect, useState } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import Navigation from './components/Navigation'
import Hero from './components/Hero'
import Courses from './components/Courses'
import About from './components/About'
import ExamPrep from './components/ExamPrep'
import StudentAccess from './components/StudentAccess'
import Testimonials from './components/Testimonials'
import Services from './components/Services'
import Careers from './components/Careers'
import TripsCamps from './components/TripsCamps'
import Contact from './components/Contact'
import Footer from './components/Footer'
import MobileCta from './components/MobileCta'
import WhatsAppFab from './components/WhatsAppFab'
import CookieBanner from './components/CookieBanner'
import LegalPage from './components/LegalPage'
import StudentAreaErrorBoundary from './components/StudentAreaErrorBoundary'
import { initReveal } from './lib/reveal'
import { trackMetricoolPage } from './lib/metricool'
import { CONSENT_CHANGED_EVENT, readPreferences } from './lib/consent'
import { isPublicAnalyticsPath } from './lib/analyticsPolicy'
import { updateGoogleAnalytics } from './lib/googleAnalytics'

// jsPDF + html2canvas are ~380 kB and only the level test ever uses them.
// Split out so a visitor landing on the marketing page never downloads them.
const LevelTest = lazy(() => import('./components/LevelTest'))

// Keep exam campaign and course pages out of the home page bundle.
const AptisOposiciones = lazy(() => import('./components/AptisOposiciones'))
const ExamCourses = lazy(() => import('./components/ExamCourses'))

// Same reasoning: a B2B / FUNDAE landing linked from the Services block, not
// somewhere a general visitor lands, so it stays out of the main bundle.
const Empresas = lazy(() => import('./components/Empresas'))
const ServiceLanding = lazy(() => import('./components/ServiceLanding'))
const Podcast = lazy(() => import('./components/Podcast'))
const StudentArea = lazy(() => import('./components/StudentArea'))
const StudentLibraryPreview = import.meta.env.DEV ? lazy(() => import('./components/StudentLibraryPreview')) : null
const PracticeExamLanding = lazy(() => import('./components/PracticeExamLanding'))
const ResourcesHub = lazy(() => import('./components/ResourcesHub'))

function Home() {
  return (
    <>
      <a href="#main" className="skip-link">Ir al contenido principal</a>
      <Navigation />
      <main id="main" className="site-editorial site-refined">
        <Hero />
        <Courses />
        <About />
        <ExamPrep />
        <StudentAccess />
        <Testimonials />
        <Services />
        <Careers />
        <TripsCamps />
        <Contact />
      </main>
      <Footer />
      <MobileCta />
    </>
  )
}

function App() {
  const location = useLocation()
  const [analyticsConsent, setAnalyticsConsent] = useState(() => readPreferences()?.analytics === true)

  useEffect(() => {
    const update = () => setAnalyticsConsent(readPreferences()?.analytics === true)
    window.addEventListener(CONSENT_CHANGED_EVENT, update)
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, update)
  }, [])

  useEffect(() => {
    if (analyticsConsent) trackMetricoolPage(location.pathname + location.search)
  }, [analyticsConsent, location.pathname, location.search])

  useLayoutEffect(() => {
    updateGoogleAnalytics()
  }, [analyticsConsent, location.pathname, location.search])

  // Re-run per route: the level-test page mounts a different tree. When a
  // section link arrives from a legal or campaign page, React mounts the home
  // content after the browser's native hash-scroll attempt, so repeat it once
  // the new route is in the DOM.
  useEffect(() => {
    initReveal()

    const frame = window.requestAnimationFrame(() => {
      if (location.hash) {
        document.getElementById(location.hash.slice(1))?.scrollIntoView()
      } else {
        window.scrollTo({ top: 0 })
      }
    })

    return () => window.cancelAnimationFrame(frame)
  }, [location.pathname, location.hash])

  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/aviso-legal" element={<LegalPage slug="aviso-legal" />} />
        <Route path="/privacidad" element={<LegalPage slug="privacidad" />} />
        <Route path="/cookies" element={<LegalPage slug="cookies" />} />
        <Route path="/alumnos" element={<StudentAreaErrorBoundary><Suspense fallback={<div className="route-loading" />}><StudentArea /></Suspense></StudentAreaErrorBoundary>} />
        {StudentLibraryPreview && <Route path="/alumnos-preview" element={<Suspense fallback={<div className="route-loading" />}><StudentLibraryPreview /></Suspense>} />}
        <Route path="/examenes-ingles" element={<Suspense fallback={<div className="route-loading" />}><ExamCourses slug="examenes-ingles" /></Suspense>} />
        <Route path="/cambridge-c2-murcia" element={<Suspense fallback={<div className="route-loading" />}><ExamCourses slug="cambridge-c2-murcia" /></Suspense>} />
        <Route path="/languagecert-murcia" element={<Suspense fallback={<div className="route-loading" />}><ExamCourses slug="languagecert-murcia" /></Suspense>} />
        <Route path="/ielts-murcia" element={<Suspense fallback={<div className="route-loading" />}><ExamCourses slug="ielts-murcia" /></Suspense>} />
        <Route path="/que-certificado-de-ingles-necesito" element={<Suspense fallback={<div className="route-loading" />}><ExamCourses slug="que-certificado-de-ingles-necesito" /></Suspense>} />
        <Route path="/recursos" element={<Suspense fallback={<div className="route-loading" />}><ResourcesHub /></Suspense>} />
        <Route path="/podcast" element={<Suspense fallback={<div className="route-loading" />}><Podcast /></Suspense>} />
        <Route path="/examen-prueba-ingles" element={<Suspense fallback={<div className="route-loading" />}><PracticeExamLanding /></Suspense>} />
        <Route
          path="/aptis-oposiciones"
          element={
            <Suspense fallback={<div style={{ minHeight: '100vh', backgroundColor: 'var(--color-deep-navy)' }} />}>
              <AptisOposiciones />
            </Suspense>
          }
        />
        <Route
          path="/empresas"
          element={
            <Suspense fallback={<div style={{ minHeight: '100vh', backgroundColor: 'var(--color-deep-navy)' }} />}>
              <Empresas />
            </Suspense>
          }
        />
        <Route path="/clases-speaking" element={<Suspense fallback={<div className="route-loading" />}><ServiceLanding slug="clases-speaking" /></Suspense>} />
        <Route path="/colegios" element={<Suspense fallback={<div className="route-loading" />}><ServiceLanding slug="colegios" /></Suspense>} />
        <Route path="/one-to-one" element={<Suspense fallback={<div className="route-loading" />}><ServiceLanding slug="one-to-one" /></Suspense>} />
        <Route path="/traduccion" element={<Suspense fallback={<div className="route-loading" />}><ServiceLanding slug="traduccion" /></Suspense>} />
        <Route path="/newcastle" element={<Suspense fallback={<div className="route-loading" />}><ServiceLanding slug="newcastle" /></Suspense>} />
        <Route
          path="/level-test"
          element={
            <Suspense fallback={<div style={{ minHeight: '100vh', backgroundColor: 'var(--color-deep-navy)' }} />}>
              <LevelTest />
            </Suspense>
          }
        />
        {/* The CRM's Admisiones header still hands out /test links from the
            older URL scheme, and they were landing on a blank page. Keep the
            query string so ?nocrm=1 — which suppresses the lead write — survives
            the redirect. */}
        <Route path="/test" element={<Navigate to={`/level-test${location.search}`} replace />} />
        {/* Anything else. Without this an unknown path matched no route at all
            and rendered a blank page under a 200, which no uptime check sees. */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <WhatsAppFab />
      <CookieBanner />
      {analyticsConsent && isPublicAnalyticsPath(location.pathname) && !location.search && (
        <Analytics route={location.pathname} path={location.pathname} beforeSend={event => {
          if (!readPreferences()?.analytics || !isPublicAnalyticsPath(window.location.pathname) || window.location.search) return null
          try {
            const url = new URL(event.url, window.location.origin)
            if (url.origin !== window.location.origin || !isPublicAnalyticsPath(url.pathname) || url.search) return null
            url.hash = ''
            return { ...event, url: url.toString() }
          } catch { return null }
        }} />
      )}
    </>
  )
}

export default App
