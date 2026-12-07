# Loops — Effets signature

Catalogue d'effets de boucle nommés, en plus des loaders de [loaders-catalog.md](loaders-catalog.md). Chaque fiche : rendu, quand / éviter, paramètres, code. Toutes les boucles respectent `f(t) = f(t + T)` ; les valeurs **[craft]** sont des conventions de studio.

Index : L1 Pendulum wave · L2 Lissajous · L3 Symmetry tick · L4 Infinite zoom · L5 Isometric conveyor · L6 Ripple field · L7 Blob morph · L8 Mesh drift · L9 Conic border spin · L10 Noise gradient (Remotion) · L11 Orbit system · L12 Squash bounce · L13 OKLCH hue cycle · L14 Morph cycle A→B→C→A

---

## L1 — Pendulum wave

Rendu : une rangée de billes oscille à des fréquences légèrement différentes ; serpent, vagues croisées, chaos, puis réalignement parfait.
Quand : boucle « satisfying » sociale, loader de marque long, fond d'attente. Éviter : UI dense (attire trop l'œil).
Paramètres : en un cycle T, la bille i fait `K + i` oscillations complètes → toutes réalignées à T. T = 8-30 s, K = 6-20, n = 10-16.
Avec `alternate`, une oscillation complète = 2 itérations : durée d'itération = `T / (2·(K + i))`.

```css
.pw { --T: 12s; --K: 8; display: grid; gap: 10px; }
.pw i { display: block; width: 14px; height: 14px; border-radius: 50%; background: currentColor;
  animation: swing calc(var(--T) / (2 * (var(--K) + var(--i)))) cubic-bezier(.37,0,.63,1) infinite alternate; }
@keyframes swing { from { translate: -120px 0 } to { translate: 120px 0 } }
/* <i style="--i:0"> … <i style="--i:11"> */
```
Easing sinus (easeInOutSine) obligatoire : c'est ce qui rend le mouvement pendulaire. Export : durée = T exactement.

## L2 — Lissajous path

Rendu : un point (ou une traînée) dessine une courbe de Lissajous ; la figure se referme sur elle-même.
Quand : loader génératif, signature de marque tech, fond data. Éviter : ratio a/b irréductible élevé (7:9…) sur une boucle courte, illisible.
Paramètres : `x = A·sin(2π·a·t/T)`, `y = B·sin(2π·b·t/T + δ)`, a et b **entiers** → période T. Ratios lisibles : 1:2, 2:3, 3:4 ; δ = π/2 pour une figure ouverte.

```tsx
// Remotion : rend les frames 0 … durationInFrames-1, donc la frame N (= frame 0) n'est jamais doublée
import type React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

export const Lissajous: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const trail = Array.from({ length: 24 }, (_, k) => {
    const t = (frame - k * 2) / durationInFrames;
    return { x: 300 * Math.sin(2 * Math.PI * 3 * t), y: 300 * Math.sin(2 * Math.PI * 2 * t + Math.PI / 2), o: 1 - k / 24 };
  });
  return (
    <AbsoluteFill style={{ background: "#0b0b0c", alignItems: "center", justifyContent: "center" }}>
      {trail.map((p, k) => (
        <div key={k} style={{ position: "absolute", width: 14, height: 14, borderRadius: 7, background: "#e8ff59",
          opacity: p.o, transform: `translate(${p.x}px, ${p.y}px)` }} />
      ))}
    </AbsoluteFill>
  );
};
```
La traînée utilise `frame - k*2` : valeurs négatives au début, mais sin est périodique, donc la boucle reste exacte.

## L3 — Symmetry tick

Rendu : une forme pivote d'un cran avec un ease fort puis marque une pause, à l'infini ; effet horloger.
Quand : loader de marque minimal, idle de logo géométrique. Éviter : formes sans symétrie de rotation.
Paramètres : une forme à symétrie d'ordre n n'a besoin de tourner que de 360/n par cycle (carré 90°, hexagone 60°, triangle 120°). Mouvement 55-65 % du cycle, pause le reste ; cycle 0.9-1.6 s ; `cubic-bezier(0.83,0,0.17,1)` (easeInOutQuint).

```css
.tick { animation: tick 1.2s cubic-bezier(.83,0,.17,1) infinite; }
@keyframes tick { 0% { rotate: 0deg } 60%, 100% { rotate: 90deg } }
```
À l'itération suivante, 0° et 90° sont visuellement identiques : la boucle est parfaite sans accumuler d'angle. Pour un export, cycle total = n × crans si la forme n'est pas symétrique en couleur.

