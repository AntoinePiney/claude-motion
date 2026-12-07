# Kinetic type — Effets signature

Catalogue d'effets nommés, distincts des patterns P1-P12 de [patterns.md](patterns.md). Chaque fiche : rendu, quand / éviter, paramètres, code. GSAP 3.13+ (SplitText, Flip, ScrollTrigger, CustomEase gratuits, à enregistrer via `gsap.registerPlugin`). Valeurs **[craft]** = convention de studio, pas norme.

Index : E1 Type as image · E2 Video in type · E3 Stretch rhythm · E4 Line flip · E5 Echo trail · E6 Word swap morph · E7 Velocity skew · E8 Proximity weight · E9 Shine sweep · E10 Highlighter sweep · E11 Sliced type · E12 Word cylinder · E13 Kinetic type grid · E14 Word punch-in

---

## E1 — Type as image (giant crop slide)

Rendu : un mot en corps géant (20-40vw), volontairement coupé par le cadre, qui glisse lentement ; la typo devient une texture.
Quand : hero de campagne, section breaker, packshot vidéo. Éviter : quand le mot doit être lu en entier sans contexte (le crop doit laisser ≥ 60 % des lettres lisibles ou le mot doit être répété ailleurs) **[craft]**.
Paramètres : `font-size` 22-40vw, `line-height` 0.8-0.85, tracking -0.03 à -0.05em (les grands corps paraissent trop espacés) ; déplacement 30-60 % de la largeur du mot sur toute la traversée, `ease: "none"` en scrub.

```js
gsap.registerPlugin(ScrollTrigger);
gsap.fromTo(".mega", { xPercent: 5 }, {
  xPercent: -55, ease: "none",
  scrollTrigger: { trigger: ".mega-wrap", start: "top bottom", end: "bottom top", scrub: true },
});
```
```css
.mega-wrap { overflow: clip; }
.mega { font-size: 32vw; line-height: .82; letter-spacing: -.04em; white-space: nowrap; }
```
Variante vidéo (AE) : Position X linéaire sur toute la durée du plan, motion blur off (vitesse lente), deux lignes en sens opposés à vitesses 1 et 0.6 pour la profondeur.

## E2 — Video in type (knockout)

