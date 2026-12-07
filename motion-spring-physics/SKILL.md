---
name: motion-spring-physics
description: Physique des ressorts pour l'animation UI et vidéo — stiffness/damping/mass, damping ratio zeta, underdamped/critical/overdamped, conversion entre Apple (duration+bounce, response/dampingFraction), Motion/Framer Motion (stiffness, damping, mass, bounce, visualDuration), react-spring (tension/friction), Android SpringForce, Material 3 spring tokens, Figma, Remotion spring(). Principes WWDC18 Designing Fluid Interfaces (1:1 tracking, interruptibilité, projection du momentum, rubber-banding, seuil 10 pt), velocity handoff, inertia/decay (0.998/0.99), GSAP InertiaPlugin, approximation CSS linear(), expression After Effects d'overshoot. Effets signature : momentum tilt, toss to dismiss, PiP corner snap, discoverability nudge, spring number, flick carousel, elastic zoom, exponential damp, drop settle, spring trail. A utiliser dès qu'on parle de spring, ressort, bounce, overshoot, drag/swipe/fling, momentum, élastique, geste, "feel" physique ou conversion de paramètres entre outils.
---

![cover](cover.svg)

# Spring physics — référence de travail

Un spring n'est pas une courbe : c'est une équation différentielle. Il n'a pas de durée intrinsèque, il a une raideur, un amortissement et une masse ; il conserve la vitesse quand on le retarget. C'est pour ça qu'on l'utilise : interruption et gestes. Pour un fondu d'opacité non interactif, une cubic-bezier suffit (voir skill `motion-easing`).

Fichiers : [references/spring-tables.md](references/spring-tables.md) (conversions complètes, listes `linear()`) · [references/effects.md](references/effects.md) (effets signature : momentum-rewarded bounce, momentum tilt, toss to dismiss, PiP corner snap, discoverability nudge, spring number, flick carousel, elastic zoom limits, exponential damp, drop settle, spring trail, spring cascade Remotion).

## 1. Le modèle

```
m·x'' + c·x' + k·(x − cible) = 0
ω0   = sqrt(k / m)                 pulsation propre (rad/s)
ζ    = c / (2·sqrt(k·m))           damping ratio
ωd   = ω0·sqrt(1 − ζ²)             pulsation amortie (ζ < 1)
T    = 2π / ω0                     période propre  (= "duration"/"response" Apple)
```

| Régime | ζ | Comportement | Usage UI |
|---|---|---|---|
| Undamped | 0 | oscille à l'infini | jamais en UI |
| Underdamped | 0 < ζ < 1 | overshoot puis oscillations décroissantes | gestes, objets "physiques", feedback ludique |
| Critical | 1 | atteint la cible le plus vite possible sans dépasser | défaut UI sérieuse, couleurs, opacité, layout |
| Overdamped | > 1 | approche lente, sans dépassement, longue traîne | contenu lourd, "molasses" ; rarement utile |

Grandeurs dérivées (réponse à un échelon, vitesse initiale nulle) :
- Overshoot max = `exp(−ζπ / sqrt(1 − ζ²))` → ζ 0.9 : 0.2 % · 0.8 : 1.5 % · 0.7 : 4.6 % · 0.6 : 9.5 % · 0.5 : 16.3 % · 0.45 : 20.5 % · 0.2 : 52.7 %.
- Instant du pic = `π / ωd`.
- Settling (enveloppe < ε) ≈ `−ln(ε) / (ζ·ω0)` → ε = 2 % : `≈ 3.9 / (ζ·ω0)`.
- Doubler m (k, c fixes) : ω0 ÷ √2 (plus lent) et ζ ÷ √2 (plus de rebond). À m = 1 tout se règle avec k et c. Garder m = 1 sauf besoin expressif (objet "lourd").

Unités : toutes les libs web/Android/Apple ci-dessous utilisent k et c en unités SI avec m = 1, donc les valeurs sont directement transposables (vérifié par les formules de conversion Apple WWDC23 et la source Motion).

## 2. Conversions entre API (formules)

