import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, '..');

export async function listSitePages() {
  const guides = (await fs.readdir(path.join(ROOT, 'guias')))
    .filter((name) => name.endsWith('.html'))
    .sort()
    .map((name) => `guias/${name}`);
  return ['index.html', 'latamgpt-roadmap.html', ...guides];
}

export function mimeFor(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return {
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
    '.pdf': 'application/pdf'
  }[ext] || 'application/octet-stream';
}

export async function startServer(root = ROOT) {
  const { createStaticServer } = await import('../scripts/serve.mjs');
  const server = createStaticServer(root);
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const { port } = server.address();
  return {
    server,
    base: `http://127.0.0.1:${port}`,
    close: () => new Promise((resolve) => server.close(resolve))
  };
}

/* Mock de Web Speech API para que las pruebas de TTS sean deterministas. */
export const SPEECH_MOCK_SCRIPT = `
(() => {
  const voices = [
    { name: 'Mónica', lang: 'es-ES', voiceURI: 'monica', default: true },
    { name: 'Luciana', lang: 'pt-BR', voiceURI: 'luciana', default: false }
  ];
  window.SpeechSynthesisUtterance = class {
    constructor(text) {
      this.text = text;
      this.rate = 1;
      this.lang = '';
      this.voice = null;
    }
  };
  const synth = {
    speaking: false,
    pending: false,
    paused: false,
    getVoices: () => voices,
    speak(utterance) {
      synth.speaking = true;
      if (utterance.onstart) utterance.onstart();
      setTimeout(() => {
        synth.speaking = false;
        if (utterance.onend) utterance.onend();
      }, 30);
    },
    cancel() { synth.speaking = false; },
    pause() { synth.paused = true; },
    resume() { synth.paused = false; },
    addEventListener() {},
    removeEventListener() {}
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
})();
`;

export async function launchBrowser() {
  return chromium.launch({ headless: true });
}

export async function newTestContext(browser, base) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: 'reduce',
    locale: 'es-CL'
  });
  // Bloquea recursos externos (fuentes/CDN) para que las pruebas no dependan de la red.
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(base)) return route.continue();
    return route.abort();
  });
  await context.addInitScript(() => {
    try {
      window.localStorage.setItem('latamgpt-agent-greeted-v1', '1');
      window.localStorage.setItem('latamgpt-lang', 'es');
    } catch (error) {}
  });
  await context.addInitScript(SPEECH_MOCK_SCRIPT);
  // Stub de highlight.js (se carga desde CDN y está bloqueado en las pruebas).
  await context.addInitScript(() => {
    window.hljs = {
      highlightAll() {},
      highlightElement() {},
      highlightAuto() { return { value: '' }; }
    };
  });
  return context;
}
