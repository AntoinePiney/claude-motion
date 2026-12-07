# Recettes keyframe et expressions — motion-style-elastic

Timings en frames à 24 fps (animation personnage) et ms web (60 fps). Ratios et amplitudes = conventions de craft dérivées des principes Disney ; les eases sont celles de SKILL.md.

## 1. Jump (saut sur place, hauteur H)

| Phase | Frames @24 | ms | scaleY / scaleX | y | Ease vers la clé suivante |
|---|---|---|---|---|---|
| Rest | 0 | 0 | 1 / 1 | 0 | — |
| Anticipation (crouch) | 4 | 160 | 0.80 / 1.25 | +4 % H (descend) | `power2.out` |
| Take-off (stretch) | 6 | 240 | 1.25 / 0.80 | 0 | `power1.out` |
| Montée | 6→12 | 240→500 | 1.25 → 1.0 | 0 → -H | `power2.out` (décélère) |
| Apex (hang time) | 12–14 | 500–580 | 1 / 1 | -H | hold 2 frames |
| Chute | 14→19 | 580→790 | 1 → 1.15 | -H → 0 | `power2.in` (accélère) |
| Impact (squash) | 20 | 830 | 0.72 / 1.39 | 0 | 1–2 frames tenues |
| Recover | 21→30 | 870→1250 | 0.72 → 1.08 → 0.97 → 1 | 0 | `elastic.out(1, 0.4)` |

