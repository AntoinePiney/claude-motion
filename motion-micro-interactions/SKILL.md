---
name: motion-micro-interactions
description: Micro-interactions UI precises (button press, hover, toggle, checkbox draw, like burst, shake d'erreur, toast, tooltip delay, skeleton shimmer, pull-to-refresh, checkmark, compteur, copy-to-clipboard) avec valeurs exactes (scale, ms, cubic-bezier, springs), code CSS / GSAP 3 / Motion for React et fallback prefers-reduced-motion. A utiliser des qu'on anime un etat de composant, un feedback utilisateur, un etat hover/active/focus/error/success, ou qu'on revoit le "feel" d'une UI.
---

![cover](cover.svg)

# Motion — Micro-interactions

Une micro-interaction = un seul cas d'usage, une seule tache (Saffer, *Microinteractions*, O'Reilly 2013). Elle se conçoit en 4 couches avant d'ecrire une ligne d'animation. Catalogue complet des 14 patterns (P1–P13 + P6a focus) avec code : [references/patterns.md](references/patterns.md).

## 1. Framework Saffer (a remplir pour chaque pattern)

| Couche | Question | Exemple (bouton "Copier") |
|---|---|---|
| **Trigger** | Manuel (clic, geste, voix) ou systeme (condition atteinte) ? | Clic / Enter / Space |
| **Rules** | Ce qui se passe, invisible, contraintes | Ecrit dans le presse-papier ; si echec -> etat erreur |
| **Feedback** | Comment l'utilisateur voit les regles (visuel / audio / haptique), *pres du trigger* | Icone copy -> check 1.5–2 s, `aria-live` "Copie" |
| **Loops & modes** | Repetition, duree, changement de comportement | Re-clic pendant l'etat check = re-copie, reset du timer |

Regle : si tu ne peux pas ecrire la ligne **Rules**, l'animation n'a pas de sens — tu decores.

## 2. Budget de duree (sources : NN/g, Material 3, Emil Kowalski)

| Type de changement | Duree | Source |
|---|---|---|
| Feedback de petit element (checkbox, toggle) | ~100 ms | NN/g |
| Press (`:active`) | 80–120 ms ; Comeau descend a 34 ms | convention craft / Comeau |
| Tooltip, dropdown, popover | 125–200 ms | Kowalski (125 ms tooltip, 180 ms select) |
| Changement d'ecran substantiel (modal) | 200–300 ms | NN/g |
| Grand deplacement grand ecran | jusqu'a 400 ms (deja "tres lent") | NN/g |
| Au-dela de 500 ms | lourd, a eviter pour l'UI | NN/g |
| Plafond UI general | < 300 ms | Kowalski |

- **Sortie plus courte que l'entree** : ex. entree 300 ms / sortie 200–250 ms (NN/g).
- **Plus c'est frequent, plus c'est court et discret** (NN/g). Un bouton clique 200 fois/jour : press 80–100 ms, pas d'overshoot.
- Grille de tokens Material 3 (Android Motion.md) : Short1–4 = 50/100/150/200 ms, Medium1–4 = 250/300/350/400, Long1–4 = 450/500/550/600, ExtraLong1–4 = 700/800/900/1000. Micro-interactions = Short1–Medium2.

## 3. Courbes de reference (valeurs verifiees)

