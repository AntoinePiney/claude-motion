# Logo reveal — Effets signature

Effets nommés, en complément des 8 typologies de [reveal-typologies.md](reveal-typologies.md). Chaque fiche : rendu, quand / éviter, paramètres, code, compat Lottie. Frames à 25 fps sauf mention ; valeurs **[craft]** = conventions de studio.

Index : R1 Light sweep · R2 Counter zoom-through · R3 Logo as container · R4 Construction reveal · R5 3D extrude turn · R6 Sonic sync · R7 Audio-reactive mark · R8 Lens reveal · R9 Gooey merge · R10 Slot roll lockup · R11 Iris out · R12 Mosaic resolve · R13 Pattern collapse · R14 Endframe / packshot

---

## R1 — Light sweep (shine)

Rendu : un reflet diagonal traverse le logo une fois, juste après le hit.
Quand : marques premium, métal, auto, endframe. Éviter : en boucle dans un header (bijou cheap) et sur logo déjà animé dans le même temps.
Paramètres : un seul passage, départ hit + 200-400 ms, 600-900 ms `cubic-bezier(0.65,0,0.35,1)`, bande 8-15 % de la largeur, angle 100-115°, opacité max 0.5-0.65.

```css
.logo-shine { position: relative; width: 240px; aspect-ratio: 3 / 1; background: var(--brand);
  -webkit-mask: url(logo.svg) center / contain no-repeat; mask: url(logo.svg) center / contain no-repeat; }
.logo-shine::after { content: ""; position: absolute; inset: 0;
  background: linear-gradient(105deg, transparent 42%, rgb(255 255 255 / .6) 50%, transparent 58%) 100% 0 / 250% 100% no-repeat;
  animation: sweep 800ms cubic-bezier(.65,0,.35,1) 2.3s both; }
@keyframes sweep { to { background-position: 0 0; } }
```
`mask-image` est Baseline (unprefixed) depuis décembre 2023 ; garder `-webkit-mask` pour les anciens WebKit. AE : CC Light Sweep (Direction 105°, Shape Smooth, Width selon taille, Sweep Intensity 50-70) ou rectangle dégradé en alpha matte du logo. Lottie : effet CC non exporté → rectangle à gradient fill en matte (vérifier gradient + matte dans le tableau airbnb pour la plateforme cible).

## R2 — Counter zoom-through

