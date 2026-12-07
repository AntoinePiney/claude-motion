# Glitch / Digital — effets signature

Shaders en GLSL ES 1.0 style three.js `ShaderMaterial` (three injecte `texture2D` / `gl_FragColor` pour WebGL2). Uniforms communs : `uTex` (image/vidéo), `uRes` (px), `uTime` (s), `uAmount` (0..1 piloté par GSAP, jamais laissé à 1). `hash` = celui de SKILL.md § 7. Valeurs *(conv.)* = conventions de métier. Sécurité WCAG 2.3.1 : relire SKILL.md § 6 avant tout effet qui change la luminance d'une grande surface.

| # | Effet | Ce qu'on voit | Famille |
|---|---|---|---|
| 1 | Pixel Sort | coulures de pixels triés par luminance au-dessus d'un seuil | codec / art numérique |
| 2 | Datamosh Bloom | l'image précédente "coule" dans le mouvement de la suivante | codec |
| 3 | Bitcrush / Posterize | couleurs réduites à 2–8 niveaux, aplats durs | numérique |
| 4 | Bayer Dither | trame ordonnée 1-bit à 2 couleurs | écran 1-bit |
| 5 | CRT Barrel + Scanlines | écran bombé, lignes, vignettage | CRT |
| 6 | Phosphor Persistence | traînée verte qui s'éteint en ~4 frames | CRT / terminal |
| 7 | VHS Tracking | lignes qui tremblent, bande de bruit qui remonte, chroma décalée | VHS |
| 8 | Interlace Tear | lignes paires/impaires décalées pendant un mouvement | vidéo entrelacée |
| 9 | ASCII Render | image ou vidéo rendue en caractères | terminal |
| 10 | Digital Decay | mosaïque qui grossit 4 → 32 px puis cut | codec |
| 11 | Terminal Boot | log de démarrage en rafales et attentes | terminal |
| 12 | RGB Split on Velocity | aberration chromatique proportionnelle à la vitesse de scroll | numérique |
| 13 | Remotion Seeded Glitch | bursts déterministes frame par frame | vidéo |

---

## 1. Pixel Sort
Quand : visuel de campagne, transition lente (1–2 s), pochette. Éviter : temps réel plein écran sur mobile (CPU). Seuil 0.35–0.7, colonnes = coulure verticale, lignes = horizontale.
```js
const L = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;   // pondération WCAG (sRGB non linéarisé : approx. suffisante)
function pixelSort(ctx, w, h, threshold = 0.5) {                 // tri vertical des segments plus clairs que le seuil
  const img = ctx.getImageData(0, 0, w, h), d = img.data, t = threshold * 255;
  for (let x = 0; x < w; x++) {
    let y = 0;
    while (y < h) {
      while (y < h && L(...d.subarray((y * w + x) * 4, (y * w + x) * 4 + 3)) < t) y++;
      const start = y;
      while (y < h && L(...d.subarray((y * w + x) * 4, (y * w + x) * 4 + 3)) >= t) y++;
      if (y - start < 2) continue;
      const seg = [];
      for (let k = start; k < y; k++) { const i = (k * w + x) * 4; seg.push(d.slice(i, i + 4)); }
      seg.sort((a, b) => L(a[0], a[1], a[2]) - L(b[0], b[1], b[2]));
      seg.forEach((px, j) => d.set(px, ((start + j) * w + x) * 4));
    }
  }
  ctx.putImageData(img, 0, 0);
}
```
Animation : pré-calculer 6–8 états (seuil 1 → 0.4) dans des `ImageBitmap`, les afficher en `steps` à 8–12 fps ; chaque état part de l'image source (`drawImage`) car le tri est destructif. AE : plugins dédiés ou rendu offline de cette fonction en séquence d'images.

