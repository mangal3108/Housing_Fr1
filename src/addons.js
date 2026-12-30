// Features on the real patio photo: build animation, finish picker, day/evening, estimate, leaf sweep, send preview.

/* ===== SAMPLE PRICES. Replace with the owner's real numbers before launch. [low, high] in dollars ===== */
export const RATES = {
  perSqFt: { blue: [22, 30], raven: [23, 31], limestone: [25, 34] },
  extras: { wall: [2800, 4600], fire: [1400, 2600], beds: [900, 1900] },
};

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const wait = ms => new Promise(r => setTimeout(r, ms));
const src = n => `assets/img/patio-${n}.webp`;
const cache = {};
const load = n => cache[n] ??= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src(n); });

/* the patio floor as a flat plane, mapped into the photo */
const H = [.41096305, -.20840474, 372.67448, -.00635166, .08865289, 432.737533, -1.34001e-5, -2.4822668e-4, 1];
const toPhoto = (u, v) => { const w = H[6] * u + H[7] * v + H[8]; return [(H[0] * u + H[1] * v + H[2]) / w, (H[3] * u + H[4] * v + H[5]) / w]; };
const CELLS = (() => {
  const q = 46, out = []; // diamonds, like the 45 degree pattern in the photo
  for (let r = 0; r < 44; r++) for (let c = 0; c < 20; c++) {
    const u = 170 + c * q * 2 + (r % 2 ? q : 0), v = 190 + r * q; if (v > 1420 && (u < 780 || u > 1330)) continue;
    out.push({ p: [[u, v - q], [u + q, v], [u, v + q], [u - q, v]].map(a => toPhoto(...a)), t: r / 44 * .86 + ((r * 7 + c * 13) % 17) / 17 * .06 + Math.abs(c - 9) / 9 * .05 });
  }
  return out;
})();
const quad = (g, p, dy = 0) => { g.moveTo(p[0][0], p[0][1] + dy); for (let i = 1; i < 4; i++) g.lineTo(p[i][0], p[i][1] + dy); g.closePath(); };

export class Patio {
  constructor(canvas) { this.c = canvas; canvas.width = 1440; canvas.height = 1080; this.g = canvas.getContext('2d'); this.run = 0; this.now = null; }
  async show(name, ms = 600) {
    const id = ++this.run, to = await load(name); if (id !== this.run) return false; const from = this.now;
    if (!from || calm || !ms) { this.g.drawImage(to, 0, 0); this.now = to; return true; }
    return this.anim(id, ms, k => { this.g.drawImage(from, 0, 0); this.g.globalAlpha = k; this.g.drawImage(to, 0, 0); this.g.globalAlpha = 1; }, to);
  }
  anim(id, ms, draw, to) {
    return new Promise(ok => { const t0 = performance.now(); const f = () => { if (id !== this.run) return ok(false); const k = clamp((performance.now() - t0) / ms); draw(k); if (k < 1) return requestAnimationFrame(f); this.now = to; this.g.drawImage(to, 0, 0); ok(true); }; f(); });
  }
  async lay(name, ms, drop = 0) { // new surface arrives piece by piece, from the house outward
    const id = this.run, to = await load(name), from = this.now; if (id !== this.run) return false; const g = this.g, W = .07;
    return this.anim(id, ms, k => {
      const p = k * (1 + W); g.drawImage(from, 0, 0); g.save(); g.beginPath(); const fresh = [];
      for (const c of CELLS) { const a = (p - c.t) / W; if (a >= 1) quad(g, c.p); else if (a > 0) fresh.push([c, a]); }
      g.clip(); g.drawImage(to, 0, 0); g.restore();
      for (const [c, a] of fresh) { const dy = -drop * (1 - a) ** 2; g.save(); g.globalAlpha = Math.min(1, a * 2); g.beginPath(); quad(g, c.p, dy); g.clip(); g.drawImage(to, 0, dy); g.restore(); }
    }, to);
  }
  async build(finish, onStage = () => { }) {
    const id = ++this.run; await Promise.all(['dirt', 'base', 'sand', finish].map(load)); if (id !== this.run) return false;
    this.now = await load('dirt'); this.g.drawImage(this.now, 0, 0); onStage(0); await wait(650);
    for (const [i, n, ms, d] of [[1, 'base', 950, 14], [2, 'sand', 800, 0], [3, finish, 1900, 46]]) { if (id !== this.run) return false; onStage(i); if (!await this.lay(n, ms, d)) return false; await wait(160); }
    return true;
  }
}

