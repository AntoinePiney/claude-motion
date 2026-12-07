// Génère cover.svg pour chaque skill à partir de covers.json.
// Chaque cover = une scène sobre, un seul geste animé, piloté par la vraie courbe du skill
// (cubic-bezier, ressort rendu en linear(), ou steps()). Le graphe en bas à droite trace la même courbe
// avec une tête de lecture synchronisée sur le mouvement.
// Usage : node covers.mjs covers.json
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const W = 1200, H = 630;
const SANS = `'Inter','Helvetica Neue',Helvetica,Arial,sans-serif`;
const SERIF = `'Times New Roman',Times,Georgia,serif`;
const MONO = `ui-monospace,'SF Mono',Menlo,monospace`;

// ---------- maths ----------
function bezierFn([x1, y1, x2, y2]) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = t => ((ax * t + bx) * t + cx) * t, sy = t => ((ay * t + by) * t + cy) * t;
  return x => { let lo = 0, hi = 1, t = x; for (let i = 0; i < 50; i++) { sx(t) < x ? lo = t : hi = t; t = (lo + hi) / 2; } return sy(t); };
}
function springFn({ stiffness = 300, damping = 20, mass = 1 }) {
  const w0 = Math.sqrt(stiffness / mass), z = damping / (2 * Math.sqrt(stiffness * mass));
  const f = t => {
    if (z < 1) { const wd = w0 * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + (z * w0 / wd) * Math.sin(wd * t)); }
    if (Math.abs(z - 1) < 1e-6) return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
    const r1 = -w0 * (z - Math.sqrt(z * z - 1)), r2 = -w0 * (z + Math.sqrt(z * z - 1));
    return 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
  };
  let T = 0.2; for (let t = 0.02; t < 6; t += 0.005) if (Math.abs(f(t) - 1) > 0.001) T = t;
  return { f: x => f(x * T), T, z };
}
const r = n => Math.round(n * 100) / 100;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

function easing(c) {
  if (c.steps) { const n = c.steps; return { fn: t => (t >= 1 ? 1 : Math.floor(t * n) / n), css: `steps(${n})`, label: `steps(${n})` }; }
  if (c.spring) {
    const s = springFn(c.spring), pts = [];
    for (let i = 0; i <= 48; i++) pts.push(r(s.f(i / 48)));
    return { fn: s.f, css: `linear(${pts.join(',')})`, label: `k ${c.spring.stiffness} · c ${c.spring.damping} · ζ ${s.z.toFixed(2)}` };
  }
  return { fn: bezierFn(c.bezier), css: `cubic-bezier(${c.bezier.join(',')})`, label: `cubic-bezier(${c.bezier.join(', ')})` };
}

// ---------- timing du cycle ----------
// cycle de P secondes : pause 0–12 %, aller 12–50 %, pause 50–62 %, retour 62–100 %
const A0 = 12, A1 = 50, B0 = 62;
let KF = '', uid = 0;
function kf(frames) { // frames : [[pct, css, ease?], ...]
  const name = 'k' + (uid++);
  KF += `@keyframes ${name}{${frames.map(([p, css, e]) => `${p}%{${css}${e ? `;animation-timing-function:${e}` : ''}}`).join('')}}`;
  return name;
}
const there = (a, b, e) => kf([[0, a], [A0, a, e], [A1, b], [B0, b, e], [100, a]]);
const anim = (name, P, delay = 0, timing = 'linear') => `animation:${name} ${P}s ${timing} ${r(delay)}s infinite both`;

