#!/usr/bin/env node
/* Compila la Guía rápida de LatamGPT Engineering Hub en PDF.
   1. Levanta un servidor local del repositorio.
   2. Toma capturas de las páginas vivas con Playwright (código más reciente).
   3. Imprime pdf/quickstart-<lang>.html a PDF con Chromium.
   Uso: node scripts/build-quickstart.mjs [--lang es] [--version v1.0]
*/
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function argValue(flag, fallback) {
  const i = process.argv.indexOf(flag);
  if (i >= 0 && process.argv[i + 1]) return process.argv[i + 1];
  return fallback;
}

const CONFIG_PATH = path.join(ROOT, 'config', 'build.json');
const CONFIG = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));

const LANG = argValue('--lang', CONFIG.languages[0]);
if (!CONFIG.languages.includes(LANG)) {
  throw new Error(`Idioma no configurado: ${LANG} (disponibles: ${CONFIG.languages.join(', ')})`);
}
const VERSION = argValue('--version', CONFIG.version);
const DATE_LOCALE = LANG === 'pt' ? 'pt-BR' : 'es-CL';
const BUILD_DATE = new Intl.DateTimeFormat(DATE_LOCALE, {
  day: 'numeric', month: 'long', year: 'numeric'
}).format(new Date());

const BUILD_DIR = path.join(ROOT, CONFIG.buildDir);
const SOURCE_HTML = path.join(ROOT, CONFIG.sourceDir, `quickstart-${LANG}.html`);
const OUT_DIR = path.join(ROOT, CONFIG.outputDir);
const OUT_PDF = path.join(OUT_DIR, `latamgpt-quickstart-${VERSION}-${LANG}.pdf`);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
  '.woff2': 'font/woff2'
};

function startStaticServer() {
  const quickstartPath = `/${CONFIG.sourceDir}/quickstart-${LANG}.html`;
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1');
      let pathname = decodeURIComponent(url.pathname);
      if (pathname === '/') pathname = '/index.html';
      const filePath = path.normalize(path.join(ROOT, pathname));
      if (!filePath.startsWith(ROOT)) {
        res.writeHead(403).end('Forbidden');
        return;
      }
      const stat = await fs.stat(filePath).catch(() => null);
      if (!stat || !stat.isFile()) {
        res.writeHead(404).end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      if (pathname === quickstartPath) {
        const html = await fs.readFile(filePath, 'utf8');
        const rendered = html
          .replaceAll('{{BUILD_DATE}}', BUILD_DATE)
          .replaceAll('{{VERSION}}', VERSION);
        res.writeHead(200, { 'Content-Type': MIME['.html'], 'Cache-Control': 'no-store' });
        res.end(rendered);
        return;
      }
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': 'no-store'
      });
      createReadStream(filePath).pipe(res);
    } catch (error) {
      res.writeHead(500).end(String(error));
    }
  });
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, CONFIG.host, () => {
      const { port } = server.address();
      resolve({ server, port, base: `http://127.0.0.1:${port}` });
    });
  });
}

