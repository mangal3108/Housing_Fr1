import { Yard, TIRED, clamp, seg, ease } from './scene.js';
import { hero, designer, send, sweep, tabbar, D, FIN as PAVER, onDesign } from './addons.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const IMG = 'assets/img/';

/* ---------- hero ---------- */
{
  const names = ['patio', 'front yard', 'driveway', 'fall cleanup'], imgs = $$('.slides > *'), ticks = $$('.ticks i'), swap = $('.swap'), state = { hold: false };
  let i = 0, since = performance.now(); ticks[0].classList.add('on');
  const show = n => {
    since = performance.now(); if (n === i) return; i = n;
    imgs.forEach((m, k) => m.classList.toggle('on', k === i)); ticks.forEach((m, k) => m.classList.toggle('on', k === i));
    const old = $$('em:not(.out)', swap), e = document.createElement('em'); e.textContent = names[i]; e.className = 'pre'; swap.append(e); e.offsetWidth;
    e.className = 'on'; old.forEach(o => { o.className = 'out'; setTimeout(() => o.remove(), 700); });
  };
  hero(show, state);
  if (!calm) setInterval(() => { if (document.hidden || state.hold) since = performance.now(); else if (performance.now() - since > 4200) show((i + 1) % names.length); }, 300);
}

/* ---------- ribbons ---------- */
[['a', ['Belmar', 'Monmouth County', 'Ocean County', 'Open 24 hours', 'Residential and commercial', 'Since 2016']], ['b', ['Paver patios', 'Garden walls', 'Mulching', 'Tree trimming', 'Fall cleanups', 'Sod and seed', 'Shrub removal', 'Decorative stone']]]
  .forEach(([k, w]) => { const h = w.map(x => `<span>${x}</span>`).join(''); $(`.rib.${k} div`).innerHTML = h.repeat(6); });

/* ---------- reveal + counters ---------- */
const count = el => { const n = +el.dataset.n, d = +el.dataset.d || 0; if (calm) return; const t0 = performance.now(); const f = t => { const k = clamp((t - t0) / 1300); el.textContent = (n * (1 - (1 - k) ** 3)).toFixed(d); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
$$('.block > h2, .block > .eyebrow, .acc, .planner, .calc, .types, .score, .slider, .qs, .dz, .sweep, .snd').forEach(e => e.classList.add('rise'));
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add('in'); $$('[data-n]', e.target).forEach(count); $$('.bars u', e.target).forEach(u => u.style.width = u.dataset.w); }), { threshold: .12 });

