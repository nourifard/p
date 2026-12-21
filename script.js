/* ═══════════════════════════════════════════════════════════
   «شبی که به نام تو تمام نمی‌شود...» — script.js
   Modules:
     utils · reveal · entrance · typing · letter · memories
     pomegranate · hafez · wishes · particles · music
     progress · toTop · parallax
   ═══════════════════════════════════════════════════════════ */
'use strict';

/* ─── tiny helpers ───────────────────────────────────────── */
const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
const on = (el, ev, fn, opt) => el && el.addEventListener(ev, fn, opt);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isCoarse = matchMedia('(pointer: coarse)').matches;

/* ═══════════ Reveal on scroll ═══════════ */
const Reveal = (() => {
  const items = $$('.reveal');
  let idx = 0;
  // stagger siblings that enter together
  items.forEach(el => {
    const sibs = el.parentElement ? Array.from(el.parentElement.children).filter(c => c.classList.contains('reveal')) : [];
    const i = sibs.indexOf(el);
    if (i > 0 && i < 6) el.style.setProperty('--reveal-delay', `${i * 0.18}s`);
  });
  function show(el){
    el.classList.add('is-visible');
    el.dispatchEvent(new CustomEvent('reveal:shown', { bubbles:true }));
  }
  function init(){
    if (!('IntersectionObserver' in window) || reducedMotion){
      items.forEach(show);
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting){ show(e.target); io.unobserve(e.target); }
      });
    }, { threshold:.18, rootMargin:'0px 0px -8% 0px' });
    items.forEach(el => io.observe(el));
  }
  return { init };
})();

/* ═══════════ Entrance flow ═══════════ */
const Entrance = (() => {
  const root = $('#entrance');
  const btn  = $('#enterBtn');
  const story = $('#story');

  function enter(){
    if (!root || root.classList.contains('is-leaving')) return;
    root.classList.add('is-leaving');
    document.body.classList.remove('is-locked');
    setTimeout(() => {
      if (story) story.hidden = false;
      window.scrollTo(0, 0);
      document.dispatchEvent(new CustomEvent('story:open'));
    }, 350);
    setTimeout(() => { root.style.display = 'none'; }, 2000);
  }

  function init(){
    document.body.classList.add('is-locked');
    on(btn, 'click', enter);
    on(root, 'keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); enter(); } });
    setTimeout(() => { if (root) root.classList.add('is-ready'); }, 7200);
  }
  return { init, enter };
})();

/* ═══════════ Typewriter (scene 1) ═══════════ */
const Typewriter = (() => {
  const el = $('#typeName');
  if (!el) return { init(){} };
  const scene = el.closest('.scene') || el.parentElement;
  const TEXT = el.textContent.trim();
  el.textContent = '';
  const SPEED = 130;      // ms per char
  const START_DELAY = 900;

  function type(){
    let i = 0;
    el.textContent = '';
    (function step(){
      if (i <= TEXT.length){
        el.textContent = TEXT.slice(0, i);
        i++;
        setTimeout(step, SPEED);
      } else {
        if (scene) scene.classList.add('typing-done');
      }
    })();
  }

  function init(){
    if (reducedMotion){ el.textContent = TEXT; if (scene) scene.classList.add('typing-done'); return; }
    const io = new IntersectionObserver((ents) => {
      ents.forEach(e => { if (e.isIntersecting){ type(); io.disconnect(); } });
    }, { threshold:.35 });
    io.observe(el);
  }
  return { init };
})();

/* ═══════════ Letter fold/unfold (scene 2) ═══════════ */
(() => {
  const paper = $('#letterPaper');
  const tgl   = $('#letterToggle');
  if (!paper || !tgl) return;
  const foldedLabel = 'نامه را باز کن';
  const openLabel   = 'نامه را جمع کن';
  on(tgl, 'click', () => {
    const folded = paper.classList.toggle('is-folded');
    tgl.textContent = folded ? foldedLabel : openLabel;
    tgl.setAttribute('aria-expanded', String(!folded));
  });
})();

/* photo presence: only show frame when love.png loads (probe works even while hidden) */
(() => {
  const wrap = $('#photoWrap');
  const img  = $('#photoImg');
  if (!wrap || !img) return;
  const src = img.getAttribute('src') || 'love.png';
  const show = () => { wrap.hidden = false; };
  const hide = () => { if (document.body.contains(wrap)) wrap.remove(); };
  if (img.complete && img.naturalWidth > 0){ show(); return; }
  on(img, 'load', show);
  on(img, 'error', hide);
  const probe = new Image();
  probe.onload = show;
  probe.onerror = hide;
  probe.src = src;
})();

/* ═══════════ Memory cards (scene 3) ═══════════ */
(() => {
  $$('.memory').forEach(card => {
    const toggle = () => {
      const open = card.classList.toggle('is-open');
      card.setAttribute('aria-expanded', String(open));
    };
    on(card, 'click', toggle);
    on(card, 'keydown', e => {
      if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); toggle(); }
    });
  });
})();