## 2. Datamosh Bloom (feedback)
Quand : transition entre deux plans, clip musical. Éviter : interface, texte. Durée 0.5–2 s puis "I-frame" (cut propre).
```glsl
uniform sampler2D uPrev, uCurr; uniform float uMosh, uFlow; uniform vec2 uRes; varying vec2 vUv;
float lum(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
void main(){
  vec2 px = 1.0 / uRes;
  float l  = lum(texture2D(uCurr, vUv).rgb);
  vec2 g   = vec2(lum(texture2D(uCurr, vUv + vec2(px.x, 0.0)).rgb) - l,
                  lum(texture2D(uCurr, vUv + vec2(0.0, px.y)).rgb) - l);   // pseudo flux optique
  vec4 prev = texture2D(uPrev, vUv - g * uFlow);                           // le passé glisse le long du gradient
  gl_FragColor = mix(texture2D(uCurr, vUv), prev, uMosh);
}
```
Ping-pong : deux `WebGLRenderTarget`, on rend dans A en lisant B (`uPrev`), puis on échange. `uMosh` 0.9–0.97 pendant le mosh, 0 = I-frame ; `uFlow` 0.2–1 *(conv.)*. Vidéo : vrai datamosh en supprimant les I-frames du flux encodé.

## 3. Bitcrush / Posterize
Quand : bascule vers un état "dégradé", hover brutaliste. Niveaux 2–8 par canal ; animer le nombre de niveaux en paliers (8 → 4 → 2 → 8), jamais en continu.
```glsl
uniform float uLevels;                    // 2..8
vec3 c = texture2D(uTex, vUv).rgb;
c = floor(c * uLevels) / (uLevels - 1.0); // uLevels niveaux exacts, 0 et 1 inclus
gl_FragColor = vec4(min(c, 1.0), 1.0);
```
Sans WebGL (SVG, applicable à du HTML) :
```html
<filter id="crush"><feComponentTransfer>
  <feFuncR type="discrete" tableValues="0 .33 .66 1"/><feFuncG type="discrete" tableValues="0 .33 .66 1"/><feFuncB type="discrete" tableValues="0 .33 .66 1"/>
</feComponentTransfer></filter>
```
Bitcrush spatial (résolution) : dessiner dans un canvas à 1/8 de la taille, afficher à 800 % avec `image-rendering: pixelated`.

## 4. Bayer Dither
Quand : DA 1-bit, rendu "Mac 1984 / Game Boy", portraits graphiques. Éviter : facteur d'échelle non entier.
```glsl
uniform vec3 uInk, uPaper; uniform float uPixel;   // uPixel = 1, 2 ou 3 px physiques
float bayer2(vec2 a){ a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer4(vec2 a){ return bayer2(0.5 * a) * 0.25 + bayer2(a); }   // = matrice 4×4 / 16
float bayer8(vec2 a){ return bayer4(0.5 * a) * 0.25 + bayer2(a); }   // = matrice 8×8 / 64
void main(){
  vec2 cell = floor(gl_FragCoord.xy / uPixel);
  vec2 uv   = (cell + 0.5) * uPixel / uRes;                       // échantillonne au centre de la cellule
  float l   = dot(texture2D(uTex, uv).rgb, vec3(0.2126, 0.7152, 0.0722));
  float t   = bayer4(cell) + 0.5 / 16.0;                         // seuil centré
  gl_FragColor = vec4(mix(uInk, uPaper, step(t, l)), 1.0);
}
```
`bayer2` reproduit la matrice [[0,2],[3,1]]/4 ; la récursion donne exactement la 4×4 `0 8 2 10 / 12 4 14 6 / 3 11 1 9 / 15 7 13 5` (/16). Transition : animer la luminance (`l * uAmount`) en `steps(6)` = l'image "se tramifie". Diffusion d'erreur (Floyd–Steinberg) = rendu plus organique mais non parallélisable : offline uniquement.

## 5. CRT Barrel + Scanlines
Quand : "écran" diégétique, intro rétro. k = 0.05–0.12 *(conv.)*.
```glsl
uniform float uK;
vec2 barrel(vec2 uv, float k){ vec2 c = uv * 2.0 - 1.0; c *= 1.0 + k * dot(c, c); return c * 0.5 + 0.5; }
void main(){
  vec2 uv = barrel(vUv, uK);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
  vec3 col  = texture2D(uTex, uv).rgb;
  col      *= 0.8 + 0.2 * sin(uv.y * uRes.y * 3.14159265);                  // 1 ligne sombre / 2 px
  col      *= 0.9 + 0.1 * sin(gl_FragCoord.x * 2.0943951);                  // masque RGB vertical, période 3 px
  vec2 v    = uv * (1.0 - uv);
  col      *= pow(v.x * v.y * 16.0, 0.2);                                    // vignette
  gl_FragColor = vec4(col, 1.0);
}
```
Scanlines indexées sur `uv` (après courbure) : elles se courbent avec l'écran, ce qui vend l'effet. Garder la période ≥ 2 px physiques, sinon moiré.