// ---------- habillage commun ----------
function frame(c, E, P, theme, body) {
  const { bg, fg } = theme;
  const gx = 1000, gy = 500, gw = 120, gh = 70;
  let lo = 0, hi = 1; for (let i = 0; i <= 100; i++) { const v = E.fn(i / 100); lo = Math.min(lo, v); hi = Math.max(hi, v); }
  const Y = v => gy + gh - ((v - lo) / (hi - lo || 1)) * gh;
  let d = ''; for (let i = 0; i <= 120; i++) { const t = i / 120; d += (i ? 'L' : 'M') + r(gx + t * gw) + ' ' + r(Y(E.fn(t))); }
  // tête de lecture : x linéaire sur l'aller, y suivant la courbe
  const px = kf([[0, 'transform:translateX(0);opacity:0'], [A0 - 2, 'transform:translateX(0);opacity:0'], [A0, 'transform:translateX(0);opacity:1', 'linear'], [A1, `transform:translateX(${gw}px);opacity:1`], [B0, `transform:translateX(${gw}px);opacity:1`], [B0 + 6, `transform:translateX(${gw}px);opacity:0`], [100, `transform:translateX(${gw}px);opacity:0`]]);
  const py = there(`transform:translateY(${r(Y(0) - gy)}px)`, `transform:translateY(${r(Y(1) - gy)}px)`, E.css);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" fill="none">
<style>
text{font-family:${SANS}}
.mono{font:400 13px ${MONO};letter-spacing:.02em}
.ttl{font-weight:500;font-size:46px;letter-spacing:-.025em}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
%KF%
</style>
<rect width="${W}" height="${H}" fill="${bg}"/>
<text x="80" y="76" class="mono" fill="${fg}" fill-opacity=".55">${esc(c.index)}</text>
<text x="1120" y="76" class="mono" fill="${fg}" fill-opacity=".55" text-anchor="end">${esc(c.name)}</text>
<line x1="80" y1="96" x2="1120" y2="96" stroke="${fg}" stroke-opacity=".1"/>
${body}
<line x1="80" y1="470" x2="1120" y2="470" stroke="${fg}" stroke-opacity=".1"/>
<text x="80" y="540" class="ttl" fill="${fg}">${esc(c.title)}</text>
<text x="80" y="574" class="mono" fill="${fg}" fill-opacity=".55">${esc(c.tagline)}</text>
<line x1="${gx}" y1="${r(Y(0))}" x2="${gx + gw}" y2="${r(Y(0))}" stroke="${fg}" stroke-opacity=".15"/>
<line x1="${gx}" y1="${r(Y(1))}" x2="${gx + gw}" y2="${r(Y(1))}" stroke="${fg}" stroke-opacity=".15" stroke-dasharray="2 3"/>
<path d="${d}" stroke="${fg}" stroke-opacity=".5" stroke-width="1.25"/>
<g style="${anim(px, P)}"><g style="${anim(py, P)}"><circle cx="${gx}" cy="${gy}" r="3.5" fill="${c.accent}"/></g></g>
<text x="${gx + gw}" y="${gy + gh + 26}" class="mono" fill="${fg}" fill-opacity=".45" text-anchor="end" style="font-size:11px">${esc(E.label)}</text>
</svg>`;
}

// ---------- scènes ----------
const S = {};

// easing : trois pistes comparées + timing chart (espacement des 24 frames)
S.tracks = (c, E, P, t) => {
  const x0 = 120, x1 = 1080, L = x1 - x0; let s = '';
  const rows = [['linear', 'linear', bezierFn([0, 0, 1, 1])], ['ease-in-out', 'cubic-bezier(.42,0,.58,1)', bezierFn([.42, 0, .58, 1])], [c.short || 'signature', E.css, E.fn]];
  rows.forEach(([lab, css, fn], i) => {
    const y = 170 + i * 90, acc = i === 2;
    s += `<text x="${x0}" y="${y - 22}" class="mono" fill="${t.fg}" fill-opacity="${acc ? .8 : .4}">${esc(lab)}</text>`;
    s += `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="${t.fg}" stroke-opacity=".12"/>`;
    for (let k = 0; k <= 24; k++) s += `<line x1="${r(x0 + fn(k / 24) * L)}" y1="${y + 10}" x2="${r(x0 + fn(k / 24) * L)}" y2="${y + (k % 6 ? 16 : 22)}" stroke="${acc ? c.accent : t.fg}" stroke-opacity="${acc ? .9 : .3}"/>`;
    const m = there('transform:translateX(0)', `transform:translateX(${L}px)`, css);
    s += `<g style="${anim(m, P)}"><circle cx="${x0}" cy="${y}" r="${acc ? 9 : 6}" fill="${acc ? c.accent : t.fg}" fill-opacity="${acc ? 1 : .3}"/></g>`;
  });
  s += `<text x="${x1}" y="${170 + 2 * 90 + 46}" class="mono" fill="${t.fg}" fill-opacity=".4" text-anchor="end">espacement des 24 frames</text>`;
  return s;
};

// ressort : masse suspendue qui rejoint sa cible et oscille
S.spring = (c, E, P, t) => {
  let s = ''; const cx = 600;
  s += `<line x1="${cx - 200}" y1="130" x2="${cx + 200}" y2="130" stroke="${t.fg}" stroke-opacity=".25"/>`;
  s += `<line x1="${cx - 120}" y1="380" x2="${cx + 120}" y2="380" stroke="${c.accent}" stroke-opacity=".6" stroke-dasharray="3 4"/>`;
  s += `<text x="${cx + 132}" y="384" class="mono" fill="${t.fg}" fill-opacity=".45">target</text>`;
  let z = 'M0 0'; for (let i = 1; i <= 14; i++) z += ` L${i % 2 ? 14 : -14} ${i * 6}`; z += ' L0 90';
  const st = there('transform:scaleY(1)', 'transform:scaleY(2.86)', E.css);
  s += `<g transform="translate(${cx} 130)"><g style="transform-origin:0 0;${anim(st, P)}"><path d="${z}" stroke="${t.fg}" stroke-width="1.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></g></g>`;
  const m = there('transform:translateY(0)', 'transform:translateY(167px)', E.css);
  s += `<g style="${anim(m, P)}"><circle cx="${cx}" cy="213" r="24" fill="${c.accent}"/></g>`;
  return s;
};