/* ---------- blueprints ---------- */
const L = (d, i, c = '') => `<path pathLength="1" class="${c}" style="--i:${i.toFixed(2)}" d="${d}"/>`;
const R = (x, y, w, h, i, c) => L(`M${x} ${y}h${w}v${h}h${-w}z`, i, c);
const O = (x, y, r, i, c) => L(`M${x - r} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0`, i, c);
function scallop(x, y, r, n) { let d = ''; for (let k = 0; k <= n; k++) { const a = k / n * 6.2832, px = (x + Math.cos(a) * r).toFixed(1), py = (y + Math.sin(a) * r).toFixed(1), q = (r * 3.6 / n).toFixed(1); d += k ? `A${q} ${q} 0 0 1 ${px} ${py}` : `M${px} ${py}`; } return d; }
const prints = [
  () => { // patio, plan view, herringbone
    let s = L('M40 92H560', 0) + L('M40 84H560', .05, 't') + R(250, 84, 100, 8, .2) + L('M300 84v8', .3) + R(90, 100, 420, 290, .25) + R(106, 116, 388, 258, .4);
    const u = 21.5; let k = 0, h = '';
    for (let r = 0; r < 12; r++) for (let c = -1; c < 19; c++) { // running herringbone from L-shaped strokes
      const x = 106 + c * u, y = 116 + r * u, m = ((c - r) % 4 + 4) % 4; if (x < 105) continue;
      const w = Math.min(u, 494 - x); if (w < 4) continue; const i = .5 + (r + c * .3) * .075;
      if (m !== 3) h += L(`M${x} ${y + u}h${w}`, i, 'k'); if (m !== 0 && x + u < 492) h += L(`M${x + u} ${y}v${u}`, i + .05, 'k'); k++;
    }
    return s + h + L('M90 418H510M90 411v14M510 411v14', 1, 't') + L('M538 100V390M531 100h14M531 390h14', 1, 't') + `<text x="300" y="442" text-anchor="middle">14 ft</text><text x="552" y="250">10 ft</text><text x="300" y="70" text-anchor="middle">Back door</text>`;
  },
  () => { // wall, front elevation
    let s = L('M30 330H570', 0) + L('M60 330V372H540V330', .15, 't'), i = .3;
    for (let c = 0; c < 3; c++) { let x = 70, k = c * 2; while (x < 530) { const w = Math.min([74, 52, 92, 62][k++ % 4], 530 - x); s += R(x, 288 - c * 42, w - 3, 39, i, 'k'); i += .055; x += w; } }
    s += R(60, 188, 480, 14, i);
    [[120, 34], [190, 24], [270, 42], [350, 26], [420, 36], [490, 26]].forEach(([x, r], n) => { s += L(`M${x} 188v${-r * .7}`, 1.4 + n * .08) + L(scallop(x, 188 - r * 1.35, r, 11), 1.5 + n * .08); });
    for (let x = 70; x < 540; x += 22) s += L(`M${x} 352l8 8`, .5, 't');
    return s + L('M578 188V330M571 188h14M571 330h14', 1.2, 't') + `<text x="562" y="262" text-anchor="end" fill-opacity="0"></text><text x="300" y="402" text-anchor="middle">Packed stone base below grade</text><text x="300" y="60" text-anchor="middle">Three courses, capped</text>`;
  },
  () => { // planting, plan view
    let s = L('M40 90H560', 0) + L('M40 82H560', .05, 't') + L('M60 98V300C60 380 150 396 220 352S360 300 420 338S540 372 540 280V98', .2) + L('M74 98V296C74 362 152 378 214 338S362 284 428 324S526 350 526 278V98', .35, 't');
    [[130, 170, 44, 14], [250, 160, 34, 12], [345, 170, 40, 13], [455, 168, 52, 16], [125, 285, 36, 12], [215, 265, 28, 10], [300, 252, 24, 9], [390, 262, 30, 11], [480, 280, 36, 12]].forEach(([x, y, r, n], k) => {
      const i = .6 + k * .13; s += L(scallop(x, y, r, n), i, k % 2 ? 'k' : '') + O(x, y, 3, i + .2, 'k'); for (let a = 0; a < 6; a++) { const t = a * 1.047; s += L(`M${x} ${y}L${(x + Math.cos(t) * r * .75).toFixed(1)} ${(y + Math.sin(t) * r * .75).toFixed(1)}`, i + .25, k % 2 ? 'k' : 't'); }
    });
    return s + `<text x="300" y="64" text-anchor="middle">Front of house</text><text x="300" y="424" text-anchor="middle">Tall at the back, low at the edge</text>`;
  }];
const TYPES = [
  { h: 'Paver patio', p: 'A flat, solid floor outside the back door. Pavers sit on a packed stone base and get locked in by a border.', f: [['Size shown', '10 × 14 ft'], ['Color', 'Oceanic Blue'], ['Border', 'Raven']], i: 'patio-hoa', a: 'New paver patio with a dark border outside a white house', c: 'The real 10 × 14 patio', o: '50% 72%' },
  { h: 'Garden wall', p: 'Stacked stone that holds a bed in place and gives the yard a clean edge. This one runs the length of the fence.', f: [['Stone', 'Limestone'], ['Height', 'Three courses'], ['Where', 'Long Branch']], i: 'wall', a: 'Low limestone garden wall along a wood fence', c: 'Garden wall, Long Branch', o: '50% 75%' },
  { h: 'Beds and planting', p: 'Fresh beds with a crisp edge, planted so something looks good in every season.', f: [['Cover', 'Mulch or stone'], ['Plants', 'Evergreens, annuals'], ['Care', 'Spring to fall']], i: 'planting-bed', a: 'Fresh black mulch bed with shrubs and flowers', c: 'Fresh mulch and shrubs', o: '50% 60%' }];
