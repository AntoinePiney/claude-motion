---
name: motion-logo-reveal
description: Logo reveal / brand sting / animation de logo (After Effects, Lottie/Bodymovin, SVG web) — typologies de reveal (stroke draw-on trim paths puis fill, mask wipe, build/assemble, morph depuis primitive, particle converge, slice/split, liquid fill, kinetic stamp), expressions AE (overshoot Ebberts, inertial bounce amp/freq/decay, valueAtTime, linear/ease), structure 3-5 s (anticipation, build, hit, settle, hold), sync son sur la frame d'impact, contraintes d'export Lottie par plateforme, équivalent stroke-dasharray / GSAP DrawSVG / Motion pathLength, définition de principes et tokens de brand motion. Effets signature : light sweep, counter zoom-through, logo as container, construction reveal, 3D extrude turn, sonic sync, audio-reactive mark, lens reveal, gooey merge, slot roll, iris out, mosaic resolve, pattern collapse, endframe/packshot. À utiliser dès qu'on anime un logo, un intro/outro de marque, un splash screen, un sting vidéo, un endframe, un système de brand motion ou qu'on exporte un logo animé en Lottie/SVG.
---

![cover](cover.svg)

# Motion — Logo reveal & brand sting

Un logo reveal n'est pas "un logo qui apparaît" : c'est une phrase en 5 temps qui finit sur **une frame d'impact** (le hit) et **un hold** lisible. Tout le reste (typologie, courbes, son) sert ce hit.

Catalogue des 8 typologies T1-T8 (recettes AE pas à pas + équivalent web) : [references/reveal-typologies.md](references/reveal-typologies.md).
Effets signature R1-R14 (light sweep, counter zoom-through, logo as container, lens, gooey, slot roll, endframe…) : [references/effects.md](references/effects.md).

---

## 0. Principes pro

Les valeurs **[craft]** sont des conventions de studio, pas des normes.

1. **Le mouvement naît de la géométrie du signe.** Contour continu → draw ; modules → assemble ; cercle → lens / morph ; contre-forme fermée → zoom-through. Pourquoi : un reveal qui pourrait s'appliquer à n'importe quel logo n'en dit rien.
2. **Un seul hit, à 45-60 % de la durée.** Tout converge vers une frame (son, vitesse max, forme complète). Avant : construction ; après : settle et hold. Pourquoi : sans hold, pas de mémorisation.
3. **Le hold est sacré.** ≥ 1 s en sting, ≥ 1.5-2 s en endframe de pub : logo 100 % charte, immobile, sans wiggle ni breathing.
4. **Une courbe signature, partout.** La marque possède un quadruplet cubic-bezier décliné en AE (influences), CSS, GSAP CustomEase, Motion, Lottie. Dropbox publie par exemple une courbe standard `cubic-bezier(0.65, 0, 0.45, 1)` dans son site de marque. Pourquoi : la cohérence vient de la courbe, pas des noms d'ease.
5. **Deux accents maximum.** Ex. draw + stamp, ou assemble + light sweep. Overshoot : 0 % (premium), 3-7 % (corporate vivant), 10-20 % (pop, sport). Un seul overshoot par sting.
6. **Son d'abord.** Markers sur les transitoires du sonic logo, puis animation dessus ; image en retard d'une frame plutôt qu'en avance (ITU-R BT.1359, §7).
7. **Tempo en frames entières.** 24 ou 30 fps pour un sting musical à 120 bpm (12 ou 15 frames par temps) ; 25 fps donne 12.5 f.
8. **Système, pas animation unique.** Livrer au minimum : version longue (3-5 s), courte (≤ 1.5 s, splash / bumper), loop idle discrète ou statique, outro, version reduced-motion. Pourquoi : une marque vit sur 10 formats, l'animation unique ne survit pas au premier bumper de 1 s.
9. **Une règle génère les déclinaisons.** Les systèmes les plus solides partent d'une seule règle formelle qui produit toutes les exécutions (voir §9.1). Une règle se décline, une animation se copie.
10. **Construire pour la cible la plus pauvre.** Si Lottie natif est dans le scope, concevoir dès le départ en shapes, alpha mattes et path keyframes (§6) ; les effets premium (glow, particules, gooey, 3D) en déclinaison vidéo.
11. **Tester en vignette et en 1x.** Le reveal doit fonctionner à 64 px (favicon, avatar, splash mobile) et sur fond clair / sombre. Les lignes fines aliasent pendant les overshoots.

