# Catalogue de courbes : valeurs exactes

Toutes les valeurs ci-dessous ont été relevées dans la source citée en tête de section. Les listes `linear()` marquées "généré" ont été calculées pour ce skill à partir de la formule indiquée (script Python, 3 décimales).

## 1. Penner en cubic-bezier (source : easings.net, `src/easings.yml`)

`power` GSAP : power1 = Quad, power2 = Cubic, power3 = Quart, power4 = Quint (source : gsap.com/docs/v3/Eases).

| Famille | in | out | inOut | GSAP | Motion |
|---|---|---|---|---|---|
| Sine | `0.12, 0, 0.39, 0` | `0.61, 1, 0.88, 1` | `0.37, 0, 0.63, 1` | `sine.*` | — |
| Quad | `0.11, 0, 0.5, 0` | `0.5, 1, 0.89, 1` | `0.45, 0, 0.55, 1` | `power1.*` | — |
| Cubic | `0.32, 0, 0.67, 0` | `0.33, 1, 0.68, 1` | `0.65, 0, 0.35, 1` | `power2.*` | — |
| Quart | `0.5, 0, 0.75, 0` | `0.25, 1, 0.5, 1` | `0.76, 0, 0.24, 1` | `power3.*` | — |
| Quint | `0.64, 0, 0.78, 0` | `0.22, 1, 0.36, 1` | `0.83, 0, 0.17, 1` | `power4.*` | — |
| Expo | `0.7, 0, 0.84, 0` | `0.16, 1, 0.3, 1` | `0.87, 0, 0.13, 1` | `expo.*` | — |
| Circ | `0.55, 0, 1, 0.45` | `0, 0.55, 0.45, 1` | `0.85, 0, 0.15, 1` | `circ.*` | `circIn/Out/InOut` (forme exacte) |
| Back | `0.36, 0, 0.66, -0.56` | `0.34, 1.56, 0.64, 1` | `0.68, -0.6, 0.32, 1.6` | `back.*(1.70158)` | `backIn/Out/InOut` |
| Elastic | pas de bezier | pas de bezier | pas de bezier | `elastic.*` | via `linear()` |
| Bounce | pas de bezier | pas de bezier | pas de bezier | `bounce.*` | via `linear()` |

Ces quadruplets sont des **approximations** des polynômes (une cubique ne reproduit pas exactement t^5 ni 2^(10t-10)). Pour un match exact en JS : GSAP `power4.out` ou la formule.

Pente initiale d'une courbe "out" = y1/x1 (multiple de la vitesse moyenne) — calculé :

| Courbe | Vitesse au départ (x vitesse moyenne) |
|---|---|
| CSS `ease-out` `0,0,0.58,1` | P1 confondu avec P0 : tangente via P2 = 1/0.58 = 1.72 |
| easeOutCubic | 1/0.33 = 3.03 |
| easeOutQuint | 1/0.22 = 4.55 |
| easeOutExpo | 1/0.16 = 6.25 |
| M3 emphasized-decelerate `0.05,0.7,0.1,1` | 0.7/0.05 = 14 |

Lecture : plus le chiffre est haut, plus l'objet "claque" dès la frame 1 puis passe longtemps dans la queue. Expo out ≈ 90 % du trajet fait à 1/3 du temps, emphasized-decelerate ≈ 89 % (calculé sur les beziers).

## 2. CSS keywords (source : MDN `<easing-function>`)

| Keyword | Équivalent |
|---|---|
| `linear` | `cubic-bezier(0, 0, 1, 1)` |
| `ease` (défaut CSS) | `cubic-bezier(0.25, 0.1, 0.25, 1)` |
| `ease-in` | `cubic-bezier(0.42, 0, 1, 1)` |
| `ease-out` | `cubic-bezier(0, 0, 0.58, 1)` |
| `ease-in-out` | `cubic-bezier(0.42, 0, 0.58, 1)` |