async function launchBrowser() {
  const attempts = [
    () => chromium.launch({ headless: true }),
    () => chromium.launch({ headless: true, channel: 'chrome' })
  ];
  if (process.env.CHROME_PATH) {
    attempts.push(() => chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH }));
  }
  let lastError;
  for (const attempt of attempts) {
    try {
      return await attempt();
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

async function waitReady(page, extra = 400) {
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
  await page.waitForSelector('#latamgpt-agent', { state: 'attached', timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(extra);
}

async function buildScreenshots(browser, base) {
  const context = await browser.newContext({
    viewport: CONFIG.viewport,
    deviceScaleFactor: CONFIG.deviceScaleFactor,
    colorScheme: 'light',
    reducedMotion: 'reduce',
    locale: 'es-CL'
  });
  // Evita el saludo automático y fija la interfaz en el idioma de la guía.
  await context.addInitScript((uiLang) => {
    try {
      window.localStorage.setItem('latamgpt-agent-greeted-v1', '1');
      window.localStorage.setItem('latamgpt-lang', uiLang);
    } catch (error) {}
  }, LANG);

  const page = await context.newPage();
  page.setDefaultTimeout(20000);

  // 01 — Portada del hub
  await page.goto(`${base}/index.html`, { waitUntil: 'load' });
  await waitReady(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: path.join(BUILD_DIR, '01-hub.png'), type: 'png' });

  // 02 — Bloque de la ruta en 7 etapas
  const routeBlock = page.locator('#ruta');
  if (await routeBlock.count()) {
    await routeBlock.scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await routeBlock.screenshot({ path: path.join(BUILD_DIR, '02-ruta.png'), type: 'png' });
  }

  // 03 — Roadmap completo con barra de búsqueda y tarjetas
  await page.goto(`${base}/latamgpt-roadmap.html#completo`, { waitUntil: 'load' });
  await waitReady(page, 600);
  await page.waitForSelector('#full-view:not([hidden]) .card', { timeout: 8000 }).catch(() => {});
  await page.evaluate(() => {
    const bar = document.querySelector('.bar');
    if (bar) window.scrollTo(0, bar.getBoundingClientRect().top + window.scrollY - 64);
  });
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(BUILD_DIR, '03-roadmap.png'), type: 'png' });

  // 04 — Guía práctica (encabezado + primera sección)
  await page.goto(`${base}/guias/scaling-laws.html`, { waitUntil: 'load' });
  await waitReady(page, 600);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: path.join(BUILD_DIR, '04-guia.png'), type: 'png' });

  // 05 — Panel de ajustes de lectura (recorte superior derecho)
  await page.locator('#tts-settings summary').click().catch(() => {});
  await page.waitForTimeout(250);
  await page.screenshot({
    path: path.join(BUILD_DIR, '05-tts.png'),
    type: 'png',
    clip: { x: 560, y: 0, width: 700, height: 460 }
  });

  // 06 — Agente Índice abierto sobre el hub
  await page.goto(`${base}/index.html`, { waitUntil: 'load' });
  await waitReady(page);
  await page.evaluate(() => {
    const root = document.getElementById('latamgpt-agent');
    if (root && root.shadowRoot) {
      const mascot = root.shadowRoot.getElementById('mascot');
      if (mascot) mascot.click();
    }
  });
  await page.waitForTimeout(350);
  const agentClip = await page.evaluate(() => {
    const root = document.getElementById('latamgpt-agent');
    const shadow = root && root.shadowRoot;
    if (!shadow) return null;
    const bubble = shadow.getElementById('bubble');
    const mascot = shadow.getElementById('mascot');
    if (!bubble || !mascot) return null;
    const b = bubble.getBoundingClientRect();
    const m = mascot.getBoundingClientRect();
    const x = Math.max(0, Math.min(b.left, m.left) - 16);
    const y = Math.max(0, Math.min(b.top, m.top) - 16);
    const right = Math.min(window.innerWidth, Math.max(b.right, m.right) + 16);
    const bottom = Math.min(window.innerHeight, Math.max(b.bottom, m.bottom) + 16);
    return { x, y, width: right - x, height: bottom - y };
  });
  await page.screenshot({
    path: path.join(BUILD_DIR, '06-agent.png'),
    type: 'png',
    ...(agentClip ? { clip: agentClip } : {})
  });

  await context.close();
}

async function renderPdf(browser, base) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 1100 },
    deviceScaleFactor: 1,
    colorScheme: 'light',
    reducedMotion: 'reduce',
    locale: 'es-CL'
  });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  await page.goto(`${base}/${CONFIG.sourceDir}/quickstart-${LANG}.html`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
  await page.waitForFunction(() => {
    const imgs = Array.from(document.images);
    return imgs.length > 0 && imgs.every((img) => img.complete && img.naturalWidth > 0);
  }, null, { timeout: 20000 });
  await page.emulateMedia({ media: 'print' });
  await page.waitForTimeout(300);
  await page.pdf({
    path: OUT_PDF,
    format: 'Letter',
    printBackground: true,
    preferCSSPageSize: true,
    margin: { top: '0', bottom: '0', left: '0', right: '0' }
  });
  await context.close();
}

async function main() {
  await fs.access(SOURCE_HTML).catch(() => {
    throw new Error(`No existe la fuente de la guía rápida: ${SOURCE_HTML}`);
  });
  await fs.mkdir(BUILD_DIR, { recursive: true });
  await fs.mkdir(OUT_DIR, { recursive: true });

  const { server, base } = await startStaticServer();
  let browser;
  try {
    browser = await launchBrowser();
    console.log(`[quickstart] Servidor local: ${base}`);
    console.log(`[quickstart] Tomando capturas del sitio actual…`);
    await buildScreenshots(browser, base);
    console.log(`[quickstart] Generando PDF (${LANG}, ${VERSION})…`);
    await renderPdf(browser, base);
    const stat = await fs.stat(OUT_PDF);
    console.log(`[quickstart] Listo: ${path.relative(ROOT, OUT_PDF)} (${(stat.size / 1024).toFixed(0)} KB)`);
  } finally {
    if (browser) await browser.close().catch(() => {});
    await new Promise((resolve) => server.close(resolve));
  }
}

main().catch((error) => {
  console.error('[quickstart] Error:', error.message || error);
  process.exit(1);
});
