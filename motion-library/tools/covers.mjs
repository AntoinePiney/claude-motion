// Covers animées de la bibliothèque motion : une affiche par skill.
// Aplats saturés, titre géant animé lettre par lettre, une scène qui démontre l'effet signature du skill
// avec de vraies courbes (expo, back, inOut, ressort en linear(), steps) et des principes d'anim
// (anticipation, overshoot, follow-through, overlap, motion trail).
// Usage : node covers.mjs covers.json
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const W = 1200, H = 630;
const SANS = `'Helvetica Neue',Helvetica,Arial,sans-serif`;
const SERIF = `'Times New Roman',Times,Georgia,serif`;
const MONO = `'SF Mono',ui-monospace,Menlo,Consolas,monospace`;

// courbes
const EXPO = 'cubic-bezier(.16,1,.3,1)', BACK = 'cubic-bezier(.34,1.56,.64,1)', BACK2 = 'cubic-bezier(.5,1.9,.5,1)';
const INOUT = 'cubic-bezier(.76,0,.24,1)', SNAP = 'cubic-bezier(.85,0,.15,1)', IN = 'cubic-bezier(.7,0,.84,0)', SINE = 'cubic-bezier(.37,0,.63,1)';
function springCss(k, c, m = 1, n = 60) {
  const w0 = Math.sqrt(k / m), z = c / (2 * Math.sqrt(k * m)), wd = w0 * Math.sqrt(1 - z * z);
  const f = t => 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + (z * w0 / wd) * Math.sin(wd * t));
  let T = 0.2; for (let t = 0.01; t < 5; t += 0.005) if (Math.abs(f(t) - 1) > 0.002) T = t;
  const pts = []; for (let i = 0; i <= n; i++) pts.push(Math.round(f(i / n * T) * 1000) / 1000);
  return { css: `linear(${pts.join(',')})`, T };
}

// métriques Helvetica/Arial Bold (unités /1000) pour placer les lettres une par une
const ADV = { a: 556, b: 611, c: 556, d: 611, e: 556, f: 333, g: 611, h: 611, i: 278, j: 278, k: 556, l: 278, m: 889, n: 611, o: 611, p: 611, q: 611, r: 389, s: 556, t: 333, u: 611, v: 556, w: 778, x: 556, y: 556, z: 500, A: 722, B: 722, C: 722, D: 722, E: 667, F: 611, G: 778, H: 722, I: 278, J: 556, K: 722, L: 611, M: 833, N: 722, O: 778, P: 667, Q: 778, R: 722, S: 667, T: 611, U: 722, V: 667, W: 944, X: 667, Y: 667, Z: 611, ' ': 278, '-': 333, '/': 278, '&': 722, '.': 278, ',': 278, "'": 238 };
const TRACK = -0.045;
const wordWidth = (s, fs) => [...s].reduce((a, ch) => a + ((ADV[ch] ?? 600) / 1000 + TRACK) * fs, 0);

const r = n => Math.round(n * 100) / 100;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
let KF = '', uid = 0;
const kf = frames => { const n = 'k' + (uid++); KF += `@keyframes ${n}{${frames.map(([p, css, e]) => `${p}%{${css}${e ? `;animation-timing-function:${e}` : ''}}`).join('')}}`; return n; };
const A = (name, P, d = 0) => `animation:${name} ${P}s linear ${r(d)}s infinite both`;
const T = (x, y) => `transform:translate(${r(x)}px,${r(y)}px)`;

// lettres une par une ; chaque lettre reçoit son keyframe (avec retard par index)
function letters(str, x, y, fs, fill, P, kname, { stagger = 0.035, delay = 0, weight = 700, family = SANS, extra = '', each } = {}) {
  let s = '', cx = x;
  [...str].forEach((ch, i) => {
    const w = ((ADV[ch] ?? 600) / 1000 + TRACK) * fs;
    if (ch !== ' ') {
      const style = each ? each(i, cx, w) : `transform-origin:${r(cx + w / 2)}px ${r(y)}px;${A(kname, P, delay + i * stagger)}`;
      s += `<g style="${style}"><text x="${r(cx)}" y="${r(y)}" fill="${fill}" style="font-family:${family};font-weight:${weight};font-size:${fs}px;${extra}">${esc(ch)}</text></g>`;
    }
    cx += w;
  });
  return s;
}

// titre : chaque lettre sort d'un masque de ligne (expo), tient, puis repart vers le haut (in)
function title(c, P, fill, { fs = 128, x = 56, y = 590, blend = '' } = {}) {
  const k = kf([[0, T(0, fs)], [4, T(0, fs), EXPO], [22, T(0, 0)], [84, T(0, 0), IN], [94, T(0, -fs * 1.1)], [100, T(0, -fs * 1.1)]]);
  return `<clipPath id="tl"><rect x="0" y="${r(y - fs * .78)}" width="${W}" height="${r(fs * .98)}"/></clipPath><g clip-path="url(#tl)" style="${blend}">${letters(c.title, x, y, fs, fill, P, k, { stagger: 0.03 })}</g>`;
}
const tag = (c, fill) => `<text x="56" y="58" fill="${fill}" style="font-family:${SANS};font-weight:700;font-size:17px;letter-spacing:-.01em">${esc(c.name)}</text><text x="${W - 56}" y="58" fill="${fill}" text-anchor="end" style="font-family:${SANS};font-weight:700;font-size:17px">${esc(c.num)}</text>`;

const S = {};