## 6. Phosphor Persistence
Quand : texte ou tracé vectoriel qui bouge sur fond noir (oscilloscope, radar, terminal vert). Canvas 2D :
```js
function frame() {
  ctx.fillStyle = "rgba(0, 0, 0, 0.18)";       // demi-vie ≈ ln 0.5 / ln 0.82 ≈ 3.5 frames
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#33ff66"; drawScene(ctx);
  requestAnimationFrame(frame);
}
```
Alpha 0.1 = longue traînée (radar), 0.3 = courte (terminal). Normaliser à 60 Hz : `a = 1 - (1 - 0.18) ** (dt / 16.67)`.

## 7. VHS Tracking
```glsl
void main(){
  float tq    = floor(uTime * 30.0);                                  // 30 fps, cadence vidéo
  float line  = floor(vUv.y * uRes.y / 2.0);                          // lignes de 2 px
  float band  = 1.0 - smoothstep(0.0, 0.06, abs(vUv.y - fract(uTime * 0.12)));  // bande qui remonte en ~8 s
  vec2 uv     = vUv;
  uv.x       += (hash(vec2(line, tq)) - 0.5) * 0.004 * uAmount;               // tremblement de ligne
  uv.x       += band * (hash(vec2(line, tq + 1.0)) - 0.5) * 0.06 * uAmount;   // déchirure dans la bande
  float off   = 0.003 * uAmount;                                              // chroma qui bave
  vec3 col    = vec3(texture2D(uTex, uv + vec2(off, 0.0)).r, texture2D(uTex, uv).g, texture2D(uTex, uv - vec2(off, 0.0)).b);
  col        += band * (hash(gl_FragCoord.xy + tq) - 0.5) * 0.25 * uAmount;   // neige dans la bande
  gl_FragColor = vec4(col, 1.0);
}
```
(`vUv.y` croît vers le haut dans three.js : `fract(uTime·0.12)` fait monter la bande.)

## 8. Interlace Tear
Quand : objet rapide dans un univers "vidéo". Pendant le mouvement seulement, 2–6 frames.
```glsl
float odd = mod(floor(gl_FragCoord.y), 2.0);
vec2 uv = vUv + vec2(odd * uTear, 0.0);     // uTear = vitesse_x × 1 frame / largeur, ex. 0.004–0.01
```
CSS approché : pseudo-élément clone décalé de `--tear` px, masqué par `repeating-linear-gradient(#000 0 1px, transparent 1px 2px)` (`mask-image`).

## 9. ASCII Render
```js
const RAMP = " .:-=+*#%@";                               // du clair au dense (fond sombre)
function ascii(src, pre, cols = 100) {
  const sw = src.videoWidth || src.naturalWidth, sh = src.videoHeight || src.naturalHeight;
  const rows = Math.round((cols * sh) / sw / 2);         // un glyphe monospace ≈ 2× plus haut que large
  const c = ascii.c ??= document.createElement("canvas"); c.width = cols; c.height = rows;
  const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(src, 0, 0, cols, rows);
  const d = x.getImageData(0, 0, cols, rows).data; let out = "";
  for (let i = 0; i < d.length; i += 4) {
    const l = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
    out += RAMP[Math.min(RAMP.length - 1, (l * RAMP.length) | 0)];
    if ((i / 4 + 1) % cols === 0) out += "\n";
  }
  pre.textContent = out;
}
```
`pre` : `font: 10px/1 ui-monospace, monospace; letter-spacing: 0` ; rafraîchir à 12–15 fps (`gsap.ticker` + accumulateur), pas à 60. `aria-hidden="true"` sur le `pre`, alternative texte sur le conteneur.

