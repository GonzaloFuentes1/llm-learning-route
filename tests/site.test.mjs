import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  ROOT, listSitePages, startServer, launchBrowser, newTestContext
} from './helpers.mjs';

let serverInfo;
let browser;
let pages;

before(async () => {
  serverInfo = await startServer();
  browser = await launchBrowser();
  pages = await listSitePages();
});

after(async () => {
  if (browser) await browser.close();
  if (serverInfo) await serverInfo.close();
});

async function collectPageErrors(context, url) {
  const page = await context.newPage();
  const errors = [];
  const localFailures = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const location = msg.location();
    const source = (location && location.url) || '';
    // Ignora errores de recursos externos bloqueados a propósito.
    if (source && !source.startsWith(serverInfo.base)) return;
    errors.push(`console: ${msg.text()} (${source})`);
  });
  page.on('requestfailed', (request) => {
    const requestUrl = request.url();
    if (requestUrl.startsWith(serverInfo.base)) {
      localFailures.push(`${requestUrl} — ${request.failure()?.errorText}`);
    }
  });
  page.on('response', (response) => {
    const responseUrl = response.url();
    if (responseUrl.startsWith(serverInfo.base) && response.status() >= 400) {
      localFailures.push(`${response.status()} ${responseUrl}`);
    }
  });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForLoadState('networkidle').catch(() => {});
  return { page, errors, localFailures };
}

test('all site pages load without runtime errors or failed local assets', async () => {
  const context = await newTestContext(browser, serverInfo.base);
  try {
    for (const rel of pages) {
      const { page, errors, localFailures } = await collectPageErrors(context, `${serverInfo.base}/${rel}`);
      assert.deepEqual(errors, [], `${rel} emitted errors`);
      assert.deepEqual(localFailures, [], `${rel} has failed local requests`);
      await page.close();
    }
  } finally {
    await context.close();
  }
});

test('every site page wires the shared TTS reader, guide agent and PDF link', async () => {
  const context = await newTestContext(browser, serverInfo.base);
  try {
    for (const rel of pages) {
      const { page } = await collectPageErrors(context, `${serverInfo.base}/${rel}`);
      const result = await page.evaluate(async () => {
        await new Promise((resolve) => setTimeout(resolve, 100));
        const scripts = [...document.scripts].map((s) => s.getAttribute('src') || '');
        const has = (name) => scripts.some((src) => src.endsWith(`assets/${name}`));
        const agent = document.getElementById('latamgpt-agent');
        const shadow = agent && agent.shadowRoot;
        const tts = window.LatamGPTTTS;
        const agentApi = window.LatamGPTAgent;
        const pdfLink = document.getElementById('tts-pdf-link');
        const pdfHref = pdfLink ? pdfLink.href : null;
        return {
          hasTtsScript: has('tts.js'),
          hasAgentDataScript: has('agent-data.js'),
          hasAgentScript: has('agent.js'),
          hasTtsUi: !!document.getElementById('tts-nav'),
          hasAgentShadow: !!shadow,
          hasAgentBubble: !!(shadow && shadow.getElementById('bubble')),
          ttsApi: !!tts,
          agentApi: !!agentApi,
          pdfHref: pdfHref || null
        };
      });
      assert.ok(result.hasTtsScript, `${rel} missing tts.js`);
      assert.ok(result.hasAgentDataScript, `${rel} missing agent-data.js`);
      assert.ok(result.hasAgentScript, `${rel} missing agent.js`);
      assert.ok(result.hasTtsUi, `${rel} did not mount #tts-nav`);
      assert.ok(result.hasAgentShadow && result.hasAgentBubble, `${rel} did not mount agent shadow DOM`);
      assert.ok(result.ttsApi, `${rel} missing window.LatamGPTTTS`);
      assert.ok(result.agentApi, `${rel} missing window.LatamGPTAgent`);
      assert.ok(result.pdfHref, `${rel} missing #tts-pdf-link`);
      const pdfPath = new URL(result.pdfHref).pathname;
      const pdfFile = path.join(ROOT, decodeURIComponent(pdfPath));
      await fs.access(pdfFile).catch(() => assert.fail(`${rel} PDF link points to missing ${result.pdfHref}`));
      await page.close();
    }
  } finally {
    await context.close();
  }
});

