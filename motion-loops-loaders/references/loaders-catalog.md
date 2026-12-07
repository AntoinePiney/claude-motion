# Catalogue loaders — specs exactes et code

Retour : [../SKILL.md](../SKILL.md)

---

## A. Spinner circulaire indeterminate Material

### A.1 Architecture d'origine (Material Web `_circular-progress.scss`)
Trois couches emboîtées, trois horloges :

| Couche | Animation | Durée | Ease | Keyframes |
|---|---|---|---|---|
| `.progress` (conteneur) | `linear-rotate` | `1333 × 360/306 = 1568.2ms` | `linear` | `to { rotate 360deg }` |
| `.spinner` | `rotate-arc` | `4 × 1333 = 5332ms` | `cubic-bezier(0.4,0,0.2,1)` | 135° tous les 12.5 % : 0, 135, 270 … 1080° à 100 % |
| `.left .circle` / `.right .circle` | `expand-arc` | `1333ms` | `cubic-bezier(0.4,0,0.2,1)` | 265° → 130° (50 %) → 265° |

- Chaque demi-cercle est un cercle à bordure (top + un côté colorés) clippé dans une moitié ; `.right` a `animation-delay: calc(-0.5 × 1333ms)`. Les deux demi-arcs combinés donnent un arc visible qui va de 10° à 270°.
- 1080° = 3 tours exacts sur 5332 ms → `rotate-arc` boucle seamless.
- Variante 4 couleurs : animation `four-color` sur 5332 ms, chaque couleur tenue 15 % du cycle, transition 10 %, retour couleur 1 à 100 %.
- Le 306 dans `360/306` rend la rotation linéaire légèrement plus lente qu'un tour par arc : la position de départ de l'arc dérive à chaque cycle (anti-répétition).

### A.2 Adaptation SVG mono-élément (dérivée, mêmes horloges)
Choix de dérivation : `pathLength="360"` → les unités de dash sont des degrés. Arc min 10°, max 280°, avance de la queue de 270° par arc (280 − 10). Sur 4 arcs l'offset cumulé vaut 1080° = 3 × 360 → seamless. Le max 280° (au lieu de 270°) est le prix d'une seule animation sans couche `rotate-arc` ; différence invisible à 48 px.

```html
<svg class="m-spinner" viewBox="0 0 48 48" width="48" height="48" role="progressbar" aria-label="Chargement">
  <circle cx="24" cy="24" r="20" pathLength="360" />
</svg>
```
```css
.m-spinner { animation: m-rotate 1568ms linear infinite; }
.m-spinner circle {
  fill: none; stroke: currentColor; stroke-width: 4; stroke-linecap: round;
  stroke-dasharray: 10 350;   /* somme = 360 : période du motif = périmètre */
  animation: m-arc 5332ms infinite both;
}
@keyframes m-rotate { to { transform: rotate(360deg); } }
@keyframes m-arc {
  0%     { stroke-dasharray: 10 350; stroke-dashoffset: 0;     animation-timing-function: cubic-bezier(0.4,0,0.2,1); }
  12.5%  { stroke-dasharray: 280 80; stroke-dashoffset: 0;     animation-timing-function: cubic-bezier(0.4,0,0.2,1); }
  25%    { stroke-dasharray: 10 350; stroke-dashoffset: -270;  animation-timing-function: cubic-bezier(0.4,0,0.2,1); }
  37.5%  { stroke-dasharray: 280 80; stroke-dashoffset: -270;  animation-timing-function: cubic-bezier(0.4,0,0.2,1); }
  50%    { stroke-dasharray: 10 350; stroke-dashoffset: -540;  animation-timing-function: cubic-bezier(0.4,0,0.2,1); }
  62.5%  { stroke-dasharray: 280 80; stroke-dashoffset: -540;  animation-timing-function: cubic-bezier(0.4,0,0.2,1); }
  75%    { stroke-dasharray: 10 350; stroke-dashoffset: -810;  animation-timing-function: cubic-bezier(0.4,0,0.2,1); }
  87.5%  { stroke-dasharray: 280 80; stroke-dashoffset: -810;  animation-timing-function: cubic-bezier(0.4,0,0.2,1); }
  100%   { stroke-dasharray: 10 350; stroke-dashoffset: -1080; }
}
@media (prefers-reduced-motion: reduce) {
  .m-spinner { animation: none; }
  .m-spinner circle { animation: m-fade 2s cubic-bezier(0.37,0,0.63,1) infinite; stroke-dasharray: 270 90; }
  @keyframes m-fade { 50% { opacity: .35; } }
}
```
Lecture : 0→12.5 % la tête avance (grow, queue fixe), 12.5→25 % la queue rattrape (shrink, tête fixe). Chaque phase dure 666.5 ms, donc grow + shrink = 1333 ms = ARCTIME.
Pourquoi `dasharray` somme 360 : `stroke-dashoffset` boucle modulo la période du motif ; si la période ≠ périmètre, −1080 ≠ 0 visuellement et la boucle saute.

