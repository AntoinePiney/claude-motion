# Swiss Kinetic — effets signature

Notation de patterns.md : `B` beat, `E8`, `E16`, `BAR` ; à 120 bpm B = 0.5 s. `M` = module px. Courbes : `power3.inOut` (Q), `expo.inOut` (X), `power2.inOut` (C). Helpers (`cr`, `chebyshev`, `delayFor`, `hit`, `rng`) : patterns.md § E. GSAP 3.13+ (Flip, SplitText gratuits et inclus dans `gsap`). Valeurs = conventions dérivées du BPM et du module.

```js
const BPM = 120, B = 60 / BPM, E8 = B / 2, E16 = B / 4, BAR = 4 * B, M = 80; // M = module px
```

| # | Effet | Ce qu'on voit | Règle |
|---|---|---|---|
| 1 | Truchet Rotation Field | trame d'arcs quart de cercle ; des tuiles pivotent de 90° sur le temps, le motif se reconnecte | k tuiles / mesure, rythme euclidien |
| 2 | Tile Transition | l'écran se pave de carrés depuis le centre, change de scène, se dépave | Chebyshev, 1 anneau / E16 |
| 3 | Grid Wipe | bandes de colonnes qui montent et descendent en alternance | 1 colonne / E16 |
| 4 | Modular Letters | lettres en cellules 5×7 qui s'allument/s'éteignent sur la grille | `steps`, cellules différentes seulement |
| 5 | Type Fill Stretch | lignes de texte étirées pour remplir leur cellule, hauteurs qui tournent sur le temps | `scaleY` en modules entiers |
| 6 | Flip Re-grid | les blocs se réorganisent d'une grille à l'autre sur la mesure | GSAP Flip, stagger quantifié |
| 7 | Constraint Variation | chaque mesure, une variable change parmi des valeurs autorisées | seed + table de règles |
| 8 | Generative Subdivision | rectangle coupé récursivement en 1/2, 1/3, 2/3, nouvelle découpe par mesure | profondeur ≤ 4, seedé |
| 9 | Colour Block Cut | aplats qui changent de couleur en coupe sèche sur le temps, sans flash | luminance quasi égale |
| 10 | Nested Squares Rotation | carrés concentriques qui pivotent de 90° en décalé d'un anneau à l'autre | phase = anneau × E16 |
| 11 | Type Ribbon | mot répété en rangées, chaque rangée avance d'un module par temps, sens alternés | `steps`, 1 M / B |
| 12 | Modular Scale Step | un titre change de corps sur l'échelle 1 – 1.5 – 2.25 – 3.375 | 1 palier / B |
| 13 | Rule Sweep | filets épais qui se tracent le long des lignes de grille et construisent la composition | `scaleX`/`scaleY`, X, E8 |
| 14 | Remotion Beat Grid | composition vidéo verrouillée sur frames/beat | fps × 60 / BPM entier |

---

## 1. Truchet Rotation Field
Tuile = deux arcs d'un quart de cercle reliant les milieux des côtés opposés en diagonale ; une rotation de 90° reconnecte le réseau autrement. Quand : fonds de poster, identités génératives. Éviter : plus de ~25 % des tuiles qui tournent dans la même mesure (on perd la lecture du réseau).
```html
<svg viewBox="0 0 100 100" class="tile"><path d="M50 0 A50 50 0 0 1 0 50 M100 50 A50 50 0 0 0 50 100" fill="none" stroke="#111" stroke-width="14"/></svg>
```
```js
const tiles = gsap.utils.toArray(".tile"), N = tiles.length, r = rng(42);
gsap.set(tiles, { rotation: () => 90 * Math.floor(r() * 4), transformOrigin: "50% 50%" });
const tl = gsap.timeline({ repeat: -1 });
for (let step = 0; step < 16; step++) {                     // 16 doubles = 1 mesure
  const pick = tiles.filter((_, i) => hit(i + step * 7, 3, 16)); // E(3,16), décalé par pas
  tl.to(pick, { rotation: "+=90", duration: E16, ease: "expo.inOut" }, step * E16);
}
tl.set({}, {}, BAR);
```
Boucle exacte : chaque tuile doit tourner un multiple de 4 fois sur la durée totale de la boucle, sinon l'état final diffère (allonger à 4 mesures ou compter les hits par tuile).