## L4 — Infinite zoom (Droste)

Rendu : on plonge sans fin dans une image qui contient sa propre copie.
Quand : intro de vidéo, fond hypnotique, transitions. Éviter : contenu texte (illisible en mouvement).
Paramètres : n couches emboîtées, couche i à l'échelle `k^-i` (k = 2-4). Le conteneur passe de 1 à k sur T. **Interpoler l'échelle en exponentiel** : `s = k^(t/T)`. Un scale linéaire 1→k ralentit perçu en fin de cycle (vitesse relative `(k-1)/(k·T)` contre `(k-1)/T` au début) et la vitesse saute au raccord.

```js
const k = 2, T = 4;
const setScale = gsap.quickSetter(".dz", "scale");
gsap.ticker.add((time) => setScale(Math.pow(k, (time % T) / T)));
```
```css
.dz { position: absolute; inset: 0; }
.dz > * { position: absolute; inset: 0; transform: scale(var(--s)); } /* --s = k^-i, posé en JS ou inline */
```
AE : Scale par expression `100 * Math.pow(k, (time % T) / T)` sur un null parent des couches. 5-6 couches suffisent (la plus petite fait < 4 px).

## L5 — Isometric conveyor

Rendu : un plan isométrique où des modules avancent sur un tapis et sortent pendant qu'un module identique entre.
Quand : explainer produit, logistique, fintech, hero illustré. Éviter : perspective mélangée (iso + perspective réelle dans le même plan).
Paramètres : isométrie vraie `rotateX(54.7356deg) rotateZ(45deg)` (compression cos 54.74° = 0.577) ; « iso » jeu vidéo 2:1 `rotateX(60deg) rotateZ(45deg)` (compression 0.5, pixels nets). Le tapis avance d'**un pas de module** par cycle (relay), `ease: "none"` pour un convoyeur, ou `power2.inOut` + pause pour un mouvement pas-à-pas.

```css
.iso { transform: rotateX(60deg) rotateZ(45deg); transform-style: preserve-3d; }
.belt { --tile: 80px; --gap: 16px; display: flex; gap: var(--gap); animation: belt 1.6s cubic-bezier(.45,0,.55,1) infinite; }
@keyframes belt { from { translate: 0 0 } to { translate: calc(-1 * (var(--tile) + var(--gap))) 0 } }
/* n+1 modules dans .belt, le premier sort du cadre (overflow: clip sur le parent) */
```
Règle : ombres et lumière fixes dans le repère écran (ne pas les mettre dans le plan qui bouge).

## L6 — Ripple field

Rendu : une grille de points pulse en onde concentrique depuis le centre.
Quand : fond data, écran d'attente, visualisation de signal. Éviter : grille > 400 éléments DOM (passer en canvas).
Paramètres : délai `-T · d / dmax` (d = distance au centre), T 1.6-3 s, scale 0.4 ↔ 1, sine. Distance euclidienne = cercles, Manhattan = losanges, Chebyshev = carrés.

```js
const dots = gsap.utils.toArray(".rf i"), cols = 16, T = 2;
const c = (cols - 1) / 2, dmax = Math.hypot(c, c);
dots.forEach((el, i) => {
  const d = Math.hypot((i % cols) - c, Math.floor(i / cols) - c);
  el.style.animationDelay = `${(-T * d) / dmax}s`;
});
```
```css
.rf { display: grid; grid-template-columns: repeat(16, 8px); gap: 12px; }
.rf i { width: 8px; height: 8px; border-radius: 50%; background: currentColor;
  animation: rf 2s cubic-bezier(.37,0,.63,1) infinite; }
@keyframes rf { 0%, 100% { scale: .4; opacity: .35 } 50% { scale: 1; opacity: 1 } }
```

## L7 — Blob morph

Rendu : une forme organique qui ondule sans jamais se répéter visiblement.
Quand : fond ambiant, avatar d'assistant, état « écoute ». Éviter : petites tailles < 24 px (lit comme un bug de rendu).
Paramètres : `border-radius` à 8 valeurs, 3-4 keyframes, 0 % = 100 %, 6-12 s ; rotation lente à période incommensurable (ex. 17 s) en temps réel web, multiple entier pour un export.