test('internal links and anchors resolve', async () => {
  const context = await newTestContext(browser, serverInfo.base);
  try {
    const broken = [];
    const idCache = new Map();
    async function idsFor(rel, page) {
      if (rel === page.__rel) {
        return page.evaluate(() => ({
          ids: [...document.querySelectorAll('[id]')].map((el) => el.id),
          names: [...document.querySelectorAll('[name]')].map((el) => el.getAttribute('name'))
        }));
      }
      if (!idCache.has(rel)) {
        const target = await context.newPage();
        await target.goto(`${serverInfo.base}/${rel}`, { waitUntil: 'load' });
        idCache.set(rel, await target.evaluate(() => ({
          ids: [...document.querySelectorAll('[id]')].map((el) => el.id),
          names: [...document.querySelectorAll('[name]')].map((el) => el.getAttribute('name'))
        })));
        await target.close();
      }
      return idCache.get(rel);
    }
    for (const rel of pages) {
      const { page } = await collectPageErrors(context, `${serverInfo.base}/${rel}`);
      page.__rel = rel;
      const issues = await page.evaluate(() => {
        const out = [];
        const anchors = [...document.querySelectorAll('a[href]')];
        for (const a of anchors) {
          const raw = a.getAttribute('href');
          if (!raw || raw === '#' || /^(https?:|mailto:|tel:|javascript:|data:)/i.test(raw)) continue;
          const url = new URL(raw, location.href);
          if (url.origin !== location.origin) continue;
          out.push({ raw, hash: url.hash, pathname: url.pathname });
        }
        return out;
      });
      for (const link of issues) {
        const targetRel = decodeURIComponent(link.pathname).replace(/^\//, '') || 'index.html';
        const filePath = path.join(ROOT, targetRel);
        const fileExists = await fs.access(filePath).then(() => true, () => false);
        if (!fileExists) {
          broken.push(`${rel}: ${link.raw} (missing file ${targetRel})`);
          continue;
        }
        if (link.hash) {
          const id = decodeURIComponent(link.hash.slice(1));
          const { ids, names } = await idsFor(targetRel, page);
          const exists = ids.includes(id) || names.includes(id);
          // El roadmap usa hashes de vista (#ruta, #completo, #referentes,
          // #regionales, #etapa-N, #lab-*) resueltos por JS, sin elemento con ese id.
          const isRoadmapView = targetRel === 'latamgpt-roadmap.html' &&
            (/^(ruta|completo|referentes|regionales)$/.test(id) || /^etapa-\d+$/.test(id) || /^lab-[\w-]+$/.test(id));
          if (!exists && !isRoadmapView) broken.push(`${rel}: ${link.raw} (missing anchor #${id} in ${targetRel})`);
        }
      }
      await page.close();
    }
    assert.deepEqual(broken, [], 'broken internal links');
  } finally {
    await context.close();
  }
});

test('hub guide search, level filter and stats work', async () => {
  const context = await newTestContext(browser, serverInfo.base);
  try {
    const { page } = await collectPageErrors(context, `${serverInfo.base}/index.html`);
    await page.waitForFunction(() => {
      const count = document.getElementById('result-count');
      return count && /\d+ guías/.test(count.textContent);
    });
    const total = await page.locator('#guides-root a.guide').count();
    assert.ok(total >= 40, `expected 40+ guides, got ${total}`);
    assert.equal(await page.locator('#result-count').textContent(), `${total} guías`);

    await page.fill('#guide-search', 'vLLM');
    const visibleSearch = await page.locator('#guides-root a.guide:visible').count();
    assert.ok(visibleSearch > 0 && visibleSearch < total, `search did not narrow results (${visibleSearch}/${total})`);

    await page.fill('#guide-search', 'zzzz-no-such-guide');
    assert.equal(await page.locator('#guides-root a.guide:visible').count(), 0);
    assert.ok(await page.locator('#no-results').isVisible());

    await page.fill('#guide-search', '');
    await page.locator('#level-filters [data-level="advanced"]').click();
    const advanced = await page.locator('#guides-root a.guide:visible').count();
    assert.ok(advanced > 0 && advanced < total, `level filter did not narrow results (${advanced}/${total})`);
    for (const level of await page.locator('#guides-root a.guide:visible').evaluateAll((els) => els.map((e) => e.dataset.level))) {
      assert.equal(level, 'advanced');
    }
    await page.locator('#level-filters [data-level="all"]').click();
    assert.equal(await page.locator('#guides-root a.guide:visible').count(), total);
  } finally {
    await context.close();
  }
});

test('roadmap renders route, full list, labs and filters', async () => {
  const context = await newTestContext(browser, serverInfo.base);
  try {
    const { page } = await collectPageErrors(context, `${serverInfo.base}/latamgpt-roadmap.html#completo`);
    await page.waitForSelector('#sections-root .section', { state: 'attached', timeout: 8000 });
    assert.equal(await page.locator('#full-view').isVisible(), true, '#full-view should be visible in completo mode');
    const totalCards = await page.locator('#full-view .card').count();
    assert.ok(totalCards > 250, `expected 250+ roadmap cards, got ${totalCards}`);
    assert.ok(Number(await page.locator('#stat-temas').textContent()) > 250);

    await page.fill('#search', 'GRPO');
    const filtered = await page.locator('#full-view .card:not(.hidden)').count();
    assert.ok(filtered > 0 && filtered < totalCards, `roadmap search did not narrow (${filtered}/${totalCards})`);

    await page.fill('#search', 'zzzz-no-such-topic');
    assert.equal(await page.locator('#full-view .card:not(.hidden)').count(), 0);
    assert.ok(await page.locator('#no-results').isVisible());

    await page.fill('#search', '');
    await page.locator('#filters [data-level="advanced"]').click();
    const advanced = await page.locator('#full-view .card:not(.hidden)').count();
    assert.ok(advanced > 0 && advanced < totalCards, `roadmap level filter did not narrow (${advanced}/${totalCards})`);

    await page.locator('#filters [data-level="all"]').click();
    await page.locator('#mode-toggle [data-mode="ruta"]').click();
    await page.waitForSelector('#route-view:not([hidden]) .route-stage', { state: 'attached' });
    assert.ok(await page.locator('#route-view .route-stage').count() >= 7);

    await page.locator('#mode-toggle [data-mode="completo"]').click();
    await page.locator('#mode-toggle [data-mode="referentes"]').click();
    await page.waitForSelector('#labs-view:not([hidden]) .card', { state: 'attached' });
    assert.ok(await page.locator('#labs-view .card').count() > 0);
  } finally {
    await context.close();
  }
});

test('guide TTS reader plays with mocked speech synthesis and toggles language', async () => {
  const context = await newTestContext(browser, serverInfo.base);
  try {
    const { page } = await collectPageErrors(context, `${serverInfo.base}/guias/scaling-laws.html`);
    const playBtn = page.locator('#tts-play');
    await playBtn.waitFor();
    assert.equal(await playBtn.isDisabled(), false);
    await playBtn.click();
    await page.waitForFunction(() => {
      const status = document.getElementById('tts-status');
      return status && /Leyendo|Listo|Preparando/.test(status.textContent);
    });
    assert.equal(await page.locator('#tts-stop').isDisabled(), false);

    await page.locator('#tts-settings summary').click();
    assert.ok(await page.locator('#tts-panel, .tts-panel').isVisible());
    await page.selectOption('#tts-ui-lang', 'pt');
    await page.waitForFunction(() => document.getElementById('tts-play').getAttribute('aria-label') === 'Ouvir');
    const pdfHref = await page.locator('#tts-pdf-link').getAttribute('href');
    assert.equal(pdfHref, '../downloads/latamgpt-quickstart-v1.0-pt.pdf');
    await page.locator('#tts-stop').click();
  } finally {
    await context.close();
  }
});

test('guide agent opens, greets and shows the tour in an open shadow root', async () => {
  const context = await newTestContext(browser, serverInfo.base);
  try {
    const { page } = await collectPageErrors(context, `${serverInfo.base}/index.html`);
    const initial = await page.evaluate(() => {
      const host = document.getElementById('latamgpt-agent');
      const shadow = host && host.shadowRoot;
      return {
        open: !!(shadow && shadow.getElementById('bubble') && !shadow.getElementById('bubble').hidden)
      };
    });
    // greeted=1 evita el saludo automático; lo abrimos con la API pública.
    assert.equal(initial.open, false, 'agent should not auto-open after greeting was shown');
    await page.evaluate(() => window.LatamGPTAgent.open());
    await page.waitForFunction(() => {
      const host = document.getElementById('latamgpt-agent');
      const shadow = host && host.shadowRoot;
      return !!(shadow && shadow.querySelector('#bubble .wrap, #bubble') && shadow.getElementById('bubble').textContent.includes('Índice'));
    });
    const tourInfo = await page.evaluate(() => {
      window.LatamGPTAgent.startTour();
      const host = document.getElementById('latamgpt-agent');
      const shadow = host.shadowRoot;
      return {
        hasRing: !!document.getElementById('latamgpt-tour-ring'),
        text: shadow.getElementById('bubble').textContent
      };
    });
    assert.ok(tourInfo.hasRing, 'tour overlay ring not rendered');
    assert.match(tourInfo.text, /Paso\s+1\s+de\s+\d+/);
    await page.evaluate(() => window.LatamGPTAgent.close());
  } finally {
    await context.close();
  }
});
