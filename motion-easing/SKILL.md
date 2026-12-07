---
name: motion-easing
description: Boîte à outils easing précise — catalogue cubic-bezier Penner (sine→back), tokens Material 3, Carbon productive/expressive, Apple springs (duration/bounce), équivalences GSAP/Motion/CSS, linear() pour spring/bounce, lecture des courbes (vitesse = dérivée), conversion influence After Effects ↔ cubic-bezier. À utiliser dès qu'on choisit, conçoit, traduit ou débugge une courbe d'animation, un ease, un spring, une durée, ou qu'une anim "fait cheap / molle / robotique".
---

![cover](cover.svg)

# Motion Easing

Le catalogue complet (Penner, M3, Carbon, Apple, GSAP, Motion, listes `linear()` prêtes) est dans [references/curve-catalog.md](references/curve-catalog.md). Ce fichier contient la méthode : lire une courbe, choisir, convertir, concevoir.

## 1. Lire une courbe

`cubic-bezier(x1, y1, x2, y2)` : P0 = (0,0), P3 = (1,1). x = temps, y = progression.

- **Graphe valeur** (value graph) : la courbe elle-même. Ce que montrent CSS, GSAP Ease Visualizer, AE "Edit Value Graph".
- **Graphe vitesse** (speed graph) : dérivée dy/dx. C'est lui qu'on lit pour juger le "feel". AE "Edit Speed Graph".
- Vitesse au départ = y1/x1 × vitesse moyenne (si P1 = P0, prendre y2/x2). Vitesse à l'arrivée = (1 − y2)/(1 − x2).
  - `ease-out` CSS : départ 1.72×, mou. easeOutCubic : 3.03×. easeOutQuint : 4.55×. easeOutExpo : 6.25×. M3 emphasized-decelerate : 14× (calculé).
- Arrivée à vitesse 0 (y2 = 1) = atterrissage doux. y2 < 1 (Carbon productive, 0.9) = on garde un peu d'élan → plus sec.
- y hors [0,1] = overshoot/anticipation. x toujours dans [0,1] (spec CSS).
- Un graphe vitesse en cloche symétrique = inOut. Pic à gauche = out (decelerate). Pic à droite = in (accelerate). Une cloche étroite et haute = mouvement nerveux ; large et basse = mouvement mou.

Test rapide : à 50 % du temps, quelle part du trajet est faite ? easeOutCubic 87.5 %, easeOutQuint 96.9 %, easeOutExpo 96.9 % (formules Penner : 1−(1−t)^3, 1−(1−t)^5, 1−2^(−10t)). Au-delà de ~90 % à mi-temps, la seconde moitié de la durée est quasiment "invisible" → raccourcir la durée ou accepter un effet de queue longue (le style "luxe/editorial").

## 2. Choisir par intention (règles de décision)

| Situation | Courbe | Pourquoi |
|---|---|---|
| Élément qui **entre** à l'écran | decelerate (out) | arrive vite, se pose devant l'utilisateur |
| Élément qui **sort** | accelerate (in), durée plus courte que l'entrée (Comeau : sortie modale "plus rapide" ; −20 à −40 % = convention craft) | on ne regarde pas la fin, il disparaît |
| Élément qui **bouge à l'écran** (A→B visibles) | inOut / standard | départ et arrivée visibles, les deux doivent être doux |
| Réponse directe à un input (hover, press, menu) | out marqué (cubic/quart), 100–250 ms | réactivité perçue dès la frame 1 |
| Loop / respiration / oscillation | sine.inOut | vitesse continue aux points de rebroussement |
| Couleur, opacité seules | linear ou standard ; spring `effects` (dampingRatio 1) | pas de sens physique à l'overshoot d'une opacité |
| Fin d'un geste (drag, swipe, flick) | spring qui hérite de la vélocité | une courbe à durée fixe casse la continuité |
| Progress, scrub au scroll, timer | linear | la valeur doit être proportionnelle à l'input |
| Data viz (barres, nombres) | out doux (cubic), jamais back/elastic | l'overshoot montre une valeur fausse |

