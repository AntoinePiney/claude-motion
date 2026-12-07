---
name: motion-style-swiss-kinetic
description: Style motion Swiss / Bauhaus / géométrique cinétique — mouvement contraint à une grille (snap au module), formes primaires, courbes inOut strictes, timing quantifié sur BPM (120 bpm = 500 ms, croches/doubles), staggers mathématiques (index, Manhattan, centre), rotations par 90°/45°, reveal par cellule, color block wipes, grid wipes, tile transitions, Truchet rotation systems, modular type, type fill stretch, Flip re-grid, constraint-based variation, generative grids, colour block cuts sans flicker, systèmes répétition/variation, kinetic poster loops. Recettes CSS, GSAP 3, Motion for React, p5.js, expressions After Effects (Math.round(value/grid)*grid, posterizeTime). Utiliser dès qu'on demande une anim "suisse", "Bauhaus", "International Typographic Style", "grid motion", "poster animé", "kinetic poster", "motion géométrique", "beat sync", "anim sur le tempo", ou qu'un motion doit paraître rigoureux, modulaire, typographique.
---

![cover](cover.svg)

# Swiss Kinetic — mouvement sur grille, temps sur grille

Principe unique : **l'espace et le temps sont quantifiés**. Une position vaut `n × module`, un instant vaut `n × subdivision de beat`, un angle vaut `n × 90°` (ou 45°). Tout ce qui n'est pas sur la grille est une erreur visible. Patterns de base SW-01 à SW-18 : [references/patterns.md](references/patterns.md). Effets signature avec code complet (Truchet rotation field, tile transition, grid wipe, modular letters, type fill stretch, Flip re-grid, constraint variation, colour block cuts...) : [references/effects.md](references/effects.md).

## 0. Principes pro

Chiffres = conventions de métier dérivées du BPM et du module, sauf mention.

1. **Le système avant la composition.** Écrire d'abord les règles (module, cols, BPM, palette, angles permis, 3–5 comportements), puis générer. Pourquoi : c'est la définition du design comme programme (Gerstner) et la méthode des studios d'identité cinétique ; une composition à la main ne se décline pas.
2. **Une variable à la fois.** Par mesure, ne faire varier qu'un paramètre (position OU rotation OU couleur OU échelle). Pourquoi : la rigueur se lit dans la répétition ; deux variables simultanées = bruit.
3. **Hold ≥ move.** Le mouvement occupe ≤ 1/2 de sa subdivision (ratio par défaut 1/2–1/2). Pourquoi : c'est l'arrêt qui révèle la grille ; un mouvement continu la dissout.
4. **Durée = distance quantifiée.** 1 module → 1 double ; 2–3 modules → 1 croche ; ≥ 4 → 1 noire (§3). Jamais de durée "à l'œil".
5. **Départs sur la grille temporelle.** Tout `start` est un multiple de E16 ; tester dans la timeline. Pourquoi : avec du son, un départ hors grille se voit et s'entend comme un flottement.
6. **Contraste d'échelle franc.** Rapports d'au moins 1:3 entre grand et petit (type modulaire : 1, 2, 3, 5, 8 modules). Pourquoi : la typographie suisse joue sur l'écart, pas sur la nuance ; 1:1.2 se lit comme une erreur.
7. **3 couleurs max + noir/blanc, mapping fixe.** Une couleur = un rôle (structure, accent, texte). Pourquoi : la couleur est un code ; si elle change de rôle, le système se lit comme décoratif.
8. **La grille coupe, elle ne dissout pas.** Masque par cellule, `steps()`, hard cut ; jamais fade ou blur (sauf reduced motion).
9. **Silence structurel.** Au moins 1 mesure sur 4 (ou 1 temps sur 4) sans événement. Pourquoi : sans respiration, il n'y a pas de rythme, seulement de l'agitation.
10. **Boucle exacte.** N mesures entières, état final = état initial, durée verrouillée (`tl.set({}, {}, N*BAR)`).
11. **Variation contrainte, reproductible.** Le hasard ne choisit que parmi des valeurs autorisées (angles 0/90/180/270, tailles 1/2/4 modules) et il est seedé. Pourquoi : un client demande "la même, mais..." ; sans seed, impossible.

## 1. Repères historiques (détail)

