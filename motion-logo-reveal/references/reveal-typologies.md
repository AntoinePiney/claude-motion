# Catalogue des typologies de logo reveal

Chaque fiche : construction AE (calques, clés, courbes), compat Lottie, équivalent web, variantes, pièges. Frames à 25 fps sauf mention. Les durées sont des conventions craft, les contraintes Lottie viennent du tableau airbnb/lottie (voir SKILL.md §6).

---

## T1 — Stroke draw-on → fill

**Construction AE**
1. Importer le logo (AI) → *Create Shapes from Vector Layer*. Dupliquer : calque `STROKE` (désactiver Fill, ajouter Stroke 2–4 px à 1080p) et calque `FILL`.
2. `STROKE` : *Add > Trim Paths*, End 0 → 100 sur f12–f42 (1200 ms). Influences 75 % / 75 % (≈ `cubic-bezier(0.75,0,0.25,1)`).
3. Plusieurs sous-tracés : Trim *Individually* (un après l'autre, ordre d'empilement) **ou** un Trim par groupe + décalage 2–3 frames.
4. `FILL` : opacité 0→100 sur f38–f46 (commence ~4 frames avant la fin du tracé), courbe out (influence entrante 85 %).
5. `STROKE` : opacité 100→0 sur f44–f50. Hit = f46–f50.

**Variantes**
- *Comète* : Start suit End avec 4–8 frames de retard ; le trait révèle puis disparaît, la fill reste.
- *Signature* (script) : un seul tracé centerline (dessiné à la main dans AI, pas le contour du glyphe), Line Cap Round, stroke width = épaisseur du glyphe, utilisé en **alpha matte** du logo plein → le logo est "écrit" avec sa vraie forme.
- *Centre → bords* : Start 50→0, End 50→100.

**Lottie** : OK partout sauf Trim *Individually* sur Windows / *Simultaneously* sur iOS Core Animation (fallback). La variante *signature* utilise une alpha matte : OK partout.

**Web** : `pathLength="1"` + `stroke-dashoffset 1→0` (CSS), `drawSVG` (GSAP), `pathLength` (Motion). La variante signature = `<mask>` SVG contenant le path centerline animé, appliqué au logo plein.

**Pièges** : contour d'un glyphe plein tracé en draw-on = deux traits parallèles qui avancent (bords int./ext.) → se lit comme un "outline" et non comme une écriture ; d'où la variante centerline. Premier sommet mal placé → le tracé démarre au milieu d'une courbe ; corriger avec *Set First Vertex*.

---

## T2 — Mask wipe

**Construction AE**
1. Logo plein. Shape layer rectangle `MATTE` au-dessus, en **Alpha Matte** du logo (pas Linear Wipe : effet non exporté en Lottie).
2. Position X de `MATTE` : de −largeur à 0 sur f10–f28 (720 ms), courbe `cubic-bezier(0.76,0,0.24,1)`.
3. *Wipe incliné* : rotation du rectangle 8–15° pour casser l'horizontale (craft).
4. *Double wipe* (couleur puis logo) : un aplat de couleur marque traverse en premier (f10–f24), le logo est révélé derrière avec 3–4 frames de retard → le logo "sort" de l'aplat.
5. Logotype multi-lignes : un matte par ligne, stagger 3 frames.

**Lottie** : alpha matte OK partout ; alpha inverted non supporté Windows ; **luma matte non supporté natif**. Mask *Intersect* non supporté web/Windows.

**Web**
```css
.logo { clip-path: inset(0 100% 0 0); animation: wipe 720ms cubic-bezier(0.76,0,0.24,1) forwards; }
@keyframes wipe { to { clip-path: inset(0 0 0 0); } }
```
GSAP : `gsap.fromTo(".logo", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.72, ease: "draw" })`.
Variante "slide-up dans un masque" : parent `overflow: hidden`, enfant `yPercent: 100 → 0`, `ease: "expo.out"`, 700–900 ms.

**Pièges** : wipe linéaire = rideau de PowerPoint. Bord dur du matte sur un logo à fines lignes → aliasing à mi-course ; ajouter 1–2 px de feather via un second rectangle en dégradé seulement si la cible n'est pas Lottie (feather de mask non supporté).