// chorégraphie : liste qui entre en cascade et sort en cascade
S.stagger = (c, E, P, t) => {
  let s = ''; const n = 7;
  for (let i = 0; i < n; i++) {
    const y = 128 + i * 44, w = [520, 380, 460, 300, 420, 340, 260][i];
    const m = there('transform:translateX(-48px);opacity:0', 'transform:translateX(0);opacity:1', E.css);
    s += `<g style="${anim(m, P, i * 0.06)}"><rect x="200" y="${y}" width="26" height="26" fill="${i === 0 ? c.accent : t.fg}" fill-opacity="${i === 0 ? 1 : .85}"/><rect x="246" y="${y + 6}" width="${w}" height="6" fill="${t.fg}" fill-opacity=".8"/><rect x="246" y="${y + 18}" width="${r(w * .55)}" height="4" fill="${t.fg}" fill-opacity=".3"/></g>`;
    s += `<text x="160" y="${y + 18}" class="mono" fill="${t.fg}" fill-opacity=".35" text-anchor="end">+${i * 60}</text>`;
  }
  return s;
};

// micro-interaction : switch, le thumb s'étire en cours de course
S.toggle = (c, E, P, t) => {
  const x = 520, y = 230, w = 160, h = 84; let s = '';
  const tr = there(`fill:${t.fg};fill-opacity:.12`, `fill:${c.accent};fill-opacity:1`, E.css);
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" style="${anim(tr, P)}"/>`;
  const m = there('transform:translateX(0)', `transform:translateX(${w - h}px)`, E.css);
  const sq = kf([[0, 'transform:scaleX(1)'], [A0, 'transform:scaleX(1)', 'ease-out'], [22, 'transform:scaleX(1.28)', 'ease-in-out'], [40, 'transform:scaleX(1)'], [B0, 'transform:scaleX(1)', 'ease-out'], [72, 'transform:scaleX(1.28)', 'ease-in-out'], [90, 'transform:scaleX(1)'], [100, 'transform:scaleX(1)']]);
  const cx = x + h / 2, cy = y + h / 2;
  s += `<g style="${anim(m, P)}"><g style="transform-origin:${cx}px ${cy}px;${anim(sq, P)}"><circle cx="${cx}" cy="${cy}" r="${h / 2 - 8}" fill="${t.bg}"/></g></g>`;
  return s;
};

// transitions : container transform, une carte devient la page
S.container = (c, E, P, t) => {
  let s = ''; const cw = 220, ch = 100, gx = 250, gy = 130, gap = 30;
  const full = { x: 250, y: 120, w: 720, h: 320 };
  for (let i = 0; i < 6; i++) {
    const x = gx + (i % 3) * (cw + gap), y = gy + Math.floor(i / 3) * (ch + gap + 20);
    if (i === 4) continue;
    const f = kf([[0, 'opacity:1'], [A0, 'opacity:1', 'cubic-bezier(.4,0,1,1)'], [A0 + 8, 'opacity:0'], [B0 + 18, 'opacity:0', 'cubic-bezier(0,0,.2,1)'], [B0 + 32, 'opacity:1'], [100, 'opacity:1']]);
    s += `<g style="${anim(f, P)}"><rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="${t.fg}" fill-opacity=".08"/><rect x="${x + 16}" y="${y + ch - 30}" width="${cw * .5}" height="6" fill="${t.fg}" fill-opacity=".6"/><rect x="${x + 16}" y="${y + ch - 18}" width="${cw * .3}" height="4" fill="${t.fg}" fill-opacity=".3"/></g>`;
  }
  const x = gx + (cw + gap), y = gy + ch + gap + 20;
  const m = there('transform:translate(0,0) scale(1,1)', `transform:translate(${full.x - x}px,${full.y - y}px) scale(${r(full.w / cw)},${r(full.h / ch)})`, E.css);
  s += `<g style="transform-origin:${x}px ${y}px;${anim(m, P)}"><rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="${c.accent}"/></g>`;
  return s;
};

