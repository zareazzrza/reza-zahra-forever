/* script.js — Reza & Zahra */

/* ✏️ DATE: the day your story began (YYYY-MM-DD). Powers the "day N" counter in the hero. */
const START = "2026-05-23";
/* ✏️ MUSIC: set to false if you won't add a music.mp3 file (hides the music button). */
const MUSIC = true;

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const root = document.documentElement, site = $('#site');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
root.classList.add('js', 'lock'); site.inert = true;
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, 0);

$('#days').textContent = Math.max(1, Math.floor((Date.now() - new Date(START + 'T00:00:00')) / 864e5) + 1);

/* ---- Particles: stars (opening) and dust motes (main site) ---- */
function fx(cv, max, dust) {
  const g = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2);
  let w = 0, h = 0, P = [], on = false, warp = 0, t0 = 0;
  const init = () => {
    w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    P = Array.from({ length: Math.min(max, (w * h / (dust ? 15e3 : 7e3)) | 0) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * (dust ? 1.4 : 1) + .3, p: Math.random() * 6.3, s: Math.random() * .3 + .08 }));
  };
  const draw = t => {
    if (on) requestAnimationFrame(draw);
    if (t - t0 < (dust ? 40 : 22)) return; t0 = t;
    g.clearRect(0, 0, w, h); g.fillStyle = dust ? '#e6cfa3' : '#f4ead9';
    for (const o of P) {
      o.p += .03;
      if (dust) { o.y -= o.s; o.x += Math.sin(o.p) * .2; if (o.y < -4) { o.y = h + 4; o.x = Math.random() * w; } }
      else { o.x += o.s * .12; if (o.x > w) o.x = 0; o.x += (o.x - w / 2) * warp; o.y += (o.y - h / 2) * warp; }
      g.globalAlpha = dust ? .1 + .25 * Math.sin(o.p) ** 2 : .15 + .85 * Math.sin(o.p) ** 2;
      g.beginPath(); g.arc(o.x, o.y, o.r, 0, 6.283); g.fill();
    }
  };
  addEventListener('resize', () => { if (w && cv.clientWidth !== w) init(); });
  return {
    go() { init(); if (calm) { if (!dust) draw(99); } else { on = true; requestAnimationFrame(draw); } },
    stop() { on = false; },
    warp: v => { warp = v; }
  };
}
const stars = fx($('#stars'), 110, false), dust = fx($('#dust'), 36, true);
stars.go();

/* ---- Scroll reveals ---- */
function reveal() {
  $$('.hero-in,.fin-in').forEach(p => $$(':scope>.rv', p).forEach((e, i) => e.style.setProperty('--d', i * .2 + 's')));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15, rootMargin: '0px 0px -6% 0px' });
  $$('.rv').forEach(el => io.observe(el));
}

