---
name: motion-style-glitch-digital
description: Style motion digital / glitch / brutalist / terminal — timing en paliers (steps(n), posterizeTime), hard cuts 0 ms, RGB split, slice displacement clip-path, scanlines, text scramble à charset, curseur qui clignote 530 ms, flicker irrégulier (GSAP RoughEase), datamosh, shader GLSL RGB shift + bruit, recettes After Effects, et sécurité épilepsie WCAG 2.3.1 (max 3 flashs/s). À utiliser dès qu'on parle de glitch, effet terminal/CRT/VHS, cyberpunk, brutalisme web, décodage de texte, scramble, chromatic aberration, effet "bug" volontaire, ou qu'un glitch existant fait "bruit gratuit".
---

![cover](cover.svg)

# Motion style — Glitch / Digital / Brutalist / Terminal

Le glitch est un **style de timing** avant d'être un effet visuel : on casse la continuité (interpolation lissée) que tout le reste du motion design cherche à fabriquer. Trois leviers seulement :
1. **Quantification du temps** — paliers (`steps()`, `posterizeTime`) au lieu d'easing continu.
2. **Discontinuité spatiale** — décalages de canaux, bandes horizontales déplacées, coupes sèches.
3. **Irrégularité contrôlée** — aléatoire *seedé* et borné, jamais du `Math.random()` libre à chaque frame.

Le glitch est une **ponctuation**, pas un régime permanent : 150–600 ms d'événement, puis retour à un état stable et lisible (convention de métier, voir § Garder l'intention).

Catalogue détaillé des 18 patterns nommés : [references/patterns.md](references/patterns.md).

---

## 1. Grammaire temporelle

### 1.1 Paliers CSS — `steps()`
Syntaxe (MDN) : `steps(<integer>, <step-position>?)`, positions `jump-start | jump-end | jump-none | jump-both | start | end`. Défaut = `end`. `step-start` = `steps(1, jump-start)`, `step-end` = `steps(1, jump-end)`. Avec `jump-none` l'entier doit être > 1.

| Position | Comportement | Usage glitch |
|---|---|---|
| `jump-end` / `end` | reste sur la valeur de départ, saute à la fin de chaque palier | typewriter, curseur, sprite |
| `jump-start` / `start` | saute dès t=0 | réaction "instantanée" à un input |
| `jump-none` | n paliers, premier = début, dernier = fin exacts | compteur, barre de chargement segmentée |
| `jump-both` | n+1 niveaux, sauts aux deux bornes | rare ; décalage volontaire d'un palier |

Point critique (MDN, `animation-timing-function`) : un easing défini **dans** un keyframe s'applique au segment qui commence à ce keyframe, propriété par propriété ; celui du keyframe `100%` est ignoré. C'est ce qui permet d'avoir dans un même `@keyframes` des segments `linear`, des sauts `step-end` et des tenues.

### 1.2 Formule "on twos / on threes" (posterize)
Pour simuler un framerate réduit sur une durée `D` (s) à une cadence cible `f` (images/s) :
```
n = round(D × f)          // nombre de paliers
palier = 1000 / f ms      // 12 fps → 83,3 ms ; 8 fps → 125 ms ; 6 fps → 166,7 ms
```
Exemples : 500 ms à 12 fps → `steps(6)` ; 1 s à 8 fps → `steps(8)`. 12 fps = "on twos" d'une base 24 fps (convention animation traditionnelle). En AE : `posterizeTime(12)` (doc : "set the frame rate for a property to be lower than the frame rate of the composition").

### 1.3 Durées de référence
| Événement | Valeur | Source / statut |
|---|---|---|
| Hard cut | 0 ms (`transition: none` ou `duration: 0`) | définition |
| Snap "1 frame" | 16,7 ms à 60 Hz ; 33,3 ms à 30 fps ; 41,7 ms à 24 fps | dérivé 1000/fps |
| Burst glitch | 2–6 frames (≈ 33–100 ms à 60 Hz) | convention de métier |
| Événement glitch complet | 150–600 ms | convention de métier |
| Curseur terminal | 530 ms on / 530 ms off (cycle 1060 ms) | `CursorBlinkRate` défaut Windows = 530 ms (doc Microsoft Server 2003) ; Raymond Chen cite 500 ms, valeur "non contractuelle" |
| Arrêt du clignotement | ~5 s | Raymond Chen (caret Windows) + WCAG 2.2.2 (> 5 s ⇒ pause/stop requis) |
| Plafond flash | ≤ 3 flashs / 1 s | WCAG 2.3.1 |