// scroll : fenêtre de page, contenu qui défile, image en parallax dans son masque, scrollbar
S.scroll = (c, E, P, t) => {
  let s = ''; const vx = 400, vy = 120, vw = 400, vh = 330;
  s += `<clipPath id="vp"><rect x="${vx}" y="${vy}" width="${vw}" height="${vh}"/></clipPath><rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" stroke="${t.fg}" stroke-opacity=".2"/>`;
  const D = 360, m = there('transform:translateY(0)', `transform:translateY(-${D}px)`, E.css);
  const par = there('transform:translateY(-50px)', 'transform:translateY(50px)', E.css);
  let content = '';
  [[150, 'txt'], [210, 'img'], [420, 'txt'], [480, 'img2'], [690, 'txt']].forEach(([y, k]) => {
    if (k === 'txt') content += `<rect x="${vx + 30}" y="${vy + y - 120}" width="220" height="8" fill="${t.fg}" fill-opacity=".8"/><rect x="${vx + 30}" y="${vy + y - 104}" width="300" height="4" fill="${t.fg}" fill-opacity=".3"/><rect x="${vx + 30}" y="${vy + y - 94}" width="260" height="4" fill="${t.fg}" fill-opacity=".3"/>`;
    else {
      const id = 'm' + k, yy = vy + y - 110;
      content += `<clipPath id="${id}"><rect x="${vx + 30}" y="${yy}" width="${vw - 60}" height="170"/></clipPath><g clip-path="url(#${id})"><rect x="${vx + 30}" y="${yy}" width="${vw - 60}" height="170" fill="${t.fg}" fill-opacity=".07"/><g style="${anim(par, P)}"><circle cx="${vx + 260}" cy="${yy + 85}" r="48" fill="${c.accent}"/><rect x="${vx + 30}" y="${yy + 115}" width="${vw - 60}" height="140" fill="${t.fg}" fill-opacity=".14"/></g></g>`;
    }
  });
  s += `<g clip-path="url(#vp)"><g style="${anim(m, P)}">${content}</g></g>`;
  const sb = there('transform:translateY(0)', `transform:translateY(${vh - 90}px)`, E.css);
  s += `<line x1="${vx + vw + 18}" y1="${vy}" x2="${vx + vw + 18}" y2="${vy + vh}" stroke="${t.fg}" stroke-opacity=".12" stroke-width="3"/><g style="${anim(sb, P)}"><rect x="${vx + vw + 16.5}" y="${vy}" width="3" height="90" fill="${t.fg}" fill-opacity=".6"/></g>`;
  s += `<text x="${vx - 30}" y="${vy + 14}" class="mono" fill="${t.fg}" fill-opacity=".4" text-anchor="end">scrub</text><text x="${vx - 30}" y="${vy + 34}" class="mono" fill="${t.fg}" fill-opacity=".4" text-anchor="end">parallax</text>`;
  return s;
};

// typo : lettres qui montent depuis un masque de ligne, en cascade
const ADV = { k: .556, i: .278, n: .611, e: .556, t: .333, c: .556, y: .556, p: .611, o: .611, l: .278, s: .556, a: .556, h: .611, m: .889, r: .389, g: .611, ' ': .278 };
S.type = (c, E, P, t) => {
  const word = c.word || 'kinetic', fs = 190; let x = 110, s = '';
  const base = 150 + fs * .8;
  s += `<clipPath id="ln"><rect x="80" y="118" width="1040" height="${r(base - 118 + 10)}"/></clipPath><g clip-path="url(#ln)">`;
  [...word].forEach((ch, i) => {
    const m = there(`transform:translateY(${fs}px)`, 'transform:translateY(0)', E.css);
    s += `<g style="${anim(m, P, i * 0.045)}"><text x="${r(x)}" y="${r(base)}" fill="${i === word.length - 1 ? c.accent : t.fg}" style="font-weight:700;font-size:${fs}px">${esc(ch)}</text></g>`;
    x += (ADV[ch] || .56) * fs - fs * .03;
  });
  s += `</g><line x1="80" y1="${r(base + 14)}" x2="1120" y2="${r(base + 14)}" stroke="${t.fg}" stroke-opacity=".12"/>`;
  return s;
};

// loops : spinner Material (arc 1333 ms, rotation 1568 ms) + orbites dont le ppcm ferme la boucle
S.spinner = (c, E, P, t) => {
  const cx = 600, cy = 280; let s = '';
  const C = r(2 * Math.PI * 90);
  KF += `@keyframes spin{to{transform:rotate(360deg)}}@keyframes arc{0%{stroke-dasharray:${r(C * 10 / 360)} ${C};stroke-dashoffset:0}50%{stroke-dasharray:${r(C * 270 / 360)} ${C};stroke-dashoffset:0}100%{stroke-dasharray:${r(C * 10 / 360)} ${C};stroke-dashoffset:${r(-C * 260 / 360)}}}`;
  [[140, 4.8, .25], [165, 2.4, .18], [190, 1.6, .12]].forEach(([R, p, o]) => {
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" stroke="${t.fg}" stroke-opacity="${o * .5}"/><g style="transform-origin:${cx}px ${cy}px;animation:spin ${p}s linear infinite"><circle cx="${cx}" cy="${cy - R}" r="4" fill="${t.fg}" fill-opacity="${o * 3}"/></g>`;
  });
  s += `<circle cx="${cx}" cy="${cy}" r="90" stroke="${t.fg}" stroke-opacity=".08" stroke-width="10"/>`;
  s += `<g style="transform-origin:${cx}px ${cy}px;animation:spin 1.568s linear infinite"><g style="transform-origin:${cx}px ${cy}px;transform:rotate(-90deg)"><circle cx="${cx}" cy="${cy}" r="90" stroke="${c.accent}" stroke-width="10" stroke-linecap="round" style="animation:arc 1.333s ${E.css} infinite"/></g></g>`;
  s += `<text x="${cx + 230}" y="${cy - 10}" class="mono" fill="${t.fg}" fill-opacity=".45">1.6 · 2.4 · 4.8 s</text><text x="${cx + 230}" y="${cy + 12}" class="mono" fill="${t.fg}" fill-opacity=".45">ppcm 4.8 s</text>`;
  return s;
};

