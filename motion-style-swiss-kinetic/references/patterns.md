# Catalogue de patterns Swiss Kinetic

Notation : `B` = beat (noire), `E8` = B/2, `E16` = B/4, `BAR` = 4B. À 120 bpm : B = 500 ms, E8 = 250, E16 = 125, BAR = 2000. `M` = module. Courbes : `Q` = easeInOutQuart `0.76,0,0.24,1` / `power3.inOut`, `X` = easeInOutExpo `0.87,0,0.13,1` / `expo.inOut`, `C` = easeInOutCubic `0.65,0,0.35,1` / `power2.inOut`. Les durées et ratios sont des conventions de métier dérivées du BPM, pas des normes.

## A. Déplacement

### SW-01 Grid Snap Move
Bloc qui glisse d'exactement n modules puis tient.
- Durée : E16 (1 M), E8 (2–3 M), B (≥ 4 M). Courbe : X / Q / C respectivement.
- Hold ≥ durée du move.
- `gsap.to(el,{x:"+="+M*n, duration:E8, ease:"power3.inOut"})`

### SW-02 Column Shift
Toutes les colonnes d'un texte/bloc se décalent verticalement de k × baseline, colonne par colonne (stagger colonne `c × E16`). Évoque les colonnes Müller-Brockmann qui "glissent".
- `stagger:{grid:[rows,cols], axis:"x", from:"start", each:E16}`

### SW-03 Module Walk (stepper)
Déplacement en paliers sans interpolation : 1 palier par E16 ou E8.
- CSS `steps(n, jump-none)` sur la distance totale `(n−1)·M` ; GSAP `ease:"steps(n)"`.
- Usage : curseurs, indicateurs, compteurs de grille.

### SW-04 Baseline Step (typo)
Lignes de texte montant d'une baseline (ex. 8 px ou 1 interlignage) par beat, comme un générique mécanique. Masque par ligne (`overflow:hidden`), courbe Q, E8.

## B. Révélation / masque

### SW-05 Cell Wipe
Chaque cellule se remplit par `clip-path: inset(0 100% 0 0) → inset(0 0 0 0)` (ou `scaleX 0→1` avec `transform-origin` sur le bord). Direction fixe par système (tout de gauche à droite) ou alternée par damier.
- E8, Q. Stagger diagonal `(c + r)·E16`.

### SW-06 Color Block Wipe
Un aplat couleur traverse l'écran puis se retire du côté opposé (in: origin gauche, out: origin droite), révélant le nouveau contenu sous lui.
- In E8 X, hold 0 à E16, out E8 X. Total ≤ 1 B.
- 2 aplats décalés de E16 (ex. rouge puis noir) = wipe "à deux temps".
- Respect WCAG 2.3.1 : ≤ 3 inversions pleine surface / s.

### SW-07 Line Cell Reveal (typo)
Mot ou ligne révélé dans sa cellule : texte translaté de 100 % de sa hauteur sous un masque de cellule. Ordre de stagger = ordre de lecture, E16 par ligne. Q, E8.

### SW-08 Grid Dissolve (sans fade)
Disparition cellule par cellule en `scale 1→0` ou `inset` inverse, ordre Chebyshev depuis le centre (`max(|dc|,|dr|)·E16`) : carrés concentriques. Alternative "random quantifié" : permutation fixe (seedée) des cellules, un départ par E16.

## C. Rotation / forme

### SW-09 Quarter Turn
`rotation:"+=90"` sur le temps, move = 1/2 B, ease X. Une demi-cellule ou un quart de disque en rotation rend la direction lisible (un carré plein en rotation de 90° est invisible : son état final est identique).

### SW-10 Diagonal Turn
Variation à 45°, réservée aux accents (temps 4, fin de phrase). Un losange (carré à 45°) = changement d'état fort.

### SW-11 Primary Morph
Cercle ↔ carré ↔ triangle via `border-radius 50%↔0` (cercle/carré) et `clip-path: polygon()` à nombre de points égal (triangle = 4 points dont 2 confondus) : carré `polygon(0 0,100% 0,100% 100%,0 100%)` ↔ triangle `polygon(50% 0,50% 0,100% 100%,0 100%)`. Mapping couleur fixe dans le système (Kandinsky 1923 : jaune-triangle, rouge-carré, bleu-cercle — ou un mapping propre, mais constant). Durée B, Q.

