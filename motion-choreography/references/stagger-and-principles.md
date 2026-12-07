# Catalogue : patterns de chorégraphie + 12 principes Disney en UI

Légende : [src] sourcé (voir SKILL.md) · [dérivé] calculé · [craft] convention de métier, à valider à l'œil.

---

## A. Patterns de chorégraphie nommés

### A1. Cascade (list reveal)
- Usage : listes, nav, paragraphes, résultats.
- Params [craft] : `y: 16–24px`, `opacity 0→1`, `d = 300–400ms`, `each = 40–60ms`, ease decelerate (`cubic-bezier(0, 0, 0, 1)` M3 [src]).
- Produit (dense) : M1 recommande ≤ 20 ms entre départs [src] → `each: 0.02`.
- Borne : `(n−1)×each ≤ d`. Sinon `amount: 0.3–0.4`.
```js
gsap.from(".row", { y: 20, autoAlpha: 0, duration: 0.35, ease: "power3.out",
  stagger: { each: 0.05 } });
```

### A2. Ripple / radial wave (depuis le point d'interaction)
- Usage : grille où l'utilisateur tape un élément ; feedback qui se propage.
- Fondement : M1, "les réactions proches du point de touch arrivent plus tôt que les lointaines" [src].
- Params [craft] : `from: clickedIndex`, `grid: "auto"`, `each: 0.02–0.04`, d court (150–250 ms), amplitude faible (scale 0.96 ou y 4–8 px).
```js
gsap.to(cells, { scale: 0.96, yoyo: true, repeat: 1, duration: 0.12, ease: "power1.inOut",
  stagger: { each: 0.025, grid: "auto", from: idx } });
```