const slideThumb = (box, b) => { const t = $('.thumb', box); t.style.width = b.offsetWidth + 'px'; t.style.transform = `translateX(${b.offsetLeft}px)`; };
{
  const box = $('.tabs'), bs = $$('button', box);
  const show = k => {
    const t = TYPES[k], im = $('.side img');
    bs.forEach((b, i) => { b.setAttribute('aria-selected', i === k); b.tabIndex = i === k ? 0 : -1; }); $('#tp').setAttribute('aria-labelledby', 't' + k); slideThumb(box, bs[k]);
    $('#print').innerHTML = `<svg viewBox="0 0 600 460" role="img" aria-label="Line drawing: ${t.h}">${prints[k]()}</svg>`;
    $('.info h3').textContent = t.h; $('.info p').textContent = t.p; $('.info dl').innerHTML = t.f.map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('');
    im.src = IMG + t.i + '.jpg'; im.alt = t.a; im.style.objectPosition = t.o; $('.side figcaption').textContent = t.c;
    $$('.info > *, .side figure').forEach(e => { e.classList.remove('flash'); e.offsetWidth; e.classList.add('flash'); });
  };
  bs.forEach((b, k) => { b.onclick = () => show(k); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: 2 }[e.key]; if (d) { const n = (k + d) % 3; show(n); bs[n].focus(); } }; });
  show(0);
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { show(bs.findIndex(b => b.tabIndex === 0)); o.disconnect(); } }, { threshold: .3 }).observe($('#print'));
  const re = () => slideThumb(box, bs.find(b => b.tabIndex === 0)); addEventListener('resize', re); document.fonts?.ready.then(re);
}

/* ---------- reviews: short excerpts, wording as posted ---------- */
$('#bars').innerHTML = [['Paver patio', 11], ['Cleanliness', 9], ['Paver work', 8], ['Mulching', 8], ['Tree trimming', 7]].map(([n, v]) => `<li><span>${n}</span><i><u data-w="${v / 11 * 100}%"></u></i><b>${v}</b></li>`).join('');
{
  const rv = (n, w, q, t, c) => `<article class="rv"><header><span class="av" style="background:${c}">${n[0]}</span><span>${n}<small>${w}</small></span><svg><use href="#i-g"/></svg></header><span class="stars" aria-label="5 stars">★★★★★</span><q>${q}</q><em>${t}</em></article>`;
  const ph = (i, c) => `<div class="ph"><img src="${IMG + i}.jpg" alt="${c}" loading="lazy"><span class="pill">${c}</span></div>`;
  const G = 'Google review', H = 'Review highlight';
  const cols = [
    [rv('Tom B.', 'a month ago', 'They were on time, efficient, and professional.', 'Lawn care', '#d9f2c4'), ph('front-bed', 'Reshaped front bed'), rv(G, H, 'Great communication, prompt service and quality work!', 'Service', '#fde3c8'), ph('after-path', 'Stepping stone path')],
    [ph('patio-above', 'Patio from above'), rv('Dylan V.', 'a month ago', 'So happy with the final look of everything!', 'Garden walls', '#cfe6f5'), ph('porch-mums', 'Fall color'), rv(G, H, 'Chris gave us a thorough estimate and delivered the best quality plantings.', 'Planting', '#f6d5dd')],
    [rv('John H.', '3 months ago', 'Hardworking, honest, and consistently professional from start to finish.', 'Sod, pavers, fire pit', '#e5dcf7'), ph('after-shed', 'Decorative stone'), rv(G, H, 'Chris and his staff were extremely helpful, work neatly and professionally.', 'Clean work', '#fbeeb5'), ph('hydrangea', 'Hydrangeas in bloom')]];
  $('#cols').innerHTML = cols.map(c => `<div class="col"><div>${c.join('')}</div><div aria-hidden="true">${c.join('')}</div></div>`).join('');
}

