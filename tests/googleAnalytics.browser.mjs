import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright-core';

const origin = 'https://www.tynesideacademy.com';
const root = path.resolve('dist');
const realContainer = process.env.TEST_REAL_GOOGLE_CONTAINER === '1';
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
});
const context = await browser.newContext({ serviceWorkers: 'block' });
const requests = [];
const cssOrJs = { '.js': 'application/javascript', '.css': 'text/css' };
const config = JSON.parse(await readFile('vercel.json', 'utf8'));
const csp = config.headers.flatMap(rule => rule.headers).find(header => header.key === 'Content-Security-Policy').value;

try {
  await context.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.hostname === 'www.googletagmanager.com' && /^\/(gtm\.js|gtag\/(js|destination))$/.test(url.pathname)) {
      requests.push({ script: url.pathname });
      if (realContainer) return route.continue();
      return route.fulfill({ contentType: 'application/javascript', body: '/* staged GTM */' });
    }
    if (/(^|\.)(google-analytics\.com|analytics\.google\.com|doubleclick\.net|googlesyndication\.com)$/.test(url.hostname)) {
      for (const item of (request.postData() || '').split('\n')) {
        const body = new URLSearchParams(item);
        requests.push({ host: url.hostname, type: body.get('en') || url.searchParams.get('en'),
          location: body.get('dl') || url.searchParams.get('dl'), destination: body.get('tid') || url.searchParams.get('tid') });
      }
      return route.fulfill({ status: 204 });
    }
    if (url.origin !== origin || request.method() !== 'GET' || url.pathname.startsWith('/_vercel/')) return route.abort();
    const extension = path.extname(url.pathname);
    const file = extension ? url.pathname.slice(1) : 'index.html';
    try {
      return route.fulfill({ contentType: cssOrJs[extension] || (extension ? 'application/octet-stream' : 'text/html'),
        headers: extension ? {} : { 'Content-Security-Policy': csp }, body: await readFile(path.join(root, file)) });
    } catch { return route.fulfill({ status: 404 }); }
  });

  const page = await context.newPage();
  const commands = () => page.evaluate(() => (window.dataLayer || []).filter(entry => entry[0] !== undefined).map(entry => Array.from(entry)));
  const pageViews = async () => (await commands()).filter(entry => entry[0] === 'event' && entry[1] === 'page_view');
  await page.goto(origin);
  await page.getByRole('dialog', { name: /cookies/i }).waitFor();
  assert.deepEqual(requests, [], 'fresh visit must never request Google tags');
  await page.getByRole('button', { name: /solo lo imprescindible/i }).click();
  await page.reload();
  assert.deepEqual(requests, [], 'rejection must never request Google tags');
  await page.getByRole('button', { name: /configurar privacidad/i }).click();
  await page.getByRole('checkbox', { name: /medición de visitas/i }).check();
  await page.getByRole('button', { name: /guardar selección/i }).click();
  await page.waitForFunction(() => window.dataLayer?.some(entry => entry[0] === 'event' && entry[1] === 'page_view'));
  const consent = (await commands()).filter(entry => entry[0] === 'consent');
  assert.equal(consent[0][1], 'default');
  assert.equal(consent[0][2].analytics_storage, 'denied');
  assert.equal(consent[1][1], 'update');
  assert.equal(consent[1][2].analytics_storage, 'granted');
  for (const key of ['ad_storage', 'ad_user_data', 'ad_personalization']) assert.equal(consent[1][2][key], 'denied');

  await page.getByRole('link', { name: 'Recursos', exact: true }).last().click();
  await page.waitForURL('**/recursos');
  await page.waitForFunction(() => window.dataLayer?.some(entry => entry[1] === 'page_view' && entry[2]?.page_location?.endsWith('/recursos')));
  assert.deepEqual((await pageViews()).map(entry => entry[2].page_location), [origin + '/', origin + '/recursos']);
  assert.equal(requests.filter(request => request.script === '/gtm.js').length, 1);
  if (realContainer) {
    for (let checks = 0; checks < 24 && requests.filter(request => request.type === 'page_view').length < 2; checks++) {
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    const collected = requests.filter(request => request.type === 'page_view');
    console.log(JSON.stringify({ pageViews: collected, requests: requests.map(request => request.script || request.type || request.host) }));
    assert.deepEqual(collected.map(request => request.location), [origin + '/', origin + '/recursos']);
    assert.ok(collected.every(request => request.destination === 'G-TEKX8WJL6T'));
    assert.ok(!requests.some(request => ['scroll', 'click', 'form_start', 'form_submit'].includes(request.type)),
      'GA4 Enhanced Measurement should not send extra interaction events');
  }

  const priorLoads = requests.filter(request => request.script).length;
  const studentDocument = page.waitForRequest(request => request.resourceType() === 'document' && new URL(request.url()).pathname === '/alumnos');
  await page.getByRole('link', { name: 'Área de alumnos', exact: true }).last().click();
  await studentDocument;
  await page.waitForURL('**/alumnos', { waitUntil: 'load' });
  assert.deepEqual(await commands(), []);
  await page.goto(origin + '/?campaign=synthetic');
  await page.getByRole('heading', { name: /Learn\. Grow\. Connect\./ }).waitFor();
  assert.deepEqual(await commands(), []);
  assert.equal(requests.filter(request => request.script).length, priorLoads);

  await page.goto(origin);
  await page.waitForFunction(() => window.dataLayer?.some(entry => entry[1] === 'page_view'));
  const beforeWithdrawal = requests.filter(request => request.script === '/gtm.js').length;
  await page.getByRole('button', { name: /configurar privacidad/i }).click();
  await Promise.all([
    page.waitForEvent('framenavigated', frame => frame === page.mainFrame()),
    page.getByRole('button', { name: /solo lo imprescindible/i }).click(),
  ]);
  await page.getByRole('heading', { name: /Learn\. Grow\. Connect\./ }).waitFor();
  assert.deepEqual(await commands(), []);
  assert.equal(requests.filter(request => request.script === '/gtm.js').length, beforeWithdrawal);
  console.log('Google tag consent and navigation checks passed. Google collection requests were intercepted.');
} finally {
  await browser.close();
}