---

## 1. Structure temporelle d'un sting 3-5 s

Convention craft (pas une norme publiée) — à 25 fps (broadcast FR/PAL), 1 frame = 40 ms ; à 30 fps 33,3 ms ; à 60 fps 16,7 ms.

| Phase | Rôle | Sting 4 s @25 fps | Courbe dominante |
|---|---|---|---|
| 1. Anticipation | contre-mouvement, respiration, élément-amorce (point, trait, primitive) | f0–f12 (0–480 ms) | ease-in léger ou `back.in` (recul 5–10 %) |
| 2. Build | construction : draw-on, assemblage, morph | f12–f50 (480–2000 ms) | inOut fort (quint/expo inOut) sur les tracés, out sur les arrivées |
| 3. Hit | la frame où le logo est complet et "verrouille" | **f50** (2000 ms) | arrivée à vitesse max ou overshoot qui démarre ici |
| 4. Settle | overshoot/rebond qui s'amortit, fill qui arrive, tagline | f50–f70 (2000–2800 ms) | oscillation amortie (expression) ou `back.out` |
| 5. Hold | logo immobile, lisible | f70–f100 (≥ 1,2 s) | aucune |

Règles :
- Le **hit tombe entre 45 % et 60 % de la durée**, jamais à la fin : sans hold, le logo n'est pas mémorisé (convention craft).
- **Hold ≥ 1 s** en vidéo (≥ 25 frames à 25 fps). En UI/splash, hold = jusqu'à la fin du chargement, pas plus.
- Sting 3 s : comprimer build (f8–f35) ; sting 5 s : rallonger le hold, pas le build (un build > 2,5 s se lit comme lent).
- Splash/intro web : **≤ 1,5 s total** sinon c'est du temps imposé à l'utilisateur ; prévoir skip. Au-delà de 5 s en parallèle d'autres contenus, WCAG 2.2.2 impose pause/stop/hide (voir §8).

### Graph editor — recettes par phase (AE)
Influence = poignée temporelle en % de l'intervalle. Équivalence : `cubic-bezier(inflOut_clé1/100, 0, 1 − inflIn_clé2/100, 1)` à vitesse 0 aux deux clés.
- **Draw-on (trim End 0→100)** : clé 1 influence sortante 70–80 %, clé 2 influence entrante 70–80 % → ≈ `cubic-bezier(0.75, 0, 0.25, 1)` (proche easeInOutQuart `0.76,0,0.24,1`). Le tracé démarre lentement, traverse vite, se pose.
- **Arrivée sur le hit (position/scale)** : clé 1 influence 0–10 %, vitesse non nulle ; clé 2 influence 85–90 % → `cubic-bezier(0.1, 0, 0.1–0.15, 1)`, arrivée "snap-settle".
- **Stamp (scale 130 → 100)** : ease-in pur vers le hit (clé 1 influence 60 %, clé 2 influence ~0 %, vitesse max à l'impact), puis l'overshoot est fait par expression (§3), pas à la main.
- Toujours vérifier en **Speed Graph** : le pic de vitesse doit être *sur* ou *juste avant* le hit, jamais après.

---

## 2. Typologies (résumé + règle de choix)

| # | Typologie | Lecture | Durée build typique (craft) | Quand |
|---|---|---|---|---|
| T1 | **Stroke draw-on → fill** | trace, précision, artisanat | 800–1600 ms + fill 200–400 ms | logo monoline / contour, marques "craft", archi, luxe |
| T2 | **Mask wipe** | dévoilement, sobriété | 400–900 ms | logotype typographique, corporate, B2B |
| T3 | **Shape build / assemble** | système, modularité | 1000–2000 ms, stagger 2–4 frames | logo géométrique composé de primitives |
| T4 | **Morph from primitive** | transformation, idée qui devient marque | 600–1200 ms | monogramme dérivé d'un cercle/carré |
| T5 | **Particle converge** | énergie, tech, data | 1200–2500 ms | tech, gaming ; jamais en Lottie natif |
| T6 | **Slice / split** | tranchant, éditorial, mode | 300–700 ms | logos à fort contraste, mode, sport |
| T7 | **Liquid fill** | contenu, remplissage, boisson/cosmétique | 1000–1800 ms | marques F&B, beauté, eau, énergie |
| T8 | **Kinetic stamp + overshoot** | autorité, impact | 150–300 ms d'impact + settle 400–700 ms | sport, média, événementiel, CTA |

Règles de décision :
- **Si le logo a un contour unique et continu** → T1. Si plusieurs sous-tracés → T1 avec stagger 2–3 frames ou ordre de lecture (gauche→droite, haut→bas).
- **Si c'est un logotype pur (texte)** → T2 (wipe ligne par ligne) ou T6 ; pas T1 sur une police à chasse pleine (les traits de contour d'une lettre pleine ne se lisent pas comme une écriture).
- **Si la marque est construite sur une grille / des modules** → T3, ordre = ordre de construction réel de la grille.
- **Si le symbole dérive d'une forme simple** → T4 ; si le nombre de points est très différent, passer par une forme intermédiaire.
- **Si livrable = Lottie mobile natif** → éliminer T5 (pas de particules), T7 avec Wave Warp (effet non supporté), et tout ce qui repose sur des luma mattes ou merge paths (voir §6).
- **Si la marque est "calme / premium"** → pas d'overshoot > 3 %, courbes expo-out longues. **Si "énergique / pop"** → overshoot 8–20 % sur le hit.
- **Jamais plus de 2 typologies** dans un même sting (ex. T1 + T8 pour le fill final). Trois = démo de plugin.