### 1.4 Linear assumé
`linear` / GSAP `"none"` est **le** ease du glitch pour tout ce qui est mécanique : défilement de scanlines, marquee, barre de progression, rotation de spinner ASCII. Un `ease-out` sur un scanline trahit le style (on attend une machine, pas une main).

---

## 2. Règles de décision

- **Si** l'élément doit rester lisible (titre, CTA, chiffre clé) **alors** glitch en *entrée* seulement (≤ 600 ms), état final propre, aucun loop.
- **Si** c'est un état système (chargement, erreur, connexion perdue) **alors** loop autorisé mais à basse amplitude et ≤ 1 événement / 2–4 s (convention), avec pause/stop si > 5 s (WCAG 2.2.2).
- **Si** le glitch couvre > 25 % d'une zone 341 × 256 px (≈ 10° de champ visuel, WCAG) **et** alterne clair/sombre **alors** ≤ 3 flashs/s strict, ou ne pas varier la luminance (décaler en position/teinte seulement).
- **Si** rouge saturé (R/(R+G+B) ≥ 0,8) **alors** ne pas le faire flasher : seuil "red flash" WCAG.
- **Si** on veut une sensation "vidéo cassée" **alors** RGB split + slices + time-quantize ensemble ; **si** "terminal" **alors** monospace + scramble + curseur, **pas** de RGB split (un terminal ne fait pas d'aberration chromatique).
- **Si** besoin d'aléatoire reproductible (preview = prod, AE = web) **alors** seed : `seedRandom(n, true)` AE, PRNG seedé JS, `floor(time*fps)` dans le shader.
- **Si** l'animation est un enchaînement de positions discrètes **alors** `steps(n, jump-none)` ; **si** apparition progressive (typewriter) **alors** `steps(n, end)` avec n = nombre de caractères.
- **Si** `prefers-reduced-motion: reduce` **alors** supprimer flicker, scramble, slices, blink ; garder l'état final + éventuellement un *seul* décalage RGB statique comme signature graphique.

---

## 3. Recettes CSS

### 3.1 RGB split sur texte (pseudo-éléments)
```css
.glitch { position: relative; color: #E8FFE8; }
.glitch::before, .glitch::after {
  content: attr(data-text);
  position: absolute; inset: 0;
  mix-blend-mode: screen;           /* screen/lighten/difference : valeurs MDN */
  pointer-events: none;
}
.glitch::before { color: #FF2A6D; animation: split-r 2.4s steps(1, end) infinite; }
.glitch::after  { color: #05D9E8; animation: split-c 2.4s steps(1, end) infinite; }

/* 92 % du temps : repos à 0 px. Burst de ~190 ms (8 % de 2,4 s) */
@keyframes split-r {
  0%, 90%, 100% { transform: translate(0, 0); clip-path: inset(0 0 0 0); }
  91% { transform: translate(-3px, 0);  clip-path: inset(12% 0 61% 0); }
  93% { transform: translate( 4px, 0);  clip-path: inset(55% 0 20% 0); }
  95% { transform: translate(-2px, 0);  clip-path: inset(80% 0 4% 0); }
  97% { transform: translate( 1px, 0);  clip-path: inset(30% 0 48% 0); }
}
@keyframes split-c {
  0%, 90%, 100% { transform: translate(0, 0); clip-path: inset(0 0 0 0); }
  91% { transform: translate( 3px, 0);  clip-path: inset(40% 0 35% 0); }
  94% { transform: translate(-4px, 0);  clip-path: inset(5% 0 78% 0); }
  96% { transform: translate( 2px, 0);  clip-path: inset(66% 0 10% 0); }
}
```
Notes : `steps(1, end)` sur l'animation entière = chaque segment de keyframe tient puis saute (pas d'interpolation). `clip-path: inset()` est animable entre `<basic-shape>` (MDN) mais ici on veut justement des sauts. Amplitude 1–4 px au corps 48–96 px : convention (au-delà de ~0,1 em le mot devient illisible pendant le burst).

