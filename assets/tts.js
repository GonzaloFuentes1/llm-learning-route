/* LatamGPT — lectura en voz alta (es/pt) con Web Speech API.
   Inyecta controles compactos en el encabezado (.site-header .header-inner),
   lee el texto visible de la página omitiendo código, tablas y navegación. */
(() => {
  if (window.__LATAMGPT_TTS__) return;
  window.__LATAMGPT_TTS__ = true;

  const LANG_KEY = 'latamgpt-lang';
  // v3: Mónica (es-ES) por defecto en español; descarta voces guardadas por
  // versiones anteriores que podían apuntar a Paulina (inestable en Chrome/macOS).
  const VOICE_KEY = 'latamgpt-tts-voice-v3';
  const RATE_KEY = 'latamgpt-tts-rate-v1';

  const STR = {
    es: {
      listen: 'Escuchar',
      pause: 'Pausar',
      resume: 'Reanudar',
      stop: 'Detener',
      settings: 'Ajustes de lectura',
      voice: 'Voz',
      rate: 'Velocidad',
      lang: 'Idioma',
      initial: 'Haz clic en un párrafo o pulsa Escuchar.',
      unsupported: 'Este navegador no permite síntesis de voz.',
      loading: 'Preparando texto…',
      ready: (n) => `${n} frases listas.`,
      reading: 'Leyendo…',
      paused: 'En pausa.',
      stopped: 'Detenido.',
      finished: 'Listo.',
      error: 'Error de voz; se omite la frase.',
      noText: 'No hay texto visible para leer en esta vista.',
      loadError: 'No se pudo preparar el texto.',
      pdf: 'Guía rápida (PDF)',
      pdfTitle: 'Descargar la Guía rápida en PDF',
      clickHint: 'Clic para escuchar desde aquí',
      test: 'Probar voz',
      testText: 'Hola, esta es tu voz de lectura en LatamGPT. Así se escuchará el contenido.'
    },
    pt: {
      listen: 'Ouvir',
      pause: 'Pausar',
      resume: 'Retomar',
      stop: 'Parar',
      settings: 'Ajustes de leitura',
      voice: 'Voz',
      rate: 'Velocidade',
      lang: 'Idioma',
      initial: 'Clique em um parágrafo ou pressione Ouvir.',
      unsupported: 'Este navegador não suporta síntese de voz.',
      loading: 'Preparando texto…',
      ready: (n) => `${n} frases prontas.`,
      reading: 'Lendo…',
      paused: 'Pausado.',
      stopped: 'Parado.',
      finished: 'Concluído.',
      error: 'Erro de voz; pulando a frase.',
      noText: 'Não há texto visível para ler nesta visualização.',
      loadError: 'Não foi possível preparar o texto.',
      pdf: 'Guia rápida (PDF)',
      pdfTitle: 'Baixar o Guia rápida em PDF',
      clickHint: 'Clique para ouvir a partir daqui',
      test: 'Testar voz',
      testText: 'Olá, esta é sua voz de leitura no LatamGPT. Assim o conteúdo será lido.'
    }
  };

  const synth = window.speechSynthesis;
  const hasSynth = Boolean(synth) && typeof SpeechSynthesisUtterance !== 'undefined';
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
    return (STR[lang] && STR[lang][key]) || STR.es[key] || key;
  }

  // ── UI ────────────────────────────────────────────────────────────────
  const headerInner = document.querySelector('.site-header .header-inner');
  if (!headerInner) return;
  if (document.getElementById('tts-nav')) return;

  const ui = document.createElement('div');
  ui.className = 'tts-nav';
  ui.id = 'tts-nav';
  ui.innerHTML = `
    <div class="tts-transport" role="group">
      <button class="tts-btn" id="tts-play" type="button" aria-label="Escuchar" title="Escuchar">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
      </button>
      <button class="tts-btn tts-ghost" id="tts-pause" type="button" aria-label="Pausar" title="Pausar" disabled>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zm6 0h4v14h-4z"/></svg>
      </button>
      <button class="tts-btn tts-ghost" id="tts-stop" type="button" aria-label="Detener" title="Detener" disabled>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>
      </button>
    </div>
    <span id="tts-status" class="tts-status" aria-live="polite"></span>
    <details class="tts-settings" id="tts-settings">
      <summary class="tts-btn tts-ghost" aria-label="Ajustes de lectura" title="Ajustes de lectura">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.4 13a7.8 7.8 0 0 0 .1-1 7.8 7.8 0 0 0-.1-1l2.1-1.6-2-3.4-2.5 1a7.7 7.7 0 0 0-1.7-1L15 3h-4l-.4 2.7a7.7 7.7 0 0 0-1.7 1l-2.5-1-2 3.4L6.5 11a7.8 7.8 0 0 0-.1 1 7.8 7.8 0 0 0 .1 1l-2.1 1.6 2 3.4 2.5-1a7.7 7.7 0 0 0 1.7 1L11 21h4l.4-2.7a7.7 7.7 0 0 0 1.7-1l2.5 1 2-3.4-2.2-1.6zM13 15.5A3.5 3.5 0 1 1 13 8.5a3.5 3.5 0 0 1 0 7z"/></svg>
      </summary>
      <div class="tts-panel">
        <label class="tts-field"><span data-tts-label="voice">Voz</span>
          <select id="tts-voice"></select>
        </label>
        <label class="tts-field"><span data-tts-label="rate">Velocidad</span>
          <select id="tts-rate">
            <option value="0.8">0.8×</option>
            <option value="1" selected>1×</option>
            <option value="1.2">1.2×</option>
            <option value="1.5">1.5×</option>
          </select>
        </label>
        <label class="tts-field"><span data-tts-label="lang">Idioma</span>
          <select id="tts-ui-lang">
            <option value="es">Español</option>
            <option value="pt">Português</option>
          </select>
        </label>
        <button class="tts-test" id="tts-test" type="button"><span data-tts-label="test">Probar voz</span></button>
        <a class="tts-pdf-link" id="tts-pdf-link" href="../downloads/latamgpt-quickstart-v1.0-es.pdf" target="_blank" rel="noopener">
          <span data-tts-label="pdf">Guía rápida (PDF)</span>
        </a>
      </div>
    </details>`;

  const nav = headerInner.querySelector('.nav');
  if (nav && nav.nextSibling) headerInner.insertBefore(ui, nav.nextSibling);
  else headerInner.appendChild(ui);

  const playBtn = ui.querySelector('#tts-play');
  const pauseBtn = ui.querySelector('#tts-pause');
  const stopBtn = ui.querySelector('#tts-stop');
  const statusEl = ui.querySelector('#tts-status');
  const rateSel = ui.querySelector('#tts-rate');
  const voiceSel = ui.querySelector('#tts-voice');
  const uiLangSel = ui.querySelector('#tts-ui-lang');
  const settings = ui.querySelector('#tts-settings');
  const testBtn = ui.querySelector('#tts-test');
  const pdfLink = ui.querySelector('#tts-pdf-link');

  let state = 'idle'; // idle | playing | paused
  let loading = false;
  let queue = [];
  let index = 0;
  let currentUtterance = null;
  let currentBlock = null;
  let currentBlockIndex = null;
  let blockEls = [];

  if (!hasSynth) {
    [playBtn, pauseBtn, stopBtn].forEach((b) => { b.disabled = true; });
  }

  const storedRate = parseFloat(readStored(RATE_KEY) || '1');
  if (rateSel) rateSel.value = Number.isFinite(storedRate) ? String(storedRate) : '1';

  function setStatus(text) {
    if (statusEl) statusEl.textContent = text;
  }

  function updateButtons() {
    const playLabel = state === 'paused' ? t('resume') : t('listen');
    playBtn.setAttribute('aria-label', playLabel);
    playBtn.title = playLabel;
    pauseBtn.setAttribute('aria-label', t('pause'));
    pauseBtn.title = t('pause');
    stopBtn.setAttribute('aria-label', t('stop'));
    stopBtn.title = t('stop');
    playBtn.disabled = !hasSynth || state === 'playing' || loading;
    pauseBtn.disabled = !hasSynth || state !== 'playing';
    stopBtn.disabled = !hasSynth || (state === 'idle' && !loading);
  }

  function applyLang() {
    lang = detectLang();
    uiLangSel.value = lang;
    ui.querySelectorAll('[data-tts-label]').forEach((el) => {
      const key = el.dataset.ttsLabel;
      if (key && typeof STR[lang][key] === 'string') el.textContent = STR[lang][key];
    });
    ui.querySelector('.tts-transport').setAttribute('aria-label', lang === 'pt' ? 'Ler em voz alta' : 'Leer en voz alta');
    const summary = settings.querySelector('summary');
    summary.setAttribute('aria-label', t('settings'));
    summary.title = t('settings');
    if (pdfLink) {
      const prefix = /\/guias\//.test(location.pathname) ? '../' : '';
      pdfLink.href = `${prefix}downloads/latamgpt-quickstart-v1.0-${lang}.pdf`;
      pdfLink.title = t('pdfTitle');
    }
    updateButtons();
    if (!hasSynth) setStatus(t('unsupported'));
    else if (state === 'idle' && !loading) setStatus(t('initial'));
    else if (state === 'paused') setStatus(t('paused'));
    else if (state === 'playing') setStatus(t('reading'));
  }

  // ── Voces ─────────────────────────────────────────────────────────────
  const NOVELTY = /(bad news|good news|bells|boing|bubbles|cellos|jester|organ|superstar|trinoids|whisper|zarvox|bahh|wobble|junior|bubbles)/i;
  const ROBOTIC = /(albert|fred|ralph|kathy|grandma|grandpa|flo|sandy|shelley|eddy|reed|rocko)/i;
  const HIGH_QUALITY = /(natural|neural|premium|enhanced|siri)/i;
  // Voces preferidas en orden. Mónica (es-ES) es la mejor voz de Chrome/macOS
  // en español; Paulina (es-MX) aparece en la lista pero Chrome/macOS la
  // reproduce con la voz inglesa por defecto, así que queda al final.
  const PREFERRED_NAMES = {
    es: [
      'monica', 'mónica', 'marisol', 'angelica', 'angélica',
      'ximena', 'sabina', 'elena', 'lucia', 'lucía', 'carmen', 'ines',
      'inés', 'francisca', 'isabela', 'valentina', 'camila', 'soledad',
      'paulina'
    ],
    pt: [
      'luciana', 'fernanda', 'francisca', 'joana', 'catarina', 'maria',
      'helena', 'ines', 'inês', 'beatriz', 'carolina', 'vitoria', 'vitória'
    ]
  };
  const UA = navigator.userAgent || '';
  const isChromiumMac = /Macintosh/i.test(UA) && /Chrome\//i.test(UA);
  const docLang = (document.documentElement.lang || 'es').toLowerCase().slice(0, 2);
  let voices = [];
  let chosenVoice = null;
  let selectedLang = docLang === 'pt' ? 'pt-BR' : 'es-ES';
  let lastVoiceCount = -1;
  const failedVoices = new Set();
  let startGuard = null;

  function voiceKey(v) {
    return [v.name, v.lang, v.voiceURI || ''].join(' | ');
  }
  function langCode(v) {
    return String((v && v.lang) || '').toLowerCase().replace('_', '-');
  }
  function isKnownBrokenOnThisBrowser(v) {
    // Chrome/macOS lista Paulina pero al reproducirla cae a la voz inglesa.
    return isChromiumMac && /paulina/i.test(v.name || '');
  }
  function isUsableVoice(v) {
    const name = (v && v.name) || '';
    if (!name) return false;
    if (!/^(es|pt)/.test(langCode(v))) return false;
    if (NOVELTY.test(name) || ROBOTIC.test(name)) return false;
    return true;
  }

  function scoreVoice(v) {
    const name = (v.name || '').toLowerCase();
    const code = langCode(v);
    const isDoc = code.startsWith(docLang);
    let score = isDoc ? 300 : 0;

    // Voces con etiqueta de alta calidad (Enhanced/Premium/Neural/Natural/Siri).
    if (isDoc && HIGH_QUALITY.test(name)) score += 300;

    // Nombres conocidos por sonar bien, con Mónica (es-ES) primera.
    if (isDoc) {
      const preferred = PREFERRED_NAMES[docLang] || [];
      const rank = preferred.findIndex((p) => name.includes(p));
      if (rank >= 0) score += 160 - rank * 5;
    }

    // Voces de red de Google como respaldo antes que voces locales desconocidas.
    if (isDoc && /google/.test(name)) score += 120;

    // Preferir acento regional latinoamericano dentro del idioma de la página.
    if (isDoc) {
      if (docLang === 'es') {
        if (/^(es-419|es-mx|es-us|es-ar|es-cl|es-co|es-pe|es-ve)/.test(code)) score += 14;
        else if (/^es-es/.test(code)) score += 10;
        else score += 8;
      } else {
        if (/^pt-br/.test(code)) score += 14;
        else if (/^pt-pt/.test(code)) score += 10;
        else score += 8;
      }
    }

    if (v.default) score += 4;
    if (isKnownBrokenOnThisBrowser(v)) score -= 900;
    return score;
  }

  function autoVoiceCandidates() {
    const usable = voices.filter((v) => !failedVoices.has(voiceKey(v)) && !isKnownBrokenOnThisBrowser(v));
    const sameLang = usable.filter((v) => langCode(v).startsWith(docLang));
    return sameLang.length ? sameLang : usable;
  }

  function setChosenVoice(voice, persist) {
    chosenVoice = voice || null;
    selectedLang = voice ? voice.lang : (docLang === 'pt' ? 'pt-BR' : 'es-ES');
    if (voice && voiceSel) {
      const key = voiceKey(voice);
      if ([...voiceSel.options].some((opt) => opt.value === key)) voiceSel.value = key;
      if (persist) writeStored(VOICE_KEY, key);
    }
  }

  function refreshVoices(force = false) {
    if (!hasSynth) return;
    const all = synth.getVoices();
    if (!all.length) return;
    if (!force && all.length === lastVoiceCount) return;
    lastVoiceCount = all.length;

    const usable = all.filter(isUsableVoice);
    const base = usable.length ? usable : all.slice();
    const target = base.filter((v) => /^(es|pt)/i.test(langCode(v)));
    const pool = target.length ? target : base;
    voices = pool.slice().sort((a, b) => scoreVoice(b) - scoreVoice(a));

    const stored = readStored(VOICE_KEY);
    voiceSel.innerHTML = '';
    let selectedKey = null;
    for (const v of voices) {
      const opt = document.createElement('option');
      opt.value = voiceKey(v);
      opt.textContent = `${v.name} (${v.lang})`;
      if (isKnownBrokenOnThisBrowser(v)) {
        opt.title = lang === 'pt'
          ? 'No Chrome/macOS esta voz pode soar em inglês'
          : 'En Chrome/macOS esta voz puede sonar en inglés';
      }
      voiceSel.appendChild(opt);
      if (stored && voiceKey(v) === stored) selectedKey = opt.value;
    }

    const autoList = autoVoiceCandidates();
    const autoFallback = autoList[0] || voices[0] || null;
    if (!selectedKey && autoFallback) selectedKey = voiceKey(autoFallback);
    if (selectedKey) voiceSel.value = selectedKey;
    const picked = voices.find((v) => voiceKey(v) === selectedKey) || autoFallback;
    chosenVoice = picked;
    selectedLang = picked ? picked.lang : (docLang === 'pt' ? 'pt-BR' : 'es-ES');
  }

  // Re-resuelve la voz elegida contra getVoices() y, si desapareció o es una
  // voz problemática sin elección manual, pasa al siguiente candidato válido.
  function resolveFreshVoice() {
    const fresh = synth.getVoices();
    let voice = chosenVoice;
    if (voice) {
      const key = voiceKey(voice);
      const match = fresh.find((v) => voiceKey(v) === key) ||
        fresh.find((v) => v.name === voice.name && v.lang === voice.lang);
      if (match && isUsableVoice(match)) {
        chosenVoice = match;
        return match;
      }
    }
    const alt = autoVoiceCandidates()[0] || null;
    if (alt) {
      setChosenVoice(alt, true);
      return alt;
    }
    return voice || null;
  }

  function handleVoiceFailure(voice) {
    if (!voice) return false;
    const key = voiceKey(voice);
    if (failedVoices.has(key)) return false;
    failedVoices.add(key);
    const alt = autoVoiceCandidates()[0] || null;
    if (!alt) return false;
    setChosenVoice(alt, true);
    return true;
  }

  function waitForVoices(timeoutMs = 1800) {
    if (!hasSynth) return Promise.resolve();
    if (synth.getVoices().length) return Promise.resolve();
    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        if (typeof synth.removeEventListener === 'function') {
          synth.removeEventListener('voiceschanged', finish);
        }
        resolve();
      };
      if (typeof synth.addEventListener === 'function') {
        synth.addEventListener('voiceschanged', finish);
      }
      setTimeout(finish, timeoutMs);
    });
  }

  if (hasSynth) {
    refreshVoices(true);
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', () => refreshVoices());
    }
    setTimeout(() => refreshVoices(), 300);
    setTimeout(() => refreshVoices(), 1200);
  }

  // ── Segmentación de oraciones ─────────────────────────────────────────
  const ABBR = /(?:^|[\s(])(?:e\.g|i\.e|etc|vs|Mr|Mrs|Ms|Dr|Dra|Sr|Sra|Prof|Fig|No|St|Jr|Sr|cf|p\.\s?ej|p\.\s?ex|ej|aprox|núm|num|art|cap|sec|vol|ed|trad|coord|ing|lic)\.$/i;

  function isSectionLabel(label) {
    const parts = label.split('.');
    return parts.length > 0 && parts.every((p) => /^\d+$/.test(p) && Number(p) <= 99);
  }

  function sentenceSegments(text, isHeading) {
    const segments = [];
    const n = text.length;
    if (!n) return segments;
    let start = 0;

    if (isHeading) {
      const label = text.match(/^(\d+(?:\.\d+)*)(\.?)(\s+)/);
      if (label && isSectionLabel(label[1])) {
        const labelEnd = label[1].length + label[2].length;
        segments.push({ start: 0, end: labelEnd });
        start = labelEnd + label[3].length;
      }
    }

    let i = start;
    while (i < n) {
      const ch = text[i];
      if (ch !== '.' && ch !== '!' && ch !== '?') { i += 1; continue; }
      let j = i;
      while (j < n && (text[j] === '.' || text[j] === '!' || text[j] === '?')) j += 1;
      let k = j;
      while (k < n && /["')\]]/.test(text[k])) k += 1;

      const atEnd = k >= n;
      const spaced = atEnd || /\s/.test(text[k]);
      if (!spaced) { i = j; continue; }

      if (ch === '.') {
        const prev = i > 0 ? text[i - 1] : '';
        const next = k < n ? text[k] : '';
        if (/\d/.test(prev) && /\d/.test(next)) { i = j; continue; }
        const before = text.slice(Math.max(0, i - 12), k);
        if (ABBR.test(before)) { i = j; continue; }
      }

      segments.push({ start, end: k });
      start = k;
      i = k;
    }
    if (start < n) segments.push({ start, end: n });

    return segments
      .map(({ start: a, end: b }) => {
        while (a < b && /\s/.test(text[a])) a += 1;
        while (b > a && /\s/.test(text[b - 1])) b -= 1;
        return { start: a, end: b };
      })
      .filter((segment) => segment.end > segment.start);
  }

  // ── Recolección de texto ──────────────────────────────────────────────
  const SKIP_SELECTOR = 'pre, script, style, .copy-btn, .code-toolbar, .no-tts, .ti, .tts-nav, #latamgpt-agent, #tts-status';

  const GUIDE_SELECTOR = [
    '.guide-header .guide-title',
    '.guide-header .guide-desc',
    '.guide-section .section-title',
    '.guide-section .sub-title',
    '.guide-section p',
    '.guide-section li',
    '.guide-section .tip',
    '.guide-section .warn'
  ].join(', ');

  const HUB_SELECTOR = [
    'main h1',
    'main h2',
    'main h3',
    'main p',
    'main .stages a',
    'main .ref-title',
    'main .ref-desc',
    'main .guide-title',
    'main .guide-desc',
    'main .course .guide-title',
    'main .course .guide-desc'
  ].join(', ');

  const ROADMAP_SELECTOR = [
    'main .intro h1',
    'main .intro p',
    '#route-view:not([hidden]) .route-name',
    '#route-view:not([hidden]) .route-why',
    '#route-view:not([hidden]) .card-title',
    '#route-view:not([hidden]) .card-sum',
    '#full-view:not([hidden]) .sec-title',
    '#full-view:not([hidden]) .card:not(.hidden) .card-title',
    '#full-view:not([hidden]) .card:not(.hidden) .card-sum',
    '#labs-view:not([hidden]) .lab-name',
    '#labs-view:not([hidden]) .lab-about',
    '#labs-view:not([hidden]) .card:not(.hidden) .card-title',
    '#labs-view:not([hidden]) .card:not(.hidden) .card-sum'
  ].join(', ');

  const FALLBACK_SELECTOR = 'main h1, main h2, main h3, main p, main li';

  function isVisible(el) {
    if (!el || !el.getClientRects) return false;
    if (!el.getClientRects().length) return false;
    const style = window.getComputedStyle(el);
    return style.visibility !== 'hidden' && style.display !== 'none';
  }

  function pageSelector() {
    if (document.querySelector('.guide-section')) return GUIDE_SELECTOR;
    if (document.getElementById('route-view') && document.getElementById('full-view') && document.getElementById('labs-view')) return ROADMAP_SELECTOR;
    if (document.querySelector('.hero') || document.querySelector('.stages')) return HUB_SELECTOR;
    return FALLBACK_SELECTOR;
  }

  function collectBlocks() {
    const selector = pageSelector();
    let els = Array.from(document.querySelectorAll(selector)).filter((el) => {
      if (!isVisible(el)) return false;
      if (el.closest('.code-block, .sources, pre, .site-header, .site-footer, #latamgpt-agent, .tts-nav')) return false;
      const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
      return text.length > 0;
    });
    // Si un bloque contiene otro bloque seleccionado, conserva el más interno
    // para no leer dos veces el mismo texto (p. ej. .tip > p).
    const set = new Set(els);
    return els.filter((el) => {
      for (const other of set) {
        if (other !== el && el.contains(other)) return false;
      }
      return true;
    });
  }

  function markClickable(blocks) {
    document.querySelectorAll('.tts-clickable').forEach((el) => el.classList.remove('tts-clickable'));
    blocks.forEach((el) => {
      el.classList.add('tts-clickable');
      el.title = t('clickHint');
    });
  }

  function collectTextNodes(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        if (parent.closest(SKIP_SELECTOR)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    let full = '';
    let node;
    while ((node = walker.nextNode())) {
      const start = full.length;
      full += node.nodeValue;
      nodes.push({ node, start, end: full.length });
    }
    return { full, nodes };
  }

  function pointAt(nodes, offset) {
    for (const rec of nodes) {
      if (offset <= rec.end) {
        return { node: rec.node, offset: Math.max(0, offset - rec.start) };
      }
    }
    const last = nodes[nodes.length - 1];
    return last ? { node: last.node, offset: last.node.nodeValue.length } : null;
  }

  function makeRange(nodes, start, end) {
    if (!nodes.length || end <= start) return null;
    const first = pointAt(nodes, start);
    const last = pointAt(nodes, end);
    if (!first || !last) return null;
    try {
      const range = document.createRange();
      range.setStart(first.node, first.offset);
      range.setEnd(last.node, last.offset);
      return range;
    } catch (error) {
      return null;
    }
  }

  // ── Resaltado ─────────────────────────────────────────────────────────
  function clearSentenceHighlight() {
    if (window.CSS && CSS.highlights) CSS.highlights.delete('latamgpt-sentence');
  }

  function highlightSentence(range) {
    clearSentenceHighlight();
    if (!range || !(window.CSS && CSS.highlights) || typeof Highlight === 'undefined') return;
    try {
      CSS.highlights.set('latamgpt-sentence', new Highlight(range));
    } catch (error) {}
  }

  function clearHighlight() {
    if (currentBlock) currentBlock.classList.remove('tts-speaking');
    currentBlock = null;
    currentBlockIndex = null;
    clearSentenceHighlight();
  }

  function highlightBlock(item) {
    if (currentBlock === item.el) return;
    if (currentBlock) currentBlock.classList.remove('tts-speaking');
    currentBlock = item.el;
    currentBlockIndex = item.blockIndex;
    if (item.el) {
      item.el.classList.add('tts-speaking');
      item.el.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }

  // ── Cola y reproducción ───────────────────────────────────────────────
  function buildQueue() {
    blockEls = collectBlocks();
    markClickable(blockEls);
    queue = [];

    blockEls.forEach((el, blockIndex) => {
      const { full, nodes } = collectTextNodes(el);
      if (!full.trim()) return;
      const tag = el.tagName ? el.tagName.toLowerCase() : '';
      const isHeading = /^h[1-6]$/.test(tag) ||
        el.classList.contains('guide-title') ||
        el.classList.contains('guide-desc') ||
        el.classList.contains('section-title') ||
        el.classList.contains('sub-title') ||
        el.classList.contains('route-name');
      const spans = sentenceSegments(full, isHeading);
      let ranges = null;
      if (spans.length) {
        const built = spans.map((span) => makeRange(nodes, span.start, span.end));
        if (built.every(Boolean)) ranges = built;
      }
      spans.forEach((span, i) => {
        const raw = full.slice(span.start, span.end);
        const speak = raw.replace(/\s+/g, ' ').trim();
        if (!speak) return;
        queue.push({
          blockIndex,
          el,
          speak,
          range: ranges ? ranges[i] : null
        });
      });
    });
    return queue.length;
  }

  function getRate() {
    const value = rateSel ? parseFloat(rateSel.value) : 1;
    return Number.isFinite(value) ? value : 1;
  }

  function stopSynthIfActive() {
    if (!hasSynth) return false;
    if (synth.speaking || synth.pending || synth.paused) {
      synth.cancel();
      return true;
    }
    return false;
  }

  function speakCurrent() {
    if (state !== 'playing') return;
    if (index >= queue.length) {
      state = 'idle';
      index = 0;
      clearHighlight();
      setStatus(t('finished'));
      updateButtons();
      return;
    }
    const item = queue[index];
    highlightBlock(item);
    highlightSentence(item.range);

    if (startGuard) { clearTimeout(startGuard); startGuard = null; }

    // Re-resolvemos la voz en cada frase: algunas versiones de Chrome/macOS
    // ignoran objetos de voz viejos o guardados de una carga anterior.
    const voice = resolveFreshVoice();

    const utterance = new SpeechSynthesisUtterance(item.speak);
    utterance.rate = getRate();
    if (voice && isUsableVoice(voice)) {
      utterance.voice = voice;
      utterance.lang = voice.lang || selectedLang || (docLang === 'pt' ? 'pt-BR' : 'es-ES');
    } else {
      utterance.lang = selectedLang || (docLang === 'pt' ? 'pt-BR' : 'es-ES');
    }
    const retryWithFallback = () => {
      if (state !== 'playing') return false;
      if (!handleVoiceFailure(voice)) return false;
      setStatus(t('reading'));
      speakCurrent();
      return true;
    };
    utterance.onstart = () => {
      if (startGuard) { clearTimeout(startGuard); startGuard = null; }
    };
    utterance.onend = () => {
      if (startGuard) { clearTimeout(startGuard); startGuard = null; }
      if (state !== 'playing') return;
      index += 1;
      speakCurrent();
    };
    utterance.onerror = (event) => {
      if (startGuard) { clearTimeout(startGuard); startGuard = null; }
      if (event.error === 'interrupted' || event.error === 'canceled') return;
      if (state !== 'playing') return;
      if (retryWithFallback()) return;
      setStatus(t('error'));
      index += 1;
      speakCurrent();
    };
    currentUtterance = utterance;
    if (synth.paused) {
      try { synth.resume(); } catch (error) {}
    }
    // Validación en tiempo de ejecución: si una voz no arranca en 3 s, se
    // marca como fallida y se prueba el siguiente candidato disponible.
    startGuard = setTimeout(() => {
      startGuard = null;
      if (state !== 'playing') return;
      try { synth.cancel(); } catch (error) {}
      if (retryWithFallback()) return;
      index += 1;
      speakCurrent();
    }, 3000);
    synth.speak(utterance);
  }

  async function startFrom(targetSentence) {
    if (!hasSynth) return;
    await waitForVoices();
    refreshVoices();
    if (!queue.length) {
      const count = buildQueue();
      if (!count) {
        setStatus(t('noText'));
        return;
      }
    }
    if (!queue.length) return;

    let target = targetSentence;
    if (!Number.isFinite(target) || target < 0) target = 0;
    if (target >= queue.length) target = queue.length - 1;

    const hadToCancel = stopSynthIfActive();
    state = 'idle';
    index = target;
    clearHighlight();
    state = 'playing';
    setStatus(t('reading'));
    updateButtons();
    if (hadToCancel) {
      setTimeout(() => { if (state === 'playing') speakCurrent(); }, 120);
    } else {
      speakCurrent();
    }
  }

  async function start() {
    if (!hasSynth) return;
    if (state === 'paused') {
      synth.resume();
      state = 'playing';
      setStatus(t('reading'));
      updateButtons();
      return;
    }
    if (state === 'playing' || loading) return;

    loading = true;
    updateButtons();
    setStatus(t('loading'));
    try {
      await waitForVoices();
      refreshVoices();
      const count = buildQueue();
      if (!count) {
        setStatus(t('noText'));
        return;
      }
      setStatus(t('ready')(queue.length));
    } catch (error) {
      setStatus(t('loadError'));
      return;
    } finally {
      loading = false;
      updateButtons();
    }
    if (state !== 'idle') return;
    await startFrom(0);
  }

  function pause() {
    if (state !== 'playing' || !hasSynth) return;
    synth.pause();
    state = 'paused';
    setStatus(t('paused'));
    updateButtons();
  }

  function stop() {
    if (!hasSynth) return;
    if (startGuard) { clearTimeout(startGuard); startGuard = null; }
    synth.cancel();
    state = 'idle';
    index = 0;
    loading = false;
    clearHighlight();
    setStatus(t('stopped'));
    updateButtons();
  }

  async function startAtBlock(blockIndex) {
    if (!hasSynth) return;
    loading = true;
    updateButtons();
    setStatus(t('loading'));
    try {
      await waitForVoices();
      refreshVoices();
      const count = buildQueue();
      if (!count) {
        setStatus(t('noText'));
        return;
      }
      let target = queue.findIndex((item) => item.blockIndex >= blockIndex);
      if (target < 0) target = queue.length - 1;
      loading = false;
      await startFrom(target);
    } catch (error) {
      setStatus(t('loadError'));
    } finally {
      loading = false;
      updateButtons();
    }
  }

  // ── Eventos ───────────────────────────────────────────────────────────
  playBtn.addEventListener('click', () => { start(); });
  pauseBtn.addEventListener('click', () => {
    if (state === 'paused') start();
    else pause();
  });
  stopBtn.addEventListener('click', stop);

  if (rateSel) {
    rateSel.addEventListener('change', () => {
      writeStored(RATE_KEY, String(getRate()));
    });
  }
  if (voiceSel) {
    voiceSel.addEventListener('change', () => {
      failedVoices.clear();
      const picked = voices.find((v) => voiceKey(v) === voiceSel.value) || null;
      setChosenVoice(picked, true);
      if (state === 'playing') {
        if (startGuard) { clearTimeout(startGuard); startGuard = null; }
        synth.cancel();
        setTimeout(() => { if (state === 'playing') speakCurrent(); }, 120);
      }
    });
  }
  if (uiLangSel) {
    uiLangSel.addEventListener('change', () => {
      const next = uiLangSel.value === 'pt' ? 'pt' : 'es';
      writeStored(LANG_KEY, next);
      lang = next;
      applyLang();
      window.dispatchEvent(new CustomEvent('latamgpt:langchange', { detail: { lang: next } }));
    });
  }

  window.addEventListener('latamgpt:langchange', (event) => {
    const next = event.detail && event.detail.lang;
    if (next === 'es' || next === 'pt') {
      lang = next;
      applyLang();
      markClickable(blockEls);
    }
  });

  document.addEventListener('click', (event) => {
    if (!hasSynth) return;
    if (event.target && typeof event.target.closest === 'function') {
      if (event.target.closest('a, button, summary, input, select, textarea, label, pre, code, .code-block, .sources, .tts-nav, .tts-panel, #latamgpt-agent')) return;
    }
    const selection = window.getSelection ? String(window.getSelection()).trim() : '';
    if (selection) return;
    if (!(event.target instanceof Element)) return;

    const blocks = collectBlocks();
    let targetIndex = -1;
    blocks.forEach((el, i) => {
      if (targetIndex < 0 && el.contains(event.target)) targetIndex = i;
    });
    if (targetIndex < 0) return;
    event.preventDefault();
    startAtBlock(targetIndex);
  });

  testBtn.addEventListener('click', () => {
    if (!hasSynth) return;
    const hadToCancel = stopSynthIfActive();
    state = 'idle';
    index = 0;
    loading = false;
    clearHighlight();

    const voice = resolveFreshVoice();
    const sample = new SpeechSynthesisUtterance(t('testText'));
    sample.rate = getRate();
    if (voice && isUsableVoice(voice)) {
      sample.voice = voice;
      sample.lang = voice.lang || selectedLang || (docLang === 'pt' ? 'pt-BR' : 'es-ES');
    } else {
      sample.lang = selectedLang || (docLang === 'pt' ? 'pt-BR' : 'es-ES');
    }

    state = 'playing';
    setStatus(voice ? `${t('test')}: ${voice.name}` : t('reading'));
    updateButtons();
    let guard = null;
    const finishSample = () => {
      if (guard) { clearTimeout(guard); guard = null; }
      if (state !== 'playing') return;
      state = 'idle';
      setStatus(t('initial'));
      updateButtons();
    };
    const run = () => {
      if (state !== 'playing') return;
      sample.onstart = () => { if (guard) { clearTimeout(guard); guard = null; } };
      sample.onend = finishSample;
      sample.onerror = (event) => {
        if (event.error === 'interrupted' || event.error === 'canceled') return;
        if (guard) { clearTimeout(guard); guard = null; }
        if (state !== 'playing') return;
        if (handleVoiceFailure(voice)) {
          state = 'idle';
          updateButtons();
          testBtn.click();
          return;
        }
        state = 'idle';
        setStatus(t('error'));
        updateButtons();
      };
      if (synth.paused) {
        try { synth.resume(); } catch (error) {}
      }
      guard = setTimeout(() => {
        guard = null;
        if (state !== 'playing') return;
        try { synth.cancel(); } catch (error) {}
        if (handleVoiceFailure(voice)) {
          state = 'idle';
          updateButtons();
          testBtn.click();
          return;
        }
        state = 'idle';
        setStatus(t('error'));
        updateButtons();
      }, 3000);
      synth.speak(sample);
    };
    if (hadToCancel) setTimeout(run, 120);
    else run();
  });

  document.addEventListener('click', (event) => {
    if (settings.open && !settings.contains(event.target)) settings.removeAttribute('open');
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && settings.open) settings.removeAttribute('open');
  });

  window.addEventListener('beforeunload', () => {
    if (hasSynth) synth.cancel();
  });

  applyLang();
  // Marca los bloques legibles al cargar para que el cursor sea indicativo.
  try { markClickable(collectBlocks()); } catch (error) {}

  if (hasSynth && new URLSearchParams(location.search).get('autoplay') === '1') {
    setTimeout(() => { start(); }, 400);
  }

  window.LatamGPTTTS = {
    start,
    pause,
    stop,
    toggle: () => {
      if (state === 'playing') pause();
      else if (state === 'paused') start();
      else start();
    },
    setLang: (next) => {
      if (next !== 'es' && next !== 'pt') return;
      writeStored(LANG_KEY, next);
      lang = next;
      applyLang();
      window.dispatchEvent(new CustomEvent('latamgpt:langchange', { detail: { lang: next } }));
    },
    getLang: () => lang,
    isSupported: hasSynth,
    isPlaying: () => state === 'playing'
  };
})();