x1 et x2 doivent être dans [0, 1] ; y1/y2 libres (overshoot autorisé). `steps(n, jump-start|jump-end|jump-none|jump-both)`.

## 3. Material Design 3 (source : material-components-android `docs/theming/Motion.md`)

| Token | Valeur | Usage M3 |
|---|---|---|
| emphasized | path `M 0,0 C 0.05,0 0.133333,0.06 0.166666,0.4 C 0.208333,0.82 0.25,1 1,1` | transitions principales, élément qui reste à l'écran |
| emphasized-decelerate | `cubic-bezier(0.05, 0.7, 0.1, 1)` | entrée |
| emphasized-accelerate | `cubic-bezier(0.3, 0, 0.8, 0.15)` | sortie |
| standard | `cubic-bezier(0.2, 0, 0, 1)` | utilitaire, petits composants |
| standard-decelerate | `cubic-bezier(0, 0, 0, 1)` | entrée utilitaire |
| standard-accelerate | `cubic-bezier(0.3, 0, 1, 1)` | sortie utilitaire |
| linear | `cubic-bezier(0, 0, 1, 1)` | couleur, opacité continue |

`emphasized` est une courbe à **2 segments** : impossible en un seul `cubic-bezier()`. En CSS : `linear()` (le Linear Easing Generator de J. Archibald a un preset "Material emphasized"), en GSAP : `CustomEase.create("m3Emph", "M0,0 C0.05,0 0.133333,0.06 0.166666,0.4 C0.208333,0.82 0.25,1 1,1")`.

Durées M3 : short1–4 = 50/100/150/200 ms ; medium1–4 = 250/300/350/400 ms ; long1–4 = 450/500/550/600 ms ; extra-long1–4 = 700/800/900/1000 ms.

Springs M3 (physics system, MDC-Android 1.13.0+) — damping ratio / stiffness :

| Token | Standard (ζ / k) | Expressive (ζ / k) |
|---|---|---|
| fastSpatial | 0.9 / 1400 | 0.6 / 800 |
| defaultSpatial | 0.9 / 700 | 0.8 / 380 |
| slowSpatial | 0.9 / 300 | 0.8 / 200 |
| fastEffects | 1 / 3800 | 1 / 3800 |
| defaultEffects | 1 / 1600 | 1 / 1600 |
| slowEffects | 1 / 800 | 1 / 800 |

Standard = valeurs MDC-Android (`motionSpring*`, v1.13.0+). Expressive = `ExpressiveMotionTokens.kt` (Jetpack Compose Material 3, `MotionScheme.expressive()`). Spatial (position, taille, rotation) : ζ 0.9 en standard (overshoot ≈ 0.15 %, calculé), 0.6 en expressive fast (≈ 9.5 %) ; Effects (couleur, opacité) = 1, jamais d'overshoot. Conversion Motion : `damping = 2ζ√k` (mass 1), ex. expressive defaultSpatial → `{ stiffness: 380, damping: 31.2 }`.

## 4. IBM Carbon (source : carbondesignsystem.com/elements/motion/overview)

| Courbe | Productive | Expressive |
|---|---|---|
| standard | `cubic-bezier(0.2, 0, 0.38, 0.9)` | `cubic-bezier(0.4, 0.14, 0.3, 1)` |
| entrance | `cubic-bezier(0, 0, 0.38, 0.9)` | `cubic-bezier(0, 0, 0.3, 1)` |
| exit | `cubic-bezier(0.2, 0, 1, 0.9)` | `cubic-bezier(0.4, 0.14, 1, 1)` |

Durées : fast-01 70, fast-02 110, moderate-01 150, moderate-02 240, slow-01 400, slow-02 700 ms. Productive = tâches, efficacité ; expressive = moments clés (ouverture de page, notification importante). Note : les courbes productive se terminent à y2 = 0.9, pas 1 → l'arrivée garde un peu de vitesse.

## 5. Apple