### 3.2 Curseur terminal 530 ms, arrêt après ~4 s
```css
.caret { display: inline-block; width: .6em; height: 1em; background: currentColor;
  animation: caret 1060ms step-end 4 forwards; }   /* 4 × 1060 = 4,24 s < 5 s */
@keyframes caret { 50% { opacity: 0; } }
/* 0→50 % : step-end tient opacity:1 puis saute à 0 ; 50→100 % tient 0 puis revient à 1 */
```
Fréquence = 0,94 cycle/s, bien sous le plafond WCAG ; l'arrêt < 5 s évite l'obligation pause/stop (2.2.2).

### 3.3 Scanlines fixes + roll lent (linear)
```css
.crt::after {
  content: ""; position: absolute; inset: 0; pointer-events: none;
  background: repeating-linear-gradient(to bottom,
      rgb(0 0 0 / .28) 0 1px, transparent 1px 3px);   /* période 3 px */
  animation: roll 8s linear infinite;
}
@keyframes roll { to { background-position: 0 300px; } }  /* multiple de 3 px ⇒ boucle sans saut */
```
Règle de boucle : la translation totale doit être un **multiple entier** de la période du motif (300 = 100 × 3).

### 3.4 Typewriter en paliers
```css
.type { width: 22ch; overflow: hidden; white-space: nowrap; font-family: ui-monospace, monospace;
  animation: type 1.32s steps(22, end) both; }          /* 22 car. × 60 ms */
@keyframes type { from { width: 0; } }
```
`ch` + monospace = un palier = un caractère exactement.

---

## 4. Recettes GSAP 3

GSAP est 100 % gratuit, plugins inclus (gsap.com/pricing). `RoughEase`, `SlowMo`, `ExpoScaleEase` sont dans **EasePack** (hors core). Imports npm (`gsap` ≥ 3.13) :
```js
import { gsap } from "gsap";
import { EasePack } from "gsap/EasePack";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
gsap.registerPlugin(EasePack, ScrambleTextPlugin);
```

### 4.1 Flicker irrégulier (néon mourant / reconnexion)
```js
gsap.fromTo(".sign", { opacity: 0 }, {
  opacity: 1, duration: 0.9,
  ease: "rough({ template: none, strength: 1.5, points: 12, taper: out, randomize: true, clamp: true })"
});
```
Paramètres RoughEase (doc) : `template` "none", `strength` 1, `points` 20, `taper` "none" (`in|out|both|none`), `randomize` true, `clamp` false. `clamp: true` empêche de dépasser 0/1 (sinon opacity > 1 = rien, mais `x` dépasse). **Calcul sécurité** : 12 points sur 0,9 s ≈ 13 changements/s → si l'élément est grand et contrasté, c'est > 3 flashs/s ⇒ réduire `points` à ≤ `2 × 3 × duration` = 5 sur 0,9 s, ou limiter l'amplitude de luminance (opacity 0.6→1 au lieu de 0→1, cf. § 6).

### 4.2 Posterize d'un tween (12 fps)
```js
const fps = 12;
gsap.to(".robot", { x: 320, duration: 0.75, ease: `steps(${Math.round(0.75 * fps)})` }); // steps(9)
```
Ne **pas** utiliser `gsap.ticker.fps(12)` pour ça : ça bride toute l'app.

