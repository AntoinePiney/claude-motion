# Editorial — effets signature

Tokens : `edOut` = `cubic-bezier(0.16,1,0.3,1)` / `expo.out` ; `edInOut` = `cubic-bezier(0.76,0,0.24,1)` / `power3.inOut`. Amplitudes et durées = conventions de craft sauf mention. Imports GSAP 3.13+ (tous plugins gratuits, inclus dans `gsap`). Chaque effet : à envelopper dans `gsap.matchMedia()` `(prefers-reduced-motion: no-preference)` ; fallback = opacité 0→1 en 400 ms.

Règle de dosage : **un effet signature par page** (deux si l'un est global, ex. grain). Ils perdent leur valeur en se cumulant.

| # | Effet | Ce qu'on voit | Durée / ease |
|---|---|---|---|
| 1 | Shutter Reveal | l'image apparaît derrière 4–7 lames verticales qui se rétractent en cascade | 1000 ms, edInOut, each 60 ms |
| 2 | Split Image | l'image arrive en 2 moitiés qui glissent en sens opposés et se rejoignent | 1400 ms, edOut |
| 3 | Iris | ouverture circulaire depuis un point (clic, centre) | 1100 ms, edInOut |
| 4 | Letterbox | deux bandes noires ramènent le cadre en 2.39:1 | 1200 ms, edInOut |
| 5 | Breathing Image | l'image respire en scale 1 ↔ 1.04, sans fin perceptible | 8 s par demi-cycle, sine.inOut |
| 6 | Rack Focus | passage flou → net avec léger recul, comme une mise au point | 1400 ms, power2.out |
| 7 | Film Grain | grain photographique fixe à 10 fps sur toute la page | boucle 1 s, steps |
| 8 | Liquid Hover (SVG) | l'image ondule puis se fige au survol | 1200 ms, expo.out |
| 9 | Displacement Hover (WebGL) | image A se déforme et se fond en image B suivant une texture | 1200 ms in / 900 ms out |
| 10 | Noise Dissolve | transition par grain : les pixels basculent selon un bruit | 1400 ms, power2.inOut |
| 11 | Serif Line Choreography | lignes qui montent, mot italique d'accent légèrement en retard | 900 + 1100 ms |
| 12 | Trailer Tracking | titre en capitales espacées qui se resserre lentement | 2400 ms, power2.out |
| 13 | Cinema Timing (Remotion) | reveal, hold, cut comptés en frames 24 | 29 f / 38 f / hold ≥ 48 f |

---

## 1. Shutter Reveal
Quand : image héros de section, galerie de 1–2 images. Éviter : grilles de 6+ images (effet store vénitien). Paramètres : n = 4–7 lames, each 0.05–0.08 s, `from: "start"` (lecture) ou `"center"` (ouverture).
```js
function shutter(fig, n = 5) {               // fig : position:relative; overflow:hidden
  const bands = Array.from({ length: n }, (_, i) => {
    const b = document.createElement("span");
    Object.assign(b.style, { position: "absolute", top: 0, bottom: 0,
      left: `${(i * 100) / n}%`, width: `${100 / n + 0.2}%`,   // +0.2 % : pas de liseré subpixel
      background: "var(--paper, #f4f1ec)" });
    fig.appendChild(b); return b;
  });
  return gsap.timeline({ onComplete: () => bands.forEach((b) => b.remove()) })
    .to(bands, { scaleY: 0, transformOrigin: "50% 0%", duration: 1, ease: "power3.inOut",
      stagger: { each: 0.06, from: "start" } })
    .from(fig.querySelector("img"), { scale: 1.12, duration: 1.6, ease: "expo.out" }, 0);
}
```
Transform-only (scaleY) : composité, contrairement à un clip-path par lame.

## 2. Split Image
Quand : portrait vertical, couverture d'article. Éviter : image avec visage au centre exact (la couture passe dans le nez).
```html
<figure class="split"><div class="half"><img src="a.jpg" alt=""></div><div class="half"><img src="a.jpg" alt="Légende"></div></figure>
```
```css
.split { display: grid; grid-template-columns: 1fr 1fr; aspect-ratio: 4 / 5; overflow: hidden; }
.half { position: relative; overflow: hidden; }
.half img { position: absolute; top: 0; left: 0; height: 100%; width: 200%; max-width: none; object-fit: cover; }
.half:nth-child(2) img { left: -100%; }       /* même image, moitié droite */
```
```js
gsap.timeline({ defaults: { duration: 1.4, ease: "expo.out" } })
  .from(".split .half:nth-child(1)", { yPercent: 100 })
  .from(".split .half:nth-child(2)", { yPercent: -100 }, 0.08)
  .from(".split img", { scale: 1.1, duration: 1.8 }, 0);
```
Variante 3–4 colonnes : alterner `yPercent ±100`, `left: -100% × index`, width = n × 100 %.

## 3. Iris
Quand : ouverture d'un film, passage index → projet depuis le point cliqué. Référence directe aux iris de Saul Bass. Éviter : plus d'une fois par visite.
```js
function iris(el, x = innerWidth / 2, y = innerHeight / 2) {
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)); // coin le plus loin
  return gsap.fromTo(el, { clipPath: `circle(0px at ${x}px ${y}px)` },
    { clipPath: `circle(${r}px at ${x}px ${y}px)`, duration: 1.1, ease: "power3.inOut" });
}
```
Depuis le centre en pourcentage : `circle(71% at 50% 50%)` suffit (le % de `circle()` se rapporte à √(w²+h²)/√2, le coin est à 70.7 %).

## 4. Letterbox
Quand : passage en mode "film" (vidéo plein écran, séquence narrative). Éviter : mobile portrait (les bandes mangent l'écran) → désactiver si `innerWidth / innerHeight < 1`.
```css
.lb { position: fixed; left: 0; right: 0; height: max(0px, calc((100svh - 100vw / 2.39) / 2));
  background: #000; transform: scaleY(0); z-index: 50; pointer-events: none; }
.lb.top { top: 0; transform-origin: 50% 0%; }  .lb.bottom { bottom: 0; transform-origin: 50% 100%; }
```
```js
gsap.to(".lb", { scaleY: 1, duration: 1.2, ease: "power3.inOut" });   // sortie : scaleY 0, 0.7 s
```
2.39:1 = standard anamorphique (SMPTE 1971) ; 1.85:1 si l'on veut un cadre moins marqué.

## 5. Breathing Image
Quand : hero immobile longtemps (hôtellerie, mode). Éviter : plusieurs images qui respirent en phase (effet "page qui pulse").
```js
const breathe = gsap.to(".hero img", { scale: 1.04, duration: 8, ease: "sine.inOut", yoyo: true, repeat: -1 });
ScrollTrigger.create({ trigger: ".hero", onToggle: (s) => breathe.paused(!s.isActive) }); // pause hors écran
```
Amplitude 1.03–1.05, demi-cycle 6–10 s : sous le seuil où l'on "voit" le mouvement, au-dessus de l'image figée. WCAG 2.2.2 : mouvement auto > 5 s à côté d'autre contenu ⇒ prévoir un moyen de l'arrêter (bouton pause vidéo/hero, ou pas de boucle en reduced motion).

## 6. Rack Focus
Quand : apparition d'un visuel unique, sortie d'un preloader. Éviter : plusieurs éléments en même temps (`filter: blur` repeint à chaque frame).
```js
gsap.fromTo(".focus", { filter: "blur(12px)", scale: 1.04 },
  { filter: "blur(0px)", scale: 1, duration: 1.4, ease: "power2.out", clearProps: "filter" });
```
Texte : blur ≤ 6 px. Toujours finir à `blur(0px)` puis `clearProps` : un filtre résiduel force une couche et peut adoucir le rendu.

## 7. Film Grain
Quand : DA photo argentique, mode, vin. Éviter : sur UI dense ou sur fond blanc pur (le grain se lit comme de la saleté). Opacité 0.05–0.10, 8–12 fps.
```css
.grain::after {
  content: ""; position: fixed; inset: -50%; pointer-events: none; z-index: 100; opacity: .07;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  animation: grain 1s steps(1) infinite;
}
@keyframes grain {
  0% { transform: translate(0, 0) }      10% { transform: translate(-5%, -8%) }
  20% { transform: translate(-12%, 4%) } 30% { transform: translate(6%, -14%) }
  40% { transform: translate(-4%, 12%) } 50% { transform: translate(-13%, 6%) }
  60% { transform: translate(10%, 2%) }  70% { transform: translate(0, 10%) }
  80% { transform: translate(3%, 15%) }  90% { transform: translate(-9%, 7%) }
}
@media (prefers-reduced-motion: reduce) { .grain::after { animation: none; } }
```
`steps(1)` par segment : 10 sauts/s, pas de glissement (un grain qui glisse se lit comme une texture en mouvement). `stitchTiles='stitch'` : tuile sans couture. Bruit fin et équilibré : couvert par l'exception "fine patterns" de WCAG 2.3.1.

## 8. Liquid Hover (SVG filter)
Quand : cartes projet, 1 image survolée à la fois. Éviter : grandes images > 1200 px de large (filtre CPU sur certains navigateurs), Safari à tester.
```html
<svg width="0" height="0" style="position:absolute"><filter id="liquid">
  <feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves="2" seed="3" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G"/>
</filter></svg>
```
```js
const disp = document.querySelector("#liquid feDisplacementMap");
card.addEventListener("pointerenter", () => {
  img.style.filter = "url(#liquid)";
  gsap.fromTo(disp, { attr: { scale: 40 } }, { attr: { scale: 0 }, duration: 1.2, ease: "expo.out",
    onComplete: () => (img.style.filter = "") });
});
```
Formule (MDN) : `P'(x,y) = P(x + scale·(XC − 0.5), y + scale·(YC − 0.5))` ; `scale` 20–50 px, `baseFrequency` anisotrope (x < y) = ondulation horizontale, plus "eau" que "bruit".

## 9. Displacement Hover (WebGL)
Quand : index de projets, image A → image B au survol. Éviter : plus de ~6 canvas WebGL par page (un seul renderer partagé si plus).
```js
import * as THREE from "three";
const load = (u) => { const t = new THREE.TextureLoader().load(u); t.colorSpace = THREE.SRGBColorSpace; return t; };
const uniforms = { uA: { value: load(a) }, uB: { value: load(b) }, uDisp: { value: load(dispMap) },
  uProgress: { value: 0 }, uIntensity: { value: 0.3 } };
const mat = new THREE.ShaderMaterial({ uniforms,
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    uniform sampler2D uA, uB, uDisp; uniform float uProgress, uIntensity; varying vec2 vUv;
    void main(){
      float d = texture2D(uDisp, vUv).r;
      vec4 a = texture2D(uA, vUv + vec2(d * uIntensity * uProgress, 0.0));
      vec4 b = texture2D(uB, vUv - vec2(d * uIntensity * (1.0 - uProgress), 0.0));
      gl_FragColor = mix(a, b, uProgress);
    }` });