// logo : tracé (trim path), anneau décalé, point d'impact avec overshoot, hold
S.logo = (c, E, P, t) => {
  const cx = 600, cy = 270; let s = '';
  const mark = `M${cx - 80} ${cy + 80} L${cx - 80} ${cy - 80} L${cx} ${cy} L${cx + 80} ${cy - 80} L${cx + 80} ${cy + 80}`;
  const draw = there('stroke-dashoffset:1', 'stroke-dashoffset:0', E.css);
  s += `<path d="${mark}" pathLength="1" stroke-dasharray="1" stroke="${t.fg}" stroke-width="4" style="${anim(draw, P)}"/>`;
  const ring = there('stroke-dashoffset:1', 'stroke-dashoffset:0', E.css);
  s += `<g style="transform-origin:${cx}px ${cy}px;transform:rotate(-90deg)"><circle cx="${cx}" cy="${cy}" r="140" pathLength="1" stroke-dasharray="1" stroke="${t.fg}" stroke-opacity=".3" style="${anim(ring, P, 0.1)}"/></g>`;
  const hit = kf([[0, 'opacity:0;transform:scale(.4)'], [A1 - 2, 'opacity:0;transform:scale(.4)', 'cubic-bezier(.34,1.56,.64,1)'], [A1 + 6, 'opacity:1;transform:scale(1)'], [B0 + 4, 'opacity:1;transform:scale(1)', 'ease-in'], [B0 + 12, 'opacity:0;transform:scale(1)'], [100, 'opacity:0;transform:scale(.4)']]);
  s += `<g style="transform-origin:${cx + 80}px ${cy + 80}px;${anim(hit, P)}"><circle cx="${cx + 80}" cy="${cy + 80}" r="14" fill="${c.accent}"/></g>`;
  s += `<text x="${cx + 180}" y="${cy + 86}" class="mono" fill="${t.fg}" fill-opacity=".45">hit</text>`;
  return s;
};

// éditorial : image révélée par inset, scale 1.15 → 1 dedans, titre serif ligne par ligne
S.editorial = (c, E, P, t) => {
  let s = ''; const x = 640, y = 118, w = 400, h = 320;
  s += `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFAE95"/><stop offset=".62" stop-color="#E4D6BF"/><stop offset=".62" stop-color="#3A3530"/><stop offset="1" stop-color="#1E1B18"/></linearGradient><clipPath id="ph"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs>`;
  const clip = there(`transform:translateY(${h}px)`, 'transform:translateY(0)', E.css);
  const inner = there(`transform:translateY(-${h}px)`, 'transform:translateY(0)', E.css);
  const sc = there('transform:scale(1.15)', 'transform:scale(1)', E.css);
  // reveal par volet : le masque monte, le contenu reste en place (contre-translation)
  s += `<g clip-path="url(#ph)"><g style="${anim(clip, P)}"><g style="${anim(inner, P)}"><g style="transform-origin:${x + w / 2}px ${y + h / 2}px;${anim(sc, P)}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#sky)"/><circle cx="${x + 270}" cy="${y + 150}" r="40" fill="${c.accent}"/></g></g></g></g>`;
  ['La lenteur', 'comme luxe'].forEach((l, i) => {
    const m = there('transform:translateY(84px)', 'transform:translateY(0)', E.css);
    s += `<clipPath id="el${i}"><rect x="120" y="${196 + i * 78}" width="480" height="80"/></clipPath><g clip-path="url(#el${i})"><g style="${anim(m, P, .12 + i * .1)}"><text x="120" y="${258 + i * 78}" fill="${t.fg}" style="font-family:${SERIF};font-size:68px;font-style:${i ? 'italic' : 'normal'}">${esc(l)}</text></g></g>`;
  });
  return s;
};