// 01 easing : balle qui part avec anticipation, s'étire selon sa vitesse, laisse une traînée ; courbe géante tracée
S.easing = (c, P) => {
  const [bg, fg, ac] = c.colors; let s = `<rect width="${W}" height="${H}" fill="${bg}"/>`;
  const x0 = 140, x1 = 1060, y = 250, L = x1 - x0;
  // courbe expo.out géante en fond
  const d = `M${x0} 420 C${x0 + .16 * L} ${420 - 1 * 330} ${x0 + .3 * L} ${420 - 330} ${x1} ${420 - 330}`;
  const draw = kf([[0, 'stroke-dashoffset:1'], [8, 'stroke-dashoffset:1', EXPO], [46, 'stroke-dashoffset:0'], [80, 'stroke-dashoffset:0', IN], [94, 'stroke-dashoffset:-1'], [100, 'stroke-dashoffset:-1']]);
  s += `<path d="${d}" pathLength="1" stroke-dasharray="1" stroke="${ac}" stroke-width="10" stroke-linecap="round" fill="none" style="${A(draw, P)}"/>`;
  // déplacement : anticipation (-40), départ expo, arrivée, puis retour en inOut avec anticipation
  const mv = kf([[0, T(0, 0)], [4, T(0, 0), INOUT], [10, T(-46, 0), EXPO], [42, T(L, 0)], [58, T(L, 0), INOUT], [64, T(L + 40, 0), SNAP], [90, T(0, 0)], [100, T(0, 0)]]);
  const st = kf([[0, 'transform:scale(1,1)'], [4, 'transform:scale(1,1)', INOUT], [10, 'transform:scale(.8,1.2)', 'cubic-bezier(.1,.9,.2,1)'], [13, 'transform:scale(2.1,.62)', EXPO], [36, 'transform:scale(1,1)'], [58, 'transform:scale(1,1)', INOUT], [64, 'transform:scale(.8,1.2)', IN], [77, 'transform:scale(2.4,.55)', 'ease-out'], [90, 'transform:scale(1,1)'], [100, 'transform:scale(1,1)']]);
  for (let i = 5; i >= 0; i--) {
    const op = i === 0 ? 1 : .5 - i * .07;
    s += `<g style="${A(mv, P, -(-i * 0.022))}"><g style="transform-origin:${x0}px ${y}px;${A(st, P, i * 0.022)}"><circle cx="${x0}" cy="${y}" r="44" fill="${fg}" fill-opacity="${r(op)}"/></g></g>`;
  }
  s += title(c, P, fg) + tag(c, fg);
  return s;
};

// 02 spring : lettres qui tombent et rebondissent sur un ressort sous-amorti, en cascade
S.spring = (c, P) => {
  const [bg, fg, ac] = c.colors; let s = `<rect width="${W}" height="${H}" fill="${bg}"/>`;
  const sp = springCss(260, 9);
  const word = 'boing', fs = 300, x = (W - wordWidth(word, fs)) / 2, y = 380;
  const k = kf([[0, `${T(0, -560)};opacity:1`], [6, `${T(0, -560)}`, sp.css], [52, T(0, 0)], [80, T(0, 0), 'cubic-bezier(.5,-0.6,.9,.4)'], [94, T(0, 700)], [100, T(0, 700)]]);
  const sq = kf([[0, 'transform:scale(1,1)'], [14, 'transform:scale(1,1)', 'ease-in'], [18, 'transform:scale(1.25,.7)', EXPO], [34, 'transform:scale(1,1)'], [100, 'transform:scale(1,1)']]);
  [...word].forEach((ch, i) => {
    const before = wordWidth(word.slice(0, i), fs), w = wordWidth(ch, fs);
    s += `<g style="${A(k, P, i * 0.07)}"><g style="transform-origin:${r(x + before + w / 2)}px ${y}px;${A(sq, P, i * 0.07)}"><text x="${r(x + before)}" y="${y}" fill="${i === 2 ? ac : fg}" style="font-family:${SANS};font-weight:700;font-size:${fs}px">${ch}</text></g></g>`;
  });
  s += `<rect x="0" y="${y + 8}" width="${W}" height="6" fill="${fg}"/>`;
  s += title(c, P, fg, { fs: 96 }) + tag(c, fg);
  return s;
};

// 03 choreography : bandes qui entrent en cascade par alternance gauche/droite, puis sortent en relais
S.choreography = (c, P) => {
  const [bg, fg, ...pal] = c.colors; let s = `<rect width="${W}" height="${H}" fill="${bg}"/>`;
  const n = 9, h = H / n;
  for (let i = 0; i < n; i++) {
    const dir = i % 2 ? 1 : -1, col = pal[i % pal.length];
    const k = kf([[0, `transform:translateX(${dir * W}px)`], [4, `transform:translateX(${dir * W}px)`, EXPO], [30, 'transform:translateX(0)'], [62, 'transform:translateX(0)', 'cubic-bezier(.7,0,.2,1)'], [86, `transform:translateX(${-dir * W}px)`], [100, `transform:translateX(${-dir * W}px)`]]);
    s += `<g style="${A(k, P, i * 0.045)}"><rect x="0" y="${r(i * h)}" width="${W}" height="${r(h + 1)}" fill="${col}"/></g>`;
  }
  s += title(c, P, '#fff', { fs: 140, blend: 'mix-blend-mode:difference' }) + `<g style="mix-blend-mode:difference">${tag(c, '#fff')}</g>`;
  return s;
};