/* ═══════════ Pomegranate riddle (scene 4) ═══════════ */
(() => {
  const seeds   = $$('.pom-seed');
  const wordEl  = $('#pomWord');
  const answer  = $('#riddleAnswer');
  const pomSVG  = $('#pomegranate');
  if (!seeds.length || !wordEl) return;

  let found = 0;
  const TOTAL = seeds.length;
  let hideTimer = null;

  function revealAnswer(){
    if (answer){
      answer.hidden = false;
      answer.scrollIntoView({ behavior:'smooth', block:'nearest' });
    }
  }

  function pick(seed){
    if (seed.classList.contains('is-found')) return;
    seed.classList.add('is-found');
    found++;
    wordEl.hidden = false;
    wordEl.textContent = seed.dataset.word || '';
    wordEl.style.animation = 'none';
    void wordEl.offsetWidth;          // restart pop animation
    wordEl.style.animation = '';
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => { wordEl.hidden = true; }, 2600);
    if (found === TOTAL) setTimeout(revealAnswer, 1400);
  }

  seeds.forEach(s => {
    on(s, 'click', () => pick(s));
    on(s, 'keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); pick(s); } });
  });

  // gentle idle hint: after 6s in view with no interaction, glow the first seed once
  if (pomSVG && !isCoarse){
    const io = new IntersectionObserver(ents => {
      ents.forEach(e => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setTimeout(() => {
          if (found === 0 && seeds[0]){
            seeds[0].querySelector('.pom-seed__glow').style.opacity = '1';
            setTimeout(() => { if (seeds[0]) seeds[0].querySelector('.pom-seed__glow').style.opacity = ''; }, 2400);
          }
        }, 5000);
      });
    }, { threshold:.5 });
    io.observe(pomSVG);
  }
})();

/* ═══════════ Hafez flip (scene 5) ═══════════ */
(() => {
  const book = $('#hafezBook');
  const btn  = $('#flipBtn');
  if (!book || !btn) return;
  let busy = false;
  on(btn, 'click', () => {
    if (busy) return;
    busy = true;
    book.classList.remove('is-flipping');
    void book.offsetWidth;
    book.classList.add('is-flipping');
    setTimeout(() => { busy = false; }, 2700);
  });
})();

/* ═══════════ Wish stars (scene 7) ═══════════ */
(() => {
  const sky    = $('#wishSky');
  const holder = $('#wishStars');
  const panel  = $('#wishPanel');
  const ending = $('#wishEnding');
  if (!sky || !holder || !panel) return;

  const WISHES = [
    'آرزو می‌کنم همیشه سلامت باشی؛ از آن سلامتی‌هایی که در آن، صبح‌ها با خیال راحت چشم باز کنی و از بودن خودت لذت ببری.',
    'آرزو می‌کنم هیچ‌وقت لبخند از صورتت دور نشود.',
    'آرزو می‌کنم تمام مسیرهایی که انتخاب می‌کنی، به آرامش و موفقیت ختم شوند.',
    'آرزو می‌کنم به تمام چیزهایی که در خلوت دلت می‌خواهی، برسی.',
    'آرزو می‌کنم دلت همیشه گرم باشد؛ حتی در سردترین روزهای زمستان.',
    'آرزو می‌کنم دنیا با تو مهربان باشد و سهمت از زندگی، شادی، امنیت، عشق و خوشبختی باشد.',
    'آرزو می‌کنم همیشه همان‌قدر که شایسته‌اش هستی، دوست داشته شوی و قدر ببینی.',
  ];

  // star positions in % (x, y) — scattered like a calm sky
  const POS = [
    [8,18],[24,42],[15,66],[38,14],[52,38],[44,68],
    [68,20],[80,46],[70,70],[90,16],[30,86],[60,90],[86,80],[6,44],[50,6],
  ];
  const stars = [];
  let next = 0;
  let hideTimer = null;

  function makeStar(x, y, i){
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'wish-star';
    b.style.right = x + '%';
    b.style.top  = y + '%';
    b.style.setProperty('--tw', (i % 5) * 0.9 + 's');
    b.setAttribute('aria-label', 'ستاره آرزو');
    on(b, 'click', () => shine(b));
    return b;
  }

  function shine(star){
    if (star.classList.contains('is-used')) return;
    const wish = WISHES[next];
    next = Math.min(next + 1, WISHES.length);
    star.classList.add('is-used');
    panel.textContent = wish;
    panel.classList.add('is-shown');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => panel.classList.remove('is-shown'), 9000);
    if (next >= WISHES.length && ending){
      setTimeout(() => { ending.hidden = false; ending.scrollIntoView({ behavior:'smooth', block:'nearest' }); }, 1500);
    }
  }

  POS.forEach(([x, y], i) => {
    const s = makeStar(x, y, i);
    holder.appendChild(s);
    stars.push(s);
  });
})();

