# Catalogue de patterns scroll

Chaque pattern : intention, paramètres, code, fallback reduced-motion. Valeurs "craft" = conventions de pratique, pas des normes ; valeurs API = docs GSAP/MDN/Lenis (voir SKILL.md > Sources).

## P1 — Reveal-on-enter (batch, toggle)
Intention : apparition one-shot d'une grille. Pas de scrub (le contenu doit être stable pour être lu).
Paramètres craft : `y: 24–40px`, `duration: 0.6–0.8`, `ease: "power3.out"`, `stagger: 0.06–0.12` ; start `"top 85%"`.
```js
gsap.set(".card", { autoAlpha: 0, y: 32 });
ScrollTrigger.batch(".card", {
  start: "top 85%",
  batchMax: 4,          // borne le stagger par vague
  interval: 0.1,
  once: true,
  onEnter: (els) => gsap.to(els, {
    autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out",
    stagger: 0.08, overwrite: true,
  }),
});
```
CSS-only équivalent : `animation-range: entry 10% cover 30%` (voir SKILL.md §3).
Reduced : `autoAlpha` seul, `duration: 0.2`, pas de `y`.

## P2 — Mask / clip reveal scrubé
Intention : image qui "s'ouvre" en entrant.
```css
@keyframes clip-open {
  from { clip-path: inset(0% 60% 0% 50%); opacity: 0; }
  to   { clip-path: inset(0); opacity: 1; }
}
.media { animation: clip-open linear both; animation-timeline: view(); animation-range: entry 25% cover 50%; }
```
(range et keyframes = exemple Chrome for Developers). Note : `clip-path` déclenche du paint → limiter à 1–2 éléments visibles simultanément.

## P3 — Parallax multicouche
```html
<section class="px"><img class="px__bg" data-y="35"><img class="px__mid" data-y="12"><h2 class="px__fg" data-y="-18"></h2></section>
```
```js
gsap.utils.toArray(".px [data-y]").forEach((el) => {
  gsap.fromTo(el, { yPercent: -el.dataset.y / 2 }, {
    yPercent: el.dataset.y / 2, ease: "none",
    scrollTrigger: { trigger: el.closest(".px"), start: "top bottom", end: "bottom top", scrub: true },
  });
});
```
Image de fond : `height: calc(100% + 35%)` pour couvrir la course. Reduced : ne pas créer les tweens.

