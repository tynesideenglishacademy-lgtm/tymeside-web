// Only known public marketing pages are eligible for measurement.
const PUBLIC_PATHS = new Set([
  '/', '/aviso-legal', '/privacidad', '/cookies', '/aptis-oposiciones',
  '/empresas', '/colegios', '/one-to-one', '/traduccion', '/newcastle',
  '/level-test', '/recursos', '/examen-prueba-ingles',
]);

export function isPublicAnalyticsPath(pathname: string): boolean {
  const normalised = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return PUBLIC_PATHS.has(normalised);
}