/* ---------- photo accordion ---------- */
{
  const P = [
    ['patio-lounge', 'Patio lounge', 'Oceanic Blue pavers inside a Raven border, with evergreens that stay green all year.', ['Pavers', 'Evergreens', 'Finished'], '50% 60%'],
    ['after-path', 'Stone path', 'Grass would not grow in this damp, shaded strip. Stepping stones and decorative stone fixed that.', ['Stepping stones', 'Decorative stone'], '50% 75%'],
    ['driveway', 'Ocean-view driveway', 'Twelve tons of washed gravel, spread fresh beside the ocean.', ['Gravel', '12 tons', 'Shore'], '50% 60%'],
    ['front-sign', 'Front yard refresh', 'Beds reshaped, edges cut and fresh mulch down. The sign out front says who did it.', ['Beds', 'Mulch'], '50% 72%'],
    ['fall', 'Fall cleanup in Wall', 'A leaf-covered lawn, cleared before winter.', ['Leaf removal', 'Wall, NJ'], '50% 45%']];
  const a = $('#acc'); a.innerHTML = P.map((p, i) => `<button class="pan${i ? '' : ' on'}" aria-expanded="${!i}"><img src="${IMG + p[0]}.jpg" alt="" loading="lazy" style="object-position:${p[4]}"><span class="pm"></span><span class="vt" aria-hidden="true">${p[1]}</span><span class="in"><strong>${p[1]}</strong><span>${p[2]}</span>${p[3].map(t => `<i>${t}</i>`).join('')}</span></button>`).join('');
  const ps = $$('.pan', a); ps.forEach(b => b.onclick = () => ps.forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-expanded', x === b); }));
}

/* ---------- before / after ---------- */
{
  const s = $('#slider'), r = $('input', s); r.oninput = () => s.style.setProperty('--p', r.value + '%');
  const box = $('#batabs'), bs = $$('button', box), real = 'photographed from the same spot. These are real job photos.';
  const J = [['side', 'bare dirt along the fence', 'clean decorative stone along the fence', 'One side yard, ' + real], ['shed', 'the crew digging out the old bed by the shed', 'a clean decorative stone corner by the shed', 'One shed corner, ' + real], ['patio']];
  let cur = 0; const pick = k => {
    cur = k; bs.forEach((b, i) => b.setAttribute('aria-pressed', i === k)); slideThumb(box, bs[k]); const b = $('.before', s), a = $('.after', s), mine = k === 2; s.classList.toggle('mine', mine);
    b.src = mine ? IMG + 'patio-dirt.webp' : `${IMG}before-${J[k][0]}.jpg`; a.src = mine ? `${IMG}patio-${D.fin}.webp` : `${IMG}after-${J[k][0]}.jpg`; b.alt = 'Before: ' + (mine ? 'patio area dug out to bare soil' : J[k][1]); a.alt = 'After: ' + (mine ? PAVER[D.fin] + ' patio' : J[k][2]);
    $('#baText').textContent = mine ? `The patio you designed, in ${PAVER[D.fin]}. Change the paver above and this changes too. The dug-out view is simulated on a real photo.` : J[k][3];
  };
  bs.forEach((b, k) => b.onclick = () => pick(k)); pick(0); let first = D.fin; onDesign(() => { if (cur === 2 || D.fin !== first) pick(2); first = D.fin; });
  const re = () => slideThumb(box, bs[cur]); addEventListener('resize', re); document.fonts?.ready.then(re);
}

designer(); send(); sweep(); tabbar();

/* ---------- calculator ---------- */
{
  let m = 'paver'; const a = $('#area'), f = n => Math.round(n).toLocaleString('en-US'), d1 = n => (Math.round(n * 10) / 10).toLocaleString('en-US');
  const calc = () => {
    const A = +a.value; a.style.setProperty('--f', (A - 40) / 11.6 + '%'); $('#aout').textContent = f(A) + ' sq ft';
    const M = {
      paver: ['You need about', f(A / .375 * 1.1), 'pavers', [[d1(A * .5 / 27), 'cubic yards of base stone, 6 in deep'], [d1(A / 12 / 27), 'cubic yards of sand, 1 in deep'], ['10%', 'extra for cuts, included']]],
      mulch: ['You need about', d1(A * .25 / 27), 'cubic yards', [[f(Math.ceil(A * .25 / 2)), 'bags, 2 cubic feet each'], ['3 in', 'deep'], [f(Math.ceil(A * .25 / 6)), 'wheelbarrow loads']]],
      stone: ['You need about', d1(A * .25 / 27 * 1.4), 'tons', [[d1(A * .25 / 27), 'cubic yards'], ['3 in', 'deep'], [f(Math.ceil(A * .25 / 6)), 'wheelbarrow loads']]]
    }[m];
    $('#rl').textContent = M[0]; $('#rn').textContent = M[1]; $('#ru').textContent = M[2]; $('#rs').innerHTML = M[3].map(x => `<div><dt>${x[1]}</dt><dd>${x[0]}</dd></div>`).join('');
    const top = Math.max(A, 140); $('#rb1').style.width = A / top * 100 + '%'; $('#rb2').style.width = 140 / top * 100 + '%';
  };
  a.oninput = calc; $$('.mats button').forEach(b => b.onclick = () => { m = b.dataset.m; $$('.mats button').forEach(x => x.setAttribute('aria-pressed', x === b)); calc(); }); calc();
}

/* ---------- 3D: scroll story ---------- */
const STEPS = [
  ['Walk', .11, 'Start with\na walk.', 'We look at the light, the slope and the soil before anyone talks about stone.'],
  ['Clear', .12, 'Take the\ntired stuff out.', 'Old shrubs, leaves and worn grass go first. Then we dig out the patio.'],
  ['Pave', .2, 'Lay it\nfrom the ground up.', 'Crushed stone, then sand, then every paver, row by row.'],
  ['Check', .13, 'Four layers,\none patio.', 'The part you never see is the part that keeps it flat.'],
  ['Build', .13, 'Stack\nthe stone.', 'A curved garden wall, a fire pit and stepping stones to the lawn.'],
  ['Plant', .12, 'Bring it\nto life.', 'Evergreens for all year, flowers for summer, fresh mulch underneath.'],
  ['Year', .19, 'Let the\nseasons come.', 'Leaves drop, snow falls, and the yard holds up.']];
const starts = STEPS.map((_, i) => STEPS.slice(0, i).reduce((a, s) => a + s[1], 0));
const at = (i, p) => seg(p, starts[i], starts[i] + STEPS[i][1]);
function story(p) {
  const [, b, c, d, e, f, g] = STEPS.map((_, i) => at(i, p)), s = {};
  s.old = 1 - seg(b, 0, .6); s.dig = seg(b, .5, 1); s.gravel = seg(c, 0, .22); s.sand = seg(c, .2, .4); s.pave = seg(c, .36, .97);
  s.explode = seg(d, .02, .32) - seg(d, .78, 1); s.wall = seg(e, 0, .62); s.fire = seg(e, .5, .75); s.steps = seg(e, .62, 1);
  s.mulch = seg(f, 0, .28); s.plants = seg(f, .15, .9); s.arbs = seg(f, .2, 1); s.lawn = seg(f, 0, .8);
  s.fall = seg(g, .02, .26) - seg(g, .5, .62); s.snow = seg(g, .3, .46) - seg(g, .58, .72); s.dusk = seg(g, .68, .9); return s;
}
// camera keys: [progress, angle, elevation, distance, look height]
const KEYS = [[0, .62, .42, 27, .9], [.11, .35, .5, 25, .7], [.23, -.1, .72, 24, .5], [.43, .3, .8, 23, .5], [.49, .72, .3, 24, 1.6], [.55, .85, .3, 24, 1.6], [.6, -.35, .5, 24, .7], [.69, -.7, .46, 24, .7], [.81, -.1, .5, 26, .8], [.9, .45, .36, 26, 1], [1, .3, .24, 25, 1.2]];
const camAt = p => { let i = 0; while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++; const a = KEYS[i], b = KEYS[i + 1], t = ease(seg(p, a[0], b[0])); return a.map((v, k) => v + (b[k] - v) * t); };

const make = (id, o) => { try { return new Yard($(id), o); } catch (e) { console.warn('3D is off:', e.message); $(id).style.display = 'none'; return false; } };
const vis = {}; const watch = (el, k) => new IntersectionObserver(e => vis[k] = e[0].isIntersecting, { rootMargin: '120px' }).observe(el);
const sec = $('#build'); watch(sec, 'build'); watch($('.p3d'), 'plan');
let y1, y2, pNow = -1, last = -1;
$('.b-bar').innerHTML = STEPS.map(s => `<i style="flex:${s[1]}"><u></u></i>`).join('');
const ui = { word: $('.word'), h: $('.b-copy h3'), p: $('.b-copy p'), no: $('.stepno b'), pct: $('.pct b'), bars: $$('.b-bar u'), lab: $('.labels'), li: $$('.labels li'), done: $('.done') };

function drawBuild(time) {
  const r = sec.getBoundingClientRect(), target = clamp(-r.top / (r.height - innerHeight));
  pNow = pNow < 0 || calm || Math.abs(target - pNow) > .25 ? target : pNow + (target - pNow) * .13; const p = pNow;
  let k = 0; while (k < 6 && p >= starts[k + 1]) k++; const g = at(6, p), end = g > .72, key = end ? 7 : k;
  if (key !== last) {
    last = key; ui.word.textContent = end ? 'Done' : STEPS[k][0]; ui.h.textContent = end ? 'And the\nyard is yours.' : STEPS[k][2]; ui.p.textContent = end ? 'Patio down, fire on, nothing left on the lawn.' : STEPS[k][3]; ui.no.textContent = k + 1;
    if (!calm) [ui.word, ui.h, ui.p].forEach(e => e.animate([{ filter: 'blur(14px)', transform: 'translateY(18px)', opacity: 0 }, {}], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' })); ui.done.classList.toggle('on', end);
  }
  ui.pct.textContent = Math.round(p * 100) + '%'; ui.bars.forEach((u, i) => u.style.transform = `scaleX(${at(i, p)})`);
  const s = story(p), st = $('.stage'); $('.fallsky', st).style.opacity = s.fall * .85; $('.winter', st).style.opacity = s.snow; $('.dusk', st).style.opacity = s.dusk; $('.sunball').style.opacity = s.dusk; $('.sunball').style.transform = `translateY(${(1 - s.dusk) * 40}vh)`;
  if (!y1) return; Object.assign(y1.s, s); const mob = innerWidth < 760, [, a, e, d, ty] = camAt(p);
  Object.assign(y1.view, { a: a + (calm ? 0 : Math.sin(time * .3) * .03), e, r: mob ? d * Math.max(1.35, 1.0 / (innerWidth / innerHeight)) : d * 1.27 * Math.max(1, 1.6 / (innerWidth / innerHeight)), ty });
  if (!y1.size(mob ? 0 : .17, mob ? -.03 : .03)) return; y1.render(time);
  const ex = clamp(s.explode * 2 - 1); ui.lab.style.opacity = ex;
  if (ex > 0) [2.85, 1.9, .92, .02].forEach((y, i) => { const [x, yy] = y1.project(-2.7, y, 2.25), li = ui.li[i]; li.style.setProperty('--w', (mob ? 14 : 70) + 'px'); li.style.transform = `translate(${Math.max(mob ? 6 : 0, x - li.offsetWidth - 6)}px,${yy - li.offsetHeight / 2}px)`; });
}

/* ---------- 3D: planner ---------- */
const IC = { patio: 'M3 5h8v6H3zM13 5h8v6h-8zM3 13h5v6H3zM10 13h11v6H10z', wall: 'M3 19h18M4 14h7v5H4zM13 14h7v5h-7zM7 9h9v5H7z', plant: 'M12 21v-9M12 12C7 12 5 9 5 4c5 0 7 3 7 8zM12 14c4 0 6-2 6-6-4 0-6 2-6 6z', clean: 'M12 3v9M7 12h10l2 9H5zM10 16v5M14 16v5', fire: 'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-5 1-9z', tree: 'M12 3l5 7h-3l4 6H6l4-6H7zM12 16v5', step: 'M5 17a3 2 0 1 0 6 0 3 2 0 1 0-6 0M12 11a3 2 0 1 0 6 0 3 2 0 1 0-6 0M7 5.500a3 1.800 0 1 0 6 0 3 1.800 0 1 0-6 0', none: 'M5 12l5 5L20 7', now: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2', cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', think: 'M6 3h9l4 4v14H6zM9 12h7M9 16h5' };
const ic = k => `<svg viewBox="0 0 24 24"><path d="${IC[k]}"/></svg>`, sw = c => `<span class="sw" style="background:${c}"></span>`;
const FIN = {
  patio: ['Pick a paver color.', 'Paver', [['Oceanic Blue', sw('#6f8798'), 'blue'], ['Raven', sw('#444749'), 'raven'], ['Limestone', sw('#cfc4ad'), 'limestone']]],
  wall: ['Pick a wall stone.', 'Stone', [['Limestone', sw('#c9bfa9'), 'limestone'], ['Granite grey', sw('#8f9391'), 'granite'], ['Warm brown', sw('#a07c5c'), 'brown']]],
  plant: ['What goes under the plants?', 'Bed cover', [['Black mulch', sw('#231b16'), 'black'], ['Brown mulch', sw('#5d3b25'), 'brown'], ['Decorative stone', sw('#b98565'), 'stone']]],
  clean: ['How should we leave the beds?', 'Beds', [['Black mulch', sw('#231b16'), 'black'], ['Brown mulch', sw('#5d3b25'), 'brown'], ['Decorative stone', sw('#b98565'), 'stone']]]
};
const ans = []; const Qs = () => [
  ['What does your yard need?', 'Needs', [['A new patio', ic('patio'), 'patio'], ['A garden wall', ic('wall'), 'wall'], ['Beds and planting', ic('plant'), 'plant'], ['A cleanup', ic('clean'), 'clean']]],
  FIN[ans[0]?.[2] || 'patio'],
  ['Add one more thing?', 'Extra', [['Fire pit', ic('fire'), 'fire'], ['Evergreens', ic('tree'), 'arbs'], ['Stepping stones', ic('step'), 'steps'], ['Keep it simple', ic('none'), 'none']]],
  ['When should it happen?', 'When', [['As soon as possible', ic('now'), 'now'], ['This spring', ic('cal'), 'spring'], ["I'm just planning", ic('think'), 'plan']]]];
let moves = []; const plan = { a: .5, e: .46, ta: .5 };
const go = (k, v, delay = 0, dur = 1) => { moves = moves.filter(m => m.k !== k); moves.push({ k, v, t0: performance.now() / 1000 + delay, dur }); };
function scenario() { // turn the answers into a yard
  const [n, f, x, w] = ans.map(a => a?.[2]), t = { ...TIRED }, cur = y2 ? y2.s : t;
  if (n) { t.old = 0; t.lawn = n === 'clean' ? 1 : .75; }
  if (n === 'patio') Object.assign(t, { dig: 1, gravel: 1, sand: 1, pave: 1 }); if (n === 'wall') Object.assign(t, { wall: 1, mulch: 1 }); if (n === 'plant') Object.assign(t, { mulch: 1, plants: 1 }); if (n === 'clean') t.mulch = 1;
  if (x && x !== 'none') t[x] = 1; if (x === 'arbs') t.mulch = 1; if (w) Object.assign(t, { dusk: 1, lawn: 1, plants: 1, mulch: 1 });
  if (y2) { if (n === 'patio') y2.paver(f || 'blue'); if (n === 'wall') y2.stone(f || 'limestone'); y2.cover((n === 'plant' || n === 'clean') && f ? f : 'black'); }
  const D = { dig: [.7, .6], gravel: [1.2, .6], sand: [1.7, .5], pave: [2.1, 2.2], wall: [.7, 2], mulch: [.7, .8], plants: [1, 1.5], arbs: [.1, 1.5], fire: [.1, .9], steps: [.1, 1.2], dusk: [0, 1.4], lawn: [0, 1.6], old: [0, 1.2] };
  for (const k in t) if (cur[k] !== t[k] || moves.some(m => m.k === k)) go(k, t[k], t[k] > cur[k] ? D[k]?.[0] ?? 0 : 0, D[k]?.[1] ?? .8);
}
{
  const B = $('.q-body'), bar = $('.q-bar i'), hd = $('.q-head span'), bk = $('.back'); let step = 0;
  const text = () => 'Hi, I planned a yard on your website. ' + Qs().map((q, i) => `${q[1]}: ${ans[i][0]}`).join('. ') + '.';
  const draw = (focus) => {
    bar.style.width = step * 25 + '%'; bk.style.visibility = step ? '' : 'hidden';
    if (step === 4) {
      hd.textContent = 'Your yard plan'; const m = encodeURIComponent(text());
      B.innerHTML = `<h3 tabindex="-1">Ready to send.</h3><dl class="sum">${Qs().map((q, i) => `<div><dt>${q[1]}</dt><dd>${ans[i][0]}</dd></div>`).join('')}</dl><div class="row"><a class="btn" href="sms:+17327625424?&body=${m}">Text this plan</a><a class="btn lite" href="tel:+17327625424">Call</a><button class="btn lite cp">Copy it</button></div><small>Nothing is sent from this page until you press send on your phone.</small><button class="again">Start again</button>`;
      $('.cp', B).onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(text()); b.textContent = 'Copied'; } catch { b.textContent = 'Copy blocked'; } setTimeout(() => b.textContent = 'Copy it', 1800); }; $('.again', B).onclick = () => { ans.length = 0; step = 0; scenario(); draw(1); };
    } else {
      const q = Qs()[step]; hd.textContent = `Question ${step + 1} of 4`;
      B.innerHTML = `<h3 tabindex="-1">${q[0]}</h3><div class="opts">${q[2].map(o => `<button class="${ans[step]?.[0] === o[0] ? 'on' : ''}">${o[1]}<span>${o[0]}</span></button>`).join('')}</div>`;
      let busy = false; $$('.opts button', B).forEach((b, i) => b.onclick = () => { if (busy) return; busy = true; ans[step] = q[2][i]; ans.length = step + 1; $$('.opts button', B).forEach(x => x.classList.toggle('on', x === b)); bar.style.width = (step + 1) * 25 + '%'; scenario(); plan.ta += .35 * (step % 2 ? -1 : 1); setTimeout(() => { step++; draw(1); }, calm ? 0 : 750); });
    }
    B.classList.remove('flash'); B.offsetWidth; B.classList.add('flash'); if (focus) $('h3', B).focus({ preventScroll: true });
  };
  bk.onclick = () => { step--; ans.length = step; scenario(); draw(1); }; draw();
  const el = $('.p3d'); let px = null, py; el.onpointerdown = e => { px = e.clientX; py = e.clientY; el.setPointerCapture(e.pointerId); }; el.onpointermove = e => { if (px === null) return; plan.ta -= (e.clientX - px) * .008; plan.e = clamp(plan.e + (e.clientY - py) * .004, .2, 1.1); px = e.clientX; py = e.clientY; }; el.onpointerup = el.onpointercancel = () => px = null;
}
$('#watch3d').onclick = () => { // tear it down, then build the whole yard
  if (!y2) return; moves = []; Object.assign(y2.s, TIRED); if (ans.length) { scenario(); return; }
  y2.paver('blue'); y2.cover('black'); [['old', 0, .2, 1.2], ['lawn', 1, .4, 5], ['dig', 1, 1.2, .7], ['gravel', 1, 1.9, .6], ['sand', 1, 2.5, .5], ['pave', 1, 3, 2.2], ['wall', 1, 4.4, 1.6], ['fire', 1, 5.4, .8], ['steps', 1, 5.6, .9], ['mulch', 1, 5.8, .7], ['plants', 1, 6.1, 1.4], ['arbs', 1, 6.3, 1.4]].forEach(a => go(...a)); plan.ta += .9;
};
function drawPlan(time, dt) {
  if (!y2) return; const now = performance.now() / 1000;
  moves = moves.filter(m => { if (now < m.t0) return true; const d = dt / m.dur, c = y2.s[m.k]; y2.s[m.k] = Math.abs(m.v - c) <= d ? m.v : c + Math.sign(m.v - c) * d; return y2.s[m.k] !== m.v; });
  $('.p3d .dusk').style.opacity = y2.s.dusk; plan.a += (plan.ta - plan.a) * .07; if (!y2.size(0, .03)) return;
  Object.assign(y2.view, { a: plan.a + (calm ? 0 : Math.sin(time * .35) * .05), e: plan.e, r: 29 * Math.max(1, 1.3 / (y2.w / y2.h)), ty: .9 }); y2.render(time);
}

/* ---------- loop ---------- */
const dock = $('.dock'), sb = $('.scrollbar i'), slides = $('.slides'), planner = $('.planner'), own = ['#design', '#send'].map(s => $(s)); let t0 = 0;
function frame(ms) {
  const t = ms / 1000, dt = Math.min(.05, t - t0); t0 = t; const y = scrollY, H = document.documentElement.scrollHeight - innerHeight;
  sb.style.transform = `scaleX(${y / H})`; if (y < innerHeight && !calm) slides.style.transform = `translateY(${y * .14}px)`;
  const r = sec.getBoundingClientRect(), pr = planner.getBoundingClientRect(), busy = own.some(e => { const b = e.getBoundingClientRect(); return b.top < innerHeight * .8 && b.bottom > innerHeight * .6; }); dock.classList.toggle('on', !busy && y > innerHeight * .7 && !(r.top < innerHeight * .5 && r.bottom > innerHeight * .7) && !(pr.top < innerHeight * .6 && pr.bottom > innerHeight * .8) && y < H - innerHeight * .8);
  if (vis.build) { y1 ??= make('#c1'); drawBuild(t); } if (vis.plan) { y2 ??= make('#c2', { shadow: 1024 }); if (y2 && !y2.ready) { y2.ready = 1; scenario(); } drawPlan(t, dt); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
$$('.rise').forEach(e => io.observe(e));
