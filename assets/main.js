/* Shared behaviour: menu, header, image wipes, photo viewer, home page, programs, workshops, about */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const PAINT = ['#c8281e', '#1f55a8', '#f0b400', '#2c8a3d', '#7a3d9c', '#e2559a', '#e8731a'];

/* ---------- header ---------- */
const site = $('.site');
let lastY = scrollY;
addEventListener('scroll', () => {
  if (Math.abs(scrollY - lastY) < 6) return;
  site.classList.toggle('away', scrollY > lastY && scrollY > 200 && !site.classList.contains('open'));
  lastY = scrollY;
}, { passive: true });
const menu = $('.menu');
menu.addEventListener('click', () => {
  const open = site.classList.toggle('open');
  menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu';
});
// The mark signs itself once per visit, and again when pointed at
const mark = $('.brand svg');
const sign = () => { mark.classList.remove('sign'); void mark.getBoundingClientRect(); mark.classList.add('sign'); };
let seen; try { seen = sessionStorage.signed; sessionStorage.signed = 1; } catch { }
if (!seen) sign();
$('.brand').addEventListener('pointerenter', sign);

/* ---------- images brushed on as they arrive ---------- */
const arrive = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); arrive.unobserve(e.target); }
}), { threshold: .2 });
$$('.wipe').forEach(el => arrive.observe(el));