---

## 3. Expressions After Effects

### 3.1 Overshoot à la Ebberts (harmonique, fréquence constante)
Source : Dan Ebberts, motionscript.com "Realistic Bounce and Overshoot". Amplitude **calculée** à partir de la vitesse entrante (`v / ω`), donc raccord parfait de vitesse. Paramètres de l'article : `freq = 3`, `decay = 5`.

```js
// Sur Scale / Rotation / Position d'une propriété keyframée (2 clés ou plus)
freq = 3;   // oscillations / s
decay = 5;  // vitesse d'amortissement
n = 0;
if (numKeys > 0) {
  n = nearestKey(time).index;
  if (key(n).time > time) n--;
}
if (n > 0) {
  t = time - key(n).time;
  amp = velocityAtTime(key(n).time - .001);
  w = freq * Math.PI * 2;
  value + amp * (Math.sin(t * w) / Math.exp(decay * t) / w);
} else {
  value;
}
```
Lecture : **pour plus d'overshoot, augmenter la vitesse d'entrée ou baisser freq** (l'amplitude n'est pas un paramètre direct). Exemple calculé : scale 0→100 % en 0,2 s (v = 500 %/s), freq 3, decay 5 → pic ≈ **118 %** à t ≈ 70 ms (≈ 2 frames à 25 fps).

### 3.2 Inertial bounce (Animoplex / graymachine)
Variante grand public : `amp` = intensité (en % de la vitesse), `freq` = rebonds/s, `decay` = amortissement. Valeurs par défaut du gist Animoplex : `amp = 5, freq = 2, decay = 4`.
```js
amp = 5.0; freq = 2.0; decay = 4.0;
n = 0;
if (numKeys > 0) { n = nearestKey(time).index; if (key(n).time > time) n--; }
t = (n == 0) ? 0 : time - key(n).time;
if (n > 0 && t < 1) {
  v = velocityAtTime(key(n).time - thisComp.frameDuration / 10);
  value + v * (amp / 100) * Math.sin(freq * t * 2 * Math.PI) * Math.exp(-decay * t);
} else { value; }
```
- Calcul : même scale 0→100 en 0,2 s → pic ≈ **116 %** (amp 5, freq 2, decay 4).
- **Piège du `t < 1`** : à t = 1 s l'expression coupe net. L'enveloppe résiduelle vaut `v·amp/100·e^(−decay)` : 0,46 % avec decay 4 (invisible), **3,4 %** avec decay 2. Avec `freq` entier le sinus est nul exactement à t = 1, mais la dernière frame évaluée (t = 0,96 s @25 fps) ne l'est pas : decay 2 → −1,8 % puis retour sec à 100 % = saut visible. Règle : `decay ≥ 4` ou remplacer `1` par `5/decay` (enveloppe < 0,7 % de l'amplitude initiale).
- Le gist d'origine divise par `Math.exp(decay*t)` ; la forme `* Math.exp(-decay*t)` ci-dessus est mathématiquement identique.
- Ce n'est **pas** un rebond physique : Ebberts rappelle qu'un rebond (balle) = suite de paraboles à fréquence croissante. Pour un logo qui "tombe" et rebondit, utiliser son expression bounce-back (`e = .7`, `g = 5000`, `nMax = 9`), pas un sinus.

