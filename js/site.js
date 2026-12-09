import { klima, kombi, cleanInput, formatNumber as tr, FACTORS, LIMITS, KLIMA_BASE_BTU_PER_M2 } from './calc.js';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const desktop = window.matchMedia('(min-width: 64em)');
const lower = (s) => s.toLocaleLowerCase('tr');
const two = (n) => tr(n, 2);

/* ---------- header: marked as stuck once the top bar has scrolled away ---------- */
function initHeader() {
  const header = document.querySelector('[data-header]');
  const top = document.getElementById('top');
  if (!header || !top || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(([entry]) => header.classList.toggle('is-stuck', !entry.isIntersecting)).observe(top);
}

/* ---------- phone menu: a disclosure panel under the header ---------- */
function initMenu() {
  const header = document.querySelector('[data-header]');
  const toggle = header?.querySelector('[data-menu-toggle]');
  const nav = document.getElementById('site-nav');
  if (!header || !toggle || !nav) return;
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
  const setOpen = (open, focusToggle = false) => {
    toggle.setAttribute('aria-expanded', String(open));
    header.classList.toggle('is-open', open);
    if (!open && focusToggle) toggle.focus();
  };
  toggle.addEventListener('click', () => setOpen(!isOpen()));
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a') && !desktop.matches) setOpen(false);
  });
  header.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) setOpen(false, true);
  });
  header.addEventListener('focusout', (event) => {
    if (isOpen() && event.relatedTarget && !header.contains(event.relatedTarget)) setOpen(false);
  });
  document.addEventListener('click', (event) => {
    if (isOpen() && !header.contains(event.target)) setOpen(false);
  });
  desktop.addEventListener('change', () => setOpen(false));
}

/* ---------- "Kurumsal" sub menu: hover opens it (CSS), the chevron button opens it for keyboard and touch ---------- */
function initSubmenus() {
  document.querySelectorAll('[data-sub-toggle]').forEach((button) => {
    const item = button.closest('.nav__item');
    const sub = document.getElementById(button.getAttribute('aria-controls'));
    if (!item || !sub) return;
    const isOpen = () => button.getAttribute('aria-expanded') === 'true';
    const set = (open) => {
      button.setAttribute('aria-expanded', String(open));
      item.classList.toggle('is-open', open);
    };
    button.addEventListener('click', () => set(!isOpen()));
    item.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !isOpen()) return;
      event.stopPropagation();
      set(false);
      button.focus();
    });
    item.addEventListener('focusout', (event) => {
      if (event.relatedTarget && !item.contains(event.relatedTarget)) set(false);
    });
    document.addEventListener('click', (event) => {
      if (isOpen() && !item.contains(event.target)) set(false);
    });
    sub.addEventListener('click', (event) => {
      if (event.target.closest('a')) set(false);
    });
  });
}

/* ---------- wide menu: underline the section in the middle of the screen ---------- */
function initCurrentSection() {
  if (!('IntersectionObserver' in window)) return;
  const links = [...document.querySelectorAll('.nav__link[href^="#"]')];
  const targets = new Map();
  links.forEach((link) => {
    const id = link.getAttribute('href').slice(1);
    const section = id === 'top' ? null : document.getElementById(id);
    if (section) targets.set(section, link);
  });
  const mission = document.getElementById('misyon-vizyon');
  const corporate = links.find((link) => link.getAttribute('href') === '#hakkimizda');
  if (mission && corporate) targets.set(mission, corporate);
  if (!targets.size) return;
  const visible = new Set();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => (entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target)));
    const current = [...targets.keys()].find((section) => visible.has(section));
    const link = current ? targets.get(current) : null;
    links.forEach((a) => a.classList.toggle('is-current', a === link));
  }, { rootMargin: '-45% 0px -50% 0px' });
  targets.forEach((_, section) => io.observe(section));
}

/* ---------- hero slider ----------
   Follows the WAI-ARIA carousel pattern: rotation control first, then previous / next and one button per slide.
   Autoplay is off under prefers-reduced-motion. Keyboard focus inside the carousel stops rotation for good
   (the visitor restarts it with the control); a mouse over it or a hidden tab only pauses it. */