- **Josef Müller-Brockmann** (1914–1996). Premier poster pour la Tonhalle de Zurich en 1950, série dite "Musica Viva". Il traduit visuellement "le système mathématique de la musique" : échelle, rythme, répétition. Typo favorite : Akzidenz-Grotesk. Co-fondateur de la revue *Neue Grafik* (1958) avec Hans Neuburg, Richard Paul Lohse, Carlo Vivarelli. *Grid Systems in Graphic Design* (1981, Niggli) : grilles de 8 à 32 champs.
  → Traduction motion : grille modulaire explicite, mouvements de blocs le long des colonnes, rythme = tempo musical réel.
  Le poster "musica viva" analysé dans *Grid Systems* repose sur une grille de 4,5 champs de large × 4 de haut, mots en croix, lettres de "musica" espacées irrégulièrement pour créer un rythme.
- **Karl Gerstner**, *Designing Programmes* (1964) : le design comme **programme** (éléments déterminants + règles de combinaison), pas comme composition unique. Exemple canonique : la "grille mobile" du magazine *Capital* sur une unité de base de 10 pt. → C'est exactement ce qu'est un stagger paramétrique : une règle, des paramètres, N sorties.
- **Bauhaus** : fondé par Gropius à Weimar le 1er avril 1919, Dessau 1925–1932, Berlin 1932–1933, fermé en 1933. Kandinsky (faculté 1922) : questionnaire de 1923 associant **jaune = triangle, rouge = carré, bleu = cercle**. Moholy-Nagy reprend le Vorkurs en 1923. Schlemmer dirige l'atelier théâtre.
  → Traduction motion : 3 formes primaires, 3 couleurs primaires + noir/blanc, mapping forme↔couleur fixe dans un même système.
- Ne pas confondre avec **De Stijl** (Mondrian, van Doesburg) : subdivisions asymétriques à lignes noires épaisses. Utilisable mais nommer correctement.

## 2. Tokens

### Espace
| Token | Valeur | Règle |
|---|---|---|
| `--cols` | 4, 6, 8, 12 | Diviseurs multiples = plus de compositions possibles. 12 se divise par 2/3/4/6. |
| `--module` | `(largeur − marges − (cols−1)×gutter) / cols` | Toujours calculé, jamais arrondi à l'œil. |
| `--gutter` | 0 ou module/4 | Gutter 0 = blocs qui se touchent (color block). |
| `--baseline` | ex. 8 px | Déplacements verticaux de texte en multiples. |
| Angles | 90° (défaut), 45° (variation), 180° (flip) | 30°/60° uniquement si grille triangulaire. |

### Temps (dérivé du BPM, `beat = 60000 / BPM` ms)
| BPM | Noire (beat) | Croche 1/8 | Double 1/16 | Mesure 4/4 | Boucle 4 mesures |
|---|---|---|---|---|---|
| 90 | 666,7 ms | 333,3 | 166,7 | 2667 | 10 667 |
| 100 | 600 | 300 | 150 | 2400 | 9600 |
| **120** | **500** | **250** | **125** | **2000** | **8000** |
| 125 | 480 | 240 | 120 | 1920 | 7680 |
| 128 | 468,75 | 234,4 | 117,2 | 1875 | 7500 |
| 140 | 428,6 | 214,3 | 107,1 | 1714 | 6857 |

### Frames par beat (`fps × 60 / BPM`) — choisir un couple qui tombe entier
| fps | BPM → frames/beat entières |
|---|---|
| 24 | 90→16, 96→15, 120→12, 144→10 |
| 25 | 100→15, 125→12, 150→10 (120 bpm = 12,5 : **à éviter**) |
| 30 | 90→20, 100→18, 120→15, 150→12 |
| 60 | 100→36, 120→30, 150→24 |

Si la vidéo est en 25 fps (PAL), passer à 125 bpm plutôt que de garder 120.

### Courbes (strictement symétriques)
| Token | cubic-bezier | GSAP | Usage |
|---|---|---|---|
| `--ease-grid` (signature) | `0.76, 0, 0.24, 1` (easeInOutQuart) | `power3.inOut` | Défaut : bloc qui glisse d'une cellule. |
| `--ease-grid-soft` | `0.65, 0, 0.35, 1` (easeInOutCubic) | `power2.inOut` | Grands déplacements (> 3 modules), texte long. |
| `--ease-grid-hard` | `0.87, 0, 0.13, 1` (easeInOutExpo) | `expo.inOut` | Snap sec, wipes plein écran, rotations 90°. |
| `--ease-step` | `steps(n, jump-none)` ou `steps(n, end)` | `"steps(n)"` | Saut de module à module sans interpolation. |