el.addEventListener("pointerenter", () => gsap.to(uniforms.uProgress, { value: 1, duration: 1.2, ease: "expo.out" }));
el.addEventListener("pointerleave", () => gsap.to(uniforms.uProgress, { value: 0, duration: 0.9, ease: "power3.inOut" }));
// rendre via gsap.ticker uniquement pendant les tweens (onUpdate) ; plan à l'aspect de l'image
```
`uIntensity` 0.2–0.4 ; texture de déplacement en niveaux de gris (bruit doux, stries diagonales, nuage). La texture *est* la DA : des stries fines = sec et graphique, un nuage = liquide.

## 10. Noise Dissolve
Quand : transition entre deux visuels plein cadre, slider de campagne. Éviter : textes fins (ils se désagrègent en poussière illisible).
```glsl
uniform sampler2D uFrom, uTo, uNoise; uniform float uProgress; varying vec2 vUv;
void main(){
  float s = 0.15;                                     // largeur du front de transition
  float n = texture2D(uNoise, vUv).r;
  float t = uProgress * (1.0 + s) - s;               // -s → 1
  float m = smoothstep(t, t + s, n);                 // 1 = encore "from"
  gl_FragColor = mix(texture2D(uTo, vUv), texture2D(uFrom, vUv), m);
}
```
`uProgress` 0 → 1 en 1.4 s `power2.inOut`. `s` 0.05 = coupe granuleuse, 0.3 = fondu tacheté. Le `(1 + s)` garantit 100 % "from" à 0 et 100 % "to" à 1.

## 11. Serif Line Choreography
Quand : titres serif avec un mot en italique (convention presse mode). Éviter : plus d'un mot d'accent par titre.
```js
SplitText.create(".title", { type: "lines,words", mask: "lines", autoSplit: true, onSplit(self) {
  const accent = self.words.filter((w) => w.closest("em"));
  return gsap.timeline()
    .from(self.lines, { yPercent: 100, duration: 0.9, stagger: 0.1, ease: "expo.out" })
    .from(accent, { yPercent: 35, opacity: 0, duration: 1.1, ease: "expo.out" }, 0.25);
}});
```
Le retard de 150–250 ms sur l'accent crée la "respiration" du titre sans stagger de caractères.

## 12. Trailer Tracking
Quand : carton de titre plein écran, intro vidéo, lancement de collection. Éviter : texte sur plusieurs lignes (le resserrement change la césure → faire une ligne par élément, `white-space: nowrap`).
```js
gsap.fromTo(".card-title", { letterSpacing: "0.45em", opacity: 0 },
  { letterSpacing: "0.08em", opacity: 1, duration: 2.4, ease: "power2.out" });