---

## T3 — Shape build / assemble

**Construction AE**
1. Séparer le logo en primitives réelles de sa construction (pas en morceaux arbitraires).
2. Chaque pièce : arrivée position (60–200 px) + rotation (±15–45°) + scale (0→100), même courbe out `cubic-bezier(0.1,0,0.1,1)` (influence 85–90 % à l'arrivée), durée 12–18 frames.
3. Stagger 2–4 frames via `valueAtTime` (SKILL.md §3.3) ou *Sequence Layers*. Ordre : de la pièce la plus lourde à la plus légère, ou centre → bords.
4. La dernière pièce qui se pose = le hit. Overshoot éventuel **uniquement sur l'ensemble** (null parent, scale 100→103→100) pas pièce par pièce.

**Lottie** : OK si pièces en shape layers simples, parentage OK. Pas de Merge Paths pour recoller les pièces → les pièces doivent juxtaposer exactement (aligner au pixel dans AI, pas de chevauchement visible).

**Web (GSAP)**
```js
gsap.from(".piece", {
  x: (i, el) => el.dataset.dx, y: (i, el) => el.dataset.dy,
  rotation: (i) => (i % 2 ? 24 : -24), scale: 0, transformOrigin: "50% 50%",
  duration: 0.6, ease: "expo.out", stagger: { each: 0.1, from: "center" }
});
```
`each: 0.1` ≈ 2,5 frames @25 fps.

**Pièges** : pièces qui arrivent de directions aléatoires = chaos ; un seul vecteur dominant (ou radial depuis le centre). Hairline visible entre pièces en Lottie (anti-aliasing de deux bords adjacents) → faire chevaucher de 0,5 px la pièce du dessous.

---

## T4 — Morph from primitive

**Construction AE**
1. Primitive (cercle, carré, point) et logo dans le **même** chemin de shape (path), keyframes de *Path* : clé 1 = primitive, clé 2 = logo (copier-coller du path AI).
2. Égaliser le nombre de sommets (ajouter des points sur la primitive), aligner le premier sommet (*Set First Vertex*) sur des positions correspondantes, même sens de rotation.
3. Courbe : `cubic-bezier(0.76,0,0.24,1)` 15–30 frames. Ajouter 1–2 frames de rotation de l'ensemble (±10°) pour masquer les interpolations ingrates.
4. Formes très différentes : passer par une forme intermédiaire (cercle → blob → logo) plutôt que forcer.

**Lottie** : path keyframes OK partout. Multi-tracés (lettre avec trou) : un trou ne peut pas apparaître d'un morph de path seul → le faire avec un second path qui scale 0→100 en mode *Subtract* de mask (masks Add/Subtract supportés partout) ou dans la même forme si le renderer respecte le fill rule (fill rule supporté partout).

**Web (GSAP MorphSVG)** : `MorphSVGPlugin.convertToPath("circle")` puis `morphSVG: { shape: "#logo", type: "rotational", shapeIndex: "auto" }`. Logger `shapeIndex: "log"`, figer la valeur. `map: "position"` si les sous-segments s'apparient mal.

**Pièges** : vertices non alignés → "torsion" (la forme se retourne) ; morph linéaire entre formes concaves → auto-intersections à mi-course ; `type: "rotational"` les réduit.

---

## T5 — Particle converge

**Construction AE** : Trapcode Particular / Form (ou CC Particle World) émis depuis le calque logo (emitter "Layer"), puis inversion temporelle (*Time-Reverse Layer*) pour que les particules convergent ; crossfade 6–10 frames vers le logo vectoriel net sur le hit.
**Durées** : convergence 1200–2000 ms, ease-in (les particules accélèrent vers la forme), crossfade sur le hit.
**Lottie** : **impossible** (effets tiers non exportés). Livrer en vidéo (MP4/WebM, alpha → WebM VP9 ou HEVC alpha) ou coder.
**Web** : canvas 2D/WebGL — échantillonner les pixels opaques du logo (`getImageData`, 1 point tous les 4–6 px), position initiale aléatoire, interpolation vers la cible avec ease-in-out + jitter, puis swap vers le SVG.
**Pièges** : convergence qui se fige avant le logo final → le spectateur lit du bruit ; le swap SVG doit tomber exactement sur la frame où ≥ 90 % des particules sont posées.

---

## T6 — Slice / split

**Construction AE**
1. Dupliquer le logo 2–4 fois, chaque copie masquée par une bande (rectangle mask ou alpha matte) horizontale/diagonale.
2. Chaque bande arrive d'un côté opposé (alternance gauche/droite), décalage 1–2 frames, durée 8–12 frames, courbe très out (`cubic-bezier(0.16,1,0.3,1)`).
3. *Split inverse* (outro) : le logo entier se coupe en deux le long d'une diagonale, les moitiés glissent de ±2–4 % de la largeur.
4. Ajouter 1 frame de décalage de couleur (bande en couleur d'accent) juste avant le hit → "coupe" lisible.

**Lottie** : masks Add OK partout ; éviter Intersect (non supporté web/Windows).
**Web** : N clones `clip-path: inset(a% 0 b% 0)` + `xPercent` alterné ; GSAP `stagger: { each: 0.04 }`.
**Pièges** : jointures entre bandes visibles au repos → au hit, remplacer les bandes par le logo entier (swap sur une frame).

---

## T7 — Liquid fill

**Construction AE**
1. Calque `WAVE` : shape avec path ondulé (2–3 crêtes) plus large que le logo ; animer Position Y du bas vers le haut (f10–f50, ease-in-out) et Position X en boucle (déplacement d'une longueur d'onde par 20–30 frames pour un flux continu).
2. `WAVE` en **alpha matte** du logo plein. Contour du logo en stroke fin visible dès le départ (le "verre").
3. Amplitude de vague qui décroît vers le hit (de 6 % à 0 % de la hauteur du logo) → surface plane au repos.
4. Settle : petit ressaut de niveau (+2 % puis retour) via l'overshoot Ebberts sur Y.

**Lottie** : OK si la vague est un path animé (pas l'effet Wave Warp, non supporté). Alpha matte OK partout.
**Web** : `<clipPath>` contenant un path de vague ; GSAP anime `y` du path (fill level) + `x` en `repeat: -1, ease: "none"` (houle).
**Pièges** : vague qui continue de bouger pendant le hold → le logo n'est jamais "fini" ; amplitude → 0 au hit.

---

## T8 — Kinetic stamp avec overshoot

**Construction AE**
1. Scale 130–160 % → 100 % en 3–5 frames (120–200 ms), **ease-in** (vitesse max à l'impact).
2. Overshoot par expression Ebberts (freq 3, decay 5) : la vitesse entrante énorme produit naturellement un rebond franc ; pour le réduire, monter freq à 4–5 plutôt que tricher sur l'amplitude.
3. Impact : camera shake 2–4 frames (Position ±4–8 px, amortie), ou flash de couleur d'1 frame (≤ 3 flashs/s), éventuellement un anneau (ellipse stroke, scale 100→160 %, opacité 100→0, 8–10 frames).
4. Hit = frame où scale atteint 100 % pour la première fois. Son posé ici.
5. Opacité 0→100 en 1–2 frames au début, sinon on voit un logo géant flou.

**Lottie** : expression à baker ; le motion blur AE n'est pas exporté → compenser par 1 frame de "smear" (scale non uniforme 100/110) si nécessaire.
**Web**
```js
gsap.timeline()
  .fromTo(".logo", { scale: 1.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.18, ease: "power3.in" })
  .to(".logo", { keyframes: { scale: [0.94, 1.03, 0.99, 1] }, duration: 0.5, ease: "none" })
  .fromTo(".stage", { x: -6 }, { x: 0, duration: 0.25, ease: "elastic.out(1, 0.3)" }, "<");
```
Motion : `transition={{ type: "spring", stiffness: 600, damping: 18 }}` sur `scale` depuis 1.5 (rapport damping faible = rebond marqué ; voir la skill spring physics pour le calcul de ζ).

**Pièges** : stamp + shake + flash + anneau + particules = surenchère ; 2 accents max. Overshoot sur un logo à lignes fines → aliasing pendant le rebond ; tester en 1x.
