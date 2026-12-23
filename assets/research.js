/* Three questions from the Mentorship Camp, as line drawings that answer back */

// 1. Lines at rest until something catches the eye
stage($('#q1'), (c, s, t) => {
  const n = 30, R = Math.min(s.w, s.h) * .62, wave = calm ? 0 : t * .004;
  for (let i = 0; i < n; i++) {
    const y0 = s.h * (.05 + .9 * i / (n - 1)), g = c.createRadialGradient(s.x, s.y, 0, s.x, s.y, R), col = PAINT[i % PAINT.length];
    g.addColorStop(0, col); g.addColorStop(.55, col); g.addColorStop(1, '#212529');
    c.strokeStyle = g; const near = Math.exp(-Math.pow((y0 - s.y) / (R * .5), 2)); c.lineWidth = 1.1 + near * 3.2; c.beginPath();
    for (let x = 0; x <= s.w; x += 6) {
      const d = Math.hypot(x - s.x, y0 - s.y), k = Math.exp(-(d * d) / (R * R * .22));
      const y = y0 + k * (Math.sin(d * .055 - wave) * 20 + (y0 - s.y) * .45);
      x ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.stroke();
  }
  return s.inside && !calm;
});

// 2. A room in one-point perspective: proportions change, and so does what gets made in it
const ROOMS = [{ w: 3.2, h: 2.1, d: 3, a: 1 }, { w: 5.4, h: 3, d: 6, a: 3 }, { w: 4.2, h: 6.4, d: 5, a: 4 }, { w: 10, h: 4.6, d: 12, a: 7 }];
let room = 1; const R = { ...ROOMS[1] };
const rs = stage($('#q2'), (c, s) => {
  let moving = false; const to = ROOMS[room];
  for (const k in R) { const e = to[k] - R[k]; R[k] = calm ? to[k] : R[k] + e * .07; if (Math.abs(e) > .004) moving = true; }
  const z0 = 1.5, z1 = z0 + R.d, f = s.h * Math.min(.95, .62 * z1 / R.h), cx = (s.x / s.w - .5) * R.w * .7, cy = R.h * (.72 - s.y / s.h * .5);
  const vx = s.w / 2 + (s.x - s.w / 2) * .25, vy = s.h * .5 + (s.y - s.h * .5) * .15;
  const p = (x, y, z) => [vx + (x - cx) / z * f, vy - (y - cy) / z * f];
  const line = (a, b) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); };
  const quad = (q, fill) => { c.beginPath(); q.forEach((k, i) => i ? c.lineTo(...k) : c.moveTo(...k)); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } c.stroke(); };
  const L = -R.w / 2, Rr = R.w / 2;
  c.strokeStyle = '#c4c8cd'; c.lineWidth = 1;
  for (let x = Math.ceil(L); x < Rr; x++) line(p(x, 0, z0 * .55), p(x, 0, z1));
  for (let z = z1; z > z0 * .55; z -= 1) line(p(L, 0, z), p(Rr, 0, z));
  c.strokeStyle = '#000'; c.lineWidth = 1.8;
  quad([p(L, 0, z1), p(Rr, 0, z1), p(Rr, R.h, z1), p(L, R.h, z1)]);
  [[L, 0], [Rr, 0], [L, R.h], [Rr, R.h]].forEach(([x, y]) => line(p(x, y, z1), p(x, y, z0 * .55)));
  // pictures: more room, more of them, and bolder
  const a = R.a, mid = Math.min(1.55, R.h * .55); c.lineWidth = 3;
  for (let i = 0; i < Math.ceil(a - .05); i++) {
    const g = clamp(a - i, 0, 1), side = i % 3, m = Math.floor(i / 3), hh = Math.min(.85, R.h * .24) * g * (1 + clamp(R.h - 3, 0, 1) * .25), col = PAINT[i % PAINT.length], y0 = mid + clamp(R.h - 3, 0, 3.4) * .45;
    if (side === 0) { const n = Math.ceil(a / 3), x = (m - (n - 1) / 2) * 2.3; quad([p(x - hh * .8, y0 - hh, z1), p(x + hh * .8, y0 - hh, z1), p(x + hh * .8, y0 + hh, z1), p(x - hh * .8, y0 + hh, z1)], col); }
    else { const X = side === 1 ? L : Rr, z = z1 - R.d * (.25 + m * .28); quad([p(X, y0 - hh, z - hh), p(X, y0 - hh, z + hh), p(X, y0 + hh, z + hh), p(X, y0 + hh, z - hh)], col); }
  }
  // someone to give it scale
  const z = z1 - R.d * .3, b = p(.7, 0, z), h = p(.7, 1.45, z), u = (b[1] - h[1]) / 1.45; c.lineWidth = 2; c.fillStyle = '#000';
  c.beginPath(); c.arc(h[0], h[1] - u * .06, u * .12, 0, 7); c.fill();
  c.beginPath(); c.moveTo(h[0] - u * .17, h[1] + u * .12); c.quadraticCurveTo(h[0], h[1] + u * .02, h[0] + u * .17, h[1] + u * .12); c.lineTo(h[0] + u * .1, b[1]); c.lineTo(h[0] - u * .1, b[1]); c.fill();
  return moving;
});
const next = () => { room = (room + 1) % ROOMS.length; rs.wake(); };
$('#q2').addEventListener('click', next); $('#room').addEventListener('click', next);

// 3. Pull one line and the other follows
const N = 90, A = new Float32Array(N), B = new Float32Array(N);
for (let i = 0; i < N; i++) A[i] = B[i] = Math.sin(i * .11) * .35 + Math.sin(i * .27 + 1) * .16;
stage($('#q3'), (c, s) => {
  const amp = s.h * .2, ya = s.h * .3, yb = s.h * .66; let stir = 0;
  const pull = (T, y0) => { for (let i = 0; i < N; i++) { const g = Math.exp(-Math.pow((i / (N - 1) - s.x / s.w) / .075, 2)); T[i] += (clamp((s.y - y0) / amp, -1.15, 1.15) - T[i]) * g * .14; } };
  const follow = (T, F) => { for (let i = 0; i < N; i++) { const m = (F[Math.max(0, i - 3)] + F[i] + F[Math.min(N - 1, i + 3)]) / 3, d = (m - T[i]) * .035; T[i] += d; stir = Math.max(stir, Math.abs(d)); } };
  const top = s.y < (ya + yb) / 2; if (s.inside || performance.now() < s.busy - 600) pull(top ? A : B, top ? ya : yb); top ? follow(B, A) : follow(A, B);
  const curve = (T, y0, off = 0, k = 1) => { c.beginPath(); for (let i = 0; i < N; i++) { const x = i / (N - 1) * s.w, y = y0 + T[i] * amp * k + off; i ? c.lineTo(x, y) : c.moveTo(x, y); } };
  c.lineCap = 'round'; c.lineJoin = 'round';
  PAINT.slice(0, 5).forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 9; curve(A, ya, (i - 2) * 8.5, 1 - i * .03); c.stroke(); });
  c.strokeStyle = '#000'; for (let i = 0; i < 9; i++) { c.lineWidth = i ? 1.1 : 2.6; curve(B, yb, i * s.h * .036, 1 - i * .1); c.stroke(); }
  return s.inside || stir > .0004;
});