- `CAMediaTimingFunction` default ≈ `(0.25, 0.1, 0.25, 1.0)` = CSS `ease` (valeur relevée par dump SDK, pas par tableau officiel Apple).
- `easeInEaseOut` = `(0.42, 0, 0.58, 1)` = CSS `ease-in-out`.
- SwiftUI/UIKit/CA (WWDC23 "Animate with springs") : `Spring(duration:, bounce:)`, bounce ∈ [-1, 1]. `interpolatingSpring` défaut duration 0.5 s, bounce 0. Recos Apple : 0 = défaut généraliste, ~0.15 = queue plus vive, ~0.3 = rebond visible, > 0.4 = à éviter en UI.
- Presets SwiftUI (iOS 17+) : `.smooth` bounce 0, `.snappy` bounce 0.15, `.bouncy` bounce 0.3, tous duration 0.5 s par défaut (paramètre `extraBounce` pour ajouter). Ancienne API : `response` = duration, `dampingFraction` = 1 − bounce. `.easeInOut` / `.easeOut` SwiftUI : durée par défaut 0.35 s.
- UIKit `UIView.AnimationCurve` / `CAMediaTimingFunctionName` : `.easeIn` = `(0.42, 0, 1, 1)`, `.easeOut` = `(0, 0, 0.58, 1)`, `.linear`. Même valeurs que les mots-clés CSS.
- Conversion (mass = 1) : stiffness = (2π / duration)² ; pour bounce ≥ 0, dampingRatio = 1 − bounce, donc damping = 4π(1 − bounce) / duration ; pour bounce < 0 (sur-amorti), damping = 4π / (duration · (1 + bounce)).

| duration / bounce | stiffness | damping (coef) | dampingRatio |
|---|---|---|---|
| 0.5 s / 0 | 157.9 | 25.1 | 1 |
| 0.5 s / 0.15 | 157.9 | 21.4 | 0.85 |
| 0.5 s / 0.3 | 157.9 | 17.6 | 0.7 |
| 0.35 s / 0.15 | 322.3 | 30.5 | 0.85 |

## 6. GSAP (source : gsap.com/docs/v3/Eases)

- Défaut global : `"power1.out"`, durée 0.5 s.
- Core : `none`, `power0–4`, `sine`, `expo`, `circ`, `back(overshoot)`, `elastic(amplitude, period)`, `bounce`, `steps(n)`. EasePack : `rough`, `slow`, `expoScale`. Plugins : `CustomEase`, `CustomBounce`, `CustomWiggle`.
- `back.out(1.7)` : overshoot de **10 %** (pic calculé 1.100 pour s = 1.70158). Usage courant `back.out(1.4)` ~7 %, `back.out(2.5)` franchement cartoon (craft, à doser).
- `elastic.out(1, 0.3)` : amplitude 1, période 0.3 (forme Penner standard).
- `CustomEase.create("id", ".17,.67,.83,.67")` accepte un quadruplet cubic-bezier → transfert direct des tokens CSS. Import : `import { CustomEase } from "gsap/CustomEase"; gsap.registerPlugin(CustomEase);` (tous les plugins GSAP gratuits depuis 3.13).
- `expo.out` GSAP = vraie exponentielle 1 − 2^(−10t) ; easings.net `0.16, 1, 0.3, 1` en est une approximation (écart visible sur la queue). `power0` = `none` = linear. `sine.inOut` ≈ `0.37, 0, 0.63, 1`.

## 7. Motion (motion.dev)

- Ease strings : `linear`, `easeIn`, `easeOut`, `easeInOut`, `circIn/Out/InOut`, `backIn/Out/InOut`, `anticipate`. Bezier : `ease: [0.16, 1, 0.3, 1]`.
- Tween défaut : 0.3 s (0.8 s si plusieurs keyframes).
- Spring : `bounce` défaut 0.25, `visualDuration` (s) = moment où l'objet atteint visuellement la cible, bounce après. Si `stiffness/damping/mass` sont fournis, ils écrasent `duration/bounce`. `restSpeed` 0.1, `restDelta` 0.01.