// 04 micro-interactions : curseur, press 0.94, ripple, label qui roule, check qui se trace
S.micro = (c, P) => {
  const [bg, fg, ac, ok] = c.colors; let s = `<rect width="${W}" height="${H}" fill="${bg}"/>`;
  const bx = 330, by = 150, bw = 540, bh = 170, cx = bx + bw / 2, cy = by + bh / 2;
  const press = kf([[0, 'transform:scale(1)'], [26, 'transform:scale(1)', 'cubic-bezier(.3,0,.8,.15)'], [30, 'transform:scale(.92)', BACK2], [44, 'transform:scale(1)'], [100, 'transform:scale(1)']]);
  const col = kf([[0, `fill:${ac}`], [30, `fill:${ac}`, EXPO], [42, `fill:${ok}`], [86, `fill:${ok}`, 'ease-in'], [96, `fill:${ac}`], [100, `fill:${ac}`]]);
  s += `<clipPath id="btn"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="${bh / 2}"/></clipPath>`;
  const rip = kf([[0, 'transform:scale(0);opacity:.55'], [30, 'transform:scale(0);opacity:.55', 'cubic-bezier(.2,.8,.3,1)'], [62, 'transform:scale(1);opacity:0'], [100, 'transform:scale(1);opacity:0']]);
  const roll1 = kf([[0, T(0, 0)], [32, T(0, 0), EXPO], [48, T(0, -bh)], [86, T(0, -bh), 'step-end'], [100, T(0, 0)]]);
  const roll2 = kf([[0, T(0, bh)], [36, T(0, bh), EXPO], [52, T(0, 0)], [86, T(0, 0), IN], [94, T(0, -bh)], [100, T(0, -bh)]]);
  const chk = kf([[0, 'stroke-dashoffset:1'], [44, 'stroke-dashoffset:1', EXPO], [60, 'stroke-dashoffset:0'], [86, 'stroke-dashoffset:0', 'step-end'], [100, 'stroke-dashoffset:1']]);
  s += `<g style="transform-origin:${cx}px ${cy}px;${A(press, P)}"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="${bh / 2}" style="${A(col, P)}"/>
<g clip-path="url(#btn)"><g style="transform-origin:${cx + 60}px ${cy + 20}px;${A(rip, P)}"><circle cx="${cx + 60}" cy="${cy + 20}" r="420" fill="#fff"/></g>
<g style="${A(roll1, P)}"><text x="${cx}" y="${cy + 26}" text-anchor="middle" fill="${fg}" style="font-family:${SANS};font-weight:700;font-size:72px;letter-spacing:-.03em">Envoyer</text></g>
<g style="${A(roll2, P)}"><text x="${cx + 34}" y="${cy + 26}" text-anchor="middle" fill="${fg}" style="font-family:${SANS};font-weight:700;font-size:72px;letter-spacing:-.03em">Envoyé</text><path d="M${cx - 170} ${cy} l22 24 l44 -50" pathLength="1" stroke-dasharray="1" stroke="${fg}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none" style="${A(chk, P)}"/></g></g></g>`;
  // curseur
  const cur = kf([[0, T(300, 260)], [4, T(300, 260), EXPO], [24, T(0, 0)], [28, T(0, 0), 'ease-out'], [31, T(0, 6)], [40, T(0, 0)], [70, T(0, 0), INOUT], [92, T(300, 260)], [100, T(300, 260)]]);
  s += `<g style="${A(cur, P)}"><path d="M${cx + 60} ${cy + 20} l0 58 l15 -14 l11 26 l12 -5 l-11 -25 l21 -1 z" fill="${fg}" stroke="${bg}" stroke-width="3" stroke-linejoin="round"/></g>`;
  s += title(c, P, fg, { fs: 112 }) + tag(c, fg);
  return s;
};

// 05 transitions : révélations en cercle depuis le point de clic, 4 écrans qui s'enchaînent
S.transitions = (c, P) => {
  const cols = c.colors, words = c.words; let s = '';
  const n = cols.length, origins = [[920, 160], [200, 420], [1000, 470], [300, 140]];
  s += `<rect width="${W}" height="${H}" fill="${cols[n - 1][0]}"/>${screen(n - 1)}`;
  function screen(i) {
    const [bgc, fgc] = cols[i], fs = 230, w = wordWidth(words[i], fs);
    return `<rect width="${W}" height="${H}" fill="${bgc}"/><text x="${r((W - w) / 2)}" y="330" fill="${fgc}" style="font-family:${SANS};font-weight:700;font-size:${fs}px;letter-spacing:${TRACK}em">${esc(words[i])}</text>`;
  }
  for (let i = 0; i < n; i++) {
    const [ox, oy] = origins[i % origins.length], st = r(i / n * 100), en = r(st + 100 / n * .7);
    const k = kf([[0, 'transform:scale(0)'], [st, 'transform:scale(0)', INOUT], [en, 'transform:scale(1)'], [99.9, 'transform:scale(1)'], [100, 'transform:scale(0)']]);
    s += `<clipPath id="c${i}"><circle cx="${ox}" cy="${oy}" r="1500" style="transform-origin:${ox}px ${oy}px;${A(k, P)}"/></clipPath><g clip-path="url(#c${i})">${screen(i)}</g>`;
    // anneau qui précède la révélation
    const ring = kf([[0, 'transform:scale(0);opacity:1'], [st, 'transform:scale(0);opacity:1', EXPO], [r(st + 100 / n * .5), 'transform:scale(1);opacity:0'], [100, 'transform:scale(1);opacity:0']]);
    s += `<circle cx="${ox}" cy="${oy}" r="120" fill="none" stroke="${cols[i][1]}" stroke-width="6" style="transform-origin:${ox}px ${oy}px;${A(ring, P)}"/>`;
  }
  s += `<g style="mix-blend-mode:difference">${title(c, P, '#fff', { fs: 96 })}${tag(c, '#fff')}</g>`;
  return s;
};