Valeurs bezier : easings.net. Les noms GSAP (power2 = cubic, power3 = quart) sont des formes polynomiales exactes ; le bezier en est une approximation.

**Pourquoi inOut** : un objet qui part d'une cellule et s'arrête dans une autre a deux points d'appui ; une courbe symétrique (vitesse en cloche) rend les deux arrêts aussi nets. Un `out` seul (décélération) raconte "arrivée depuis l'extérieur" : c'est un langage UI, pas poster.

### Ratio move / hold (convention de métier)
Le mouvement n'occupe **qu'une fraction** de la subdivision, le reste est tenu immobile. C'est le hold qui fait lire la grille.
| Ratio | 120 bpm, unité = noire | Caractère |
|---|---|---|
| 1/4 move – 3/4 hold | 125 ms move, 375 hold | Staccato, très "clic" |
| **1/2 – 1/2** (défaut) | 250 move, 250 hold | Métronomique |
| 3/4 – 1/4 | 375 move, 125 hold | Legato, presque continu |

## 3. Règles de décision

- **Si** contenu = typo seule → patterns Type Block Slide, Line Cell Reveal, Baseline Step (voir catalogue). Mouvement sur la baseline ou le module, jamais d'interpolation sub-pixel visible en fin de course.
- **Si** > 20 éléments sur grille → stagger 2D (GSAP `grid`) depuis `"center"` ou un coin, `amount` = 1 ou 2 mesures, jamais `each` fixe (le total exploserait).
- **Si** la vidéo a une piste son → BPM = BPM réel du morceau ; sinon 120 bpm (valeurs rondes à 24/30/60 fps).
- **Si** déplacement ≤ 1 module → `--ease-grid-hard`, durée = 1 double (125 ms @120). **Si** 2–3 modules → `--ease-grid`, 1 croche (250 ms). **Si** ≥ 4 modules ou plein écran → `--ease-grid-soft`, 1 noire (500 ms). (Convention : durée croît avec la distance, quantifiée.)
- **Si** rotation → uniquement en incréments `+=90` / `+=45` ; une forme qui tourne de 90° tient au moins 1 beat avant la suivante.
- **Si** plusieurs couches → la couche "structure" (fonds, blocs couleur) bouge sur les temps forts (1 et 3), la couche "texte" sur les contre-temps (croches impaires). Écriture en call/response.
- **Si** boucle → durée totale = N mesures entières (2 ou 4), dernier état = premier état ; vérifier avec `progress(0)` == `progress(1)`.
- **Si** l'élément sort de la grille (overflow) → le masquer par cellule (`overflow:hidden` sur la cellule) plutôt que fade : la grille coupe, elle ne dissout pas.
- **Si** on hésite entre opacity et masque → masque. Fade = 0 dans ce style, sauf fallback reduced-motion.

## 4. Staggers mathématiques

Distances possibles (cellule `(c, r)`, origine `(c0, r0)`) :
| Mode | Formule délai | Forme de l'onde |
|---|---|---|
| Linéaire index | `i × u` | balayage lecture (gauche→droite, haut→bas) |
| Colonne | `c × u` | rideau vertical |
| Diagonale | `(c + r) × u` | onde à 45° (Manhattan depuis le coin) |
| Manhattan centre | `(|c−c0| + |r−r0|) × u` | losange qui s'ouvre |
| Chebyshev centre | `max(|c−c0|, |r−r0|) × u` | carrés concentriques (le plus "suisse") |
| Euclidienne | `√((c−c0)² + (r−r0)²) × u` | cercle — c'est ce que fait GSAP `grid` + `from` |
| Damier | `((c + r) % 2) × 2u` | deux temps alternés |
| Modulo k | `(i % k) × u` | k phases répétées |

`u` = une subdivision (125 ms @120 bpm). Quantifier ensuite : `delay = Math.round(d / u) * u` pour que chaque départ tombe sur une double croche.