Une seule paire canonique : **(k, ζ) à m = 1**. Tout le reste s'y ramène.

| API | Paramètres | → k | → ζ |
|---|---|---|---|
| Physique / Motion `stiffness, damping, mass` | k, c, m | k | c / (2√(k·m)) |
| react-spring `tension, friction, mass` | identiques à k, c, m | tension | friction / (2√(tension·mass)) |
| Android `SpringForce` | `stiffness`, `dampingRatio` | stiffness | dampingRatio |
| Jetpack Compose `spring()` / M3 tokens | `stiffness`, `dampingRatio` | stiffness | dampingRatio |
| Apple `spring(duration:bounce:)` / `Spring(response:dampingRatio:)` | d, b | (2π/d)² | b ≥ 0 : 1 − b ; b < 0 : 1/(1 + b) |
| Motion `visualDuration, bounce` | vd, b | (2π / (1.2·vd))² (b ≥ 0) | b ≥ 0 : 1 − b (plancher 0.05) ; b < 0 : 1/(1 + b), avec ω0 réajusté pour garder la même arrivée (motion-dom récent) |
| Motion `duration, bounce` (sans visualDuration) | durée de settling | résolu numériquement (`findSpring`) | 1 − b |

Inverses utiles :
- Apple `duration = 2π / sqrt(k)` ; `bounce = 1 − ζ` (ζ ≤ 1) ou `1/ζ − 1` (ζ > 1).
- Motion `visualDuration = duration_Apple / 1.2`. Donc `.spring(duration: 0.5, bounce: 0.3)` SwiftUI ≡ Motion `{ visualDuration: 0.417, bounce: 0.3 }`.
- Apple WWDC23 : `mass = 1`, `stiffness = (2π/duration)²`, `damping = (1 − bounce)·4π/duration` (bounce ≥ 0).
- `duration` Apple = durée **perceptuelle** (≈ settling pour bounce faible, = période pour bounce fort). Ne jamais déclencher une action UI sur le settling réel : il varie.
- Motion `visualDuration` = temps pour atteindre visuellement la cible ; les rebonds continuent après. Tout paramètre physique (`stiffness/damping/mass`) écrase les options de temps.
- Motion `duration`-spring démarre au repos (source : `inheritVelocity` renvoie 0 si `isResolvedFromDuration`) ; `visualDuration` et physique héritent la vélocité → pour les gestes, ne jamais utiliser `duration`.
- Piège Motion : le mode temps ne s'active que si `duration` ou `bounce` est présent. `{ type: "spring", visualDuration: 0.3 }` seul retombe sur la physique par défaut 100/10/1 (ζ 0.5, 16 % d'overshoot). Toujours écrire `bounce` (même `bounce: 0`).

Figma (Prototype > Spring) : presets Gentle / Quick / Bouncy / Slow + Custom (stiffness, damping, mass). Figma ne publie pas les valeurs numériques des presets : ouvrir "Custom" depuis le preset pour les lire, puis convertir avec la ligne "Physique".

Table de conversion complète (react-spring, Motion, M3, Apple, Android → k, c, ζ, bounce, duration Apple, visualDuration, overshoot %, settling) : `references/spring-tables.md`.

## 3. Presets nommés (k, ζ à m = 1, toutes API)

Les cinq presets ci-dessous sont **ancrés sur des valeurs publiées** (source entre crochets), puis convertis. Le nommage snappy/gentle/bouncy/wobbly/stiff est une convention de craft.

| Preset | Ancre publiée | k | c | ζ | Overshoot | Settle 0.1 % |
|---|---|---|---|---|---|---|
| **stiff** (UI sérieuse, zéro rebond visible) | M3 standard spatial default [androidx] | 700 | 47.6 | 0.90 | 0.2 % | 316 ms |
| **snappy** (UI réactive, micro-overshoot) | SwiftUI `.snappy` [Apple] | 157.9 | 21.4 | 0.85 | 0.6 % | 696 ms |
| **gentle** (panneau, sheet, carte) | M3 expressive spatial default [androidx] | 380 | 31.2 | 0.80 | 1.5 % | 434 ms |
| **bouncy** (feedback ludique, toggle, like) | SwiftUI `.bouncy` [Apple] | 157.9 | 17.6 | 0.70 | 4.6 % | 818 ms |
| **wobbly** (cartoon, onboarding, jamais en navigation) | react-spring `config.wobbly` | 180 | 12 | 0.45 | 20.8 % | 1136 ms |

