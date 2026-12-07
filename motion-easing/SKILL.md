---
name: motion-easing
description: Boîte à outils easing de niveau studio — catalogue cubic-bezier Penner (sine→back), tokens Material 3, Carbon productive/expressive, Fluent 2 (accelerate/decelerate min/mid/max), Open Props, Apple springs (duration/bounce), équivalences GSAP/Motion/CSS/Remotion, linear() pour spring/bounce, lecture des courbes (vitesse = dérivée), sculpt du speed graph After Effects (influence ↔ cubic-bezier), spacing charts 2D (halves, thirds, favoring), asymétrie fast attack / long tail. Effets signature : iOS sheet curve, snap in settle out, whip, expo zoom (expoScale), slow-mo pass-through, curve stitching / roving keyframes, overshoot calibré, asymmetric hover, eased steps on twos, anticipate, lagging curve. À utiliser dès qu'on choisit, conçoit, traduit ou débugge une courbe d'animation, un ease, un spring, une durée, ou qu'une anim "fait cheap / molle / robotique / template".
---

![cover](cover.svg)

# Motion Easing

Fichiers :
- [references/curve-catalog.md](references/curve-catalog.md) : valeurs exactes (Penner, M3, Carbon, Apple, GSAP, Motion, listes `linear()` prêtes).
- [references/effects.md](references/effects.md) : effets signature nommés avec code.

Ce fichier contient la méthode : lire une courbe, les principes pro, choisir, convertir.

## 1. Lire une courbe

`cubic-bezier(x1, y1, x2, y2)` : P0 = (0,0), P3 = (1,1). x = temps, y = progression.

- **Graphe valeur** : la courbe elle-même (CSS, GSAP Ease Visualizer, AE "Edit Value Graph").
- **Graphe vitesse** : dérivée dy/dx. C'est lui qu'on lit pour juger le "feel" (AE "Edit Speed Graph").
- Vitesse au départ = y1/x1 × vitesse moyenne (si P1 = P0, prendre y2/x2). Vitesse à l'arrivée = (1 − y2)/(1 − x2).
  - `ease-out` CSS : départ 1.72×, mou. easeOutCubic : 3.03×. easeOutQuint : 4.55×. easeOutExpo : 6.25×. M3 emphasized-decelerate : 14× (calculé).
- y2 = 1 et pente d'arrivée 0 = atterrissage doux. y2 < 1 (Carbon productive, 0.9) = on garde un peu d'élan, plus sec.
- y hors [0,1] = overshoot/anticipation. x toujours dans [0,1] (spec CSS).
- Graphe vitesse : cloche symétrique = inOut ; pic à gauche = out ; pic à droite = in. Cloche étroite et haute = nerveux ; large et basse = mou.

Test à mi-temps : easeOutCubic a fait 87.5 % du trajet, Quint et Expo 96.9 %. Temps pour atteindre 95 % du trajet (calculé) : `expo.out` 43 %, quint 45 %, `power3.out` (quart) 53 %, `power2.out` (cubic) 63 %. Au-delà de ~90 % à mi-temps, la seconde moitié de la durée est quasi invisible : c'est voulu (queue longue éditoriale) ou c'est une durée trop longue.

## 2. Principes pro

Chaque règle : la règle, les chiffres, pourquoi.