### 3.3 Décalage en cascade (valueAtTime)
Une seule couche keyframée ("leader"), les autres suivent avec un délai — modifier le timing une fois pour toutes.
```js
// Sur la propriété de chaque couche suiveuse, couches empilées sous le leader
delayFrames = 2;                                  // stagger : 2 frames
leader = thisComp.layer(index - 1);               // ou thisComp.layer("LEADER")
leader.transform.scale.valueAtTime(time - framesToTime(delayFrames));
```
Stagger usuel en assemble (T3) : 2–4 frames à 25 fps (80–160 ms), convention craft.

### 3.4 Remap avec linear() / ease()
Signatures (doc expressions AE) : `linear(t, tMin, tMax, value1, value2)` clampe hors de [tMin, tMax] ; `ease()` mêmes arguments, vitesse nulle aux deux bouts ; `easeIn` tangente nulle côté tMin ; `easeOut` tangente nulle côté tMax.
```js
// Trim Paths > End piloté par un Slider "progress" 0–100 sur un null CTRL
p = thisComp.layer("CTRL").effect("progress")("Slider");
ease(p, 0, 100, 0, 100);

// Fill qui arrive pendant les 30 % finaux du tracé (opacité de Fill)
e = content("Trim Paths 1").end;   // adapter le chemin
linear(e, 70, 100, 0, 100);
```
Avant export Lottie : **Animation > Keyframe Assistant > Convert Expression to Keyframes** sur chaque propriété scriptée (les expressions ne tournent que sur Lottie web, voir §6).

---

## 4. Trim Paths — tricks

