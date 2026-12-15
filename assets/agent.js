/* LatamGPT — agente Índice: guía en pantalla (tour + preguntas básicas) en es/pt.
   Usa shadow DOM para no mezclarse con los estilos de cada página. */
(() => {
  if (window.__LATAMGPT_AGENT__) return;
  window.__LATAMGPT_AGENT__ = true;

  const DATA = window.LATAMGPT_AGENT_DATA;
  if (!DATA) return;

  const LANG_KEY = 'latamgpt-lang';
  const GREETED_KEY = 'latamgpt-agent-greeted-v1';
  const reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function readStored(key) {
    try { return window.localStorage.getItem(key); } catch (error) { return null; }
  }
  function writeStored(key, value) {
    try { window.localStorage.setItem(key, value); } catch (error) {}
  }
  function detectLang() {
    const stored = readStored(LANG_KEY);
    if (stored === 'es' || stored === 'pt') return stored;
    const nav = (navigator.language || '').toLowerCase();
    return nav.startsWith('pt') ? 'pt' : 'es';
  }
  let lang = detectLang();

  function t(key) {
    const table = DATA.strings[lang] || DATA.strings.es;
    const value = table[key];
    if (value != null) return value;
    const fallback = DATA.strings.es[key];
    return fallback != null ? fallback : key;
  }
  function fmt(template, vars) {
    return String(template).replace(/\{(\w+)\}/g, (m, key) => (vars && vars[key] != null ? vars[key] : m));
  }
  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // ── Detección de página ───────────────────────────────────────────────
  const path = location.pathname || '';
  const inGuides = /\/guias\//.test(path);
  const isRoadmap = !inGuides && (/latamgpt-roadmap/.test(path) || !!document.getElementById('route-view'));
  const isGuide = !!document.querySelector('.guide-section');
  const pageKind = isGuide ? 'guide' : (isRoadmap ? 'roadmap' : 'hub');
  const base = inGuides ? '../' : '';

  function pdfHref() {
    return `${base}downloads/latamgpt-quickstart-v1.0-${lang}.pdf`;
  }

  function resolveHref(href) {
    if (!href) return '#';
    const resolved = String(href).replaceAll('{lang}', lang);
    if (/^(https?:|mailto:|tel:)/i.test(resolved)) return resolved;
    if (resolved.startsWith('#')) {
      if (inGuides) {
        if (resolved === '#guias' || resolved === '#referentes') return `../index.html${resolved}`;
        if (resolved === '#ruta' || resolved === '#completo') return `../latamgpt-roadmap.html${resolved}`;
        return resolved;
      }
      if (resolved === '#ruta' || resolved === '#completo') return `latamgpt-roadmap.html${resolved}`;
      return resolved;
    }
    return base + resolved;
  }

  function isVisible(el) {
    if (!el || !el.getClientRects) return false;
    if (!el.getClientRects().length) return false;
    const style = window.getComputedStyle(el);
    return style.visibility !== 'hidden' && style.display !== 'none';
  }

  function findTarget(selector) {
    let list;
    try { list = document.querySelectorAll(selector); } catch (error) { return null; }
    for (const el of list) {
      if (isVisible(el)) return el;
    }
    return null;
  }

  // ── Estilos del anillo de tour (light DOM) ────────────────────────────
  function ensureRingStyle() {
    if (document.getElementById('latamgpt-tour-style')) return;
    const style = document.createElement('style');
    style.id = 'latamgpt-tour-style';
    style.textContent = `
      #latamgpt-tour-ring {
        position: fixed; z-index: 999998; pointer-events: none;
        margin: 0; padding: 0; box-sizing: border-box;
        border: 3px solid #CC1E63; border-radius: 12px;
        background: rgba(204, 30, 99, 0.06);
        box-shadow: 0 0 0 4px rgba(204, 30, 99, 0.18), 0 0 0 9999px rgba(18, 37, 61, 0.14);
        opacity: 0;
        transition: top .25s ease, left .25s ease, width .25s ease, height .25s ease, opacity .2s ease;
      }
      @media (prefers-color-scheme: dark) {
        #latamgpt-tour-ring {
          border-color: #6CC7CB; background: rgba(108, 199, 203, 0.10);
          box-shadow: 0 0 0 4px rgba(108, 199, 203, 0.20), 0 0 0 9999px rgba(0, 0, 0, 0.35);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        #latamgpt-tour-ring { transition: none; }
      }`;
    document.head.appendChild(style);
  }

  // ── Shadow DOM ────────────────────────────────────────────────────────
  const host = document.createElement('div');
  host.id = 'latamgpt-agent';
  const shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML = `
    <style>
      :host {
        all: initial;
        position: fixed;
        right: max(1rem, env(safe-area-inset-right));
        bottom: max(1rem, env(safe-area-inset-bottom));
        z-index: 999999;
        display: block;
        font-family: "Public Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
        --bg: #FBF6EE;
        --page: #F4E8D8;
        --ink: #1E3A5F;
        --ink2: #46566B;
        --line: rgba(30, 58, 95, 0.18);
        --line2: rgba(30, 58, 95, 0.30);
        --accent: #B0185A;
        --teal: #1C6B70;
        --soft: rgba(39, 141, 146, 0.12);
        --chip-bg: #FBF6EE;
        --shadow: 0 12px 30px rgba(18, 37, 61, 0.20);
      }
      @media (prefers-color-scheme: dark) {
        :host {
          --bg: #1B3352;
          --page: #12253D;
          --ink: #F4E8D8;
          --ink2: #CDBFAC;
          --line: rgba(244, 232, 216, 0.18);
          --line2: rgba(244, 232, 216, 0.34);
          --accent: #EE6A9C;
          --teal: #6CC7CB;
          --soft: rgba(108, 199, 203, 0.14);
          --chip-bg: #1B3352;
          --shadow: 0 12px 30px rgba(0, 0, 0, 0.42);
        }
      }
      *, *::before, *::after { box-sizing: border-box; }
      [hidden] { display: none !important; }
      .wrap {
        display: flex; flex-direction: column; align-items: flex-end; gap: .6rem;
      }
      .bubble {
        width: min(22rem, calc(100vw - 2rem));
        max-height: min(72vh, 34rem);
        overflow: auto;
        overscroll-behavior: contain;
        padding: .8rem .9rem .9rem;
        border: 1px solid var(--line);
        border-radius: 14px;
        background: var(--bg);
        color: var(--ink);
        box-shadow: var(--shadow);
        font-size: 15px;
        line-height: 1.45;
      }
      .head {
        display: flex; align-items: center; gap: .4rem;
        margin-bottom: .55rem; padding-bottom: .5rem;
        border-bottom: 1px solid var(--line);
      }
      .title {
        font-weight: 700; font-size: 14px; letter-spacing: .01em;
        color: var(--accent); margin-right: auto;
        display: inline-flex; align-items: center; gap: .35rem;
      }
      .title::before {
        content: ""; width: 8px; height: 8px; transform: rotate(45deg);
        background: var(--teal); border-radius: 1px; display: inline-block;
      }
      .lang { display: inline-flex; gap: 2px; padding: 2px; border-radius: 99px; background: var(--page); border: 1px solid var(--line); }
      .lang button {
        font: 600 11px/1 inherit; padding: 4px 7px; border-radius: 99px;
        border: 0; background: transparent; color: var(--ink2); cursor: pointer;
      }
      .lang button[aria-pressed="true"] { background: #1E3A5F; color: #F4E8D8; }
      @media (prefers-color-scheme: dark) {
        .lang button[aria-pressed="true"] { background: #F4E8D8; color: #12253D; }
      }
      .icon-btn {
        font: 600 16px/1 inherit; width: 24px; height: 24px; padding: 0;
        display: inline-grid; place-items: center;
        border: 1px solid var(--line); border-radius: 8px;
        background: var(--chip-bg); color: var(--ink2); cursor: pointer;
      }
      .icon-btn:hover, .chip:hover { border-color: var(--teal); color: var(--ink); }
      .copy {
        margin: 0 0 .6rem; color: var(--ink2); font-size: .93rem;
      }
      .prompt { margin: 0 0 .55rem; font-weight: 600; font-size: .98rem; color: var(--ink); }
      .chips { display: flex; flex-wrap: wrap; gap: .35rem; margin: .45rem 0; }
      .chip {
        font: 500 .84rem/1.25 inherit; padding: .34rem .62rem;
        border: 1px solid var(--line2); border-radius: 99px;
        background: var(--chip-bg); color: var(--ink); cursor: pointer;
        text-align: left; text-decoration: none;
        display: inline-flex; align-items: center; gap: .25rem;
      }
      a.chip { border-color: color-mix(in srgb, #CC1E63 45%, var(--line2)); color: var(--accent); }
      a.chip::after { content: "↓"; font-size: .9em; line-height: 1; }
      .chip-primary {
        border-color: #1E3A5F; background: #1E3A5F; color: #F4E8D8; font-weight: 600;
      }
      @media (prefers-color-scheme: dark) {
        .chip-primary { border-color: #F4E8D8; background: #F4E8D8; color: #12253D; }
      }
      .chip[aria-pressed="true"] {
        border-color: var(--teal); background: var(--soft); color: var(--ink); font-weight: 600;
      }
      .chip[aria-disabled="true"] { opacity: .68; cursor: help; }
      .section-label {
        margin: .65rem 0 .2rem; font-size: 11px; font-weight: 700;
        letter-spacing: .07em; text-transform: uppercase; color: var(--ink2);
      }
      .links { display: flex; flex-wrap: wrap; gap: .35rem; margin-top: .32rem; }
      .link {
        display: inline-flex; align-items: center; gap: .25rem;
        font-size: .82rem; font-weight: 600; text-decoration: none;
        padding: .3rem .6rem; border-radius: 99px;
        border: 1px solid var(--line2); color: var(--teal); background: var(--chip-bg);
      }
      .link:hover { border-color: var(--teal); }
      .note {
        margin: .5rem 0 0; padding: .5rem .6rem; border-left: 3px solid var(--teal);
        background: var(--soft); border-radius: 0 8px 8px 0;
        color: var(--ink2); font-size: .84rem;
      }
      .step-progress { font-size: 11px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; color: var(--teal); margin-bottom: .15rem; }
      .step-title { margin: 0 0 .3rem; font-weight: 700; font-size: 1rem; color: var(--ink); }
      .row { display: flex; flex-wrap: wrap; gap: .35rem; margin-top: .55rem; align-items: center; }
      .row .spacer { flex: 1; }
      .mascot {
        width: 58px; height: 58px; padding: 0; border-radius: 50%;
        border: 2px solid var(--bg);
        background: linear-gradient(135deg, #CC1E63, #C0603A 48%, #278D92);
        box-shadow: 0 8px 22px rgba(18, 37, 61, 0.28);
        cursor: pointer; display: block; line-height: 0;
        transition: transform .15s ease, box-shadow .15s ease;
      }
      .mascot:hover { transform: translateY(-2px); box-shadow: 0 10px 26px rgba(18, 37, 61, 0.34); }
      .mascot:focus-visible, .chip:focus-visible, .link:focus-visible, .icon-btn:focus-visible, .lang button:focus-visible {
        outline: 2px solid var(--teal); outline-offset: 2px;
      }
      .mascot svg { width: 100%; height: 100%; display: block; }
      .eyes { transform-origin: 32px 33px; animation: idx-blink 5.2s infinite; }
      @keyframes idx-blink {
        0%, 92%, 100% { transform: scaleY(1); }
        95% { transform: scaleY(0.12); }
      }
      @media (prefers-reduced-motion: reduce) {
        .eyes { animation: none; }
        .mascot, .mascot:hover { transition: none; transform: none; }
      }
    </style>
    <div class="wrap">
      <section class="bubble" id="bubble" role="dialog" aria-label="Índice" hidden>
        <div class="head">
          <span class="title" id="bubble-title">Índice</span>
          <div class="lang" role="group" aria-label="Idioma / Idioma">
            <button type="button" data-lang="es">ES</button>
            <button type="button" data-lang="pt">PT</button>
          </div>
          <button type="button" class="icon-btn" data-action="close" aria-label="Cerrar" title="Cerrar">×</button>
        </div>
        <div class="body" id="bubble-body" aria-live="polite"></div>
      </section>
      <button type="button" class="mascot" id="mascot" aria-label="Abrir la guía Índice" aria-expanded="false" title="Índice">
        <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
          <path d="M12 30c3-12 13-20 25-18 9 1.5 15 8 16 17" fill="none" stroke="#F4E8D8" stroke-width="3" stroke-linecap="round" opacity=".55"/>
          <path d="M19 20l5 5 5-6 5 6 5-5" fill="none" stroke="#F4E8D8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>
          <g class="eyes">
            <circle cx="25" cy="34" r="3" fill="#12253D"/>
            <circle cx="40" cy="34" r="3" fill="#12253D"/>
          </g>
          <path d="M27 43q5 4 10 0" fill="none" stroke="#12253D" stroke-width="2.4" stroke-linecap="round"/>
        </svg>
      </button>
    </div>`;

  document.body.appendChild(host);

  const bubble = shadow.getElementById('bubble');
  const bodyEl = shadow.getElementById('bubble-body');
  const mascot = shadow.getElementById('mascot');
  const titleEl = shadow.getElementById('bubble-title');

  // ── Estado de vistas ──────────────────────────────────────────────────
  let isOpen = false;
  let view = { type: 'home' };
  let depth = 'normal';
  let noticeText = '';
  let tour = null;

  // Anillo de tour
  ensureRingStyle();
  const ring = document.createElement('div');
  ring.id = 'latamgpt-tour-ring';
  ring.setAttribute('aria-hidden', 'true');
  document.body.appendChild(ring);
  let ringTarget = null;

  function updateRing() {
    if (!ringTarget || !isVisible(ringTarget)) {
      ring.style.opacity = '0';
      return;
    }
    const rect = ringTarget.getBoundingClientRect();
    const pad = 8;
    ring.style.top = `${Math.max(4, rect.top - pad)}px`;
    ring.style.left = `${Math.max(4, rect.left - pad)}px`;
    ring.style.width = `${Math.max(0, Math.min(window.innerWidth - 8, rect.width + pad * 2))}px`;
    ring.style.height = `${Math.max(0, rect.height + pad * 2)}px`;
    ring.style.opacity = '1';
  }

  const onViewportChange = () => {
    if (ringTarget) updateRing();
  };
  window.addEventListener('scroll', onViewportChange, { passive: true });
  window.addEventListener('resize', onViewportChange);

  function showRing(target) {
    ringTarget = target;
    if (!target) { ring.style.opacity = '0'; return; }
    try {
      target.scrollIntoView({ block: 'center', inline: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
    } catch (error) {}
    updateRing();
    setTimeout(updateRing, 80);
    setTimeout(updateRing, 350);
    setTimeout(updateRing, 650);
  }
  function hideRing() {
    ringTarget = null;
    ring.style.opacity = '0';
  }

  // ── Render ────────────────────────────────────────────────────────────
  function applyChrome() {
    titleEl.textContent = t('agentName');
    mascot.setAttribute('aria-label', t('open'));
    mascot.title = t('agentName');
    const closeBtn = shadow.querySelector('[data-action="close"]');
    if (closeBtn) {
      closeBtn.setAttribute('aria-label', t('close'));
      closeBtn.title = t('close');
    }
    bubble.setAttribute('aria-label', t('agentName'));
    shadow.querySelectorAll('.lang button').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.lang === lang ? 'true' : 'false');
    });
  }

  function depthChips() {
    return `<div class="chips" role="group" aria-label="${escapeHtml(t('depthLabel'))}">
      ${['simple', 'normal', 'deep'].map((key) => `
        <button type="button" class="chip" data-action="depth:${key}" aria-pressed="${key === depth}">${escapeHtml(t(key))}</button>
      `).join('')}
    </div>`;
  }

  function linksHtml(links) {
    if (!links || !links.length) return '';
    return `<div class="section-label">${escapeHtml(t('links'))}</div>
      <div class="links">
        ${links.map((link) => {
          const label = link.label && (link.label[lang] || link.label.es) || link.href;
          return `<a class="link" href="${escapeHtml(resolveHref(link.href))}">${escapeHtml(label)}</a>`;
        }).join('')}
      </div>`;
  }

  function ttsSupported() {
    return !!(window.LatamGPTTTS && window.LatamGPTTTS.isSupported);
  }

  function homeHtml() {
    const ttsChip = ttsSupported()
      ? `<button type="button" class="chip" data-action="tts">${escapeHtml(t('listen'))}</button>`
      : `<button type="button" class="chip" data-action="tts" aria-disabled="true">${escapeHtml(t('listen'))} · ${escapeHtml(t('listenUnsupported'))}</button>`;
    return `
      <p class="copy">${escapeHtml(t('greeting'))}</p>
      <div class="chips">
        <button type="button" class="chip chip-primary" data-action="tour-start">${escapeHtml(t('startTour'))}</button>
        <button type="button" class="chip" data-action="node:start">${escapeHtml(t('browse'))}</button>
        ${ttsChip}
        <a class="chip" href="${escapeHtml(pdfHref())}" target="_blank" rel="noopener">${escapeHtml(t('pdf'))}</a>
      </div>
      ${noticeText ? `<p class="note">${escapeHtml(noticeText)}</p>` : ''}
      <div class="section-label">${escapeHtml(t('related'))}</div>
      <div class="chips">
        <button type="button" class="chip" data-action="node:ruta">${escapeHtml(DATA.nodes.ruta.label[lang] || DATA.nodes.ruta.label.es)}</button>
        <button type="button" class="chip" data-action="node:guias">${escapeHtml(DATA.nodes.guias.label[lang] || DATA.nodes.guias.label.es)}</button>
        <button type="button" class="chip" data-action="node:roadmap">${escapeHtml(DATA.nodes.roadmap.label[lang] || DATA.nodes.roadmap.label.es)}</button>
      </div>
      <p class="note">${escapeHtml(t('guideTip'))}</p>`;
  }

  function nodeHtml(id) {
    const node = DATA.nodes[id];
    if (!node) return homeHtml();
    const label = node.label[lang] || node.label.es;
    const answerSet = node.answers[lang] || node.answers.es;
    const answer = answerSet[depth] || answerSet.normal || answerSet.simple || '';
    const children = (node.children || []).map((childId) => {
      const child = DATA.nodes[childId];
      if (!child) return '';
      const childLabel = child.label[lang] || child.label.es;
      return `<button type="button" class="chip" data-action="node:${escapeHtml(childId)}">${escapeHtml(childLabel)}</button>`;
    }).filter(Boolean).join('');
    return `
      <p class="prompt">${escapeHtml(label)}</p>
      ${depthChips()}
      <p class="copy">${escapeHtml(answer).replace(/\n/g, '<br>')}</p>
      ${linksHtml(node.links)}
      ${children ? `<div class="section-label">${escapeHtml(t('related'))}</div><div class="chips">${children}</div>` : ''}
      <div class="row">
        <button type="button" class="chip" data-action="home">← ${escapeHtml(t('backShort'))}</button>
        <button type="button" class="chip" data-action="tour-start">${escapeHtml(t('startTour'))}</button>
      </div>`;
  }

  function tourHtml() {
    if (!tour) return homeHtml();
    const step = tour.steps[tour.i];
    if (!step || !step.def) return homeHtml();
    const title = step.def.title[lang] || step.def.title.es;
    const text = step.def.body[lang] || step.def.body.es;
    const isLast = tour.i >= tour.steps.length - 1;
    return `
      <div class="step-progress">${escapeHtml(fmt(t('stepOf'), { i: tour.i + 1, n: tour.steps.length }))}</div>
      <p class="step-title">${escapeHtml(title)}</p>
      <p class="copy">${escapeHtml(text)}</p>
      <div class="row">
        <button type="button" class="chip" data-action="tour-prev" ${tour.i === 0 ? 'disabled' : ''}>← ${escapeHtml(t('tourPrev'))}</button>
        <button type="button" class="chip ${isLast ? 'chip-primary' : 'chip-primary'}" data-action="tour-next">${escapeHtml(isLast ? t('tourFinish') : t('tourNext'))} ${isLast ? '' : '→'}</button>
        <span class="spacer"></span>
        <button type="button" class="chip" data-action="tour-skip">${escapeHtml(t('tourSkip'))}</button>
      </div>`;
  }

  function doneHtml() {
    return `
      <p class="prompt">${escapeHtml(t('tourDone'))}</p>
      <p class="copy">${escapeHtml(t('tourDoneBody'))}</p>
      <div class="chips">
        <button type="button" class="chip chip-primary" data-action="node:start">${escapeHtml(t('browse'))}</button>
        <button type="button" class="chip" data-action="home">${escapeHtml(t('back'))}</button>
      </div>`;
  }

  function render() {
    applyChrome();
    if (view.type === 'tour') bodyEl.innerHTML = tourHtml();
    else if (view.type === 'node') bodyEl.innerHTML = nodeHtml(view.id);
    else if (view.type === 'done') bodyEl.innerHTML = doneHtml();
    else bodyEl.innerHTML = homeHtml();
  }

  // ── Abrir / cerrar ────────────────────────────────────────────────────
  function open() {
    isOpen = true;
    bubble.hidden = false;
    mascot.setAttribute('aria-expanded', 'true');
    render();
  }
  function close() {
    isOpen = false;
    bubble.hidden = true;
    mascot.setAttribute('aria-expanded', 'false');
    if (tour) endTour();
  }
  function toggle() {
    if (isOpen) close();
    else open();
  }

  // ── Tour guiado en pantalla ───────────────────────────────────────────
  function endTour() {
    tour = null;
    hideRing();
    if (view.type === 'tour') view = { type: 'home' };
  }

  function startTour() {
    const definitions = DATA.tour[pageKind] || DATA.tour.hub || [];
    const steps = [];
    definitions.forEach((def) => {
      const el = findTarget(def.selector);
      if (el) steps.push({ def, el });
    });
    if (!steps.length) {
      view = { type: 'home' };
      open();
      return;
    }
    noticeText = '';
    tour = { steps, i: 0 };
    view = { type: 'tour' };
    open();
    focusTourStep();
  }

  function focusTourStep() {
    if (!tour) return;
    const step = tour.steps[tour.i];
    if (!step) return;
    // Revalidar el objetivo por si el DOM cambió (filtros, modo del roadmap).
    const fresh = findTarget(step.def.selector);
    if (fresh) step.el = fresh;
    showRing(step.el);
    render();
  }

  function tourNext() {
    if (!tour) return;
    if (tour.i >= tour.steps.length - 1) {
      endTour();
      view = { type: 'done' };
      render();
      return;
    }
    tour.i += 1;
    focusTourStep();
  }
  function tourPrev() {
    if (!tour || tour.i <= 0) return;
    tour.i -= 1;
    focusTourStep();
  }

  // ── Interacciones ─────────────────────────────────────────────────────
  function setDepth(next) {
    if (!['simple', 'normal', 'deep'].includes(next)) return;
    depth = next;
    render();
  }

  function openNode(id) {
    if (!DATA.nodes[id]) return;
    noticeText = '';
    if (tour) endTour();
    view = { type: 'node', id };
    open();
  }

  function showNotice(message) {
    noticeText = message || '';
    if (tour) endTour();
    view = { type: 'home' };
    open();
  }

  shadow.addEventListener('click', (event) => {
    const langBtn = event.target.closest('[data-lang]');
    if (langBtn) {
      const next = langBtn.dataset.lang;
      if (next === 'es' || next === 'pt') {
        lang = next;
        writeStored(LANG_KEY, next);
        window.dispatchEvent(new CustomEvent('latamgpt:langchange', { detail: { lang: next } }));
        render();
      }
      return;
    }
    const btn = event.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    if (action === 'close') { close(); return; }
    if (action === 'home') {
      if (tour) endTour();
      noticeText = '';
      view = { type: 'home' };
      render();
      return;
    }
    if (action === 'tour-start') { startTour(); return; }
    if (action === 'tour-next') { tourNext(); return; }
    if (action === 'tour-prev') { tourPrev(); return; }
    if (action === 'tour-skip') {
      endTour();
      view = { type: 'home' };
      render();
      return;
    }
    if (action.startsWith('node:')) {
      openNode(action.slice(5));
      return;
    }
    if (action.startsWith('depth:')) {
      setDepth(action.slice(6));
      return;
    }
    if (action === 'tts') {
      if (!ttsSupported()) {
        showNotice(t('listenUnsupported'));
        return;
      }
      close();
      window.LatamGPTTTS.toggle();
      return;
    }
  });

  mascot.addEventListener('click', toggle);

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (tour) {
      endTour();
      view = { type: 'home' };
      render();
      return;
    }
    if (isOpen) close();
  });

  window.addEventListener('latamgpt:langchange', (event) => {
    const next = event.detail && event.detail.lang;
    if (next !== 'es' && next !== 'pt') return;
    if (next === lang) return;
    lang = next;
    render();
  });

  // ── API pública ───────────────────────────────────────────────────────
  window.LatamGPTAgent = {
    open,
    close,
    notice: showNotice,
    startTour,
    getLang: () => lang,
    setLang: (next) => {
      if (next !== 'es' && next !== 'pt') return;
      lang = next;
      writeStored(LANG_KEY, next);
      window.dispatchEvent(new CustomEvent('latamgpt:langchange', { detail: { lang: next } }));
      render();
    }
  };

  // Saludo inicial una sola vez.
  if (!readStored(GREETED_KEY)) {
    setTimeout(() => {
      if (isOpen) return;
      writeStored(GREETED_KEY, '1');
      view = { type: 'home' };
      open();
    }, reduceMotion ? 100 : 1300);
  }
})();