// élastique : anticipation, saut étiré, impact écrasé, rebonds amortis ; volume conservé
S.bounce = (c, E, P, t) => {
  const gx = 600, gy = 410, R = 40; let s = '';
  const K = [[0, 0, 1, 1, 'ease-in-out'], [10, 0, 1.25, .8, 'cubic-bezier(.2,.8,.3,1)'], [14, -20, .8, 1.25, 'cubic-bezier(.2,.6,.35,1)'], [36, -230, 1, 1, 'cubic-bezier(.65,0,.8,.4)'], [55, -6, .85, 1.18, 'linear'], [57, 0, 1.35, .74, 'cubic-bezier(.2,.8,.3,1)'], [62, 0, .9, 1.1, 'ease-out'], [70, -40, 1, 1, 'ease-in'], [77, 0, 1.12, .89, 'ease-out'], [82, -8, 1, 1, 'ease-in'], [86, 0, 1.04, .96, 'ease-out'], [92, 0, 1, 1]];
  const pos = kf(K.map(([p, y, , , e]) => [p, `transform:translateY(${y}px)`, e]).concat([[100, 'transform:translateY(0)']]));
  const sq = kf(K.map(([p, , sx, sy, e]) => [p, `transform:scale(${sx},${sy})`, e]).concat([[100, 'transform:scale(1,1)']]));
  const sh = kf(K.map(([p, y, , , e]) => [p, `transform:scaleX(${r(1 + y / 400)});opacity:${r(.35 + y / 600)}`, e]).concat([[100, 'transform:scaleX(1);opacity:.35']]));
  s += `<line x1="${gx - 260}" y1="${gy}" x2="${gx + 260}" y2="${gy}" stroke="${t.fg}" stroke-width="2"/>`;
  s += `<g style="transform-origin:${gx}px ${gy + 8}px;${anim(sh, P)}"><ellipse cx="${gx}" cy="${gy + 8}" rx="44" ry="4" fill="${t.fg}"/></g>`;
  s += `<g style="${anim(pos, P)}"><g style="transform-origin:${gx}px ${gy}px;${anim(sq, P)}"><circle cx="${gx}" cy="${gy - R}" r="${R}" fill="${c.accent}"/></g></g>`;
  s += `<text x="${gx + 300}" y="${gy - 160}" class="mono" fill="${t.fg}" fill-opacity=".5">scaleX = 1 / scaleY</text><text x="${gx + 300}" y="${gy - 138}" class="mono" fill="${t.fg}" fill-opacity=".5">anticipation · squash · settle</text>`;
  return s;
};

// glitch : mot calme, une salve de tranches décalées, séparation RVB, curseur 530 ms
S.glitch = (c, E, P, t) => {
  const word = c.word || 'signal', x = 140, y = 330, fs = 150; let s = '';
  const txt = (fill) => `<text x="${x}" y="${y}" fill="${fill}" style="font-family:${MONO};font-size:${fs}px;font-weight:500">${esc(word)}</text>`;
  const burst = (d) => kf([[0, 'transform:translateX(0)'], [70, 'transform:translateX(0)'], [71, `transform:translateX(${d}px)`], [73, `transform:translateX(${-d / 2}px)`], [75, `transform:translateX(${d / 3}px)`], [76, 'transform:translateX(0)'], [88, 'transform:translateX(0)'], [89, `transform:translateX(${-d}px)`], [90, 'transform:translateX(0)'], [100, 'transform:translateX(0)']]);
  const rgb = (d) => kf([[0, 'transform:translateX(0);opacity:0'], [70, 'transform:translateX(0);opacity:0'], [71, `transform:translateX(${d}px);opacity:.9`], [76, `transform:translateX(${d / 2}px);opacity:.9`], [77, 'transform:translateX(0);opacity:0'], [88, 'opacity:0'], [89, `transform:translateX(${d}px);opacity:.9`], [90, 'transform:translateX(0);opacity:0'], [100, 'opacity:0']]);
  for (let i = 0; i < 9; i++) s += `<rect x="80" y="${120 + i * 38}" width="1040" height="1" fill="${t.fg}" fill-opacity=".05"/>`;
  s += `<g style="mix-blend-mode:screen"><g style="${anim(rgb(-10), P, 0, 'steps(1,end)')}">${txt(c.accent)}</g><g style="${anim(rgb(9), P, 0, 'steps(1,end)')}">${txt('#3DD6FF')}</g></g>`;
  const bands = [[180, 50], [230, 34], [264, 30], [294, 50]];
  bands.forEach(([by, bh], i) => {
    s += `<clipPath id="b${i}"><rect x="0" y="${by}" width="${W}" height="${bh}"/></clipPath><g clip-path="url(#b${i})"><g style="${anim(burst([28, -40, 18, -14][i]), P, 0, 'steps(1,end)')}">${txt(t.fg)}</g></g>`;
  });
  s += `<g style="animation:blink 1.06s steps(1,end) infinite"><rect x="${r(x + word.length * fs * .602 + 12)}" y="${r(y - fs * .72)}" width="${r(fs * .5)}" height="${r(fs * .78)}" fill="${c.accent}"/></g>`;
  KF += `@keyframes blink{50%{opacity:0}}`;
  return s;
};