```css
:root {
  /* Material 3 (material-components-android/docs/theming/Motion.md) */
  --ease-standard:        cubic-bezier(0.2, 0, 0, 1);
  --ease-standard-decel:  cubic-bezier(0, 0, 0, 1);
  --ease-standard-accel:  cubic-bezier(0.3, 0, 1, 1);
  --ease-emph-decel:      cubic-bezier(0.05, 0.7, 0.1, 1);
  --ease-emph-accel:      cubic-bezier(0.3, 0, 0.8, 0.15);
  /* easings.net (src/easings.yml) */
  --ease-out-cubic:       cubic-bezier(0.33, 1, 0.68, 1);
  --ease-out-quint:       cubic-bezier(0.22, 1, 0.36, 1);
  --ease-out-expo:        cubic-bezier(0.16, 1, 0.3, 1);
  --ease-out-back:        cubic-bezier(0.34, 1.56, 0.64, 1); /* overshoot ~10% */
  --ease-in-out-cubic:    cubic-bezier(0.65, 0, 0.35, 1);
  /* Josh Comeau, 3D button : overshoot hover / settle */
  --ease-comeau-pop:      cubic-bezier(0.3, 0.7, 0.4, 1.5);
  --ease-comeau-settle:   cubic-bezier(0.3, 0.7, 0.4, 1);
}
```

Choix de courbe :
- **Entree / reponse a un input** -> ease-out (`--ease-out-quint`, `--ease-emph-decel`). Kowalski : ease-out pour ce qui entre ou sort.
- **Sortie definitive (dismiss)** -> `--ease-emph-accel` ou `--ease-standard-accel`, duree plus courte.
- **Changement d'etat sur place (toggle, morph)** -> `--ease-standard` ou ease-in-out.
- **Recompense / celebration (like, success)** -> overshoot : `--ease-out-back` ou spring avec bounce.
- **Boucles d'attente (shimmer, spinner)** -> `linear` (aucune acceleration perceptible ne doit "pulser" de facon irreguliere).
- **Jamais `ease-in` sur une reponse a l'utilisateur** : le debut lent se lit comme de la latence.

GSAP 3 : ease par defaut `power1.out`, duree par defaut `0.5` s (docs gsap.to) — trop long pour du micro, toujours preciser `duration`.
Motion : transition par defaut *dynamique* — spring pour les valeurs physiques (`x`, `y`, `scale`, `rotate`), tween pour `opacity` / couleurs ; tween = `0.3` s (`0.8` s si plusieurs keyframes) ; `bounce` par defaut `0.25` (motion.dev/docs/react-transitions). Le default change selon la propriete : toujours passer `type` + valeurs explicites.

## 4. Springs de travail (convention craft, a regler a l'oeil)

| Usage | Motion `transition` | Rendu |
|---|---|---|
| Press / release bouton | `{ type: "spring", stiffness: 500, damping: 30 }` | sec, sans rebond visible |
| Toggle thumb | `{ type: "spring", stiffness: 700, damping: 35 }` | rapide, legerement amorti |
| Like / pop | `{ type: "spring", visualDuration: 0.35, bounce: 0.5 }` | rebond marque |
| Toast entree | `{ type: "spring", visualDuration: 0.3, bounce: 0.15 }` | arrivee nette |

Ces chiffres ne sont pas une norme publiee : ce sont des points de depart. Regle d'ajustement : ratio d'amortissement zeta = damping / (2·sqrt(stiffness·mass)). zeta >= 1 = pas d'overshoot ; zeta ~0.6–0.7 = un leger rebond ; < 0.4 = elastique (reserve aux recompenses).
Ex. 500/30 -> zeta = 0.67 ; 700/35 -> 0.66.

## 5. Typologie (index du catalogue)