1. **Ease-out par défaut, jamais ease-in sur une entrée.** Entrées, sorties déclenchées par l'utilisateur, dropdowns, modales : out. `ease-in` "n'est pas fait pour l'UI" (Kowalski). Pourquoi : l'œil juge la réactivité sur les 2–3 premières frames ; un départ lent se lit comme de la latence, et une arrivée rapide se lit comme une collision.
2. **Fast attack / long tail, mesuré.** La pente de départ (y1/x1) qualifie la courbe : 2–3× = neutre, 4–6× = UI premium, 6–14× = éditorial / container M3. Pourquoi : c'est ce chiffre, pas le nom de la courbe, qui fait "cheap" ou "pro". Les mots-clés CSS (`ease-out` 1.72×) manquent d'accélération (Kowalski utilise ses propres courbes, classées de la plus faible à la plus forte).
3. **ease-in seulement pour ce qui quitte le cadre.** Un élément qui sort de l'écran peut accélérer (on ne regarde pas sa fin). Un élément qui disparaît sur place : out ou opacity linéaire. Pourquoi : une accélération visible jusqu'au bout se lit comme une chute.
4. **inOut uniquement entre deux positions visibles.** Morph, carte qui change de place, Dynamic Island : `ease-in-out` (Kowalski) ou M3 standard. Pourquoi : départ et arrivée sont tous deux regardés.
5. **linear = temps ou mouvement constant.** Marquee, rotation de loader, barre de hold-to-confirm, scrub. Jamais pour un déplacement d'objet.
6. **`ease` pour les hovers de couleur/opacité** (Kowalski). Pourquoi : pas de déplacement à rendre réactif, la symétrie douce paraît élégante.
7. **Graduer l'intensité, pas multiplier les courbes.** Les design systems rangent les courbes par force : Fluent 2 `curveDecelerateMin/Mid/Max` = `(0.33,0,0.1,1)` / `(0,0,0,1)` / `(0.1,0.9,0.2,1)` ; Open Props `--ease-out-1` à `-5`. Règle : 3 forces par type (in, out, inOut), la force croît avec la distance et l'importance. Pourquoi : un système à 3 × 3 courbes reste reconnaissable ; 15 courbes ad hoc donnent un rendu incohérent.
8. **Token = rôle × durée × courbe, choisis ensemble.** Ex. `enter-small` = 150 ms + decelerate Mid ; `enter-large` = 400 ms + decelerate Max ; `exit-*` = 0.6–0.8 × durée d'entrée + accelerate. Fluent 2 donne l'échelle 50/100/150/200/250/300/400/500 ms. Pourquoi : une grande distance avec une courbe faible paraît molle au milieu ; il faut monter durée **et** force.
9. **Sculpter au speed graph, pas au F9.** AE : Easy Ease = 33.33 % des deux côtés ≈ sine inOut, plat. Pro : influence sortante 0–15 %, influence d'arrivée 75–95 % ("snap in, settle out"), asymétrique. Le pic doit être une pointe. Pourquoi : c'est la différence immédiatement visible entre un template et un motion designer.
10. **Spacing charts = courbes.** En 2D, "halves" (chaque inbetween à mi-chemin du restant) = décroissance géométrique ×0.5 par frame = famille expo out ; "thirds" = cadence plus régulière (proche quad) ; "favoring" (cushion) = un seul inbetween rapproché de la clé = ease faible d'un seul côté (power1). Pourquoi : traduire un brief d'animateur 2D en tokens sans perdre l'intention.
11. **Une courbe par propriété.** Position/scale : la courbe du token ; opacité : 50–60 % de la durée, linéaire ou out faible ; couleur : `ease`. Pourquoi : une opacité étirée sur toute la queue d'un expo crée un "fantôme" semi-transparent.
12. **Overshoot dosé au pourcentage.** UI 2–5 %, ludique 10 %, cartoon 15–20 % (table dans effects §7). Pourquoi : au-delà de 5 % sur une UI fréquente, l'élément "danse" à chaque usage.
13. **Interruptible avant joli.** État togglable (hover, drawer, toggle) → CSS `transition` ou spring, jamais `@keyframes`. Pourquoi : `transition` repart de la valeur courante, `@keyframes` saute au début.

## 3. Choisir par intention

| Situation | Courbe | Durée indicative |
|---|---|---|
| Entrée d'élément | decelerate (out), force selon distance | 150–400 ms |
| Sortie déclenchée par l'utilisateur | accelerate si quitte le cadre, sinon out/opacity | 0.6–0.8 × entrée |
| Déplacement A→B visibles | inOut / M3 standard | 200–500 ms |
| Feedback de press, menu | out marqué (quart/quint) | 100–250 ms |
| Sheet / drawer sans spring | iOS sheet `0.32, 0.72, 0, 1` | 500 ms |
| Loop, respiration | sine.inOut | période libre |
| Couleur, opacité | `ease` ou linear ; spring effects ζ 1 | 150–250 ms |
| Fin de geste | spring avec vélocité (voir `motion-spring-physics`) | — |
| Progress, scrub, temps | linear | = temps réel |
| Data viz | out doux (cubic), jamais back/elastic | 300–600 ms |
| Transition de scène vidéo | whip (expo inOut, influence 90/90) + motion blur | 10–14 f à 25 fps |

Si X alors Y :
- Déclenchée 10×/jour par le même utilisateur → < 300 ms, out, pas d'overshoot. Déclenchée au clavier → pas d'animation (Kowalski).
- Grande distance (plein écran) → M3 long/extra-long (450–1000 ms) ET courbe plus agressive (emphasized), sinon le milieu paraît lent.
- Hésitation entre deux exposants → le plus fort avec une durée plus courte : quint 300 ms se lit plus "premium" que cubic 450 ms (craft).
- Marque utilitaire/B2B → Carbon productive, M3 standard, Fluent Mid. Éditoriale → expo/quint out, M3 emphasized, Carbon expressive, Fluent Max.