## 8. Listes `linear()` prêtes à coller

Support : Chrome/Edge 113, Firefox 112, Safari 17.2 (Baseline déc. 2023).

### Bounce out (source : developer.chrome.com, article linear())
```css
--ease-bounce-out: linear(
  0, 0.004, 0.016, 0.035, 0.063 9.1%, 0.141, 0.25, 0.391, 0.563, 0.765, 1,
  0.891, 0.813 45.5%, 0.785, 0.766, 0.754, 0.75, 0.754, 0.766, 0.785, 0.813 63.6%, 0.891, 1 72.7%,
  0.973, 0.953, 0.941, 0.938, 0.941, 0.953, 0.973, 1,
  0.988, 0.984, 0.988, 1
);
```

### Spring duration 0.5 s / bounce 0.15 (généré, modèle Apple, coupé à ±0.2 % → durée CSS 640 ms)
```css
--spring-snappy: linear(0, 0.029, 0.101, 0.195, 0.3, 0.405, 0.505, 0.596, 0.677, 0.746, 0.804, 0.852, 0.891, 0.922, 0.946, 0.965, 0.979, 0.989, 0.996, 1, 1.003, 1.005, 1.006, 1.006, 1.006, 1.006, 1.005, 1.004, 1.004, 1.003, 1.003, 1);
--spring-snappy-duration: 640ms;
```

### Spring duration 0.5 s / bounce 0.3 (généré, overshoot max 4.6 %, durée CSS 730 ms)
```css
--spring-bouncy: linear(0, 0.038, 0.131, 0.254, 0.389, 0.521, 0.642, 0.748, 0.836, 0.905, 0.958, 0.996, 1.021, 1.037, 1.044, 1.046, 1.044, 1.039, 1.034, 1.028, 1.021, 1.016, 1.011, 1.007, 1.004, 1.002, 1, 0.999, 0.998, 0.998, 0.998, 1);
--spring-bouncy-duration: 730ms;
```

### Elastic out Penner (généré : 2^(-10x)·sin((10x − 0.75)·2π/3) + 1, 51 points, overshoot 37 %)
```css
--ease-elastic-out: linear(0, 0.205, 0.493, 0.796, 1.06, 1.25, 1.352, 1.371, 1.323, 1.232, 1.125, 1.023, 0.941, 0.89, 0.869, 0.875, 0.901, 0.937, 0.975, 1.008, 1.031, 1.044, 1.046, 1.04, 1.029, 1.016, 1.003, 0.993, 0.986, 0.984, 0.984, 0.988, 0.992, 0.997, 1.001, 1.004, 1.006, 1.006, 1.005, 1.004, 1.002, 1, 0.999, 0.998, 0.998, 0.998, 0.998, 0.999, 1, 1, 1);
```

Règle : la durée CSS d'un spring `linear()` = temps de stabilisation (settling), pas la "perceptual duration". Un spring 0.5 s se joue en 640–730 ms en CSS. Il n'est **pas** interruptible avec conservation de la vitesse (contrairement à Motion/SwiftUI).

### Générer d'autres listes (formule du spring, mass 1, bounce ≥ 0)
```js
// ω0 = 2π/d ; ζ = 1 - bounce ; ωd = ω0·√(1-ζ²)
const spring = (t, d, b) => { const w0 = 2*Math.PI/d, z = 1-b;
  if (z >= 1) return 1 - Math.exp(-w0*t)*(1 + w0*t);
  const wd = w0*Math.sqrt(1-z*z);
  return 1 - Math.exp(-z*w0*t)*(Math.cos(wd*t) + (z*w0/wd)*Math.sin(wd*t)); };
const toLinear = (f, T, n = 32) => `linear(${Array.from({length:n},(_,i)=>
  i===n-1 ? 1 : +f(i/(n-1)*T).toFixed(3)).join(", ")})`;
```
Ou : linear-easing-generator.netlify.app (Archibald / Argyle).
