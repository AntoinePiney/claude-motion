// Génère cover.svg pour chaque skill motion-* à partir de covers.json.
// Tout est calculé : la courbe tracée, les positions image par image et l'animation CSS utilisent le vrai cubic-bezier / ressort.
// Usage : node covers.mjs covers.json
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const W = 1200, H = 630;

// --- maths ---
function bezier([x1, y1, x2, y2]) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = t => ((ax * t + bx) * t + cx) * t, sy = t => ((ay * t + by) * t + cy) * t;
  const dx = t => (3 * ax * t + 2 * bx) * t + cx;
  return x => { // résout t pour x (Newton + bissection), retourne y
    let t = x;
    for (let i = 0; i < 8; i++) { const e = sx(t) - x, d = dx(t); if (Math.abs(e) < 1e-6) break; if (Math.abs(d) < 1e-6) break; t -= e / d; }
    let lo = 0, hi = 1; if (t < 0 || t > 1 || Math.abs(sx(t) - x) > 1e-4) { t = x; for (let i = 0; i < 40; i++) { sx(t) < x ? lo = t : hi = t; t = (lo + hi) / 2; } }
    return sy(t);
  };
}
function spring({ stiffness = 300, damping = 20, mass = 1 }) {
  // oscillateur amorti, x0 = 0 -> 1, v0 = 0 ; renvoie f(t en s) et une durée de stabilisation
  const w0 = Math.sqrt(stiffness / mass), z = damping / (2 * Math.sqrt(stiffness * mass));
  const f = t => {
    if (z < 1) { const wd = w0 * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + (z * w0 / wd) * Math.sin(wd * t)); }
    if (z === 1) return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
    const r1 = -w0 * (z - Math.sqrt(z * z - 1)), r2 = -w0 * (z + Math.sqrt(z * z - 1));
    return 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
  };
  let T = 0.1; for (let t = 0.05; t < 6; t += 0.01) { if (Math.abs(f(t) - 1) > 0.002) T = t; }
  return { f, T: T + 0.05, z };
}
const r = n => Math.round(n * 10) / 10;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// --- composants ---
function graph(c, ease, label, x0 = 80, y0 = 150, gw = 400, gh = 340) {
  // grille + courbe valeur/temps + poignées
  let lo = -0.1, hi = 1.15; for (let i = 0; i <= 100; i++) { const v = ease(i / 100); lo = Math.min(lo, v - 0.08); hi = Math.max(hi, v + 0.08); }
  if (c.bezier && !c.steps && !(c.spring && c.motif === 'spring')) { lo = Math.min(lo, c.bezier[1] - 0.08, c.bezier[3] - 0.08); hi = Math.max(hi, c.bezier[1] + 0.08, c.bezier[3] + 0.08); }
  const Y = v => y0 + gh - ((v - lo) / (hi - lo)) * gh, X = t => x0 + t * gw;
  let s = `<g stroke="${c.fg}" stroke-opacity=".12" stroke-width="1">`;
  for (let i = 0; i <= 10; i++) s += `<line x1="${r(X(i / 10))}" y1="${Y(lo)}" x2="${r(X(i / 10))}" y2="${Y(hi)}"/>`;
  s += `</g><line x1="${X(0)}" y1="${r(Y(0))}" x2="${X(1)}" y2="${r(Y(0))}" stroke="${c.fg}" stroke-opacity=".4"/><line x1="${X(0)}" y1="${r(Y(1))}" x2="${X(1)}" y2="${r(Y(1))}" stroke="${c.fg}" stroke-opacity=".4" stroke-dasharray="3 5"/>`;
  if (c.bezier && !c.steps && !(c.spring && c.motif === 'spring')) {
    const [a, b, d, e] = c.bezier;
    s += `<g stroke="${c.accent}" stroke-width="1.5"><line x1="${X(0)}" y1="${r(Y(0))}" x2="${r(X(a))}" y2="${r(Y(b))}"/><line x1="${X(1)}" y1="${r(Y(1))}" x2="${r(X(d))}" y2="${r(Y(e))}"/></g><circle cx="${r(X(a))}" cy="${r(Y(b))}" r="6" fill="${c.bg}" stroke="${c.accent}" stroke-width="2"/><circle cx="${r(X(d))}" cy="${r(Y(e))}" r="6" fill="${c.bg}" stroke="${c.accent}" stroke-width="2"/>`;
  }
  let p = ''; for (let i = 0; i <= 200; i++) { const t = i / 200; p += (i ? 'L' : 'M') + r(X(t)) + ' ' + r(Y(ease(t))); }
  s += `<path d="${p}" fill="none" stroke="${c.fg}" stroke-width="3" stroke-linecap="round"/>`;
  // points échantillonnés (1 point par frame à 24 fps sur 1s) : lecture de la vitesse
  for (let i = 0; i <= 24; i++) { const t = i / 24; s += `<circle cx="${r(X(t))}" cy="${r(Y(ease(t)))}" r="2.6" fill="${c.accent}"/>`; }
  s += `<text x="${x0}" y="${y0 + gh + 32}" class="m">${esc(label)}</text>`;
  return s;
}