### 4.3 Burst de slices (timeline seedée)
```js
// PRNG seedé (mulberry32) : même seed = même burst en preview et en prod
const mulberry32 = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0;
  let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function sliceBurst(el, frames = 5, seed = 7) {
  const r = mulberry32(seed), snap = gsap.utils.snap;
  const rnd = (min, max, s) => snap(s, min + r() * (max - min));
  const tl = gsap.timeline({ onComplete: () => gsap.set(el, { clearProps: "clipPath,x" }) });
  for (let i = 0; i < frames; i++) {
    const top = rnd(0, 85, 1), h = rnd(4, 18, 1);
    tl.set(el, { clipPath: `inset(${top}% 0 ${100 - top - h}% 0)`, x: rnd(-12, 12, 2) }, i / 60 * 2);
  }                                        // un état toutes les 2 frames @60 Hz = 33 ms
  return tl;
}
```
`tl.set` = 0 ms, donc hard cut pur. Sur un **clone** de l'élément superposé, sinon on masque le texte réel.

### 4.4 Scramble/decode
```js
gsap.registerPlugin(ScrambleTextPlugin);
gsap.to(".hud", { duration: 1.2, scrambleText: {
  text: "ACCESS GRANTED", chars: "01#%&@$<>/\\", revealDelay: 0.3, speed: 0.4, tweenLength: false } });
```
Défauts doc : `chars` "upperCase" (aussi `lowerCase`, `upperAndLowerCase`, ou chaîne custom), `revealDelay` 0, `speed` 1, `tweenLength` true, `delimiter` "", `rightToLeft` false. `speed` < 1 ralentit le rafraîchissement : 0,3–0,5 évite l'effet "bouillie" (convention). `tweenLength: false` garde la largeur stable en monospace. Charset : voir references § Charsets.

### 4.5 SlowMo pour un "freeze frame"
```js
gsap.fromTo(".frame", { scale: 1.15 }, { scale: 1, duration: 0.6, ease: "slow(0.7, 0.7, false)" });
```
`linearRatio` 0,7 et `power` 0,7 par défaut : 70 % du temps à vitesse constante au milieu = sensation de ralenti machine entre deux sauts.

---

## 5. Motion for React
`steps` est exporté par `motion` (`steps(4)`, `steps(4, "start")` ; par défaut le saut a lieu en fin de palier).
```jsx
import { motion, steps, useReducedMotion } from "motion/react";

export function GlitchIn({ children }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      initial={{ opacity: 0, x: reduce ? 0 : -8, clipPath: "inset(0 100% 0 0)" }}
      animate={{ opacity: 1, x: 0, clipPath: "inset(0 0% 0 0)" }}
      transition={reduce ? { duration: 0 }
        : { duration: 0.5, ease: steps(6) }}       /* 500 ms à 12 fps = 6 paliers */
    >{children}</motion.span>
  );
}
```
Pour l'aléatoire, pré-calculer les keyframes dans un `useMemo` avec seed fixe (pas de nouveau random par render).

---

## 6. Sécurité photosensible (non négociable)

WCAG 2.3.1 (niveau A) — Three Flashes or Below Threshold :
- **Flash général** = paire de changements opposés de luminance relative ≥ 10 % du max (1,0), l'état le plus sombre étant < 0,80.
- **Red flash** = transition impliquant un rouge saturé, R/(R+G+B) ≥ 0,8.
- **Passe si** ≤ 3 flashs généraux et ≤ 3 red flashs par seconde, **ou** surface flashante cumulée ≤ 0,006 sr dans un champ de 10° (≈ 25 %) ; 10° ≈ rectangle 341 × 256 px sur écran 1024 × 768 (87 296 px).
- Exception : motifs fins équilibrés (bruit blanc, damier < 0,1°) ne comptent pas.
- Luminance relative : L = 0,2126 R + 0,7152 G + 0,0722 B (canaux linéarisés).

Règles pratiques dérivées :
1. Un "flash" = **deux** transitions. 3 flashs/s ⇒ max 6 bascules clair↔sombre/s. Viser ≤ 2 Hz pour marge (convention de prudence).
2. Les glitchs de **position** (slice, split, shake) sur fond constant ne changent pas la luminance moyenne de la zone → beaucoup plus sûrs que l'inversion / le flash blanc.
3. Interdit : inversion plein écran `filter: invert(1)` en boucle, strobe blanc, flash rouge.
4. Mesurer : outils PEAT (Trace Center) / analyse Harding pour la vidéo broadcast.
5. WCAG 2.2.2 : tout clignotement/défilement automatique > 5 s ⇒ mécanisme pause/stop/hide.

