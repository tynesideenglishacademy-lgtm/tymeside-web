/**
 * Links from the public website into the CRM's enrolment forms.
 *
 * There are deliberately two, because the academy runs two stages:
 *
 *   PREMATRÍCULA  reserves a place. Light form - pupil name, age, school,
 *                 guardian contact, and the course/schedule they want.
 *   MATRÍCULA     the full enrolment, sent once a place is confirmed. Asks for
 *                 IBAN, DNI and medical information, which is exactly why it
 *                 must NOT be the link handed out publicly.
 *
 * The public CRM lives on the academy's branded enrolment subdomain; Vercel's
 * project URL remains an infrastructure fallback rather than a customer link.
 * 200 to plain curl, to a full Chrome User-Agent, and - the part that matters
 * for links shared by WhatsApp - to WhatsApp's link-preview crawler. It serves
 * a byte-identical build to the project domain.
 *
 * DO NOT use `tyneside-crm-five.vercel.app`. It is still attached to the project
 * but sits behind Vercel's "Security Checkpoint" bot challenge and answers 403
 * to anything that does not execute JavaScript - including link crawlers. A URL
 * with no preview card that opens on a security interstitial reads as a scam to
 * a parent, which is the opposite of what an enrolment link must do.
 *
 * That challenge is also the real explanation for the "ssoProtection is
 * flapping" note in earlier handoffs. It was never SSO: the Vercel API reports
 * every form of deployment protection disabled for this project.
 *
 * Set VITE_CRM_BASE_URL to move every public CRM link together if the branded
 * subdomain changes in future.
 */
// Keep the verified Vercel origins active until CDmon publishes the two new
// DNS records. This prevents a visual release from shipping dead form links.
const CRM_BASE =
  (import.meta.env.VITE_CRM_BASE_URL as string | undefined)?.replace(/\/$/, '') ||
  'https://matricula.tynesideacademy.com';

/** Public "reserve a place" form. This is the link to share. */
export const PRE_ENROLMENT_URL = `${CRM_BASE}/preinscripcion`;

/** Full enrolment form. Sent to a family after their place is confirmed. */
export const FULL_ENROLMENT_URL = `${CRM_BASE}/enroll`;

/** Family portal, for existing students. */
export const PARENT_PORTAL_URL = `${CRM_BASE}/parent-portal`;

/** Shared CRM sign-in. Student accounts currently continue into the mobile app. */
export const CRM_LOGIN_URL = `${CRM_BASE}/login`;

/**
 * The multi-level placement test. It lives on this website rather than in the
 * CRM, so it has its own base URL.
 *
 * The academy's custom domain is live again. Keep the environment override for
 * previews, but use the public domain for links shared with families.
 */
const WEB_BASE =
  (import.meta.env.VITE_WEB_BASE_URL as string | undefined)?.replace(/\/$/, '') ||
  'https://www.tynesideacademy.com';

export const LEVEL_TEST_URL = `${WEB_BASE}/level-test`;

/**
 * A wa.me link that opens WhatsApp with the pre-enrolment link pre-typed, so
 * reception can forward it in one tap rather than copying a URL by hand.
 */
export const whatsappPreEnrolment = (phone = '34605661212') =>
  `https://wa.me/${phone}?text=${encodeURIComponent(
    `Hola, puede reservar su plaza para el curso 2026/27 aquí: ${PRE_ENROLMENT_URL}`
  )}`;

/**
 * The three links reception actually sends out, with the message already
 * written. `wa.me/?text=` with no number opens WhatsApp's contact picker, so one
 * tap sends it to whoever you choose - which is how these are used in practice,
 * rather than to a fixed number.
 */
export const WHATSAPP_MESSAGES = {
  levelTest: `¡Hola! Puedes descubrir tu nivel de inglés con nuestro test gratuito (10 minutos) y recibirás tu certificado con la puntuación de la escala de Cambridge: ${LEVEL_TEST_URL}`,
  preEnrolment: `¡Hola! Puedes reservar tu plaza para el curso 2026/27 rellenando la prematrícula aquí: ${PRE_ENROLMENT_URL}`,
  fullEnrolment: `¡Hola! Aquí tienes la hoja de matrícula para completar tu inscripción: ${FULL_ENROLMENT_URL}`,
} as const;

/** Opens WhatsApp's contact picker with the chosen message ready to send. */
export const whatsappShare = (which: keyof typeof WHATSAPP_MESSAGES) =>
  `https://wa.me/?text=${encodeURIComponent(WHATSAPP_MESSAGES[which])}`;

/**
 * The full practice exam ("Test your CEFR level"). It is a separate app, not
 * part of this site: Reading & Use of English, Listening and Writing, marked
 * against the CEFR scale, taking about an hour rather than the ten minutes the
 * adaptive level test asks for.
 *
 * The public demo and the student entrance share the same deployed exam engine,
 * but remain separate journeys: public campaigns open /exam-demo, while signed-
 * in students enter through /student after the website records their launch.
 */
const EXAM_BASE: string =
  (import.meta.env.VITE_EXAM_BASE_URL as string | undefined)?.replace(/\/$/, '') ||
  'https://exam.tynesideacademy.com';

/** Free public CEFR practice exam used by advertising and SEO landing pages. */
export const PRACTICE_EXAM_URL = `${EXAM_BASE}/exam-demo`;

/** Student-facing entrance to the exam engine, reached from authenticated access. */
export const STUDENT_EXAM_BANK_URL = `${EXAM_BASE}/student`;

/** The learning portal (LMS): where students study their courses. */
export const LEARNING_PORTAL_URL = 'https://portal.tynesideacademy.com/learn';
export const ACADEMY_ACCOUNT_LOGIN_URL = 'https://crm.tynesideacademy.com/login';