function motif(c, ease, kf, dur) {
  const x0 = 560, x1 = 1120, cy = 330; let s = '';
  const strip = (n, fn) => { let o = ''; for (let i = 0; i <= n; i++) o += fn(i / n, i, n); return o; };
  switch (c.motif) {
    case 'stagger': {
      // barres décalées : chaque barre suit la même courbe, retard constant
      for (let i = 0; i < 9; i++) {
        const y = 175 + i * 32; s += `<rect x="${x0}" y="${y}" width="540" height="18" fill="${c.fg}" fill-opacity=".06"/>`;
        s += `<rect class="a" x="${x0}" y="${y}" width="540" height="18" fill="${i % 3 ? c.fg : c.accent}" style="transform-origin:${x0}px 0;animation:sx ${dur}s ${kf} ${(i * 0.06).toFixed(2)}s infinite alternate"/>`;
      }
      break;
    }
    case 'type': {
      const word = (c.title || 'MOTION').toUpperCase().slice(0, 9);
      s += `<clipPath id="cl"><rect x="${x0}" y="230" width="560" height="130"/></clipPath><g clip-path="url(#cl)">`;
      [...word].forEach((ch, i) => s += `<text class="a big" x="${x0 + i * 62}" y="340" fill="${i === 0 ? c.accent : c.fg}" style="animation:ty ${dur}s ${kf} ${(i * 0.05).toFixed(2)}s infinite alternate">${esc(ch)}</text>`);
      s += `</g>`; break;
    }
    case 'mask': {
      s += `<rect x="${x0}" y="170" width="540" height="320" fill="${c.fg}" fill-opacity=".08"/><rect class="a" x="${x0}" y="170" width="540" height="320" fill="${c.accent}" style="animation:clip ${dur}s ${kf} infinite alternate"/>`;
      s += `<rect class="a" x="${x0 + 40}" y="210" width="460" height="240" fill="${c.fg}" fill-opacity=".9" style="transform-origin:${x0 + 270}px 330px;animation:sc ${dur}s ${kf} infinite alternate;clip-path:inset(0 0 0 0)"/>`;
      break;
    }
    case 'loop': {
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; s += `<circle class="a" cx="${r(840 + Math.cos(a) * 110)}" cy="${r(cy + Math.sin(a) * 110)}" r="11" fill="${i % 4 ? c.fg : c.accent}" style="animation:pu 1.2s ${kf} ${(-i * 0.1).toFixed(2)}s infinite alternate;transform-origin:${r(840 + Math.cos(a) * 110)}px ${r(cy + Math.sin(a) * 110)}px"/>`; }
      break;
    }
    case 'draw': {
      s += `<path class="a" d="M640 430 L760 200 L880 430 M690 335 H830 M940 430 V210 C1080 200 1080 320 940 320 C1100 320 1100 440 940 430" fill="none" stroke="${c.accent}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" style="animation:dr ${dur}s ${kf} infinite alternate"/>`;
      break;
    }
    case 'squash': {
      // balle : squash à l'impact, volume conservé sx = 1/sy
      s += `<line x1="${x0}" y1="470" x2="${x1}" y2="470" stroke="${c.fg}" stroke-width="3"/>`;
      s += strip(8, (t, i) => { const x = x0 + 40 + t * 480, h = 4 * t * (1 - t) * 4 % 1; const y = 450 - Math.abs(Math.sin(t * Math.PI * 2)) * 240 * (1 - t * 0.35); const sy = y > 430 ? 0.6 : 1 + (450 - y) / 900, sx = 1 / sy; return `<ellipse cx="${r(x)}" cy="${r(y - 20 * sy + 20)}" rx="${r(22 * sx)}" ry="${r(22 * sy)}" fill="${i === 8 ? c.accent : c.fg}" fill-opacity="${r(0.2 + 0.8 * t)}"/>`; });
      break;
    }
    case 'glitch': {
      for (let i = 0; i < 14; i++) { const y = 170 + i * 23, w = 160 + ((i * 97) % 380), o = ((i * 53) % 70) - 35; s += `<rect class="a" x="${x0 + 20 + o}" y="${y}" width="${w}" height="${(i % 3) + 6}" fill="${i % 5 ? c.fg : c.accent}" style="animation:gl 0.9s steps(${3 + (i % 4)}) ${(i * 0.07).toFixed(2)}s infinite"/>`; }
      s += `<text class="big" x="${x0 + 26}" y="${cy + 30}" fill="${c.accent}" fill-opacity=".85" style="mix-blend-mode:screen">${esc((c.title || '').toUpperCase().slice(0, 8))}</text><text class="big" x="${x0 + 20}" y="${cy + 26}" fill="${c.fg}">${esc((c.title || '').toUpperCase().slice(0, 8))}</text>`;
      break;
    }
    case 'grid': {
      for (let gx = 0; gx < 8; gx++) for (let gy = 0; gy < 5; gy++) { const x = x0 + gx * 68, y = 170 + gy * 64, d = (gx + gy) * 0.06; s += `<rect class="a" x="${x}" y="${y}" width="60" height="56" fill="${(gx + gy) % 5 ? c.fg : c.accent}" style="transform-origin:${x + 30}px ${y + 28}px;animation:rt ${dur}s ${kf} ${d.toFixed(2)}s infinite alternate"/>`; }
      break;
    }
    case 'scroll': {
      for (let i = 0; i < 4; i++) { const k = [0.25, 0.5, 0.75, 1][i]; s += `<g class="a" style="animation:ty${i} ${dur * 2}s ${kf} infinite alternate">${[0, 1, 2].map(j => `<rect x="${x0 + i * 140}" y="${150 + j * 130}" width="${120}" height="${100 - i * 12}" fill="${i === 3 ? c.accent : c.fg}" fill-opacity="${0.25 + k * 0.6}"/>`).join('')}</g>`; }
      break;
    }
    case 'transition': {
      s += `<rect x="${x0}" y="170" width="540" height="320" fill="${c.fg}" fill-opacity=".08"/><rect class="a" x="${x0 + 30}" y="380" width="120" height="80" fill="${c.accent}" style="animation:ct ${dur}s ${kf} infinite alternate"/>`;
      break;
    }
    case 'micro': {
      s += `<rect x="760" y="290" width="160" height="80" rx="40" fill="${c.fg}" fill-opacity=".15"/><circle class="a" cx="800" cy="330" r="32" fill="${c.accent}" style="animation:tg ${dur}s ${kf} infinite alternate"/>`;
      break;
    }
    default: { // 'curve' / 'spring' : onion skin d'un objet sur la trajectoire
      s += `<line x1="${x0 + 20}" y1="${cy}" x2="${x1 - 20}" y2="${cy}" stroke="${c.fg}" stroke-opacity=".25"/>`;
      s += strip(24, (t, i) => `<rect x="${r(x0 + 20 + ease(t) * 470)}" y="${cy - 30 + (i % 2 ? 46 : -46) * 0}" width="4" height="60" fill="${c.fg}" fill-opacity="${r(0.15 + 0.5 * t)}"/>`);
      s += `<rect class="a" x="${x0 + 20}" y="${cy + 70}" width="60" height="60" fill="${c.accent}" style="animation:mv ${dur}s ${kf} infinite alternate"/>`;
    }
  }
  return s;
}