/* ---- Progress bar, parallax, timeline thread ---- */
const bar = $('.bar'), par = $$('[data-par]'), chap = $('.chap');
let busy = false;
const tick = () => {
  if (busy) return; busy = true;
  requestAnimationFrame(() => {
    busy = false;
    const H = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${H > 0 ? scrollY / H : 0})`;
    if (!calm) par.forEach(el => { const r = el.parentNode.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) el.style.transform = `translate3d(0,${(-r.top * .1).toFixed(1)}px,0)`; });
    const c = chap.getBoundingClientRect();
    chap.style.setProperty('--p', Math.max(0, Math.min(1, (innerHeight * .65 - c.top) / c.height)).toFixed(3));
  });
};
addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick);

/* ---- Opening → main site ---- */
$('#open').addEventListener('click', () => {
  root.classList.add('open');
  if (MUSIC) { au.volume = .55; au.play().then(() => mark(true)).catch(() => {}); } /* music starts on this tap */
  let k = 0; const id = setInterval(() => stars.warp(Math.min(.012, k += .0006)), 50);
  setTimeout(() => { site.inert = false; root.classList.remove('lock'); dust.go(); reveal(); tick(); }, 1000);
  setTimeout(() => { clearInterval(id); stars.stop(); }, 2800);
}, { once: true });

/* ---- Photos: soft placeholder until the real file exists ---- */
$$('.bgimg,.ph img').forEach(im => { const miss = () => im.classList.add('miss'); im.complete && !im.naturalWidth ? miss() : im.addEventListener('error', miss); });

/* ---- Lightbox (tap a photo; swipe, arrows or Esc) ---- */
const lb = $('#lb'), big = $('img', lb), cap = $('p', lb), shots = $$('.ph img');
let cur = 0, from = null, sx = 0;
const put = i => {
  cur = (i + shots.length) % shots.length; big.classList.add('sw');
  setTimeout(() => { big.src = shots[cur].currentSrc || shots[cur].src; big.alt = shots[cur].alt; cap.textContent = $('figcaption', shots[cur].closest('figure')).textContent; }, 200);
};
big.addEventListener('load', () => big.classList.remove('sw'));
shots.forEach((im, i) => im.closest('button').addEventListener('click', e => {
  if (!im.naturalWidth) return;
  from = e.currentTarget; put(i); lb.hidden = false; requestAnimationFrame(() => lb.classList.add('on'));
  site.inert = true; root.classList.add('lock'); $('.x', lb).focus();
}));
const shut = () => {
  lb.classList.remove('on'); site.inert = false; root.classList.remove('lock');
  setTimeout(() => { lb.hidden = true; big.removeAttribute('src'); big.classList.add('sw'); }, 450);
  if (from) from.focus();
};
lb.addEventListener('click', e => { const t = e.target; if (t === lb || t.matches('.x')) shut(); else if (t.matches('.pv')) put(cur - 1); else if (t.matches('.nx')) put(cur + 1); });
addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') shut(); if (e.key === 'ArrowLeft') put(cur - 1); if (e.key === 'ArrowRight') put(cur + 1); });
lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
lb.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) put(cur + (d < 0 ? 1 : -1)); }, { passive: true });

/* ---- Letter ---- */
const rd = $('#read'), paper = $('.paper'), fold = $('#fold');
$$('p', fold).forEach((p, i) => p.style.setProperty('--i', i));
rd.addEventListener('click', () => {
  paper.classList.add('on'); rd.setAttribute('aria-expanded', 'true'); rd.hidden = true;
  fold.tabIndex = -1; fold.focus({ preventScroll: true });
  setTimeout(() => paper.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }), 500);
});

/* ---- Little surprises: tap anywhere for floating hearts, tap the seal for a message ---- */
/* ✏️ Edit the seal messages here */
const SAY = ['Cieee, tujuh bulan!', 'Makasih ya, Zahra', 'Peluk jauh dari Reza', 'Kamu bikin hariku lucu', 'Tuh kan, senyum 🙂', 'Masih mau lanjut? Mau dong'];
const pop = (x, y, n) => {
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span'); s.className = 'pf';
    s.textContent = ['♥', '✦', '♡'][i % 3];
    s.style.cssText = `left:${x}px;top:${y}px;color:${i % 2 ? '#e6cfa3' : '#c79a98'};font-size:${12 + Math.random() * 14}px;--dx:${(Math.random() - .5) * 140}px;--dy:${-60 - Math.random() * 100}px;--r:${(Math.random() - .5) * 70}deg`;
    document.body.appendChild(s); setTimeout(() => s.remove(), 1600);
  }
};
site.addEventListener('click', e => { if (!calm && !e.target.closest('button,a')) pop(e.clientX, e.clientY, 5); });
const seal = $('.seal'), say = $('.say'); let si = 0, st;
seal.addEventListener('click', () => {
  const r = seal.getBoundingClientRect();
  if (!calm) { pop(r.left + r.width / 2, r.top + r.height / 2, 9); seal.classList.add('hop'); setTimeout(() => seal.classList.remove('hop'), 1500); }
  say.textContent = SAY[si++ % SAY.length]; say.classList.add('on');
  clearTimeout(st); st = setTimeout(() => say.classList.remove('on'), 2400);
});

/* ---- Music (never autoplays; page works fine without music.mp3) ---- */
const au = $('#bgm'), mb = $('#music');
const mark = v => { mb.setAttribute('aria-pressed', v); mb.setAttribute('aria-label', v ? 'Pause music' : 'Play music'); };
if (!MUSIC) mb.hidden = true;
au.addEventListener('error', () => { mb.hidden = true; });
mb.addEventListener('click', () => {
  if (au.paused) { au.volume = .55; au.play().then(() => mark(true)).catch(() => { mb.hidden = true; }); }
  else { au.pause(); mark(false); }
});