Familles de référence (valeurs complètes au catalogue) : utility standard M3 `0.2, 0, 0, 1` · productive Carbon `0.2, 0, 0.38, 0.9` · snap-settle `0.16, 1, 0.3, 1` · symmetric glide `0.65, 0, 0.35, 1` / `0.76, 0, 0.24, 1` · emphasized M3 (path 2 segments) · steps `steps(n, jump-none)`.

## 4. Code

### CSS — tokens
```css
:root {
  /* Penner (easings.net) */
  --ease-out-cubic: cubic-bezier(0.33, 1, 0.68, 1);
  --ease-out-quart: cubic-bezier(0.25, 1, 0.5, 1);
  --ease-out-quint: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-out-expo:  cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-cubic:  cubic-bezier(0.32, 0, 0.67, 0);
  --ease-in-expo:   cubic-bezier(0.7, 0, 0.84, 0);
  --ease-inout-cubic: cubic-bezier(0.65, 0, 0.35, 1);
  --ease-inout-quart: cubic-bezier(0.76, 0, 0.24, 1);
  /* Material 3 */
  --m3-standard: cubic-bezier(0.2, 0, 0, 1);
  --m3-emph-decel: cubic-bezier(0.05, 0.7, 0.1, 1);
  --m3-emph-accel: cubic-bezier(0.3, 0, 0.8, 0.15);
  /* Fluent 2 (forces graduées) */
  --decel-min: cubic-bezier(0.33, 0, 0.1, 1);
  --decel-mid: cubic-bezier(0, 0, 0, 1);
  --decel-max: cubic-bezier(0.1, 0.9, 0.2, 1);
  --accel-min: cubic-bezier(0.8, 0, 0.78, 1);
  --accel-max: cubic-bezier(0.9, 0.1, 1, 0.2);
  /* Sheet iOS (Vaul) */
  --ease-sheet: cubic-bezier(0.32, 0.72, 0, 1);
  /* Durées M3 */
  --dur-short4: 200ms; --dur-medium2: 300ms; --dur-medium4: 400ms; --dur-long2: 500ms;
}
.sheet        { transition: transform var(--dur-medium4) var(--m3-emph-decel); }
.sheet.is-out { transition: transform var(--dur-short4) var(--m3-emph-accel); }
```
La transition appliquée est celle de l'état **d'arrivée** : courbe d'entrée sur l'état ouvert, courbe de sortie sur l'état fermé.

### CSS — spring via linear()
```css
.toast { animation: pop 640ms cubic-bezier(0.22, 1, 0.36, 1) both; }   /* fallback en dur */
@supports (animation-timing-function: linear(0, 1)) {
  .toast { animation-timing-function: var(--spring-snappy); animation-duration: var(--spring-snappy-duration); }
}
@keyframes pop { from { transform: translateY(16px) scale(.96); opacity: 0; } }
```
(`--spring-snappy` : catalogue §8.) Ne jamais mettre `var(--spring-*)` directement dans le shorthand `animation` sans `@supports` : sur un navigateur sans `linear()`, la variable invalide le shorthand entier au calcul.

### GSAP 3
```js
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
gsap.registerPlugin(CustomEase);
gsap.defaults({ ease: "power3.out", duration: 0.6 });         // défaut GSAP natif : power1.out, 0.5 s
CustomEase.create("m3Std",   "0.2,0,0,1");
CustomEase.create("m3Emph",  "M0,0 C0.05,0 0.133333,0.06 0.166666,0.4 C0.208333,0.82 0.25,1 1,1");
CustomEase.create("outExpoCss", "0.16,1,0.3,1");                // = CSS exact (≠ expo.out GSAP, vraie exponentielle)

gsap.from(".card", { y: 40, opacity: 0, ease: "m3Emph", duration: 0.5, stagger: 0.06 });
```
`power1/2/3/4` = Quad/Cubic/Quart/Quint. Pour qu'un site GSAP et un composant CSS aient exactement la même courbe, passer par CustomEase avec le quadruplet CSS, pas par le nom Penner.