// 06 scroll : cartes qui s'empilent (sticky stacking) + mot géant qui défile avec skew de vitesse
S.scroll = (c, P) => {
  const [bg, fg, ...pal] = c.colors; let s = `<rect width="${W}" height="${H}" fill="${bg}"/>`;
  const mq = kf([[0, 'transform:translateX(0) skewX(0deg)'], [10, 'transform:translateX(0) skewX(0deg)', 'cubic-bezier(.5,0,.5,1)'], [45, 'transform:translateX(-700px) skewX(-14deg)', 'cubic-bezier(.5,0,.5,1)'], [80, 'transform:translateX(-1400px) skewX(0deg)'], [100, 'transform:translateX(-1400px) skewX(0deg)']]);
  s += `<g style="${A(mq, P)}"><text x="40" y="250" fill="${fg}" fill-opacity=".16" style="font-family:${SANS};font-weight:700;font-size:260px;letter-spacing:-.05em">scroll scroll scroll scroll</text></g>`;
  const cw = 620, ch = 300, cx = (W - cw) / 2;
  pal.forEach((col, i) => {
    const st = 6 + i * 16, en = st + 18, ty = 90 + i * 22;
    const after = Math.max(0, 3 - i);
    const k = kf([[0, `transform:translateY(${H}px) scale(1) rotate(${i % 2 ? 3 : -3}deg)`], [st, `transform:translateY(${H}px) scale(1) rotate(${i % 2 ? 3 : -3}deg)`, EXPO], [en, `transform:translateY(0) scale(1) rotate(0deg)`], [70, `transform:translateY(0) scale(${r(1 - after * .05)}) rotate(0deg)`, IN], [86, `transform:translateY(-${H + 200}px) scale(${r(1 - after * .05)}) rotate(0deg)`], [100, `transform:translateY(-${H + 200}px) scale(1) rotate(0deg)`]]);
    s += `<g style="transform-origin:${W / 2}px ${ty}px;${A(k, P, (3 - i) * 0)}"><rect x="${cx}" y="${ty}" width="${cw}" height="${ch}" rx="22" fill="${col}"/><text x="${cx + 34}" y="${ty + 70}" fill="${bg}" style="font-family:${SANS};font-weight:700;font-size:44px;letter-spacing:-.03em">0${i + 1}</text><rect x="${cx + 34}" y="${ty + ch - 60}" width="${180 + i * 40}" height="14" rx="7" fill="${bg}" fill-opacity=".6"/></g>`;
  });
  s += title(c, P, fg) + tag(c, fg);
  return s;
};

// 07 kinetic type : lettres en masque (expo), vague d'étirement scaleY en cascade, sortie
S.type = (c, P) => {
  const [bg, fg, ac] = c.colors; let s = `<rect width="${W}" height="${H}" fill="${bg}"/>`;
  const word = 'kinetic', fs = 290, x = 40, y = 330;
  const k = kf([[0, `${T(0, 300)};`], [4, T(0, 300), EXPO], [24, T(0, 0)], [80, T(0, 0), IN], [92, T(0, -330)], [100, T(0, -330)]]);
  const wave = kf([[0, 'transform:scaleY(1)'], [34, 'transform:scaleY(1)', INOUT], [44, 'transform:scaleY(1.45)', BACK], [58, 'transform:scaleY(1)'], [100, 'transform:scaleY(1)']]);
  s += `<clipPath id="kl"><rect x="0" y="${y - 330}" width="${W}" height="340"/></clipPath><g clip-path="url(#kl)">`;
  let cx = x;
  [...word].forEach((ch, i) => {
    const w = wordWidth(ch, fs);
    s += `<g style="${A(k, P, i * 0.05)}"><g style="transform-origin:${r(cx)}px ${y}px;${A(wave, P, i * 0.05)}"><text x="${r(cx)}" y="${y}" fill="${i === 6 ? ac : fg}" style="font-family:${SANS};font-weight:700;font-size:${fs}px">${ch}</text></g></g>`;
    cx += w;
  });
  s += `</g><rect x="0" y="${y + 6}" width="${W}" height="8" fill="${fg}"/>`;
  s += title(c, P, fg, { fs: 120 }) + tag(c, fg);
  return s;
};

// 08 loops : pendulum wave, chaque point a sa période, tous se réalignent à la fin du cycle
S.loops = (c, P) => {
  const [bg, fg, a1, a2] = c.colors; let s = `<rect width="${W}" height="${H}" fill="${bg}"/>`;
  const n = 18, x0 = 110, gap = (W - 220) / (n - 1);
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const [c1, c2] = [hex(a1), hex(a2)];
  const k = kf([[0, T(0, -150)], [100, T(0, 150)]]);
  for (let i = 0; i < n; i++) {
    const cycles = 10 + i, d = P / (2 * cycles), t = i / (n - 1);
    const col = `rgb(${c1.map((v, j) => Math.round(v + (c2[j] - v) * t)).join(',')})`;
    s += `<line x1="${r(x0 + i * gap)}" y1="80" x2="${r(x0 + i * gap)}" y2="400" stroke="${fg}" stroke-opacity=".08" stroke-width="2"/>`;
    s += `<g style="animation:${k} ${r(d)}s ${SINE} 0s infinite alternate both"><circle cx="${r(x0 + i * gap)}" cy="240" r="21" fill="${col}"/></g>`;
  }
  s += title(c, P, fg, { fs: 112 }) + tag(c, fg);
  return s;
};

