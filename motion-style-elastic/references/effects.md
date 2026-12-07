# Elastic — effets signature

Valeurs en frames @24 fps (animation) et ms @60 Hz (web). ζ = damping / (2√(stiffness·mass)). Amplitudes = conventions d'atelier. GSAP 3.13+ (CustomEase/CustomBounce/CustomWiggle gratuits, inclus dans `gsap`), `motion/react`, Remotion 4. Tous les effets : désactivés sous `prefers-reduced-motion: reduce` (fallback fondu 150 ms).

| # | Effet | Ce qu'on voit | Quand |
|---|---|---|---|
| 1 | Elongated Inbetween | l'objet s'étire sur 1–2 frames entre deux positions éloignées | déplacements très rapides, dash, swipe |
| 2 | Multiples | 2–3 copies fantômes le long de la trajectoire pendant 2 frames | toupie, secousse, frappe |
| 3 | Rubber Hose Limb | bras/câble en courbe sans articulation qui se plie et fouette | mascottes, câbles, tentacules |
| 4 | Plucked String | ligne tirée puis relâchée qui vibre | séparateurs, sliders, jeux |
| 5 | Velocity Jelly | skew proportionnel à la vitesse, ressort au relâchement | drag de cartes, stickers |
| 6 | Chrome Follow-Through | le contenu d'un panneau arrive après le panneau, avec plus de rebond | modal, sheet, carte ludique |
| 7 | Moving Hold | respiration de 1–3 % au repos, deux périodes décorrélées | mascotte idle |
| 8 | Bounce-to-Settle Chart | rebonds décroissants calculés en frames | chute d'objet, logo |
| 9 | Impact Chart | squash/stretch frame par frame autour du contact | atterrissage, choc |
| 10 | Wall Splat | squash latéral contre un bord | fin de swipe, butée de carrousel |
| 11 | Rubber Band Overdrag | résistance croissante au-delà des limites, retour en ressort | listes, drawers, cartes |
| 12 | Overshoot Cascade | caractères qui jaillissent et dépassent en cascade | titres playful courts |
| 13 | Stepped Blocking | prévisualiser les poses clés sans interpolation avant de lisser | workflow pose-to-pose |
| 14 | Remotion Spring Squash | spring Remotion + squash dérivé de la vitesse | vidéo, logo sting |

---

