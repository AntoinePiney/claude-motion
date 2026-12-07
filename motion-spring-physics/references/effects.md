# Effets signature : springs et gestes

Techniques nommées, avec paramètres et code. Notation : k = stiffness, c = damping, m = 1, ζ = c / 2√k. Les seuils marqués [craft] sont des conventions d'atelier à valider à l'œil ; les autres viennent des sources du SKILL.md ou d'un calcul (formules §1).

---

## 1. Momentum-rewarded bounce (rebond proportionnel à l'élan)

- **Rendu** : un tap pose l'élément sans rebond ; un flick rapide le fait légèrement dépasser. Le rebond a une cause visible.
- **Base** : WWDC18 "Designing Fluid Interfaces" : démarrer à 100 % de damping ; si le geste a du momentum, le récompenser par un peu d'overshoot (exemple Musique : 100 % au tap, 80 % au swipe).
- **Paramètres** : ζ = 1 si |v| < 300 px/s ; interpolation linéaire jusqu'à ζ 0.8 à |v| ≥ 2000 px/s [craft pour les seuils].

```tsx
import { animate } from "motion/react";
const zetaFor = (v: number) => {
  const t = Math.min(1, Math.max(0, (Math.abs(v) - 300) / 1700));
  return 1 - 0.2 * t;                                   // 1 → 0.8
};
function release(x, target, v) {
  const k = 380, zeta = zetaFor(v);
  animate(x, target, { type: "spring", stiffness: k, damping: 2 * zeta * Math.sqrt(k), velocity: v });
}
```

## 2. Momentum tilt (rotation pilotée par la vitesse)

- **Rendu** : une carte qu'on traîne s'incline dans le sens du mouvement, comme un objet tenu par le haut, puis se redresse en douceur.
- **Quand** : cartes swipables, éléments draggables, stickers. **Éviter** : listes réordonnables denses (bruit visuel).
- **Paramètres** : ±2000 px/s → ±12° [craft] ; lissage spring k 300, c 30 (ζ 0.87).

```tsx
import { motion, useMotionValue, useVelocity, useTransform, useSpring } from "motion/react";
function TiltCard() {
  const x = useMotionValue(0);
  const vx = useVelocity(x);
  const rotate = useSpring(useTransform(vx, [-2000, 0, 2000], [-12, 0, 12]), { stiffness: 300, damping: 30 });
  return <motion.div drag="x" style={{ x, rotate, transformOrigin: "50% 0%" }} />;
}
```

## 3. Toss to dismiss (lancer pour fermer)

- **Rendu** : on jette la carte, elle part dans la direction et à la vitesse du geste ; un geste timide la ramène.
- **Règles** : décision sur le point **projeté**, pas sur la position (WWDC18) ; action destructive validée seulement à la fin du geste (Rauno Freiberg) ; la sortie hérite de la vélocité.
- **Paramètres** : projection λ 0.998 (d ≈ 0.5 × v) ; seuil = projeté au-delà de 50 % de la largeur [craft] ; retour : ζ 1.

```tsx
const project = (v: number, rate = 0.998) => (v / 1000) * rate / (1 - rate);
<motion.div
  drag="x" dragMomentum={false} style={{ x }}
  onDragEnd={(_, info) => {
    const w = ref.current!.offsetWidth;
    const end = x.get() + project(info.velocity.x);
    if (Math.abs(end) > w * 0.5) {
      const dir = Math.sign(end);
      animate(x, dir * w * 1.5, { type: "spring", stiffness: 300, damping: 34, velocity: info.velocity.x })
        .then(onDismiss);
    } else {
      animate(x, 0, { type: "spring", stiffness: 500, damping: 2 * Math.sqrt(500), velocity: info.velocity.x });
    }
  }}
/>
```

## 4. PiP corner snap (projection 2D vers le coin le plus proche)

- **Rendu** : la vignette vidéo vole vers le coin "visé" par le geste, même si le doigt ne l'a pas amenée à mi-chemin.
- **Base** : exemple PiP de WWDC18 : le coin le plus proche de la position oblige à traîner au-delà de la moitié et ignore les flicks ; corriger en projetant avec le taux de décélération du scroll, puis retarget vers le coin le plus proche du point projeté.
- **Paramètres** : λ 0.998 sur x et y indépendamment ; spring ζ 0.8 (geste avec momentum), k 300–400.