// 09 logo : forme qui naît en back, se transforme carré → cercle, light sweep, wordmark qui glisse de derrière
S.logo = (c, P) => {
  const [bg, fg, ac] = c.colors; let s = `<rect width="${W}" height="${H}" fill="${bg}"/>`;
  const cx = 340, cy = 250, sz = 220;
  const pop = kf([[0, 'transform:scale(0) rotate(-90deg)'], [4, 'transform:scale(0) rotate(-90deg)', BACK2], [22, 'transform:scale(1) rotate(45deg)'], [30, 'transform:scale(1) rotate(45deg)', SNAP], [44, 'transform:scale(1) rotate(180deg)'], [84, 'transform:scale(1) rotate(180deg)', 'cubic-bezier(.5,-0.5,.8,.3)'], [94, 'transform:scale(0) rotate(270deg)'], [100, 'transform:scale(0) rotate(270deg)']]);
  const morph = kf([[0, 'rx:0px'], [30, 'rx:0px', SNAP], [44, `rx:${sz / 2}px`], [100, `rx:${sz / 2}px`]]);
  s += `<clipPath id="lg"><rect x="${cx - sz / 2}" y="${cy - sz / 2}" width="${sz}" height="${sz}" style="${A(morph, P)};transform-origin:${cx}px ${cy}px;${''}"/></clipPath>`;
  // wordmark : glisse depuis derrière la forme
  const wm = kf([[0, T(-260, 0)], [40, T(-260, 0), EXPO], [60, T(0, 0)], [80, T(0, 0), IN], [90, T(-260, 0)], [100, T(-260, 0)]]);
  s += `<clipPath id="wmc"><rect x="${cx + 10}" y="120" width="800" height="200"/></clipPath><g clip-path="url(#wmc)"><g style="${A(wm, P)}"><text x="${cx + 150}" y="${cy + 60}" fill="${fg}" style="font-family:${SANS};font-weight:700;font-size:170px;letter-spacing:-.05em">studio</text></g></g>`;
  const sweep = kf([[0, T(-400, 0)], [48, T(-400, 0), 'cubic-bezier(.4,0,.2,1)'], [62, T(400, 0)], [100, T(400, 0)]]);
  s += `<g style="transform-origin:${cx}px ${cy}px;${A(pop, P)}"><rect x="${cx - sz / 2}" y="${cy - sz / 2}" width="${sz}" height="${sz}" fill="${fg}" style="${A(morph, P)}"/><g clip-path="url(#lg)"><g style="${A(sweep, P)}"><rect x="${cx - 60}" y="${cy - 300}" width="70" height="600" fill="${ac}" fill-opacity=".85" transform="rotate(20 ${cx} ${cy})"/></g></g></g>`;
  // remet la forme devant le wordmark
  s += title(c, P, fg, { fs: 120 }) + tag(c, fg);
  return s;
};

// 10 editorial : volets (shutter) qui se lèvent en cascade, image qui respire 1.15 → 1, titre serif
S.editorial = (c, P) => {
  const [bg, fg, ac, sky1, sky2, ground] = c.colors; let s = `<rect width="${W}" height="${H}" fill="${bg}"/>`;
  const ix = 560, iy = 60, iw = 580, ih = 400;
  s += `<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky1}"/><stop offset=".64" stop-color="${sky2}"/><stop offset=".64" stop-color="${ground}"/><stop offset="1" stop-color="${bg}"/></linearGradient><clipPath id="im"><rect x="${ix}" y="${iy}" width="${iw}" height="${ih}"/></clipPath></defs>`;
  const sc = kf([[0, 'transform:scale(1.18)'], [6, 'transform:scale(1.18)', 'cubic-bezier(.2,0,0,1)'], [80, 'transform:scale(1)'], [100, 'transform:scale(1)']]);
  s += `<g clip-path="url(#im)"><g style="transform-origin:${ix + iw / 2}px ${iy + ih / 2}px;${A(sc, P)}"><rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" fill="url(#sk)"/><circle cx="${ix + 380}" cy="${iy + 215}" r="62" fill="${ac}"/><rect x="${ix}" y="${iy + 256}" width="${iw}" height="3" fill="${bg}" fill-opacity=".4"/></g>`;
  const n = 6, pw = iw / n;
  for (let i = 0; i < n; i++) {
    const k = kf([[0, T(0, 0)], [6, T(0, 0), 'cubic-bezier(.77,0,.18,1)'], [34, T(0, -ih - 4)], [80, T(0, -ih - 4), 'cubic-bezier(.77,0,.18,1)'], [98, T(0, 0)], [100, T(0, 0)]]);
    s += `<g style="${A(k, P, i * 0.06)}"><rect x="${r(ix + i * pw - .5)}" y="${iy}" width="${r(pw + 1)}" height="${ih}" fill="${bg}"/></g>`;
  }
  s += `</g>`;
  ['La lenteur', 'comme luxe.'].forEach((l, i) => {
    const k = kf([[0, T(0, 100)], [14, T(0, 100), 'cubic-bezier(.16,1,.3,1)'], [40, T(0, 0)], [80, T(0, 0), 'cubic-bezier(.7,0,.84,0)'], [92, T(0, -100)], [100, T(0, -100)]]);
    s += `<clipPath id="e${i}"><rect x="40" y="${120 + i * 96}" width="520" height="100"/></clipPath><g clip-path="url(#e${i})"><g style="${A(k, P, i * .12)}"><text x="56" y="${200 + i * 96}" fill="${fg}" style="font-family:${SERIF};font-size:92px;font-style:${i ? 'italic' : 'normal'};letter-spacing:-.02em">${esc(l)}</text></g></g>`;
  });
  s += title(c, P, fg, { fs: 120 }) + tag(c, fg);
  return s;
};

