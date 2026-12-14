import { EXAM_INTEREST } from '../content/examCourses.ts';

export const SERVICE_INTEREST = {
  'clases-speaking': 'Clases de conversación',
  colegios: 'Servicios escolares y extraescolares',
  'one-to-one': 'Clases particulares One to One',
  traduccion: 'Traducción e interpretación',
  newcastle: 'Viajes e inmersión en Newcastle',
} as const;

const COURSES = new Set<string>([
  ...Object.values(SERVICE_INTEREST), ...Object.values(EXAM_INTEREST), 'Tyneside Explorers (3-5 años)',
  'YLE Primaria (6-12 años)', 'Cambridge Adolescentes (ESO/Bachillerato)',
  'Cambridge Adultos (B1, B2, C1, C2)',
  'Cursos intensivos', 'FUNDAE / Formación Empresas', 'Trabaja con nosotros', 'Otro',
]);
const CAMPAIGN_KEYS = ['utm_source', 'utm_medium', 'utm_campaign'] as const;
const LANDINGS = new Set(['/', '/empresas', '/que-certificado-de-ingles-necesito', ...Object.keys({ ...SERVICE_INTEREST, ...EXAM_INTEREST }).map(slug => `/${slug}`)]);

export function selectedInterest(search: string): string {
  const interest = new URLSearchParams(search).get('interest') ?? '';
  return COURSES.has(interest) ? interest : '';
}

export function campaignParams(search: string): URLSearchParams {
  const params = new URLSearchParams();
  const incoming = new URLSearchParams(search);
  for (const key of CAMPAIGN_KEYS) {
    const value = incoming.get(key)?.replace(/\p{Cc}/gu, '').trim().slice(0, 64);
    if (value) params.set(key, value);
  }
  return params;
}

export function serviceContactUrl(slug: keyof typeof SERVICE_INTEREST | keyof typeof EXAM_INTEREST, search: string, landing = `/${slug}`): string {
  const params = campaignParams(search);
  params.set('interest', { ...SERVICE_INTEREST, ...EXAM_INTEREST }[slug]);
  params.set('landing', landing);
  return `/?${params.toString()}#contact`;
}

/** CRM notes only: never send arbitrary query strings or campaign values to analytics. */
export function enquiryContext(search: string, currentLanding = '/') {
  const params = new URLSearchParams(search);
  const requested = params.get('landing') ?? currentLanding;
  const landing = LANDINGS.has(requested) ? requested : '/';
  const notes = [`Página de origen: ${landing}`];
  for (const [key, value] of campaignParams(search)) notes.push(`${key}: ${value}`);
  return { landing, notes };
}