| # | Pattern | Proprietes | Duree | Courbe |
|---|---|---|---|---|
| P1 | Press | `scale 1 -> 0.97` | 80–120 ms in, ~150–200 ms out | ease-out |
| P2 | Hover lift | `translateY(-2..-6px)`, brightness 110% | 150–250 ms | `--ease-comeau-pop` |
| P3 | Toggle / switch | thumb `translateX`, track color | 150–200 ms | `--ease-standard` / spring |
| P4 | Checkbox draw | `stroke-dashoffset L -> 0` | 150–250 ms | ease-out |
| P5 | Like burst | scale 0 -> 1.2 -> 1, 6–8 particules | 300–450 ms total | back / spring |
| P6a | Input focus | ring `box-shadow 0 0 0 3px` + border-color | 120–150 ms in, 100 ms out | ease-out |
| P6 | Shake erreur | translateX 0,-6,6,-4,4,-2,0 | 300–400 ms | ease-in-out / linear |
| P7 | Toast / snackbar | translateY 100% -> 0 + opacity | in 250–300, out 150–200 ms | emph-decel / emph-accel |
| P8 | Tooltip | opacity + scale 0.97 -> 1 | 125 ms, delay 300–700 ms, skip 300 ms | ease-out |
| P9 | Skeleton shimmer | background-position sweep | 1.2–1.6 s loop | linear |
| P10 | Pull-to-refresh | resistance + spinner | release snap 200–300 ms | spring |
| P11 | Success check | cercle puis check, stroke draw | 400–600 ms total | ease-out, stagger 100–150 ms |
| P12 | Number roll | translateY par digit / tween valeur | 300–800 ms | ease-out-expo |
| P13 | Copy feedback | icone crossfade + scale | swap 150 ms, hold 1500–2000 ms | ease-out |

Valeurs "convention craft" sauf mention : P1 scale 0.97 (Kowalski), P2 (Comeau), P8 (Kowalski + Radix), P7 temps d'affichage 4–10 s (Material).

## 6. Patterns essentiels (le reste : references/patterns.md)

### P1 — Press
```css
.btn { transition: transform 160ms var(--ease-out-quint); }
.btn:active { transform: scale(0.97); transition-duration: 100ms; }
```
```jsx
<motion.button whileTap={{ scale: 0.97 }} transition={{ type: "spring", stiffness: 500, damping: 30 }} />
```
Motion : `whileTap` se declenche aussi a `Enter` clavier (motion.dev/docs/react-gestures). Ne pas descendre sous 0.95 sur un gros bouton (bouton pleine largeur 0.97 = deja 10 px de retrait sur 340 px). Pour un element qui *entre*, demarrer a scale >= 0.9, jamais `scale(0)` (Kowalski).

### P6a — Focus d'input
```css
.field { border: 1px solid var(--border); box-shadow: 0 0 0 0 rgb(var(--accent-rgb) / 0);
  transition: border-color 100ms linear, box-shadow 100ms ease-out; }
.field:focus-visible { outline: none; border-color: rgb(var(--accent-rgb));
  box-shadow: 0 0 0 3px rgb(var(--accent-rgb) / .35); transition-duration: 150ms; }
```
Anneau de 3 px en `box-shadow` (pas de reflow, contrairement a `border-width`). Contraste de l'indicateur >= 3:1 (WCAG 2.4.11/2.4.13). Pas de mouvement -> rien a couper en reduced motion. Ne jamais supprimer `outline` sans remplacement visible.

### P6 — Shake d'erreur
```css
@keyframes shake {
  0%,100% { transform: translateX(0); }
  15% { transform: translateX(-6px); }
  30% { transform: translateX(6px); }
  45% { transform: translateX(-4px); }
  60% { transform: translateX(4px); }
  75% { transform: translateX(-2px); }
}
.field[aria-invalid="true"] { animation: shake 360ms cubic-bezier(0.36, 0.07, 0.19, 0.97); }
@media (prefers-reduced-motion: reduce) {
  .field[aria-invalid="true"] { animation: none; outline: 2px solid var(--danger); }
}
```
Courbe et keyframes = convention craft largement reprise (non normee). Amplitude decroissante (6 -> 4 -> 2 px) = amortissement ; amplitude constante = "vibration" mecanique. Le shake n'est jamais le seul signal : message texte + `aria-invalid` + `aria-describedby` obligatoires.