function initSlider(root) {
  const slides = [...root.querySelectorAll('[data-slide]')];
  const dots = [...root.querySelectorAll('[data-dot]')];
  const prev = root.querySelector('[data-prev]');
  const next = root.querySelector('[data-next]');
  const toggle = root.querySelector('[data-toggle]');
  const stage = root.querySelector('[data-slides]');
  const controls = root.querySelector('[data-controls]');
  if (slides.length < 2 || !prev || !next || !toggle || !stage || !controls) return;

  const DELAY = 7000;
  root.style.setProperty('--delay', `${DELAY}ms`);
  // The later slides' photographs wait until the opening photograph is on screen (or the first slide
  // change), so nothing competes with it. Browsers that report the largest paint tell us the moment;
  // the others get a pause after the page load.
  const arm = () => root.classList.add('is-armed');
  const opening = root.querySelector('[data-slide].is-active img');
  try {
    new PerformanceObserver((list, observer) => {
      if (!list.getEntries().some((entry) => entry.element === opening)) return;
      observer.disconnect();
      window.setTimeout(arm, 150);
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  } catch (error) { /* no such entry type here: the pause below covers it */ }
  const armAfterLoad = () => window.setTimeout(arm, 2500);
  if (document.readyState === 'complete') armAfterLoad();
  else window.addEventListener('load', armAfterLoad, { once: true });
  let index = Math.max(0, slides.findIndex((s) => s.classList.contains('is-active')));
  let playing = !reduceMotion.matches;
  const holds = new Set();
  let timer = 0;
  let startedAt = 0;
  let elapsed = 0;

  const sync = () => {
    const held = holds.size > 0;
    root.classList.toggle('is-playing', playing);
    root.classList.toggle('is-held', playing && held);
    toggle.classList.toggle('is-paused', !playing);
    toggle.setAttribute('aria-label', playing ? 'Otomatik geçişi durdur' : 'Otomatik geçişi başlat');
    stage.setAttribute('aria-live', playing && !held ? 'off' : 'polite');
  };
  const halt = () => {
    if (!timer) return;
    clearTimeout(timer);
    timer = 0;
    elapsed += performance.now() - startedAt;
  };
  const run = () => {
    clearTimeout(timer);
    timer = 0;
    if (!playing || holds.size) return;
    startedAt = performance.now();
    timer = setTimeout(() => { timer = 0; show(index + 1); }, Math.max(0, DELAY - elapsed));
  };
  // a slide that is fading out must not take keyboard focus or be read out
  const settle = () => slides.forEach((slide, n) => { slide.inert = n !== index; });
  function show(target) {
    const nextIndex = (target + slides.length) % slides.length;
    if (nextIndex === index && slides[index].classList.contains('is-active')) return;
    arm();
    index = nextIndex;
    slides.forEach((slide, n) => slide.classList.toggle('is-active', n === index));
    dots.forEach((dot, n) => (n === index ? dot.setAttribute('aria-current', 'true') : dot.removeAttribute('aria-current')));
    settle();
    elapsed = 0;
    run();
  }
  const setPlaying = (value) => {
    playing = value;
    halt();
    elapsed = 0;
    sync();
    run();
  };
  const hold = (reason) => { holds.add(reason); halt(); sync(); };
  const release = (reason) => { holds.delete(reason); sync(); run(); };

  toggle.addEventListener('click', () => setPlaying(!playing));
  prev.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));
  dots.forEach((dot, n) => dot.addEventListener('click', () => show(n)));
  controls.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); show(index - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); show(index + 1); }
  });

  root.addEventListener('focusin', (event) => {
    if (playing && event.target.matches(':focus-visible')) setPlaying(false);
  });
  root.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') hold('hover'); });
  root.addEventListener('pointerleave', (event) => { if (event.pointerType === 'mouse') release('hover'); });
  document.addEventListener('visibilitychange', () => (document.hidden ? hold('hidden') : release('hidden')));
  reduceMotion.addEventListener('change', (event) => { if (event.matches) setPlaying(false); });

  // swipe on touch screens; vertical drags stay page scrolls (touch-action: pan-y)
  let startX = null;
  let startY = 0;
  stage.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse') return;
    startX = event.clientX;
    startY = event.clientY;
  });
  stage.addEventListener('pointerup', (event) => {
    if (startX === null) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    startX = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) show(index + (dx < 0 ? 1 : -1));
  });
  stage.addEventListener('pointercancel', () => { startX = null; });

  settle();
  sync();
  run();
  // the opening slide is painted as it stands; only later slides bring their text in step by step
  requestAnimationFrame(() => root.classList.add('is-ready'));
}