Notes :
- Le stretch se produit pendant la phase la plus rapide (take-off, fin de chute), jamais à l'apex : à l'apex la vitesse est nulle, la forme est neutre.
- Montée et chute ont la même durée en physique pure (parabole symétrique). En cartoon on raccourcit la chute de 10–20 % pour accentuer l'impact (exaggeration).
- Déplacement horizontal (saut vers l'avant) : x en `none` (vitesse constante) sur toute la phase aérienne ; c'est la combinaison x linéaire + y quadratique qui produit l'arc parabolique.

## 2. Land (arrivée d'un objet tombant)

| t (%) | scale X Y | Rôle |
|---|---|---|
| 0 | 0.87 1.15 | stretch de chute |
| 12 | 1.39 0.72 | squash contact (≈ 2 frames @60) |
| 35 | 0.91 1.10 | rebond de forme |
| 55 | 1.05 0.95 | |
| 75 | 0.98 1.02 | |
| 100 | 1 1 | |
Total 450–550 ms. `transform-origin: 50% 100%`. Produit X·Y ≈ 1 à chaque clé.

## 3. Pop-in (badge, sticker, récompense)

Variante A (overshoot unique, sobre) : `scale 0 → 1`, `back.out(1.7)`, 350 ms.
Variante B (cartoon) : `scale 0 → 1`, `back.out(2.5)` (pic 1.19), 420 ms + `rotate -8° → 0` en `power3.out` 300 ms.
Variante C (jelly) : keyframes séparés X/Y en opposition de phase :

```js
gsap.timeline()
  .fromTo(el, { scale: 0 }, { scale: 1, duration: 0.25, ease: "power3.out" })
  .to(el, { keyframes: [
      { scaleX: 1.18, scaleY: 0.85 },
      { scaleX: 0.90, scaleY: 1.11 },
      { scaleX: 1.05, scaleY: 0.95 },
      { scaleX: 0.98, scaleY: 1.02 },
      { scaleX: 1,    scaleY: 1 },
    ], duration: 0.55, ease: "sine.inOut" });
```
Amplitudes 18 % → 10 % → 5 % → 2 % : facteur ≈ 0.5 par demi-cycle.

## 4. Wobble (jelly sur skew)

Impulsion → oscillation amortie autour de 0. `transform-origin: 50% 100%` (la base reste collée).

| Option | Paramètres | Résultat |
|---|---|---|
| GSAP elastic | `fromTo skewX 16 → 0`, `elastic.out(1, 0.3)`, 900 ms | 4 extrema > 1 %, très gélatineux |
| GSAP wiggle | `CustomWiggle {wiggles: 5, type: "easeOut"}`, `skewX: 12`, 800 ms | oscillation symétrique décroissante |
| Motion spring | `import { animate } from "motion"` puis `animate(el, { skewX: [14, 0] }, { type: "spring", stiffness: 200, damping: 8.5 })` (2 keyframes max en spring) | ζ 0.30, 37 % |
| CSS | `@keyframes wob { 0%{transform:skewX(14deg)} 20%{transform:skewX(-9deg)} 40%{transform:skewX(5deg)} 60%{transform:skewX(-3deg)} 80%{transform:skewX(1deg)} 100%{transform:skewX(0)} }` 800 ms `ease-in-out` (pas de propriété CSS `skew` individuelle : seulement `translate`/`rotate`/`scale`) | décroissance ×0.6 |

Ajouter `scaleY` qui pulse en opposition (0.97 quand |skew| max) pour simuler l'incompressibilité.

## 5. Follow-through / overlapping (personnage avec antenne)

```js
// parent: le corps ; enfants: antenne (niveau 1), boule d'antenne (niveau 2)
const land = gsap.timeline();
land.to(".body",       { y: 0, duration: 0.28, ease: "power2.in" })
    .to(".antenna",    { rotation: 18, duration: 0.12, ease: "power2.out" }, "-=0.02")   // inertie : continue vers le bas
    .to(".antenna",    { rotation: 0,  duration: 0.7,  ease: "elastic.out(1, 0.35)" })
    .to(".antenna-tip",{ rotation: 24, duration: 0.12, ease: "power2.out" }, "<-0.07")   // +50 ms vs niveau 1
    .to(".antenna-tip",{ rotation: 0,  duration: 0.8,  ease: "elastic.out(1, 0.3)" });
```
Règle : amplitude enfant > parent (bout de chaîne = plus léger, plus d'oscillation), délai +40–80 ms par niveau, période légèrement plus courte vers l'extrémité.

## 6. After Effects

### 6.1 Bounce-back (restitution e, gravité g) — Dan Ebberts, motionscript.com

À poser sur Position (ou Scale) ; l'objet arrive sur la dernière clé et rebondit "en arrière".

```js
e = .7;      // restitution (0.5 mou, 0.85 balle de caoutchouc)
g = 5000;    // gravité en px/s²
nMax = 9;    // nombre max de rebonds
n = 0;
if (numKeys > 0){ n = nearestKey(time).index; if (key(n).time > time) n--; }
if (n > 0){
  t = time - key(n).time;
  v = -velocityAtTime(key(n).time - .001)*e;
  vl = length(v);
  if (value instanceof Array){ vu = (vl > 0) ? normalize(v) : [0,0,0]; }
  else { vu = (v < 0) ? -1 : 1; }
  tCur = 0; segDur = 2*vl/g; tNext = segDur; nb = 1;
  while (tNext < t && nb <= nMax){ vl *= e; segDur *= e; tCur = tNext; tNext += segDur; nb++; }
  if (nb <= nMax){ delta = t - tCur; value + vu*delta*(vl - g*delta/2); }
  else value
} else value
```
Défauts de l'article : `e = .7`, `g = 5000`, `nMax = 9`. Chaque segment dure `e` fois le précédent (cohérent avec `t_{n+1} = e·t_n`).

### 6.2 Squash à volume constant piloté par la vitesse (Scale)

Dérivé : on mesure la vitesse verticale d'un calque "Ball" et on étire dans l'axe du mouvement.

```js
v = thisComp.layer("Ball").transform.position.velocity[1]; // px/s
k = 0.00012;                 // sensibilité (à régler : 2500 px/s → +30 %)
maxS = 1.4;
s = Math.min(1 + Math.abs(v)*k, maxS);
[100/s, 100*s]               // scaleX = 1/scaleY
```

### 6.3 Overshoot sur Scale avec volume constant

```js
freq = 3.5; decay = 5;
n = 0;
if (numKeys > 0){ n = nearestKey(time).index; if (key(n).time > time) n--; }
if (n > 0){
  t = time - key(n).time;
  amp = velocityAtTime(key(n).time - .001)[1];
  w = freq*Math.PI*2;
  y = value[1] + amp*(Math.sin(t*w)/Math.exp(decay*t)/w);
  [value[0]*value[1]/y, y]   // X compense Y : volume constant (en %, base value)
} else value
```

### 6.4 Graph editor (sans expression)

- Anticipation : clé intermédiaire en dépassement inverse, influence sortante 60–80 %.
- Clé d'arrivée destinée à l'expression overshoot (6.3 / SKILL 5.6) : interpolation entrante linéaire, sinon vitesse nulle = aucun rebond.
- Impact : clé "squash" tenue (Toggle Hold) 1–2 frames, puis recover en speed graph avec pente forte (influence entrante ≤ 15 %).
- Arc : activer "Separate Dimensions" ; X en linéaire, Y ease-out vers l'apex (influence 70 %) puis ease-in vers le sol (influence 70 % entrante sur l'apex, 0–10 % sur la clé sol).
- Valeurs d'influence : conventions d'atelier, pas des standards Adobe.