- **Start/End** en % (0–100). Si End < Start, les valeurs sont échangées (comportement documenté par lottie-docs). **Offset** en degrés : 360° = un tour du tracé fermé.
- **Draw-on classique** : End 0→100, Start fixe 0.
- **Segment voyageur** ("comète" qui révèle) : End 0→100 sur f0–f20, Start 0→100 sur f6–f26 (même courbe, décalée de 6 frames). Longueur visible = écart Start/End.
- **Départ au bon endroit** : sur un tracé fermé, le point de départ = premier sommet. Le changer (clic droit sur sommet > *Set First Vertex*) ou compenser par Offset (ex. −90° pour partir du haut d'un cercle dont le premier sommet est à droite).
- **Draw symétrique depuis le centre** : Start 50→0 et End 50→100 en même temps.
- **Ouverture sans "trou" à la fin** : Offset animé de 0 à −360 pendant que End passe 0→100 → effet "tourbillon" (spiral draw) ; à doser, ça se lit vite comme un loader.
- **Trim Multiple Shapes** : *Simultaneously* = tous les sous-tracés tracés en parallèle ; *Individually* = traités comme un seul tracé continu, l'un après l'autre, dans l'ordre d'empilement. Compatibilité Lottie : *Individually* non supporté sur Windows, *Simultaneously* non supporté par le moteur iOS Core Animation (fallback automatique main thread).
- **Draw → fill** : le stroke se termine sur le hit, la fill arrive en 200–400 ms (5–10 frames @25 fps) avec un ease-out ; puis le stroke s'efface (opacité ou Stroke Width → 0) en 4–6 frames. Ne pas laisser stroke + fill superposés : le logo grossit de la moitié de l'épaisseur du trait.
- **Épaisseur** : Line Cap *Round* pour un tracé "écrit", *Butt* pour un tracé "construit" (cap rond = bout arrondi visible pendant le draw).

---

## 5. Web : SVG / CSS / GSAP / Motion

### 5.1 CSS pur (stroke-dasharray + pathLength)
`pathLength="1"` normalise la longueur : dasharray et dashoffset deviennent des fractions (MDN). Plus besoin de `getTotalLength()`.
```html
<svg viewBox="0 0 200 80" class="logo">
  <path class="logo__stroke" pathLength="1" d="…" fill="none" stroke="currentColor" stroke-width="2"/>
  <path class="logo__fill" d="…"/>
</svg>
```
```css
.logo__stroke {
  stroke-dasharray: 1 1;          /* trait de longueur 1, trou de 1 */
  stroke-dashoffset: 1;           /* entièrement masqué */
  animation: draw 1200ms cubic-bezier(0.76, 0, 0.24, 1) forwards;
}
.logo__fill {
  opacity: 0;
  animation: fill 320ms cubic-bezier(0.16, 1, 0.3, 1) 1100ms forwards; /* démarre ~100 ms avant la fin du tracé */
}
@keyframes draw { to { stroke-dashoffset: 0; } }
@keyframes fill { to { opacity: 1; } }

@media (prefers-reduced-motion: reduce) {
  .logo__stroke { animation: none; stroke-dashoffset: 0; opacity: 0; }
  .logo__fill   { animation: fade 200ms linear forwards; }
}
@keyframes fade { to { opacity: 1; } }
```
Piège : avec `vector-effect: non-scaling-stroke`, les tirets ne suivent plus l'échelle du tracé — vérifier visuellement, ou ne pas combiner.

### 5.2 GSAP 3 (DrawSVG + MorphSVG + CustomEase)
Depuis GSAP 3.13, tous les plugins (DrawSVG, MorphSVG, SplitText, CustomEase…) sont gratuits, y compris en commercial, inclus dans le package npm `gsap`.
DrawSVG : la valeur est l'état final (`"0% 100%"`), `from()` pour partir de 0, `fromTo()` pour un segment voyageur ; anime seulement le stroke, pas la fill ; un chemin multi-segments peut mal rendre → découper en un path par segment ; Firefox peut s'arrêter avant 100 % → viser `"102%"`.
```js
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { CustomEase } from "gsap/CustomEase";
gsap.registerPlugin(DrawSVGPlugin, MorphSVGPlugin, CustomEase);

CustomEase.create("draw", "0.76,0,0.24,1");     // inOutQuart CSS exact
CustomEase.create("settle", "0.16,1,0.3,1");    // outExpo CSS exact

const mm = gsap.matchMedia();
mm.add("(prefers-reduced-motion: no-preference)", () => {
  const tl = gsap.timeline({ defaults: { ease: "draw" } });
  tl.from(".mark", { scale: 0.92, opacity: 0, duration: 0.4, ease: "power2.out" })   // anticipation
    .from(".stroke", { drawSVG: 0, duration: 1.2, stagger: 0.08 }, "<0.1")          // build
    .addLabel("hit")
    .to(".fill", { opacity: 1, duration: 0.32, ease: "settle" }, "hit-=0.1")
    .to(".stroke", { opacity: 0, duration: 0.2 }, "hit+=0.15")
    .from(".lockup", { scale: 1.06, duration: 0.6, ease: "back.out(1.7)" }, "hit")  // settle 10 %
    .from(".tagline", { yPercent: 100, duration: 0.5, ease: "settle" }, "hit+=0.3");
  return () => tl.kill();
});
mm.add("(prefers-reduced-motion: reduce)", () => {
  gsap.set(".stroke", { opacity: 0 });
  // fromTo et non from : .fill est à opacity 0 en CSS, un from() irait de 0 à 0
  gsap.fromTo(".fill, .tagline", { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "none" });
});

// Morph from primitive (T4)
gsap.to("#circle", {
  morphSVG: { shape: "#logo", type: "rotational", shapeIndex: "auto" },
  duration: 0.9, ease: "draw"
});
// MorphSVGPlugin.convertToPath("circle, rect") avant de morpher une primitive
```
`back.out(1.7)` : overshoot 1.70158 de Penner, pic ≈ 10 %. `shapeIndex: "log"` affiche la valeur auto dans la console → la figer ensuite.

### 5.3 Motion for React
`pathLength`, `pathOffset`, `pathSpacing` en 0–1 sur path/circle/ellipse/line/polygon/polyline/rect.
```jsx
import { motion, useReducedMotion } from "motion/react";

export function LogoReveal({ d }) {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 200 80">
      <motion.path d={d} fill="none" stroke="currentColor" strokeWidth={2}
        initial={{ pathLength: reduce ? 1 : 0, opacity: reduce ? 0 : 1 }}
        animate={{ pathLength: 1, opacity: reduce ? 0 : [1, 1, 0] }}
        transition={{ pathLength: { duration: 1.2, ease: [0.76, 0, 0.24, 1] },
                      opacity: { duration: 1.6, times: [0, 0.8, 1] } }} />
      <motion.path d={d}
        initial={{ opacity: 0, scale: reduce ? 1 : 1.06 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: reduce ? 0 : 1.1, duration: reduce ? 0.2 : 0.5,
                      // une transition par valeur REMPLACE la transition par défaut :
                      // sans delay explicite (ou inherit: true), le scale partirait à t = 0
                      scale: { type: "spring", visualDuration: 0.5, bounce: 0.3, delay: reduce ? 0 : 1.1 } }} />
    </svg>
  );
}
```
Piège Motion : `transition={{ delay: 1, scale: {…} }}` → `scale` n'hérite **pas** du `delay` (doc Motion, "transitions of higher specificity will replace default transitions"). Répéter la valeur ou ajouter `inherit: true` dans la transition spécifique.
Segment voyageur : `initial={{ pathLength: 0.2, pathOffset: 0 }} animate={{ pathOffset: 1 }}` + `pathSpacing: 1` pour qu'il sorte au lieu de boucler.

---

## 6. Export Lottie / Bodymovin — contraintes vérifiées

Source : tableau "Supported Features" airbnb/lottie. Natif = Android, iOS (Core Animation / Main Thread), Windows.

| Fonction AE | Android | iOS CA | iOS MT | Windows | Web (SVG/Canvas/HTML) |
|---|---|---|---|---|---|
| **Expressions** | non | non | non | non | oui |
| **Merge Paths** (tous modes) | oui (KitKat+) | non | non | oui | **non** |
| Trim individually | oui | oui | oui | non | oui |
| Trim simultaneously | oui | non | oui | oui | oui |
| Mask Intersect | oui | oui | oui | non | **non** |
| Mask Feather / Lighten / Darken / Difference | non | non | non | non | non |
| Luma matte (et inverted) | non | non | non | non | incertain |
| Alpha inverted matte | oui | oui | oui | non | oui |
| Layer effects Fill / Stroke / Tint / Tritone | non | non | non | non | oui |
| Gaussian blur | oui (4.1+) | non | non | non | incertain |
| Drop shadow | oui (4.1+) | oui | oui | non | incertain |
| Auto-orient | non | non | non | non | oui |
| Repeater | oui | oui | non | oui | oui |
| Time remap / stretch | oui | oui | oui | non | oui |
| Text : range selector, text path, per-char 3D | non | non | non | non | oui |

Règles d'export :
- **Bake** toute expression (Convert Expression to Keyframes) — overshoot inclus. Même sur web, "oui" est partiel : lottie-web évalue les expressions en JS (sous-ensemble de l'API AE, coût CPU par frame) et les builds `lottie_light` ne les incluent pas ; un player dotLottie/ThorVG peut aussi différer. Bake = seul rendu garanti identique.
- **Pas de Merge Paths** si la cible inclut web ou iOS : construire la forme finale en path unique dans Illustrator, ou utiliser masks Add/Subtract.
- **Alpha matte, jamais luma** ; mask wipe (T2) = Alpha Matte sur un rectangle shape layer, pas Linear Wipe (effet non supporté).
- **Aucun effet AE** pour le web natif-compatible : pas de Wave Warp, Turbulent Displace, Glow, Particular, CC Particle. Les particules (T5) = rendu vidéo ou canvas/WebGL.
- Texte : **convertir en formes** (Create Shapes from Text) : glyphes/fonts non supportés sur Windows et glyphes non supportés sur iOS.
- Blur/shadow Android : appliqués par fill/stroke, pas par couche → ombres plus sombres aux recouvrements ; padder les precomps sinon clipping.
- iOS : le moteur Core Animation (défaut depuis Lottie 4.0) retombe automatiquement sur Main Thread s'il rencontre une fonction non supportée — tester sur device, pas seulement en preview.
- Preview obligatoire dans au moins 2 renderers (web + natif cible) avant livraison.

---

## 7. Son : sync sur la frame d'impact

- Le transitoire du SFX (attaque du "hit", "whoosh" qui se termine, piano stab) est posé **sur la frame du hit**, jamais avant.
- Seuils de détection ITU-R BT.1359-1 : désynchro détectable à **+45 ms (son en avance)** et **−125 ms (son en retard)** ; acceptable jusqu'à +90 / −185 ms. Conséquence à 25 fps : son en avance d'1 frame (40 ms) déjà limite, en retard de 1–2 frames (40–80 ms) imperceptible → si doute, **décaler le son de +1 frame vers l'arrière**, jamais vers l'avant.
- Whoosh de build : sa queue (fin de l'énergie) se termine sur le hit, donc le démarrer `durée_whoosh` avant.
- Marquer le hit par un **marker de composition** (nommé `HIT`) et caler le son en premier, puis l'animation dessus (si la musique existe, c'est le tempo qui fixe le hit : à 120 BPM, 1 temps = 500 ms = 12,5 frames @25 fps → préférer 30 fps (15 f/temps) ou 24 fps (12 f/temps) pour des temps entiers).

---

## 8. Accessibilité (prefers-reduced-motion, WCAG)

- `prefers-reduced-motion: reduce` (macOS/iOS "Réduire les animations", Windows "Effets d'animation" off, Android 9+ "Supprimer les animations") → **fondu 150–250 ms du logo final**, sans draw, sans scale, sans overshoot (convention : on garde un changement d'état, on supprime le déplacement).
- WCAG 2.2.2 (Pause, Stop, Hide) : une animation qui démarre seule, **dure plus de 5 s** et coexiste avec d'autres contenus doit pouvoir être mise en pause/arrêtée/cachée. Un logo reveal ≤ 5 s sur une page passe ; un logo en boucle infinie dans un header ne passe pas sans contrôle. Exception : animation de préchargement seule à l'écran.
- Pas de flash : logo stamp avec flash blanc plein écran → max 3 flashs/s (WCAG 2.3.1).
- Le SVG final reste accessible : `role="img"` + `<title>` avec le nom de la marque ; masquer les calques purement décoratifs (`aria-hidden="true"`).

---

## 9. Brand motion — définir principes et tokens

Un système de brand motion = **3 à 5 principes** chacun traduit en **une courbe + une durée + un comportement d'overshoot**. Un principe sans valeur numérique est un adjectif.

Gabarit :
```
Principe   : <verbe/adjectif>  — ce qu'il signifie pour la marque
Courbe     : cubic-bezier(…)   + équivalent AE (influences) + GSAP CustomEase
Durées     : xs/s/m/l en ms    (et en frames @25/30)
Overshoot  : 0 % | 3–5 % | 10 % | 15–20 %
Interdits  : ce que la marque ne fait jamais
```

Exemple (marque "précise, éditoriale") :
| Principe | Courbe | Durées | Overshoot | Usage logo |
|---|---|---|---|---|
| Tracé net | `0.76, 0, 0.24, 1` | 1200 ms | 0 | draw-on du symbole |
| Arrivée décisive | `0.16, 1, 0.3, 1` | 320 / 600 ms | 0 | fill, tagline |
| Retenue | — | hold ≥ 1200 ms | — | jamais de mouvement pendant le hold |
| Accent unique | `back.out(1.4)` | 400 ms | ~7 % | une seule fois par sting, sur le hit |

Tokens CSS :
```css
:root {
  --brand-ease-draw:   cubic-bezier(0.76, 0, 0.24, 1);
  --brand-ease-settle: cubic-bezier(0.16, 1, 0.3, 1);
  --brand-ease-hit:    cubic-bezier(0.34, 1.56, 0.64, 1);  /* easeOutBack ≈ 10 % */
  --brand-dur-fill: 320ms;  --brand-dur-draw: 1200ms;  --brand-dur-hold: 1200ms;
}
```
Le même quadruplet doit exister partout (AE via influences, GSAP via `CustomEase.create`, Motion via tableau `[x1,y1,x2,y2]`, CSS) : c'est ça la cohérence de marque, pas les "mêmes noms" d'ease (les easings Penner nommés diffèrent selon les outils).

---

### 9.1 Systèmes de référence (faits publiés)

| Studio / marque | Ce qui est documenté | Leçon applicable |
|---|---|---|
| ManvsMachine + BBC Creative, BBC One « Lens » (2022) | Une lentille en diagramme de Venn sert de composition, de transition et de marque ; 28 idents depuis une règle ; trois scènes tournées au même endroit en motion control | Une règle formelle dérivée du logo (cercle) génère tout le système → R8 |
| Pentagram (Marina Willer), MTV World Creative Studio | Logos en formes d'onde courtes qui s'étirent et s'égalisent sur les temps de la musique ; variantes digitale, analogique, combinée | Logo responsive piloté par une donnée (audio) → R7 |
| Koto, rebrand Animade (2020) | Le symbole infini redessiné en paire d'yeux ; dans le film de lancement, les deux yeux bougent indépendamment parmi les formes de marque puis se rejoignent pour former le logo | Le logo comme personnage, le reveal comme récit (séparation → réunion) |
| Collins, Dropbox | « Motion Signature » : style d'animation propre qui rend les éléments statiques reconnaissables en mouvement | Le mouvement fait partie de la charte, au même titre que la couleur |
| Dropbox brand site | 4 principes (Prioritize Simplicity, Deepen Understanding, Instant Feedback, Subtle Playfulness) et une courbe standard `cubic-bezier(0.65, 0, 0.45, 1)` | Principes + valeur numérique, pas des adjectifs seuls |

## 10. Anti-patterns

- **Fade + scale 0→100 générique** : aucun rapport avec la forme du logo ; la typologie doit naître de la géométrie (contour → draw, modules → assemble, cercle → morph).
- **Hit en dernière frame** : le spectateur ne voit jamais le logo au repos → hold ≥ 1 s.
- **Stroke + fill superposés après le reveal** : le logo "grossit" d'une demi-épaisseur de trait et les angles bavent.
- **Draw-on en linear** : vitesse constante = traceur, pas main. InOut fort obligatoire.
- **Glow / blur / particules dans un livrable Lottie mobile** : non rendu ou rendu différent par plateforme (§6).
- **Son en avance sur l'image** : perçu comme une erreur dès +45 ms.
- **Splash web > 1,5 s sans skip** : temps volé à l'utilisateur.

---

## Sources
- Dan Ebberts — Realistic Bounce and Overshoot : https://www.motionscript.com/articles/bounce-and-overshoot.html
- Animoplex — InertialBounce.jsx : https://gist.github.com/animoplex/aafd6a157282351c8dfeea385d969ef2
- After Effects Expression Reference — Interpolation : https://ae-expressions.docsforadobe.dev/general/interpolation/
- airbnb/lottie — Supported Features : https://raw.githubusercontent.com/airbnb/lottie/master/supported-features.md
- Lottie docs — Rendering (Trim Path) : https://lottiefiles.github.io/lottie-docs/rendering/
- GSAP DrawSVGPlugin : https://gsap.com/docs/v3/Plugins/DrawSVGPlugin/
- GSAP MorphSVGPlugin : https://gsap.com/docs/v3/Plugins/MorphSVGPlugin/
- GSAP CustomEase : https://gsap.com/docs/v3/Eases/CustomEase/ — Eases : https://gsap.com/docs/v3/Eases/
- GSAP 3.13 (plugins gratuits) : https://gsap.com/blog/3-13/
- Motion — SVG animation : https://motion.dev/docs/react-svg-animation
- MDN stroke-dashoffset : https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/stroke-dashoffset
- MDN prefers-reduced-motion : https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
- W3C WCAG 2.2 — Understanding Pause, Stop, Hide : https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
- Dropbox Brand — Motion : https://brand.dropbox.com/motion
- Pentagram — MTV World Creative Studio : https://www.pentagram.com/work/mtv-world-creative-studio
- It's Nice That — Koto rebrand Animade : https://www.itsnicethat.com/news/animade-rebrand-koto-graphic-design-220920
- Collins — Dropbox : https://wearecollins.com/work/dropbox
- Motion archive — BBC One Lens idents (ManvsMachine) : https://luckydumpling.github.io/motion-archive/entries/bbc-one-lens-idents-manvsmachine/
- GSAP Flip : https://gsap.com/docs/v3/Plugins/Flip/
- MDN mask-image : https://developer.mozilla.org/en-US/docs/Web/CSS/mask-image
- Remotion spring / interpolate : https://www.remotion.dev/docs/spring — https://www.remotion.dev/docs/interpolate
- ITU-R BT.1359-1 (sync audio/vidéo) : https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.1359-1-199811-I!!PDF-E.pdf