Même preset, dans chaque API :

| Preset | Motion physique | Motion temps | react-spring | SwiftUI | Android SpringForce / Compose |
|---|---|---|---|---|---|
| stiff | `stiffness:700, damping:47.6` | `visualDuration:0.198, bounce:0.1` | `tension:700, friction:47.6` | `.spring(duration:0.237, bounce:0.1)` | `stiffness 700f, dampingRatio 0.9f` |
| snappy | `stiffness:157.9, damping:21.4` | `visualDuration:0.417, bounce:0.15` | `tension:158, friction:21.4` | `.snappy` | `stiffness 158f, dampingRatio 0.85f` |
| gentle | `stiffness:380, damping:31.2` | `visualDuration:0.269, bounce:0.2` | `tension:380, friction:31.2` | `.spring(duration:0.322, bounce:0.2)` | `stiffness 380f, dampingRatio 0.8f` |
| bouncy | `stiffness:157.9, damping:17.6` | `visualDuration:0.417, bounce:0.3` | `tension:158, friction:17.6` | `.bouncy` | `stiffness 158f, dampingRatio 0.7f` |
| wobbly | `stiffness:180, damping:12` | `visualDuration:0.39, bounce:0.55` | `config.wobbly` | `.spring(duration:0.468, bounce:0.55)` | `stiffness 180f, dampingRatio 0.45f` |