```css
.blob { width: 320px; aspect-ratio: 1; background: var(--accent);
  animation: blob 9s cubic-bezier(.37,0,.63,1) infinite, spin 17s linear infinite; }
@keyframes blob {
  0%, 100% { border-radius: 42% 58% 70% 30% / 45% 45% 55% 55%; }
  33%      { border-radius: 70% 30% 46% 54% / 30% 29% 71% 70%; }
  66%      { border-radius: 30% 70% 60% 40% / 60% 40% 60% 40%; }
}
@keyframes spin { to { rotate: 1turn; } }
```

## L8 — Mesh drift (gradient animé)

Rendu : des taches de couleur floues dérivent lentement, effet « mesh gradient ».
Quand : hero, fond de keynote, écran d'attente. Éviter : texte de petite taille posé dessus sans voile de contraste.
Paramètres : 3-4 `radial-gradient`, positions en custom properties enregistrées (`@property`, Baseline 2024), périodes 8-20 s différentes par tache, `alternate`, sine. Interpolation `in oklab` pour éviter les gris au mélange.

```css
@property --x1 { syntax: "<percentage>"; inherits: false; initial-value: 20%; }
@property --y1 { syntax: "<percentage>"; inherits: false; initial-value: 30%; }
@property --x2 { syntax: "<percentage>"; inherits: false; initial-value: 80%; }
@property --y2 { syntax: "<percentage>"; inherits: false; initial-value: 70%; }
.mesh {
  background:
    radial-gradient(50% 60% at var(--x1) var(--y1), #ff5a36, transparent 70%),
    radial-gradient(55% 55% at var(--x2) var(--y2), #3b4cff, transparent 70%),
    #0e0e12;
  animation: m1 13s cubic-bezier(.37,0,.63,1) infinite alternate, m2 9s cubic-bezier(.37,0,.63,1) infinite alternate;
}
@keyframes m1 { to { --x1: 60%; --y1: 75%; } }
@keyframes m2 { to { --x2: 30%; --y2: 20%; } }
```
Coût : chaque frame repeint le fond (pas de compositing GPU). Plein écran 4K : préférer un shader ou une vidéo pré-rendue ; sinon, réduire la surface ou peindre sur un canvas à demi-résolution flouté.

## L9 — Conic border spin

Rendu : un reflet de lumière fait le tour d'une bordure de carte ou de bouton.
Quand : carte « featured », état de génération IA, bouton premium. Éviter : plus d'un élément par écran (perd son rôle de signal).
Paramètres : `@property --a` de type `<angle>`, tour en 2.5-4 s `linear`, arc lumineux 15-25 % du cercle.

```css
@property --a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.cb { border: 1.5px solid transparent; border-radius: 14px;
  background:
    linear-gradient(var(--bg), var(--bg)) padding-box,
    conic-gradient(from var(--a), transparent 0 75%, var(--accent) 90%, transparent) border-box;
  animation: cb 3s linear infinite; }
@keyframes cb { to { --a: 360deg; } }
@media (prefers-reduced-motion: reduce) { .cb { animation: none; } }
```

## L10 — Noise gradient (Remotion)

Rendu : taches de couleur pilotées par bruit, mouvement organique non mécanique, mais bouclé.
Quand : fonds vidéo, background de motion design exporté. Éviter : bruit non bouclé dans un export en boucle.
Paramètres : échantillonner `noise3D` sur un cercle : angle `a = 2π·frame/durationInFrames`, rayon r = 0.6-1.5 (plus grand = plus de variation par tour). `@remotion/noise` renvoie [-1, 1].

```tsx
import type React from "react";
import { noise3D } from "@remotion/noise";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

const COLORS = ["#ff5a36", "#3b4cff", "#14c8a0"];
export const NoiseMesh: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();
  const a = (2 * Math.PI * frame) / durationInFrames, r = 1;
  return (
    <AbsoluteFill style={{ background: "#0e0e12", filter: "blur(80px)" }}>
      {COLORS.map((c, i) => {
        const x = noise3D(`x${i}`, r * Math.cos(a), r * Math.sin(a), i);
        const y = noise3D(`y${i}`, r * Math.cos(a), r * Math.sin(a), i);
        return <div key={c} style={{ position: "absolute", width: width * 0.6, height: width * 0.6, borderRadius: "50%",
          background: c, left: width * (0.2 + 0.3 * x), top: height * (0.2 + 0.3 * y) }} />;
      })}
    </AbsoluteFill>
  );
};
```

