/* Inspire: lines that respond to the visitor */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const PAINT = ['#c8281e', '#1f55a8', '#f0b400', '#2c8a3d', '#7a3d9c', '#e2559a', '#e8731a'];

// A canvas that follows the pointer and only draws while it is needed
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

// Lines at rest until something catches the eye
stage($('#q1'), (c, s, t) => {
  const n = 30, R = Math.min(s.w, s.h) * .62, wave = calm ? 0 : t * .004, z = Math.max(1, s.h / 420);
  for (let i = 0; i < n; i++) {
    const y0 = s.h * (.14 + .72 * i / (n - 1)), g = c.createRadialGradient(s.x, s.y, 0, s.x, s.y, R), col = PAINT[i % PAINT.length];
    g.addColorStop(0, col); g.addColorStop(.55, col); g.addColorStop(1, '#212529');
    c.strokeStyle = g; const near = Math.exp(-Math.pow((y0 - s.y) / (R * .5), 2)); c.lineWidth = (1.1 + near * 3.2) * z; c.beginPath();
    for (let x = 0; x <= s.w; x += 6) {
      const d = Math.hypot(x - s.x, y0 - s.y), k = Math.exp(-(d * d) / (R * R * .22));
      const y = y0 + k * (Math.sin(d * .055 / z - wave) * 20 * z + (y0 - s.y) * .45);
      x ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.stroke();
  }
  return s.inside && !calm;
});
})();