## 2. Tile Transition
Quand : transition de page / de plan dans un système de grille. Éviter : tuiles < 48 px (effet pixelate, registre glitch).
```js
function tileTransition(swap, cols = 8, rows = 6) {
  const grid = document.querySelector(".tiles");             // overlay fixed, display:grid cols × rows, z-index haut
  grid.style.gridTemplate = `repeat(${rows}, 1fr) / repeat(${cols}, 1fr)`;
  grid.replaceChildren(...Array.from({ length: cols * rows }, () => document.createElement("i")));
  const d = delayFor(cols, (cols - 1) / 2, (rows - 1) / 2, E16); // anneaux depuis le centre
  return gsap.timeline()
    .fromTo(grid.children, { scale: 0 }, { scale: 1.01, duration: E8, ease: "power3.inOut", stagger: d })
    .add(swap)
    .to(grid.children, { scale: 0, duration: E8, ease: "power3.inOut", stagger: d }, `+=${E16}`);
}
```
`scale: 1.01` couvre les liserés subpixel. Durée 8×6 à 120 bpm : 4 anneaux × 125 ms + 250 ms ≈ 0.75 s par phase. Variante "lecture" : `stagger: { each: E16 / 2, grid: [rows, cols], from: "start" }`.

## 3. Grid Wipe
```js
const cols = gsap.utils.toArray(".wipe i");                 // k colonnes plein écran, couleur d'aplat
gsap.timeline()
  .fromTo(cols, { scaleY: 0 }, { scaleY: 1, duration: E8, ease: "expo.inOut", stagger: E16,
    transformOrigin: (i) => (i % 2 ? "50% 0%" : "50% 100%") })   // une colonne descend, la suivante monte
  .add(swapContent)
  .to(cols, { scaleY: 0, duration: E8, ease: "expo.inOut", stagger: E16,
    transformOrigin: (i) => (i % 2 ? "50% 100%" : "50% 0%") });  // sort du côté opposé : continuité de direction
```
k = nombre de colonnes de la grille de mise en page (4, 6, 12) : le wipe *montre* la grille.

## 4. Modular Letters
Lettres construites en cellules 5×7 (logique "écran" à la Crouwel : seulement horizontales et verticales). Morph = seules les cellules qui diffèrent basculent, en `steps`.
```js
const GLYPH = {                                              // 7 lignes de 5 bits
  S: ["11111","10000","10000","11111","00001","00001","11111"],
  W: ["10001","10001","10001","10101","10101","10101","11111"],
};
function morph(cells, from, to, t0, tl) {                   // cells : 35 éléments (grid 5 cols)
  let n = 0;
  for (let i = 0; i < 35; i++) {
    const a = GLYPH[from][i / 5 | 0][i % 5], b = GLYPH[to][i / 5 | 0][i % 5];
    if (a !== b) tl.set(cells[i], { backgroundColor: b === "1" ? "#111" : "transparent" }, t0 + (n++ % 4) * E16);
  }
}
const tl = gsap.timeline({ repeat: -1 });
morph(cells, "S", "W", 0, tl); morph(cells, "W", "S", 2 * BAR, tl); tl.set({}, {}, 4 * BAR);
```
Les bascules réparties sur 4 doubles (modulo 4) : la lettre se transforme en 1 temps. Remplacer `set` par `scale 0→1` (E16, X) pour un rendu moins "écran".

## 5. Type Fill Stretch
Chaque ligne d'un mot-bloc est étirée verticalement pour remplir sa cellule ; sur le temps, les hauteurs tournent (1, 3, 1, 2 modules → 2, 1, 3, 1...). Grotesk condensée, capitales, `line-height: 1`.
```js
const lines = gsap.utils.toArray(".stack span");           // display:block ; hauteur naturelle = 1 module
const H = [1, 3, 1, 2];                                     // en modules, somme constante = 7
const tl = gsap.timeline({ repeat: -1 });
for (let b = 0; b < 4; b++) {
  tl.to(lines, { scaleY: (i) => H[(i + b) % 4], duration: E8, ease: "expo.inOut",
    transformOrigin: "50% 0%" }, b * B);
  tl.to(lines, { y: (i) => M * H.slice(0, i).reduce((s, _, k) => s + H[(k + b) % 4], 0) - M * i,
    duration: E8, ease: "expo.inOut" }, b * B);
}
tl.set({}, {}, BAR);
```
Somme des hauteurs constante : le bloc garde son encombrement, seule la répartition bouge. Étirement max ×3 sur texte (au-delà, les déliés disparaissent). Avec une variable font à axe `wdth`, préférer `font-variation-settings` à un scale horizontal.