/* ---------- photo viewer: the picture grows out of where it hangs ---------- */
const dlg = $('dialog'), big = $('img', dlg);
function view(button) {
  const src = $('img', button), a = src.getBoundingClientRect();
  big.src = src.src; big.alt = src.alt; dlg.showModal();
  if (calm) return;
  big.decode().catch(() => { }).then(() => {
    const b = big.getBoundingClientRect();
    big.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width})` }, { transform: 'none' }],
      { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' });
  });
}
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('button')) dlg.close(); });

/* ---------- statement inks in while scrolling ---------- */
$$('.say[data-ink]').forEach(p => {
  p.innerHTML = p.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' ');
  const words = $$('span', p);
  const run = () => {
    const r = p.getBoundingClientRect(), t = (innerHeight * .88 - r.top) / (r.height + innerHeight * .28);
    words.forEach((w, i) => w.classList.toggle('on', calm || t > i / words.length));
  };
  addEventListener('scroll', run, { passive: true }); addEventListener('resize', run); run();
});

/* ---------- home: painted hero ---------- */
const hero = $('.hero');
if (hero) {
  const cv = $('canvas', hero), ctx = cv.getContext('2d'), art = document.createElement('canvas');
  const pics = ['child-abstract-1', 'child-abstract-2', 'camp-line', 'camp-print'].map(n => { const i = new Image(); i.src = `assets/img/${n}.webp`; return i; });
  let W, H, D, now = 0, live = [], base = [], baseT = 0, raf = 0, seedR = [];
  const rnd = n => { const x = Math.sin(n * 91.7) * 43758.5; return x - Math.floor(x); };

  // The painting, with the headline in white, waiting underneath the page
  function prepare() {
    D = Math.min(devicePixelRatio || 1, 1.5); W = hero.clientWidth; H = hero.clientHeight;
    cv.width = art.width = W * D; cv.height = art.height = H * D;
    const a = art.getContext('2d'), im = pics[now]; a.setTransform(D, 0, 0, D, 0, 0);
    const s = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
    a.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
    a.fillStyle = 'rgba(0,0,0,.22)'; a.fillRect(0, 0, W, H);
    const o = hero.getBoundingClientRect(), cs = getComputedStyle($('h1', hero));
    a.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; a.fillStyle = '#fff'; a.textBaseline = 'alphabetic';
    if ('letterSpacing' in a) a.letterSpacing = cs.letterSpacing;
    $$('h1 i', hero).forEach(l => {
      const r = l.getBoundingClientRect(), t = l.textContent.toUpperCase();
      const probe = a.measureText(t), asc = probe.fontBoundingBoxAscent, desc = probe.fontBoundingBoxDescent;
      a.fillText(t, r.left - o.left + (r.width - probe.width) / 2, r.top - o.top + (r.height - asc - desc) / 2 + asc);
    });
    // One wide flourish that stays on the page
    const P = W > H * .85
      ? [[-.06, .8], [.12, .64], [.34, .36], [.5, .2], [.6, .27], [.55, .5], [.44, .72], [.52, .84], [.72, .62], [.88, .36], [1.06, .2]]
      : [[-.1, .3], [.3, .22], [.8, .27], [.85, .4], [.4, .5], [.12, .6], [.4, .7], [1.1, .64]];
    base = [];
    for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 16; k++) {
      const t = k / 16, [p0, p1, p2, p3] = [P[i - 1] || P[i], P[i], P[i + 1], P[i + 2] || P[i + 1]];
      const q = c => .5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t * t + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t * t * t);
      base.push({ x: q(0) * W, y: q(1) * H });
    }
  }
  // Many thin bristles following one path; width(i) lets the paint shrink as it dries
  function brush(pts, R, width, seed, n = 26) {
    const m = pts.length; if (m < 2) return;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let b = 0; b < n; b++) {
      const o = (b / (n - 1) * 2 - 1), edge = Math.abs(o), r1 = rnd(seed + b), r2 = rnd(seed + b + 50);
      const from = Math.floor(r1 * edge * 9), to = m - Math.floor(r2 * 7);
      ctx.beginPath(); let down = false;
      for (let i = from; i < to; i++) {
        if (pts[i].gap) down = false;
        const p = pts[i], q = pts[Math.min(i + 1, m - 1)], z = pts[Math.max(i - 1, 0)];
        let dx = q.x - z.x, dy = q.y - z.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
        const w = R * width(i), dry = edge > .72 && rnd(seed + b * 7 + (i >> 3)) > .72;
        if (w < 1 || dry) { down = false; continue; }
        const x = p.x - dy * o * w, y = p.y + dx * o * w;
        down ? ctx.lineTo(x, y) : ctx.moveTo(x, y); down = true;
      }
      ctx.lineWidth = Math.max(1.5, R * 2.7 / n * (.75 + r2 * .7)); ctx.stroke();
    }
  }
  const LIFE = 4200;
  function frame(t) {
    raf = 0;
    if (!baseT) baseT = t;
    const grow = calm ? 1 : clamp((t - baseT) / 2100, 0, 1), g = 1 - Math.pow(1 - grow, 2.2);
    live = live.filter(p => t - p.t < LIFE);
    ctx.setTransform(D, 0, 0, D, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H); ctx.strokeStyle = '#000';
    const R = Math.min(W * .075, H * .125);
    brush(base.slice(0, Math.ceil(base.length * g)), R, i => .82 + .18 * Math.sin(i * .11), 3, 34);
    if (live.length > 1) brush(live, R * .8, i => (1 - Math.pow((t - live[i].t) / LIFE, 2)) * live[i].w, 11, 20);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-in'; ctx.drawImage(art, 0, 0);
    if (grow < 1 || live.length) wake();
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
  let last = null;
  hero.addEventListener('pointermove', e => {
    const o = hero.getBoundingClientRect(), x = e.clientX - o.left, y = e.clientY - o.top, t = performance.now();
    if (last && Math.hypot(x - last.x, y - last.y) < 7) return;
    const speed = last ? Math.hypot(x - last.x, y - last.y) / Math.max(8, t - last.t) : 0;
    live.push({ x, y, t, gap: !last, w: clamp(1.1 - speed * .09, .55, 1) });
    if (live.length > 260) live.shift();
    last = { x, y, t }; wake();
  });
  ['pointerleave', 'pointerup', 'pointercancel'].forEach(n => hero.addEventListener(n, () => last = null));
  hero.addEventListener('click', () => { now = (now + 1) % pics.length; pics[now].decode().catch(() => { }).then(() => { prepare(); baseT = 0; wake(); }); });
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { prepare(); wake(); }, 120); });
  Promise.all([document.fonts.ready, pics[0].decode().catch(() => { })]).then(() => { prepare(); wake(); });
}

/* ---------- home: a wall you can rehang ---------- */
const wall = $('.wall');
if (wall) {
  const items = $$('button', wall).map(el => ({ el, x: 0, y: 0, r: 0, vx: 0, vy: 0 }));
  const put = i => { i.el.style.setProperty('--x', i.x + 'px'); i.el.style.setProperty('--y', i.y + 'px'); i.el.style.setProperty('--r', i.r + 'deg'); };
  const glide = fn => items.forEach((i, n) => { i.vx = i.vy = 0; i.el.classList.add('ease'); i.el.style.transitionDelay = calm ? '0s' : n * 28 + 'ms'; fn(i, n); put(i); });
  let top = 1;
  if (!calm) { // start as a pile, then deal onto the wall
    const pile = () => { const w = wall.getBoundingClientRect(); items.forEach((i, n) => { const e = i.el; i.x = w.width / 2 - e.offsetLeft + wall.offsetLeft - e.offsetWidth / 2; i.y = w.height / 2 - e.offsetTop + wall.offsetTop - e.offsetHeight / 2; i.r = (n * 47 % 50) - 25; put(i); }); };
    pile();
    new IntersectionObserver((es, ob) => { if (es[0].isIntersecting) { ob.disconnect(); requestAnimationFrame(() => glide((i, n) => { i.x = i.y = 0; i.r = (n * 31 % 7) - 3; })); } }, { threshold: .35 }).observe(wall);
  }
  items.forEach(i => {
    let s = null, moved = false;
    i.el.addEventListener('pointerdown', e => {
      if (e.button) return;
      i.el.classList.remove('ease'); i.el.style.transitionDelay = '0s'; i.el.style.zIndex = ++top;
      s = { px: e.clientX, py: e.clientY, x: i.x, y: i.y, lx: e.clientX, ly: e.clientY, t: e.timeStamp }; moved = false; i.vx = i.vy = 0;
      i.el.setPointerCapture(e.pointerId);
    });
    i.el.addEventListener('pointermove', e => {
      if (!s) return;
      if (Math.hypot(e.clientX - s.px, e.clientY - s.py) > 6) moved = true;
      if (!moved) return;
      const dt = Math.max(1, e.timeStamp - s.t);
      i.vx = (e.clientX - s.lx) / dt * 16; i.vy = (e.clientY - s.ly) / dt * 16;
      i.x = s.x + e.clientX - s.px; i.y = s.y + e.clientY - s.py; i.r += (clamp(i.vx * .9, -16, 16) - i.r) * .18;
      s.lx = e.clientX; s.ly = e.clientY; s.t = e.timeStamp; put(i);
    });
    const drop = () => {
      if (!s) return; s = null; if (!moved || calm) return;
      (function slide() { if (s || Math.hypot(i.vx, i.vy) < .3) return; i.x += i.vx; i.y += i.vy; i.vx *= .92; i.vy *= .92; i.r *= .97; put(i); requestAnimationFrame(slide); })();
    };
    i.el.addEventListener('pointerup', drop); i.el.addEventListener('pointercancel', drop);
    i.el.addEventListener('click', e => { if (moved && e.detail) { moved = false; return; } view(i.el); });
  });
  $('#straight').addEventListener('click', () => glide(i => { i.x = i.y = i.r = 0; }));
  $('#mix').addEventListener('click', () => {
    const slots = items.map(i => [i.el.offsetLeft, i.el.offsetTop]).sort(() => Math.random() - .5);
    glide((i, n) => { i.x = slots[n][0] - i.el.offsetLeft; i.y = slots[n][1] - i.el.offsetTop; i.r = Math.random() * 10 - 5; });
  });
}

/* ---------- home: photo follows the pointer along the index ---------- */
const index = $('.index');
if (index) {
  const peek = $('.peek'), shots = $$('img', peek); let x = 0, y = 0, tx = 0, ty = 0, on = false, raf = 0;
  const go = () => { x += (tx - x) * .14; y += (ty - y) * .14; peek.style.transform = `translate(${x}px,${y}px) rotate(${clamp((tx - x) * .06, -9, 9)}deg)`; raf = on || Math.hypot(tx - x, ty - y) > .5 ? requestAnimationFrame(go) : 0; };
  $$('a', index).forEach((a, n) => a.addEventListener('pointerenter', () => shots.forEach((s, k) => s.classList.toggle('on', k === n))));
  index.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    tx = clamp(e.clientX + 30, 0, innerWidth - 320); ty = clamp(e.clientY - 240, 10, innerHeight - 230);
    if (!on) { on = true; x = tx; y = ty; peek.classList.add('on'); } if (!raf) raf = requestAnimationFrame(go);
  });
  index.addEventListener('pointerleave', () => { on = false; peek.classList.remove('on'); });
}

/* ---------- about: the pen in the photograph keeps drawing down the page ---------- */
const thread = $('#thread');
if (thread) {
  const path = $('path', thread), main = $('.about'); let len = 0, marks = [];
  const lay = () => {
    const m = main.getBoundingClientRect(), box = s => { const r = $(s).getBoundingClientRect(); return { l: r.left - m.left, t: r.top - m.top, w: r.width, h: r.height, r: r.right - m.left, b: r.bottom - m.top }; };
    const f = box('#pen'), p = box('.portrait'), q = box('#human'), P = [];
    const add = (x, y) => P.push([x, y]);
    add(f.l + f.w * .411, f.t + f.h * .402); add(f.l + f.w * .34, f.t + f.h * .43); add(f.l + f.w * .2, f.t + f.h * .52); add(f.l + f.w * .13, f.t + f.h * .72);
    add(f.l + f.w * .2, f.b + 20); add(f.l + f.w * .5, f.b + 60); add(f.r + 10, f.b + 20); add(f.r + 45, f.b + 75); add(f.r - 30, f.b + 120); add(f.l + f.w * .45, f.b + 130);
    const cx = p.l + p.w / 2, cy = p.t + p.h / 2, rx = p.w * .64, ry = p.h * .6; // circle the founder's portrait, loosely, almost twice
    for (let k = 0; k <= 15; k++) { const a = -2.2 + k * .72, g = 1 + k * .006; add(cx + Math.cos(a) * rx * g, cy + Math.sin(a) * ry * g); }
    const e = q.l + Math.max(q.w, $('#human').previousElementSibling.getBoundingClientRect().width); // come in from the right and underline the last thought
    add(p.r + 60, p.b + 90); add(e + 70, q.t - 60); add(e + 60, q.b); add(q.l + q.w, q.b + 14);
    for (let k = 5; k >= 0; k--) add(q.l + q.w * k / 6, q.b + 16 + (k % 2 ? 6 : -3));
    let d = `M${P[0]}`;
    for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], e = P[i + 2] || c; d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`; }
    path.setAttribute('d', d); len = path.getTotalLength(); path.style.strokeDasharray = len;
    // furthest depth reached at each length, so the tip stays near the reading line
    marks = []; let deep = 0; for (let i = 0; i <= 200; i++) { deep = Math.max(deep, path.getPointAtLength(len * i / 200).y); marks.push(deep + i * .8); }
    aim();
  };
  let shown = 0, want = 0, raf = 0;
  const step = () => { shown += (want - shown) * .09; path.style.strokeDashoffset = len * (1 - shown); raf = Math.abs(want - shown) > .0005 ? requestAnimationFrame(step) : 0; };
  const aim = () => {
    const y = innerHeight * .74 - main.getBoundingClientRect().top; let i = marks.findIndex(v => v > y); if (i < 0) i = 200;
    if (innerHeight + scrollY > document.documentElement.scrollHeight - 40) i = 200;
    want = calm ? 1 : i / 200; if (calm) shown = 1; if (!raf) raf = requestAnimationFrame(step);
  };
  addEventListener('scroll', aim, { passive: true }); new ResizeObserver(lay).observe(main); document.fonts.ready.then(lay);
}