## 10. Digital Decay (transition)
Quand : transition de page/plan "corrompue". Escalade puis cut, jamais l'inverse en premier.
```glsl
uniform float uBlock;                                     // taille de bloc en px
vec2 uv = (floor(vUv * uRes / uBlock) + 0.5) * uBlock / uRes;
gl_FragColor = texture2D(uTex, uv);
```
```js
const tl = gsap.timeline();
[4, 8, 16, 32].forEach((b, i) => tl.set(u.uBlock, { value: b }, i * (2 / 30)));   // un palier toutes les 2 frames @30
tl.add(swapScene, "+=0.066")
  .set(u.uBlock, { value: 16 }, "+=0.033").set(u.uBlock, { value: 4 }, "+=0.066").set(u.uBlock, { value: 1 }, "+=0.066");
```
Total ≈ 470 ms. Combiner avec Macroblock Corruption (patterns § 6) sur les paliers 16–32 pour un rendu codec.

## 11. Terminal Boot
Rythme : rafales rapides (30–60 ms/ligne) cassées par des attentes (300–700 ms) sur les "vérifications" ; dernière ligne = message de marque + curseur.
```js
const rand = mulberry32(11);                              // PRNG seedé (SKILL.md § 4.3)
const lines = ["BOOT v2.4.1", "MEM CHECK ........ 65536K", "[ OK ] mount /dev/disk0", "[ OK ] net link up",
  "loading assets ...", "[ OK ] 128 assets", "READY."];
const tl = gsap.timeline(); let t = 0;
lines.forEach((txt) => {
  tl.call(() => log.insertAdjacentText("beforeend", txt + "\n"), null, t);
  t += txt.includes("...") ? 0.3 + rand() * 0.4 : 0.03 + rand() * 0.03;
});
tl.call(() => caret.classList.add("blink"), null, t);       // curseur 530 ms, arrêt < 5 s
```
`log` : `<pre aria-live="off">` ; une seule annonce finale (`aria-live="polite"` sur un nœud séparé). Skippable au clic, une fois par session.

## 12. RGB Split on Velocity
L'aberration n'apparaît que quand ça bouge vite, et se résorbe seule.
```css
.vel { text-shadow: calc(var(--split, 0px) * -1) 0 rgb(255 42 109 / .8), var(--split, 0px) 0 rgb(5 217 232 / .8); }
```
```js
let split = 0;
ScrollTrigger.create({ onUpdate: (s) => { split = Math.max(split, Math.min(Math.abs(s.getVelocity()) / 400, 6)); } });
gsap.ticker.add(() => {
  split *= Math.pow(0.85, gsap.ticker.deltaRatio());       // décroissance indépendante du Hz
  el.style.setProperty("--split", split.toFixed(2) + "px");
});
```
Max 6 px ; 2400 px/s de scroll pour l'atteindre. Reduced motion : ne pas brancher le listener.

## 13. Remotion Seeded Glitch
```tsx
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
export const Glitchy: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const q = Math.floor(frame / 2);                         // nouvel état toutes les 2 frames (15 fps @30)
  const on = random(`on-${q}`) > 0.85;                     // ~15 % des paliers en burst
  const top = random(`top-${q}`) * 80, h = 4 + random(`h-${q}`) * 14;
  const dx = on ? (random(`dx-${q}`) - 0.5) * 24 : 0;
  return (
    <AbsoluteFill>
      {children}
      {on && <AbsoluteFill style={{ clipPath: `inset(${top}% 0 ${100 - top - h}% 0)`, transform: `translateX(${dx}px)` }}>{children}</AbsoluteFill>}
    </AbsoluteFill>
  );
};
```
`random(seed)` (Remotion) est déterministe pour une seed donnée : rendu identique sur tous les threads, contrairement à `Math.random()`. Pour placer les bursts sur des événements précis (transitoires audio), remplacer le tirage par une liste de frames.

---

## Sources
- https://en.wikipedia.org/wiki/Ordered_dithering
- https://en.wikipedia.org/wiki/Datamoshing
- https://github.com/kimasendorf/ASDFPixelSort
- https://www.remotion.dev/docs/random
- https://thebookofshaders.com/10/
- https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feDisplacementMap
- https://www.w3.org/WAI/WCAG21/Understanding/three-flashes-or-below-threshold.html