```tsx
const corners = [{ x: 16, y: 16 }, { x: W - w - 16, y: 16 }, { x: 16, y: H - h - 16 }, { x: W - w - 16, y: H - h - 16 }];
onDragEnd={(_, { velocity }) => {
  const px = x.get() + project(velocity.x), py = y.get() + project(velocity.y);
  const c = corners.reduce((a, b) => (Math.hypot(b.x - px, b.y - py) < Math.hypot(a.x - px, a.y - py) ? b : a));
  const s = { type: "spring", stiffness: 360, damping: 2 * 0.8 * Math.sqrt(360) } as const;
  animate(x, c.x, { ...s, velocity: velocity.x });
  animate(y, c.y, { ...s, velocity: velocity.y });
}}
```
Même projection valable pour scale et rotation (WWDC18).

## 5. Discoverability nudge (indice par rebond)

- **Rendu** : au premier affichage (ou au tap simple), la carte glisse de 24 px vers la direction swipable et revient avec un petit rebond : elle "montre" le geste.
- **Base** : WWDC18 : un rebond au tap sur la lampe torche suggère d'appuyer plus fort ; le comportement enseigne le geste.
- **Paramètres** : aller k 400, ζ 1 ; retour k 300, c 15 (ζ 0.43, rebond lisible) [craft]. Une seule fois par session.

```tsx
async function nudge(x) {
  await animate(x, -24, { type: "spring", stiffness: 400, damping: 40 });
  await animate(x, 0,   { type: "spring", stiffness: 300, damping: 15 });
}
```

## 6. Spring number (value change)

- **Rendu** : un chiffre qui "roule" vers sa nouvelle valeur et s'y pose, en reprenant sa vitesse si la valeur change encore en route.
- **Base** : principe "Value Change" (Willenskomer, UX in Motion) : animer les valeurs relie l'affichage à une réalité dynamique.
- **Paramètres** : k 120, c 20 (ζ 0.91, pas de dépassement visible : un compteur qui dépasse affiche une valeur fausse).

```tsx
import { useEffect } from "react";
import { motion, useSpring, useTransform } from "motion/react";
function Counter({ value }: { value: number }) {
  const mv = useSpring(value, { stiffness: 120, damping: 20 });
  const text = useTransform(mv, v => Math.round(v).toLocaleString("fr-FR"));
  useEffect(() => { mv.set(value); }, [value]);
  return <motion.span style={{ fontVariantNumeric: "tabular-nums" }}>{text}</motion.span>;
}
```
`tabular-nums` obligatoire : sinon la largeur du nombre bouge à chaque frame.

## 7. Flick carousel (inertie + snap natifs GSAP)

- **Rendu** : on lance le carrousel, il glisse, ralentit et se cale sur une slide, avec résistance aux bords.
- **Paramètres** : `edgeResistance` 0.85 ; snap au pas de slide ; la durée de l'inertie est calculée par le plugin (borne possible `duration: { min, max }`).

```js
import { gsap } from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
gsap.registerPlugin(Draggable, InertiaPlugin);           // plugins gratuits depuis GSAP 3.13

const STEP = 360;
Draggable.create(".track", {
  type: "x", bounds: ".viewport", inertia: true, edgeResistance: 0.85,
  snap: v => Math.round(v / STEP) * STEP,
});
```

## 8. Elastic zoom limits (rubber-band sur l'échelle)

- **Rendu** : au pinch au-delà du zoom max, l'image résiste de plus en plus puis revient au max au relâché.
- **Technique** : appliquer la formule rubber-band iOS (c 0.55) en espace **logarithmique** : un dépassement ×2 et ×4 doivent résister pareil à l'œil.

```js
const rubberBand = (x, d, c = 0.55) => (1 - 1 / ((x * c) / d + 1)) * d;
const D = Math.log(2);                       // asymptote : au plus ×2 au-delà de max
function displayScale(raw, min = 1, max = 4) {
  if (raw > max) return max * Math.exp(rubberBand(Math.log(raw / max), D));
  if (raw < min) return min / Math.exp(rubberBand(Math.log(min / raw), D));
  return raw;
}
// au relâché : animate(scale, clamp(raw, min, max), { type: "spring", stiffness: 400, damping: 40 }) // ζ 1
```

## 9. Exponential damp (lerp indépendant du framerate)