## 6. Flip Re-grid
```js
import { Flip } from "gsap/Flip"; gsap.registerPlugin(Flip);
const layouts = ["g-4x2", "g-2x4", "g-8x1"];               // classes CSS : grid-template différent
let k = 0;
function regrid() {
  const state = Flip.getState(".cell");
  grid.classList.replace(layouts[k], layouts[(k = (k + 1) % layouts.length)]);
  Flip.from(state, { duration: E8, ease: "power3.inOut", absolute: true,
    stagger: (i) => (i % 4) * E16 });                       // départs quantifiés
}
const loop = gsap.timeline({ repeat: -1 }).call(regrid, null, 0).set({}, {}, BAR);
```
`absolute: true` : indispensable en grid/flex (les éléments ne se poussent pas pendant le vol). Une réorganisation par mesure maximum.

## 7. Constraint Variation
Le système décide, le designer écrit les contraintes.
```js
const RULES = {                                              // valeurs autorisées seulement
  rotation: [0, 90, 180, 270],
  span:     [1, 2, 4],                                       // en modules
  color:    ["#E1281E", "#111111", "#F0ECE4"],
};
const VARS = Object.keys(RULES);
function variation(bar, seed = 7) {
  const r = rng(seed * 1000 + bar);
  const v = VARS[bar % VARS.length];                         // une seule variable par mesure
  return { v, value: (i) => RULES[v][Math.floor(r() * RULES[v].length)] };
}
const tl = gsap.timeline({ repeat: -1 });
for (let bar = 0; bar < 4; bar++) {
  const { v, value } = variation(bar);
  const prop = v === "span" ? { width: (i) => value(i) * M } : v === "color" ? { backgroundColor: value } : { rotation: value };
  tl.to(".block", { ...prop, duration: v === "color" ? 0 : E8, ease: "power3.inOut", stagger: E16 }, bar * BAR);
}
tl.set({}, {}, 4 * BAR);   // boucle : prévoir que la mesure 4 ramène l'état initial si la boucle doit être exacte
```
La même seed redonne la même affiche : on livre `seed` + `RULES` au client, pas une vidéo figée. Couleur en coupe (durée 0) : la couleur ne s'interpole pas dans ce style.

## 8. Generative Subdivision
```js
function subdivide(x, y, w, h, depth, r, out = []) {
  if (depth === 0 || (depth < 3 && r() < 0.3)) { out.push({ x, y, w, h }); return out; }
  const ratio = [1 / 2, 1 / 3, 2 / 3][Math.floor(r() * 3)];
  if (w >= h) { const a = Math.round((w * ratio) / M) * M;   // coupe snappée au module
    subdivide(x, y, a, h, depth - 1, r, out); subdivide(x + a, y, w - a, h, depth - 1, r, out); }
  else { const a = Math.round((h * ratio) / M) * M;
    subdivide(x, y, w, a, depth - 1, r, out); subdivide(x, y + a, w, h - a, depth - 1, r, out); }
  return out;
}
```
Une nouvelle seed par mesure, transition entre deux découpes par Flip (effet 6) ou par Rule Sweep (effet 13) sur les nouvelles lignes de coupe. Écarter les cellules < 1 module (`a` à 0 ou égal à w/h : refaire un tirage).

## 9. Colour Block Cut (sans flash)
Coupes sèches d'aplats pleine surface sur le temps, sans déclencher de "flash" WCAG : alterner des couleurs de **luminance relative proche** (écart < 0.10), et jamais noir ↔ blanc à plus de 2 coupes/s.

| Couleur | Luminance relative |
|---|---|
| `#E1281E` rouge | 0.176 |
| `#2E7D32` vert | 0.155 |
| `#3A5BD9` bleu | 0.134 |
| `#111111` noir | 0.006 |
| `#F0ECE4` papier | 0.841 |

Rouge ↔ vert ↔ bleu ci-dessus : écart max 0.042 → aucune paire n'est un flash général (seuil 10 %). Noir ↔ papier : écart 0.835 → ≤ 2 coupes/s, ou surface < 25 % d'un champ de 10°. `#E1281E` a R/(R+G+B) = 0.76 < 0.8 : hors "red flash".
```js
const seq = ["#E1281E", "#2E7D32", "#3A5BD9", "#2E7D32"];
const tl = gsap.timeline({ repeat: -1 });
seq.forEach((c, i) => tl.set(".field", { backgroundColor: c }, i * B));   // 2 coupes/s à 120 bpm
tl.set({}, {}, BAR);
```
Vidéo : coupes sur frame entière (frames/beat entier, SKILL.md § 2), aucun fondu d'une frame entre deux aplats (une frame intermédiaire se lit comme du flicker).