## P4 — Pinned scrollytelling (étapes + snap)
Intention : un visuel fixe, des étapes de texte qui changent. Texte court (NN/g).
- `end: "+=" + steps * 100 + "%"`, `scrub: 1`, `snap: { snapTo: "labels", duration: {min: 0.2, max: 0.6}, delay: 0.1, ease: "power3.out" }`.
- Visuel scrubé en `ease: "none"` ; les textes de chaque étape en toggle via `tl.call()` ou des ScrollTriggers séparés (le texte n'est jamais à moitié transparent pendant la lecture).
- Alternative sans scrolljack : `position: sticky` sur le visuel + étapes en flux normal + ScrollTrigger `onToggle` par étape (scroll natif intact — option préférée par défaut).
```js
const steps = gsap.utils.toArray(".step");
steps.forEach((step, i) => ScrollTrigger.create({
  trigger: step, start: "top 60%", end: "bottom 60%",
  onToggle: (self) => self.isActive && setScene(i), // setScene = tween 0.6s power2.inOut sur le visuel sticky
}));
```

## P5 — Horizontal scroll section (+ containerAnimation)
```js
const track = document.querySelector(".h__track");
const scrollTween = gsap.to(track, {
  x: () => -(track.scrollWidth - window.innerWidth),
  ease: "none",                                   // obligatoire pour containerAnimation
  scrollTrigger: {
    trigger: ".h", start: "top top",
    end: () => "+=" + (track.scrollWidth - window.innerWidth),  // 1px vertical = 1px horizontal
    pin: true, scrub: true, anticipatePin: 1, invalidateOnRefresh: true,
  },
});
gsap.utils.toArray(".h__panel h3").forEach((h) => gsap.from(h, {
  yPercent: 100, autoAlpha: 0, ease: "power3.out", duration: 0.6,
  scrollTrigger: { trigger: h, containerAnimation: scrollTween, start: "left 80%" },
}));
```
Règles : end = distance horizontale réelle (vitesse 1:1, sinon ratio perçu faux). Pas de pin/snap sur les triggers enfants. Mobile / reduced : pile verticale via `gsap.matchMedia`.

## P6 — Image sequence canvas scrub (type Apple)
```js
const canvas = document.querySelector("canvas"), ctx = canvas.getContext("2d");
const N = 148, src = (i) => `/seq/${String(i + 1).padStart(4, "0")}.webp`;
const frames = Array.from({ length: N }, (_, i) => { const im = new Image(); im.src = src(i); return im; });
const state = { f: 0 };
const draw = () => { const im = frames[Math.round(state.f)]; if (im.complete) ctx.drawImage(im, 0, 0, canvas.width, canvas.height); };
frames[0].onload = draw;
gsap.to(state, {
  f: N - 1, snap: "f", ease: "none", onUpdate: draw,
  scrollTrigger: { trigger: ".seq", start: "top top", end: "+=300%", pin: true, scrub: true },
});
```
- Index = `min(N-1, floor(progress * N))` (formule CSS-Tricks) ; ici géré par `snap: "f"`.
- Précharger les N frames dans le tableau (pas de réassignation de `src` pendant le scroll) ; dimensionner le canvas une fois : `canvas.width = innerWidth * Math.min(devicePixelRatio, 2)` (idem height) puis redessiner dans `ScrollTrigger.addEventListener("refresh", draw)`.
- Gros N : charger d'abord 1 frame sur 4 pour un scrub grossier immédiat, puis compléter (ordre de chargement craft).
- Budget craft : 60–150 frames, WebP/AVIF, canvas dimensionné `devicePixelRatio` ≤ 2.
- Reduced : afficher une frame clé statique, pas de pin.

## P7 — Progress indicator
CSS : `animation-timeline: scroll(root block)` sur `scaleX` (SKILL.md §3). GSAP : `scaleX` 0→1, `scrub: true`, `start: 0`, `end: "max"`. Toujours `scrub: true` (un indicateur ne doit pas mentir).

## P8 — Scale-down hero / card stack
Hero pinné qui rétrécit pendant que la section suivante monte :
```js
gsap.to(".hero__inner", {
  scale: 0.88, borderRadius: 24, ease: "none",
  scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true, pin: true, pinSpacing: false },
});
```
`pinSpacing: false` → la section suivante recouvre. `borderRadius` = paint ; acceptable sur un seul élément.

## P9 — Text scrub (opacity par mot)
Mots splittés, `opacity: 0.15 → 1`, `stagger: 0.1`, `ease: "none"`, `scrub: true`, start `"top 80%"` end `"bottom 40%"`. À 0.15 le texte est illisible → ce pattern n'est acceptable que pour des titres courts (≤ 20 mots), jamais du body text. Reduced : texte à `opacity: 1`.

## P10 — Velocity skew (micro)
```js
const skew = gsap.quickTo(".skew", "skewY", { duration: 0.3, ease: "power3" });
ScrollTrigger.create({ onUpdate: (s) => skew(gsap.utils.clamp(-8, 8, s.getVelocity() / -300)) });
```
Clamp ±8° (craft). Désactiver en reduced-motion.

## Tableau de choix rapide
| Intention | Pattern | Scrub | Pin |
|---|---|---|---|
| Faire apparaître du contenu lisible | P1/P2 | non / CSS view() | non |
| Profondeur d'ambiance | P3 | true–0.5 | non |
| Expliquer en étapes | P4 (sticky d'abord) | 1 | oui ou sticky |
| Galerie linéaire | P5 | true | oui |
| Objet produit 360 / exploded view | P6 | true | oui |
| Orientation lecture | P7 | true | non |
| Transition de section | P8 | true | oui, pinSpacing false |