- **Rendu** : suivi doux d'une cible (curseur, scroll lissé, caméra), identique à 60, 120 et 144 Hz.
- **Problème résolu** : `x += (t - x) * 0.1` dépend de la fréquence d'affichage (deux fois plus rapide à 120 Hz).
- **Formule** : `x += (t − x) · (1 − e^(−λ·dt))`. Conversion depuis un lerp par frame à 60 fps : `λ = −ln(1 − k) × 60` → k 0.1 : λ 6.3/s (99 % en 728 ms) · 0.2 : 13.4/s (344 ms) · 0.5 : 41.6/s (111 ms) (calculé).
- **Limite** : système du premier ordre, la vitesse saute au départ. Pour un départ doux, utiliser un spring critique (`useSpring`, ζ 1).

```js
const damp = (x, target, lambda, dt) => x + (target - x) * (1 - Math.exp(-lambda * dt));
gsap.ticker.add((time, deltaMs) => {
  pos.x = damp(pos.x, mouse.x, 13.4, deltaMs / 1000);
  pos.y = damp(pos.y, mouse.y, 13.4, deltaMs / 1000);
  gsap.set(dot, { x: pos.x, y: pos.y });
});
```

## 10. Drop settle (atterrissage dans un slot)

- **Rendu** : l'élément lâché file vers son emplacement, dépasse de quelques pixels, puis "s'assoit" avec une micro-compression.
- **Paramètres** : position k 500, c 30 (ζ 0.67, ≈ 6 % d'overshoot, calculé) avec la vélocité du drop ; scale 1.04 → 1, k 600, c 20 (ζ 0.41) [craft].

```tsx
animate(x, slot.x, { type: "spring", stiffness: 500, damping: 30, velocity: vx });
animate(y, slot.y, { type: "spring", stiffness: 500, damping: 30, velocity: vy });
animate(scale, [1.04, 1], { type: "spring", stiffness: 600, damping: 20 });
```

## 11. Spring trail (chaîne de ressorts)

- **Rendu** : une traînée de points (ou de lettres, de calques) qui suit le curseur, chaque maillon un peu plus en retard et plus souple que le précédent. Effet "queue" organique.
- **Technique** : chaque maillon suit le **maillon précédent**, pas le curseur ; k décroît le long de la chaîne, ζ constant (varier ζ par maillon se lit comme du bruit).
- **Paramètres** [craft] : maillon 0 k 900, puis ×0.75 par maillon ; ζ 0.75 ; 5–8 maillons.

```tsx
import { useEffect } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
const N = 6, ZETA = 0.75;                       // N constant : l'ordre des hooks reste stable
function SpringTrail() {
  const mx = useMotionValue(0), my = useMotionValue(0);
  const links = [];
  let px = mx, py = my;
  for (let i = 0; i < N; i++) {
    const k = 900 * Math.pow(0.75, i), cfg = { stiffness: k, damping: 2 * ZETA * Math.sqrt(k) };
    const x = useSpring(px, cfg), y = useSpring(py, cfg);   // suit le maillon précédent
    links.push({ x, y }); px = x; py = y;
  }
  useEffect(() => {
    const move = (e: PointerEvent) => { mx.set(e.clientX); my.set(e.clientY); };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return <>{links.map((l, i) => (
    <motion.span key={i} className="dot" style={{ x: l.x, y: l.y, scale: 1 - i * 0.12, position: "fixed", left: 0, top: 0 }} />
  ))}</>;
}
```
`useSpring(motionValue, cfg)` suit une autre MotionValue : c'est ce qui permet le chaînage.

## 12. Spring cascade en vidéo (Remotion)

- **Rendu** : éléments qui pop l'un après l'autre avec un ressort identique, rendu frame-exact.
- **Paramètres** : Remotion `config` = k, c, m (défaut 100 / 10 / 1, soit ζ 0.5 : 16 % d'overshoot). Pour un pop propre : k 180, c 21.5 (ζ 0.8) ; délai 3 frames par élément à 30 fps (100 ms).

```tsx
import { spring, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
const Item = ({ i }: { i: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, delay: i * 3, config: { stiffness: 180, damping: 21.5, mass: 1 } });
  return <div style={{ transform: `translateY(${interpolate(s, [0, 1], [40, 0])}px) scale(${interpolate(s, [0, 1], [0.9, 1])})`,
                       opacity: Math.min(1, s * 2) }} />;
};
```
`overshootClamping: true` coupe le dépassement mais garde une arrivée à vitesse non nulle (arrêt sec), comme `clamp` react-spring : préférer ζ 1.