/* ---------- workshops ---------- */
const hands = $$('.hands button');
hands.forEach(b => ['pointerenter', 'focus', 'click'].forEach(n => b.addEventListener(n, () => hands.forEach(o => o.setAttribute('aria-expanded', o === b)))));
const letter = $('form.letter');
if (letter) letter.addEventListener('submit', e => {
  e.preventDefault();
  const v = n => letter.elements[n].value.trim(), place = v('place');
  const body = `Hello IFC,\n\nI am ${v('who')}${place ? ' in ' + place : ''} and I would like to ${v('what')}.\n\n`;
  location.href = `mailto:info@opolis.in?subject=${encodeURIComponent('I would like to ' + v('what'))}&body=${encodeURIComponent(body)}`;
});

/* ---------- programs: photo strips you can throw ---------- */
$$('.strip').forEach(st => {
  let d = null, v = 0, moved = false;
  st.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !e.button) { d = { x: e.clientX, s: st.scrollLeft }; v = 0; moved = false; } });
  addEventListener('pointermove', e => { if (!d) return; const to = d.s - (e.clientX - d.x); if (Math.abs(e.clientX - d.x) > 5) { moved = true; st.classList.add('drag'); } v = to - st.scrollLeft; st.scrollLeft = to; });
  addEventListener('pointerup', () => { if (!d) return; d = null; st.classList.remove('drag'); if (!calm) (function roll() { if (d || Math.abs(v) < .5) return; st.scrollLeft += v; v *= .94; requestAnimationFrame(roll); })(); });
  st.addEventListener('dragstart', e => e.preventDefault());
  $$('button', st).forEach(b => b.addEventListener('click', e => { if (moved && e.detail) { moved = false; return; } view(b); }));
});