## 10. Nested Squares Rotation
```js
const rings = gsap.utils.toArray(".ring");                  // carrés concentriques, du centre vers l'extérieur
const tl = gsap.timeline({ repeat: -1 });
for (let b = 0; b < 4; b++)
  rings.forEach((ring, i) => tl.to(ring, { rotation: "+=90", duration: E8, ease: "expo.inOut" }, b * B + i * E16));
tl.set({}, {}, BAR);
```
Chaque carré porte une encoche ou une demi-face colorée (un carré plein en rotation de 90° est invisible). 4 anneaux max à 120 bpm : l'anneau 4 part à 3 × E16 et finit à 3 × E16 + E8 = 625 ms < 1 temps suivant.

## 11. Type Ribbon
```css
.row { display: flex; white-space: nowrap; }
.row:nth-child(odd)  { animation: rib var(--bar) steps(4, jump-none) infinite; }
.row:nth-child(even) { animation: rib var(--bar) steps(4, jump-none) infinite reverse; }
@keyframes rib { from { translate: 0 } to { translate: calc(var(--m) * -3) } }
```
Le mot est répété de façon que 3 modules de décalage le ramènent sur un motif identique (largeur d'une occurrence = 3 M ou diviseur) : la boucle est invisible. 1 palier par temps, hold intégral entre paliers.

## 12. Modular Scale Step
```js
const SCALE = [1, 1.5, 2.25, 3.375];                        // ratio 1.5 (quinte)
const tl = gsap.timeline({ repeat: -1, defaults: { duration: E16, ease: "expo.inOut", transformOrigin: "0% 0%" } });
SCALE.forEach((s, i) => tl.to(".headline", { scale: s }, i * B));
tl.set({}, {}, BAR);
```
Origine en haut à gauche, alignée sur un nœud de grille : le titre grandit le long des colonnes, il ne "zoome" pas. Texte de base en rendu net : préférer animer `font-size` par paliers si le flou de scale est visible (coût layout acceptable sur 1 élément).

## 13. Rule Sweep
```js
gsap.timeline()
  .fromTo(".rule-h", { scaleX: 0 }, { scaleX: 1, transformOrigin: "0% 50%", duration: E8, ease: "expo.inOut", stagger: B })
  .fromTo(".rule-v", { scaleY: 0 }, { scaleY: 1, transformOrigin: "50% 0%", duration: E8, ease: "expo.inOut", stagger: B }, E8);
```
Filets de 1/4 à 1/2 gouttière d'épaisseur, posés sur les lignes de grille ; horizontaux sur les temps, verticaux sur les contretemps (call/response). La composition se construit, puis les aplats arrivent dans les cases créées.

## 14. Remotion Beat Grid
```tsx
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
const BPM = 120;
export const BeatBlocks: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();   // 30 fps → 15 frames / beat
  const fpb = (fps * 60) / BPM;
  const beat = Math.floor(frame / fpb), local = frame - beat * fpb;
  const p = interpolate(local, [0, fpb / 2], [0, 1], {                // move 1/2 beat, hold 1/2
    easing: Easing.bezier(0.76, 0, 0.24, 1), extrapolateRight: "clamp" });
  const M = 120, k = beat % 6;
  const col = k === 5 ? 5 - 5 * p : k + p;                         // 5 pas vers la droite, retour en 1 temps
  return <AbsoluteFill style={{ background: "#F0ECE4" }}>
    <div style={{ position: "absolute", width: M, height: M, background: "#E1281E", transform: `translateX(${col * M}px)` }} />
  </AbsoluteFill>;
};
```
Vérifier que `fps × 60 / BPM` est entier (tableau SKILL.md § 2) ; sinon les débuts de beat tombent entre deux frames. `durationInFrames` = N mesures × 4 × fpb.

---

## Sources
- https://gsap.com/docs/v3/Plugins/Flip/
- https://gsap.com/docs/v3/Staggers/
- https://en.wikipedia.org/wiki/Wim_Crouwel
- https://mitchpaone.substack.com/p/time-is-the-material-from-motion
- https://www.w3.org/WAI/WCAG21/Understanding/three-flashes-or-below-threshold.html
