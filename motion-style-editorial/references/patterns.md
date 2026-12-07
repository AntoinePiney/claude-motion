# Editorial — catalogue de patterns nommés

Tokens : `edOut` = `cubic-bezier(0.16,1,0.3,1)` / `expo.out` ; `edInOut` = `cubic-bezier(0.76,0,0.24,1)` / `power3.inOut`. Durées en ms (GSAP/Motion : diviser par 1000). Toutes les valeurs d'amplitude marquées "conv." sont des conventions craft, pas des normes.

## A. Reveals d'image

| Nom | Départ → arrivée | Durée / ease | Quand |
|---|---|---|---|
| **Curtain Up** | `inset(100% 0 0 0)` → `inset(0)` + img scale 1.15→1 | 1200 / 1600, edOut | Image principale de section (défaut) |
| **Curtain Side** | `inset(0 100% 0 0)` → `inset(0)` | 1200, edOut | Images en rangée horizontale, lecture gauche→droite |
| **Center Split** | `inset(0 50% 0 50%)` → `inset(0)` | 1200, edInOut | Ouverture "porte" d'un hero, 1 fois par page |
| **Window** | `inset(15% 15% 15% 15%)` → `inset(0)` + scale 1.15→1 | 1400 / 1600, edOut | Image qui s'agrandit vers le plein cadre (intro) |
| **Rounded Window** | `inset(10% round 24px)` → `inset(0% round 0px)` | 1200, edInOut | Carte → plein écran (même nombre de valeurs des deux côtés, sinon pas d'interpolation) |
| **Counter-Slide** | mask `yPercent 100→0` + img `yPercent -100→0` simultanés | 1200, edOut | Variante transform-only (perf) du Curtain Up : wrapper translate + image contre-translate |

Counter-Slide (transform uniquement, compositing) :
```js
gsap.timeline({ defaults: { duration: 1.2, ease: "expo.out" } })
  .from(wrap, { yPercent: 100 })
  .from(img,  { yPercent: -100, scale: 1.15, duration: 1.6 }, 0);
// .wrap { overflow:hidden } ; le parent du wrap aussi overflow:hidden
```

## B. Typographie

| Nom | Mécanique | Valeurs | Quand |
|---|---|---|---|
| **Line Rise** | SplitText `type:"lines", mask:"lines"`, `yPercent:100→0` | 900, edOut, stagger 0.1 | Titres H1/H2 (défaut) |
| **Line Rise Rotated** | idem + `rotate: 4→0` (conv. ≤ 5°), `transformOrigin:"0% 100%"` | 1000, edOut | Variante plus "fashion" ; un seul titre par page |
| **Word Fade** | `type:"words"`, opacity 0→1, sans translation | 800, power2.out, stagger 0.04 | Chapeaux, citations — lisible, calme |
| **Underline Draw** | pseudo-élément `scaleX 0→1`, `transform-origin: left` ; sortie origin right | 600 in / 400 out, edInOut | Liens, hover nav (régime UI) |
| **Slow Counter** | nombre 0→N, `snap: 1` | 1600–2000, edOut | Chiffres clés (années, m², pièces) |
| **Label Swap** | ancien texte `yPercent 0→-100`, nouveau `100→0` dans un mask | 500, edInOut | Bouton/label qui change (UI, reste court) |

Line Rise avec sortie (avant transition de page) :
```js
// split = SplitText.create(".title", { type: "lines", mask: "lines" })
gsap.to(split.lines, { yPercent: -100, duration: 0.5, stagger: 0.05, ease: "power3.in" });
```
Sortie = 50–60 % de la durée d'entrée et stagger divisé par 2 (cohérent avec NN/g : sorties plus courtes que les entrées).

## C. Transitions de page / section

| Nom | Mécanique | Total | Notes |
|---|---|---|---|
| **Curtain** | overlay `inset(100% 0 0 0)`→`inset(0)`→`inset(0 0 100% 0)` | 1200 (550+100 hold+550), edInOut | Défaut agence premium |
| **Fade Through Paper** | page out opacity 1→0 (400), fond papier, page in (600) | 1000 | Maisons de mode : le plus sobre |
| **Image Bridge** | l'image cliquée (FLIP) devient le hero de la page suivante | 1000–1200, edInOut | Index projets → projet. View Transitions API ou FLIP GSAP |
| **Title Handoff** | titre sort en Line Rise inverse, nouveau titre entre en Line Rise | 600 out + 900 in, overlap 200 | Navigation entre articles |

Image Bridge (View Transitions, same-document) :
```js
// nom posé uniquement sur l'image cliquée, puis sur le hero cible : jamais deux éléments avec le même nom
card.querySelector("img").style.viewTransitionName = "bridge";
const vt = document.startViewTransition(() => { renderProject(); /* le hero porte view-transition-name: bridge */ });
vt.finished.then(() => card.querySelector("img").style.viewTransitionName = "");
```
```css
.project-hero img { view-transition-name: bridge; }
::view-transition-group(*) { animation-duration: 1100ms; animation-timing-function: cubic-bezier(0.76,0,0.24,1); }
@media (prefers-reduced-motion: reduce) { ::view-transition-group(*) { animation-duration: 0s; } }
```

## D. Scroll

| Nom | Valeurs | Notes |
|---|---|---|
| **Soft Parallax** | image `yPercent: -8 → 8` dans un cadre overflow hidden, image à 120 % de hauteur ; `scrub: true`, `ease: "none"` | conv. 10–15 % max ; 1 image par viewport |
| **Reveal on Enter** | ScrollTrigger `start: "top 80%"`, `once: true`, joue Curtain Up | Ne pas scrubber un mask : le reveal doit être un geste, pas une jauge |
| **Pinned Gallery** | pin section, horizontal `xPercent`, `scrub: 1` (lissage 1 s) | Avec Lenis, `scrub: true` suffit souvent (double lissage sinon) |
| **Scale Down Hero** | hero `scale 1 → 0.9`, `inset(0) → inset(5% round 16px)` en scrub en quittant | Effet "la page se pose" ; ease none |

```js
gsap.fromTo(".parallax img", { yPercent: -8 }, { yPercent: 8, ease: "none",
  scrollTrigger: { trigger: ".parallax", start: "top bottom", end: "bottom top", scrub: true } });
// CSS : .parallax { overflow:hidden; position:relative }
//       .parallax img { position:absolute; top:-10%; height:120%; width:100%; object-fit:cover }
// ±8 % de 120 % = ±9,6 % du cadre : reste dans la marge de 10 %. Ne pas poser de translateY en CSS :
// GSAP le lirait comme y en px et l'additionnerait à yPercent.
```

## E. Curseur / hover

| Nom | Valeurs | Notes |
|---|---|---|
| **Lerp Dot** | point 8–12 px, lerp 0.12 normalisé dt | Suit, ne "colle" pas |
| **Label Cursor** | disque 80–120 px avec label ("Voir", "Glisser"), scale 0→1 en 500 ms edOut à l'entrée de zone | Sur galeries uniquement |
| **Image Trail Hover** | liste de noms ; image flottante suit le curseur (quickTo 0.8 s, power3), crossfade 400 ms entre images | Index de projets |
| **Slow Zoom Hover** | img scale 1→1.05, 1000 ms edOut ; retour 800 ms | Cartes ; jamais > 1.08 (conv.) |
| **Magnetic (léger)** | déplacement = 0.2–0.3 × distance au centre, quickTo 0.6 s power3 | Uniquement CTA principal ; plus = gadget |

Désactiver tout le bloc E si `matchMedia("(pointer: coarse)").matches` ou reduce motion.

## F. Intro / preloader

| Nom | Séquence | Total |
|---|---|---|
| **Counter → Curtain** | compteur 0→100 (lié au chargement réel, pas fictif), hold 300, Curtain vers le haut, Line Rise du titre à +40 % du rideau | ≤ 2500 après chargement |
| **Logo Hold** | logotype opacity 0→1 (800), hold 800, Window reveal de l'image hero | ~2800 |

Règles : intro jouée **une fois par session** (`sessionStorage`), skippable au clic/scroll, jamais de faux compteur (un compteur qui ment = cheap + perte de confiance).

## Orchestration type d'un hero (timeline complète)

```js
const split = SplitText.create(".hero h1", { type: "lines", mask: "lines" });
const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
tl.fromTo(".hero figure", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2 })
  .fromTo(".hero img", { scale: 1.15 }, { scale: 1, duration: 1.6 }, 0)
  .from(split.lines, { yPercent: 100, duration: 0.9, stagger: 0.1 }, 0.45)   // ~ 90 % du reveal atteint (expo à t≈0.33)
  .from(".hero .meta", { opacity: 0, duration: 0.8, ease: "power2.out" }, "-=0.5")
  .from(".nav", { opacity: 0, duration: 0.6, ease: "power2.out" }, "<");
// Total perçu ~2 s ; 3 couches max (image, titre, méta+nav)
```