/* ---------- a canvas that only runs while it is on screen and has something to do ---------- */
function stage(cv, draw) {
  const c = cv.getContext('2d'), s = { w: 0, h: 0, x: 0, y: 0, tx: 0, ty: 0, inside: false, busy: 0 }; let raf = 0, vis = false, first = true;
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); s.w = cv.clientWidth; s.h = cv.clientHeight; cv.width = s.w * d; cv.height = s.h * d; c.setTransform(d, 0, 0, d, 0, 0); if (first) { s.x = s.tx = s.w * .5; s.y = s.ty = s.h * .45; } s.wake(); };
  const loop = t => { raf = 0; s.x += (s.tx - s.x) * .12; s.y += (s.ty - s.y) * .12; c.clearRect(0, 0, s.w, s.h); const more = draw(c, s, t); if (vis && (more || t < s.busy || Math.hypot(s.tx - s.x, s.ty - s.y) > .3)) s.wake(); };
  s.wake = () => { if (!raf) raf = requestAnimationFrame(loop); };
  s.at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointermove', e => { [s.tx, s.ty] = s.at(e); s.inside = true; first = false; s.busy = performance.now() + 1500; s.wake(); });
  cv.addEventListener('pointerleave', () => { s.inside = false; s.busy = performance.now() + 2500; s.wake(); });
  new IntersectionObserver(es => {
    vis = es[0].isIntersecting; if (!vis) return; s.wake();
    if (first && !calm) { first = false; const t0 = performance.now(); s.busy = t0 + 4200; // a short sweep shows that it responds
      (function sweep(t) { const k = (t - t0) / 3600; if (k > 1 || s.inside) return; s.tx = s.w * (.5 + .34 * Math.sin(k * 6.28)); s.ty = s.h * (.45 + .2 * Math.sin(k * 12.56)); requestAnimationFrame(sweep); })(t0); }
  }, { threshold: .3 }).observe(cv);
  new ResizeObserver(size).observe(cv); return s;
}