// 11 elastic : blob qui s'accroupit, saute étiré, s'écrase, rebondit en gelée (skew amorti)
S.elastic = (c, P) => {
  const [bg, fg, ac] = c.colors; let s = `<rect width="${W}" height="${H}" fill="${bg}"/>`;
  const gx = 780, gy = 420, R = 84;
  const K = [[0, 0, 1, 1, 0, 'ease-in-out'], [12, 0, 1.3, .72, 0, 'cubic-bezier(.2,.9,.3,1)'], [16, -30, .78, 1.3, 0, 'cubic-bezier(.15,.7,.35,1)'], [38, -185, .95, 1.05, 0, 'cubic-bezier(.6,0,.85,.4)'], [54, -10, .82, 1.22, 0, 'linear'], [56, 0, 1.42, .66, 0, 'cubic-bezier(.2,.9,.3,1)'], [62, 0, .9, 1.1, 10, 'ease-in-out'], [68, 0, 1.06, .95, -7, 'ease-in-out'], [74, 0, .97, 1.03, 4, 'ease-in-out'], [80, 0, 1.01, .99, -2, 'ease-in-out'], [86, 0, 1, 1, 0]];
  const pos = kf(K.map(([p, y, , , , e]) => [p, T(0, y), e]).concat([[100, T(0, 0)]]));
  const sq = kf(K.map(([p, , sx, sy, sk, e]) => [p, `transform:scale(${sx},${sy}) skewX(${sk}deg)`, e]).concat([[100, 'transform:scale(1,1) skewX(0deg)']]));
  const sh = kf(K.map(([p, y, , , , e]) => [p, `transform:scaleX(${r(1 + y / 330)});opacity:${r(.3 + y / 900)}`, e]).concat([[100, 'transform:scaleX(1);opacity:.3']]));
  s += `<g style="transform-origin:${gx}px ${gy + 6}px;${A(sh, P)}"><ellipse cx="${gx}" cy="${gy + 6}" rx="${R}" ry="10" fill="${fg}"/></g>`;
  s += `<g style="${A(pos, P)}"><g style="transform-origin:${gx}px ${gy}px;${A(sq, P)}"><ellipse cx="${gx}" cy="${gy - R}" rx="${R}" ry="${R}" fill="${ac}"/><circle cx="${gx - 28}" cy="${gy - R - 14}" r="10" fill="${fg}"/><circle cx="${gx + 28}" cy="${gy - R - 14}" r="10" fill="${fg}"/></g></g>`;
  // titre qui sursaute à l'impact
  const bump = kf([[0, T(0, 0)], [56, T(0, 0), 'cubic-bezier(.2,.9,.3,1)'], [59, T(0, 10)], [70, T(0, 0)], [100, T(0, 0)]]);
  s += `<g style="${A(bump, P)}">${title(c, P, fg, { fs: 132 })}</g>` + tag(c, fg);
  return s;
};

// 12 glitch : mot calme, salves de tranches décalées en steps, canaux RVB, bande de scan
S.glitch = (c, P) => {
  const [bg, fg, red, cyan] = c.colors; let s = `<rect width="${W}" height="${H}" fill="${bg}"/>`;
  const word = c.word, fs = 230, x = 50, y = 320;
  const t = fill => `<text x="${x}" y="${y}" fill="${fill}" style="font-family:${MONO};font-weight:700;font-size:${fs}px;letter-spacing:-.04em">${esc(word)}</text>`;
  const bursts = [[18, 24], [52, 55], [76, 84]];
  const burst = (d, ph) => { const fr = [[0, 'transform:translateX(0)']]; bursts.forEach(([a, b], j) => { fr.push([a, 'transform:translateX(0)']); for (let p = a; p < b; p += 1.5) fr.push([r(p + .01), `transform:translateX(${r(d * Math.sin((p + ph) * 7.3 + j))}px)`]); fr.push([b, 'transform:translateX(0)']); }); fr.push([100, 'transform:translateX(0)']); return kf(fr); };
  const chan = (d) => { const fr = [[0, 'opacity:0;transform:translateX(0)']]; bursts.forEach(([a, b]) => { fr.push([a, 'opacity:0;transform:translateX(0)']); fr.push([r(a + .01), `opacity:1;transform:translateX(${d}px)`]); fr.push([r(b - .5), `opacity:1;transform:translateX(${-d / 2}px)`]); fr.push([b, 'opacity:0;transform:translateX(0)']); }); fr.push([100, 'opacity:0']); return kf(fr); };
  s += `<g style="mix-blend-mode:screen"><g style="${A(chan(-16), P)};animation-timing-function:steps(1,end)">${t(red)}</g><g style="${A(chan(14), P)};animation-timing-function:steps(1,end)">${t(cyan)}</g></g>`;
  const bands = [[100, 60, 60], [160, 34, -90], [194, 46, 40], [240, 28, -140], [268, 70, 30]];
  bands.forEach(([by, bh, d], i) => { s += `<clipPath id="g${i}"><rect x="0" y="${by}" width="${W}" height="${bh}"/></clipPath><g clip-path="url(#g${i})"><g style="${A(burst(d, i), P)};animation-timing-function:steps(1,end)">${t(fg)}</g></g>`; });
  s += `<rect x="0" y="${y + 10}" width="${W}" height="${H}" fill="${bg}"/>`;
  const scan = kf([[0, T(0, -60)], [100, T(0, H)]]);
  s += `<g style="${A(scan, P * .5)}"><rect x="0" y="0" width="${W}" height="40" fill="${fg}" fill-opacity=".07"/></g>`;
  for (let i = 0; i < H; i += 4) s += `<rect x="0" y="${i}" width="${W}" height="1" fill="#000" fill-opacity=".35"/>`;
  KF += '@keyframes blink{50%{opacity:0}}';
  s += `<g style="animation:blink 1.06s steps(1,end) infinite"><rect x="${r(x + word.length * fs * .58)}" y="${y - 170}" width="100" height="180" fill="${fg}"/></g>`;
  s += title(c, P, fg, { fs: 112 }) + tag(c, fg);
  return s;
};