### A.3 Version GSAP (même logique, un seul tween par propriété)
```js
const c = document.querySelector(".m-spinner circle");
// attr lit l'ATTRIBUT, pas le CSS : poser l'état initial en attributs (et retirer les animations CSS m-arc / m-rotate)
gsap.set(c, { attr: { "stroke-dasharray": "10 350", "stroke-dashoffset": 0 } });
gsap.to(".m-spinner", { rotation: 360, duration: 1.5682, ease: "none", repeat: -1, transformOrigin: "50% 50%" });
const tl = gsap.timeline({ repeat: -1, defaults: { duration: 0.6665, ease: "power1.inOut" } });
for (let k = 0; k < 4; k++) {
  tl.to(c, { attr: { "stroke-dasharray": "280 80" } })
    .to(c, { attr: { "stroke-dasharray": "10 350", "stroke-dashoffset": -270 * (k + 1) } });
}
// power1.inOut ≈ courbe symétrique ; pour la courbe exacte (0.4,0,0.2,1) :
// import { CustomEase } from "gsap/CustomEase"; gsap.registerPlugin(CustomEase);
// CustomEase.create("std", "0.4,0,0.2,1") puis defaults.ease = "std"
// Au repeat, l'offset repasse de -1080 à 0 : invisible car le motif fait 360 (cf. A.2).
```

---

## B. Linear progress indeterminate Material Web (valeurs source)

Source : `@material/web@2.4.1/progress/internal/_linear-progress.scss` (valeurs héritées de MDC). Durée `2s`, `linear` au niveau de l'animation, courbes par segment. Variante 4 couleurs : translate/scale restent à 2 s, seule l'animation `four-color` dure 4 s. Deux barres, chacune = wrapper translaté + barre interne scalée. RTL : `transform: scale(-1)` sur l'hôte.
- Départ : barre primaire `inset-inline-start: -145.167%`, secondaire `-54.8889%`.

| Keyframes | % | transform | timing-function vers le segment suivant |
|---|---|---|---|
| primary-translate | 0 | translateX(0) | — |
| | 20 | translateX(0) | cubic-bezier(0.5, 0, 0.701732, 0.495819) |
| | 59.15 | translateX(83.6714%) | cubic-bezier(0.302435, 0.381352, 0.55, 0.956352) |
| | 100 | translateX(200.611%) | |
| primary-scale | 0 | scaleX(0.08) | — |
| | 36.65 | scaleX(0.08) | cubic-bezier(0.334731, 0.12482, 0.785844, 1) |
| | 69.15 | scaleX(0.661479) | cubic-bezier(0.06, 0.11, 0.6, 1) |
| | 100 | scaleX(0.08) | |
| secondary-translate | 0 | translateX(0) | cubic-bezier(0.15, 0, 0.515058, 0.409685) |
| | 25 | translateX(37.6519%) | cubic-bezier(0.31033, 0.284058, 0.8, 0.733712) |
| | 48.35 | translateX(84.3862%) | cubic-bezier(0.4, 0.627035, 0.6, 0.902026) |
| | 100 | translateX(160.278%) | |
| secondary-scale | 0 | scaleX(0.08) | cubic-bezier(0.205028, 0.057051, 0.57661, 0.453971) |
| | 19.15 | scaleX(0.457104) | cubic-bezier(0.152313, 0.196432, 0.648374, 1.00432) |
| | 44.15 | scaleX(0.72796) | cubic-bezier(0.257759, -0.003163, 0.211762, 1.38179) |
| | 100 | scaleX(0.08) | |