```
Capitales, corps ≥ 48 px, opacité atteinte dans le premier tiers. `letter-spacing` déclenche du layout : un seul élément isolé, jamais une liste.

## 13. Cinema Timing (Remotion, 24 fps)
Quand : film de marque, teaser. Conversion : frames = ms × 24 / 1000. Mask 1200 ms = 29 f, scale 1600 ms = 38 f, hold ≥ 48 f (2 s), fondu au noir 12–24 f, cut sec entre plans de même valeur.
```tsx
import { AbsoluteFill, Easing, Img, interpolate, useCurrentFrame } from "remotion";
const ed = Easing.bezier(0.16, 1, 0.3, 1);
export const Reveal: React.FC<{ src: string }> = ({ src }) => {
  const f = useCurrentFrame();
  const inset = interpolate(f, [0, 29], [100, 0], { easing: ed, extrapolateRight: "clamp" });
  const scale = interpolate(f, [0, 38], [1.15, 1], { easing: ed, extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ clipPath: `inset(${inset}% 0% 0% 0%)` }}>
      <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale})` }} />
    </AbsoluteFill>
  );
};
```
Montage : couper sur le hold, jamais pendant un mouvement d'entrée ; titres posés sur les temps forts de la musique.

---

## Sources
- https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feTurbulence
- https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feDisplacementMap
- https://gsap.com/docs/v3/Plugins/SplitText/
- https://en.wikipedia.org/wiki/Saul_Bass
- https://en.wikipedia.org/wiki/Anamorphic_format
- https://www.w3.org/WAI/WCAG21/Understanding/three-flashes-or-below-threshold.html
- https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