Rendu : la vidéo n'est visible qu'à travers les lettres.
Quand : titres très gras (weight ≥ 800), corps ≥ 12vw. Éviter : fontes fines ou serif à petits empattements (on ne voit plus l'image).
Paramètres : `mix-blend-mode: screen` sur un calque blanc avec texte noir (fond de page clair) ; `multiply` sur un calque noir avec texte blanc (fond sombre). Screen : blanc reste blanc, noir laisse passer l'image dessous ; multiply : inverse.

```html
<div class="ko">
  <video autoplay muted loop playsinline src="clip.mp4" aria-hidden="true"></video>
  <h2 class="ko__txt">SUMMER</h2>
</div>
```
```css
.ko { position: relative; isolation: isolate; }
.ko video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.ko__txt { position: relative; margin: 0; background: #fff; color: #000; mix-blend-mode: screen;
  font: 900 22vw/.85 system-ui, sans-serif; text-align: center; }
```
Animation signature : `gsap.fromTo(".ko video", { scale: 1.3 }, { scale: 1, duration: 2.4, ease: "expo.out" })` pendant que le titre est fixe. Alternative indépendante du fond : `<clipPath>` SVG contenant un `<text>`. AE : track matte Alpha du texte sur le calque vidéo.

## E3 — Stretch rhythm (scaleY)

Rendu : les lettres s'étirent verticalement en vague, puis reviennent ; typo élastique façon poster.
Quand : display condensé, musique, sport. Éviter : body, serif à contraste fort (déformation trop visible des empattements).
Paramètres : `scaleY` 1 → 1.6-2.2, `transformOrigin: "50% 100%"` (ancré sur la ligne de base), `sine.inOut` ou `power2.inOut`, `each` 0.04-0.08 s. Réserver la hauteur (padding-top = (scale − 1) × corps) sinon chevauchement.

```js
const s = SplitText.create(".stretch", { type: "chars", smartWrap: true });
gsap.set(s.chars, { transformOrigin: "50% 100%" });
gsap.to(s.chars, {
  scaleY: 1.8, duration: .5, ease: "power2.inOut",
  stagger: { each: .06, from: "start", repeat: -1, yoyo: true },
});
```
Variante sans déformation : animer l'axe `wdth` ou `opsz` d'une variable font (P6). AE : Animator Scale `100, 180` + Range Selector Based On Characters, Offset animé, Shape Smooth.

## E4 — Line flip (rotateX par ligne)

Rendu : chaque ligne bascule depuis l'arrière comme un panneau, axe horizontal en haut.
Quand : titres 2-4 lignes, transitions de slide. Éviter : avec `mask:"lines"` (le masque coupe la rotation 3D).
Paramètres : `transformPerspective` 600-1000 px, `rotateX` -90 à -100°, `transformOrigin: "50% 0%"`, `expo.out` 1-1.2 s, `each` 0.08-0.12.

```js
SplitText.create(".flip", {
  type: "lines", autoSplit: true,
  onSplit: (self) => gsap.from(self.lines, {
    rotateX: -95, yPercent: 20, autoAlpha: 0,
    transformPerspective: 800, transformOrigin: "50% 0%",
    duration: 1.1, ease: "expo.out", stagger: .1,
  }),
});
```
Sortie : `rotateX: 90`, `transformOrigin: "50% 100%"`, `power3.in` 0.6 s. AE : texte 3D par caractère activé, Animator Rotation X sur Range Based On Lines.

## E5 — Echo trail (repeat stack)

Rendu : le mot arrive suivi de 4-8 fantômes en contour qui le rattrapent et disparaissent dessous.
Quand : titres courts, ouverture de clip, manifesto. Éviter : texte long (bruit visuel × N).
Paramètres : N = 4-6 copies, décalage 0.04-0.07 s, fantômes en `-webkit-text-stroke: 1px` + `color: transparent`, opacité décroissante (1, .6, .4, .25…), effacer les fantômes à l'arrivée (sinon halo du stroke).

```js
const host = document.querySelector(".echo");          // <h2 class="echo">ECHO</h2>
const txt = host.textContent;
host.setAttribute("aria-label", txt);
host.innerHTML = Array.from({ length: 6 }, (_, i) =>
  `<span class="echo__l${i ? " is-ghost" : ""}" aria-hidden="true">${txt}</span>`).join("");
const layers = gsap.utils.toArray(".echo__l");          // [0] = plein, devant
gsap.timeline()
  .from(layers, { yPercent: 120, duration: 1, ease: "expo.out", stagger: .06 })
  .to(".is-ghost", { autoAlpha: 0, duration: .3, stagger: { each: .03, from: "end" } }, "-=.5");
```
```css
.echo { display: grid; overflow: clip; }
.echo__l { grid-area: 1 / 1; }
.echo__l:first-child { z-index: 1; }
.is-ghost { color: transparent; -webkit-text-stroke: 1px currentColor; }
.is-ghost:nth-child(2) { opacity: .6 } .is-ghost:nth-child(3) { opacity: .4 } .is-ghost:nth-child(n+4) { opacity: .25 }
```
AE : effet Echo (Echo Time −0.04 s, Number Of Echoes 5, Starting Intensity 1, Decay 0.6, Echo Operator « Composite in Back »), ou calques dupliqués décalés de 1-2 frames via `valueAtTime`.

## E6 — Word swap with layout morph (Flip)

Rendu : un mot de la phrase change ; le nouveau mot monte dans son masque et les mots voisins glissent pour s'adapter à sa largeur.
Quand : hero « We design [brands / films / tools] », taglines rotatives. Éviter : plus de 6 mots rotatifs (on ne les lit plus).
Paramètres : swap 0.6-0.8 s `expo.inOut`, hold ≥ 1.5 s par mot **[craft]**, voisins en `inline-block` pour que Flip mesure leur position.

```js
gsap.registerPlugin(Flip);
const slot = document.querySelector(".swap__word");          // enfant d'un .swap__mask (overflow: clip)
const words = ["brands", "films", "tools"]; let i = 0;
function next() {
  const state = Flip.getState(".swap__static, .swap__mask");
  i = (i + 1) % words.length;
  slot.textContent = words[i];
  Flip.from(state, { duration: .7, ease: "expo.inOut" });
  gsap.fromTo(slot, { yPercent: 100 }, { yPercent: 0, duration: .7, ease: "expo.out" });
}
gsap.delayedCall(2.2, function loop() { next(); gsap.delayedCall(2.2, loop); });
```
Accessibilité : `aria-live="off"` sur le slot (sinon annonce toutes les 2 s) et la liste complète en `.sr-only` ; boucle > 5 s → bouton pause (WCAG 2.2.2).

## E7 — Velocity skew

Rendu : le texte (marquee ou titres) se penche proportionnellement à la vitesse de scroll, puis se redresse.
Quand : sites éditoriaux, portfolios avec Lenis. Éviter : texte long lu pendant le scroll.
Paramètres : skew max ±10-20°, `velocity / -300`, retour `power3` 0.8 s (valeurs de la démo GSAP « skew on scroll »).

```js
gsap.registerPlugin(ScrollTrigger);
const proxy = { skew: 0 };
const setSkew = gsap.quickSetter(".skew", "skewY", "deg");
const clamp = gsap.utils.clamp(-15, 15);
ScrollTrigger.create({
  onUpdate: (self) => {
    const skew = clamp(self.getVelocity() / -300);
    if (Math.abs(skew) > Math.abs(proxy.skew)) {
      proxy.skew = skew;
      gsap.to(proxy, { skew: 0, duration: .8, ease: "power3", overwrite: true, onUpdate: () => setSkew(proxy.skew) });
    }
  },
});
gsap.set(".skew", { transformOrigin: "right center", force3D: true });
```
Reduced motion : ne pas créer le ScrollTrigger.

## E8 — Proximity weight (variable font au curseur)

Rendu : les lettres proches du pointeur s'épaississent, en halo qui suit la souris.
Quand : hero interactif desktop, variable font avec large plage `wght`. Éviter : tactile (pas de hover), fontes dont `wght` change la chasse (le mot « respire » en largeur et le layout tremble) → préférer l'axe `GRAD` (grade, sans changement de chasse) ou une fonte uniwidth.
Paramètres : rayon 200-300 px, `wght` 300 → 900, lissage 0.3-0.5 s.

```css
@property --wght { syntax: "<number>"; inherits: true; initial-value: 300; }
.prox .char { font-variation-settings: "wght" var(--wght); }
```
```js
const s = SplitText.create(".prox", { type: "chars", smartWrap: true });
let centers = [];
const measure = () => centers = s.chars.map((c) => { const r = c.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
measure(); addEventListener("resize", measure); addEventListener("scroll", measure, { passive: true });
const map = gsap.utils.mapRange(0, 260, 900, 300);
addEventListener("pointermove", (e) => {
  s.chars.forEach((c, i) => {
    const d = Math.min(Math.hypot(e.clientX - centers[i][0], e.clientY - centers[i][1]), 260);
    gsap.to(c, { "--wght": map(d), duration: .4, ease: "power3", overwrite: true });
  });
});
```
Mesurer une fois (et au resize/scroll), jamais `getBoundingClientRect` par lettre à chaque `pointermove`.

## E9 — Shine sweep (texte)

Rendu : un reflet lumineux traverse le titre une fois.
Quand : titre métal/luxe, badge, endframe. Éviter : en boucle rapprochée (< 4 s entre deux passages, ça devient un loader).
Paramètres : bande 8-12 % de la largeur du gradient, angle 100-115°, passage 0.9-1.4 s `cubic-bezier(0.65,0,0.35,1)`, puis repos.

```css
.shine {
  --ink: #1a1a1a;
  background: linear-gradient(110deg, var(--ink) 45%, #fff 50%, var(--ink) 55%) 100% 0 / 250% 100% no-repeat;
  -webkit-background-clip: text; background-clip: text; color: transparent;
  animation: shine 5s cubic-bezier(.65,0,.35,1) infinite;
}
@keyframes shine { 0% { background-position: 100% 0 } 25%, 100% { background-position: 0 0 } }
```
Avec `background-size: 250%`, `background-position` 100 % → 0 fait passer le reflet de gauche à droite (1.25 s de passage, 3.75 s de repos). Fallback : `color: var(--ink)` hors `@supports (background-clip: text)`.

## E10 — Highlighter sweep

Rendu : un surlignage de couleur se dessine sous les mots clés, ligne après ligne.
Quand : éditorial, explainer, mise en avant de 1-3 mots par paragraphe. Éviter : plus de 3 surlignages par écran.
Paramètres : hauteur 0.3-0.4em calée à 80-90 % de la hauteur de ligne, 0.5-0.8 s `cubic-bezier(0.65,0,0.35,1)`. Laisser `box-decoration-break: slice` (défaut) : le fond est calculé comme si les fragments de ligne étaient une seule bande, donc le sweep traverse la ligne 1 puis continue sur la ligne 2. `clone` ferait démarrer toutes les lignes en même temps.

```css
.hl { background: linear-gradient(var(--accent), var(--accent)) 0 88% / 0% .35em no-repeat;
  transition: background-size .7s cubic-bezier(.65,0,.35,1); }
.hl.is-in { background-size: 100% .35em; }
```
Déclencheur : ScrollTrigger `toggleClass: "is-in"`, `once: true`.

## E11 — Sliced type

Rendu : le mot est coupé à l'horizontale ; les deux moitiés arrivent en sens opposés et se recollent.
Quand : mode, sport, titre d'impact. Éviter : fontes fines (la coupe ne se lit pas).
Paramètres : décalage ±6-12 % de la largeur, `expo.out` 0.8-1 s, moitié basse décalée de 0.04-0.08 s ; variante diagonale `polygon()`.

```html
<h2 class="slice" aria-label="IMPACT"><span aria-hidden="true">IMPACT</span><span aria-hidden="true">IMPACT</span></h2>
```
```css
.slice { display: grid; } .slice > span { grid-area: 1 / 1; }
.slice > span:first-child { clip-path: inset(0 0 50% 0); }
.slice > span:last-child  { clip-path: inset(50% 0 0 0); }
```
```js
gsap.timeline({ defaults: { duration: .9, ease: "expo.out" } })
  .from(".slice > span:first-child", { xPercent: -10, autoAlpha: 0 })
  .from(".slice > span:last-child",  { xPercent: 10,  autoAlpha: 0 }, .06);
```
AE : deux calques texte, masques rectangulaires, puis remplacer par un seul calque au hit (sinon ligne d'antialiasing visible à la jointure).

## E12 — Word cylinder (barrel roll)

Rendu : les mots sont posés sur un cylindre 3D qui tourne par crans ; on voit le mot suivant arriver par le bas en perspective.
Quand : listes de services, rolling words plus volumétrique que P7. Éviter : moins de 6 faces (le polygone se voit).
Paramètres : n faces, pas = 360/n, rayon `r = h / (2·tan(π/n))` (h = hauteur de ligne). n = 10, h = 1.2em → r ≈ 1.85em. Cran 0.8 s `expo.inOut`, hold 1.4-2 s.

```css
.cyl { perspective: 1000px; height: 1.2em; }
.cyl__ring { position: relative; height: 100%; transform-style: preserve-3d; }
.cyl__ring > span { position: absolute; inset: 0; line-height: 1.2em; backface-visibility: hidden;
  transform: rotateX(calc(var(--i) * 36deg)) translateZ(1.85em); }
```
```js
const tl = gsap.timeline({ repeat: -1 });
for (let k = 0; k < 10; k++) tl.to(".cyl__ring", { rotationX: "-=36", duration: .8, ease: "expo.inOut" }, "+=1.6");
```
Accessibilité : liste complète en `.sr-only`, ring en `aria-hidden`.

## E13 — Kinetic type grid (poster, Remotion)

Rendu : une grille de lettres qui pivotent par quarts de tour sur le tempo, en onde depuis le centre (distance de Manhattan).
Quand : poster animé, réseaux sociaux, ouverture d'event. Éviter : grille > 12 × 12 (la lettre devient pixel).
Paramètres : 120 bpm → 30 fps × 60 / 120 = **15 frames par temps** (entier : choisir fps/bpm en conséquence) ; délai 2 frames par unité de distance ; spring sans rebond (damping 200) sur 10-12 frames.

```tsx
import type React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const TypeGrid: React.FC<{ word: string; cols: number; rows: number }> = ({ word, cols, rows }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const beat = (fps * 60) / 120;
  const cx = (cols - 1) / 2, cy = (rows - 1) / 2;
  return (
    <AbsoluteFill style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, placeItems: "center", background: "#0d0d0d", color: "#f2f2f2" }}>
      {Array.from({ length: cols * rows }, (_, i) => {
        const c = i % cols, r = Math.floor(i / cols);
        const delay = (Math.abs(c - cx) + Math.abs(r - cy)) * 2;
        let turns = 0;
        for (let k = 0; k * beat <= frame; k++) {
          turns += spring({ frame: frame - k * beat - delay, fps, config: { damping: 200 }, durationInFrames: 12 });
        }
        return <span key={i} style={{ font: "900 9vmin/1 Inter", rotate: `${turns * 90}deg` }}>{word[i % word.length]}</span>;
      })}
    </AbsoluteFill>
  );
};
```
Boucle exportable : durée = multiple de 4 temps (360° = 4 quarts de tour) + délai max du dernier rang.

## E14 — Word punch-in (one word at a time)

Rendu : un mot à la fois, plein cadre, en coupes franches sur le rythme ; zéro easing, l'énergie vient du montage.
Quand : promo sociale 9:16, teaser, VO rythmée. Éviter : phrases > 12 mots, message à relire (pas de retour arrière possible).
Paramètres : hold ≥ 200-240 ms par mot (≈ 250-300 mots/min, plafond de lecture mot à mot **[craft]**), +1 frame par tranche de 3 lettres au-delà de 6, mots de 1-2 lettres groupés avec le suivant ; chaque coupe sur un temps ou une demi-croche. Accent : un seul mot clé en couleur ou scale 1.1.

```tsx
// Remotion : un mot par segment, coupes franches
const words = ["Ship", "faster.", "Design", "better."];
const perWord = 7; // frames @30fps ≈ 233 ms
const i = Math.min(Math.floor(frame / perWord), words.length - 1);
return <AbsoluteFill style={{ placeItems: "center", display: "grid", font: "900 18vmin/1 Inter" }}>{words[i]}</AbsoluteFill>;
```
GSAP équivalent : `tl.set(el, { textContent: w }, i * 0.233)` pour chaque mot. Reduced motion / accessibilité : la phrase complète doit exister ailleurs (caption, `aria-label`), le défilement mot à mot n'est pas lisible par un lecteur d'écran.