// 13 swiss : champ de Truchet, quarts de tour sur le tempo (120 bpm, 500 ms), gros disque sur le temps fort
S.swiss = (c, P) => {
  const [bg, fg, ac] = c.colors; let s = `<rect width="${W}" height="${H}" fill="${bg}"/>`;
  const sz = 116, cols = 10, rows = 3, ox = 20, oy = 84, beats = 8;
  for (let gy = 0; gy < rows; gy++) for (let gx = 0; gx < cols; gx++) {
    const x = ox + gx * sz, y = oy + gy * sz, rot0 = ((gx * 7 + gy * 5) % 4) * 90, off = (gx + gy) % 2;
    const fr = []; let a = rot0; fr.push([0, `transform:rotate(${a}deg)`]);
    [0, 2, 4, 6].forEach(b0 => { const b = b0 + off; fr.push([r(b / beats * 100), `transform:rotate(${a}deg)`, SNAP]); a += 90; fr.push([r((b + .55) / beats * 100), `transform:rotate(${a}deg)`]); });
    fr.push([100, `transform:rotate(${a}deg)`]);
    const k = kf(fr), red = (gx * 3 + gy * 7) % 11 === 0;
    s += `<g style="transform-origin:${x + sz / 2}px ${y + sz / 2}px;${A(k, P)}"><path d="M${x} ${y} H${x + sz} A${sz} ${sz} 0 0 1 ${x} ${y + sz} Z" fill="${red ? ac : fg}"/></g>`;
  }
  const disc = kf([[0, 'transform:scale(0)'], [0.1, 'transform:scale(0)', 'cubic-bezier(.2,1.6,.4,1)'], [10, 'transform:scale(1)'], [45, 'transform:scale(1)', SNAP], [50, 'transform:scale(0)'], [50.1, 'transform:scale(0)', 'cubic-bezier(.2,1.6,.4,1)'], [60, 'transform:scale(1)'], [95, 'transform:scale(1)', SNAP], [100, 'transform:scale(0)']]);
  s += `<g style="transform-origin:${ox + 7 * sz}px ${oy + 1 * sz}px;${A(disc, P)}"><circle cx="${ox + 7 * sz}" cy="${oy + 1 * sz}" r="${sz}" fill="${ac}"/></g>`;
  s += `<rect x="0" y="${oy + rows * sz}" width="${W}" height="${H}" fill="${bg}"/>`;
  s += title(c, P, fg, { fs: 120 }) + tag(c, fg);
  return s;
};

// 14 video script : mots plein écran en coupes franches, punch-in à chaque cut, barre de lecture
S.script = (c, P) => {
  const words = c.words, cols = c.colors, n = words.length; let s = '';
  words.forEach((w, i) => {
    const [bgc, fgc] = cols[i % cols.length], st = r(i / n * 100), en = r((i + 1) / n * 100);
    const vis = kf([[0, 'opacity:0'], [st, 'opacity:1'], [en, 'opacity:0'], [100, 'opacity:0']].map(([p, css]) => [p, css, 'steps(1,end)']));
    const punch = kf([[0, 'transform:scale(1.35)'], [st, 'transform:scale(1.35)', EXPO], [r(st + 100 / n * .45), 'transform:scale(1)'], [en, 'transform:scale(.97)'], [100, 'transform:scale(.97)']]);
    const fs = Math.min(250, 250 * 1060 / wordWidth(w, 250)), ww = wordWidth(w, fs);
    s += `<g style="${A(vis, P)}"><rect width="${W}" height="${H}" fill="${bgc}"/><g style="transform-origin:${W / 2}px 300px;${A(punch, P)}"><text x="${r((W - ww) / 2)}" y="380" fill="${fgc}" style="font-family:${SANS};font-weight:700;font-size:${fs}px;letter-spacing:${TRACK}em">${esc(w)}</text></g></g>`;
  });
  const bar = kf([[0, 'transform:scaleX(0)'], [100, 'transform:scaleX(1)']]);
  s += `<g style="mix-blend-mode:difference"><rect x="56" y="${H - 34}" width="${W - 112}" height="4" fill="#fff" fill-opacity=".3"/><g style="transform-origin:56px 0;${A(bar, P)}"><rect x="56" y="${H - 34}" width="${W - 112}" height="4" fill="#fff"/></g>${tag(c, '#fff')}</g>`;
  return s;
};