**Rythmes euclidiens** pour la variation : répartir k événements sur n pas de façon maximalement régulière, ex. E(3,8) = `x..x..x.` → 3 blocs bougent sur 8 doubles. `const hit = (i,k,n) => (i*k) % n < k` (variante "Bresenham" ; même ensemble de motifs que l'algorithme de Bjorklund à une rotation près). Vérif : E(3,8) → i = 0, 3, 6 ; E(5,8) → `x.x.xx.x` (rotation du cinquillo `x.xx.xx.`).

## 5. Recettes

### CSS — grille, BPM, stagger quantifié
```css
:root{
  --bpm: 120;
  --beat: calc(60000ms / var(--bpm));     /* 500ms */
  --e8: calc(var(--beat) / 2);            /* 250ms */
  --e16: calc(var(--beat) / 4);           /* 125ms */
  --bar: calc(var(--beat) * 4);           /* 2000ms */
  --ease-grid: cubic-bezier(.76,0,.24,1);
  --ease-grid-hard: cubic-bezier(.87,0,.13,1);
  --m: 80px;                               /* module */
}
.cell{ /* --c, --r posés en inline style ou via :nth-child */
  --d: calc((max(var(--c) - 2, 2 - var(--c)) + max(var(--r) - 2, 2 - var(--r))) * var(--e16)); /* Manhattan depuis (2,2) */
  animation: cell-in var(--e8) var(--ease-grid) var(--d) both;
  overflow: hidden;
}
@keyframes cell-in{ from{ clip-path: inset(0 100% 0 0) } to{ clip-path: inset(0 0 0 0) } }

/* Saut de module en module, 4 cases en 1 mesure, sans interpolation */
.stepper{ animation: walk var(--bar) steps(4, jump-none) infinite; }
@keyframes walk{ from{ translate: 0 } to{ translate: calc(var(--m) * 3) } }
/* steps(4, jump-none) : 4 paliers 0,1,2,3 modules, premier et dernier tenus. */

/* Quart de tour avec hold : 1/2 move, 1/2 hold, 4 temps = 360° */
.quarter{ animation: q var(--bar) infinite; }
@keyframes q{
  0%  { rotate: 0deg;   animation-timing-function: var(--ease-grid-hard) }
  12.5%{ rotate: 90deg }  25% { rotate: 90deg;  animation-timing-function: var(--ease-grid-hard) }
  37.5%{ rotate: 180deg } 50% { rotate: 180deg; animation-timing-function: var(--ease-grid-hard) }
  62.5%{ rotate: 270deg } 75% { rotate: 270deg; animation-timing-function: var(--ease-grid-hard) }
  87.5%{ rotate: 360deg } 100%{ rotate: 360deg }
}
```
Note : `animation-timing-function` dans un keyframe s'applique au segment qui démarre à ce keyframe. `steps()` : MDN, `jump-none` exige n > 1.

### GSAP 3 — timeline sur grille de beats
```js
import { gsap } from "gsap";                     // GSAP 3.13+, aucun plugin requis ici

const BPM = 120, BEAT = 60 / BPM, E8 = BEAT / 2, E16 = BEAT / 4, BAR = BEAT * 4;
const M = 80;                                    // module px
const snapM = gsap.utils.snap(M);                // snap(80)(97) -> 80
const q = t => Math.round(t / E16) * E16;        // quantise un temps sur la double

gsap.defaults({ ease: "power3.inOut", duration: E8 });

const tl = gsap.timeline({ repeat: -1, defaults: { ease: "power3.inOut" } });

// 1) Reveal de 6x8 cellules (6 rangées, 8 colonnes), onde euclidienne depuis le centre, 1 mesure au total
tl.from(".cell", {
  scaleX: 0, transformOrigin: "0% 50%", duration: E8,
  stagger: { grid: [6, 8], from: "center", amount: BAR - E8 }   // GSAP: grid = [rows, cols]
}, 0);
// Variante strictement quantifiée (carrés concentriques Chebyshev, départs sur la double) :
// stagger: (i) => (Math.max(Math.abs(i % 8 - 3.5), Math.abs(Math.floor(i / 8) - 2.5)) - 0.5) * E8
// -> anneaux 0..3, départs à 0 / 250 / 500 / 750 ms @120 bpm. La fonction renvoie le délai TOTAL depuis le début.


// 2) Blocs : déplacement de n modules, position quantifiée, sur les temps forts
tl.to(".block", {
  x: (i) => snapM((i % 3 + 1) * M),              // function-based value
  duration: E8, ease: "expo.inOut",
  stagger: (i) => q(i * E16 * 1.5)               // délai quantifié
}, BAR);                                         // temps 1 de la mesure 2

// 3) Quarts de tour sur chaque beat de la mesure 3
for (let b = 0; b < 4; b++) tl.to(".shape", { rotation: "+=90", duration: E16 * 2, ease: "expo.inOut" }, BAR * 2 + b * BEAT);

// 4) Retour à l'état initial en mesure 4 => boucle de 4 mesures = 8 s à 120 bpm
tl.to(".block", { x: 0, duration: E8 }, BAR * 3);
tl.set({}, {}, BAR * 4);                         // verrouille la durée exacte

// Snap pendant un drag / tween libre
gsap.to(".free", { x: 523, modifiers: { x: gsap.utils.unitize(snapM, "px") } });
```
Stagger avancé GSAP : `each` (écart entre départs) OU `amount` (total réparti), `from` = index | `"start"|"center"|"edges"|"random"|"end"` | `[0.5,0.5]` en grille, `grid: [rows, cols] | "auto"`, fonction `(index, target, list) => délai total`, `axis: "x"|"y"`, `ease` (distribution des départs). `grid:"auto"` est calculé une fois : reconstruire au resize.

### Motion for React
```jsx
import { motion, stagger } from "motion/react";
const BEAT = 0.5, E16 = BEAT / 4;
const gridEase = [0.76, 0, 0.24, 1];

const parent = { show: { transition: { delayChildren: stagger(E16, { from: "center", grid: [8, 6] }) } } };
// Motion: grid = [columns, rows] (doc motion.dev), inverse de GSAP [rows, cols]. from: "first"|"center"|"last"|"edges"|"random"|index (pas "start"/"end")
// delayChildren: stagger(...) remplace staggerChildren (Motion 12+).
const cell = {
  hidden: { clipPath: "inset(0 100% 0 0)" },
  show:   { clipPath: "inset(0 0% 0 0)", transition: { duration: BEAT / 2, ease: gridEase } },
};
export const Grid = ({ items }) => (
  <motion.div className="grid" variants={parent} initial="hidden" animate="show">
    {items.map(k => <motion.div key={k} className="cell" variants={cell} />)}
  </motion.div>
);
```

### p5.js — kinetic poster quantifié (horloge = millis, pas frameCount)
```js
const BPM = 120, BEAT = 60000 / BPM, COLS = 6, ROWS = 8;
let M;
const ease = t => t < .5 ? 8*t**4 : 1 - (-2*t + 2)**4 / 2;   // easeInOutQuart exact
function setup(){ createCanvas(600, 800); M = width / COLS; rectMode(CORNER); noStroke(); }
function draw(){
  background(240, 236, 228);
  const beats = millis() / BEAT, n = floor(beats), f = beats - n;
  const p = ease(constrain(f / 0.5, 0, 1));             // move 1/2 beat, hold 1/2
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++){
    const d = abs(c - 2.5) + abs(r - 3.5);                // Manhattan depuis le centre
    const k = (n + floor(d)) % 4;                         // phase par anneau
    push(); translate(c*M + M/2, r*M + M/2);
    rotate(HALF_PI * (k + (floor(d) % 2 ? p : 0)));       // quart de tour sur anneaux impairs
    fill(k === 0 ? color(225, 40, 30) : 20);
    rect(-M/2, -M/2, M/2, M);                             // demi-cellule : la rotation devient lisible
    pop();
  }
}
```
`frameCount` compte les frames dessinées : dépend du framerate réel, donc dérive par rapport à la musique. Utiliser `millis()` pour la synchro BPM ; `frameCount` seulement pour un export frame par frame.

### After Effects — expressions
```js
// Snap position à la grille (sur Position)
g = 80; [Math.round(value[0]/g)*g, Math.round(value[1]/g)*g];

// Rotation en quarts de tour sur le beat, move 1/2 beat, hold 1/2
bpm = 120; b = 60/bpm;
n = Math.floor(time/b); f = (time % b)/b;
n*90 + ease(f, 0, 0.5, 0, 90);          // ease(t, tMin, tMax, v1, v2)

// Délai par index de calque (stagger quantifié sur la double croche)
bpm = 120; s = 60/bpm/4;
d = (index-1)*s;
linear(time, d, d + 2*s, 0, 100);       // ex. sur Échelle X ou un Slider de reveal

// Saccade "image par image" : figer l'évaluation au rythme des doubles
posterizeTime(120/60*4);                // 8 évaluations/s à 120 bpm ; 1re ligne, donc BPM en littéral
value;

// Keyframes ordinaires mais lus seulement sur la grille de doubles (hold entre deux)
bpm = 120; s = 60/bpm/4;
valueAtTime(Math.floor(time/s)*s);
```
`posterizeTime(updatesPerSecond)` force la propriété à s'évaluer moins souvent que la compo. Keyframes manuels (vitesse 0 aux deux bouts) : influence = x1 du bezier. Quart inOut `0.76,0,0.24,1` → **76 %** sortie et entrée ; Expo inOut `0.87,0,0.13,1` → **87 %** ; Cubic → **65 %**. Easy Ease par défaut = 33,33 % : trop mou pour ce style.

## 6. Faire / ne pas faire

| Faire | Ne pas faire | Pourquoi |
|---|---|---|
| Courbes inOut strictes (quart, expo, cubic) | Spring, overshoot, bounce | Dépasse la cellule cible : casse la promesse "tout est sur la grille" |
| inOut sur un déplacement cellule → cellule | `ease-out` seul | Asymétrie lue comme "UI qui entre", pas comme mécanique |
| Délais multiples de E16 (`q(t)`) | `stagger: 0.07` | Départs entre les doubles : flou visible et audible |
| Rotations par 90° / 45° | Angles libres (17°, 33°) | Les bords quittent les axes de la grille |
| Masque par cellule, `steps()` | Fade + blur pour révéler | Le style coupe, il ne dissout pas ; blur = glassmorphism |
| 3 couleurs + noir/blanc, rôles fixes | Palette étendue, couleurs qui changent de rôle | Perte du code couleur |
| Couches en call/response, temps vides | Tout bouge en même temps | Aucune hiérarchie rythmique |
| Rebuild de `grid:"auto"` au resize | Grille calculée une fois | L'onde part du mauvais centre |
| 125 bpm en 25 fps, 120 bpm en 24/30/60 | 120 bpm en 25 fps | 12.5 frames/beat : un beat sur deux décalé d'une demi-frame |
| Inversions pleine surface ≤ 2/s | Strobe de color blocks à la double croche | 8 changements/s : échec WCAG 2.3.1 |
| Demi-cellule ou quart de disque pour une rotation | Carré plein qui tourne de 90° | État final identique : rotation invisible |

## 7. Références de mouvement

- **Josef Müller-Brockmann** : posters Tonhalle / *musica viva* (1950 →), rythme musical traduit en échelle et répétition, grilles de 8 à 32 champs (*Grid Systems*, 1981). → durées dérivées du BPM, blocs qui glissent le long des colonnes.
- **Karl Gerstner, *Designing Programmes* (1964)** : le design comme programme ; grille mobile sur une unité de 10 pt (*Capital*). → stagger paramétrique, constraint-based variation.
- **Wim Crouwel** : co-fondateur de Total Design (1963), affiches et catalogues du Stedelijk Museum dès 1964, *New Alphabet* (1967) en traits uniquement horizontaux et verticaux pour les écrans CRT. → effet Modular Letters (lettres construites sur la grille, cellules qui s'allument en `steps`).
- **Saul Bass, *North by Northwest* (1959)** : les lignes de générique défilent sur une trame de lignes qui devient la façade vitrée d'un immeuble ; la grille est le décor. → Grid Wipe, Column Shift.
- **DIA (Mitch Paone, Meg Donohoe)** : "kinetic identity", le mouvement conçu comme un système dès le départ et non ajouté à une identité statique ; la lettre traitée comme la plus petite unité qui s'étire, se répète, s'adapte ; règles procédurales qui génèrent les variations (outils p5.js, Cinema 4D, After Effects selon le cas ; ex. refonte Squarespace 2018–2019 avec caméra isométrique et toolkit de mouvement). → Type Fill Stretch, Constraint Variation.
- **Zach Lieberman** : co-créateur d'openFrameworks, co-fondateur de la School for Poetic Computation (2013) ; formes primaires animées par le code. → poster loops génératifs en p5.js / Canvas.
- **Bauhaus** : formes et couleurs primaires, mapping forme ↔ couleur fixe (§1).

## 8. Accessibilité
- **Flashs** (WCAG 2.3.1) : pas plus de **3 flashs par seconde** ; au-delà, la zone qui flashe doit rester sous ~25 % d'un champ de 10° (référence 341 × 256 px à 1024 × 768). Une inversion de color block plein écran à chaque double croche @120 bpm = **8 changements/s = échec**. Limiter les inversions pleine surface à la noire (2/s à 120 bpm) ou en dessous, ou réduire la surface.
- **prefers-reduced-motion: reduce** → garder la **structure temporelle**, supprimer le déplacement : états finaux posés, transitions remplacées par des changements de couleur/opacité sur le beat (`steps(1)`), pas de rotations, pas de boucle infinie (jouer une fois puis s'arrêter, ou fournir un bouton pause).
```css
@media (prefers-reduced-motion: reduce){
  .cell, .quarter, .stepper{ animation: none; clip-path: none; rotate: none; translate: none; }
}
```
```js
const mm = gsap.matchMedia();
mm.add("(prefers-reduced-motion: no-preference)", () => { /* timeline complète */ });
mm.add("(prefers-reduced-motion: reduce)", () => { gsap.set(".cell", { clearProps: "all" }); });
```
- **Flash rouge** : WCAG 2.3.1 compte aussi toute transition vers/depuis un rouge saturé (ratio R/(R+G+B) ≥ 0,8). Le rouge signature `#E1281E` (R/(R+G+B) ≈ 0,77, limite) est juste sous le seuil, un rouge plus pur (`#FF0000`, ratio 1) le franchit : dans les deux cas, alternance rouge/noir plein écran ≤ 3 flashs/s.
- **WCAG 2.2.2 (niveau A, exigence)** : tout contenu en mouvement qui démarre seul, dure plus de 5 s et est affiché avec d'autres contenus doit pouvoir être mis en pause, arrêté ou masqué. Une kinetic poster loop en hero = bouton pause obligatoire (`tl.paused(!tl.paused())`).

## 9. Checklist de livraison
1. Module, cols, BPM, fps écrits en tête de fichier ; tout le reste en dérive.
2. Chaque position finale = multiple du module (tester `x % M === 0`).
3. Chaque `start` de tween = multiple de E16 (tester dans la timeline).
4. Une seule famille de courbe inOut par couche.
5. Boucle = N mesures entières, état final == état initial.
6. Fallback reduced-motion et compteur de flashs vérifiés.

## Sources
- GSAP Staggers — https://gsap.com/docs/v3/Staggers/
- GSAP `utils.snap()` — https://gsap.com/docs/v3/GSAP/UtilityMethods/snap()/
- GSAP Eases — https://gsap.com/docs/v3/Eases/ ; SteppedEase — https://gsap.com/docs/v3/Eases/SteppedEase/
- Motion `stagger()` — https://motion.dev/docs/stagger
- MDN `steps()` — https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function/steps
- MDN `prefers-reduced-motion` — https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
- W3C WCAG 2.1 Understanding 2.3.1 — https://www.w3.org/WAI/WCAG21/Understanding/three-flashes-or-below-threshold.html
- easings.net source (valeurs bezier) — https://raw.githubusercontent.com/ai/easings.net/master/src/easings.yml
- After Effects expressions, global — https://ae-expressions.docsforadobe.dev/general/global/
- p5.js `frameCount` — https://p5js.org/reference/p5/frameCount/
- Wikipedia, Josef Müller-Brockmann — https://en.wikipedia.org/wiki/Josef_M%C3%BCller-Brockmann
- Wikipedia, Bauhaus — https://en.wikipedia.org/wiki/Bauhaus
- Wikipedia, Wim Crouwel — https://en.wikipedia.org/wiki/Wim_Crouwel
- Wikipedia, Saul Bass — https://en.wikipedia.org/wiki/Saul_Bass
- Wikipedia, Zach Lieberman — https://en.wikipedia.org/wiki/Zach_Lieberman
- Mitch Paone, *Time Is the Material* — https://mitchpaone.substack.com/p/time-is-the-material-from-motion
- GSAP Flip — https://gsap.com/docs/v3/Plugins/Flip/
- Gerstner, *Designing Programmes* (extrait PDF, grille mobile *Capital*) — https://openlab.citytech.cuny.edu/langecomd3504fa2019/files/2018/10/Gerstner_DesigningProgrammes.pdf
- Müller-Brockmann, *Grid Systems*, extrait "Grid and design philosophy" — https://openlab.citytech.cuny.edu/langecomd3504fa2019/files/2018/10/MullerBrockmann_Grid_Des-Phil.pdf
- W3C WCAG 2.2 Understanding 2.2.2 Pause, Stop, Hide — https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
- Kandinsky, questionnaire Bauhaus 1923 (Google Arts & Culture) — https://artsandculture.google.com/story/OwURAJwcVUkTow