// suisse : tuiles quart-de-cercle qui pivotent de 90° sur les temps (120 bpm = 500 ms)
S.swiss = (c, E, P, t) => {
  let s = ''; const cols = 8, rows = 3, sz = 100, ox = 200, oy = 125, beats = 8;
  for (let gy = 0; gy < rows; gy++) for (let gx = 0; gx < cols; gx++) {
    const x = ox + gx * sz, y = oy + gy * sz;
    const start = (gx + gy * 3) % 2, rot0 = ((gx * 7 + gy * 3) % 4) * 90;
    const fr = []; let a = rot0;
    fr.push([0, `transform:rotate(${a}deg)`]);
    [0, 2, 4, 6].map(k => k + start).forEach(b => { fr.push([r(b / beats * 100), `transform:rotate(${a}deg)`, E.css]); a += 90; fr.push([r((b + .7) / beats * 100), `transform:rotate(${a}deg)`]); });
    fr.push([100, `transform:rotate(${a}deg)`]);
    const k = kf(fr), acc = (gx * 5 + gy * 2) % 9 === 0;
    s += `<g style="transform-origin:${x + sz / 2}px ${y + sz / 2}px;${anim(k, P)}"><path d="M${x} ${y} H${x + sz} A${sz} ${sz} 0 0 1 ${x} ${y + sz} Z" fill="${acc ? c.accent : t.fg}"/></g>`;
  }
  return s;
};

// vidéo / script : timeline avec pistes, tête de lecture, sous-titre mot par mot
S.timeline = (c, E, P, t) => {
  let s = ''; const x0 = 140, x1 = 1060, L = x1 - x0;
  const words = (c.caption || 'un mot, un geste, une image').split(' ');
  const n = words.length, cw = 27; let cx = 600 - (words.join(' ').length * cw) / 2;
  words.forEach((w, i) => {
    const p0 = r(10 + i * 70 / n), p1 = r(10 + (i + .35) * 70 / n);
    const k = kf([[0, 'opacity:.22'], [p0, 'opacity:.22', 'cubic-bezier(.2,0,0,1)'], [p1, 'opacity:1'], [86, 'opacity:1', 'ease-out'], [96, 'opacity:.22'], [100, 'opacity:.22']]);
    s += `<g style="${anim(k, P)}"><text x="${r(cx)}" y="178" fill="${t.fg}" style="font-family:${MONO};font-size:44px">${esc(w)}</text></g>`;
    cx += (w.length + 1) * cw;
  });
  const tracks = [['V1', [[0, .22], [.22, .5], [.5, .78], [.78, 1]], 26], ['T1', [[.1, .45], [.55, .9]], 18], ['VO', null, 30], ['MX', [[0, 1]], 14]];
  tracks.forEach(([lab, clips, h], i) => {
    const y = 250 + i * 46;
    s += `<text x="${x0 - 24}" y="${y + h / 2 + 4}" class="mono" fill="${t.fg}" fill-opacity=".4" text-anchor="end">${lab}</text>`;
    if (clips) clips.forEach(([a, b], j) => s += `<rect x="${r(x0 + a * L + 2)}" y="${y}" width="${r((b - a) * L - 4)}" height="${h}" fill="${lab === 'T1' ? c.accent : t.fg}" fill-opacity="${lab === 'T1' ? .85 : .12 + (j % 2) * .06}"/>`);
    else for (let k = 0; k < 120; k++) { const a = Math.abs(Math.sin(k * .7) * Math.sin(k * .13 + 1)) * (k % 30 < 24 ? 1 : .15); s += `<rect x="${r(x0 + k * L / 120)}" y="${r(y + h / 2 - a * h / 2)}" width="3" height="${r(Math.max(1, a * h))}" fill="${t.fg}" fill-opacity=".45"/>`; }
  });
  const ph = kf([[0, 'transform:translateX(0)'], [10, 'transform:translateX(0)', 'linear'], [80, `transform:translateX(${r(L * .9)}px)`], [100, `transform:translateX(${r(L * .9)}px)`]]);
  const px = r(x0 + L * .05);
  s += `<g style="${anim(ph, P)}"><line x1="${px}" y1="236" x2="${px}" y2="430" stroke="${c.accent}" stroke-width="1.5"/><path d="M${px - 6} 230 h12 l-6 8z" fill="${c.accent}"/></g>`;
  return s;
};