function build(c) {
  let ease, kf, dur = 1.2, label;
  if (c.spring && c.motif === 'spring') {
    const sp = spring(c.spring); dur = Math.min(2.4, sp.T);
    ease = t => sp.f(t * sp.T);
    // CSS linear() échantillonné depuis le ressort (même maths que la courbe tracée)
    const pts = []; for (let i = 0; i <= 40; i++) pts.push(r(sp.f((i / 40) * sp.T) * 1000) / 1000);
    kf = `linear(${pts.join(',')})`;
    label = `spring k=${c.spring.stiffness} c=${c.spring.damping} m=${c.spring.mass ?? 1} · ζ=${sp.z.toFixed(2)} · ${Math.round(sp.T * 1000)}ms`;
  } else if (c.steps) {
    const n = c.steps; ease = t => Math.min(1, Math.floor(t * n) / n + (t >= 1 ? 1 / n : 0)); kf = `steps(${n})`; label = `steps(${n}) · jump-end`;
  } else {
    ease = bezier(c.bezier); kf = `cubic-bezier(${c.bezier.join(',')})`; label = `cubic-bezier(${c.bezier.join(', ')})`;
  }
  const css = `.t{font:700 64px/1 "Helvetica Neue",Helvetica,Arial,sans-serif;letter-spacing:-.02em}.s{font:400 22px/1.3 "Helvetica Neue",Helvetica,Arial,sans-serif}.m{font:500 15px ui-monospace,Menlo,monospace;fill:${c.fg};fill-opacity:.7}.big{font:800 110px/1 "Helvetica Neue",Helvetica,Arial,sans-serif;letter-spacing:-.04em}
@keyframes mv{to{transform:translateX(450px)}}@keyframes sx{from{transform:scaleX(0)}to{transform:scaleX(1)}}@keyframes ty{from{transform:translateY(130px)}to{transform:translateY(0)}}
@keyframes clip{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}@keyframes sc{from{transform:scale(1.15);opacity:0}to{transform:scale(1);opacity:1}}
@keyframes pu{from{transform:scale(.3);opacity:.3}to{transform:scale(1);opacity:1}}@keyframes dr{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes gl{0%{transform:translateX(0)}25%{transform:translateX(-24px)}50%{transform:translateX(18px)}75%{transform:translateX(-6px)}}
@keyframes rt{from{transform:rotate(0) scale(1)}to{transform:rotate(90deg) scale(.55)}}@keyframes ct{to{transform:translate(-30px,-210px) scale(4.5,4)}}@keyframes tg{to{transform:translateX(80px)}}
${[0, 1, 2, 3].map(i => `@keyframes ty${i}{to{transform:translateY(${-(i + 1) * 30}px)}}`).join('')}
@media (prefers-reduced-motion:reduce){.a{animation:none!important}}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<style>${css}</style>
<rect width="${W}" height="${H}" fill="${c.bg}"/>
<text x="80" y="104" class="t" fill="${c.fg}">${esc(c.title)}</text>
<text x="1120" y="70" class="m" text-anchor="end">${esc(c.name)}</text>
${graph(c, ease, label)}
${motif(c, ease, kf, dur)}
<text x="560" y="${H - 48}" class="s" fill="${c.fg}" fill-opacity=".85">${esc(c.tagline)}</text>
</svg>`;
}

const specs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
for (const c of specs) {
  const dir = path.join(ROOT, c.name);
  if (!fs.existsSync(dir)) { console.warn('skip, dossier absent :', c.name); continue; }
  fs.writeFileSync(path.join(dir, 'cover.svg'), build(c));
  console.log('ok', c.name);
}