### Motion for React
```tsx
import { motion, MotionConfig } from "motion/react";
const enter  = { duration: 0.4, ease: [0.05, 0.7, 0.1, 1] };   // M3 emphasized-decelerate
const exit   = { duration: 0.2, ease: [0.3, 0, 0.8, 0.15] };   // M3 emphasized-accelerate
const snappy = { type: "spring", visualDuration: 0.35, bounce: 0.15 };

<MotionConfig reducedMotion="user">
  <motion.div initial={{ opacity: 0, y: 24 }}
    animate={{ opacity: 1, y: 0, transition: enter }}
    exit={{ opacity: 0, y: 12, transition: exit }}
    whileTap={{ scale: 0.97, transition: snappy }} />
</MotionConfig>
```
Motion : `bounce` défaut 0.25 ; `stiffness/damping/mass` écrasent `visualDuration/bounce`. Strings : `easeIn/Out/InOut`, `circ*`, `back*`, `anticipate`.

### Remotion 4
```tsx
import { interpolate, Easing, useCurrentFrame } from "remotion";
const frame = useCurrentFrame();
const x = interpolate(frame, [0, 20], [-200, 0], {
  easing: Easing.bezier(0.16, 1, 0.3, 1), extrapolateLeft: "clamp", extrapolateRight: "clamp",
});
```
Toujours `clamp` : sans lui, `interpolate` extrapole au-delà de la plage et l'objet continue de bouger.

### Spring : conversion duration/bounce ↔ physique (WWDC23)
mass = 1 ; stiffness = (2π/d)² ; bounce ≥ 0 : ζ = 1 − bounce, damping = 4π(1 − bounce)/d ; bounce < 0 : damping = 4π/(d(1 + bounce)). Presets SwiftUI : `.smooth` 0, `.snappy` 0.15, `.bouncy` 0.3 (d = 0.5 s).
Ex. d = 0.5 s, bounce 0.15 → stiffness 157.9, damping 21.4 → Motion `{ type:"spring", stiffness:158, damping:21.4 }`. Détails et presets : skill `motion-spring-physics`.

### After Effects — influence ↔ cubic-bezier
Propriété **1D** (ou dimensions séparées), vitesse 0 aux deux clés :
`cubic-bezier(influenceOut_clé1 / 100, 0, 1 − influenceIn_clé2 / 100, 1)`.
- Easy Ease (F9) = 33.33 % → `cubic-bezier(0.333, 0, 0.667, 1)` ≈ sine inOut.
- Snap in, settle out : clé 1 sortante 5 %, clé 2 entrante 90 % → `cubic-bezier(0.05, 0, 0.1, 1)`.
- Reproduire une courbe CSS avec y1 > 0 : vitesse sortante clé 1 = (y1/x1) × vitesse moyenne, influence = x1 × 100. Ex. 500 px en 1 s en easeOutQuint `0.22, 1, 0.36, 1` → clé 1 : 2273 px/s, influence 22 % ; clé 2 : vitesse 0, influence 64 %.
- Raccourcis : F9 Easy Ease, Shift+F9 Easy Ease In, Cmd/Ctrl+Shift+F9 Easy Ease Out ; Cmd/Ctrl+Shift+K = Keyframe Velocity.
- Position non séparée : la vitesse est calculée sur la longueur du chemin ; séparer X/Y pour travailler en value graph, ou rester en speed graph pour un chemin courbe.
- Speed graph : poignée tirée vers le haut/bas = vitesse, gauche/droite = influence (Adobe). Rapprocher deux clés augmente la vitesse sans toucher l'influence.

Overshoot après la dernière clé (version physique ζ/fréquence : skill `motion-spring-physics` §6) :
```js
amp = .05; freq = 2.5; decay = 6;
n = (numKeys > 0) ? nearestKey(time).index : 0;
if (n > 0 && key(n).time > time) n--;
if (n > 0) { t = time - key(n).time; v = velocityAtTime(key(n).time - thisComp.frameDuration/10);
  value + v * amp * Math.sin(freq * t * 2 * Math.PI) / Math.exp(decay * t); } else value;
```

## 5. Concevoir une courbe custom