### Fallback reduced motion
```css
@media (prefers-reduced-motion: reduce) {
  .glitch::before, .glitch::after, .crt::after, .caret, .sign {
    animation: none !important;
  }
  .glitch::before { transform: translate(-1px, 0); }   /* signature statique, 0 mouvement */
  .glitch::after  { transform: translate( 1px, 0); }
}
```
```js
gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => { /* glitchs ici */ });
```
Scramble en reduced motion : afficher le texte final directement (`textContent = final`), pas de "decode lent".

---

## 7. Shader GLSL (WebGL / three.js / OGL)

```glsl
precision highp float;
uniform sampler2D uTex; uniform float uTime; uniform float uAmount; // 0..1 piloté par GSAP
uniform vec2 uRes; varying vec2 vUv;

float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main(){
  float fps   = 12.0;
  float tq    = floor(uTime * fps);                 // temps posterisé : 1 nouvel état / 83 ms
  float bands = 24.0;                               // nb de bandes horizontales
  float band  = floor(vUv.y * bands);
  float r     = hash(vec2(band, tq));
  float on    = step(1.0 - 0.18 * uAmount, r);      // ~18 % des bandes actives à uAmount=1
  vec2  uv    = vUv;
  uv.x       += on * (hash(vec2(tq, band)) - 0.5) * 0.12 * uAmount;   // décalage ±6 % largeur

  vec2 off    = vec2(0.006 * uAmount, 0.0);          // RGB split ≈ 0,6 % de la largeur
  float cr    = texture2D(uTex, uv + off).r;
  float cg    = texture2D(uTex, uv).g;
  float cb    = texture2D(uTex, uv - off).b;
  vec3 col    = vec3(cr, cg, cb);

  float scan  = 0.85 + 0.15 * step(1.0, mod(gl_FragCoord.y, 3.0));     // 1 ligne sombre / 3 px
  float grain = (hash(gl_FragCoord.xy + tq) - 0.5) * 0.06;
  gl_FragColor = vec4(col * scan + grain, 1.0);
}
```
- `hash` = la fonction pseudo-aléatoire de *The Book of Shaders* ch. 10 (constantes 12.9898 / 78.233 / 43758.5453) ; `floor()` crée la grille de cellules qui partagent la même valeur.
- `floor(uTime*fps)` dans le shader = `posterizeTime` côté GPU. Sans ça le bruit bouge à 60 Hz et devient de la "neige" (cf. anti-patterns).
- Piloter `uAmount` par une timeline GSAP (0 → 1 → 0 en 300 ms, `steps(4)`), jamais laisser à 1 en continu.
- Grain à amplitude ±0,03 : bruit fin équilibré → couvert par l'exception "white noise" WCAG.

---

## 8. After Effects

| Besoin | Expression / effet |
|---|---|
| Framerate réduit sur une propriété | `posterizeTime(12); value` |
| Décalage de displacement saccadé | sur *Displacement Map › Max Horizontal Displacement* : `posterizeTime(8); wiggle(8, 40)` |
| Bursts rares (on/off) | `posterizeTime(12); seedRandom(index, false); random() > 0.92 ? 1 : 0` (×amplitude) |
| Valeur aléatoire figée par layer | `seedRandom(index, true); random(-20, 20)` (doc : `timeless=true` = indépendant du temps) |
| Décalage RGB | 3 copies du layer, *Shift Channels* (R seul / G seul / B seul), mode Screen ou Add, `position + [wiggle..]` sur R et B |
| Bandes | *Venetian Blinds* (Transition Completion, Direction, Width, Feather 0) animé en hold keyframes ; ou *Linear Wipe* sur mattes |
| Datamosh-like | *Time Displacement* (map = calque de bandes noir/blanc) ou *Echo* (mode "Maximum"), en **hold keyframes** |

