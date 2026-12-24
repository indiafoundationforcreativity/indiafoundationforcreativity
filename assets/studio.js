/* The art studio: crayons, plus two themes from the Art Exploration Challenge that draw themselves */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const PAINT = ['#c8281e', '#1f55a8', '#f0b400', '#2c8a3d', '#7a3d9c', '#e2559a', '#e8731a'];

const cv = $('.studio canvas'), c = cv.getContext('2d', { willReadFrequently: true });
let colour = PAINT[4], tool = 'flower', last = null, queue = [], undo = [], used = false;
const d = Math.min(devicePixelRatio || 1, 2);
let U = 1; // drawing scale
const wide = () => cv.clientWidth / U, high = () => cv.clientHeight / U;
const paper = () => { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); };
function size() {
  const w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (w === cv.width && h === cv.height) return;
  const keep = document.createElement('canvas'); keep.width = cv.width; keep.height = cv.height; if (used) keep.getContext('2d').drawImage(cv, 0, 0);
  const was = U; U = clamp(Math.min(cv.clientWidth / 900, cv.clientHeight / 330), 1, 3); const k = U / was;
  cv.width = w; cv.height = h; paper(); if (used) c.drawImage(keep, 0, h - keep.height * k, keep.width * k, keep.height * k); undo = [];
}
// Waxy grain: scattered flecks along a segment
function crayon([x0, y0, x1, y1, col, r]) {
  c.setTransform(d * U, 0, 0, d * U, 0, 0); c.fillStyle = col; const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2.5) || 1, m = Math.ceil(r * 2.4);
  for (let s = 0; s <= n; s++) for (let k = 0; k < m; k++) { const a = Math.random() * 6.283, q = Math.sqrt(Math.random()) * r; c.fillRect(x0 + (x1 - x0) * s / n + Math.cos(a) * q, y0 + (y1 - y0) * s / n + Math.sin(a) * q, 1.4, 1.4); }
}
const rand = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
const poly = (pts, col, r) => pts.slice(1).map((p, i) => [...pts[i], ...p, col, r]);
const blob = (x, y, rx, ry, n = 26, w = .05) => Array.from({ length: n + 2 }, (_, i) => { const a = i / n * 6.283 - 1.5, k = 1 + Math.sin(a * 3 + rx) * w; return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; });
// Back-and-forth scribble that fills an ellipse, the way a child colours in
const fill = (x, y, rx, ry, rot, col, r, gap) => { const out = [], C = Math.cos(rot), S = Math.sin(rot); let flip = 1; for (let u = -rx; u <= rx; u += gap) { const h = ry * Math.sqrt(Math.max(0, 1 - u * u / rx / rx)) * flip; out.push([x + u * C - h * S, y + u * S + h * C]); flip *= -1; } return poly(out, col, r); };