// 15 compositing : plan A en Ken Burns, whip pan avec traînée vers le plan B, lower third, safe area
S.compositing = (c, P) => {
  const [s1, s2, s3, n1, n2, n3, fg, ac] = c.colors; let s = '';
  const shotA = `<defs><linearGradient id="sa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s1}"/><stop offset=".6" stop-color="${s2}"/><stop offset="1" stop-color="${s3}"/></linearGradient><linearGradient id="sb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${n1}"/><stop offset=".7" stop-color="${n2}"/><stop offset="1" stop-color="${n3}"/></linearGradient></defs>`;
  const A_ = `<rect width="${W}" height="${H}" fill="url(#sa)"/><circle cx="780" cy="300" r="120" fill="#FFE7A0"/><path d="M0 430 L240 300 L420 380 L640 250 L900 400 L1200 300 V630 H0Z" fill="${s3}"/><path d="M0 520 L300 420 L600 500 L900 430 L1200 520 V630 H0Z" fill="#000" fill-opacity=".35"/>`;
  const B_ = `<rect width="${W}" height="${H}" fill="url(#sb)"/><circle cx="330" cy="200" r="70" fill="#F4F1FF"/><path d="M0 470 L200 380 L460 450 L700 330 L1000 440 L1200 380 V630 H0Z" fill="${n3}"/>${[...Array(40)].map((_, i) => `<circle cx="${(i * 197) % 1200}" cy="${(i * 89) % 300}" r="${1 + (i % 3)}" fill="#fff" fill-opacity=".7"/>`).join('')}`;
  const kb = kf([[0, 'transform:scale(1)'], [46, 'transform:scale(1.12)'], [100, 'transform:scale(1.12)']]);
  const whipA = kf([[0, T(0, 0)], [40, T(0, 0), 'cubic-bezier(.7,0,1,1)'], [48, T(-W, 0)], [100, T(-W, 0)]]);
  const whipB = kf([[0, T(W, 0)], [40, T(W, 0), 'cubic-bezier(0,0,.2,1)'], [52, T(0, 0)], [100, T(0, 0)]]);
  const kb2 = kf([[0, 'transform:scale(1.1)'], [48, 'transform:scale(1.1)'], [100, 'transform:scale(1)']]);
  s += shotA;
  // traînée : copies décalées pendant le whip (motion blur)
  for (let i = 4; i >= 0; i--) {
    const op = i ? .18 : 1, d = i * 0.018;
    s += `<g style="${A(whipA, P, d)};opacity:${op}"><g style="transform-origin:780px 300px;${A(kb, P)}">${A_}</g></g>`;
    s += `<g style="${A(whipB, P, d)};opacity:${op}"><g style="transform-origin:330px 200px;${A(kb2, P)}">${B_}</g></g>`;
  }
  // lower third sur le plan B
  const bar = kf([[0, 'transform:scaleY(0)'], [56, 'transform:scaleY(0)', EXPO], [62, 'transform:scaleY(1)'], [92, 'transform:scaleY(1)', IN], [97, 'transform:scaleY(0)'], [100, 'transform:scaleY(0)']]);
  const tx = kf([[0, T(-420, 0)], [58, T(-420, 0), EXPO], [70, T(0, 0)], [90, T(0, 0), IN], [96, T(-420, 0)], [100, T(-420, 0)]]);
  s += `<g style="transform-origin:90px 466px;${A(bar, P)}"><rect x="90" y="384" width="8" height="82" fill="${ac}"/></g><clipPath id="lt"><rect x="106" y="370" width="600" height="110"/></clipPath><g clip-path="url(#lt)"><g style="${A(tx, P)}"><text x="114" y="424" fill="${fg}" style="font-family:${SANS};font-weight:700;font-size:44px;letter-spacing:-.02em">Nuit polaire</text><text x="116" y="458" fill="${fg}" fill-opacity=".8" style="font-family:${SANS};font-size:22px">Plan 02 · Ken Burns 1.1 → 1</text></g></g>`;
  // coins de safe area
  const k = 40, m = [W * .05, H * .05];
  s += `<g stroke="${fg}" stroke-width="3" fill="none" opacity=".8"><path d="M${m[0]} ${m[1] + k}V${m[1]}H${m[0] + k}"/><path d="M${W - m[0] - k} ${m[1]}H${W - m[0]}V${m[1] + k}"/><path d="M${m[0]} ${H - m[1] - k}V${H - m[1]}H${m[0] + k}"/><path d="M${W - m[0] - k} ${H - m[1]}H${W - m[0]}V${H - m[1] - k}"/></g>`;
  KF += '@keyframes rec{50%{opacity:.2}}';
  s += `<circle cx="${W - m[0] - 18}" cy="${m[1] + 70}" r="9" fill="#FF2D2D" style="animation:rec 1s steps(1,end) infinite"/>`;
  s += `<text x="${m[0] + 14}" y="${m[1] + 40}" fill="${fg}" style="font-family:${SANS};font-weight:700;font-size:17px">${esc(c.name)}</text><text x="${W - m[0] - 36}" y="${m[1] + 76}" fill="${fg}" text-anchor="end" style="font-family:${SANS};font-weight:700;font-size:17px">${esc(c.num)}</text>`;
  s += title(c, P, fg, { fs: 104, x: m[0] + 10, y: 590 });
  return s;
};

// 00 index : 15 tuiles aux couleurs des skills, qui pop en diagonale (back) et repartent
S.index = (c, P, all) => {
  const [bg, fg] = c.colors; let s = `<rect width="${W}" height="${H}" fill="${bg}"/>`;
  const items = all.filter(x => x.name !== 'motion-library'), tw = 210, th = 108, ox = 56, oy = 84, g = 8;
  items.forEach((it, i) => {
    const gx = i % 5, gy = Math.floor(i / 5), x = ox + gx * (tw + g), y = oy + gy * (th + g), d = (gx + gy) * 0.05;
    const k = kf([[0, 'transform:scale(0) rotate(-8deg)'], [4, 'transform:scale(0) rotate(-8deg)', BACK2], [24, 'transform:scale(1) rotate(0deg)'], [80, 'transform:scale(1) rotate(0deg)', 'cubic-bezier(.5,-0.4,.8,.3)'], [92, 'transform:scale(0) rotate(8deg)'], [100, 'transform:scale(0) rotate(8deg)']]);
    const [tb, tf] = it.tile || (Array.isArray(it.colors[0]) ? it.colors[0] : [it.colors[0], it.colors[1]]);
    s += `<g style="transform-origin:${x + tw / 2}px ${y + th / 2}px;${A(k, P, d)}"><rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="10" fill="${tb}"/><text x="${x + 16}" y="${y + th - 18}" fill="${tf}" style="font-family:${SANS};font-weight:700;font-size:22px;letter-spacing:-.02em">${esc(it.title)}</text><text x="${x + 16}" y="${y + 30}" fill="${tf}" fill-opacity=".7" style="font-family:${SANS};font-weight:700;font-size:14px">${esc(it.num)}</text></g>`;
  });
  s += title(c, P, fg, { fs: 100 }) + tag(c, fg);
  return s;
};

const specs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
for (const c of specs) {
  const dir = path.join(ROOT, c.name);
  if (!fs.existsSync(dir)) { console.warn('skip :', c.name); continue; }
  KF = ''; uid = 0;
  const body = S[c.scene](c, c.period || 3, specs);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><style>@media (prefers-reduced-motion:reduce){*{animation:none!important}}${KF}</style><clipPath id="frame"><rect width="${W}" height="${H}"/></clipPath><g clip-path="url(#frame)">${body}</g></svg>`;
  fs.writeFileSync(path.join(dir, 'cover.svg'), svg);
  console.log('ok', c.name);
}
