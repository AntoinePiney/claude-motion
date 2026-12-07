---
name: motion-style-elastic
description: Style motion élastique / cartoon / playful — squash & stretch à volume constant (scaleX = 1/scaleY), anticipation, overshoot back.out(1.7→3), elastic.out(amplitude, period), springs bouncy (damping ratio 0.3–0.5), smear frames (elongated inbetween, multiples), rubber hose, moving hold, pose-to-pose vs straight-ahead, timing charts en frames, follow-through et overlapping action (y compris sur l'UI chrome), arcs, jelly wobble (skew piloté par la vélocité), bounce-to-settle, rebond physique avec coefficient de restitution. Tokens, recettes jump/land/pop-in/wobble, code CSS linear() / GSAP 3 (CustomBounce, CustomWiggle) / Motion for React, expressions After Effects (overshoot, bounce-back). À utiliser pour mascottes, personnages, jeux, onboarding ludique, stickers, boutons "juicy", logos rebondissants, ou quand une anim doit paraître vivante/élastique sans devenir enfantine.
---

![cover](cover.svg)

# Motion style : Elastic / Cartoon

Style dont la signature est la **déformation** (squash & stretch) et le **dépassement** (overshoot, oscillation amortie). Héritage direct des principes Disney (Thomas & Johnston, *The Illusion of Life*, 1981) : squash & stretch, anticipation, follow-through & overlapping action, arcs, secondary action, exaggeration. Ici on les chiffre.

Skills voisins : `motion-spring-physics` (conversion de paramètres), `motion-easing` (catalogue de courbes), `motion-micro-interactions` (feedback UI sobre). Recettes longues et expressions AE : [references/recipes.md](references/recipes.md). Effets signature nommés (smear frames, rubber hose, moving hold, jelly sur vélocité, follow-through UI, timing charts...) : [references/effects.md](references/effects.md).

## 0. Principes pro

Règles d'animateur appliquées au motion design ; chiffres = conventions d'atelier sauf mention.

1. **Pose-to-pose d'abord, straight-ahead ensuite.** Poser les extrêmes (anticipation, contact, squash max, settle) en keyframes, puis seulement les breakdowns. Le straight-ahead (frame par frame, ou simulation/expression) est réservé aux éléments secondaires : antennes, rubans, cheveux. Pourquoi : le pose-to-pose garde le contrôle des volumes et du timing ; le straight-ahead donne la fluidité mais dérive (définition des 12 principes).
2. **Le timing est un nombre de frames, pas une courbe.** Écrire un timing chart avant d'animer : ex. saut @24 fps = 4 f anticipation / 6 f montée / 2 f hang / 5 f chute / 2 f squash tenu / 9 f recover. Pourquoi : un objet léger réagit en moins de frames qu'un lourd ; c'est le nombre de frames qui donne le poids.
3. **Breakdown décalé = personnalité.** Placer la pose intermédiaire à 1/3 ou 2/3 du trajet, jamais à 1/2. Pourquoi : un breakdown au milieu donne une interpolation mécanique ; décalé, il crée slow-in ou slow-out sans toucher l'ease.
4. **Jamais de pose morte : moving hold.** Un personnage ou mascotte au repos garde 1–3 % de scale ou 1–2° de rotation sur 2–4 s. Pourquoi : un hold à 0 sur un objet vivant se lit comme un gel (le principe "moving hold" existe pour ça).
5. **Exagérer la pose, pas la durée.** Pousser squash/stretch et overshoot à l'extrême sur 1–2 frames, puis revenir vite. Une exagération qui dure > 4 frames @24 devient une pose.
6. **Un héros élastique par écran.** Le reste en ζ ≥ 0.7 ou back.out(1.2). Pourquoi : la gelée générale efface la hiérarchie ; c'est le contraste rigide/souple qui fait lire l'élasticité.
7. **L'enfant a plus d'amplitude que le parent.** Délai +2 à +3 frames @24 (≈ 40–80 ms web) par niveau de chaîne, amplitude × 1.3–1.5, période légèrement plus courte vers l'extrémité. Pourquoi : la masse diminue le long de la chaîne (follow-through / drag).
8. **Volume constant, toujours.** `scaleX = 1/scaleY` en 2D, `1/√sy` en 3D. Les seules exceptions sont des gags d'inflation assumés.
9. **Le settle se termine en ≤ 3 extrema visibles en UI, ≤ 5 en personnage.** Pourquoi : au-delà, l'œil attend la fin et l'interaction suivante est bloquée.
10. **Le contact se tient.** Squash d'impact tenu 1–2 frames (hold keyframe) avant le recover. Pourquoi : sans hold, l'impact passe sous le seuil perceptif et l'objet semble traverser le sol.
11. **Asymétrie anticipation / action / settle ≈ 3 : 1 : 4.** Anticipation 25–35 % de la durée, action 10–20 %, settle 45–60 %. Pourquoi : l'anticipation annonce, l'action surprend, le settle donne le poids.
12. **Dépassement choisi, pas subi.** Chaque arrivée a un pourcentage d'overshoot décidé (5, 10, 19, 25, 37 % : tableaux §2).
13. **Arcs, jamais de ligne droite** pour un saut ou un lancer : x linéaire + y parabolique, ou deux eases distincts sur x et y.
14. **Smear = vitesse > ~1/3 de la taille de l'objet par frame.** En dessous, le motion blur ou rien ; au-dessus, l'objet "saute" : il faut une smear frame (elongated inbetween ou multiples) pour relier les deux positions.

---

## 2. Tokens

### 2.1 Courbes overshoot (back)

Formule GSAP / Penner : `easeOut(p) = (p-1)^2 * ((s+1)(p-1) + s) + 1`, `s = overshoot` (défaut GSAP `1.70158`, vérifié dans `gsap-core.js` `_configBack`). Pics calculés numériquement :

| Token | GSAP | Pic de dépassement | Temps du pic | CSS équivalent |
|---|---|---|---|---|
| `--back-soft` | `back.out(1.2)` | 5.3 % | 0.64 | `cubic-bezier(0.34, 1.4, 0.64, 1)` (pic 5.3 % à 0.66, calculé) |
| `--back-std` | `back.out(1.70158)` = `back.out` | **10.0 %** | 0.58 | `cubic-bezier(0.34, 1.56, 0.64, 1)` (easings.net easeOutBack, pic 9.8 % à 0.57) |
| `--back-strong` | `back.out(2.5)` | **18.9 %** | 0.52 | `linear()` (voir 2.4) |
| `--back-cartoon` | `back.out(3)` | **25.0 %** | 0.50 | `linear()` |
| `--back-in` (anticipation) | `back.in(1.70158)` | -10 % au départ | 0.42 | `cubic-bezier(0.36, 0, 0.66, -0.56)` |
| `--back-inout` | `back.inOut(2.59)` | ±10 % | 0.24 / 0.76 | `cubic-bezier(0.68, -0.6, 0.32, 1.6)` (easings.net, Penner s×1.525) |

Piège inOut : GSAP construit `back.inOut` en compressant `back.out` de moitié (`_easeInOutFromOut`), sans le facteur ×1.525 de Penner. Donc `back.inOut(1.70158)` = **±5 %** seulement ; pour retrouver les ±10 % du bezier easings.net, écrire `back.inOut(2.59)`.

Règle : `s = 1.70158` produit exactement 10 % de dépassement, c'est l'origine de ce nombre magique (Penner). Au-delà de `s = 3` (25 %) on quitte le "playful" pour le slapstick.

### 2.2 Courbes elastic

Implémentation GSAP (`_configElastic`) : `elastic.out(amplitude = 1, period = 0.3)` ; période par défaut `0.3` pour in/out, `0.45` pour inOut. `amplitude < 1` ne réduit pas le pic directement, GSAP divise la période par l'amplitude (la courbe devient plus lente et plus douce). Pics calculés :

| Token | GSAP | Pic | Temps du pic | Extrema visibles (>1 %) |
|---|---|---|---|---|
| `--elastic-hard` | `elastic.out(1, 0.3)` (défaut) | **37 %** | 0.13 | 4 |
| `--elastic-big` | `elastic.out(1.2, 0.4)` | **43 %** | 0.14 | 3 |
| `--elastic-std` | `elastic.out(1, 0.5)` | **20 %** | 0.21 | 2 |
| `--elastic-soft` | `elastic.out(0.5, 0.3)` | **15 %** | 0.24 | 2 |

Easings.net `easeOutElastic` = `2^(-10x) * sin((10x - 0.75) * 2π/3) + 1`, équivalent à `elastic.out(1, 0.3)`.

Le défaut GSAP (37 % de dépassement, 4 rebonds) est presque toujours **trop fort pour de l'UI** ; c'est une valeur de personnage/logo. Point de départ UI : `elastic.out(1, 0.5)` (20 %) ou `elastic.out(0.6, 0.4)` (13 %, pic à 0.27). Repères intermédiaires : `elastic.out(1, 0.4)` = 27 % / 3 extrema ; `elastic.out(1, 0.35)` = 32 %.

### 2.3 Springs bouncy

Damping ratio `ζ = c / (2 * sqrt(k * m))`. Dépassement du premier pic : `exp(-π ζ / sqrt(1 - ζ²))`.

| ζ | Dépassement | Lecture |
|---|---|---|
| 0.7 | 4.6 % | "vivant" sobre (Apple bounce 0.3) |
| 0.5 | **16.3 %** | playful, limite haute UI |
| 0.4 | **25.4 %** | cartoon franc |
| 0.3 | **37.2 %** | jelly, mascotte, gag |

Correspondances vérifiées :
- **Apple (WWDC23 "Animate with springs")** : `stiffness = (2π / duration)²`, mass 1, et pour bounce ≥ 0 `damping = 4π(1 - bounce) / duration`, donc **ζ = 1 - bounce**. Apple : *"be cautious about using values higher than around 0.4"*. La zone cartoon ζ 0.3–0.5 = bounce 0.5–0.7 : elle est **hors recommandation UI Apple**, à réserver aux personnages/objets ludiques.
- **react-spring presets** (tension/friction, mass 1) : `wobbly {180, 12}` → ζ = 0.447 ; `gentle {120, 14}` → 0.639 ; `stiff {210, 20}` → 0.690 ; `default {170, 26}` → 0.997 (quasi critique).
- **Motion (motion.dev, `motion-dom/.../spring.ts`)** : `bounce` 0 = critique, >0 = rebond, **ζ = 1 - bounce** (plancher 0.05), défaut code `bounce 0.3`, `visualDuration 0.3` s ; dès que `stiffness`/`damping`/`mass` sont fournis, `bounce` et `duration` sont ignorés (défauts physiques `stiffness 100, damping 10, mass 1` → ζ 0.5). Seuils d'arrêt : `restDelta 0.5` / `restSpeed 2` par défaut (px), `0.005` / `0.01` pour les petites valeurs (scale, opacity, plage < 5). Un spring Motion n'accepte que 2 keyframes utiles (origine et cible) : `[0, 10, 0]` en spring = aucun mouvement.

Tokens spring du style (k, c, m=1 ; ζ calculé) :

```js
export const elasticSprings = {
  pop:    { type: "spring", stiffness: 400, damping: 20, mass: 1 }, // ζ = 0.50 → 16 %
  bouncy: { type: "spring", stiffness: 300, damping: 14, mass: 1 }, // ζ = 0.40 → 25 %
  jelly:  { type: "spring", stiffness: 200, damping: 8.5, mass: 1 }, // ζ = 0.30 → 37 %
  // version perceptuelle (Motion) : ζ ≈ 1 - bounce
  popV:   { type: "spring", visualDuration: 0.35, bounce: 0.5 },
  jellyV: { type: "spring", visualDuration: 0.5,  bounce: 0.7 },
};
```

### 2.4 Durées (craft, 60 fps)

| Geste | Durée totale | Détail |
|---|---|---|
| Pop-in icône/badge | 350–500 ms | 0 → 1 en back.out(2.5) ou spring pop |
| Press/release bouton juicy | 80–100 ms down, 300–450 ms release | release en spring ζ 0.4–0.5 |
| Saut personnage (petit) | 600–800 ms | anticip 150–200, air 300–400, land 150–250 |
| Jelly wobble | 600–1000 ms | 3–5 oscillations visibles |
| Rebond balle (chute 300 px) | 900–1400 ms | restitution 0.5–0.7 |

Conversion : 1 frame à 60 fps = 16.67 ms ; à 24 fps = 41.67 ms. Une smear frame ou un squash de contact dure **1 à 2 frames** (17–33 ms web, 42–83 ms à 24 fps) : convention d'animation 2D.

### 2.5 CSS custom properties

```css
:root {
  --ease-back-std:  cubic-bezier(0.34, 1.56, 0.64, 1);    /* +10 % */
  --ease-back-in:   cubic-bezier(0.36, 0, 0.66, -0.56);   /* anticipation -10 % */
  --ease-back-inout:cubic-bezier(0.68, -0.6, 0.32, 1.6);
  /* back.out(1.70158) échantillonné 21 pts (identique au bezier, contrôle exact) */
  --ease-back-lin: linear(0, 0.219, 0.409, 0.570, 0.706, 0.817, 0.907, 0.977, 1.029,
    1.065, 1.088, 1.098, 1.099, 1.093, 1.080, 1.064, 1.046, 1.029, 1.014, 1.004, 1);
  /* elastic.out(1, 0.5) échantillonné 41 pts : pic 1.20 à 21 % */
  --ease-elastic-std: linear(0, 0.200, 0.428, 0.651, 0.845, 1, 1.109, 1.175, 1.202,
    1.200, 1.177, 1.141, 1.101, 1.062, 1.027, 1, 0.981, 0.969, 0.964, 0.965, 0.969,
    0.975, 0.982, 0.989, 0.995, 1, 1.003, 1.005, 1.006, 1.006, 1.006, 1.004, 1.003,
    1.002, 1.001, 1, 0.999, 0.999, 0.999, 0.999, 1);
  /* elastic.out(1, 0.3) = défaut GSAP : pic 1.37 à 13 % */
  --ease-elastic-hard: linear(0, 0.272, 0.646, 1, 1.250, 1.364, 1.354, 1.257, 1.125,
    1, 0.912, 0.871, 0.875, 0.909, 0.956, 1, 1.031, 1.046, 1.044, 1.032, 1.016, 1,
    0.989, 0.984, 0.984, 0.989, 0.994, 1, 1.004, 1.006, 1.006, 1.004, 1.002, 1, 0.999,
    0.998, 0.998, 0.999, 0.999, 1, 1);
  --dur-pop: 420ms;
  --dur-wobble: 800ms;
  --dur-smear: 33ms; /* 2 frames @60 */
}
```

`linear()` est Baseline depuis décembre 2023 (Safari 17.2) et "widely available" depuis mi-2026 (MDN). Un `cubic-bezier` ne peut **pas** osciller (un seul dépassement max) : tout elastic/spring en CSS passe par `linear()` ou keyframes.

---

## 3. Catalogue de patterns

| # | Pattern | Mécanique | Valeurs de départ |
|---|---|---|---|
| P1 | **Squash & Stretch vertical** | `scaleY` = s, `scaleX` = 1/s, `transform-origin: 50% 100%` au sol | stretch air 1.15–1.3 ; squash impact 0.7–0.8 |
| P2 | **Anticipation crouch** | squash avant l'action, direction opposée | scaleY 0.85, 120–200 ms, `power2.out` |
| P3 | **Overshoot settle** | arrivée en back/spring | back.out(1.7–2.5) |
| P4 | **Elastic snap** | oscillation amortie après arrivée | elastic.out(1, 0.5) |
| P5 | **Smear / motion stretch** | étirement proportionnel à la vitesse, 1–2 frames | stretch = 1 + k·|v|, k tel que max 1.4 |
| P6 | **Follow-through** | appendices (antenne, oreille, ruban) continuent puis reviennent | rotation enfant décalée de 40–80 ms, spring ζ 0.3–0.4 |
| P7 | **Overlapping action** | chaque niveau hiérarchique démarre plus tard | +50 ms par niveau (craft), même ease |
| P8 | **Arc** | x et y avec eases différents | x `none`/`power1.inOut`, y `power2.out` montée / `power2.in` descente |
| P9 | **Jelly wobble** | spring sur `skewX` (et/ou scale opposés) | impulsion skewX 12–20°, ζ 0.25–0.35 |
| P10 | **Physical bounce** | hauteurs successives `h_n = h_0 · e^(2n)` | e (restitution) 0.5–0.75 |
| P11 | **Squash on contact** | squash synchronisé à chaque impact du rebond | CustomBounce `squash: 2–3` |
| P12 | **Secondary action** | ombre au sol qui rétrécit/s'éclaircit pendant le saut | ombre scaleX 1 → 0.6, opacity 0.3 → 0.12 au sommet |
| P13 | **Rubber hose press** | bouton écrasé puis relâché en spring | press scale 0.92 (x 1.06 / y 0.9), release spring ζ 0.4 |
| P14 | **Pop-in** | 0 → 1 avec overshoot + légère rotation | scale back.out(2.5), rotate -8° → 0 |
| P15 | **Wiggle attention** | rotation oscillante décroissante | CustomWiggle `wiggles: 6`, rotation 8–12° |

### Physique du rebond (P10)

Coefficient de restitution `e = v_après / v_avant`. Hauteur : `h_{n+1} = e² · h_n`. Durée en l'air : `t_{n+1} = e · t_n` (somme géométrique, durée totale ≈ `t_0 · (1 + e)/(1 - e)` pour la phase de rebonds). Exemples : `e = 0.7` → hauteurs 49 %, 24 %, 12 % ; `e = 0.5` → 25 %, 6 %, 1.6 %. Le `bounce.out` Penner (`n1 = 7.5625`, `d1 = 2.75`, plateaux 0.75 / 0.9375 / 0.984375) correspond à e = 0.5 (hauteurs 25 %, 6.25 %, 1.56 % : vérifiable dans les constantes). Au-delà de 4 rebonds, les suivants durent < 1 frame : couper.

---

## 4. Règles de décision

- **Si** élément UI fonctionnel (modal, menu, toast) **alors** pas ce style : back.out(1.2–1.7) maximum, ou spring ζ ≥ 0.7. Le cartoon est réservé aux éléments à personnalité (mascotte, récompense, sticker, empty state, jeu).
- **Si** l'élément est petit (< 48 px) **alors** autoriser plus de dépassement (back 2.5–3, ζ 0.4) ; **si** grand (> 30 % du viewport) **alors** ≤ 10 % de dépassement, l'œil perçoit l'overshoot en pixels absolus.
- **Si** l'animation suit un geste (drag, fling) **alors** spring (velocity transmise), jamais une courbe à durée fixe.
- **Si** l'arrivée est déclenchée par l'utilisateur et répétée souvent (> 10×/session) **alors** ζ ≥ 0.5 et ≤ 2 oscillations : le jelly devient irritant à la répétition.
- **Si** tu utilises squash & stretch **alors** pose `transform-origin` au point de contact (bas pour un atterrissage, côté du mur pour un choc latéral) ; sinon l'objet "flotte".
- **Si** tu appliques scale non uniforme à un élément avec texte **alors** anime un wrapper visuel (forme/fond), pas le texte : texte déformé = illisible et cheap.
- **Si** CSS pur et besoin d'oscillation **alors** `linear()` ; **si** besoin d'interruption fluide **alors** spring JS (Motion/GSAP), un `linear()` interrompu repart de zéro sans vélocité.
- **Si** plusieurs enfants suivent **alors** même ease, délai croissant (P7) ; si les eases diffèrent entre parent et enfants, l'ensemble se désolidarise.
- **Si** After Effects et keyframes déjà posées **alors** expression overshoot (inertie) sur la propriété plutôt que keyframes manuelles : l'amplitude dépend de la vitesse d'arrivée, donc cohérente.

---

## 5. Code

### 5.1 GSAP 3 — saut complet (anticipation, stretch, arc, squash, settle)

```js
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { CustomBounce } from "gsap/CustomBounce";
import { CustomWiggle } from "gsap/CustomWiggle";
gsap.registerPlugin(CustomEase, CustomBounce, CustomWiggle); // CustomBounce/Wiggle exigent CustomEase ; tous gratuits depuis GSAP 3.13
// conteneur .hero = position ; .body = déformation ; .shadow = action secondaire
const tl = gsap.timeline({ defaults: { transformOrigin: "50% 100%" } });
tl.to(".body",   { scaleY: 0.82, scaleX: 1 / 0.82, duration: 0.16, ease: "power2.out" })      // anticipation
  .to(".body",   { scaleY: 1.22, scaleX: 1 / 1.22, duration: 0.08, ease: "power1.out" })       // take-off stretch
  .to(".hero",   { y: -160, duration: 0.32, ease: "power2.out" }, "<")                           // montée (décélère)
  .to(".body",   { scaleY: 1, scaleX: 1, duration: 0.2, ease: "power1.inOut" }, "<0.08")         // apex : forme neutre
  .to(".shadow", { scaleX: 0.6, opacity: 0.12, duration: 0.32, ease: "power2.out" }, "<-0.08")
  .to(".hero",   { y: 0, duration: 0.28, ease: "power2.in" })                                    // descente (accélère)
  .to(".shadow", { scaleX: 1, opacity: 0.3, duration: 0.28, ease: "power2.in" }, "<")
  .to(".body",   { scaleY: 1.15, scaleX: 1 / 1.15, duration: 0.12, ease: "power1.in" }, "<0.16") // stretch chute
  .to(".body",   { scaleY: 0.72, scaleX: 1 / 0.72, duration: 0.05, ease: "power1.out" })        // squash impact (3 frames)
  .to(".body",   { scaleY: 1, scaleX: 1, duration: 0.6, ease: "elastic.out(1, 0.4)" });          // settle
```

### 5.2 GSAP — rebond avec squash synchronisé (doc CustomBounce)

```js
CustomBounce.create("ballBounce", { strength: 0.6, squash: 3, squashID: "ballBounce-squash" });
gsap.from(".ball", { duration: 1.6, y: -300, ease: "ballBounce" });
gsap.to(".ball", { duration: 1.6, scaleX: 1.4, scaleY: 0.6, ease: "ballBounce-squash", transformOrigin: "center bottom" });
```
Défauts CustomBounce : `strength 0.7`, `squash 0` (désactivé), `endAtStart false`. Note : `scaleX 1.4 / scaleY 0.6` de la doc ne conserve pas le volume (0.84) ; pour un volume constant utiliser `scaleY: 0.7, scaleX: 1.43`.

### 5.3 GSAP — wiggle et jelly

```js
CustomWiggle.create("attn", { wiggles: 6, type: "easeOut" }); // défauts : wiggles 10, type easeOut
gsap.to(".bell", { rotation: 12, duration: 0.8, ease: "attn", transformOrigin: "50% 0%" });

// jelly sur skew : l'amplitude vient de la valeur cible
gsap.fromTo(".jelly", { skewX: 16 }, { skewX: 0, duration: 0.9, ease: "elastic.out(1, 0.3)" });
```

### 5.4 Motion for React — pop-in + jelly + press

```jsx
import { motion, useReducedMotion } from "motion/react";

const pop = { type: "spring", stiffness: 400, damping: 20 };   // ζ 0.5
const jelly = { type: "spring", stiffness: 200, damping: 8.5 }; // ζ 0.3 (jelly via impulsion : animate(el, { skewX: [14, 0] }, jelly))

export function Sticker({ children }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { scale: 0, rotate: -8 }}
      animate={reduce ? { opacity: 1 } : { scale: 1, rotate: 0 }}
      transition={reduce ? { duration: 0.15 } : pop}
      whileTap={reduce ? undefined : { scaleX: 1.08, scaleY: 0.9, transition: { duration: 0.08 } }}
      // >2 keyframes : pas de spring (Motion ne garde que origine/cible) → keyframes + durée
      whileHover={reduce ? undefined : { skewX: [0, 10, -6, 3, 0], transition: { duration: 0.6, ease: "easeOut" } }}
      style={{ transformOrigin: "50% 100%" }}
    >{children}</motion.div>
  );
}
```

Squash proportionnel à la vitesse (smear, P5) :

```jsx
import { useMotionValue, useVelocity, useTransform } from "motion/react";
const y = useMotionValue(0);
const vy = useVelocity(y);
const scaleY = useTransform(vy, [-3000, 0, 3000], [1.4, 1, 1.4], { clamp: true });
const scaleX = useTransform(scaleY, s => 1 / s); // volume constant
// <motion.div style={{ y, scaleX, scaleY }} />
```

Smear 2D (déplacement oblique) : étirer **le long du vecteur vitesse**, pas en Y. Wrapper externe `rotate = atan2(vy, vx)` (deg), enfant `scaleX = s`, `scaleY = 1/s`, avec `s = min(1 + |v|·k, 1.4)` et `k ≈ 1/8000` (3200 px/s → 1.4). Le wrapper contre-rote l'enfant visuel (`rotate: -angle` sur le contenu) pour que l'image ne tourne pas. Au-dessus de ~4000 px/s, une vraie smear frame (forme allongée dessinée, ou 2–3 copies à opacité 0.5/0.25 décalées de 8–16 px en arrière) pendant 1–2 frames lit mieux qu'un simple scale.

### 5.5 CSS — pop-in + atterrissage keyframes

```css
.pop { animation: pop var(--dur-pop) var(--ease-elastic-std) both; transform-origin: 50% 100%; }
@keyframes pop { from { scale: 0; } to { scale: 1; } }

.land { animation: land 520ms both; transform-origin: 50% 100%; }
@keyframes land {           /* scale: X Y, produit ≈ 1 */
  0%   { scale: 0.87 1.15; animation-timing-function: cubic-bezier(0.55, 0, 1, 0.45); }
  12%  { scale: 1.39 0.72; animation-timing-function: cubic-bezier(0, 0.55, 0.45, 1); }
  35%  { scale: 0.91 1.10; }
  55%  { scale: 1.05 0.95; }
  75%  { scale: 0.98 1.02; }
  100% { scale: 1 1; }
}
```
Amplitudes 0.72 → 1.10 → 0.95 → 1.02 : décroissance ≈ ×0.35–0.5 par demi-cycle, cohérente avec ζ ≈ 0.3.

### 5.6 After Effects

Overshoot inertiel (Dan Ebberts, motionscript.com) — sur Position/Scale/Rotation. L'amplitude = vitesse d'arrivée sur la clé : il faut une **arrivée linéaire** (ou influence entrante faible ≤ 10–20 %) ; avec Easy Ease la vitesse vaut 0 et l'expression ne produit rien :

```js
freq = 3; decay = 5;
n = 0;
if (numKeys > 0){ n = nearestKey(time).index; if (key(n).time > time) n--; }
if (n > 0){
  t = time - key(n).time;
  amp = velocityAtTime(key(n).time - .001);
  w = freq*Math.PI*2;
  value + amp*(Math.sin(t*w)/Math.exp(decay*t)/w);
} else value
```
`freq` = oscillations/s, `decay` = amortissement exponentiel. Cartoon : `freq 3–4, decay 4–6` ; sobre : `freq 2, decay 8`. Bounce-back avec restitution `e`, gravité `g` et squash à volume constant : [references/recipes.md](references/recipes.md#after-effects).

---

## 6. Faire / ne pas faire

| Faire | Ne pas faire | Pourquoi |
|---|---|---|
| `scaleX = 1/scaleY` (`1.25 0.8`) | `scale: 1.2 0.8` | Produit 0.96 : l'objet "se dégonfle" |
| `elastic.out(1, 0.5)` ou spring ζ 0.5 comme base | `elastic.out` par défaut partout | 37 % + 4 oscillations : bruyant, lent à se poser |
| Elastic sur scale / position / rotation | Elastic sur l'opacité | Clampée à 1 : on ne voit qu'un plateau |
| Sortie `back.in(1.2)` ou `power2.in` | Overshoot sur une sortie | Une sortie dégage, elle ne rebondit pas |
| Un héros élastique, le reste ζ ≥ 0.7 | Tout rebondit en même temps | Pas de hiérarchie, "gelée générale" |
| Déformer un wrapper / la forme | Squash sur texte ou icône fine | Lisibilité détruite, pixellisation |
| `transform-origin` au point de contact | `center` à l'atterrissage | Le bas décolle du sol pendant le squash |
| Spring avec vélocité transmise après un geste | Durée fixe sur drag/fling | Coupure de vitesse, sensation "collée" |
| Couper à 3–4 rebonds (`restDelta 0.01`) | Rebonds infinis | Sous-frame, jitter |
| Rotation enfant + translation parent (arc) | Overlap en ligne droite | Élastique mais mécanique |
| Squash tenu 1–2 frames à l'impact | Squash interpolé sans hold | L'impact ne se voit pas |
| Smear 1–2 frames sur les mouvements > 1/3 de taille par frame | Motion blur CSS (`filter: blur`) animé | Coûteux, et le blur dit "photo", pas "cartoon" |
| Moving hold 1–3 % au repos (personnage) | Idle wobble en boucle sur UI | Distraction, troubles vestibulaires |

### Quand ça devient enfantin / agaçant

- Dépassement > 25 % (back > 3, ζ < 0.4) sur un élément vu à chaque interaction.
- Plus de 3 oscillations visibles sur un élément de navigation.
- Settle > 800 ms bloquant l'interaction suivante.
- Squash > 30 % (scaleY < 0.7) hors personnage.
- Juxtaposé à une DA sérieuse (finance, santé, B2B) sans élément-personnage pour le justifier.
Test pratique : déclencher 20 fois de suite ; si c'est pénible à la 5e, réduire l'amplitude de moitié.

---

## 7. Références de mouvement

- **Rubber hose (années 1920–30)** : premier style d'animation américain standardisé, membres en courbes continues sans articulation. Bill Nolan l'introduit dans les *Felix the Cat* des années 1920 ; repris par Disney (Oswald, premiers Mickey) et tenu le plus longtemps par Fleischer (Betty Boop), jusqu'à ~1940. Mécanique : un bras = une courbe dont on anime le point de contrôle, pas une chaîne d'os. → effet Rubber Hose Limb.
- **Warner Bros. (Tex Avery, Chuck Jones, années 1930–40)** : standardisation des smear frames ; les Road Runner utilisent smears et multiples, *The Dover Boys at Pimento University* les elongated inbetweens. Richard Williams (*The Animator's Survival Kit*) popularise le terme "elongated inbetween".
- **Disney, *The Illusion of Life* (Thomas & Johnston, 1981)** : les 12 principes ; utiles ici squash & stretch à volume constant, anticipation, follow-through / overlapping action, slow in / slow out, arcs, timing, exaggeration, et la distinction straight-ahead / pose-to-pose.
- **Jeu vidéo "juicy"** : smear sur la course de Sonic (1991), multiples sur la toupie de Crash Bandicoot ; l'élasticité comme feedback de chaque action, toujours < 300 ms.
- **CG cartoon** : *Hotel Transylvania* (2012) cité comme premier usage notable de smears et multiples en long métrage 3D.

## 8. Accessibilité

WCAG 2.2 SC 2.3.3 *Animation from Interactions* (AAA) : l'animation de mouvement déclenchée par interaction doit pouvoir être désactivée (techniques C39 `prefers-reduced-motion` CSS, SCR40 en JS). Scale, skew, translate, rebond = mouvement ; opacité/couleur seules = non.

```css
@media (prefers-reduced-motion: reduce) {
  .pop, .land { animation: fade 150ms ease-out both; }
  @keyframes fade { from { opacity: 0; } to { opacity: 1; } }
}
```
```js
gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => { /* timelines élastiques */ });
```
Fallback : remplacer overshoot/oscillation par un fondu 120–200 ms ; supprimer wiggle, jelly, rebonds en boucle. Les oscillations répétées (wobble idle) sont les plus problématiques pour les troubles vestibulaires : jamais en boucle infinie sans pause ni contrôle.

---

## Sources

- https://gsap.com/docs/v3/Eases/CustomBounce/
- https://gsap.com/docs/v3/Eases/CustomWiggle/
- https://gsap.com/docs/v3/Eases/
- https://raw.githubusercontent.com/greensock/GSAP/master/src/gsap-core.js (`_configBack`, `_configElastic`)
- https://raw.githubusercontent.com/ai/easings.net/master/src/easings/easingsFunctions.ts et `src/easings.yml`
- https://motion.dev/docs/spring
- https://raw.githubusercontent.com/motiondivision/motion/main/packages/motion-dom/src/animation/generators/spring.ts (défauts bounce/restDelta, bounce → ζ)
- https://www.react-spring.dev/docs/advanced/config
- https://developer.apple.com/videos/play/wwdc2023/10158/ (Animate with springs)
- https://www.joshwcomeau.com/animation/a-friendly-introduction-to-spring-physics/
- https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function/linear
- https://www.motionscript.com/articles/bounce-and-overshoot.html
- https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation
- https://en.wikipedia.org/wiki/Smear_frame
- https://en.wikipedia.org/wiki/Rubber_hose_animation

Valeurs dérivées (pics de dépassement, ζ des presets, échantillons `linear()`) : calculées à partir des formules des sources ci-dessus. Durées et ratios d'anticipation : conventions de craft, signalées comme telles.