Signatures (docsforadobe) : `wiggle(freq, amp, octaves=1, amp_mult=0.5, t=time)`, `seedRandom(offset, timeless=false)`, `random(min, max)`, `noise(valOrArray)`, `valueAtTime(t)`.
Workflow : toutes les clés en **Toggle Hold Keyframe** (Ctrl/Cmd+Alt+H) — c'est l'équivalent exact de `steps()`.

---

## 9. Anti-patterns

| Anti-pattern | Pourquoi c'est faux | Correction |
|---|---|---|
| Glitch en boucle permanente sur un titre | lisibilité nulle, fatigue, WCAG 2.2.2 | 1 burst en entrée, puis idle ≥ 2–4 s |
| `Math.random()` à chaque frame 60 Hz | bruit sans rythme = "neige", pas glitch | quantifier à 8–15 fps + seed |
| Easing `ease-out` / spring sur un glitch | lissage = contraire du style | `steps()`, hold keys, `tl.set` |
| RGB split énorme (> 0,1 em) en continu | illisible, effet "3D lunettes cheap" | 1–4 px, en burst |
| Flash blanc / `invert(1)` plein écran | risque crise, WCAG 2.3.1 | glitch de position, luminance constante |
| Mélanger terminal + CRT + VHS + cyberpunk | soupe de références, "IA slop" | choisir une machine source (cf. references § Familles) |
| Scramble sur paragraphe | illisible, coût perf (reflow) | titres ≤ ~30 caractères, monospace |
| clip-path sur l'élément original | masque le contenu réel, a11y | clones `aria-hidden` / pseudo-éléments |
| `filter: blur/drop-shadow` animé par frame | repaint coûteux | `transform`, `clip-path`, ou shader |

## 10. Garder l'intention (pas du bruit)
- **Motivation** : chaque glitch répond à un événement (chargement, erreur, transition, hover). Pas d'événement → pas de glitch.
- **Ratio repos/événement** : ~90 % stable / ~10 % perturbé (dans 3.1 : 2,4 s dont ~190 ms de burst). Convention, mais c'est le contraste qui rend le glitch lisible.
- **Une palette de défauts** : 2 effets max par élément (ex. split + slices), le troisième dilue.
- **Rythme** : bursts calés sur une grille (12 fps, ou le BPM du son si sound design) plutôt qu'aléatoires purs.
- **Fin propre** : `clearProps`, état final exact, pas de résidu de décalage.

---

## Sources (consultées)
- WCAG 2.3.1 Understanding — https://www.w3.org/WAI/WCAG21/Understanding/three-flashes-or-below-threshold.html
- WCAG 2.2.2 Understanding — https://www.w3.org/WAI/WCAG21/Understanding/pause-stop-hide.html
- MDN `steps()` — https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function/steps
- MDN `animation-timing-function` — https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timing-function
- MDN `clip-path` — https://developer.mozilla.org/en-US/docs/Web/CSS/clip-path
- MDN `mix-blend-mode` — https://developer.mozilla.org/en-US/docs/Web/CSS/mix-blend-mode
- MDN `prefers-reduced-motion` — https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
- GSAP RoughEase — https://gsap.com/docs/v3/Eases/RoughEase/
- GSAP SlowMo — https://gsap.com/docs/v3/Eases/SlowMo/
- GSAP Eases (EasePack) — https://gsap.com/docs/v3/Eases/
- GSAP ScrambleText — https://gsap.com/docs/v3/Plugins/ScrambleTextPlugin/
- GSAP pricing (gratuit) — https://gsap.com/pricing/
- Motion easing functions (`steps`) — https://motion.dev/docs/easing-functions
- AE expressions (posterizeTime) — https://ae-expressions.docsforadobe.dev/general/global/
- AE expressions (random) — https://ae-expressions.docsforadobe.dev/general/random-numbers/
- AE expressions (wiggle) — https://ae-expressions.docsforadobe.dev/objects/property/
- The Book of Shaders ch. 10 Random — https://thebookofshaders.com/10/
- Raymond Chen, caret blink 500 ms / arrêt 5 s — https://devblogs.microsoft.com/oldnewthing/20240916-00/?p=110272
- Microsoft, CursorBlinkRate défaut 530 — https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2003/cc757455(v=ws.10)
