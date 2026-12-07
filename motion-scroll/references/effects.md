# Effets signature — scroll

Effets nommés, vus sur les sites studio et produits. Chaque fiche : rendu, quand / quand éviter, paramètres, code. "Craft" = valeur de praticien à régler à l'œil. Setup supposé : `gsap.registerPlugin(ScrollTrigger)` ; code CSS scroll-driven sous `@supports (animation-timeline: view())` + `prefers-reduced-motion: no-preference` (voir SKILL.md §3, §7).

| # | Effet | Moteur conseillé |
|---|---|---|
| S1 | Sticky stacking cards | CSS sticky + `view-timeline` (ou GSAP) |
| S2 | Text fill on scroll | CSS `background-clip: text` + `view()` |
| S3 | Zoom-through hero | GSAP pin + `expoScale` |
| S4 | Horizontal gallery + velocity skew | GSAP pin + `getVelocity()` |
| S5 | Scroll velocity skew / blur | GSAP ou Motion `useVelocity` |
| S6 | Marquee directionnel | GSAP ticker + `self.direction` |
| S7 | Inner image parallax | CSS `view()` |
| S8 | Clip-path expand to full-bleed | CSS `view()` ou GSAP pin |
| S9 | Split reveal | GSAP pin |
| S10 | Smart header (hide ↓ / show ↑) | ScrollTrigger `direction` |
| S11 | Perspective tilt-in | CSS `view()` |
| S12 | Inertial columns | scrub différencié / ScrollSmoother `data-lag` |

---

## S1 — Sticky stacking cards
Rendu : les cartes se superposent en pile ; chaque carte recouverte recule (scale ↓, assombrie) pendant que la suivante monte.
Quand : étapes de process, services, 3–6 items. Éviter : > 6 cartes (pile illisible), contenu long dans les cartes.
Paramètres : décalage sticky 1–1.5 rem par rang (craft) ; scale final de la carte de rang *i* = `1.1 − 0.1 × (n − i0)` (démo scroll-driven-animations.style) ; chaque carte s'anime sur 1/n du range.

```html
<ul class="cards" style="--n: 4">
  <li class="card" style="--i0: 0"><div class="card__inner">…</div></li> …
</ul>
```
```css
.cards { view-timeline-name: --cards; }
.card { position: sticky; top: calc(8vh + var(--i0) * 1.25rem); }
.card__inner { transform-origin: 50% 0%;
  animation: stack-scale 1ms linear forwards;
  animation-timeline: --cards;
  animation-range: exit-crossing calc(var(--i0) / var(--n) * 100%) exit-crossing calc((var(--i0) + 1) / var(--n) * 100%); }
@keyframes stack-scale { to { transform: scale(calc(1.1 - 0.1 * (var(--n) - var(--i0)))); } }
```
GSAP (assombrissement par calque d'ombre en opacity, pas `filter`, qui repaint) :
```js
const cards = gsap.utils.toArray(".card");
cards.forEach((card, i) => {
  const next = cards[i + 1]; if (!next) return;
  gsap.timeline({ scrollTrigger: { trigger: next, start: "top bottom", end: "top top+=10%", scrub: true } })
    .to(card.querySelector(".card__inner"), { scale: 0.9, ease: "none" }, 0)
    .to(card.querySelector(".card__shade"), { opacity: 0.5, ease: "none" }, 0);
});
```

## S2 — Text fill on scroll
Rendu : un paragraphe-manifeste en gris pâle se remplit de couleur ligne après ligne au fil du scroll.
Quand : statement court (≤ 40 mots) en grand corps. Éviter : body text, plusieurs blocs par écran (paint du `background-position`).
Paramètres (craft) : couleur de base 15–25 % d'opacité ; range `cover 20% cover 60%` (rempli avant le haut d'écran).