Repères "défauts" à connaître (sinon on ne sait pas ce qu'on modifie) :
- Motion : `x/y/rotate` → `stiffness 500, damping 25, restSpeed 10` (ζ 0.56, overshoot 12 %) ; `scale` → `stiffness 550, damping 30` (ζ 0.64), critique si cible 0 ; physique par défaut `100/10/1` (ζ 0.5) ; non-transform → tween `[0.25, 0.1, 0.35, 1]` 300 ms.
- react-spring `config.default` = `170/26` → ζ 0.997, quasi critique.
- Android `SpringForce` par défaut : `STIFFNESS_MEDIUM 1500`, `DAMPING_RATIO_MEDIUM_BOUNCY 0.5` (overshoot 16 %, à baisser presque toujours).
- SwiftUI `.spring` défaut : `duration 0.5, bounce 0` (critique). `.smooth` = bounce 0, `.snappy` = 0.15, `.bouncy` = 0.3, tous duration 0.5.
- M3 : spatial (position, taille) ζ 0.9 standard / 0.8 ou 0.6 expressive ; effects (couleur, opacité) toujours ζ 1.0. Stiffness fast/default/slow : standard 1400/700/300 ; expressive 800/380/200 ; effects 3800/1600/800.

## 4. Principes pro

Sources : WWDC18 "Designing Fluid Interfaces" (Apple), Rauno Freiberg "Invisible details of interaction design", Emil Kowalski. Chiffres sans source = [craft].

1. **Partir de ζ = 1, n'ajouter du rebond que s'il y a de l'élan.** Apple : "start with 100 % damping" ; tap sans momentum = 100 % (pas d'overshoot), swipe avec momentum = 80 %. Pourquoi : un rebond sans énergie injectée n'a pas de cause physique, il se lit comme un bug. Implémentation : effects §1.
2. **Régler en "response" (période) et damping ratio, pas en durée.** Apple expose ces deux paramètres aux designers et évite "duration". Pourquoi : la durée d'un spring dépend de la distance et de la vitesse initiale ; la période et ζ, non.
3. **Suivi 1:1 pendant le geste, physique seulement au relâché.** Le contenu reste attaché au doigt ; garder l'offset relatif du point de contact ("never use the center of the image as the dragging point"). Pourquoi : tout lissage pendant le drag (spring, lerp) se lit comme de la latence. Motion : `drag` natif ; react-spring : `immediate: down`.
4. **Vélocité calculée sur l'historique, pas sur le dernier échantillon.** Apple : utiliser l'historique des touches pour transférer le momentum. Pourquoi : le dernier delta est bruité (souvent quasi nul si le doigt ralentit en se levant). Motion `info.velocity` et GSAP `InertiaPlugin.track()` le font ; commencer le tracking ≥ 0.5 s avant d'en avoir besoin (doc GSAP).
5. **Décider sur le point projeté, pas sur la position.** `project(v) = (v/1000)·λ/(1−λ)`, λ 0.998. Pourquoi : "le plus proche de la position" oblige à traîner au-delà de la moitié et ignore les flicks (exemple PiP, WWDC18).
6. **Toujours interruptible, toujours redirigeable.** "Allow for constant redirection and interruption" : un spring retargeté garde sa vitesse. Jamais `stop()` puis relance, jamais d'animation qui doit finir avant de pouvoir repartir (Rauno : une slide qui doit finir avant de s'inverser "feels broken").
7. **Seuil d'intention ≈ 10 points.** Apple : hysteresis d'environ 10 pt pour distinguer un swipe d'un tremblement. Web : `dragDirectionLock` (Motion) ou démarrer le drag après 8–10 px. Pourquoi : sans seuil, un tap déclenche un micro-drag.
8. **Pas de timers pour détecter une pause.** Apple détecte l'arrêt par la décélération ("the faster you stop, the faster we can detect it"). Pourquoi : un timer ajoute sa durée en latence à chaque geste.
9. **Engager les actions légères en cours de geste, les destructives à la fin.** Rauno : ouvrir un overlay dès que l'élément atteint sa position ; fermer une app / supprimer seulement au relâché, quelle que soit la distance. Pourquoi : l'utilisateur doit pouvoir revenir en arrière tant que le doigt est posé.
10. **Toujours signaler une limite (rubber-band).** Sans résistance au bord, l'interface "paraît cassée" et on ne distingue plus un bord d'un gel (WWDC18). Formule iOS : §6 P4.
11. **Petit input, grande sortie.** Un flick bref doit produire un grand déplacement (amplification du momentum, WWDC18). Pourquoi : c'est ce qui rend un geste "léger".
12. **60 fps minimum pour du mouvement rapide.** Apple : à 30 fps le mouvement rapide strobe ; "it's what's in the frames" (motion blur, stretch). En vidéo : motion blur obligatoire sur un spring rapide.
13. **Fréquence → pas de spring.** Actions répétées des centaines de fois par jour (menus contextuels, palettes, raccourcis clavier) : pas d'animation (Rauno, Kowalski). Le spring est pour le tactile et le direct manipulation, pas pour le clavier.

## 5. Règles de décision

- Si la propriété est **opacité ou couleur** → ζ = 1 (M3 "effects"). Un overshoot d'opacité >1 clippe, un overshoot de couleur salit.
- Si c'est **spatial et déclenché par un geste** (drag, swipe, fling) → spring underdamped ζ 0.7–0.9 avec vélocité héritée. Jamais une durée fixe.
- Si c'est **spatial déclenché par un tap** → ζ 0.85–1. L'utilisateur n'a pas injecté d'énergie, un gros rebond n'a pas de cause physique.
- Si l'élément est **grand** (sheet plein écran, page) → k plus bas (200–380) et ζ ≥ 0.8 ; si **petit** (toggle, badge) → k haut (500–1500). Un gros objet qui vibre vite paraît faux.
- Si l'animation peut être **interrompue** (hover in/out, ouverture/fermeture rapide, drag) → spring obligatoire ; une tween reprend à vitesse 0 et crée un "accroc".
- Si on a besoin d'une **durée garantie** (synchro avec son, vidéo, choreography stricte) → Motion `duration` + bounce ou tween ; accepter de perdre la vélocité.
- Si bounce > 0.4 (ζ < 0.6) en navigation → refuser : 10 %+ d'overshoot sur une page entière donne le mal de mer.
- Si ζ > 1.2 → presque toujours une erreur : on obtient une traîne lente (react-spring `slow` 280/60 met 1.37 s à se poser ; `molasses` 2.9 s). Préférer ζ = 1 avec k plus bas.
- Si la valeur est **scale vers 0** → ζ = 1 (overshoot négatif = scale inversé, flip visible). Motion le fait déjà automatiquement.