### P8 — Tooltip (regles de delai)
- **Delai d'apparition** : 300–500 ms convention craft ; Radix par defaut `delayDuration: 700`. Empeche l'activation accidentelle au survol.
- **Skip delay** : une fois un tooltip ouvert, le voisin s'ouvre **sans delai et sans animation** (Kowalski) ; Radix garde ce mode pendant `skipDelayDuration: 300` ms apres fermeture.
- **Masquage** : immediat (0 ms) ou <= 100 ms ; jamais de delai de fermeture superieur au delai d'ouverture.
- **Animation** : opacity 0 -> 1 + scale 0.97 -> 1, 125 ms ease-out, `transform-origin` cote ancre.
```css
.tip { opacity: 0; transform: scale(0.97); transform-origin: var(--radix-tooltip-content-transform-origin, bottom center);
       transition: opacity 125ms ease-out, transform 125ms ease-out; }
.tip[data-state="delayed-open"] { opacity: 1; transform: scale(1); }
.tip[data-state="instant-open"] { opacity: 1; transform: none; transition-duration: 0ms; }
.tip[data-state="closed"] { transition-duration: 0ms; } /* hide instantane (utile si forceMount) */
```
Focus clavier : afficher **sans** delai d'intention (Radix ouvre au focus sans `delayDuration`). Base UI : meme regle via `[data-instant] { transition-duration: 0ms }` (Kowalski).

### P4 — Checkbox draw
```css
.check path { stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset 200ms var(--ease-out-cubic) 40ms; }
input:checked + svg .check path { stroke-dashoffset: 0; }
```
```html
<svg viewBox="0 0 16 16"><path pathLength="1" d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2"/></svg>
```
`pathLength="1"` normalise la longueur entre navigateurs (pas besoin de `getTotalLength()`, cf. CSS-Tricks). Delai 40 ms = le fond se remplit d'abord, puis le trait se dessine (sequence fond -> trait).

## 7. Regles de decision

- Si l'action est **frequente** (nav, bouton primaire) -> <= 150 ms, pas d'overshoot, pas de particules.
- Si l'action est **rare et positive** (like, achat, objectif atteint) -> autorise overshoot, particules, 300–600 ms.
- Si l'action est **destructive / erreur** -> pas de rebond joyeux ; shake court ou simple changement de couleur.
- Si l'etat peut etre **interrompu** (hover, toggle spam) -> CSS transitions ou springs (reprennent depuis la valeur courante), **pas** de `@keyframes` (repartent de 0).
- Si le feedback depend du **reseau** -> etat optimiste immediat (< 100 ms), rollback anime si echec.
- Si `pointer: coarse` -> pas de hover lift ; remplacer par press uniquement (`@media (hover: hover)` pour scoper le hover).
- Si plusieurs elements reagissent au meme trigger -> stagger 30–60 ms, total < 300 ms (convention craft).
- Si la valeur est numerique et change souvent (live data) -> pas de roll ; crossfade ou rien.

## 8. Anti-patterns

| Anti-pattern | Pourquoi |
|---|---|
| `transition: all` | anime layout (width, padding) -> reflow, jank ; liste explicite `transform, opacity` |
| Animer `width/height/top/left` | layout + paint a chaque frame ; utiliser `transform` / `opacity` (compositor) |
| `scale(0)` a l'entree | apparition "sortie de nulle part" ; 0.9–0.97 + opacity (Kowalski) |
| Overshoot sur une action quotidienne | fatigue au 50e clic ; NN/g : frequent = discret |
| `ease-in` sur un press | debut lent = percu comme lag |
| Tooltip qui re-anime en survolant une toolbar | lent et bruyant ; skip delay instantane |
| Toast qui disparait avant lecture / sans pause au hover | Material : 4–10 s ; pause au hover/focus |
| Shake seul comme erreur | invisible aux lecteurs d'ecran, desactive en reduced motion |
| Shimmer en `ease-in-out` | pulsation irreguliere ; `linear` |
| Feedback loin du trigger | Saffer/NN/g : le feedback apparait pres de l'element |
| Animation > 500 ms sur un etat | NN/g : lourd |