```css
.fill-text {                                     /* élément INLINE : le fond est découpé ligne par ligne → remplissage séquentiel */
  display: inline; color: transparent;
  background: linear-gradient(90deg, var(--fg) 50%, color-mix(in srgb, var(--fg) 20%, transparent) 50%) 100% 0 / 200% 100% no-repeat;
  -webkit-background-clip: text; background-clip: text;
  animation: text-fill 1ms linear both; animation-timeline: view(); animation-range: cover 20% cover 60%;
}
@keyframes text-fill { to { background-position: 0 0; } }
```
GSAP : même CSS sans animation, puis `gsap.to(".fill-text", { backgroundPosition: "0% 0%", ease: "none", scrollTrigger: { trigger: ".statement", start: "top 80%", end: "bottom 40%", scrub: true } })`. Reduced motion : `color: var(--fg); background: none`. Variante par mot : patterns.md P9.

## S3 — Zoom-through hero
Rendu : un mot géant sert de fenêtre sur une image/vidéo ; au scroll on plonge dans une lettre jusqu'à ce que l'image remplisse l'écran.
Quand : ouverture de site vitrine, lancement de campagne. Éviter : mot sans lettre épaisse (point d'entrée introuvable), mobile étroit.
Paramètres (craft) : scale 1 → 30–50 ; pin `+=200%` ; `ease: "expoScale(1, 40)"` pour une vitesse de zoom perçue constante ; origine dans le fût d'une lettre.

```html
<section class="zoom">
  <video class="zoom__media" autoplay muted loop playsinline></video>
  <div class="zoom__mask"><svg viewBox="0 0 1000 300"><text x="500" y="230" text-anchor="middle">STUDIO</text></svg></div>
</section>
```
```css
.zoom { position: relative; height: 100vh; overflow: hidden; }
.zoom__media, .zoom__mask { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.zoom__mask { background: #fff; mix-blend-mode: screen; display: grid; place-items: center; } /* texte noir = fenêtre, blanc = opaque */
.zoom__mask text { fill: #000; font: 900 260px/1 sans-serif; }
```
```js
import { ExpoScaleEase } from "gsap/EasePack";
gsap.registerPlugin(ScrollTrigger, ExpoScaleEase);
gsap.timeline({ scrollTrigger: { trigger: ".zoom", start: "top top", end: "+=200%", pin: true, scrub: true } })
  .to(".zoom__mask", { scale: 40, transformOrigin: "47% 55%", ease: "expoScale(1, 40)" })
  .to(".zoom__mask", { autoAlpha: 0, duration: 0.05 }, ">-0.05");
```
Texte en SVG (vectoriel) : un texte HTML scalé ×40 peut être rasterisé flou. Pas de `will-change: transform` permanent sur le masque pour la même raison.

## S4 — Horizontal gallery + velocity skew
Rendu : la section se fige et défile latéralement ; les panneaux se penchent dans le sens et selon la vitesse du scroll, puis se redressent.
Quand : galerie de projets, timeline. Éviter : mobile (pile verticale), texte de lecture dans les panneaux.
Paramètres (craft) : base patterns.md P5 ; skewX clamp ±10°, `vélocité / -300` ; retour 0.8 s `power3`.

```js
const track = document.querySelector(".h__track");
const dist = () => track.scrollWidth - innerWidth;
const proxy = { skew: 0 }, setSkew = gsap.quickSetter(".h__panel", "skewX", "deg"), clamp = gsap.utils.clamp(-10, 10);
gsap.set(".h__panel", { transformOrigin: "50% 50%", force3D: true });
gsap.to(track, {
  x: () => -dist(), ease: "none",
  scrollTrigger: {
    trigger: ".h", start: "top top", end: () => "+=" + dist(), pin: true, scrub: true, invalidateOnRefresh: true,
    onUpdate: (self) => {
      const skew = clamp(self.getVelocity() / -300);
      if (Math.abs(skew) > Math.abs(proxy.skew)) {       // ne monte qu'avec un pic, puis retombe tout seul
        proxy.skew = skew;
        gsap.to(proxy, { skew: 0, duration: 0.8, ease: "power3", overwrite: true, onUpdate: () => setSkew(proxy.skew) });
      }
    },
  },
});
```

## S5 — Scroll velocity skew / blur
Rendu : toute une colonne d'images se cisaille (ou floute légèrement) quand on scrolle vite, net à l'arrêt.
Quand : galeries, pages "editorial". Éviter : texte, formulaires ; blur sur plus de 2–3 images (paint).
Paramètres (craft) : skewY ±8° ; blur ≤ 4 px ; même pattern "pic puis retombée" que S4.

```js
const proxy = { v: 0 }, setSkew = gsap.quickSetter(".skew", "skewY", "deg"), clamp = gsap.utils.clamp(-8, 8);
ScrollTrigger.create({
  onUpdate: (self) => {
    const v = clamp(self.getVelocity() / -300);
    if (Math.abs(v) > Math.abs(proxy.v)) {
      proxy.v = v;
      gsap.to(proxy, { v: 0, duration: 0.8, ease: "power3", overwrite: true,
        onUpdate: () => setSkew(proxy.v) });           // blur : el.style.filter = `blur(${Math.abs(proxy.v) * 0.5}px)`
    }
  },
});
```
Motion :
```jsx
const { scrollY } = useScroll();
const velocity = useVelocity(scrollY);                          // px/s, retombe à 0 à l'arrêt
const smooth = useSpring(velocity, { stiffness: 400, damping: 50 });
const skewY = useTransform(smooth, [-3000, 0, 3000], [-8, 0, 8]); // clamp par défaut
<motion.div style={{ skewY }} />
```
Avec Lenis : `lenis.on("scroll", (l) => …l.velocity…)` (vélocité lissée, signe = sens).

## S6 — Marquee directionnel
Rendu : un bandeau défile en continu ; il change de sens quand on change de sens de scroll et accélère avec la vitesse, puis revient à sa vitesse de croisière.
Quand : bandeau de clients, slogan. Éviter : contenu à lire (logos uniquement ou mots courts), > 1 marquee par écran.
Paramètres (craft) : croisière 50–80 px/s ; boost = |vélocité|/2, plafond 1 500 px/s ; décroissance 0.92 par frame à 60 fps.

```js
const track = document.querySelector(".marquee__track");   // contenu dupliqué 2× ; aria-hidden sur la copie
const setX = gsap.quickSetter(track, "x", "px");
let half = track.scrollWidth / 2, x = 0, dir = -1, boost = 0;
const BASE = 60;
ScrollTrigger.addEventListener("refresh", () => (half = track.scrollWidth / 2));
ScrollTrigger.create({ onUpdate: (s) => { dir = s.direction === 1 ? -1 : 1; boost = Math.min(Math.abs(s.getVelocity()) / 2, 1500); } });
gsap.ticker.add((time, dt) => {                              // dt en ms
  boost *= Math.pow(0.92, dt / 16.67);                       // indépendant du refresh rate
  x = gsap.utils.wrap(-half, 0, x + dir * (BASE + boost) * dt / 1000);
  setX(x);
});
```
WCAG 2.2.2 : bouton pause si le marquee dure > 5 s à côté d'autre contenu ; reduced motion : statique.

## S7 — Inner image parallax
Rendu : le cadre défile normalement, l'image glisse plus lentement à l'intérieur (effet fenêtre).
Quand : toutes les images éditoriales. C'est le parallax le plus sûr : le layout ne bouge pas.
Paramètres (craft) : image 115–125 % de la hauteur du cadre ; course = l'excédent.

```css
.frame { overflow: hidden; aspect-ratio: 4 / 5; }
.frame img { width: 100%; height: 120%; object-fit: cover;
  animation: inner-px 1ms linear both; animation-timeline: view(); animation-range: cover 0% cover 100%; }
@keyframes inner-px { from { transform: translateY(-16.67%); } to { transform: translateY(0); } } /* 20 % du cadre = 16.67 % de l'image */
```
`view()` prend le plus proche ancêtre scrollable ; le sujet est l'image elle-même, dont la box non transformée suit le cadre.

## S8 — Clip-path expand to full-bleed
Rendu : une image encadrée avec marges et coins arrondis s'ouvre jusqu'aux bords de l'écran en entrant.
Quand : transition entre intro et section média. Éviter : plusieurs simultanées (paint du clip-path).
Paramètres (craft) : départ `inset(12% 18% round 24px)` ; range `entry 0% cover 50%`.

```css
.expand { animation: expand 1ms linear both; animation-timeline: view(); animation-range: entry 0% cover 50%; }
@keyframes expand { from { clip-path: inset(12% 18% round 24px); } to { clip-path: inset(0 round 0); } }
```
Version pinée : `gsap.fromTo(".expand", { clipPath: "inset(12% 18% round 24px)" }, { clipPath: "inset(0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: ".expand", start: "center center", end: "+=100%", pin: true, scrub: true } })`.

## S9 — Split reveal
Rendu : le visuel hero se fend en deux moitiés qui s'écartent latéralement et dévoilent la section dessous.
Quand : transition hero → contenu, lancement produit. Éviter : visuel avec sujet centré (coupé en deux pendant tout le scroll).
Paramètres (craft) : pin `+=100%` ; moitiés `xPercent ∓ 100` ; contenu dessous `scale 0.9 → 1`.

```css
.split { position: relative; height: 100vh; overflow: hidden; }
.split__half { position: absolute; inset: 0; background: url(hero.jpg) center / cover; }
.split__half--l { clip-path: inset(0 50% 0 0); } .split__half--r { clip-path: inset(0 0 0 50%); }
```
```js
gsap.timeline({ scrollTrigger: { trigger: ".split", start: "top top", end: "+=100%", pin: true, scrub: true } })
  .to(".split__half--l", { xPercent: -100, ease: "none" }, 0)
  .to(".split__half--r", { xPercent: 100, ease: "none" }, 0)
  .from(".split__under", { scale: 0.9, ease: "none" }, 0);
```

## S10 — Smart header
Rendu : le header se cache au scroll vers le bas et réapparaît dès qu'on remonte.
Paramètres (craft) : seuil 64 px avant de cacher ; 250 ms `power2.out`.

```js
const show = gsap.from("header", { yPercent: -100, paused: true, duration: 0.25, ease: "power2.out" }).progress(1);
ScrollTrigger.create({
  start: 64, end: "max",
  onUpdate: (self) => (self.direction === -1 ? show.play() : show.reverse()),
  onLeaveBack: () => show.play(),           // revenu en haut de page : toujours visible
});
```
Focus clavier dans le header → forcer `show.play()` (sinon lien focalisé invisible).

## S11 — Perspective tilt-in
Rendu : une capture produit couchée en perspective se redresse face caméra en entrant dans l'écran.
Quand : screenshot d'app, mockup. Éviter : plusieurs éléments côte à côte (perspectives divergentes).
Paramètres (craft) : rotateX 20–30°, perspective 1 200 px, origine bas ; range `entry 0% cover 40%`.

```css
.screen { transform-origin: 50% 100%;
  animation: tilt-in 1ms linear both; animation-timeline: view(); animation-range: entry 0% cover 40%; }
@keyframes tilt-in { from { transform: perspective(1200px) rotateX(25deg) scale(0.9); opacity: 0.4; } }
```

## S12 — Inertial columns
Rendu : en scroll, les colonnes d'une grille se décalent légèrement les unes des autres puis se réalignent à l'arrêt, comme si elles avaient chacune leur inertie.
Quand : grilles d'images (portfolio, moodboard). Éviter : grilles avec texte aligné entre colonnes.
Paramètres (craft) : même course, `scrub` différent par colonne (0.4 / 0.8 / 1.2) — le lag crée le décalage.

```js
gsap.utils.toArray(".col").forEach((col, i) => {
  gsap.to(col, { yPercent: -10, ease: "none",
    scrollTrigger: { trigger: ".grid", start: "top bottom", end: "bottom top", scrub: 0.4 + i * 0.4 } });
});
```
Avec ScrollSmoother (gratuit, remplace Lenis — ne pas cumuler) : `ScrollSmoother.create({ wrapper: "#smooth-wrapper", content: "#smooth-content", smooth: 1, effects: true })` puis `data-lag="0.1"`, `"0.2"`, `"0.3"` sur les colonnes.