/* ---------- hero ---------- */
export function hero(showSlide, state) {
  const el = $('.hero'), p = new Patio($('#heroPatio')), chips = $$('.stages li'), day = $('#heroDay');
  const mark = i => chips.forEach((c, k) => c.classList.toggle('on', k <= i));
  const done = () => { if (!el.classList.contains('building')) return; el.classList.remove('building'); state.hold = false; };
  const intro = async () => {
    state.hold = true; showSlide(0); el.classList.add('building');
    const ok = await Promise.race([p.build('blue', mark), wait(12000)]).catch(() => 0); if (ok !== false) await wait(250); done();
  };
  const skip = () => { if (el.classList.contains('building')) { done(); p.show('blue', 300); } };
  let seen = false; try { seen = !!sessionStorage.ajSeen; sessionStorage.ajSeen = 1; } catch { }
  if (calm || seen || scrollY > 80) p.show('blue', 0); else { state.hold = true; el.classList.add('building'); load('dirt').then(i => { if (!p.now) { p.now = i; p.g.drawImage(i, 0, 0); } }, done); setTimeout(intro, 1500); }
  addEventListener('scroll', () => scrollY > 120 && skip(), { passive: true }); addEventListener('keydown', skip, { once: true }); $('.slides').parentElement.addEventListener('pointerdown', e => { if (!e.target.closest('a,button')) skip(); });
  $('#replay').onclick = () => { setNight(false, false); intro(); };
  const setNight = (n, draw = true) => { skip(); el.classList.toggle('night', n); $$('button', day).forEach((b, i) => b.setAttribute('aria-pressed', !!i === n)); state.hold = n; if (draw) { showSlide(0); p.show(n ? 'blue-night' : 'blue', 900); } };
  $$('button', day).forEach((b, i) => b.onclick = () => setNight(!!i));
}

/* ---------- designer ---------- */
export const FIN = { blue: 'Oceanic Blue', raven: 'Raven', limestone: 'Limestone' };
const EX = { wall: ['Garden wall', 'Three courses of stone'], fire: ['Fire pit', 'Round, set into the patio'], beds: ['Planting beds', 'Shrubs and fresh mulch'] };
export const D = { fin: 'blue', w: 14, l: 10, ex: [], night: false };
const subs = []; export const onDesign = f => { subs.push(f); f(); };
export const money = n => '$' + Math.round(n).toLocaleString('en-US');
export const price = () => [0, 1].map(i => Math.round((D.w * D.l * RATES.perSqFt[D.fin][i] + D.ex.reduce((s, e) => s + RATES.extras[e][i], 0)) / 50) * 50);
export const words = () => `${D.w} × ${D.l} ft patio in ${FIN[D.fin]}` + (D.ex.length ? ', plus ' + D.ex.map(e => EX[e][0].toLowerCase()).join(', ') : '');