1. Partir de l'intention (entrée/sortie/déplacement), pas d'un nom.
2. Régler **x** d'abord (où se place l'accélération dans le temps), **y** ensuite (intensité). Pour un out : x1 0.05–0.25 = attaque immédiate ; x2 0.3–0.5 = longueur de queue.
3. y2 = 1 et pente d'arrivée 0 pour tout ce qui se pose ; y2 < 1 seulement pour du productif sec.
4. Une cubique ne suffit pas pour 2 bosses, emphasized M3, bounce, elastic, spring → `linear()` (CSS), CustomEase path (GSAP), spring natif (Motion/SwiftUI).
5. Vérifier au graphe vitesse (GSAP Ease Visualizer, éditeur d'easing Chrome DevTools, cubic-bezier.com) et en ralenti ×4–×10 (DevTools Animations). Revoir le lendemain à froid (Kowalski).

## 6. Anti-patterns

- `ease-in` sur une entrée : démarre mou, pile sous les yeux.
- `linear` sur un déplacement d'objet : robotique.
- Mot-clé `ease-out` CSS pour du mouvement : 1.72× au départ, pas assez d'attaque.
- Easy Ease 33 % partout dans AE : rendu template.
- Back/elastic sur modale, layout, data : l'overshoot couvre du contenu ou affiche une valeur fausse.
- Même durée et même courbe en entrée et sortie.
- Grande distance + courbe faible : milieu mou. Monter la force avec la distance (principe 8).
- Spring `linear()` dont la durée CSS = perceptual duration : queue coupée, saut final. Utiliser le settling (640 ms pour 0.5 s / 0.15).
- `@keyframes` sur un état togglable : non interruptible.
- Expo out > 1.2 s en UI : les 60 % de fin sont quasi immobiles, l'interface paraît bloquée.
- Scale linéaire sur un grand ratio (1→10) : accélère visuellement à la fin ; utiliser `expoScale` (effects §4).

## 7. Accessibilité (WCAG 2.3.3, AAA ; techniques C39 CSS, SCR40 JS)

Reduced motion ≠ zéro animation : supprimer déplacement/échelle/parallaxe, garder des fondus courts.
```css
@media (prefers-reduced-motion: reduce) {
  :root { --spring-snappy: ease-out; --spring-snappy-duration: 150ms; }
  .sheet, .toast { transition-property: opacity; animation-name: fade; }
}
@keyframes fade { from { opacity: 0; } }
```
```js
const mm = gsap.matchMedia();
mm.add("(prefers-reduced-motion: no-preference)", () => { gsap.from(".card", { y: 40, opacity: 0, ease: "power3.out" }); });
mm.add("(prefers-reduced-motion: reduce)",        () => { gsap.from(".card", { opacity: 0, duration: 0.2, ease: "none" }); });
```
Motion : `<MotionConfig reducedMotion="user">` (coupe transform, garde opacity) ou `useReducedMotion()`.

## Sources (ouvertes pour ce skill)

- easings.net source — https://raw.githubusercontent.com/ai/easings.net/master/src/easings.yml
- MDN `<easing-function>` — https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function ; `linear()` — https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function/linear
- Chrome for Developers, linear() — https://developer.chrome.com/docs/css-ui/css-linear-easing-function
- Material Components Android, Motion (tokens M3) — https://raw.githubusercontent.com/material-components/material-components-android/master/docs/theming/Motion.md
- Jetpack Compose M3 springs expressive — https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ExpressiveMotionTokens.kt
- IBM Carbon motion — https://carbondesignsystem.com/elements/motion/overview/
- Fluent UI tokens (durations, curves) — https://raw.githubusercontent.com/microsoft/fluentui/master/packages/tokens/src/global/curves.ts et `durations.ts` ; Fluent 2 motion — https://fluent2.microsoft.design/motion
- Open Props easings — https://raw.githubusercontent.com/argyleink/open-props/main/src/props.easing.js
- GSAP Eases — https://gsap.com/docs/v3/Eases/ ; CustomEase — https://gsap.com/docs/v3/Eases/CustomEase/ ; ExpoScaleEase — https://gsap.com/docs/v3/Eases/ExpoScaleEase ; SlowMo — https://gsap.com/docs/v3/Eases/SlowMo
- Motion spring — https://motion.dev/docs/spring ; transitions — https://motion.dev/docs/react-transitions
- Apple WWDC23 "Animate with springs" — https://developer.apple.com/videos/play/wwdc2023/10158/
- Adobe AE Speed — https://helpx.adobe.com/after-effects/using/speed.html
- Brian Lemay, timing charts (halves, thirds, favour) — https://brianlemay.com/Pages/animationschool/animation/lipsyncbook/timingcharts.html
- web.dev, asymmetric animation timing — https://web.dev/articles/asymmetric-animation-timing
- Emil Kowalski, great animations — https://emilkowal.ski/ui/great-animations ; easing blueprint — https://animations.dev/learn/animation-theory/the-easing-blueprint
- Josh Comeau, CSS transitions — https://www.joshwcomeau.com/animation/css-transitions/
- Remotion spring — https://www.remotion.dev/docs/spring
- W3C WCAG 2.2 SC 2.3.3 — https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- Before & Afters, Spider-Verse frame rates — https://beforesandafters.com/2023/06/17/the-across-the-spider-verse-spider-punk-character-hobie-was-animated-with-different-frame-rates-for-different-parts-of-his-own-body-and-accessories/