Si X alors Y :
- Si l'anim est déclenchée 10×/jour par le même utilisateur → < 300 ms, out, pas d'overshoot (Kowalski : la plupart des anims sous 300 ms).
- Si elle peut être interrompue (toggle, drawer, drag) → spring (Motion, SwiftUI, react-spring) ou CSS `transition` (interruptible, repart de la valeur courante), pas de `@keyframes`.
- Si l'élément parcourt une grande distance (plein écran) → durée plus longue (M3 long/extra-long : 450–1000 ms) ET courbe plus agressive (emphasized), sinon le milieu paraît lent.
- Si tu hésites entre deux exposants → prends le plus fort en raccourcissant la durée : quint 300 ms se lit plus "premium" que cubic 450 ms (convention craft).
- Si plusieurs propriétés bougent ensemble → même courbe pour position/échelle ; opacité plus courte (≈ 50–60 % de la durée, craft) pour éviter le "fantôme".
- Si la marque est utilitaire/B2B → Carbon productive ou M3 standard. Si éditoriale/expressive → expo/quint out, M3 emphasized, Carbon expressive.

## 3. Typologie des courbes (patterns nommés)

1. **Snap-settle** — `cubic-bezier(0.16, 1, 0.3, 1)` (easeOutExpo), 500–900 ms. Arrivée fulgurante, très longue queue. Signature des sites éditoriaux/agence. Risque : paraît figé si > 1 s.
2. **Utility standard** — M3 `cubic-bezier(0.2, 0, 0, 1)`, 200–300 ms. Départ légèrement retenu, arrivée très douce. Défaut UI sain.
3. **Emphasized** — M3 path 2 segments (voir catalogue) via `linear()`/CustomEase, 400–500 ms. Accélération tardive puis décélération très longue. Transitions de page/conteneur.
4. **Productive** — Carbon `cubic-bezier(0.2, 0, 0.38, 0.9)`, 70–240 ms. Termine avec un reste de vitesse : sec, efficace.
5. **Symmetric glide** — easeInOutCubic `0.65, 0, 0.35, 1` ou Quart `0.76, 0, 0.24, 1`. Déplacements A→B, carrousels, morphs.
6. **Overshoot** — `back.out(1.7)` / `0.34, 1.56, 0.64, 1` : dépasse de 10 % puis revient. Badges, pop-in, confettis. Jamais sur layout/data.
7. **Anticipation** — `back.in` / `0.36, 0, 0.66, -0.56` : recule avant de partir. Sorties cartoon, lancer.
8. **Spring critical** — bounce 0 (Apple défaut) / dampingRatio 1. Pas d'overshoot mais queue naturelle, interruptible.
9. **Spring snappy** — duration 0.35–0.5 s, bounce 0.15 / M3 fastSpatial (0.9, 1400). Rebond à peine perceptible (0.6 % calculé pour bounce 0.15).
10. **Spring bouncy** — bounce 0.3 (overshoot 4.6 % calculé). Fin de geste, éléments ludiques.
11. **Bounce/Elastic** — Penner `bounce.out`, `elastic.out(1, 0.3)` (37 % d'overshoot). Usage illustratif/motion design, quasi jamais en UI produit.
12. **Steps** — `steps(n, jump-none)` : sprites, typewriter, compteurs mécaniques, horloges.
13. **Linear** — scrub, rotation continue (loaders), marquees, progress.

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
  --ease-out-back:  cubic-bezier(0.34, 1.56, 0.64, 1);
  /* Material 3 */
  --m3-standard: cubic-bezier(0.2, 0, 0, 1);
  --m3-emph-decel: cubic-bezier(0.05, 0.7, 0.1, 1);
  --m3-emph-accel: cubic-bezier(0.3, 0, 0.8, 0.15);
  /* Durées M3 */
  --dur-short4: 200ms; --dur-medium2: 300ms; --dur-medium4: 400ms; --dur-long2: 500ms;
}
.sheet        { transition: transform var(--dur-medium4) var(--m3-emph-decel); }
.sheet.is-out { transition: transform var(--dur-short4) var(--m3-emph-accel); } /* sortie plus courte */
```
La transition appliquée est celle de l'état **d'arrivée** : mettre la courbe d'entrée sur l'état ouvert, celle de sortie sur l'état fermé.

### CSS — spring via linear()
```css
/* Fallback d'abord : bezier en dur dans le shorthand */
.toast { animation: pop 640ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@supports (animation-timing-function: linear(0, 1)) {
  .toast { animation-timing-function: var(--spring-snappy); animation-duration: var(--spring-snappy-duration); }
}
@keyframes pop { from { transform: translateY(16px) scale(.96); opacity: 0; } }
```
(`--spring-snappy` : liste complète dans le catalogue §8.) Ne jamais mettre `var(--spring-*)` directement dans le shorthand `animation` sans `@supports` : sur un navigateur sans `linear()`, la variable rend le shorthand invalide au calcul → `animation` entière annulée (pas seulement la courbe).

### GSAP 3
```js
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
gsap.registerPlugin(CustomEase);
gsap.defaults({ ease: "power3.out", duration: 0.6 });         // défaut GSAP natif : power1.out, 0.5 s
CustomEase.create("m3Std",   "0.2,0,0,1");                      // quadruplet direct
CustomEase.create("m3Emph",  "M0,0 C0.05,0 0.133333,0.06 0.166666,0.4 C0.208333,0.82 0.25,1 1,1");
CustomEase.create("outExpoCss", "0.16,1,0.3,1");                // = CSS exact (≠ expo.out GSAP, qui est la vraie exponentielle)

gsap.from(".card", { y: 40, opacity: 0, ease: "m3Emph", duration: 0.5, stagger: 0.06 });
gsap.to(".badge", { scale: 1, ease: "back.out(1.7)", duration: 0.4 });
gsap.to(".panel", { x: 0, ease: "elastic.out(1, 0.3)", duration: 1.2 });
```
Équivalences : `power1/2/3/4` = Quad/Cubic/Quart/Quint. Pour qu'un site GSAP et un composant CSS aient exactement la même courbe, passer par CustomEase avec le quadruplet CSS, pas par le nom Penner (les bezier easings.net sont des approximations).

### Motion for React
```tsx
import { motion, MotionConfig, useReducedMotion } from "motion/react";

const enter = { duration: 0.4, ease: [0.05, 0.7, 0.1, 1] };   // M3 emphasized-decelerate
const exit  = { duration: 0.2, ease: [0.3, 0, 0.8, 0.15] };   // M3 emphasized-accelerate
const snappy = { type: "spring", visualDuration: 0.35, bounce: 0.15 };

<MotionConfig reducedMotion="user">
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    animate={{ opacity: 1, y: 0, transition: enter }}
    exit={{ opacity: 0, y: 12, transition: exit }}
    whileTap={{ scale: 0.97, transition: snappy }}
  />
</MotionConfig>
```
Motion : `bounce` défaut 0.25 ; fournir `stiffness/damping/mass` écrase `visualDuration/bounce`. Strings dispo : `easeIn/Out/InOut`, `circ*`, `back*`, `anticipate`.

### Spring : conversion duration/bounce ↔ physique (WWDC23)
mass = 1 ; stiffness = (2π/d)² ; pour bounce ≥ 0 : dampingRatio ζ = 1 − bounce, damping = 4π(1 − bounce)/d.
Pour bounce < 0 : damping = 4π/(d(1 + bounce)). Presets SwiftUI : `.smooth` 0, `.snappy` 0.15, `.bouncy` 0.3 (d = 0.5 s).
Ex. d = 0.5 s, bounce 0.15 → stiffness 157.9, damping 21.4 → Motion `{ type:"spring", stiffness:158, damping:21.4, mass:1 }`, react-spring `config: { tension:158, friction:21.4, mass:1 }`.
M3 donne directement dampingRatio + stiffness (ex. defaultSpatial standard 0.9 / 700, expressive 0.8 / 380) → damping = 2ζ√(k·m) = 2·0.9·√700 = 47.6.

### After Effects — influence ↔ cubic-bezier
Pour une propriété **1D** (ou dimensions séparées), vitesse 0 aux deux clés :
`cubic-bezier(influenceOut_clé1 / 100, 0, 1 − influenceIn_clé2 / 100, 1)` (dérivation : la poignée temporelle = influence × intervalle, sa pente = vitesse).
- Easy Ease (F9) = 33.33 % / vitesse 0 → `cubic-bezier(0.333, 0, 0.667, 1)` ≈ Sine inOut. Plat, c'est pour ça que "F9 partout" fait amateur.
- Ease out marqué à vitesse 0 aux deux clés : clé 1 influence sortante 10 %, clé 2 influence entrante 85–90 % → `cubic-bezier(0.1, 0, 0.1–0.15, 1)`. Pour reproduire une courbe CSS avec y1 > 0 : vitesse sortante clé 1 = (y1/x1) × vitesse moyenne, influence = x1 × 100. Ex. 500 px en 1 s (500 px/s) en easeOutQuint `0.22, 1, 0.36, 1` → clé 1 : vitesse 2273 px/s, influence 22 % ; clé 2 : vitesse 0, influence 64 %.
- Raccourcis : F9 Easy Ease, Shift+F9 Easy Ease In, Ctrl/Cmd+Shift+F9 Easy Ease Out ; Cmd+Shift+K = Keyframe Velocity.
- Pour les propriétés spatiales (Position non séparée), la vitesse est calculée sur la longueur du chemin : séparer X/Y pour travailler en value graph.

Expression inertia/overshoot (pattern AE classique, paramètres en convention craft) :
```js
// Overshoot après la dernière clé. amp = vitesse transmise, freq Hz, decay
amp = .05; freq = 2.5; decay = 6;
n = (numKeys > 0) ? nearestKey(time).index : 0;
if (n > 0 && key(n).time > time) n--;
if (n > 0) { t = time - key(n).time; v = velocityAtTime(key(n).time - thisComp.frameDuration/10);
  value + v * amp * Math.sin(freq * t * 2 * Math.PI) / Math.exp(decay * t); } else value;
```

## 5. Concevoir une courbe custom (règles)

1. Partir de l'intention (entrée/sortie/déplacement), pas d'un nom.
2. Régler d'abord **x** (où se concentre l'accélération dans le temps), ensuite **y** (intensité). Pour un out : x1 petit (0.05–0.25) = attaque immédiate ; x2 entre 0.3 et 0.5 = longueur de queue.
3. Garder y2 = 1 et pente d'arrivée 0 pour tout ce qui se pose. Accepter y2 < 1 seulement pour du productif sec.
4. Overshoot : y1 > 1 (out) ou y2 > 1 ; viser 4–10 % max en UI (back.out 1.7 = 10 %, spring bounce 0.3 = 4.6 %).
5. Une seule cubique ne fait pas : 2 bosses, emphasized M3, bounce, elastic, spring → `linear()` (CSS), CustomEase path (GSAP), spring natif (Motion/SwiftUI).
6. Construire une **famille** cohérente : même courbe, 3–4 durées (ex. M3 short4 200 / medium2 300 / medium4 400 / long2 500 ms) plutôt que 10 courbes.
7. Vérifier au graphe vitesse (GSAP Ease Visualizer, éditeur d'easing Chrome DevTools, qui gère aussi linear(), cubic-bezier.com) et en ralenti ×4–×10 (DevTools Animations).

## 6. Anti-patterns

- `ease-in` sur une entrée : l'élément démarre mou et pile à l'arrivée sous les yeux → sensation de collision (Comeau).
- `transition: all` : anime des propriétés non voulues (layout), même courbe pour tout.
- `linear` sur un déplacement d'objet : mécanique, robotique ; réservé au scrub/rotation/progress.
- CSS `ease` par défaut partout : départ 1.0×, pic au milieu, aucune intention.
- Easy Ease 33 % partout dans AE : courbe plate ≈ sine, rendu "template".
- Back/elastic sur modale, layout, data : l'overshoot couvre du contenu ou affiche une valeur fausse.
- Même durée en entrée et sortie : la sortie traîne.
- Spring dont la durée CSS = perceptual duration : la queue est coupée → saut final. Utiliser le settling (640 ms pour un 0.5 s/0.15).
- `@keyframes` sur un état togglable : non interruptible, saute au début si on re-clique.
- Expo out > 1.2 s en UI : les 60 % de fin sont quasi immobiles, l'interface paraît bloquée.

## 7. Accessibilité (WCAG 2.3.3, AAA ; techniques C39 CSS, SCR40 JS)

Reduced motion ≠ zéro animation : supprimer le déplacement/échelle/parallaxe, garder des fondus courts.
```css
@media (prefers-reduced-motion: reduce) {
  :root { --ease-out-back: cubic-bezier(0.33, 1, 0.68, 1); --spring-snappy: ease-out; --spring-snappy-duration: 150ms; }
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
- MDN `<easing-function>` — https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function
- MDN `linear()` — https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function/linear
- Chrome for Developers, linear() — https://developer.chrome.com/docs/css-ui/css-linear-easing-function
- Material Components Android, Motion (tokens M3) — https://raw.githubusercontent.com/material-components/material-components-android/master/docs/theming/Motion.md
- Jetpack Compose M3, springs expressive — https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ExpressiveMotionTokens.kt
- IBM Carbon motion — https://carbondesignsystem.com/elements/motion/overview/
- GSAP Eases — https://gsap.com/docs/v3/Eases/ ; CustomEase — https://gsap.com/docs/v3/Eases/CustomEase/
- Motion spring — https://motion.dev/docs/spring ; transitions — https://motion.dev/docs/react-transitions
- Apple WWDC23 "Animate with springs" — https://developer.apple.com/videos/play/wwdc2023/10158/
- Adobe AE Speed (Easy Ease 33.33 %) — https://helpx.adobe.com/after-effects/using/speed.html (via recherche)
- W3C WCAG 2.2 SC 2.3.3 — https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- Josh Comeau, CSS transitions — https://www.joshwcomeau.com/animation/css-transitions/
- Emil Kowalski, great animations — https://emilkowal.ski/ui/great-animations