### A3. Center burst
- Usage : logo wall, galerie, écran de résultat, apparition "d'un coup" mais organique.
- Params [craft] : `from: "center"`, `amount: 0.3–0.5`, `scale: 0.9→1`, `opacity 0→1`, d 400–500 ms, `stagger.ease: "power2.in"` (le centre éclot vite, les bords suivent en s'espaçant).

### A4. Collapse to edges / converge
- Usage : fermeture d'une grille, focus vers le centre.
- Params [craft] : `from: "edges"`, sortie accelerate, `each_sortie = each_entrée / 2`, d_sortie ≈ 0.7 × d_entrée.

### A5. Lead-follow (hiérarchie)
- Usage : carte, hero, modale avec titre + texte + actions.
- Fondement : IxDF (image d'abord, titre et description ensuite) [src] ; M1 un seul focal [src].
- Params [craft] : lead à 0 ; chaque follower `"<0.06"` à `"<0.1"` du précédent ; durées décroissantes d, 0.8d, 0.7d, 0.6d.
```js
tl.from(media, { autoAlpha: 0, scale: 1.04, duration: 0.6 })
  .from(title, { y: 16, autoAlpha: 0, duration: 0.48 }, "<0.08")
  .from(body,  { y: 12, autoAlpha: 0, duration: 0.42 }, "<0.08")
  .from(cta,   { y: 8,  autoAlpha: 0, duration: 0.36 }, "<0.08");
```

### A6. Shared-element handoff (container transform)
- Fondement : M1 — garder un seul élément partagé visible, faire disparaître les autres pendant la transition et réapparaître après ; éviter les croisements ; réserver la place du contenu non chargé [src].
- Fenêtres [craft] : contenu sortant fade-out sur 0–30 % ; contenu entrant fade-in sur 50–100 % ; zone 30–50 % = seul le conteneur partagé est lisible.
- Durée : long1–long2 (450–500 ms) desktop/tablette, medium3–medium4 (350–400 ms) mobile [src tokens, choix craft].
```js
const D = 0.45;
tl.to(oldContent, { autoAlpha: 0, duration: D * 0.3, ease: "power1.in" }, 0)
  .to(container,  { /* Flip state */ duration: D, ease: "expo.inOut" }, 0)
  .from(newContent, { autoAlpha: 0, duration: D * 0.5, ease: "power1.out" }, D * 0.5);
```

### A7. Sequential handoff (sortie puis entrée au même endroit)
- Params [craft] : sortie ≈ 40 % du total en accelerate, entrée ≈ 60 % en decelerate, overlap 0–50 ms. Total 300 ms mobile → 120 ms + 180 ms. Ratio cohérent avec l'asymétrie M1 225/195 [src] sans la copier.
- Variante "fade through" : sortie opacity seule, entrée opacity + scale 0.92→1.

### A8. Settle / follow-through
- Usage : panneau qui s'arrête, ses enfants "rattrapent" (overlapping action).
- Params [craft] : enfants décalés de 30–60 ms, dépassement 2–4 px puis retour ; en Motion, spring `bounce: 0.15–0.25`, `visualDuration` = durée du lead (défaut `bounce` Motion = 0.25 [src]).
```jsx
<motion.li transition={{ type: "spring", visualDuration: 0.35, bounce: 0.2, delay: i * 0.04 }} />
```

### A9. Typewriter rhythm (texte)
- [craft] chars : `each 20–35ms` ; mots : `60–90ms` ; lignes : `100–150ms`. Une ligne de 60 chars à 25 ms = 1.5 s d'étalement → pour un titre long, passer en mots ou lignes. Voir skill `motion-kinetic-type` pour le split.

### A10. Grid stagger par axe
- `axis: "x"` : chaque colonne part ensemble (balayage horizontal) ; `axis: "y"` : chaque ligne ensemble (rideau) [src GSAP].
- M1 : les grilles se remplissent gauche→droite puis haut→bas [src] → `from: "start"` sans axis, ou `axis: "y"` si on veut ligne par ligne.

---

## B. Choisir `each` vs `amount` (arbre de décision)

1. n connu et ≤ 8 → `each` (rythme stable, mémorisable).
2. n variable ou > 8 → `amount` (durée totale bornée). Linéaire : dernier départ = `amount` [dérivé de la doc GSAP : `amount: 1`, 100 éléments ≈ 0.01 s chacun].
3. Grille → `amount` + `grid` + `from` signifiant (center, index cliqué).
4. Contenu hors viewport → ne pas l'inclure dans le stagger (ScrollTrigger.batch, voir skill `motion-scroll`).
5. Sortie → mêmes éléments, `from` inversé, `each / 2`.

Durées totales de référence [dérivé, T = d + (n−1)×s] :

| n | d | each 0.02 | each 0.05 | each 0.08 |
|---|---|---|---|---|
| 5 | 0.3 | 0.38 s | 0.50 s | 0.62 s |
| 10 | 0.3 | 0.48 s | 0.75 s | 1.02 s |
| 20 | 0.3 | 0.68 s | 1.25 s | 1.82 s |
| 40 | 0.3 | 1.08 s | 2.25 s | 3.42 s |

Lecture : au-delà de ~0.75 s total, on sort de la plage UI 100–500 ms + un peu de tolérance pour la séquence ; au-delà de 1 s on dépasse le seuil de "flow" NN/g [src].

---

## C. Les 12 principes Disney traduits en UI (avec chiffres)

IxDF fournit les traductions UI mais **aucun chiffre** [src]. Les chiffres ci-dessous sont des conventions de métier [craft], bornées par les seuils sourcés (100/400/500 ms).

| # | Principe | Traduction UI | Valeurs [craft] | Code |
|---|---|---|---|---|
| 1 | Squash & stretch | Bouton "pressé", volume conservé | press `scale 0.96–0.98`, 80–120 ms ; si on étire en x, compresser en y (sx × sy ≈ 1) | `whileTap={{ scale: 0.97 }}` |
| 2 | Anticipation | Petit recul avant le mouvement principal, hover qui annonce l'interactivité | contre-mouvement 2–6 px ou 10–15 % de l'amplitude, 60–100 ms, avant un mouvement de 250–400 ms | GSAP `ease: "back.in(1.4)"` en sortie |
| 3 | Staging | Un seul focal, le reste immobile ou atténué | arrière-plan dim à 40–60 % d'opacité ; un seul élément en mouvement > 24 px à la fois | M1 "single focal point" [src] |
| 4 | Straight-ahead / pose-to-pose | États de composant = pose-to-pose (keyframes début/fin) ; straight-ahead pour particules, simulations | pose-to-pose : 2 keyframes + ease ; straight-ahead : physique/spring | IxDF [src] |
| 5 | Follow-through & overlapping | Les enfants arrivent après le parent, dépassent et se posent | décalage 30–60 ms, overshoot 2–4 px ou 2–5 % | pattern A8 |
| 6 | Slow in / slow out | Easing, jamais `linear` pour un déplacement | entrée `cubic-bezier(0,0,0,1)`, sortie `cubic-bezier(0.3,0,1,1)`, déplacement `cubic-bezier(0.2,0,0,1)` (M3 [src]) | tokens CSS SKILL.md §2.4 |
| 7 | Arcs | Trajectoires courbes pour les déplacements diagonaux (FAB → sheet, drag to trash) | décaler l'ease x et y : x `power2.out`, y `power2.in` → arc ; ou MotionPathPlugin | voir ci-dessous |
| 8 | Secondary action | Action d'accompagnement (confetti, check) **après** l'action principale | démarre à 60–80 % de l'action principale ; durée ≤ action principale sauf célébration | position `">-0.1"` ou `"<" + (0.7*d)` en JS |
| 9 | Timing | Durée = sens (poids, distance, importance) | tables SKILL.md §2 ; IxDF : vitesse liée à la taille du fichier [src] | — |
| 10 | Exaggeration | Amplifier pour enseigner un geste ; réduire ensuite | onboarding : overshoot 8–12 % ; usage courant : 0–3 % | spring bounce 0.4 → 0.1 |
| 11 | Solid drawing | Cohérence 3D : ombres, perspective, profondeur stables pendant l'anim | `perspective: 800–1200px` ; ombre qui grandit avec l'élévation (y offset × 2 = blur) | — |
| 12 | Appeal | Personnalité constante : une seule "famille" de courbes et durées par produit | 3 easings + 4–6 durées max dans tout le système | tokens |

Arc (principe 7), GSAP :
```js
gsap.to(el, { x: 240, duration: 0.4, ease: "power2.out" });
gsap.to(el, { y: 160, duration: 0.4, ease: "power2.in" });   // même durée, eases différentes = arc
```
After Effects : activer "Separate Dimensions" sur Position, appliquer des influences d'ease différentes sur X et Y (ex. X out 80 %, Y in 80 %) [craft].

Anticipation + action + settle en une timeline (principes 2, 5, 6) :
```js
const tl = gsap.timeline();
tl.to(card, { y: 4, duration: 0.08, ease: "power1.out" })            // anticipation
  .to(card, { y: -120, duration: 0.32, ease: "power3.out" })           // action
  .to(card.children, { y: -3, duration: 0.12, stagger: 0.04, ease: "sine.out",
                       yoyo: true, repeat: 1 }, ">-0.08");               // follow-through
```

---

## D. Frames : délais de stagger usuels convertis [dérivé]

| Délai | 24 fps | 25 fps | 30 fps | 60 fps |
|---|---|---|---|---|
| 20 ms | 0.48 f → 1 f min | 0.5 f → 1 f | 0.6 f → 1 f | 1.2 f |
| 33 ms | 0.8 f | 0.83 f | 1 f | 2 f |
| 40 ms | 0.96 f | 1 f | 1.2 f | 2.4 f |
| 50 ms | 1.2 f | 1.25 f | 1.5 f | 3 f |
| 80 ms | 1.92 f | 2 f | 2.4 f | 4.8 f |
| 100 ms | 2.4 f | 2.5 f | 3 f | 6 f |

Conventions d'atelier en vidéo [craft] : à 25 fps, stagger texte 1–2 f, stagger éléments graphiques 2–3 f, overlap entre beats 3–6 f. Travailler "on twos" (une pose toutes les 2 frames) seulement pour un rendu volontairement cartoon/stop-motion, jamais pour de l'UI.