function flower(x, y) {
  const h = high(), z = rand(.75, 1.25) * clamp(wide() / 900, .6, 1), bend = rand(-50, 50), stem = [];
  for (let i = 0; i <= 26; i++) { const t = i / 26; stem.push([x + Math.sin(t * 3.1) * bend * (1 - t * .1) * (1 - t) * 1.5, h + (y - h) * t]); }
  const green = pick(['#2c8a3d', '#1f6f5c', '#5a9a2f', '#1f55a8']), out = poly(stem, green, 3.6);
  [9, 15].forEach((k, i) => { const [lx, ly] = stem[k], s = i ? 1 : -1; if (h - y > 130) out.push(...fill(lx + s * 24 * z, ly - 9, 24 * z, 9 * z, -s * .45, green, 3, 5)); });
  const n = Math.round(rand(5, 10)), R = 46 * z, second = pick(PAINT.filter(p => p !== colour)), turn = rand(0, 1);
  for (let i = 0; i < n; i++) { const a = turn + i / n * 6.283; out.push(...fill(x + Math.cos(a) * R, y + Math.sin(a) * R, R * .62, R * (n > 7 ? .3 : .42), a, i % 2 && n % 2 === 0 ? second : colour, 3.6, 5)); }
  out.push(...fill(x, y, R * .42, R * .42, .6, colour === '#f0b400' ? '#c8281e' : '#f0b400', 4, 5)); return out;
}
function person(x, y) {
  const z = rand(.8, 1.2) * clamp(wide() / 900, .6, 1), rx = 62 * z, ry = rand(70, 92) * z, skin = pick(['#f0b98a', '#c98a5b', '#8a5a3a', '#e8a070', colour]), hair = pick(['#212529', '#5a3420', colour, '#7a3d9c']), ink = '#212529';
  const out = fill(x, y, rx, ry, rand(-.2, .2), skin, 5, 6);
  out.push(...poly(blob(x, y, rx, ry), ink, 2.2));
  const style = Math.random(); for (let i = 0; i < 24; i++) { const a = -3.05 + i / 23 * 2.95, l = style < .4 ? rand(12, 24) : 10, x0 = x + Math.cos(a) * rx, y0 = y + Math.sin(a) * ry; out.push([x0, y0, x0 + Math.cos(a) * l * z, style > .75 && Math.abs(Math.cos(a)) > .7 ? y0 + rand(70, 100) * z : y0 + Math.sin(a) * l * z, hair, 5]); }
  [-1, 1].forEach(s => { out.push(...poly(blob(x + s * 23 * z, y - 14 * z, 11 * z, 9 * z, 12), ink, 1.6)); out.push(...fill(x + s * 23 * z, y - 13 * z, 5 * z, 5 * z, 0, pick([ink, '#1f55a8', '#2c8a3d']), 2.2, 3)); out.push([x + s * 14 * z, y - 32 * z, x + s * 32 * z, y - (32 + rand(-4, 6)) * z, ink, 2]); });
  out.push(...poly([[x, y - 4 * z], [x + 7 * z, y + 15 * z], [x - 4 * z, y + 16 * z]], ink, 1.6));
  out.push(...poly(Array.from({ length: 10 }, (_, i) => { const u = i / 9 * 2 - 1; return [x + u * 27 * z, y + (48 - u * u * 18) * z]; }), '#c8281e', 3.4));
  [-1, 1].forEach(s => out.push(...fill(x + s * 38 * z, y + 18 * z, 9 * z, 7 * z, 0, '#e2559a', 2.4, 4))); return out;
}
let raf = 0;
const run = () => { raf = 0; queue = queue.filter(q => { q.splice(0, calm ? q.length : Math.max(3, Math.ceil(q.total / 75))).forEach(crayon); return q.length; }); if (queue.length) raf = requestAnimationFrame(run); };
const grow = list => { list.total = list.length; queue.push(list); if (!raf) raf = requestAnimationFrame(run); };
const finish = () => { queue.forEach(q => q.forEach(crayon)); queue = []; };
const save = () => { finish(); undo.push(c.getImageData(0, 0, cv.width, cv.height)); if (undo.length > 8) undo.shift(); };
const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / U, (e.clientY - r.top) / U]; };
const wax = () => colour === '#ffffff' ? 16 : 7;
cv.addEventListener('pointerdown', e => {
  if (e.button || tool !== 'crayon') return; save(); used = true; const p = at(e);
  cv.setPointerCapture(e.pointerId); last = p; crayon([...p, ...p, colour, wax()]);
});
cv.addEventListener('click', e => { if (tool === 'crayon') return; save(); used = true; grow((tool === 'flower' ? flower : person)(...at(e))); });
cv.addEventListener('pointermove', e => { if (!last) return; (e.getCoalescedEvents?.() || [e]).forEach(v => { const p = at(v); crayon([...last, ...p, colour, wax()]); last = p; }); });
['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => last = null));
const group = (sel, fn) => { const all = $$(sel); all.forEach(b => b.addEventListener('click', () => { fn(b); all.forEach(o => o.setAttribute('aria-pressed', o === b)); })); };
group('.dot', b => { colour = b.dataset.c; if (colour === '#ffffff') $('[data-tool=crayon]').click(); }); group('[data-tool]', b => { tool = b.dataset.tool; cv.style.touchAction = tool === 'crayon' ? 'none' : 'pan-y'; });
$('#undo').addEventListener('click', () => { queue = []; const u = undo.pop(); if (u) c.putImageData(u, 0, 0); });
$('#clear').addEventListener('click', () => { save(); paper(); });
$('#save').addEventListener('click', () => { finish(); const a = document.createElement('a'); a.download = 'my-ifc-artwork.png'; a.href = cv.toDataURL(); a.click(); });
size(); new ResizeObserver(size).observe(cv);
// A few flowers are already growing when the paper scrolls into view
new IntersectionObserver((es, ob) => { if (!es[0].isIntersecting) return; ob.disconnect(); if (used) return; used = true; const w = wide(), h = high();
  [[.14, .5, 0], [.3, .3, 5], [.84, .42, 4]].forEach(([x, y, k], i) => setTimeout(() => { const now = colour; colour = PAINT[k]; grow(flower(w * x, h * y)); colour = now; }, i * 450)); }, { threshold: .4 }).observe(cv);
})();