### SW-12 Checker Flip
Damier dont une parité (`(c+r)%2`) pivote/inverse sur le temps 1, l'autre sur le temps 3. `rotationY: "+=180"` (GSAP) en X, E8, `backface-visibility:hidden` + face arrière en 2e couleur. Deux couleurs seulement.

## D. Rythme / système

### SW-13 Bar Rise (equalizer)
Colonnes de hauteurs `k × M`, k tiré d'une séquence (Fibonacci tronqué 1,1,2,3,5 ; rythme euclidien ; données réelles). Changement de hauteur quantifié à la double, `scaleY` avec origin bas, ease X, E16.

### SW-14 Repetition & Variation
N éléments identiques, un seul diffère (couleur, rotation 45°, décalage d'un module). La variation se déplace d'un index par beat → l'œil suit le "solo". Règle : 1 variation pour ≥ 8 répétitions.

### SW-15 Phase Shift
Deux couches jouant le même motif, la seconde décalée d'une double par mesure (E16 × n° de mesure). Le décalage cumulé atteint 16 × E16 = 1 mesure : les couches sont de nouveau en phase. Construction concrète (déphasage continu à la Steve Reich) : `tl2` = même motif mais période de 17 doubles au lieu de 16 (`tl2.set({}, {}, BAR + E16)`, `repeat:-1`). Chaque cycle, la couche 2 prend une double de retard ; réalignement après 17 mesures de la couche 1 (34 s @120 bpm).

### SW-16 Euclidean Pulse
Sur une rangée de n cellules, k s'allument selon E(k,n) ; le motif tourne d'un pas par mesure. Ex. E(3,8), E(5,16). Changement d'état en `steps(1)` (hard), pas d'interpolation.

### SW-17 Subdivision (De Stijl-like)
Un rectangle se coupe récursivement en 2 (ou 3) sur le temps, chaque nouvelle ligne de coupe apparaît par `scaleX/scaleY 0→1` (E8, X). Limite 4 niveaux. Nommer "De Stijl" si lignes noires épaisses + aplats primaires asymétriques.

### SW-18 Kinetic Poster Loop
Structure type sur 4 mesures (8 s @120) :
| Mesure | Couche structure | Couche typo |
|---|---|---|
| 1 | Cell Wipe depuis le centre (amount = BAR − E8) | — |
| 2 | Grid Snap Move des blocs sur 1 et 3 | Line Cell Reveal sur les contre-temps |
| 3 | Quarter Turns sur chaque B, Repetition & Variation | Baseline Step |
| 4 | Retour état initial (Grid Dissolve inverse ou Color Block Wipe) | Sortie masque |
Contrainte : état t = 0 identique à t = 4 BAR ; `tl.set({}, {}, 4*BAR)` pour figer la durée.

## E. Helpers communs

```js
// Coordonnées de cellule depuis l'index (grille cols)
const cr = (i, cols) => [i % cols, Math.floor(i / cols)];
// Distances
const manhattan = (c, r, c0, r0) => Math.abs(c - c0) + Math.abs(r - r0);
const chebyshev = (c, r, c0, r0) => Math.max(Math.abs(c - c0), Math.abs(r - r0));
// Délai quantifié sur u, utilisable tel quel : stagger: delayFor(8, 3.5, 2.5, E16)
// floor : centre demi-entier (3.5) -> anneaux 0,1,2…
const delayFor = (cols, c0, r0, u, dist = chebyshev) => (i) => { const [c, r] = cr(i, cols); return Math.floor(dist(c, r, c0, r0)) * u; };
// Euclidean hit (k impulsions sur n pas, rotation rot)
// E(3,8) -> x..x..x. (même motif que SKILL.md §4)
const hit = (i, k, n, rot = 0) => ((((i + rot) % n) * k) % n) < k;
// Permutation seedée (mulberry32) pour "random quantifié" reproductible
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
```
