---
name: motion-loops-loaders
description: Loops, loaders et motion ambiante — math de boucle seamless (période, LCM des sous-boucles, loopOut cycle/pingpong/offset AE), spinner circulaire Material (1333 ms, arc 10°→270°, 1568 ms), progress determinate vs indeterminate, dot pulse avec déphasage 2πi/n, skeleton vs spinner (seuils 1 s / 10 s), wiggle/noise/sinus bouclés, breathing, Lottie markers/playSegments, export GIF/vidéo en boucle. À utiliser dès qu'on fait un loader, spinner, progress bar, skeleton, animation infinie, idle/ambient, background vivant, boucle GIF/MP4/Lottie ou qu'une boucle "saute". Effets signature : pendulum wave, Lissajous, symmetry tick, infinite zoom Droste, isometric conveyor, ripple field, blob morph, mesh gradient drift, conic border spin, noise gradient Remotion, orbit system, squash bounce, OKLCH hue cycle, morph cycle.
---

![cover](cover.svg)

# Loops, loaders & ambient motion

Une boucle n'est pas "une anim avec `repeat: -1`". C'est une fonction périodique `f(t) = f(t + T)`. Tout ce qui suit découle de cette égalité.

Catalogue loaders (spinner Material complet, linear indeterminate M3, dot loaders, skeleton shimmer, marquee, checklist export) : [references/loaders-catalog.md](references/loaders-catalog.md)
Effets signature L1-L14 (pendulum wave, Lissajous, Droste, iso conveyor, mesh drift, conic border, orbit…) : [references/effects.md](references/effects.md)

---

## 0. Principes pro

Les valeurs **[craft]** sont des conventions de studio, pas des normes.