Ces beziers sont des fits de courbes de vitesse (d'où les 6 décimales) : les recopier tels quels, ne pas "arrondir au propre".

```css
.lp { position: relative; height: 4px; overflow: hidden; background: color-mix(in srgb, currentColor 24%, transparent); }
.lp .bar { position: absolute; inset: 0; animation: 2s linear infinite; }
.lp .bar > i { position: absolute; inset: 0; background: currentColor; animation: 2s linear infinite; }
.lp .p { inset-inline-start: -145.167%; animation-name: p-tr; }
.lp .p > i { animation-name: p-sc; }
.lp .s { inset-inline-start: -54.8889%; animation-name: s-tr; }
.lp .s > i { animation-name: s-sc; }
/* animation-timing-function se place dans le keyframe de DÉPART du segment */
@keyframes p-tr {
  0%     { transform: translateX(0); }
  20%    { transform: translateX(0); animation-timing-function: cubic-bezier(0.5, 0, 0.701732, 0.495819); }
  59.15% { transform: translateX(83.6714%); animation-timing-function: cubic-bezier(0.302435, 0.381352, 0.55, 0.956352); }
  100%   { transform: translateX(200.611%); }
}
@keyframes p-sc {
  0%     { transform: scaleX(0.08); }
  36.65% { transform: scaleX(0.08); animation-timing-function: cubic-bezier(0.334731, 0.12482, 0.785844, 1); }
  69.15% { transform: scaleX(0.661479); animation-timing-function: cubic-bezier(0.06, 0.11, 0.6, 1); }
  100%   { transform: scaleX(0.08); }
}
@keyframes s-tr {
  0%     { transform: translateX(0); animation-timing-function: cubic-bezier(0.15, 0, 0.515058, 0.409685); }
  25%    { transform: translateX(37.6519%); animation-timing-function: cubic-bezier(0.31033, 0.284058, 0.8, 0.733712); }
  48.35% { transform: translateX(84.3862%); animation-timing-function: cubic-bezier(0.4, 0.627035, 0.6, 0.902026); }
  100%   { transform: translateX(160.278%); }
}
@keyframes s-sc {
  0%     { transform: scaleX(0.08); animation-timing-function: cubic-bezier(0.205028, 0.057051, 0.57661, 0.453971); }
  19.15% { transform: scaleX(0.457104); animation-timing-function: cubic-bezier(0.152313, 0.196432, 0.648374, 1.00432); }
  44.15% { transform: scaleX(0.72796); animation-timing-function: cubic-bezier(0.257759, -0.003163, 0.211762, 1.38179); }
  100%   { transform: scaleX(0.08); }
}
```
```html
<div class="lp" role="progressbar" aria-label="Chargement"><div class="bar p"><i></i></div><div class="bar s"><i></i></div></div>
```
Determinate (source Material Web) : `transform: scaleX(v)` + `transform-origin: left`, `transition: transform 250ms cubic-bezier(0.4, 0, 0.6, 1)`.

---

## C. Dot / bar loaders (déphasage)

Formule générale : élément i sur n, période T → `delay_i = -T · i / n` (CSS) ⇔ `φ_i = 2π·i/n`.

| Variante | n | T | Propriété | Keyframes | Ease |
|---|---|---|---|---|---|
| Typing dots | 3 | 1200 ms | translateY + opacity | 0/100 % : 0, .4 ; 30 % : −4px, 1 ; 60 % : 0, .4 | sine (0.37,0,0.63,1) |
| Pulse dots | 3 | 1200 ms | scale + opacity | 0.6/.4 ↔ 1/1 | sine |
| Orbit dots | 8 | 1000 ms | opacity seule, positions fixes sur cercle (rotate(i·45deg)) | 1 → .15 | linear |
| Equalizer | 4–5 | 1000 ms | scaleY, origin bas | 0.3 ↔ 1 | sine, alternate |

Toutes ces durées sont des conventions craft (non normées). Les ratios, eux, sont fixés par la formule.

```css
/* Orbit 8 points : style "iOS activity" (opacité qui tourne, éléments fixes) */
.orbit { position: relative; width: 24px; height: 24px; --T: 1000ms; }
.orbit i {
  position: absolute; left: 11px; top: 0; width: 2px; height: 7px; border-radius: 1px; background: currentColor;
  transform-origin: 1px 12px; transform: rotate(calc(var(--i) * 45deg));
  animation: orbit var(--T) linear infinite; animation-delay: calc(var(--T) * (var(--i) - 8) / 8);
}
@keyframes orbit { from { opacity: 1; } to { opacity: .15; } }
/* <i style="--i:0"> … <i style="--i:7"> */
```
`(i − 8)/8` : délai négatif et croissant avec i, l'élément le plus récent est le plus opaque → rotation horaire perçue sans rien faire tourner.

---

## D. Skeleton

```css
.sk { position: relative; overflow: hidden; background: #e8e6e1; border-radius: 6px; }
.sk::after {
  content: ""; position: absolute; inset: 0; translate: -100% 0;
  background: linear-gradient(90deg, transparent, rgb(255 255 255 / .45), transparent);
  animation: shimmer 1.6s linear infinite;
}
@keyframes shimmer { to { translate: 100% 0; } }
@media (prefers-reduced-motion: reduce) {
  .sk::after { animation: none; display: none; }
  .sk { animation: sk-pulse 2s cubic-bezier(0.37,0,0.63,1) infinite alternate; }
  @keyframes sk-pulse { to { opacity: .6; } }
}
```
Règles :
- Dimensions = celles du contenu final (hauteur de ligne × nb de lignes, ratio d'image) pour CLS ≤ 0.1 (web.dev).
- Shimmer synchronisé entre blocs : avec `translate: -100% → 100%`, la vague parcourt la largeur de CHAQUE bloc en 1.6 s, donc une ligne de 80 px et une carte de 600 px ont des vitesses différentes (effet désordonné). Pour une seule vague cohérente, animer un gradient dimensionné sur le viewport :
  `.sk { background: linear-gradient(90deg, #e8e6e1 40%, #f4f3f0 50%, #e8e6e1 60%) 0 0 / 200vw 100%; animation: sk-wave 1.6s linear infinite; }`
  `@keyframes sk-wave { from { background-position: 100vw 0 } to { background-position: -100vw 0 } }`
  (même vitesse en px/s pour tous les blocs ; la phase reste relative à la boîte de chaque bloc, donc des blocs alignés verticalement à la même abscisse ont une vague parfaitement alignée). `background-attachment: fixed` est ignoré sur iOS Safari : ne pas s'en servir pour ça.
- Direction : sens de lecture (gauche → droite en LTR, inverser en RTL).
- Remplacement : cross-fade 150–250 ms skeleton → contenu (convention), pas de slide.

---

## E. Marquee seamless

```css
.marquee { overflow: hidden; }
.marquee__track { display: flex; width: max-content; animation: marquee 30s linear infinite; }
@keyframes marquee { to { transform: translateX(-50%); } }
.marquee:hover .marquee__track { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) { .marquee__track { animation: none; } }
```
- Contenu dupliqué exactement ×2 dans la piste (le 2e en `aria-hidden="true"`), −50 % = largeur d'une copie → raccord exact.
- Le `gap` doit aussi exister après le dernier élément de chaque copie (padding-right = gap), sinon le raccord a un espace manquant.
- Vitesse constante en px/s (ex. 40–80 px/s, convention) : durée = largeur d'une copie / vitesse, à calculer en JS si le contenu varie.
- WCAG 2.2.2 : défile > 5 s en parallèle d'autres contenus → mécanisme de pause requis (hover ne suffit pas au clavier/tactile : prévoir un bouton).

---

## F. Checklist export de boucle

1. Lister toutes les périodes (rotation, pulse, couleur, wiggle) en frames. Durée = PPCM.
2. Chaque sinus : `f = k/T`. Chaque wiggle : crossfade (SKILL §2) ou `seedRandom` + `loopOutDuration`.
3. Rendre `0 … N−1`, pas N.
4. GIF : 25 ou 50 fps (délais entiers en cs, jamais < 2 cs : les navigateurs ramènent 0–1 cs à 10 cs), palette 2 passes, `-loop 0`.
5. Vérifier le raccord : lire la boucle 3 fois d'affilée en fullscreen, regarder un seul point de l'image.
6. Lottie : markers `loop` avec `tm`/`dr` exacts, segment testé avec `loop: true` isolé.
7. Vitesse au raccord : Speed Graph AE (ou dérivée de la courbe) identique en première et dernière frame ; sinon hoquet même si les positions coïncident.
8. Bruit / random : uniquement échantillonné sur un cercle (SKILL §1.4) ou `seedRandom` + crossfade ; jamais `random()` libre dans un export.
9. Première frame composée et lisible (vignette GIF / poster MP4).
10. Poids : GIF > 3-5 Mo → passer en MP4/WebM `<video autoplay muted loop playsinline>` **[craft]**.