export function designer() {
  const p = new Patio($('#dPhoto')), badge = $('#dBadge'), stages = ['Dug out', 'Stone base', 'Bedding sand', 'Pavers going down'];
  const name = () => D.fin + (D.night ? '-night' : ''); let shown = [0, 0], tick = 0;
  const label = () => badge.textContent = FIN[D.fin] + (D.fin === 'blue' ? ' · the real job' : ' · color preview');
  const roll = to => { const id = ++tick, from = shown, t0 = performance.now(); const f = () => { if (id !== tick) return; const k = calm ? 1 : clamp((performance.now() - t0) / 500), e = 1 - (1 - k) ** 3; shown = from.map((v, i) => v + (to[i] - v) * e); $('#dPrice').textContent = `${money(Math.round(shown[0] / 50) * 50)} – ${money(Math.round(shown[1] / 50) * 50)}`; if (k < 1) requestAnimationFrame(f); }; f(); };
  const plan = () => {
    const s = 11, w = D.w * s, h = D.l * s * .72, x = 170 - w / 2, y = 34; let j = '';
    for (let i = 1; i < D.l / 2; i++) j += `M${x + 5} ${y + i * h / (D.l / 2)}h${w - 10}`;
    $('#dPlan').innerHTML = `<rect class="hs" x="30" y="6" width="280" height="22" rx="4"/><text class="ht" x="170" y="21" text-anchor="middle">House</text><rect class="pt" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/><path class="jt" d="${j}"/><rect class="lb" x="126" y="${y + h / 2 - 14}" width="88" height="28" rx="14"/><text x="170" y="${y + h / 2 + 5}" text-anchor="middle">${D.w * D.l} sq ft</text><text class="dm" x="170" y="${y + h + 20}" text-anchor="middle">${D.w} ft wide</text><text class="dm" x="${x + w + 8}" y="${y + h / 2 + 5}">${D.l} ft</text>`;
  };
  const sync = () => {
    $$('#dFin button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === D.fin)); $$('#dSize button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.w === D.w)); $$('#dEx input').forEach(i => i.checked = D.ex.includes(i.value));
    $('#dLen').textContent = D.l + ' ft'; $('#dLess').disabled = D.l <= 8; $('#dMore').disabled = D.l >= 24; plan(); roll(price()); subs.forEach(f => f());
  };
  $('#dEx').innerHTML = Object.entries(EX).map(([k, [n, d]]) => `<label><input type="checkbox" value="${k}"><span class="tick"></span><span><b>${n}</b><small>${d}</small></span><i>+${money(RATES.extras[k][0])}</i></label>`).join('');
  $$('#dFin button').forEach(b => b.onclick = () => { D.fin = b.dataset.f; label(); p.show(name(), 650); sync(); });
  $$('#dSize button').forEach(b => b.onclick = () => { D.w = +b.dataset.w; D.l = +b.dataset.l; sync(); });
  $('#dLess').onclick = () => { D.l = Math.max(8, D.l - 1); sync(); }; $('#dMore').onclick = () => { D.l = Math.min(24, D.l + 1); sync(); };
  $$('#dEx input').forEach(i => i.onchange = () => { D.ex = $$('#dEx input:checked').map(x => x.value); sync(); });
  const nb = $$('#dDay button'), setN = n => { D.night = n; nb.forEach((b, i) => b.setAttribute('aria-pressed', !!i === n)); };
  nb.forEach((b, i) => b.onclick = () => { setN(!!i); label(); p.show(name(), 800); });
  $('#dBuild').onclick = async () => { setN(false); if (await p.build(D.fin, i => badge.textContent = stages[i])) label(); };
  const io = new IntersectionObserver(e => { if (!e[0].isIntersecting) return; io.disconnect(); p.show(name(), 0); }, { rootMargin: '500px' }); io.observe($('#dPhoto')); label(); sync();
}

/* ---------- send ---------- */
export function send() {
  const f = $('#sendForm'), nm = $('#sName'), ph = $('#sPhone'), err = $('#sErr'), box = $('#office'), TEL = '+17327625424';
  const esc = s => s.replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  const draw = () => {
    const [a, b] = price(), n = nm.value.trim();
    $('#oImg').src = src(D.fin); $('#oImg').alt = `Patio in ${FIN[D.fin]}`; $('#oFin').textContent = FIN[D.fin]; $('#oName').textContent = n || 'Your name'; $('#oAv').textContent = (n[0] || '?').toUpperCase(); $('#oPhone').textContent = ph.value.trim() || 'Your phone number';
    $('#oRows').innerHTML = [['Paver', FIN[D.fin]], ['Size', `${D.w} × ${D.l} ft, ${D.w * D.l} sq ft`], ['Extras', D.ex.map(e => EX[e][0]).join(', ') || 'None']].map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join(''); $('#oPrice').textContent = `${money(a)} – ${money(b)}`;
    $('#mImg').src = src(D.fin); $('#mText').innerHTML = `Hi ${esc(n.split(' ')[0]) || 'there'}, this is All Jersey Landscaping. We got your ${esc(words())}. When can we come and measure?`;
    $('#sText').href = `sms:${TEL}?&body=` + encodeURIComponent(`Hi, I'm ${n || '...'}. I designed a ${words()} on your website. The sample range was ${money(a)} to ${money(b)}. Can you come and measure?`);
  };
  nm.oninput = ph.oninput = () => { err.textContent = ''; draw(); };
  f.onsubmit = e => {
    e.preventDefault(); const bad = !nm.value.trim() ? [nm, 'Add your name so we know who to ask for.'] : ph.value.replace(/\D/g, '').length < 10 ? [ph, 'Add a 10-digit phone number.'] : null;
    if (bad) { err.textContent = bad[1]; bad[0].focus(); return; } draw(); $('#send').classList.add('sent'); $('#sOk').focus({ preventScroll: true }); if (innerWidth < 1020) box.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
  };
  $('#sBack').onclick = () => { $('#send').classList.remove('sent'); nm.focus({ preventScroll: true }); }; onDesign(draw);
}

/* ---------- sweep the leaves ---------- */
export function sweep() {
  const box = $('#sweep'), c = $('canvas', box), g = c.getContext('2d'), out = $('#swPct'); let W, Hh, L = [], live = false, px = null, py, done = false;
  const cols = ['#c9702a', '#a94f1d', '#dda036', '#8d5a2c', '#b8391f', '#e0b84c'];
  const sprites = cols.map((col, i) => {
    const s = document.createElement('canvas'); s.width = s.height = 64; const x = s.getContext('2d'); x.translate(32, 32); x.fillStyle = col; x.beginPath();
    if (i % 2) { x.moveTo(0, -26); x.bezierCurveTo(20, -14, 18, 12, 0, 24); x.bezierCurveTo(-18, 12, -20, -14, 0, -26); } // oval leaf
    else for (let k = 0; k <= 10; k++) { const a = -Math.PI / 2 + k / 10 * Math.PI * 2, r = k % 2 ? 11 : 27; x[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } // maple
    x.fill(); const gr = x.createLinearGradient(-20, -20, 20, 20); gr.addColorStop(0, 'rgba(255,255,255,.28)'); gr.addColorStop(1, 'rgba(0,0,0,.3)'); x.fillStyle = gr; x.fill();
    x.strokeStyle = 'rgba(60,25,5,.55)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(0, -20); x.lineTo(0, 31); for (let k = -1; k < 2; k++) { x.moveTo(0, k * 8 + 6); x.lineTo(11, k * 8 - 3); x.moveTo(0, k * 8 + 6); x.lineTo(-11, k * 8 - 3); } x.stroke(); return s;
  });
  const reset = () => {
    W = c.width = box.clientWidth; Hh = c.height = box.clientHeight; const n = Math.round(clamp(W * Hh / 700, 260, 900)); done = false; box.classList.remove('clean');
    L = Array.from({ length: n }, () => { const d = Math.sqrt(Math.random()); let y; let x = Math.random() * W; const sm = innerWidth <= 680, k = sm ? W * 1.85 / 1800 : Math.max(W / 1800, Hh / 2400), ox = sm ? -.38 * W : (W - 1800 * k) * .5, oy = (Hh - 2400 * k) * (sm ? 1 : .93), top = Math.max(0, 1900 * k + oy); y = top + d * (Hh * 1.02 - top); const ix = (x - ox) / k, iy = (y - oy) / k; if (ix > 770 && ix < 1210 && iy < 2110) x = ix < 990 ? x - 440 * k : x + 440 * k; /* keep the sign clear */ return { x, y, s: (.16 + d * .42) * clamp(W / 1100, .6, 1), r: Math.random() * 6.3, i: Math.random() * 6 | 0, vx: 0, vy: 0, vr: 0, off: 0, f: .5 + Math.random() * .5 }; }).sort((a, b) => a.y - b.y); draw();
  };
  const draw = () => { g.clearRect(0, 0, W, Hh); for (const l of L) { if (l.off > 1) continue; g.save(); g.translate(l.x, l.y); g.globalAlpha = .28 * (1 - l.off); g.fillStyle = '#04150a'; g.beginPath(); g.ellipse(3, 5, 20 * l.s, 9 * l.s, 0, 0, 7); g.fill(); g.globalAlpha = 1 - l.off; g.rotate(l.r); g.scale(l.s, l.s * (.62 + .3 * Math.cos(l.r * 2 + l.off * 9))); g.drawImage(sprites[l.i], -32, -32); g.restore(); } };
  const push = (x, y, dx, dy, R) => { for (const l of L) { const ax = l.x - x, ay = l.y - y, q = Math.hypot(ax, ay * 1.5); if (q < R) { const k = (1 - q / R) * l.f; l.vx += (dx * .5 + ax / (q + 8) * 9) * k; l.vy += (dy * .3 + ay / (q + 8) * 5 - 3) * k; l.vr += (Math.random() - .5) * .6 * k; l.hit = 1; } } kick(); };
  const kick = () => { if (!live) { live = true; requestAnimationFrame(step); } };
  const step = () => {
    let m = 0, left = 0; for (const l of L) { if (l.off > 1) continue; if (l.hit) { l.x += l.vx; l.y += l.vy; l.r += l.vr; l.vx *= .94; l.vy = l.vy * .94 + .05; l.vr *= .96; l.off += .018; m = 1; } else left++; }
    draw(); const pc = Math.round(100 - left / L.length * 100); out.textContent = pc + '% clear'; if (pc >= 82 && !done) { done = true; box.classList.add('clean'); L.forEach(l => { if (!l.hit) { l.hit = 1; l.vx = 9 + Math.random() * 14; l.vy = -2 - Math.random() * 5; l.vr = .2; } }); m = 1; }
    live = !!m; if (m) requestAnimationFrame(step);
  };
  box.addEventListener('pointermove', e => { const b = c.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (px !== null) push(x, y, clamp(x - px, -40, 40), clamp(y - py, -30, 30), clamp(W * .085, 44, 105)); px = x; py = y; }); box.addEventListener('pointerleave', () => px = null);
  $('#swAll').onclick = () => { if (done) { reset(); out.textContent = '0% clear'; return; } for (const l of L) { l.hit = 1; l.vx = 8 + Math.random() * 16; l.vy = -3 - Math.random() * 5; l.vr = (Math.random() - .5) * .5; } kick(); };
  new MutationObserver(() => $('#swAll').textContent = box.classList.contains('clean') ? 'Drop them again' : 'Use the blower').observe(box, { attributes: true }); let w0 = 0; new ResizeObserver(() => { if (box.clientWidth !== w0) { w0 = box.clientWidth; reset(); out.textContent = '0% clear'; } }).observe(box);
}

/* ---------- phone tab bar ---------- */
export function tabbar() {
  const a = $$('.tabbar a'), t = a.map(x => $(x.getAttribute('href'))); let q = false;
  const f = () => { q = false; let k = 0; t.forEach((e, i) => { if (e.getBoundingClientRect().top < innerHeight * .5) k = i; }); a.forEach((x, i) => i === k ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current')); };
  addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(f); } }, { passive: true }); f();
}