## 6. Patterns catalogués

**P1 — Velocity handoff (geste → spring).** À la fin du drag, passer la vélocité du pointeur (px/s) comme vitesse initiale du spring. Pour normaliser sur une distance : `v_norm = v_px_s / (cible − position)` (Apple : vitesse "relative" ; Motion/react-spring prennent des unités/s).

**P2 — Retargeting / interruption.** Un spring retargeté garde sa vitesse courante (WWDC23 : "uses the velocity it had when it was retargeted"). Ne jamais `stop()` puis relancer : on perd la vitesse. En Motion, changer la valeur `animate` suffit ; en react-spring, `api.start({ x })`.

**P3 — Projection (où le fling va s'arrêter).** Décélération exponentielle type UIScrollView : `v(t) = v0·λ^t` (t en ms). Distance totale (intégrale) : `d = (v0/1000) · (−1/ln λ)`, approximée par `(v0/1000)·λ/(1−λ)`.
- `λ = 0.998` (UIScrollView `.normal`) → τ ≈ 500 ms, `d ≈ 0.4995·v0` (v0 en px/s).
- `λ = 0.99` (`.fast`) → τ ≈ 100 ms, `d ≈ 0.0995·v0`.
- Motion `inertia` : `cible = départ + power·v0` avec `power 0.8`, `timeConstant 325` ms (source motion-dom). Usage : projeter, puis **snapper** à la position la plus proche du point projeté, puis lancer un spring vers ce snap avec la vélocité courante (pattern drawer/carousel/PiP).
(0.998 / 0.99 sont les constantes de `UIScrollView.DecelerationRate.normal/.fast` ; la fonction `project(initialVelocity, decelerationRate) = (v/1000)·rate/(1−rate)` est celle de WWDC18 "Designing Fluid Interfaces".)

**P4 — Rubber-banding (au-delà des limites).** Formule iOS (Grant Paul / analyse squareb 2013) :
```
b = (1 − 1 / (x·c/d + 1)) · d      c = 0.55, x = dépassement, d = dimension du conteneur
```
Propriétés : pente initiale c (0.55 px par px tiré), asymptote d. Au relâchement : spring ζ = 1 vers la limite, avec la vélocité. Alternative Motion : `dragElastic` (0.35 par défaut dans motion-dom actuel ; 0 = rigide, 1 = libre) — c'est une résistance **linéaire**, moins naturelle que la formule ci-dessus en grand dépassement.

**P5 — Follow / trailing.** `useSpring(source, { stiffness, damping })` : k 150–300, ζ 0.6–0.8 = traîne visible ; k 1000+, ζ 1 = suivi serré. Chaîne et version framerate-independent sans spring : effects §9 et §11.

**P6 — Stagger de springs.** Même spring, délai 30–60 ms entre items (convention de craft, voir `motion-choreography`). Ne pas varier ζ par item : ça lit comme du bruit.

## 7. Code

### Motion for React

```tsx
import { motion, useSpring, useMotionValue, animate } from "motion/react";

// Preset "gentle" en version temps (hérite la vélocité)
const gentle = { type: "spring", visualDuration: 0.269, bounce: 0.2 } as const;
// Preset "stiff" en version physique
const stiff = { type: "spring", stiffness: 700, damping: 47.6, mass: 1 } as const;

<motion.div animate={{ x: open ? 0 : -320 }} transition={gentle} />;

// Drawer : drag + projection + snap + handoff
const SNAPS = [0, 320];
function Drawer() {
  const x = useMotionValue(0);
  return (
    <motion.aside
      drag="x"
      dragConstraints={{ left: 0, right: 320 }}
      dragElastic={0.2}
      dragMomentum={false}                                        // sinon l'inertia interne de drag concurrence animate()
      style={{ x }}
      onDragEnd={(_, info) => {
        const projected = x.get() + info.velocity.x * 0.4995;     // λ = 0.998
        const target = SNAPS.reduce((a, b) =>
          Math.abs(b - projected) < Math.abs(a - projected) ? b : a);
        animate(x, target, {
          type: "spring", stiffness: 380, damping: 31.2,          // gentle
          velocity: info.velocity.x,                              // handoff
        });
      }}
    />
  );
}

// Follower
const sx = useSpring(0, { stiffness: 220, damping: 22 }); // ζ ≈ 0.74
```

Inertia natif Motion (alternative au `onDragEnd` manuel, garder `dragMomentum` à true) : `dragTransition={{ power: 0.8, timeConstant: 325, bounceStiffness: 500, bounceDamping: 40, modifyTarget: t => Math.round(t / 320) * 320 }}`. Défauts réels pour `drag` (VisualElementDragControls) : `power 0.8`, `timeConstant 750` (pas 325 : 325 est le défaut de `animate(..., { type: "inertia" })`), `restDelta 1`, `restSpeed 10`, et rebond aux contraintes `bounceStiffness 200 / bounceDamping 40` si `dragElastic` ≠ 0 (ζ 1.41, sur-amorti), sinon 1e6 / 1e7 (arrêt rigide).

### react-spring

```tsx
import { useSpring, animated, config } from "@react-spring/web";
import { useDrag } from "@use-gesture/react";

const [{ x }, api] = useSpring(() => ({ x: 0, config: { tension: 380, friction: 31.2 } }));
const bind = useDrag(({ down, movement: [mx], velocity: [vx], direction: [dx] }) => {
  const target = down ? mx : (vx > 0.5 ? dx * 320 : 0);
  api.start({
    x: target,
    immediate: down,                        // suit le doigt sans lag pendant le drag
    config: down ? undefined : { tension: 380, friction: 31.2, velocity: vx * dx },
  });
});
<animated.div {...bind()} style={{ x, touchAction: "none" }} />;
// config.wobbly = {tension:180, friction:12}; config.stiff = {tension:210, friction:20}
// precision défaut 0.01 ; clamp:true coupe l'overshoot (≠ ζ=1 : la décélération reste brutale)
```
Unités : `@use-gesture` donne `velocity` en px/ms (valeur absolue, signe dans `direction`) ; react-spring intègre au pas de 1 ms avec `tension·1e-6` et `friction·1e-3`, donc `config.velocity` est aussi en unités/ms : on passe la valeur telle quelle, sans ×1000. Motion `info.velocity` est en px/s.

### Solveur générique (GSAP, canvas, WebGL, rubber-band)

```js
// Fonction analytique exacte, réponse 0 → 1, vitesse initiale v0 (unités normalisées/s)
export function springAt(t, { k = 380, c = 31.2, m = 1, v0 = 0 } = {}) {
  const w0 = Math.sqrt(k / m), z = c / (2 * Math.sqrt(k * m)), e0 = -1;
  let e;
  if (z < 1) {
    const wd = w0 * Math.sqrt(1 - z * z);
    e = Math.exp(-z * w0 * t) * (e0 * Math.cos(wd * t) + ((v0 + z * w0 * e0) / wd) * Math.sin(wd * t));
  } else if (z === 1) {
    e = Math.exp(-w0 * t) * (e0 + (v0 + w0 * e0) * t);
  } else {
    const s = Math.sqrt(z * z - 1), r1 = -w0 * (z - s), r2 = -w0 * (z + s);
    const A = (v0 - r2 * e0) / (r1 - r2);
    e = A * Math.exp(r1 * t) + (e0 - A) * Math.exp(r2 * t);
  }
  return 1 + e;
}
export const rubberBand = (x, d, c = 0.55) => (1 - 1 / ((x * c) / d + 1)) * d;
export const project = (v0, rate = 0.998) => (v0 / 1000) * rate / (1 - rate);

// GSAP 3 : une ease est une fonction p ∈ [0,1] → progress. On fixe la durée = settling.
const settle = 0.434; // s, gentle (table)
gsap.to(".panel", { x: 320, duration: settle, ease: p => springAt(p * settle) });
```
GSAP n'a pas de spring natif dans le core ; l'ease-fonction ci-dessus est déterministe mais **non interruptible avec vélocité**. Pour un vrai handoff, piloter la valeur via `gsap.ticker` + intégration (ou utiliser Motion).

### CSS `linear()` (Baseline depuis décembre 2023)

Échantillonnage de `springAt` sur la durée de settling (31 points, erreur visuelle négligeable). Généré avec le solveur ci-dessus — régénérer pour d'autres paramètres (ou outil de Jake Archibald cité par MDN).

```css
:root {
  /* gentle : k 380, ζ 0.8 — 434 ms */
  --spring-gentle: linear(0, 0.034, 0.117, 0.226, 0.345, 0.462, 0.571, 0.668, 0.75, 0.819, 0.874, 0.917, 0.95, 0.974, 0.991, 1.002, 1.009, 1.013, 1.015, 1.015, 1.014, 1.013, 1.011, 1.009, 1.007, 1.006, 1.004, 1.003, 1.002, 1.002, 1);
  --spring-gentle-dur: 434ms;
  /* bouncy SwiftUI : k 157.9, ζ 0.7 — 818 ms */
  --spring-bouncy: linear(0, 0.05, 0.168, 0.319, 0.475, 0.62, 0.744, 0.845, 0.922, 0.977, 1.013, 1.034, 1.044, 1.046, 1.043, 1.037, 1.03, 1.023, 1.016, 1.011, 1.006, 1.003, 1.001, 0.999, 0.998, 0.998, 0.998, 0.998, 0.998, 0.999, 1);
  --spring-bouncy-dur: 818ms;
}
.sheet { transition: transform var(--spring-gentle-dur) var(--spring-gentle); }
```
Limites : pas de vélocité initiale, pas de retarget physique (une transition interrompue repart d'une nouvelle courbe à vitesse 0). Réserver `linear()` aux transitions d'état non gestuelles. Autres courbes (Motion 500/25, wobbly) : `references/spring-tables.md`.

### After Effects — overshoot physique après un keyframe

À coller sur Position / Scale / Rotation. Le dernier keyframe devient la cible ; la vitesse d'arrivée (déjà dans la courbe) devient l'énergie du ressort. Réponse impulsionnelle exacte : `e(t) = v·e^(−ζω0t)·sin(ωd·t)/ωd`.

```js
// Spring overshoot — zeta = damping ratio, freq = fréquence propre en Hz
var zeta = 0.5;      // 0.7 discret, 0.5 marqué, 0.3 cartoon
var freq = 2.5;      // Hz ; T = 1/freq s
var w0 = 2 * Math.PI * freq;
var n = 0;
if (numKeys > 0) {
  n = nearestKey(time).index;
  if (key(n).time > time) n--;
}
if (n === 0 || zeta >= 1) {
  value;
} else {
  var t = time - key(n).time;
  var v = velocityAtTime(key(n).time - thisComp.frameDuration / 10);
  var wd = w0 * Math.sqrt(1 - zeta * zeta);
  value + v * (Math.exp(-zeta * w0 * t) * Math.sin(wd * t) / wd);
}
```
Le keyframe d'arrivée doit être en **linéaire ou easy-ease-in faible** : un easy ease fort annule la vitesse et donc l'overshoot. Correspondance web : `k = (2π·freq)²` → freq 2.5 Hz ≈ k 247.

## 8. Anti-patterns

- **Spring avec `duration` fixe sur un geste** : la vélocité est jetée (Motion démarre au repos) → saut de vitesse au relâché.
- **Copier `stiffness/damping` d'une lib à l'autre sans vérifier la masse** : Motion et react-spring ont m = 1 par défaut, mais un `mass: 3` hérité triple la période × √3 et change ζ.
- **Régler l'overshoot via `stiffness`** : la raideur change la vitesse, pas le rebond. Le rebond, c'est ζ (ou `bounce`). Régler ζ d'abord, k ensuite.
- **Android `SpringForce()` par défaut en UI** : ζ 0.5 = 16 % d'overshoot sur tout.
- **`clamp: true` (react-spring) pour "enlever le rebond"** : coupe net à la cible avec une vitesse non nulle → arrêt sec. Mettre ζ = 1.
- **Attendre la fin du spring pour enchaîner** (onRest) : la traîne sous 1 % dure parfois 2× la partie visible. Enchaîner sur la durée perceptuelle (`visualDuration`, completion SwiftUI perceptuelle).
- **Spring sur opacité avec ζ < 1** : overshoot invisible au-delà de 1, mais sous-dépassement visible (clignotement).
- **Rubber-band linéaire** (`offset * 0.5`) : pas d'asymptote, l'utilisateur peut tirer le contenu hors écran.

## 9. Accessibilité

WCAG 2.3.3 (AAA) : l'animation déclenchée par interaction doit pouvoir être désactivée sauf si essentielle. Les springs underdamped (oscillations) sont le cas le plus problématique pour les troubles vestibulaires.

```css
@media (prefers-reduced-motion: reduce) {
  :root { --spring-gentle: linear(0, 1); --spring-bouncy: linear(0, 1); --spring-gentle-dur: 0ms; --spring-bouncy-dur: 0ms; }
}
```
```tsx
import { MotionConfig, useReducedMotion } from "motion/react";
const reduce = useReducedMotion();
const t = reduce ? { type: "tween", duration: 0.15, ease: "linear" } // fondu court, pas de déplacement
                 : { type: "spring", visualDuration: 0.269, bounce: 0.2 };
<MotionConfig reducedMotion="user">…</MotionConfig>  // coupe transform/layout, garde opacity
```
Règle : en reduced motion, garder le **suivi du doigt** pendant le drag (c'est de la manipulation directe, pas de l'animation), supprimer l'overshoot et le rubber-band au relâché (ζ = 1 ou snap instantané). react-spring : `Globals.assign({ skipAnimation: true })` si la media query matche.

## Sources

- https://motion.dev/docs/spring
- https://github.com/motiondivision/motion — `packages/motion-dom/src/animation/generators/spring.ts`, `inertia.ts`, `utils/default-transitions.ts`, `gestures/drag/VisualElementDragControls.ts`, `gestures/drag/utils/constraints.ts`
- https://www.react-spring.dev/docs/advanced/config
- https://developer.android.com/reference/androidx/dynamicanimation/animation/SpringForce
- https://github.com/androidx/androidx — `compose/material3/.../tokens/StandardMotionTokens.kt`, `ExpressiveMotionTokens.kt`
- https://developer.apple.com/documentation/swiftui/animation/spring(duration:bounce:blendduration:)
- https://developer.apple.com/documentation/swiftui/animation/snappy(duration:extrabounce:) et `bouncy(duration:extrabounce:)`
- https://developer.apple.com/documentation/swiftui/spring/init(response:dampingratio:)
- https://developer.apple.com/videos/play/wwdc2023/10158/ (Animate with springs)
- https://developer.apple.com/videos/play/wwdc2018/803/ (Designing Fluid Interfaces : projection, rubber-band, velocity handoff)
- https://gist.github.com/originell/6961057 (rubber-band, c = 0.55)
- https://help.figma.com/hc/en-us/articles/360051748654-Prototype-easing-and-spring-animations
- https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function/linear
- https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- https://www.joshwcomeau.com/animation/a-friendly-introduction-to-spring-physics/
- https://rauno.me/craft/interaction-design (Rauno Freiberg, Invisible details of interaction design)
- https://emilkowal.ski/ui/great-animations
- https://gsap.com/docs/v3/Plugins/InertiaPlugin/
- https://www.remotion.dev/docs/spring
- https://uxmag.com/articles/creating-usability-with-motion-the-ux-in-motion-manifesto (Willenskomer, Value Change)