/* ═══════════ Background particles (dust of light) ═══════════ */
const Dust = (() => {
  const cv = $('#dustCanvas');
  if (!cv) return { start(){} };
  const ctx = cv.getContext('2d');
  let raf = null;
  let P = [];
  const CFG = {
    count: reducedMotion ? 0 : (innerWidth < 720 ? 26 : 46),
    minR:.6, maxR:1.9,
    speedY:.08, driftX:.16,
  };

  function resize(){
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width  = innerWidth  * dpr;
    cv.height = innerHeight * dpr;
    cv.style.width = innerWidth + 'px';
    cv.style.height = innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seed(){
    P = Array.from({ length: CFG.count }, () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      r: CFG.minR + Math.random() * (CFG.maxR - CFG.minR),
      vy: CFG.speedY * (0.4 + Math.random()),
      vx: (Math.random() - .5) * CFG.driftX,
      a: .12 + Math.random() * .4,
      ph: Math.random() * Math.PI * 2,
      gold: Math.random() < .55,
    }));
  }

  function frame(t){
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of P){
      p.y -= p.vy;
      p.x += p.vx;
      if (p.y < -6) { p.y = innerHeight + 6; p.x = Math.random() * innerWidth; }
      if (p.x < -6) p.x = innerWidth + 6;
      if (p.x > innerWidth + 6) p.x = -6;
      const tw = .55 + .45 * Math.sin(t / 1400 + p.ph);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.gold
        ? `rgba(195,163,107,${(p.a * tw).toFixed(3)})`
        : `rgba(232,217,188,${(p.a * tw * .8).toFixed(3)})`;
      ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }

  function start(){
    if (!CFG.count){ cv.remove(); return; }
    cv.classList.add('is-on');
    resize(); seed();
    on(window, 'resize', () => { resize(); seed(); });
    raf = requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else raf = requestAnimationFrame(frame);
    });
  }
  return { start };
})();

/* ═══════════ Music — gentle generative piano (WebAudio, no assets, optional) ═══════════
   ▸ برای استفاده از یک فایل موسیقی واقعی (مثلاً assets/music/music.mp3):
     ۱. فایل را در assets/music/ بگذارید.
     ۲. در init() خط زیر را جایگزین ensureCtx/patternTick کنید:

        // --- نمونه: پخش فایل واقعی ---
        // const audio = new Audio('assets/music/music.mp3');
        // audio.loop = true; audio.volume = .55;
        // const start = () => audio.play().then(() => { btn.classList.add('is-on'); on_ = true; });
        // const stop  = () => { audio.pause(); btn.classList.remove('is-on'); on_ = false; };
     ۳. در toggle() از همین start/stop استفاده کنید.
        (فایل mp3 باید مجوز استفاده داشته باشد؛ قطعه‌ی پیش‌فرض این پروژه اورجینال است.)
   ═══════════════════════════════════════════════════════════ */