1. **Une horloge maître.** Fixer T, puis toutes les sous-boucles en T/k (k entier). Pourquoi : la boucle exportée dure alors T, pas le PPCM de périodes choisies au hasard. Exception : web temps réel, où des périodes incommensurables évitent l'effet mécanique (§1.2).
2. **Continuité de vitesse, pas seulement de position.** Au raccord, la tangente de sortie doit égaler la tangente d'entrée : même ease aux deux bouts, ou ease symétrique (sine.inOut, linear). Pourquoi : une position identique avec une vitesse qui saute se voit comme un « hoquet », même sans saut d'image.
3. **Relay plutôt que retour.** Ce qui voyage (objet, tapis, texte) ne revient pas en arrière : il sort pendant qu'une copie identique entre (offset d'un module). Le yoyo est réservé à ce qui respire ou oscille.
4. **Tricher par la symétrie.** Une forme à symétrie d'ordre n n'a besoin que de 360/n par cycle ; un motif de période p n'a besoin que de p de déplacement (marquee −50 %, tapis d'un module). Boucle plus courte = fichier plus léger et raccord garanti.
5. **Amplitude ambiante faible.** Fond / idle : scale ≤ 1.02-1.05, translation ≤ 8-16 px, rotation ≤ 2-3°, période ≥ 4 s **[craft]**. Pourquoi : la vision périphérique détecte le mouvement bien avant la forme ; au-delà, le fond vole l'attention au contenu.
6. **Déphaser, jamais synchroniser.** n éléments : délai −T·i/n (ou distance au centre pour une grille). Tout synchro = métronome ; tout aléatoire = bruit. Le déphasage ordonné se lit comme une onde.
7. **Durées par usage [craft].** Spinner : 0.8-1.6 s/tour. Loader de marque : 1-2 s. Boucle sociale / GIF : 2-6 s (la boucle doit se rejouer plusieurs fois pendant la lecture). Ambient : 6-20 s. Pendulum / Droste : 8-30 s.
8. **Raccord sur l'action.** Placer le point de boucle au moment où le mouvement est le plus rapide (motion blur, flou de vitesse) ou masqué par un élément qui traverse, jamais sur une pause où l'œil scrute.
9. **Premier frame = vignette.** Une boucle exportée (GIF, MP4 sociale) commence sur une frame lisible, composée : c'est la miniature et l'image vue avant l'autoplay.
10. **Budget perf.** `transform` / `opacity` seulement, une couche compositée par élément animé, pause hors écran (IntersectionObserver). Un fond animé par custom properties ou `background-position` repeint à chaque frame : surface limitée ou vidéo pré-rendue.
11. **Lottie micro loop.** Segment de boucle isolé par marker, 30 ou 60 fps, shape layers uniquement (pas de mattes ni d'effets : coût de rendu et support natif), sommets égalisés pour les morphs. Tester `loop: true` sur le segment seul.
12. **Une boucle se coupe.** Toute boucle auto-démarrée > 5 s à côté d'autres contenus : bouton pause (WCAG 2.2.2) ; reduced-motion : opacité lente ou image fixe, mais un loader garde un indicateur.

---

## 1. Math de la boucle seamless

### 1.1 La règle "frame après la dernière = première"
- Une boucle de N frames rend les frames `0 … N-1`. La frame N (identique à la 0) **ne doit pas être rendue**, sinon la même image s'affiche deux fois de suite : micro-arrêt visible à chaque tour.
- AE : keys à `0f` et `Tf` avec la même valeur, durée de comp = `T` (le work area s'arrête à `T-1f`).
- Web (CSS/GSAP/Motion) : le problème n'existe pas en temps continu, keyframe `0%` = `100%` suffit.
- Vidéo/GIF exportés : vérifier en mettant la dernière frame à côté de la première, elles doivent être **consécutives**, pas identiques.

### 1.2 Période commune de sous-boucles (LCM)
Plusieurs sous-boucles de périodes `T1, T2, …` ne reforment l'image globale qu'après `PPCM(T1, T2, …)`.
- Exemple : rotation 4 s + pulse 1,5 s + couleur 6 s → PPCM(4; 1,5; 6) = 12 s. Une boucle exportée de 4 s **saute**.
- En frames à 30 fps : 120 f, 45 f, 180 f → PPCM = 360 f = 12 s.
- Règle : pour un export (GIF, MP4, Lottie), choisir toutes les périodes comme **diviseurs entiers** de la durée finale (T/1, T/2, T/3, T/4…). Pour du web temps réel (spinner), des périodes incommensurables sont au contraire souhaitables : la combinaison ne se répète jamais à l'identique, ce qui évite l'effet "mécanique" (c'est exactement ce que fait Material, voir 3.1).

### 1.3 Oscillations sinusoïdales
```
y(t) = offset + A · sin(2π · f · t + φ)
```
- Seamless sur une boucle de durée `T` si et seulement si `f = k / T` avec k entier (f en Hz, t en s).
- Déphasage pour n éléments répartis uniformément : `φ_i = 2π · i / n` (équivalent en délai : `-T · i / n`).
- `sin` est déjà un ease-in-out : `0.5 - 0.5·cos(π·x)` = easeInOutSine = `cubic-bezier(0.37, 0, 0.63, 1)` (easings.net). C'est l'ease de référence pour tout aller-retour "organique" (yoyo).
- Utiliser un ease non-sinusoïdal en yoyo (ex. `power3.inOut`) donne un arrêt plus long aux extrêmes : "pose" plutôt que "respiration".

### 1.4 Bruit bouclé (Perlin / simplex)
Du bruit 1D `noise(t)` ne boucle pas. Technique : échantillonner du bruit 2D sur un **cercle** :
```
θ = 2π · t / T
x = noise2D(cx + r·cos θ, cy + r·sin θ)
```
- `r` contrôle la "vitesse" apparente (plus r est grand, plus ça varie par tour). Point de départ craft : r = 0.5 à 1.5 en unités de bruit.
- Un canal par axe : décaler `cx, cy` (ex. +100 pour x, +200 pour y) pour décorréler.

### 1.5 Types de boucle (vocabulaire AE = vocabulaire universel)
| Type | AE | GSAP | Motion | CSS |
|---|---|---|---|---|
| Cycle (A→B, saut à A) | `loopOut("cycle")` | `repeat:-1` | `repeatType:"loop"` | `animation-iteration-count: infinite` |
| Ping-pong (A→B→A) | `loopOut("pingpong")` | `repeat:-1, yoyo:true` | `repeatType:"reverse"` | `animation-direction: alternate` |
| Offset (cumulatif) | `loopOut("offset")` | `repeatRefresh` + valeur relative `"+=360"` | — (anim à la main) | `rotate` de 0 à 360deg puis cycle |
| Continue (inertie) | `loopOut("continue")` | — | — | — |
| Mirror | — | — | `repeatType:"mirror"` (échange origine/cible) | — |

- `cycle` n'est seamless que si key première = key dernière (ou rotation de 360°).
- `pingpong` est toujours seamless en position, mais **pas en vitesse** si l'ease n'est pas symétrique : un `ease-out` en pingpong donne un départ brusque au retour. En pingpong, ease symétrique obligatoire (sine.inOut, linear).
- `offset` : pour un mouvement qui progresse (tapis roulant, compteur, rotation qui accumule).

---

## 2. After Effects : expressions de boucle

Signatures (ae-expressions docsforadobe) :
- `loopOut(type = "cycle", numKeyframes = 0)` — `0` = toutes les keys.
- `loopOutDuration(type = "cycle", duration = 0)` — durée en secondes comptée depuis la dernière key.
- `wiggle(freq, amp, octaves = 1, amp_mult = 0.5, t = time)` — freq en oscillations/s, amp en unités de la propriété.
- `smooth(width = .2, samples = 5, t = time)`.

```js
// Wiggle seamless (crossfade de deux wiggle décalés d'une période)
freq = 1; amp = 40; T = 4;            // T = durée de la boucle en s
t = time % T;
w1 = wiggle(freq, amp, 1, 0.5, t);
w2 = wiggle(freq, amp, 1, 0.5, t - T);
linear(t, 0, T, w1, w2);
// à t=0 → w1(0) ; à t→T → w2 = wiggle(0) = w1(0) : raccord exact.
```

```js
// loopOut + wiggle sur la même propriété (wiggle ajouté en offset)
loopOut("cycle") + (wiggle(2, 10) - value);
```

```js
// Sinus seamless : f doit valoir k/T
T = 4; k = 2; A = 20; phase = index * 2 * Math.PI / 8; // 8 calques déphasés
value + [0, A * Math.sin(2 * Math.PI * (k / T) * time + phase)];
```

```js
// Variation par calque sans dupliquer l'expression
seedRandom(index, true);   // timeless=true : graine fixe par calque
wiggle(1.5, 12);
```

Valeurs de wiggle (conventions craft, pas des standards) :
| Usage | freq (Hz) | amp |
|---|---|---|
| Drift ambiant / float | 0.3 – 1 | 5 – 20 px |
| Handheld caméra | 1 – 3 | 3 – 10 px (position), 0.3 – 1° (rotation) |
| Nervosité / tension | 4 – 8 | 2 – 6 px |
| Glitch / shake | 10 – 25 | 10 – 50 px, sur 4–10 frames seulement |
- `octaves` 2–3 ajoute du grain haute fréquence ; au-delà, invisible à l'écran.

---

## 3. Loaders : typologie et règles de choix

### 3.1 Spinner circulaire indeterminate (Material Web, valeurs source)
Constantes de `@material/web/progress/internal/_circular-progress.scss` :
- `ARCTIME = 1333ms` (un grow + un shrink de l'arc), arc de **10° à 270°** de cercle.
- Cycle complet `4 × 1333 = 5332ms` = 3 tours (1080°) en 8 pas de 135°.
- Rotation linéaire du conteneur : `1333 × 360 / 306 = 1568.2ms`, `linear`. Formule source : `ARCTIME × 360 / (ARCSTARTROT + (360 − ARCSIZE))` avec `ARCSTARTROT = 216°` (360/5 × 3 → le point de départ de l'arc dessine une étoile à 5 branches) et `ARCSIZE = 270°` → 216 + 90 = 306.
- Easing des arcs : `cubic-bezier(0.4, 0, 0.2, 1)`.
- Tokens M3 (`md-comp-circular-progress`) : size 48 px, active-indicator-width 4 px, padding conteneur 4 px. Determinate : `transition: stroke-dashoffset 500ms cubic-bezier(0, 0, 0.2, 1)`.

Les périodes 5332 ms et 1568 ms sont volontairement non alignées : la position de l'arc ne se répète jamais à l'identique. Implémentation SVG d'une seule pièce dans le catalogue.

### 3.2 Arbre de décision
| Durée attendue | Indicateur | Source |
|---|---|---|
| < 1 s | Aucun loader ; feedback immédiat (état pressed) | NN/g |
| 1 – 10 s, un module | Spinner (avec un label si possible) | NN/g |
| 1 – 10 s, page entière à structure connue | Skeleton | NN/g |
| > 10 s | Progress determinate + estimation + bouton annuler | NN/g |
| Lot de N items | Determinate "3 sur 50" même si < 10 s | NN/g |
| Texte statique "Chargement…" | Jamais : impossible de savoir si c'est figé | NN/g |

- Si on ne connaît pas encore la taille : démarrer en indeterminate, passer en determinate dès que le total est connu (et ne plus revenir en arrière).
- Anti-flash (convention craft) : ne montrer le loader qu'après ~300–1000 ms, et une fois affiché, le garder au moins ~400–500 ms. Sinon un chargement de 1,1 s produit un flash de 100 ms, pire que rien.
- Skeleton : il **réserve l'espace** final (web.dev CLS, objectif CLS ≤ 0.1). Un skeleton qui n'a pas les dimensions du contenu réel cause un layout shift : on perd tout l'intérêt.
- Skeleton qui pulse sans structure (juste header/footer) = un spinner déguisé (NN/g).

### 3.3 Progress determinate
- Ne jamais reculer. Interpoler la valeur affichée vers la valeur réelle. Valeurs source Material Web 2.4.1 : linear determinate `transition: transform 250ms cubic-bezier(0.4, 0, 0.6, 1)` ; circular determinate `transition: stroke-dashoffset 500ms cubic-bezier(0, 0, 0.2, 1)`.
- NN/g : commencer plus lentement et accélérer vers la fin est mieux perçu (les ralentissements sont remarqués). Ne jamais rester bloqué à 99 %.
- Animer `transform: scaleX()` avec `transform-origin: left`, pas `width` (pas de layout à chaque frame).

### 3.4 Perceived performance
- NN/g (étude University of Nebraska-Lincoln) : avec un indicateur animé, les utilisateurs acceptent d'attendre en moyenne **3× plus longtemps** que sans.
- Le contenu progressif (skeleton puis contenu réel par blocs) bat le spinner plein écran parce qu'il montre une progression réelle.
- Un loader plus rapide visuellement ne raccourcit pas l'attente : une rotation trop rapide (< ~600 ms/tour, convention) lit comme "stress/erreur".

---

## 4. Catalogue de patterns (nommés)

| Pattern | Paramètres signature | Quand |
|---|---|---|
| **Material arc spinner** | 1333 / 1568 ms, arc 10°→270°, (0.4,0,0.2,1) | indeterminate UI générique |
| **Ring rotate** (arc fixe 90°) | 800–1000 ms/tour, linear | minimal, petit (≤ 20 px, boutons) |
| **Dot pulse ×3** | période 1200 ms, délais −T·i/n, scale 0.6↔1, sine | chat "typing", inline |
| **Dot orbit ×n** | rotation 1200–2000 ms, opacity déphasée 2πi/n | loader marque |
| **Bars equalizer** | n barres, scaleY 0.3↔1, délai −T·i/n, T 1000 ms | audio, streaming |
| **Linear indeterminate M3** | 2 s, deux barres, beziers source | haut de page, top bar |
| **Skeleton shimmer** | gradient translateX −100%→100%, 1.5–2 s, linear | listes, cards |
| **Skeleton pulse** | opacity 1↔0.5, 1.5–2 s, sine | si shimmer trop chargé / reduced-motion |
| **Breathing** | scale 1↔1.03–1.06, 3–6 s/cycle, sine.inOut | idle, CTA ambiant, micro |
| **Drift / float** | translateY ±4–12 px, 3–8 s, sine, déphasé | illustrations, cartes héros |
| **Noise field** | simplex sur cercle, r 0.5–1.5 | backgrounds génératifs |
| **Marquee** | translateX 0→−50% (contenu dupliqué ×2), linear | logos, bandeaux |

Toutes les durées de cette table hors Material sont des conventions craft, à ajuster à l'œil.

---

## 5. Code prêt à coller

### 5.1 CSS — dot pulse déphasé (délais négatifs = démarre déjà en régime)
```css
.dots { display: inline-flex; gap: 6px; --T: 1200ms; --n: 3; }
.dots span {
  width: 8px; height: 8px; border-radius: 50%; background: currentColor;
  animation: dot var(--T) cubic-bezier(0.37, 0, 0.63, 1) infinite;
  animation-delay: calc(var(--T) * var(--i) / var(--n) * -1);
}
.dots span:nth-child(1) { --i: 0 } .dots span:nth-child(2) { --i: 1 } .dots span:nth-child(3) { --i: 2 }
@keyframes dot {
  0%, 100% { transform: scale(0.6); opacity: 0.4; }
  50%      { transform: scale(1);   opacity: 1; }
}
```
Délai négatif : l'élément 2 démarre à 1/3 de cycle, pas d'état d'attente initial où tout est synchro.

### 5.2 CSS — breathing + drift
```css
.breathe { animation: breathe 4s cubic-bezier(0.37, 0, 0.63, 1) infinite alternate; }
@keyframes breathe { from { transform: scale(1); } to { transform: scale(1.04); } }

.float { animation: float 6s cubic-bezier(0.37, 0, 0.63, 1) infinite alternate; }
.float:nth-child(2) { animation-delay: -2s; } /* -T/3 */
.float:nth-child(3) { animation-delay: -4s; } /* -2T/3 */
@keyframes float { from { translate: 0 -6px; } to { translate: 0 6px; } }
```
`alternate` = pingpong : 4 s par demi-cycle, cycle complet 8 s.

### 5.3 GSAP 3
```js
// Spinner rotation continue
gsap.to(".ring", { rotation: 360, duration: 1.568, ease: "none", repeat: -1 });

// Breathing yoyo
gsap.to(".orb", { scale: 1.04, duration: 2, ease: "sine.inOut", repeat: -1, yoyo: true });

// Equalizer : repeat DANS le stagger = chaque barre boucle indépendamment
gsap.fromTo(".bar", { scaleY: 0.3 }, {
  scaleY: 1, duration: 0.5, ease: "sine.inOut", transformOrigin: "50% 100%",
  stagger: { each: 0.1, repeat: -1, yoyo: true }
});

// Drift aléatoire non bouclé mais sans fin (repeatRefresh re-tire les valeurs random)
gsap.to(".particle", {
  x: "random(-20, 20)", y: "random(-20, 20)", duration: "random(3, 6)",
  ease: "sine.inOut", repeat: -1, repeatRefresh: true
});
```
Pièges GSAP : `repeat` hors du stagger = toute la séquence attend la dernière avant de reboucler (trou). `repeatRefresh` ne rafraîchit pas `duration`, `delay` ni `stagger` (doc GSAP) : `duration: "random(3,6)"` est tiré une seule fois. `yoyoEase` est déprécié depuis 3.15 au profit de `easeReverse`.

### 5.4 Motion for React
```jsx
import { motion, useReducedMotion } from "motion/react";

export function DotPulse({ n = 3, T = 1.2 }) {
  const reduce = useReducedMotion();
  return (
    <span style={{ display: "inline-flex", gap: 6 }}>
      {Array.from({ length: n }, (_, i) => (
        <motion.span
          key={i}
          style={{ width: 8, height: 8, borderRadius: "50%", background: "currentColor" }}
          animate={reduce ? { opacity: [0.4, 1, 0.4] } : { scale: [0.6, 1, 0.6], opacity: [0.4, 1, 0.4] }}
          transition={{
            duration: T, repeat: Infinity, ease: [0.37, 0, 0.63, 1],
            times: [0, 0.5, 1], delay: -(T * i) / n
          }}
        />
      ))}
    </span>
  );
}
```
Motion : un `delay` négatif démarre l'animation "déjà en cours" (doc Motion), équivalent exact du délai négatif CSS → déphasage dès t=0.

### 5.5 Simplex bouclé (canvas / WebGL), avec `simplex-noise`
```js
import { createNoise2D } from "simplex-noise";
const noise2D = createNoise2D();
const T = 8, r = 1.0;                       // boucle 8 s
function sample(t, seed) {
  const a = (2 * Math.PI * (t % T)) / T;
  return noise2D(seed + r * Math.cos(a), seed + r * Math.sin(a)); // [-1, 1]
}
// x = 20 * sample(t, 0), y = 20 * sample(t, 100)
```

---

## 6. Lottie

- JSON : `fr` (fps), `ip` (frame de départ), `op` (frame où l'anim s'arrête/boucle). `op` est exclusif : boucle de 60 f à 30 fps → `ip: 0, op: 60`.
- Markers : tableau `markers` d'objets `{ cm: nom, tm: frame de départ, dr: durée en frames }`. Dans AE (Bodymovin), un marker de comp avec commentaire `intro`, `loop`, `outro`.
- Pattern **intro → loop → outro** (lottie-web) :
```js
const anim = lottie.loadAnimation({ container, path: "/loader.json", renderer: "svg", loop: false, autoplay: false });
anim.addEventListener("DOMLoaded", () => {
  const m = Object.fromEntries(anim.animationData.markers.map(k => [k.cm, k]));
  anim.playSegments([m.intro.tm, m.intro.tm + m.intro.dr], true);
  anim.addEventListener("complete", function onIntro() {
    anim.removeEventListener("complete", onIntro);
    anim.loop = true;
    anim.playSegments([m.loop.tm, m.loop.tm + m.loop.dr], true);
  });
});
// fin du chargement : anim.loop = false; anim.playSegments([m.outro.tm, m.outro.tm + m.outro.dr], true);
```
- `playSegments(seg, forceFlag)` : `forceFlag=false` attend la fin du segment en cours (transition propre vers l'outro sans coupure) ; `true` coupe immédiatement.
- Événements : `loopComplete` (fin de chaque tour), `complete`, `enterFrame`.
- Le segment `loop` doit lui-même respecter 1.1 : sa première frame continue la dernière.

---

## 7. Export GIF / vidéo en boucle

- GIF : délais en **centièmes de seconde** (entiers). 25 fps = 4 cs, 50 fps = 2 cs, 20 fps = 5 cs exacts. 30 fps = 3,33 cs → arrondi alterné 3/4 cs = saccade. Préférer 25 ou 50 fps pour un GIF.
- Plancher navigateur : Chrome, Firefox et Safari remplacent un délai de 0 ou 1 cs par 10 cs (10 fps). 50 fps (2 cs) est donc le maximum fiable ; un GIF "60 fps" s'affiche 6× trop lentement.
- Durée totale GIF = PPCM des sous-boucles (1.2), sinon raccord visible.
- ffmpeg, palette 2 passes (options vérifiées sur ffmpeg local) :
```bash
ffmpeg -i loop.mov -vf "fps=25,scale=600:-1:flags=lanczos,split[a][b];\
[a]palettegen=max_colors=256:stats_mode=diff[p];\
[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle" -loop 0 loop.gif
```
  - `-loop 0` = infini (défaut du muxer gif ; `-1` = pas de boucle).
  - `stats_mode=diff` : palette calculée sur ce qui bouge (fond fixe + petit élément animé).
  - `dither=bayer` : motif ordonné stable d'une frame à l'autre (pas de "fourmillement" comme l'error diffusion `sierra2_4a`, le défaut) et GIF plus léger. `bayer_scale` 0–5, défaut 2.
- MP4/WebM web : pas de flag de boucle dans le fichier, c'est le lecteur : `<video autoplay muted loop playsinline>`. `muted` est requis pour l'autoplay dans les navigateurs actuels.
- Boucle vidéo seamless : exporter les frames `0 … N-1` (1.1). Le retour au début est un seek : micro-freeze possible sur les boucles longues/lourdes ; pour < 3 s préférer `<canvas>`/Lottie/CSS.
```bash
# MP4 H.264 web : yuv420p (sinon pas lu par Safari/QuickTime), faststart (moov en tête), sans audio
ffmpeg -i loop.mov -c:v libx264 -pix_fmt yuv420p -crf 20 -preset slow -an -movflags +faststart loop.mp4
# WebM VP9
ffmpeg -i loop.mov -c:v libvpx-vp9 -crf 32 -b:v 0 -an loop.webm
```

---

## 8. Accessibilité

- WCAG 2.2.2 (Pause, Stop, Hide, niveau A) : tout ce qui bouge/clignote, démarre automatiquement, dure **> 5 s** et coexiste avec d'autres contenus doit pouvoir être mis en pause, arrêté ou masqué. Un loader n'est exempt que s'il est seul à l'écran pendant une phase où aucune interaction n'est possible. Un background ambiant infini **n'est pas exempt** : bouton pause obligatoire.
- WCAG 2.3.1 (niveau A) : jamais plus de **3 flashs par seconde**, sauf si le flash reste sous les seuils général et rouge. Le seuil de surface : flash combiné < 25 % d'un champ visuel de 10°, soit un rectangle de 341×256 px sur un écran de référence 1024×768. Un loader qui clignote à 4 Hz sur plus que cette surface est un échec.
- `prefers-reduced-motion: reduce` : remplacer translation/rotation/scale par opacité (MDN montre exactement ce remplacement pulse → dissolve).
```css
@media (prefers-reduced-motion: reduce) {
  .float, .breathe, .marquee { animation: none; }
  .ring { animation: none; }                 /* garder l'indicateur, sans rotation */
  .dots span { animation-name: dot-fade; }   /* opacité seule */
  .skeleton::after { animation: none; }      /* shimmer → aplat statique ou pulse lent */
}
@keyframes dot-fade { 0%, 100% { opacity: .4 } 50% { opacity: 1 } }
```
- Un loader reste une information : en reduced-motion on garde un indicateur (pulse d'opacité lent ou texte), on ne le supprime pas.
- ARIA : `role="progressbar"` + `aria-valuenow/min/max` en determinate ; sans `aria-valuenow` en indeterminate ; `aria-busy="true"` sur la zone qui charge ; label textuel ("Chargement des commandes").

---

## 9. Anti-patterns

| Anti-pattern | Pourquoi |
|---|---|
| Dernière frame exportée = première | frame doublée → à-coup à chaque tour |
| Sous-boucles 4 s + 1,5 s exportées en 4 s | non-PPCM → saut visible au raccord |
| Sinus à `f` non multiple de `1/T` | discontinuité de position au bouclage |
| `ease-out` en pingpong | départ sec à chaque retour, asymétrie |
| `wiggle()` brut dans une boucle exportée | non périodique → saut ; utiliser le crossfade 2 |
| Loader dès 0 ms sur requête rapide | flash < 200 ms, perçu comme bug |
| Progress qui recule / bloque à 99 % | casse la confiance (NN/g) |
| Spinner pour > 10 s | perte de confiance, passer en determinate (NN/g) |
| Skeleton aux mauvaises dimensions | layout shift, CLS |
| Animer `width`, `top`, `box-shadow` en boucle | layout/paint à chaque frame, batterie ; `transform`/`opacity` uniquement |

---

## Sources
- https://cdn.jsdelivr.net/npm/@material/web@2.4.1/progress/internal/_circular-progress.scss
- https://cdn.jsdelivr.net/npm/@material/web@2.4.1/progress/internal/_linear-progress.scss
- https://raw.githubusercontent.com/material-components/material-components-web/master/packages/mdc-circular-progress/_circular-progress-theme.scss
- https://www.nngroup.com/articles/progress-indicators/
- https://www.nngroup.com/articles/skeleton-screens/
- https://ae-expressions.docsforadobe.dev/objects/property/
- https://gsap.com/docs/v3/GSAP/Tween/
- https://gsap.com/resources/getting-started/Staggers
- https://gsap.com/blog/3-15/
- https://cdn.jsdelivr.net/npm/@material/web@2.4.1/tokens/_md-comp-circular-progress.scss
- https://motion.dev/docs/react-transitions
- https://lottiefiles.github.io/lottie-docs/composition/
- https://lottiefiles.github.io/lottie-docs/helpers/
- https://github.com/airbnb/lottie-web/wiki/Usage
- https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
- https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
- https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html
- https://web.dev/articles/optimize-cls
- https://raw.githubusercontent.com/ai/easings.net/master/src/easings.yml
- https://www.remotion.dev/docs/noise/noise-3d
- https://www.remotion.dev/docs/interpolate
- https://developer.mozilla.org/en-US/docs/Web/CSS/@property
- `ffmpeg -h filter=palettegen|paletteuse`, `ffmpeg -h muxer=gif` (ffmpeg local)