// vidéo / compositing : cadre 16:9, safe areas, Ken Burns, lower third
S.compositing = (c, E, P, t) => {
  let s = ''; const fx = 300, fy = 115, fw = 600, fh = 337.5;
  s += `<defs><linearGradient id="ph" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2B2E2A"/><stop offset="1" stop-color="#151614"/></linearGradient><clipPath id="fr"><rect x="${fx}" y="${fy}" width="${fw}" height="${fh}"/></clipPath></defs>`;
  const kb = there('transform:scale(1)', 'transform:scale(1.1)', E.css);
  s += `<g clip-path="url(#fr)"><g style="transform-origin:${r(fx + fw * .62)}px ${r(fy + fh * .4)}px;${anim(kb, P)}"><rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="url(#ph)"/><path d="M${fx} ${fy + 250} L${fx + 160} ${fy + 170} L${fx + 280} ${fy + 220} L${fx + 430} ${fy + 120} L${fx + fw} ${fy + 200} V${fy + fh} H${fx}Z" fill="${t.fg}" fill-opacity=".1"/><circle cx="${fx + 372}" cy="${fy + 120}" r="22" fill="${t.fg}" fill-opacity=".5"/></g></g>`;
  [[.93, .5], [.9, .3]].forEach(([k, o]) => s += `<rect x="${r(fx + fw * (1 - k) / 2)}" y="${r(fy + fh * (1 - k) / 2)}" width="${r(fw * k)}" height="${r(fh * k)}" stroke="${t.fg}" stroke-opacity="${o * .5}" stroke-dasharray="3 4"/>`);
  s += `<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" stroke="${t.fg}" stroke-opacity=".3"/>`;
  const lx = r(fx + fw * .05 + 6), ly = r(fy + fh - 92);
  const bar = kf([[0, 'transform:scaleY(0)'], [20, 'transform:scaleY(0)', 'cubic-bezier(.2,0,0,1)'], [28, 'transform:scaleY(1)'], [76, 'transform:scaleY(1)', 'cubic-bezier(.3,0,1,1)'], [82, 'transform:scaleY(0)'], [100, 'transform:scaleY(0)']]);
  const tx = kf([[0, 'transform:translateX(-220px)'], [24, 'transform:translateX(-220px)', 'cubic-bezier(.2,0,0,1)'], [36, 'transform:translateX(0)'], [72, 'transform:translateX(0)', 'cubic-bezier(.3,0,1,1)'], [80, 'transform:translateX(-220px)'], [100, 'transform:translateX(-220px)']]);
  s += `<g style="transform-origin:${lx}px ${ly + 46}px;${anim(bar, P)}"><rect x="${lx}" y="${ly}" width="4" height="46" fill="${c.accent}"/></g>`;
  s += `<clipPath id="lt"><rect x="${lx + 12}" y="${ly - 4}" width="260" height="60"/></clipPath><g clip-path="url(#lt)"><g style="${anim(tx, P)}"><text x="${lx + 16}" y="${ly + 20}" fill="${t.fg}" style="font-size:20px;font-weight:600">Nom Prénom</text><text x="${lx + 16}" y="${ly + 40}" class="mono" fill="${t.fg}" fill-opacity=".6">fonction · lieu</text></g></g>`;
  s += `<text x="${fx + fw + 24}" y="${fy + 20}" class="mono" fill="${t.fg}" fill-opacity=".4">93 % action</text><text x="${fx + fw + 24}" y="${fy + 40}" class="mono" fill="${t.fg}" fill-opacity=".4">90 % titre</text>`;
  return s;
};

// index : grille des skills, chaque entrée s'allume en cascade diagonale
S.index = (c, E, P, t, all) => {
  let s = ''; const items = all.filter(x => x.name !== 'motion-library');
  items.forEach((it, i) => {
    const gx = i % 5, gy = Math.floor(i / 5), x = 80 + gx * 212, y = 128 + gy * 108;
    const m = there('transform:translateY(14px);opacity:.12', 'transform:translateY(0);opacity:1', E.css);
    s += `<g style="${anim(m, P, (gx + gy) * .06)}"><line x1="${x}" y1="${y}" x2="${x + 192}" y2="${y}" stroke="${it.accent}"/><text x="${x}" y="${y + 30}" fill="${t.fg}" style="font-size:20px;font-weight:500;letter-spacing:-.01em">${esc(it.title)}</text><text x="${x}" y="${y + 54}" class="mono" fill="${t.fg}" fill-opacity=".4">${esc(it.index)}</text></g>`;
  });
  return s;
};

// ---------- build ----------
const specs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
for (const c of specs) {
  const dir = path.join(ROOT, c.name);
  if (!fs.existsSync(dir)) { console.warn('skip, dossier absent :', c.name); continue; }
  KF = ''; uid = 0;
  const E = easing(c), P = c.period || 3.6;
  const theme = c.theme === 'light' ? { bg: c.bg || '#ECE9E2', fg: c.fg || '#151514' } : { bg: c.bg || '#0F0F0E', fg: c.fg || '#ECE9E2' };
  const body = S[c.scene](c, E, P, theme, specs);
  fs.writeFileSync(path.join(dir, 'cover.svg'), frame(c, E, P, theme, body).replace('%KF%', KF));
  console.log('ok', c.name);
}
