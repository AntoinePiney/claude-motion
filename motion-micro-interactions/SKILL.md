---
name: motion-micro-interactions
description: Micro-interactions UI de niveau studio (button press, hover, toggle, checkbox draw, like burst, shake d'erreur, toast Sonner, tooltip delay, skeleton, pull-to-refresh, checkmark, compteur, copy-to-clipboard) et effets signature (magnetic button, tilt 3D spring + glare, spotlight border, text roll, morphing icon, Dynamic Island morph, gooey/metaball, cursor image reveal, hold-to-confirm, ripple, direction-aware hover) avec valeurs exactes (scale, ms, cubic-bezier, springs), règles craft Kowalski/Rauno, code CSS / GSAP 3 / Motion for React, fallback prefers-reduced-motion. À utiliser dès qu'on anime un état de composant, un feedback, un hover/active/focus/error/success, un curseur, ou qu'on revoit le "feel" d'une UI.
---

![cover](cover.svg)

# Motion — Micro-interactions

Une micro-interaction = un cas d'usage, une tâche (Saffer). Avant d'animer, écrire les 4 couches : **trigger** (clic, geste, condition système) → **rules** (ce qui se passe réellement) → **feedback** (visuel/haptique/`aria-live`, près du trigger) → **loops & modes** (re-déclenchement, timer, états désactivés). Pas de ligne *rules* = décoration.

- Catalogue des 14 patterns de base (P1–P13 + P6a) avec code : [references/patterns.md](references/patterns.md)
- Effets signature (magnetic, tilt, spotlight, Dynamic Island, gooey…) : [references/effects.md](references/effects.md)

## 1. Principes pro

Règles appliquées par les équipes design system et les ingénieurs UI craft (Emil Kowalski — Sonner, Vaul ; Rauno Freiberg — Vercel). Chaque règle a un chiffre et une raison.

| # | Règle | Chiffres | Pourquoi |
|---|---|---|---|
| 1 | **Durée indexée sur la fréquence** | centaines/jour (palette, menu contextuel) : 0 ms ; dizaines/jour : ≤ 150 ms ; occasionnel : 200–300 ms ; rare et positif : 300–600 ms | Rauno : sur un outil utilisé souvent, l'animation devient une charge cognitive ; la retirer rend l'outil *plus rapide* perçu |
| 2 | **Aucune animation sur une action clavier** | 0 ms (ou fade ≤ 100 ms si changement de contexte) | Kowalski : répétée des centaines de fois par jour ; Raycast n'anime rien et "feels right" |
| 3 | **Feedback d'input < 100 ms** | press visible en 1 frame ; transition press 80–100 ms | seuil de causalité NN/g 0.1 s ; au-delà le clic paraît ignoré |
| 4 | **Asymétrie press / release** | press 80–100 ms ease-out, release 150–250 ms (ou spring) | le press confirme, le release "rend" l'objet ; release instantané = rebond sec |
| 5 | **Origin-aware** | `transform-origin` = côté du trigger (`--radix-*-content-transform-origin`, Base UI `--transform-origin`) | Kowalski : un popover qui scale depuis son centre se lit comme détaché du bouton |
| 6 | **Jamais depuis `scale(0)`** | entrée à 0.9–0.97 + opacity ; Kowalski utilise 0.93 | scale 0 = l'objet "sort de nulle part" |
| 7 | **Interruptible par défaut** | transitions CSS / springs ; `@keyframes` réservés aux one-shots | une transition repart de la valeur courante ; un keyframe repart de 0 et "saute" |
| 8 | **Geste : léger pendant, destructif à la fin** | overlay déclenché après N px de drag ; suppression/dismiss seulement au relâché | Rauno : déclencher pendant le geste rend l'UI vive ; le destructif doit rester annulable en inversant le doigt |
| 9 | **Conserver le momentum** | velocity du relâché transmise au spring (`onDragEnd` → `velocity`) ; seuils de flick Sonner 0.11 px/ms, Vaul 0.4 px/ms | Rauno : un objet lancé garde son angle et sa vitesse ; un reset à 0 casse la physique |
| 10 | **Loading anti-flash** | show-delay 150–300 ms, durée visible min 300–500 ms | Vercel guidelines : un spinner de 50 ms est un flash, pas un feedback |
| 11 | **Blur en pont** | `filter: blur(2px)` sur un crossfade/swap qui accroche | Kowalski : le flou fond les deux états et masque l'imperfection |
| 12 | **Hover = desktop seulement** | `@media (hover: hover) and (pointer: fine)` ; hover/active/focus plus contrastés que repos | évite l'état hover collé après un tap mobile |
| 13 | **Animer un wrapper, pas le nœud texte** | scale/translate sur le parent ; SVG : transform sur `<g>` + `transform-box: fill-box` | Vercel : anti-aliasing du texte dégradé pendant le transform ; origin SVG incohérente sinon |
| 14 | **Moteur par charge du main thread** | CSS > WAAPI > lib JS | CSS/WAAPI restent fluides quand le main thread est chargé (Kowalski, Vercel) |
| 15 | **Une seule vedette par interaction** | 1 élément en mouvement principal ; secondaires en opacity/couleur, ≤ 30 % de l'amplitude | deux mouvements concurrents = l'œil ne sait plus où regarder |
| 16 | **Célébration à sens unique** | like = burst ; unlike = changement d'état sec 100 ms | la récompense ne se mérite que dans le sens positif |

## 2. Budget de durée (NN/g, Material 3, Kowalski)

| Changement | Durée | Source |
|---|---|---|
| Petit élément (checkbox, toggle) | ~100 ms | NN/g |
| Press `:active` | 80–120 ms ; Comeau descend à 34 ms | craft / Comeau |
| Tooltip, dropdown, popover | 125–200 ms | Kowalski (tooltip 125 ms, select 180 ms) |
| Modal, changement d'écran | 200–300 ms | NN/g |
| Grand déplacement grand écran | ≤ 400 ms | NN/g |
| > 500 ms | lourd pour de l'UI | NN/g |

- Sortie plus courte que l'entrée (ex. 300 / 200 ms).
- Tokens M3 : Short1–4 = 50/100/150/200, Medium1–4 = 250/300/350/400, Long1–4 = 450–600, ExtraLong1–4 = 700–1000 ms. Micro = Short1–Medium2.

## 3. Courbes de référence (vérifiées)

```css
:root {
  /* Material 3 */
  --ease-standard:        cubic-bezier(0.2, 0, 0, 1);
  --ease-standard-decel:  cubic-bezier(0, 0, 0, 1);
  --ease-standard-accel:  cubic-bezier(0.3, 0, 1, 1);
  --ease-emph-decel:      cubic-bezier(0.05, 0.7, 0.1, 1);
  --ease-emph-accel:      cubic-bezier(0.3, 0, 0.8, 0.15);
  /* easings.net */
  --ease-out-cubic:       cubic-bezier(0.33, 1, 0.68, 1);
  --ease-out-quint:       cubic-bezier(0.22, 1, 0.36, 1);
  --ease-out-expo:        cubic-bezier(0.16, 1, 0.3, 1);
  --ease-out-back:        cubic-bezier(0.34, 1.56, 0.64, 1); /* overshoot ~10 % */
  --ease-in-out-cubic:    cubic-bezier(0.65, 0, 0.35, 1);
  --ease-in-out-quart:    cubic-bezier(0.76, 0, 0.24, 1);   /* text roll, wipes */
  /* Josh Comeau, 3D button */
  --ease-comeau-pop:      cubic-bezier(0.3, 0.7, 0.4, 1.5);
  --ease-comeau-settle:   cubic-bezier(0.3, 0.7, 0.4, 1);
}
```

- Entrée / réponse à un input → ease-out fort (`--ease-out-quint`, `--ease-emph-decel`). Kowalski : les `ease-out` natifs CSS sont "usually not strong enough".
- Dismiss → `--ease-emph-accel`, plus court.
- Changement d'état sur place (toggle, morph) → `--ease-standard` ou in-out.
- Récompense → `--ease-out-back` ou spring avec bounce.
- Boucles (shimmer, spinner) → `linear`.
- Jamais `ease-in` sur une réponse : le début lent se lit comme de la latence.

GSAP 3 : défaut `power1.out` / 0.5 s → toujours fixer `duration`. Motion : spring par défaut pour `x/y/scale/rotate`, tween 0.3 s pour opacity/couleurs (0.8 s si keyframes multiples) → toujours passer `type` explicite.

## 4. Springs de travail (craft, points de départ)

| Usage | Motion `transition` | ζ |
|---|---|---|
| Press / release | `{ type: "spring", stiffness: 500, damping: 30 }` | 0.67 |
| Toggle thumb | `{ type: "spring", stiffness: 700, damping: 35 }` | 0.66 |
| Like / pop | `{ type: "spring", visualDuration: 0.35, bounce: 0.5 }` | — |
| Toast entrée | `{ type: "spring", visualDuration: 0.3, bounce: 0.15 }` | — |
| Suiveur curseur (magnetic, tilt) | `{ stiffness: 150, damping: 15, mass: 0.1 }` | 1.94 (sur-amorti, aucun rebond) |
| Morph de surface (Dynamic Island) | `{ type: "spring", visualDuration: 0.45, bounce: 0.3 }` | — |

ζ = damping / (2·√(stiffness·mass)). ζ ≥ 1 : pas d'overshoot ; 0.6–0.7 : léger rebond ; < 0.4 : élastique, réservé aux récompenses.

## 5. Typologie (index du catalogue)

| # | Pattern | Propriétés | Durée | Courbe |
|---|---|---|---|---|
| P1 | Press | `scale 1 → 0.97` | 80–120 ms in, 150–200 out | ease-out |
| P2 | Hover lift | `translateY(-2..-6px)`, brightness 110 % | 150–250 ms | `--ease-comeau-pop` |
| P3 | Toggle | thumb `translateX`, track color | 150–200 ms | standard / spring |
| P4 | Checkbox draw | `stroke-dashoffset 1 → 0` | 150–250 ms | ease-out |
| P5 | Like burst | 0.8 → 1.2 → 1, 6–8 particules | 300–450 ms | back / spring |
| P6a | Focus input | ring `box-shadow 0 0 0 3px` | 120–150 in, 100 out | ease-out |
| P6 | Shake erreur | x 0,-6,6,-4,4,-2,0 | 300–400 ms | ease-in-out |
| P7 | Toast | translateY + opacity | in 250–300, out 150–200 | emph-decel / accel |
| P8 | Tooltip | opacity + scale 0.97 → 1 | 125 ms, delay 300–700, skip 300 | ease-out |
| P9 | Skeleton | sweep | 1.2–1.6 s loop | linear |
| P10 | Pull-to-refresh | rubber band + spinner | release 200–300 ms | spring |
| P11 | Success check | cercle puis check | 400–600 ms | ease-out, chevauchement 50 ms |
| P12 | Number roll | digit translateY / tween | 300–800 ms | expo.out |
| P13 | Copy feedback | swap icône + blur 2px | 150 ms, hold 1.5–2 s | ease-out |

## 6. Patterns qui demandent une précision particulière

### P6a — Focus d'input
```css
.field { border: 1px solid var(--border); box-shadow: 0 0 0 0 rgb(var(--accent-rgb) / 0);
  transition: border-color 100ms linear, box-shadow 100ms ease-out; }
.field:focus-visible { outline: none; border-color: rgb(var(--accent-rgb));
  box-shadow: 0 0 0 3px rgb(var(--accent-rgb) / .35); transition-duration: 150ms; }
```
Ring en `box-shadow` (pas de reflow). Contraste ≥ 3:1 (WCAG 2.4.11/2.4.13). Jamais retirer `outline` sans remplaçant.

### P6 — Shake d'erreur
```css
@keyframes shake {
  0%,100% { transform: translateX(0); }
  15% { transform: translateX(-6px); } 30% { transform: translateX(6px); }
  45% { transform: translateX(-4px); } 60% { transform: translateX(4px); }
  75% { transform: translateX(-2px); }
}
.field[aria-invalid="true"] { animation: shake 360ms cubic-bezier(0.36, 0.07, 0.19, 0.97); }
@media (prefers-reduced-motion: reduce) {
  .field[aria-invalid="true"] { animation: none; outline: 2px solid var(--danger); }
}
```
Amplitude décroissante 6 → 4 → 2 px = amortissement ; constante = vibration mécanique. Déclencher au submit, jamais à la frappe. Toujours doublé d'un message + `aria-invalid` + `aria-describedby`.

### P8 — Tooltip (délais)
- Délai d'ouverture 300–500 ms (Radix défaut `delayDuration: 700`) ; au focus clavier : immédiat.
- Voisins ouverts ensuite : **sans délai et sans animation** (Radix `skipDelayDuration: 300`, Base UI `[data-instant]`).
- Fermeture : 0–100 ms, jamais plus lente que l'ouverture.
```css
.tip { opacity: 0; transform: scale(0.97);
  transform-origin: var(--radix-tooltip-content-transform-origin, bottom center);
  transition: opacity 125ms ease-out, transform 125ms ease-out; }
.tip[data-state="delayed-open"] { opacity: 1; transform: scale(1); }
.tip[data-state="instant-open"] { opacity: 1; transform: none; transition-duration: 0ms; }
.tip[data-state="closed"] { transition-duration: 0ms; }
```

### P4 — Checkbox draw
```html
<svg viewBox="0 0 16 16"><path pathLength="1" d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2"/></svg>
```
```css
.check path { stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset 200ms var(--ease-out-cubic) 40ms; }
input:checked + svg .check path { stroke-dashoffset: 0; }
```
`pathLength="1"` normalise la longueur. Délai 40 ms : le fond se remplit d'abord, puis le trait.

## 7. Règles de décision

- Action **destructive / erreur** → aucun rebond joyeux ; shake court ou couleur seule.
- Feedback dépendant du **réseau** → état optimiste < 100 ms, rollback animé si échec.
- Plusieurs éléments sur le même trigger → stagger 30–60 ms, total < 300 ms.
- Valeur numérique live (cours, métriques temps réel) → pas de roll ; crossfade ou rien.
- Effet curseur (magnetic, tilt, spotlight) → uniquement `pointer: fine`, jamais sur un élément de formulaire ou de lecture.
- Plus de 2 effets signature sur un même écran → en retirer : la signature devient bruit.

## 8. Anti-patterns

| Anti-pattern | Pourquoi |
|---|---|
| `transition: all` | anime layout → reflow ; lister `transform, opacity` |
| Animer `width/height/top/left` | layout + paint chaque frame |
| Overshoot sur une action quotidienne | fatigue au 50e clic |
| Tooltip qui ré-anime en parcourant une toolbar | skip delay instantané |
| Toast qui disparaît sans pause hover/onglet caché | Sonner : 4 s, pause au hover et `document.hidden` |
| Shake comme seul signal d'erreur | invisible aux lecteurs d'écran, coupé en reduced motion |
| Magnetic/tilt amplitude > 12 px / 10° | l'objet fuit le curseur, la cible devient difficile à cliquer (Fitts) |
| Shimmer `ease-in-out` | pulsation irrégulière ; `linear` |

## 9. Accessibilité

- WCAG 2.3.3 (AAA) : motion déclenchée par interaction désactivable. WCAG 2.2.2 (A) : contenu animé auto > 5 s → pause/stop. WCAG 2.3.1 : ≤ 3 flashs/s.
- Reduced motion ≠ zéro feedback : remplacer le déplacement par opacity/couleur.
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 1ms !important; animation-iteration-count: 1 !important;
    transition-duration: 1ms !important; scroll-behavior: auto !important; }
}
```
(Filet global ; préférer les fallbacks par composant.)
```jsx
<MotionConfig reducedMotion="user"><App /></MotionConfig> // coupe transform + layout, garde opacity/couleur
const reduce = useReducedMotion();
```
```js
const mm = gsap.matchMedia();
mm.add({ ok: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" }, (ctx) => {
  const { reduce } = ctx.conditions;
  gsap.from(".toast", reduce ? { autoAlpha: 0, duration: 0.15 } : { y: 24, autoAlpha: 0, duration: 0.3, ease: "expo.out" });
});
```

## 10. Checklist de livraison

1. Saffer écrit (trigger / rules / feedback / loops).
2. Fréquence d'usage estimée → durée choisie selon §1 règle 1 ; actions clavier non animées.
3. Seulement `transform`, `opacity`, `filter`, couleurs, `stroke-dashoffset`.
4. Interruptible (transition/spring) pour tout état réversible.
5. `transform-origin` = trigger pour toute surface ancrée.
6. Clavier (`:focus-visible`, Enter/Space) + `aria-live` si feedback non visuel.
7. Reduced motion testé ; effets curseur désactivés au tactile.
8. Testé 60 Hz et 120 Hz, CPU throttle ×4.

## Sources (consultées)

- https://emilkowal.ski/ui/7-practical-animation-tips
- https://emilkowal.ski/ui/great-animations
- https://emilkowal.ski/ui/building-a-toast-component
- https://rauno.me/craft/interaction-design
- https://vercel.com/design/guidelines
- https://www.nngroup.com/articles/animation-duration/
- https://www.nngroup.com/articles/microinteractions/
- https://www.oreilly.com/library/view/microinteractions/9781449342760/
- https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md
- https://m2.material.io/components/snackbars
- https://github.com/ai/easings.net
- https://www.joshwcomeau.com/animation/3d-button/
- https://www.radix-ui.com/primitives/docs/components/tooltip
- https://motion.dev/docs/react-transitions , https://motion.dev/docs/react-gestures , https://motion.dev/docs/react-use-spring , https://motion.dev/docs/react-use-velocity
- https://gsap.com/docs/v3/GSAP/gsap.to()/ , https://gsap.com/docs/v3/GSAP/gsap.quickTo()/
- https://css-tricks.com/svg-line-animation-works/ , https://css-tricks.com/gooey-effect/
- https://web.dev/articles/prefers-reduced-motion
- https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html
