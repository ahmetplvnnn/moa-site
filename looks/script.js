// LOOKS – header + menu
(() => {
  const header = document.getElementById('header');
  const burger = document.getElementById('burger');
  const menu = document.getElementById('menu');

  // Sticky header: show "Book Consultation" once the hero button is out of view
  const heroBtn = document.querySelector('.hero__btn');
  const setScrolled = () => {
    const passed = heroBtn ? heroBtn.getBoundingClientRect().bottom < header.offsetHeight : window.scrollY > 40;
    header.classList.toggle('is-scrolled', window.scrollY > 10 && (passed || window.scrollY > 200));
  };
  window.addEventListener('scroll', setScrolled, { passive: true });
  setScrolled();

  // Menu
  const toggle = (open) => {
    burger.classList.toggle('open', open);
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => toggle(!menu.classList.contains('open')));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggle(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
})();

// Locations: rotate Düsseldorf / Frankfurt
(() => {
  const loc = document.getElementById('loc');
  if (!loc) return;
  const bgs = [...loc.querySelectorAll('.loc__bg')];
  const names = [...loc.querySelectorAll('.loc__name')];
  const dots = [...loc.querySelectorAll('.loc__dots i')];
  let i = 0, timer;
  const show = (n) => {
    i = (n + bgs.length) % bgs.length;
    [bgs, names, dots].forEach(list => list.forEach((el, k) => el.classList.toggle('is-active', k === i)));
    loc.href = bgs[i].dataset.map;
  };
  const start = () => { clearInterval(timer); timer = setInterval(() => show(i + 1), 4500); };
  loc.addEventListener('mouseenter', () => clearInterval(timer));
  loc.addEventListener('mouseleave', start);
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) start();
})();

// Treatments: pinned deck – cards lie stacked, then fan out one by one while scrolling
(() => {
  const pin = document.getElementById('trPin');
  const sticky = document.getElementById('trSticky');
  const list = document.getElementById('trList');
  const header = document.getElementById('header');
  if (!pin || !list) return;
  const cards = [...list.children];
  const N = cards.length;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  let H = 0, GAP = 0, PEEK = 0, STEP = 0, LEN = 0, TOP = 0, FULL = 0, ticking = false;

  const measure = () => {
    const vh = window.innerHeight;
    const em = parseFloat(getComputedStyle(list).fontSize);
    const phone = window.innerWidth <= 560;
    const design = (phone ? 15 : 9) * em;           // preferred card height
    GAP = Math.max(8, (phone ? 1.4 : 1.0) * em);
    PEEK = Math.max(7, (phone ? 1.3 : .8) * em);
    TOP = header.offsetHeight + 14;
    const avail = vh - TOP - 22;
    H = Math.round(Math.max(phone ? 64 : 70, Math.min(design, (avail - (N - 1) * GAP) / N)));
    STEP = H + GAP;
    LEN = reduce ? 0 : Math.round(vh * 0.45);              // scroll distance used for the fan-out
    const full = N * H + (N - 1) * GAP;
    list.style.setProperty('--hpx', H + 'px');
    list.style.height = full + 'px';
    sticky.style.top = TOP + 'px';
    FULL = full;
    pin.style.height = full + 'px';
    pin.style.marginBottom = '0px';
    sticky.style.position = 'static';
  };

  const layout = () => {
    ticking = false;
    const r = pin.getBoundingClientRect();
    // opens while the deck scrolls into view; fully open once the whole list fits on screen
    const vhNow = window.innerHeight;
    const startAt = vhNow * 0.95;
    const endAt = Math.max(TOP, vhNow - FULL - 40);
    const p = reduce ? 1 : Math.min(1, Math.max(0, (startAt - r.top) / Math.max(1, startAt - endAt)));
    let y = 0;
    const qs = cards.map((_, i) => i === 0 ? 1 : ease(Math.min(1, Math.max(0, p * (N - 1) - (i - 1)))));
    const firstClosed = qs.findIndex(q => q < 1);
    cards.forEach((card, i) => {
      if (i > 0) y += PEEK + (STEP - PEEK) * qs[i];
      const depth = firstClosed === -1 ? 0 : Math.max(0, i - firstClosed + 1);
      const scale = 1 - Math.min(depth, 5) * 0.03 * (1 - qs[i]);
      card.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      card.style.zIndex = String(N - i);
      card.style.opacity = depth > 4 && qs[i] === 0 ? '0' : '1';
    });
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(layout); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { measure(); layout(); });
  measure(); layout();
})();

// Woman looking up – soft parallax
(() => {
  const look = document.getElementById('trLook');
  if (!look || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const img = look.querySelector('img');
  let t = false;
  const run = () => {
    t = false;
    const r = look.getBoundingClientRect(), vh = window.innerHeight;
    const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
    img.style.transform = `translate3d(0, ${((1 - p) * 60).toFixed(1)}px, 0)`;
    look.classList.toggle('is-in', p > 0.12);
  };
  window.addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(run); } }, { passive: true });
  run();
})();