Rendu : la caméra plonge dans le contre-poinçon d'une lettre (le trou du O, du a, du e) ; la scène suivante est déjà visible à travers et finit plein cadre.
Quand : transition logo → contenu, intro de film de marque, ouverture d'event. Éviter : logos sans contre-forme fermée.
Paramètres : scale 1 → 30-80, origine au centre du contre-poinçon, `power4.in` ou `expo.in` 0.9-1.3 s (accélère jusqu'à la coupe), motion blur en vidéo.

```html
<div class="stage">
  <div class="next">…scène suivante…</div>
  <svg class="cover" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g class="zoom">
      <!-- fond plein percé du contre-poinçon (evenodd) + glyphes par-dessus -->
      <path fill="#0d0d0d" fill-rule="evenodd" d="M-4000-4000H4400V4200H-4000Z M[COUNTER_PATH]"/>
      <path fill="#f2f2f2" d="[LOGO_PATH]"/>
    </g>
  </svg>
</div>
```
```js
gsap.to(".zoom", { scale: 60, svgOrigin: "212 104", duration: 1.1, ease: "power4.in", delay: 1.2 }); // svgOrigin = centre du contre-poinçon, en unités viewBox
```
AE : anchor point du logo au centre du contre-poinçon (Pan Behind tool), Scale avec expression `t0 = 1.2; t1 = 2.3; s = 100 * Math.pow(60, ease(time, t0, t1, 0, 1)); [s, s]` pour une vitesse perçue constante, motion blur on. Lottie : OK (shape + scale), sans motion blur.

## R3 — Logo as container

Rendu : le symbole devient une fenêtre qui s'agrandit jusqu'à révéler la vidéo ou la page.
Quand : splash → home, endframe inversé (contenu → logo), ouverture de campagne. Éviter : symboles fins ou ajourés (la fenêtre ne remplit jamais l'écran avant un scale énorme).
Paramètres : `mask-size` 20-30vmax → 600-900vmax, `expo.inOut` 1.2-1.6 s, contenu révélé en scale 1.15 → 1 en parallèle (parallaxe de profondeur).

```css
.reveal { --ms: 24vmax; -webkit-mask: url(mark.svg) 50% 50% / var(--ms) no-repeat; mask: url(mark.svg) 50% 50% / var(--ms) no-repeat; }
```
```js
gsap.timeline({ delay: .6 })
  .to(".reveal", { "--ms": "800vmax", duration: 1.4, ease: "expo.inOut" })
  .from(".reveal video", { scale: 1.15, duration: 1.6, ease: "expo.out" }, "<0.2");
```
Même unité au départ et à l'arrivée (GSAP interpole les nombres dans la chaîne). AE : logo en alpha matte de la vidéo, Scale du logo 100 → 5000 % avec influence 90 % des deux côtés. Lottie : alpha matte OK partout.

## R4 — Construction reveal (build from brand grid)

Rendu : les tracés de construction (cercles, axes, grille) se dessinent en filets fins, la forme se remplit dessus, puis la construction s'efface.
Quand : marques construites géométriquement, architecture, ingénierie, refonte d'identité (montrer le système). Éviter : logos dessinés à la main (on inventerait une fausse construction).
Paramètres : filets 1 px à 30-50 % d'opacité, draw 0.6-1 s `power2.inOut` stagger 0.08-0.12 ; fill à 70 % de la construction ; effacement des guides 0.4 s après le hit.

```js
gsap.registerPlugin(DrawSVGPlugin);
gsap.timeline({ defaults: { ease: "power2.inOut" } })
  .from(".guide", { drawSVG: "50% 50%", duration: .8, stagger: .1 })          // depuis le centre de chaque tracé
  .from(".mark-part", { opacity: 0, scale: .96, transformOrigin: "50% 50%", duration: .5, stagger: .06, ease: "expo.out" }, "-=.35")
  .addLabel("hit")
  .to(".guide", { opacity: 0, duration: .4 }, "hit+=.4");
```
Ordre : celui de la vraie construction (grand cercle, axes, puis subdivisions). Lottie : trim paths + opacité, OK partout.

## R5 — 3D extrude turn

Rendu : le logo pivote en 3D avec une épaisseur visible et se pose de face.
Quand : gaming, tech, sport, event. Éviter : marques plates et éditoriales (la 3D change la nature du signe) ; hold en 3D (le hold doit être la version charte, de face).
Paramètres : rotationY −60 à −90° → 0, rotationX 8-12° → 0, `expo.out` 1.2-1.6 s, épaisseur 4-8 % de la largeur, couches arrière assombries de 25-40 %.

```js
const host = document.querySelector(".extrude");      // position: relative, contient le <svg> du logo
const depth = 14;
for (let i = 1; i <= depth; i++) {
  const c = host.firstElementChild.cloneNode(true);
  c.setAttribute("aria-hidden", "true");
  Object.assign(c.style, { position: "absolute", inset: 0, transform: `translateZ(${-i}px)`, filter: `brightness(${1 - i / depth * .4})` });
  host.append(c);
}
gsap.set(host, { transformStyle: "preserve-3d", transformPerspective: 900 });
gsap.from(host, { rotationY: -75, rotationX: 10, duration: 1.4, ease: "expo.out" });
```
AE : renderer Cinema 4D, Geometry Options > Extrusion Depth sur shape layer, ou export depuis C4D/Blender. Lottie : pas de 3D réelle, à rendre en vidéo.

## R6 — Sonic sync (sonic logo)

Rendu : chaque note du sonic logo correspond à un événement visuel ; la dernière note tombe sur le hit.
Quand : tout sting vidéo avec mnémonique sonore. Éviter : animer d'abord et chercher un son ensuite.
Paramètres : poser les transitoires (attaques) en markers AE avant d'animer ; événement visuel sur la frame du transitoire, ou 1 frame après (ITU-R BT.1359 : son en avance détecté dès 45 ms, voir SKILL §7). Notes → événements : 1 note = 1 geste, accord final = hit.

```tsx
import type React from "react";
import { AbsoluteFill, Audio, interpolate, Easing, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

const NOTES = [12, 24, 36];  // frames des attaques @30fps (lues sur la forme d'onde)
const HIT = 54;              // accord final
export const Sting: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const parts = NOTES.map((n) => spring({ frame: frame - n, fps, config: { damping: 200 }, durationInFrames: 10 }));
  const hit = spring({ frame: frame - HIT, fps, config: { damping: 12, stiffness: 180 } });
  const sweep = interpolate(frame, [HIT + 8, HIT + 26], [0, 1], { easing: Easing.bezier(0.65, 0, 0.35, 1), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Audio src={staticFile("sonic.wav")} />
      {/* parts[i] pilote la pièce i, hit pilote le scale du lockup (1.06 → 1), sweep le reflet R1 */}
    </AbsoluteFill>
  );
};
```

## R7 — Audio-reactive mark

Rendu : une partie du logo (barres, onde, points) réagit à l'amplitude de la musique, puis se fige dans la forme charte.
Quand : marques de musique, audio, média ; système d'identité « responsive ». Pentagram a conçu pour MTV World Creative Studio des logos en formes d'onde qui s'étirent et s'égalisent sur les temps de la musique.
Paramètres : amplitude lissée sur 2-4 frames, gain plafonné (barre max ≤ 2.5× la hauteur charte **[craft]**), retour à la forme charte 0.4-0.6 s avant la fin.

```tsx
// dans un composant Remotion (frame = useCurrentFrame(), fps = useVideoConfig().fps)
import { useAudioData, visualizeAudio } from "@remotion/media-utils";
const audioData = useAudioData(staticFile("track.wav"));
if (!audioData) return null;
const bands = visualizeAudio({ fps, frame, audioData, numberOfSamples: 16 }); // puissance de 2, valeurs 0-1
// barre i : scaleY = 1 + Math.min(bands[i] * 4, 1.5), puis interpolate vers 1 sur les 15 dernières frames
```

## R8 — Lens reveal (Venn)

Rendu : un ou deux cercles traversent l'image ; leur intersection révèle une autre scène ou le logo.
Quand : marques à symbole circulaire, identités broadcast. Référence factuelle : les idents « Lens » de BBC One (ManvsMachine avec BBC Creative, 2022) utilisent une lentille en diagramme de Venn à la fois comme outil de composition, mécanisme de transition et marque ; 28 idents générés depuis cette seule règle, trois scènes tournées au même endroit en motion control.
Paramètres : intersection = deux `clip-path: circle()` imbriqués (les clips imbriqués se combinent par intersection), déplacement 1.5-3 s `sine.inOut`, rayon 25-35 % de la hauteur.

```html
<div class="lens-a"><div class="lens-b"><div class="scene-2">…</div></div></div>
```
```css
.lens-a, .lens-b { position: absolute; inset: 0; }
.lens-a { clip-path: circle(30% at var(--ax, 35%) 50%); }
.lens-b { clip-path: circle(30% at var(--bx, 65%) 50%); }
```
```js
gsap.fromTo(".lens-a", { "--ax": "10%" }, { "--ax": "45%", duration: 2.4, ease: "sine.inOut" });
gsap.fromTo(".lens-b", { "--bx": "90%" }, { "--bx": "55%", duration: 2.4, ease: "sine.inOut" });
```
AE : deux masques ellipse en mode Intersect sur la couche scène 2. Lottie : mask Intersect non supporté web/Windows → animer une forme d'intersection précalculée (path keyframes).

## R9 — Gooey merge (liquid reveal)

Rendu : des gouttes se rapprochent, fusionnent comme du liquide, et forment le symbole ; swap vers le vecteur net au hit.
Quand : boisson, cosmétique, fintech « fluide ». Éviter : livrable Lottie natif (filtre SVG non exporté).
Paramètres : filtre `feGaussianBlur` stdDeviation 8-12 + `feColorMatrix` alpha `18 -7` (contraste d'alpha qui recoupe le flou) ; convergence 1-1.5 s `power3.inOut` ; crossfade vers le SVG charte en 4-6 frames.

```html
<svg width="0" height="0" aria-hidden="true"><filter id="goo">
  <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="b"/>
  <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"/>
</filter></svg>
<div class="goo" style="filter:url(#goo)"><i></i><i></i><i></i><i></i></div>
```
```js
gsap.timeline()
  .from(".goo i", { x: () => gsap.utils.random(-220, 220), y: () => gsap.utils.random(-140, 140), duration: 1.3, ease: "power3.inOut", stagger: .05 })
  .addLabel("hit")
  .to(".goo", { autoAlpha: 0, duration: .2 }, "hit")
  .from(".logo", { autoAlpha: 0, duration: .2 }, "hit");
```
AE : Gaussian Blur + Simple Choker (ou Levels sur l'alpha) sur la precomp des gouttes.

## R10 — Slot roll lockup

Rendu : chaque lettre du wordmark défile verticalement dans sa case comme une machine à sous et s'arrête sur la bonne lettre, de gauche à droite.
Quand : wordmarks courts (≤ 8 lettres), marques de jeu, retail, sport. Éviter : wordmark dessiné (lettres non séparables).
Paramètres : 4-8 lettres de défilement par case, `expo.inOut` 0.9-1.2 s, stagger 0.05-0.08 s `from:"start"`, arrêt final = hit.

```js
// chaque .slot = overflow: clip, contient une colonne .reel de N lettres dont la PREMIÈRE est la bonne (état de repos yPercent 0)
gsap.from(".reel", { yPercent: (i, el) => -100 * (1 - 1 / el.children.length), duration: 1.1, ease: "expo.inOut", stagger: .06 });
```
Lettres en formes vectorisées du wordmark (pas la fonte système) pour conserver le dessin et l'approche charte.

## R11 — Iris out

Rendu : un cercle se referme sur le logo et coupe au noir (ou à la couleur de marque).
Quand : outro, fin de sting, clin d'œil cartoon. Éviter : marques sérieuses sans intention rétro.
Paramètres : `clip-path: circle()` 150 % → rayon du logo (pause 6-10 frames) → 0, `expo.inOut` ; centre sur le logo, pas sur l'écran.

```js
gsap.timeline()
  .to(".frame", { clipPath: "circle(14% at 50% 50%)", duration: .7, ease: "expo.inOut" })
  .to(".frame", { clipPath: "circle(0% at 50% 50%)", duration: .4, ease: "power3.in" }, "+=.3");
// état initial CSS : .frame { clip-path: circle(150% at 50% 50%); }
```

## R12 — Mosaic resolve

Rendu : le logo apparaît pixelisé en gros blocs qui s'affinent par paliers jusqu'à la netteté.
Quand : gaming, tech, rétro numérique. Éviter : en continu (le palier fait l'effet) ; logos à détails fins sous 64 px.
Paramètres : 5-7 paliers (ex. 64, 32, 16, 8, 4, 1 px), 2-3 frames par palier, maintien sur le dernier palier avant le net.

```js
const ctx = canvas.getContext("2d"); ctx.imageSmoothingEnabled = false;
const steps = [64, 32, 16, 8, 4, 1]; const tmp = new OffscreenCanvas(1, 1); const t = tmp.getContext("2d");
steps.forEach((px, i) => gsap.delayedCall(i * 0.1, () => {
  const w = Math.ceil(canvas.width / px), h = Math.ceil(canvas.height / px);
  tmp.width = w; tmp.height = h; t.drawImage(img, 0, 0, w, h);
  ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(tmp, 0, 0, canvas.width, canvas.height);
}));
```
AE : effet Mosaic (Horizontal/Vertical Blocks) en keyframes Hold, ou `posterizeTime(8)` sur une interpolation. Lottie : non exportable → vidéo.

## R13 — Pattern collapse

Rendu : le motif de marque (tuiles, modules, pictos) occupe l'écran, puis se contracte et se range pour former le logo.
Quand : identités modulaires où le pattern dérive du symbole. Éviter : pattern sans lien géométrique avec le logo.
Paramètres : 20-60 modules, convergence 1-1.6 s `expo.inOut`, stagger depuis les bords (`from: "edges"`), modules hors logo qui disparaissent en scale 0 dans les 30 % finaux.

```js
gsap.registerPlugin(Flip);
const state = Flip.getState(".tile");
document.querySelector(".tiles").classList.add("is-logo");   // le CSS place les tuiles dans la grille du logo
Flip.from(state, { duration: 1.4, ease: "expo.inOut", stagger: { each: .015, from: "edges" }, absolute: true,
  onLeave: (els) => gsap.to(els, { scale: 0, duration: .4, ease: "power3.in" }) });
```
Tuiles absentes de l'état final (`display: none` dans `.is-logo`) passées à `onLeave`.

## R14 — Endframe / packshot

Rendu : la dernière image d'un film : logo, signature, éventuel CTA, fixes et lisibles.
Conventions **[craft]** :
- Logo seul ou lockup centré, largeur 20-35 % du cadre en 16:9 ; en 9:16, logo au-dessus du tiers inférieur (zone d'interface des plateformes).
- Ordre d'arrivée : logo (hit) → signature 6-10 frames après → CTA / URL 6-10 frames après. Une seule animation d'entrée par élément, aucune pendant le hold.
- Hold total ≥ 1.5-2 s en pub, ≥ 1 s en sting ; le son de fin (sonic logo) finit au plus tard au début du hold.
- Fond uni ou image très calme ; contraste logo / fond conforme à la charte (version négative si fond sombre).
- Marges : rester dans la zone graphics-safe du diffuseur (voir motion-video-compositing).
