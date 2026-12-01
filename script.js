(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  /* ---------- loader: counts real image loading ---------- */
  const heroFig = $('.hero-fig');
  const loader = $('#loader'), count = $('#count');
  const imgs = $$('img').filter(i => i.loading !== 'lazy');
  let loaded = 0, shown = 0, finished = false;
  const start = performance.now();
  const mark = () => { loaded++; };
  imgs.forEach(i => (i.complete ? mark() : (i.addEventListener('load', mark), i.addEventListener('error', mark))));
  function finish() {
    if (finished) return; finished = true;
    loader.classList.add('done'); document.body.classList.remove('loading');
    document.body.classList.add('go');
    setTimeout(() => loader.remove(), 1300);
    setTimeout(() => { heroFig.style.transition = 'opacity 1s'; }, 2300);
  }
  function tickLoad() {
    const target = imgs.length ? (loaded / imgs.length) * 100 : 100;
    const minT = clamp((performance.now() - start) / 1200) * 100;
    shown = lerp(shown, Math.min(target, minT), .18);
    count.textContent = Math.round(shown);
    if (shown > 99.4) { count.textContent = '100'; setTimeout(finish, 200); return; }
    requestAnimationFrame(tickLoad);
  }
  if (reduce) finish(); else requestAnimationFrame(tickLoad);
  setTimeout(finish, 6000); // never trap the visitor

  /* ---------- nav: solid on scroll, hide on scroll down ---------- */
  const nav = $('#nav'); let lastY = 0;
  addEventListener('scroll', () => {
    const y = scrollY;
    nav.classList.toggle('solid', y > 40);
    nav.classList.toggle('hide', y > lastY && y > 400 && !document.body.classList.contains('menu-open'));
    lastY = y;
  }, { passive: true });

  /* ---------- mobile menu ---------- */
  const menuBtn = $('#menuBtn'), overlay = $('#overlay');
  const setMenu = open => {
    document.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open); menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    overlay.setAttribute('aria-hidden', !open);
    $$('a', overlay).forEach((a, i) => a.style.transitionDelay = open ? (0.15 + i * 0.05) + 's' : '0s');
  };
  menuBtn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('a', overlay).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15, rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach((el, i) => { el.style.transitionDelay = ((i % 4) * 0.07) + 's'; io.observe(el); });

  /* ---------- counters ---------- */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, end = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now();
    const step = now => { const p = clamp((now - t0) / 1400); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + (p === 1 ? suf : '');
      if (p < 1) requestAnimationFrame(step); };
    reduce ? (el.textContent = end + suf) : requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------- scrub text (words light up as you read) ---------- */
  const scrub = $('#scrub');
  const hl = ['Therealbrandelikem.”', 'storytelling', 'visual', 'media.', 'connects', 'people.'];
  scrub.innerHTML = scrub.textContent.trim().split(/\s+/).map(w => `<span class="w${hl.some(h => w.includes(h)) ? ' hl' : ''}">${w.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`).join(' ');
  const words = $$('.w', scrub);

  /* ---------- custom cursor ---------- */
  const cur = $('.cur'), ring = $('.cur-ring'), ringTxt = $('span', ring);
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  if (fine && !reduce) {
    document.body.classList.add('has-cursor');
    addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; cur.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`; }, { passive: true });
    $$('[data-cursor]').forEach(el => {
      el.addEventListener('mouseenter', () => { ringTxt.textContent = el.dataset.cursor; ring.classList.add('big'); });
      el.addEventListener('mouseleave', () => ring.classList.remove('big'));
    });
    $$('a, button').forEach(el => {
      el.addEventListener('mouseenter', () => ring.style.borderColor = 'var(--mustard)');
      el.addEventListener('mouseleave', () => ring.style.borderColor = '');
    });
  }

  /* ---------- skills: floating photo follows cursor ---------- */
  const fl = $('.float-img'), flImg = $('img', fl);
  let fx = 0, fy = 0, fOn = false;
  if (fine && !reduce) {
    $$('.skill').forEach(s => {
      s.addEventListener('mouseenter', () => { flImg.src = s.dataset.img; fl.classList.add('on'); fOn = true; });
      s.addEventListener('mouseleave', () => { fl.classList.remove('on'); fOn = false; });
    });
  }

  /* ---------- magnetic buttons ---------- */
  if (fine && !reduce) $$('.btn, .chip, .menu-btn').forEach(b => {
    b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`; });
    b.addEventListener('mouseleave', () => b.style.transform = '');
  });

  /* ---------- copy phone ---------- */
  const copyBtn = $('#copyPhone'), msg = $('#copiedMsg');
  copyBtn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('0200263577'); msg.textContent = 'Copied'; }
    catch { msg.textContent = 'Number: 0200263577'; }
    msg.classList.add('on'); setTimeout(() => msg.classList.remove('on'), 1800);
  });

  /* ---------- the frame loop: hero parallax, spotlight, scrub, pinned projects, process ---------- */
  const hero = $('#hero'), heroName = $('.hero-name');
  const pin = $('#projPin'), track = $('#projTrack'), bar = $('#projBar');
  const steps = $$('.step'), fill = $('#stepFill'), stepsEl = $('#steps');
  let sx = 55, sy = 40, px = 0, py = 0;

  function sizePin() {
    if (innerWidth <= 800) { pin.style.height = ''; return; }
    pin.style.height = (track.scrollWidth - innerWidth + innerHeight) + 'px';
  }
  addEventListener('resize', sizePin); addEventListener('load', sizePin); sizePin();

  function frame() {
    const vh = innerHeight;
    // cursor ring + floating image
    rx = lerp(rx, mx, .16); ry = lerp(ry, my, .16);
    ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
    fx = lerp(fx, mx, .12); fy = lerp(fy, my, .12);
    if (fOn || fl.classList.contains('on')) fl.style.transform = `translate(${fx}px,${fy}px) translate(-50%,-50%) scale(1) rotate(${clamp((mx - fx) * .06, -10, 10)}deg)`;

    // hero
    const hr = hero.getBoundingClientRect();
    if (hr.bottom > 0 && !reduce) {
      const nx = mx / innerWidth - .5, ny = my / vh - .5;
      sx = lerp(sx, 50 + nx * 60, .06); sy = lerp(sy, 40 + ny * 40, .06);
      hero.style.setProperty('--sx', sx + '%'); hero.style.setProperty('--sy', sy + '%');
      px = lerp(px, nx, .06); py = lerp(py, ny, .06);
      const sc = clamp(-hr.top / vh);
      heroName.style.transform = `translate(${px * -30}px,${sc * 120 + py * -14}px)`;
      if (document.body.classList.contains('go')) heroFig.style.transform = `translate(calc(-50% + ${px * 26}px),${sc * -40}px) scale(${1 + sc * .05})`;
    }

    // scrub text
    const sr = scrub.getBoundingClientRect();
    if (sr.top < vh && sr.bottom > 0) {
      const p = reduce ? 1 : clamp((vh * .85 - sr.top) / (sr.height + vh * .35));
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < n));
    }

    // pinned projects
    if (innerWidth > 800) {
      const pr = pin.getBoundingClientRect(), dist = pin.offsetHeight - vh;
      const p = clamp(-pr.top / dist);
      track.style.transform = `translateX(${-p * (track.scrollWidth - innerWidth)}px)`;
      bar.style.width = (p * 100) + '%';
    } else {
      const max = track.scrollWidth - track.clientWidth;
      bar.style.width = (max > 0 ? track.scrollLeft / max * 100 : 0) + '%';
    }

    // process line
    const st = stepsEl.getBoundingClientRect();
    const pp = clamp((vh * .6 - st.top) / st.height);
    fill.style.height = (pp * (st.height - 20)) + 'px';
    steps.forEach(s => { const r = s.getBoundingClientRect(); s.classList.toggle('on', r.top < vh * .62); });

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