## L11 — Orbit system

Rendu : particules sur orbites concentriques, vitesses différentes, sens alternés ; système planétaire graphique.
Quand : loader de marque, illustration « écosystème », visualisation d'intégrations. Éviter : vitesses aléatoires dans un export (pas de période commune).
Paramètres : orbite i fait k_i tours entiers par cycle T (k décroissant vers l'extérieur : 4, 3, 2, 1) → boucle exacte à T. Durée CSS = T / k_i, sens alterné via `animation-direction: reverse`.

```css
.orbit { --T: 12s; position: absolute; inset: 0; border-radius: 50%; border: 1px solid rgb(255 255 255 / .12);
  animation: orb calc(var(--T) / var(--k)) linear infinite; }
.orbit:nth-child(even) { animation-direction: reverse; }
.orbit > i { position: absolute; top: -4px; left: calc(50% - 4px); width: 8px; height: 8px; border-radius: 50%; background: currentColor; }
@keyframes orb { to { rotate: 1turn; } }
/* <div class="orbit" style="--k:4; inset:30%"> … --k:1; inset:0 */
```

## L12 — Squash bounce

Rendu : une balle tombe, s'écrase, rebondit ; une ombre au sol s'élargit au contact.
Quand : loader ludique, mascotte, « satisfying loop ». Éviter : marques premium / calmes.
Paramètres : la gravité est exactement quadratique → chute `power1.in`, montée `power1.out` (GSAP power1 = Quad ; CSS `cubic-bezier(0.11,0,0.5,0)` / `cubic-bezier(0.5,1,0.89,1)`, easings.net). Contact 2-3 frames : `scaleY 0.75, scaleX 1.33` (volume constant). Cycle 0.9-1.2 s.

```js
gsap.set(".ball", { y: -180, transformOrigin: "50% 100%" });
gsap.timeline({ repeat: -1 })
  .to(".ball", { y: 0, duration: .42, ease: "power1.in" })
  .to(".ball", { scaleY: .75, scaleX: 1.33, duration: .06, ease: "power1.out", yoyo: true, repeat: 1 })
  .to(".ball", { y: -180, duration: .42, ease: "power1.out" })
  .fromTo(".shadow", { scale: .6, opacity: .15 }, { scale: 1.3, opacity: .5, duration: .42, ease: "power1.in" }, 0)
  .to(".shadow", { scale: .6, opacity: .15, duration: .42, ease: "power1.out" }, .54);
```
Étirement léger en vol (scaleY 1.1 au milieu de la chute) seulement si le style est cartoon (voir motion-style-elastic).

## L13 — OKLCH hue cycle

Rendu : la teinte tourne sur tout le cercle chromatique à luminosité perçue constante.
Quand : accent vivant, bordure IA, gradient de marque « spectre ». Éviter : `hsl()` (le jaune et le cyan paraissent bien plus clairs que le bleu : pulsation de luminosité parasite).
Paramètres : `oklch(L C h)`, L 0.7-0.8, C 0.12-0.18, h 0 → 360 sur 8-20 s, `linear` (hue 360 = hue 0 : boucle exacte).

```css
@property --h { syntax: "<number>"; inherits: true; initial-value: 0; }
.hue { color: oklch(0.75 0.15 var(--h)); animation: hue 12s linear infinite; }
@keyframes hue { to { --h: 360; } }
```

## L14 — Morph cycle A → B → C → A

Rendu : une forme se transforme en plusieurs icônes ou formes de marque, puis revient à la première.
Quand : loader de produit (pictos de features), sticker animé, Lottie micro loop. Éviter : formes sans correspondance de structure (torsions).
Paramètres : chaque morph 0.5-0.8 s `power2.inOut`, hold 0.4-0.8 s ; la dernière cible = la première forme.

```js
gsap.registerPlugin(MorphSVGPlugin);
const tl = gsap.timeline({ repeat: -1, defaults: { duration: .6, ease: "power2.inOut" } });
["#b", "#c", "#a"].forEach((id) => tl.to("#shape", { morphSVG: { shape: id, type: "rotational" } }, "+=0.6"));
```
Lottie : path keyframes (supportés partout) ; égaliser le nombre de sommets dans AE ou Illustrator, sinon torsions sur iOS.