/* ---------- section parts settle into place once, as they enter the screen ----------
   The hidden starting state lives in CSS under .js and prefers-reduced-motion: no-preference,
   so without this module, or with reduced motion, the page simply stands finished. */
function initReveal() {
  const parts = [...document.querySelectorAll('[data-reveal]')];
  if (!parts.length) return;
  if (!('IntersectionObserver' in window) || reduceMotion.matches) {
    parts.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  parts.forEach((el) => io.observe(el));
}

/* ---------- capacity calculator (rules of thumb in calc.js) ---------- */
function readForm(form) {
  const data = new FormData(form);
  return cleanInput({
    oda: data.get('oda'),
    daire: data.get('daire'),
    cephe: data.get('cephe'),
    kat: data.get('kat'),
    yalitim: data.get('yalitim'),
  });
}

function setText(key, text) {
  const el = document.querySelector(`[data-out="${key}"]`);
  if (el && el.textContent !== text) el.textContent = text;
}

function renderCalc(input) {
  const k = klima(input);
  const b = kombi(input);
  const cephe = FACTORS.cephe[input.cephe];
  const kat = FACTORS.kat[input.kat];
  const yal = FACTORS.yalitim[input.yalitim];
  const klimaSize = k.size ? tr(k.size) : '24.000+';
  const kombiSize = b.size ? String(b.size) : '35+';

  setText('klima-size', klimaSize);
  setText('kombi-size', kombiSize);
  setText('klima-what', k.size ? 'bu oda için' : 'tek cihazı aşar: multi split ya da VRF');
  setText('kombi-what', b.size ? `${input.daire} m² daire için` : 'kombiyi aşar: kazan ya da kaskad sistem');
  setText('klima-formula',
    `${input.oda} m² × ${KLIMA_BASE_BTU_PER_M2} BTU × ${two(k.factors.cephe)} ${lower(cephe.label)} × ${two(k.factors.kat)} ${lower(kat.label)} × ${two(k.factors.yalitim)} ${lower(yal.label)} yalıtım = ${tr(k.btu)} BTU${k.size ? '' : ', tek cihazı aşıyor: multi split ya da VRF gerekir'}`);
  setText('kombi-formula',
    `${input.daire} m² × ${b.factors.watt} W × ${two(b.factors.kat)} ${lower(kat.label)} × ${two(b.factors.cephe)} ${lower(cephe.label)} = ${tr(b.loss, 1)} kW ısı kaybı${b.size ? '' : ', kombi boyunu aşıyor: kazan ya da kaskad sistem gerekir'}`);
  setText('summary', `Klima ${klimaSize} BTU, kombi ${kombiSize} kW.`);
}

function initCalc() {
  const form = document.getElementById('calc');
  if (!form) return;
  const update = () => renderCalc(readForm(form));
  form.addEventListener('input', update);
  form.addEventListener('change', (event) => {
    const field = event.target;
    if (field.type === 'number' && LIMITS[field.name]) field.value = String(readForm(form)[field.name]);
    update();
  });
  form.addEventListener('submit', (event) => event.preventDefault());
  form.querySelectorAll('[data-step]').forEach((button) => {
    button.addEventListener('click', () => {
      const field = document.getElementById(button.dataset.for);
      const limits = LIMITS[field.name];
      const current = Math.round(Number(String(field.value).replace(',', '.'))) || limits.fallback;
      field.value = String(Math.min(limits.max, Math.max(limits.min, current + Number(button.dataset.step))));
      update();
    });
  });
  update();
}

/* ---------- coefficient table: open without script, folded with it ---------- */
function initCoef() {
  const toggle = document.querySelector('.coef__toggle');
  const panel = document.getElementById('coef-panel');
  if (!toggle || !panel) return;
  const set = (open) => { toggle.setAttribute('aria-expanded', String(open)); panel.hidden = !open; };
  set(false);
  toggle.addEventListener('click', () => set(panel.hidden));
}

initHeader();
initMenu();
initSubmenus();
initCurrentSection();
const slider = document.querySelector('[data-slider]');
if (slider) initSlider(slider);
initCalc();
initCoef();
initReveal();
document.documentElement.classList.add('js');
window.__hedefReady = true;