## 1. Elongated Inbetween (smear)
Le seuil : quand l'objet parcourt plus d'~1/3 de sa taille par frame, il "téléporte" ; la smear relie les deux positions. Durée 1–2 frames, jamais plus (au-delà, on la voit comme une forme).
```js
function smearMove(el, dx) {                        // translation horizontale de dx px
  const s = Math.min(1 + (Math.abs(dx) * 0.7) / el.offsetWidth, 3);
  return gsap.timeline()
    .to(el,  { x: `+=${dx * 0.15}`, duration: 0.05, ease: "power2.in" })              // départ
    .set(el, { x: `+=${dx * 0.35}`, scaleX: s, scaleY: Math.max(1 / s, 0.6) })       // frame smear
    .set(el, { x: `+=${dx * 0.4}`, scaleX: 1.15, scaleY: 1 / 1.15 }, "+=0.033")       // 2 frames plus tard
    .to(el,  { x: `+=${dx * 0.1}`, scaleX: 1, scaleY: 1, duration: 0.35, ease: "back.out(2)" }, "+=0.017");
}
```
`transform-origin: 50% 50%` : l'objet étiré couvre l'espace entre départ et arrivée. Le plancher `scaleY ≥ 0.6` évite le fil invisible (le volume constant est relâché sur la smear, c'est accepté en animation 2D).

## 2. Multiples
Copies décalées le long de la trajectoire, sans déformation (le dessin reste lisible). Opacités 0.5 / 0.3 / 0.15, écart 12–24 px, 2 frames.
```js
function multiples(el, dx, n = 3) {
  const ghosts = Array.from({ length: n }, (_, i) => {
    const g = el.cloneNode(true); g.setAttribute("aria-hidden", "true");
    el.parentNode.insertBefore(g, el);
    gsap.set(g, { position: "absolute", x: gsap.getProperty(el, "x") - Math.sign(dx) * 18 * (i + 1),
      opacity: [0.5, 0.3, 0.15][i] ?? 0.1, pointerEvents: "none" });
    return g;
  });
  gsap.delayedCall(2 / 60, () => ghosts.forEach((g) => g.remove()));
}
```
À appeler au moment où la vitesse est maximale (milieu du tween), pas au départ.

## 3. Rubber Hose Limb
Un membre = une courbe quadratique ; on anime le point de contrôle, jamais un coude. Épaisseur constante, `stroke-linecap: round`.
```html
<svg viewBox="0 0 200 200"><path class="arm" fill="none" stroke="#111" stroke-width="14" stroke-linecap="round"/></svg>
```
```js
const arm = document.querySelector(".arm");
const P = { sx: 40, sy: 100, cx: 100, cy: 100, ex: 160, ey: 100 };   // épaule, contrôle, main
const draw = () => arm.setAttribute("d", `M${P.sx} ${P.sy} Q${P.cx} ${P.cy} ${P.ex} ${P.ey}`);
draw();
gsap.timeline({ onUpdate: draw })
  .to(P, { cy: 60, ex: 150, ey: 40, duration: 0.18, ease: "power2.out" })        // anticipation : le bras se plie en arc
  .to(P, { cx: 120, cy: 120, ex: 190, ey: 110, duration: 0.1, ease: "power3.in" }) // fouet
  .to(P, { cx: 100, cy: 100, ex: 160, ey: 100, duration: 0.7, ease: "elastic.out(1, 0.4)" });
```
Règle : la longueur apparente varie ±15 % max ; au-delà, le "tuyau" s'étire comme du chewing-gum (un autre registre).

## 4. Plucked String
```js
const line = document.querySelector(".string");         // <path> horizontal de (0,50) à (300,50)
const c = { x: 150, y: 50 };
const d = () => line.setAttribute("d", `M0 50 Q${c.x} ${c.y} 300 50`);
// drag : c.y suit le pointeur (limiter à ±60 px) ; au relâchement :
gsap.to(c, { y: 50, duration: 1.1, ease: "elastic.out(1, 0.2)", onUpdate: d });
```
`period 0.2` = vibration serrée (corde), `0.4` = élastique de bureau. Ajouter `CustomWiggle` en `type: "easeOut"` si l'on veut une vibration symétrique autour de la position de repos.

## 5. Velocity Jelly
Le skew suit la vitesse, puis un ressort le ramène : l'objet semble mou, sans keyframe.
```jsx
import { motion, useMotionValue, useSpring, useTransform, useVelocity } from "motion/react";
export function JellyCard({ children }) {
  const x = useMotionValue(0);
  const vx = useVelocity(x);
  const raw = useTransform(vx, [-2000, 0, 2000], [14, 0, -14], { clamp: true });
  const skewX = useSpring(raw, { stiffness: 300, damping: 12 });           // ζ ≈ 0.35
  return <motion.div drag="x" dragSnapToOrigin style={{ x, skewX, transformOrigin: "50% 100%" }}>{children}</motion.div>;
}
```
GSAP au scroll (un seul élément héros, pas toute la page) :
```js
const toSkew = gsap.quickTo(".blob", "skewY", { duration: 0.5, ease: "elastic.out(1, 0.4)" });
ScrollTrigger.create({ onUpdate: (self) => toSkew(gsap.utils.clamp(-10, 10, self.getVelocity() / -300)) });
```

## 6. Chrome Follow-Through
Le conteneur mène, son contenu suit avec un délai de 40–80 ms et un ressort plus souple : le panneau a de la "masse".
```jsx
const panel = { hidden: { y: 40, scale: 0.96, opacity: 0 }, show: { y: 0, scale: 1, opacity: 1,
  transition: { type: "spring", stiffness: 380, damping: 26, delayChildren: 0.05,
    staggerChildren: 0.04 } } };                                           // ζ ≈ 0.67 : le parent reste sobre
const child = { hidden: { y: 16, opacity: 0 }, show: { y: 0, opacity: 1,
  transition: { type: "spring", stiffness: 300, damping: 14 } } };          // ζ ≈ 0.40 : l'enfant rebondit
<motion.div variants={panel} initial="hidden" animate="show">
  <motion.h2 variants={child} /> <motion.p variants={child} /> <motion.button variants={child} />
</motion.div>
```
`staggerChildren` reste supporté ; en Motion 12, `delayChildren: stagger(0.04)` est l'écriture recommandée (import `stagger` depuis `motion/react`). Sur un sheet glissé : la poignée et l'en-tête suivent le doigt avec un `useSpring` (stiffness 500, damping 30), le corps est solidaire.

## 7. Moving Hold
```js
const idle = gsap.timeline({ repeat: -1, yoyo: true })
  .to(".mascot .body", { scaleY: 1.02, scaleX: 1 / 1.02, duration: 1.6, ease: "sine.inOut", transformOrigin: "50% 100%" });
const sway = gsap.to(".mascot .head", { rotation: 1.5, duration: 2.3, ease: "sine.inOut", yoyo: true, repeat: -1, transformOrigin: "50% 90%" });
ScrollTrigger.create({ trigger: ".mascot", onToggle: (s) => [idle, sway].forEach((t) => t.paused(!s.isActive)) });
```
Deux périodes non multiples (1.6 / 2.3 s) : la combinaison ne se répète qu'après longtemps, le personnage ne paraît pas en boucle. Amplitude ≤ 3 %. Hors écran : pause.

## 8. Bounce-to-Settle Chart
Restitution e : chaque durée d'arc = e × la précédente, chaque hauteur = e² × la précédente. Pour e = 0.6 et une chute initiale de 10 frames @24 :

| Phase | Frames | Hauteur max | Squash au contact |
|---|---|---|---|
| Chute | 10 | 100 % | 0.70 (tenu 2 f) |
| Arc 1 | 12 (2 × 10 × 0.6) | 36 % | 0.80 (1 f) |
| Arc 2 | 7 | 13 % | 0.90 (1 f) |
| Arc 3 | 4 | 4.7 % | 0.95 |
| Settle | 3 | 0 | 1 |
```js
function bounceTl(el, h = 300, e = 0.6, fall = 10 / 24, n = 3) {
  const tl = gsap.timeline().fromTo(el, { y: -h }, { y: 0, duration: fall, ease: "power2.in" });
  let t = fall, hh = h;
  for (let i = 0; i < n; i++) {
    t *= e; hh *= e * e;
    const sq = 0.7 + i * 0.1;
    tl.to(el, { scaleY: sq, scaleX: 1 / sq, duration: 1 / 24, transformOrigin: "50% 100%" })
      .to(el, { scaleY: 1, scaleX: 1, duration: 1 / 24 })
      .to(el, { y: -hh, duration: t, ease: "power2.out" }, "<")
      .to(el, { y: 0, duration: t, ease: "power2.in" });
  }
  return tl;
}
```
Montée et descente durent chacune `t` (= e × la durée de chute précédente) : arc total = 2t, comme dans le tableau.

## 9. Impact Chart
Valeurs scaleY (scaleX = 1/scaleY) frame par frame @24, contact en f0, origin au sol :

| f−2 | f−1 | f0 | f1 | f2 | f3 | f4 | f5 | f6 |
|---|---|---|---|---|---|---|---|---|
| 1.15 | 1.25 | 0.70 | 0.70 | 1.10 | 0.94 | 1.03 | 0.99 | 1 |

Stretch max juste **avant** le contact (vitesse max), squash tenu 2 frames, puis oscillation ×≈0.5 par demi-cycle. En AE : clés en Hold sur f−1 → f1, Bezier ensuite.

## 10. Wall Splat
```js
gsap.timeline()
  .to(el, { x: wallX, duration: 0.18, ease: "power2.in" })
  .to(el, { scaleX: 0.75, scaleY: 1 / 0.75, duration: 1 / 30, transformOrigin: "100% 50%" })  // origine côté mur
  .to(el, { scaleX: 1, scaleY: 1, x: wallX - 12, duration: 0.5, ease: "elastic.out(1, 0.45)" });
```

## 11. Rubber Band Overdrag
```jsx
<motion.div drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={0.2}
  dragTransition={{ bounceStiffness: 400, bounceDamping: 18 }} />
```
`dragElastic` 0 = mur, 1 = libre ; 0.1–0.25 pour un élastique perceptible sans perdre le contrôle. Formule iOS de résistance (pour un drag custom) : `offset = (1 − 1 / (x·0.55 / d + 1)) · d`, d = dimension du conteneur.

## 12. Overshoot Cascade
```js
SplitText.create(".fun-title", { type: "chars", autoSplit: true, onSplit: (self) =>
  gsap.from(self.chars, { yPercent: 120, rotation: 12, scale: 0.6, duration: 0.6,
    ease: "back.out(2.5)", stagger: 0.03, transformOrigin: "50% 100%" }) });
```
Pas de mask (le dépassement doit sortir de la ligne). Titres ≤ 20 caractères ; `back.out(2.5)` = pic 18.9 %.

## 13. Stepped Blocking
Workflow pose-to-pose : on valide le timing sur les poses clés tenues, puis on lisse.
- AE : sélectionner toutes les clés → Toggle Hold Keyframe (Ctrl/Cmd+Alt+H), relire, ajuster les positions de clés, puis repasser en Bezier et régler les vitesses.
- GSAP : pendant la mise au point, `gsap.defaults({ ease: "steps(1)" })` sur la timeline de poses, puis retirer.
Ce qu'on vérifie en stepped : lisibilité de chaque silhouette, nombre de frames entre poses, où tombe le contact. Si ça ne marche pas en stepped, aucun ease ne le sauvera.

## 14. Remotion Spring Squash
```tsx
import { spring, useCurrentFrame, useVideoConfig, AbsoluteFill } from "remotion";
export const Pop: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const cfg = { damping: 8, stiffness: 180, mass: 1 };                   // ζ ≈ 0.30 : jelly
  const s = spring({ frame, fps, config: cfg });
  const prev = spring({ frame: frame - 1, fps, config: cfg });
  const v = (s - prev) * fps;                                            // vitesse (unités/s)
  const k = Math.min(1 + Math.abs(v) * 0.08, 1.3);                       // stretch dans l'axe
  return <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
    <div style={{ transform: `translateY(${(1 - s) * 400}px) scale(${1 / k}, ${k})`, transformOrigin: "50% 100%" }}>LOGO</div>
  </AbsoluteFill>;
};
```
Défauts Remotion : `damping 10, stiffness 100, mass 1` (ζ = 0.5). Déterministe frame par frame : pas d'état, rendu parallèle sûr.

---

## Sources
- https://en.wikipedia.org/wiki/Smear_frame
- https://en.wikipedia.org/wiki/Rubber_hose_animation
- https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation
- https://www.remotion.dev/docs/spring
- https://gsap.com/docs/v3/Eases/CustomWiggle/
- https://gsap.com/docs/v3/Eases/
- https://motion.dev/docs/spring
- https://www.motionscript.com/articles/bounce-and-overshoot.html
