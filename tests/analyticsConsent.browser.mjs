import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright-core';

// Serve the local production build under the real public hostname entirely via
// interception. All external scripts and beacons are stubbed; no visit is sent.
const root = path.resolve('dist');
const origin = 'https://www.tynesideacademy.com';
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
});
const context = await browser.newContext();
let metricoolLoads = 0;
let vercelLoads = 0;
let metricoolCalls = [];
let vercelCalls = [];
let holdMetricool = false;
let releaseMetricool;
let metricoolRequested;
try {
  await context.exposeBinding('recordMetricool', (_source, url) => metricoolCalls.push(url));
  await context.exposeBinding('recordVercel', (_source, event) => vercelCalls.push(event));
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.hostname === 'tracker.metricool.com') {
      metricoolLoads++;
      if (holdMetricool) {
        metricoolRequested?.();
        await new Promise(resolve => { releaseMetricool = resolve; });
      }
      return route.fulfill({ contentType: 'application/javascript', body: 'window.beTracker={t:()=>window.recordMetricool(location.pathname+location.search)};' });
    }
    if (url.origin !== origin) return route.abort();
    if (url.pathname === '/_vercel/insights/script.js') {
      vercelLoads++;
      return route.fulfill({ contentType: 'application/javascript', body: `
        let before = e => e;
        const handle = (name, data) => {
          if (name === 'beforeSend') { before = data; return; }
          const event = before({type:name === 'event' ? 'event' : 'pageview', url:location.href});
          if (event) window.recordVercel({name, url:event.url});
        };
        (window.vaq || []).forEach(x => handle(...x)); window.va = handle;
      ` });
    }
    const ext = path.extname(url.pathname);
    const file = ext ? url.pathname.slice(1) : 'index.html';
    try {
      const body = await readFile(path.join(root, file));
      const type = ({ '.js':'application/javascript', '.css':'text/css', '.html':'text/html', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp' })[path.extname(file)] || 'application/octet-stream';
      return route.fulfill({ contentType: type, body });
    } catch { return route.fulfill({ status: 404, body: '' }); }
  });

  const page = await context.newPage();
  await page.goto(origin + '/');
  await page.getByRole('dialog', { name: /cookies/i }).waitFor();
  assert.equal(metricoolLoads, 0, 'Metricool must not load before consent');
  assert.equal(vercelLoads, 0, 'Vercel analytics must not load before consent');
  await page.getByRole('button', { name: /solo lo imprescindible/i }).click();
  await page.reload();
  assert.equal(metricoolLoads, 0, 'Metricool must stay off after refusal');
  assert.equal(vercelLoads, 0, 'Vercel analytics must stay off after refusal');

  await page.getByRole('button', { name: /configurar privacidad/i }).click();
  await page.getByRole('checkbox', { name: /medición de visitas/i }).check();
  await page.getByRole('button', { name: /guardar selección/i }).click();
  await page.waitForFunction(() => !!document.querySelector('#tea-metricool-tracker'));
  await page.waitForFunction(() => !!document.querySelector('script[src*="/_vercel/insights/script.js"]'));
  assert.equal(metricoolLoads, 1);
  assert.equal(vercelLoads, 1);
  await page.waitForFunction(() => window.beTracker !== undefined);
  await page.waitForTimeout(100);
  assert.deepEqual(metricoolCalls, ['/'], 'initial public page counted once');
  assert.ok(vercelCalls.some(event => event.name === 'pageview'), 'a consented public pageview reaches the stub');

  const studentDocument = page.waitForRequest(request => request.resourceType() === 'document' && new URL(request.url()).pathname === '/alumnos');
  await page.getByRole('link', { name: 'Alumnos', exact: true }).click();
  await studentDocument;
  await page.waitForURL('**/alumnos');
  await page.waitForTimeout(100);
  assert.ok(metricoolCalls.every(url => !url.includes('/alumnos')), 'no student area Metricool events');
  assert.ok(vercelCalls.every(event => !event.url.includes('/alumnos')), 'no student area Vercel events');
  assert.equal(await page.locator('#tea-metricool-tracker').count(), 0, 'student document must not retain Metricool script');
  assert.equal(await page.locator('script[src*="/_vercel/insights/script.js"]').count(), 0, 'student document must not retain Vercel analytics script');
  assert.equal(await page.evaluate(() => typeof window.beTracker), 'undefined');
  await page.goBack();
  await page.waitForURL(origin + '/');
  await page.waitForFunction(() => typeof window.beTracker === 'object');
  await page.goForward();
  await page.waitForURL('**/alumnos');
  assert.equal(await page.evaluate(() => typeof window.beTracker), 'undefined', 'history must restore a tracker-free student document');

  const student = await context.newPage();
  await student.goto(origin + '/alumnos');
  await student.waitForTimeout(100);
  assert.equal(await student.locator('#tea-metricool-tracker').count(), 0, 'direct student entry must not load Metricool');
  assert.equal(await student.locator('script[src*="/_vercel/insights/script.js"]').count(), 0, 'direct student entry must not load Vercel analytics');
  await student.close();

  await page.goto(origin + '/?synthetic=private');
  await page.waitForTimeout(100);
  assert.equal(await page.locator('#tea-metricool-tracker').count(), 0, 'query-bearing URLs must not load Metricool');
  assert.equal(await page.locator('script[src*="/_vercel/insights/script.js"]').count(), 0, 'query-bearing URLs must not load Vercel analytics');

  await page.goto(origin + '/');
  await page.getByRole('button', { name: /configurar privacidad/i }).click();
  await page.getByRole('button', { name: /solo lo imprescindible/i }).click();
  await page.waitForLoadState('load');
  await page.waitForTimeout(150);
  assert.equal(await page.locator('#tea-metricool-tracker').count(), 0, 'withdrawal must stop Metricool');
  assert.equal(await page.locator('script[src*="/_vercel/insights/script.js"]').count(), 0, 'withdrawal must stop Vercel analytics');

  await page.evaluate(() => localStorage.setItem('tea:privacy-preferences:v2', JSON.stringify({ fonts: true, monitoring: false, maps: false })));
  await page.reload();
  assert.equal(await page.locator('#tea-metricool-tracker').count(), 0, 'old preferences must not grant analytics');
  assert.equal(await page.locator('script[src*="/_vercel/insights/script.js"]').count(), 0, 'old preferences must not grant Vercel analytics');

  await page.evaluate(() => localStorage.setItem('tea:privacy-preferences:v2', JSON.stringify({ fonts: false, monitoring: false, maps: false, analytics: true })));
  holdMetricool = true;
  const requested = new Promise(resolve => { metricoolRequested = resolve; });
  await page.goto(origin + '/', { waitUntil: 'domcontentloaded' });
  await requested;
  const callsBeforePrivate = metricoolCalls.length;
  await page.getByRole('link', { name: 'Alumnos', exact: true }).click();
  await page.waitForURL('**/alumnos');
  holdMetricool = false;
  releaseMetricool();
  await page.waitForTimeout(150);
  assert.equal(metricoolCalls.length, callsBeforePrivate, 'delayed tracker must not fire after navigation to student area');
  console.log('Analytics consent, private route, query and withdrawal checks passed.');
} finally {
  await browser.close();
}