const Music = (() => {
  let ctx = null, master = null, timer = null, on_ = false, offering = false;
  const btn = $('#musicToggle');

  // A calm, copyright-free pattern generated live (original composition in code,
  // built from a quiet pentatonic-ish chord bed; no third-party audio file needed).
  const CHORDS = [
    [220.00, 261.63, 329.63],   // Am
    [174.61, 220.00, 261.63],   // F
    [196.00, 246.94, 293.66],   // G
    [164.81, 196.00, 246.94],   // Em — kept minor/calm
    [146.83, 174.61, 220.00],   // Dm
  ];
  let chordIdx = 0;

  function ensureCtx(){
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp); comp.connect(ctx.destination);
  }

  function note(freq, when, dur, vol = .16, type = 'sine'){
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(vol, when + .04);
    g.gain.exponentialRampToValueAtTime(.0001, when + dur);
    o.connect(g); g.connect(master);
    o.start(when); o.stop(when + dur + .05);
  }

  function patternTick(){
    const now = ctx.currentTime + .06;
    const ch = CHORDS[chordIdx % CHORDS.length];
    chordIdx++;
    // soft arpeggio of the chord + one high echo note
    ch.forEach((f, i) => note(f, now + i * .55, 2.6, .10));
    note(ch[2] * 2, now + 1.65, 3.2, .05, 'triangle');
    if (Math.random() < .5) note(ch[0] * 2, now + 2.75, 2.4, .035, 'triangle');
    // schedule next bar (~4.4s of calm)
    timer = setTimeout(patternTick, 4400);
  }

  function fade(to, cb){
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(to, ctx.currentTime + 1.6);
    setTimeout(cb, 1700);
  }

  function start(){
    ensureCtx();
    if (ctx.state === 'suspended') ctx.resume();
    on_ = true;
    btn.classList.add('is-on');
    btn.setAttribute('aria-pressed', 'true');
    master.gain.linearRampToValueAtTime(.9, ctx.currentTime + 2.5);
    patternTick();
  }

  function stop(){
    on_ = false;
    btn.classList.remove('is-on');
    btn.setAttribute('aria-pressed', 'false');
    fade(0, () => { clearTimeout(timer); timer = null; if (ctx) ctx.suspend(); });
  }

  function toggle(){ on_ ? stop() : start(); }

  function init(){
    if (!btn) return;
    btn.setAttribute('aria-pressed', 'false');
    on(btn, 'click', toggle);

    // optional offer right after entering the story — never autoplays
    const offer = $('#musicOffer');
    const yes = $('#musicYes');
    const no  = $('#musicNo');
    if (!offer || !yes || !no) return;
    offering = true;
    const ask = () => {
      if (offer.hidden){ offer.hidden = false; }
    };
    const closeOffer = () => { offer.hidden = true; offering = false; };
    document.addEventListener('story:open', () => setTimeout(ask, 2200));
    on(yes, 'click', () => { start(); closeOffer(); });
    on(no,  'click', closeOffer);
    setTimeout(() => { if (offering) closeOffer(); }, 26000); // don't nag
  }
  return { init, toggle };
})();

/* ═══════════ Progress bar + back-to-top ═══════════ */
(() => {
  const bar = $('#progressBar');
  const top = $('#toTopBtn');
  const story = $('#story');

  function update(){
    const doc = document.documentElement;
    const max = doc.scrollHeight - innerHeight;
    const p = max > 0 ? doc.scrollTop / max : 0;
    if (bar) bar.style.width = (p * 100).toFixed(2) + '%';
    if (top){
      const show = doc.scrollTop > innerHeight * .8;
      top.hidden = !show;
    }
  }
  on(window, 'scroll', update, { passive:true });
  on(window, 'resize', update);
  on(top, 'click', () => window.scrollTo({ top:0, behavior: reducedMotion ? 'auto' : 'smooth' }));
  on(document, 'story:open', update);
  update();
})();

/* ═══════════ Very gentle parallax (desktop, fine pointers only) ═══════════ */
(() => {
  if (reducedMotion || isCoarse) return;
  const tracked = $$('.scene__art, .finale__sky');
  if (!tracked.length) return;
  let ticking = false;
  function apply(){
    const vh = innerHeight;
    tracked.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const rel = (r.top + r.height / 2 - vh / 2) / vh; // -1..1
      el.style.transform = `translateY(${(rel * -18).toFixed(1)}px)`;
    });
    ticking = false;
  }
  on(window, 'scroll', () => {
    if (!ticking){ ticking = true; requestAnimationFrame(apply); }
  }, { passive:true });
  apply();
})();

/* ═══════════ Boot ═══════════ */
document.addEventListener('DOMContentLoaded', () => {
  Reveal.init();
  Entrance.init();
  Typewriter.init();
  Music.init();
  Dust.start();
  const candle = $('#fixedCandle');
  document.addEventListener('story:open', () => {
    if (candle) setTimeout(() => candle.classList.add('is-lit'), 1800);
  }, { once:true });
});