## 9. Accessibilite

- **WCAG 2.3.3 (AAA)** : toute animation declenchee par interaction doit pouvoir etre desactivee, sauf si essentielle. Implementation standard : `prefers-reduced-motion`.
- **WCAG 2.2.2 (A)** : contenu anime auto-demarre > 5 s en parallele (shimmer qui dure, loaders decoratifs) -> mecanisme pause/stop/hide ou arret.
- **WCAG 2.3.1** : max 3 flashs par seconde (attention aux "burst" clignotants).
- Reduced motion != zero feedback : **remplacer le mouvement spatial par opacity / couleur**, garder les durees courtes.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 1ms !important; animation-iteration-count: 1 !important;
    transition-duration: 1ms !important; scroll-behavior: auto !important; }
  .skeleton { animation: none; background: var(--skeleton-base); }
}
```
(Filet de securite global — convention craft ; preferer des fallbacks par composant, voir catalogue.)

```jsx
// Motion : coupe transform + layout, garde opacity et couleur
<MotionConfig reducedMotion="user"><App /></MotionConfig>
// Cas par cas
const reduce = useReducedMotion();
<motion.div animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }} />
```
```js
// GSAP
const mm = gsap.matchMedia();
mm.add({ ok: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" }, (ctx) => {
  const { reduce } = ctx.conditions;
  gsap.from(".toast", reduce ? { autoAlpha: 0, duration: 0.15 } : { y: 24, autoAlpha: 0, duration: 0.3, ease: "expo.out" });
});
```
WAAPI / JS custom : ecouter `matchMedia('(prefers-reduced-motion: reduce)')` avec `change` (les parentheses sont obligatoires — web.dev).

## 10. Checklist de livraison

1. Saffer rempli (trigger / rules / feedback / loops-modes).
2. Seulement `transform`, `opacity`, `filter`, couleurs, `stroke-dashoffset`.
3. Durees dans le budget §2, sortie < entree.
4. Interruptible (transition/spring, pas keyframes) pour les etats reversibles.
5. Equivalent clavier (`:focus-visible`, Enter/Space) + annonce `aria-live` si feedback non visuel.
6. Fallback reduced-motion teste (macOS : Reglages > Accessibilite > Mouvement > Reduire les animations).
7. Teste a 60 Hz et 120 Hz, et en CPU throttle x4.

## Sources (consultees)

- https://emilkowal.ski/ui/7-practical-animation-tips — scale 0.97, entree scale >= 0.9, tooltip 125 ms + instant subsequent, < 300 ms, select 180 ms, blur 2px
- https://www.nngroup.com/articles/animation-duration/ — 100 ms / 200–300 / 400 / >500 ms
- https://www.nngroup.com/articles/microinteractions/ — trigger, feedback
- https://www.oreilly.com/library/view/microinteractions/9781449342760/ — Saffer, structure trigger/rules/feedback/loops & modes
- https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md — easings et durees M3
- https://m2.material.io/components/snackbars — 4–10 s, un seul a la fois
- https://github.com/ai/easings.net (src/easings.yml) — cubic-bezier easeOut*
- https://www.joshwcomeau.com/animation/3d-button/ — hover/press 3D, courbes Comeau
- https://www.radix-ui.com/primitives/docs/components/tooltip — delayDuration 700, skipDelayDuration 300
- https://motion.dev/docs/react-transitions, /react-gestures, /react-motion-config, /react-use-reduced-motion
- https://gsap.com/docs/v3/GSAP/gsap.to()/ , https://gsap.com/docs/v3/Eases/ — defauts 0.5 s / power1.out
- https://css-tricks.com/svg-line-animation-works/ — stroke-dashoffset, pathLength
- https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion , https://web.dev/articles/prefers-reduced-motion
- https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html , https://www.w3.org/WAI/WCAG21/Understanding/pause-stop-hide.html