/* ---------- programs: four strings ---------- */
const strings = $('.strings canvas');
if (strings) {
  const S = [207.7, 277.2, 277.9, 138.6].map((f, i) => ({ f, a: 0, at: .5, t: 0, k: [.055, .062, .064, .042][i] })); let audio = null, on = false, buf = [], py = null;
  const sound = () => { // plucked-string model, one short sample per string
    if (!audio) { audio = new (window.AudioContext || webkitAudioContext)(); const sr = audio.sampleRate;
      buf = S.map(s => { const N = Math.round(sr / s.f), b = audio.createBuffer(1, sr * 5, sr), o = b.getChannelData(0); for (let i = 0; i < N; i++) o[i] = Math.random() * 2 - 1; for (let i = N; i < o.length; i++) o[i] = .4985 * (o[i - N] + o[i - N + 1]); return b; }); }
    audio.resume(); };
  const pluck = (i, force, at) => { const s = S[i]; s.a = clamp(force, 5, 26); s.at = at; s.t = performance.now(); st.busy = s.t + 3500; st.wake();
    if (on) { const n = audio.createBufferSource(), g = audio.createGain(); n.buffer = buf[i]; g.gain.value = s.a / 26 * .32; n.connect(g).connect(audio.destination); n.start(); } };
  const yOf = i => st.h * (.2 + i * .2);
  const st = stage(strings, (c, s, t) => {
    let any = false; c.strokeStyle = '#000';
    S.forEach((q, i) => {
      const age = (t - q.t) / 1000, A = q.a * Math.exp(-age * 1.5); if (A > .15) any = true;
      c.lineWidth = [1.2, 1.6, 1.6, 2.6][i]; c.beginPath();
      for (let x = 0; x <= s.w; x += 8) { const u = x / s.w, tri = u < q.at ? u / q.at : (1 - u) / (1 - q.at); const shape = Math.sin(Math.PI * u) * .7 + tri * .3 * Math.exp(-age * 3); const y = yOf(i) + (A > .15 ? A * shape * Math.sin((t - q.t) * q.k + u * 2) + A * .3 * Math.sin(u * 9.42) * Math.cos((t - q.t) * q.k * 1.9) : 0); x ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke();
    }); return any;
  });
  strings.addEventListener('pointermove', e => { const [x, y] = st.at(e); if (py !== null) S.forEach((s, i) => { const Y = yOf(i); if ((py - Y) * (y - Y) <= 0 && py !== y) pluck(i, Math.abs(y - py) * 1.6 + 5, clamp(x / st.w, .06, .94)); }); py = y; });
  strings.addEventListener('pointerleave', () => py = null);
  strings.addEventListener('pointerdown', e => { const [x, y] = st.at(e); let n = 0; S.forEach((s, i) => { if (Math.abs(yOf(i) - y) < Math.abs(yOf(n) - y)) n = i; }); pluck(n, 20, clamp(x / st.w, .06, .94)); });
  const tog = $('#sound'), set = v => { on = v; if (v) sound(); tog.setAttribute('aria-pressed', v); tog.textContent = v ? 'Sound is on' : 'Sound is off'; };
  tog.addEventListener('click', () => set(!on));
  $('#play').addEventListener('click', () => { set(true); [0, 1, 2, 3].forEach(i => setTimeout(() => pluck(i, 20, .4), i * 620)); });
}
