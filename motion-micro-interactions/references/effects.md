# Effets signature — micro-interactions

Effets nommés, reconnaissables, utilisés sur les sites studio et les produits craft. Chaque fiche : rendu, quand l'utiliser / l'éviter, paramètres, code. "Craft" = valeur de praticien à régler à l'œil, pas une norme.

Règle transverse : tout effet piloté par le curseur est gardé derrière
```js
const canHover = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches;
```
Imports : `import gsap from "gsap"` (3.13+, tous plugins gratuits) ; `import { motion, AnimatePresence, useMotionValue, useSpring, useTransform, useMotionTemplate } from "motion/react"`.

| # | Effet | Usage type |
|---|---|---|
| E1 | Magnetic button | CTA principal, liens de nav sur site vitrine |
| E2 | Tilt 3D spring + glare | carte produit, carte membre, visuel hero |
| E3 | Spotlight border | grille de features sur fond sombre |
| E4 | Text roll | boutons et liens de nav |
| E5 | Direction-aware hover fill | lignes de liste, boutons outline |
| E6 | Morphing icon | play/pause, menu/close, copy/check |
| E7 | Dynamic Island morph | statut, lecteur, notification compacte |
| E8 | Gooey / metaball | FAB qui se divise, indicateur d'onglet liquide |
| E9 | Cursor image reveal | liste de projets d'un portfolio |
| E10 | Velocity-stretch cursor | curseur custom de site créatif |
| E11 | Sonner toast stacking | notifications empilées |
| E12 | Hold-to-confirm | action destructive sans modal |
| E13 | Ripple from origin | feedback tactile Material |
| E14 | Shiny text sweep | badge "nouveau", CTA de lancement |

---

## E1 — Magnetic button
Rendu : le bouton est aspiré vers le curseur quand il s'approche, le label bouge un peu moins (effet de profondeur), retour amorti à la sortie.
Quand : 1–2 CTA par page sur un site vitrine/agence. Éviter : formulaires, nav dense, UI produit (la cible bouge = Fitts dégradé).
Paramètres (craft) : zone d'attraction = bouton + 24 px ; `pull` 0.25–0.4 (bouton), label 0.1–0.2 ; amplitude max ~12 px ; suivi 0.4 s `power3`.

```css
.magnetic-zone { display: inline-block; padding: 24px; margin: -24px; } /* agrandit la zone sans décaler le layout */
```
```js
function magnetic(zone, { pull = 0.35, labelPull = 0.15 } = {}) {
  if (!canHover) return;
  const btn = zone.querySelector("button"), label = btn.querySelector(".label");
  const q = (el, p) => gsap.quickTo(el, p, { duration: 0.4, ease: "power3" });
  const bx = q(btn, "x"), by = q(btn, "y"), lx = q(label, "x"), ly = q(label, "y");
  zone.addEventListener("pointermove", (e) => {
    const r = zone.getBoundingClientRect();          // zone non transformée : pas de boucle de feedback
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    bx(dx * pull); by(dy * pull); lx(dx * labelPull); ly(dy * labelPull);
  });
  zone.addEventListener("pointerleave", () => { bx(0); by(0); lx(0); ly(0); });
}
```
Motion (retour avec léger rebond grâce au spring) :
```jsx
function Magnetic({ children, pull = 0.35 }) {
  const cfg = { stiffness: 150, damping: 15, mass: 0.1 };
  const x = useSpring(0, cfg), y = useSpring(0, cfg);
  return (
    <div className="magnetic-zone"
      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * pull); y.set((e.clientY - r.top - r.height / 2) * pull); }}
      onPointerLeave={() => { x.set(0); y.set(0); }}>
      <motion.button style={{ x, y }}>{children}</motion.button>
    </div>
  );
}
```

## E2 — Tilt 3D spring + glare
Rendu : la carte pivote sous le curseur comme une plaque, un reflet radial suit le pointeur.
Quand : objets "physiques" (carte bancaire, ticket, pochette). Éviter : cartes contenant du texte long (lecture), grilles > 6 éléments.
Paramètres (craft) : `perspective` 800–1200 px sur le parent ; rotation max 6–10° ; spring 300/30 (ζ 0.87) ; glare opacity 0.15–0.3 ; calques internes `translateZ(20–40px)` pour la parallaxe.

```jsx
function Tilt({ children, max = 8 }) {
  const mx = useMotionValue(0.5), my = useMotionValue(0.5);
  const cfg = { stiffness: 300, damping: 30 };
  const rotateX = useSpring(useTransform(my, [0, 1], [max, -max]), cfg);  // haut survolé → le haut recule
  const rotateY = useSpring(useTransform(mx, [0, 1], [-max, max]), cfg);
  const gx = useTransform(mx, (v) => `${v * 100}%`), gy = useTransform(my, (v) => `${v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(circle at ${gx} ${gy}, rgb(255 255 255 / .25), transparent 60%)`;
  return (
    <div style={{ perspective: 1000 }}>
      <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d", position: "relative" }}
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width); my.set((e.clientY - r.top) / r.height); }}
        onPointerLeave={() => { mx.set(0.5); my.set(0.5); }}>
        {children}
        <motion.div aria-hidden style={{ position: "absolute", inset: 0, borderRadius: "inherit",
          background: glare, pointerEvents: "none", mixBlendMode: "overlay" }} />
      </motion.div>
    </div>
  );
}
```
Mesurer sur la carte transformée introduit un léger biais près des bords ; acceptable sous 10°. Au-delà, mesurer un wrapper non transformé.

## E3 — Spotlight border
Rendu : un halo suit le curseur et éclaire la bordure 1 px des cartes, y compris les voisines (lumière partagée sur la grille).
Quand : grilles de features sur fond sombre. Éviter : fond clair (halo invisible), mobile.
Paramètres (craft) : rayon 200–300 px ; blanc 30–50 % ; fade-in 200 ms.

```css
.spot { position: relative; border-radius: 16px; }
.spot::before {
  content: ""; position: absolute; inset: 0; padding: 1px; border-radius: inherit; pointer-events: none;
  background: radial-gradient(240px circle at var(--mx, -999px) var(--my, -999px), rgb(255 255 255 / .45), transparent 60%);
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask-composite: exclude;                       /* ne garde que l'anneau de 1 px */
  opacity: 0; transition: opacity 200ms ease-out;
}
.grid:hover .spot::before { opacity: 1; }
```
```js
grid.addEventListener("pointermove", (e) => {
  for (const c of cards) {
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", `${e.clientX - r.left}px`);
    c.style.setProperty("--my", `${e.clientY - r.top}px`);
  }
});
```
Variante "fond" : même gradient sans mask, sur `::after`, opacity 0.06–0.1.

## E4 — Text roll
Rendu : au hover, chaque lettre monte et laisse place à sa copie venant du bas, en vague.
Quand : boutons, liens de nav, CTA texte. Éviter : paragraphes, labels > 20 caractères (vague trop longue).
Paramètres (craft) : 400–500 ms `cubic-bezier(0.76, 0, 0.24, 1)` ; stagger 15–25 ms/lettre ; total < 700 ms.

```html
<a class="roll" href="#" aria-label="Projets"><span aria-hidden="true" style="--i:0">P</span><span aria-hidden="true" style="--i:1">r</span>…</a>
```
```css
.roll { display: inline-flex; overflow: hidden; line-height: 1.2; height: 1.2em; }
.roll > span { white-space: pre; text-shadow: 0 1.2em currentColor;       /* la copie = ombre décalée d'une ligne */
  transition: transform 450ms cubic-bezier(0.76, 0, 0.24, 1) calc(var(--i) * 18ms); }
.roll:hover > span, .roll:focus-visible > span { transform: translateY(-1.2em); }
@media (prefers-reduced-motion: reduce) { .roll > span { transition: none; } }
```
Split automatique : GSAP SplitText (`type: "chars"`, gratuit) ou un `map` sur la chaîne.

## E5 — Direction-aware hover fill
Rendu : le fond se remplit depuis le bord par lequel le curseur entre et se vide vers celui par lequel il sort.
Quand : lignes de tableau/liste, boutons outline. Éviter : petites cibles (< 40 px, direction illisible).
Paramètres (craft) : 300–400 ms `--ease-out-quint`.

```css
.fill { position: relative; isolation: isolate; }
.fill::before { content: ""; position: absolute; inset: 0; z-index: -1; background: var(--accent);
  transform: scaleX(0); transition: transform 350ms cubic-bezier(0.22, 1, 0.36, 1); }
.fill[data-from="top"]::before, .fill[data-from="bottom"]::before { transform: scaleY(0); }
.fill[data-from="left"]::before   { transform-origin: left; }
.fill[data-from="right"]::before  { transform-origin: right; }
.fill[data-from="top"]::before    { transform-origin: top; }
.fill[data-from="bottom"]::before { transform-origin: bottom; }
.fill:hover::before { transform: none; }
```
```js
const side = (el, e) => {
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; // normalisé : marche sur un rectangle
  return Math.abs(x) > Math.abs(y) ? (x > 0 ? "right" : "left") : (y > 0 ? "bottom" : "top");
};
el.addEventListener("pointerenter", (e) => (el.dataset.from = side(el, e)));
el.addEventListener("pointerleave", (e) => (el.dataset.from = side(el, e))); // à scale 1 le changement d'origine est invisible
```

## E6 — Morphing icon
Rendu : l'icône change d'état sans "pop" (play → pause, menu → close, copy → check).
Quand : toggles d'état dans le même slot. Éviter : icônes sans lien sémantique (un morph suggère une transformation).
Trois niveaux :
1. **Swap avec blur** (le plus robuste) : sortant/entrant `opacity 0, scale 0.5, blur(4px)`, 200 ms ou spring `bounce: 0` (craft).
```jsx
<AnimatePresence mode="popLayout" initial={false}>
  <motion.span key={state} initial={{ opacity: 0, scale: 0.5, filter: "blur(4px)" }}
    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} exit={{ opacity: 0, scale: 0.5, filter: "blur(4px)" }}
    transition={{ type: "spring", visualDuration: 0.2, bounce: 0 }}>{icons[state]}</motion.span>
</AnimatePresence>
```
2. **Vrai morph de path** (GSAP MorphSVG, gratuit depuis 3.13) : 250–350 ms `power2.inOut`.
```js
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
gsap.registerPlugin(MorphSVGPlugin);
gsap.to("#icon-path", { morphSVG: "#pause-path", duration: 0.3, ease: "power2.inOut" }); // shapeIndex pour régler l'appariement des points
```
3. **Burger → X** en deux temps (converger puis tourner ; inverse à la fermeture) :
```css
.burger span { display: block; height: 2px; transition: translate 150ms ease 150ms, rotate 150ms ease; }
.burger[aria-expanded="true"] span { transition: translate 150ms ease, rotate 150ms ease 150ms; }
.burger[aria-expanded="true"] span:first-child { translate: 0 4px;  rotate: 45deg; }   /* lignes espacées de 8 px */
.burger[aria-expanded="true"] span:last-child  { translate: 0 -4px; rotate: -45deg; }
```

## E7 — Dynamic Island morph
Rendu : une pilule noire change de taille et de rayon en continu, le contenu se fond en flou entre deux états.
Quand : statut persistant (lecture, upload, appel, timer), notifications compactes. Éviter : contenu > 3 lignes (devient un modal).
Paramètres (craft) : conteneur spring `visualDuration 0.45, bounce 0.3` ; contenu 200 ms blur 4 px ; rayon pilule ≈ hauteur/2.

```jsx
function useSize() {
  const ref = useRef(null); const [size, setSize] = useState(null);
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setSize({ width: e.borderBoxSize[0].inlineSize, height: e.borderBoxSize[0].blockSize }));
    ro.observe(ref.current); return () => ro.disconnect();
  }, []);
  return [ref, size];
}
function Island({ view, children }) {
  const [ref, size] = useSize();
  return (
    <motion.div className="island" style={{ overflow: "hidden", background: "#000" }}
      animate={size ? { ...size, borderRadius: view === "compact" ? 20 : 32 } : undefined}
      transition={{ type: "spring", visualDuration: 0.45, bounce: 0.3 }}>
      <div ref={ref} style={{ width: "max-content", position: "relative" }}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={view} initial={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} exit={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
```
On anime `width/height` mesurés plutôt que `layout` : sur un petit élément le coût layout est négligeable et le contenu n'est jamais déformé par le scale.

## E8 — Gooey / metaball
Rendu : deux formes qui s'approchent fusionnent comme du liquide, puis se séparent en s'étirant.
Quand : FAB qui éclate en actions, indicateur d'onglet, loader. Éviter : texte (bavure), grandes surfaces (coût filtre), Safari sur éléments HTML (support des filtres SVG instable — utiliser des éléments SVG).
Paramètres (css-tricks) : blur `stdDeviation 10`, matrice alpha `18 -7` (seuil ≈ 0.39–0.44 d'alpha) ; formes à angles vifs : `19 -9` + `feComposite operator="atop"`.

```html
<svg width="0" height="0" aria-hidden="true"><filter id="goo">
  <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
  <feColorMatrix in="blur" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="goo" />
  <feBlend in="SourceGraphic" in2="goo" />
</filter></svg>
<div class="goo"><span class="blob a"></span><span class="blob b"></span></div>
```
```css
.goo { filter: url(#goo); padding: 40px; background: transparent; } /* marge > blur sinon bords coupés */
```
```js
gsap.to(".blob.b", { x: 80, duration: 0.6, ease: "power3.inOut", yoyo: true, repeat: 1 });
```
Le filtre va sur le conteneur, jamais sur chaque forme ; fond transparent (le seuil agit sur l'alpha).

## E9 — Cursor image reveal
Rendu : en survolant une liste de titres, une image flotte sous le curseur avec du retard et s'incline dans le sens du mouvement.
Quand : liste de projets/articles d'un portfolio. Éviter : listes en grille, tactile.
Paramètres (craft) : suivi 0.5–0.7 s `power3` ; inclinaison ∝ retard, clamp ±12° ; entrée `scale 0.8 → 1` 400 ms.

```js
const img = document.querySelector(".reveal-img"); // position: fixed; top: 0; left: 0; pointer-events: none
gsap.set(img, { xPercent: -50, yPercent: -50, scale: 0.8, autoAlpha: 0 });
const xTo = gsap.quickTo(img, "x", { duration: 0.6, ease: "power3" });
const yTo = gsap.quickTo(img, "y", { duration: 0.6, ease: "power3" });
let tx = 0;
list.addEventListener("pointermove", (e) => { tx = e.clientX; xTo(e.clientX); yTo(e.clientY); });
gsap.ticker.add(() => {                        // rotation = retard horizontal → revient à 0 quand l'image rattrape
  const lag = tx - gsap.getProperty(img, "x");
  gsap.set(img, { rotation: gsap.utils.clamp(-12, 12, lag * 0.05) });
});
items.forEach((it) => {
  it.addEventListener("pointerenter", () => { img.src = it.dataset.img;
    gsap.to(img, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "power3.out", overwrite: "auto" }); });
  it.addEventListener("pointerleave", () => gsap.to(img, { autoAlpha: 0, scale: 0.8, duration: 0.25, ease: "power2.in", overwrite: "auto" }));
});
```
Précharger les images (`new Image().src = …`) sinon flash au premier survol.

## E10 — Velocity-stretch cursor
Rendu : un curseur rond qui s'étire dans la direction du mouvement et redevient rond à l'arrêt (squash & stretch à volume constant).
Quand : sites créatifs, curseur custom. Éviter : produit, accessibilité (garder le curseur natif visible si le custom porte une info).
Paramètres (craft) : suivi 0.35 s ; stretch `1 + distance/150`, clamp 1–1.6 ; `scaleY = 1/scaleX`.

```js
const c = document.querySelector(".cursor");   // position: fixed; pointer-events: none; border-radius: 50%
gsap.set(c, { xPercent: -50, yPercent: -50 });
const xTo = gsap.quickTo(c, "x", { duration: 0.35, ease: "power3" });
const yTo = gsap.quickTo(c, "y", { duration: 0.35, ease: "power3" });
const p = { x: 0, y: 0 };
addEventListener("pointermove", (e) => { p.x = e.clientX; p.y = e.clientY; xTo(p.x); yTo(p.y); });
gsap.ticker.add(() => {
  const dx = p.x - gsap.getProperty(c, "x"), dy = p.y - gsap.getProperty(c, "y");
  const s = gsap.utils.clamp(1, 1.6, 1 + Math.hypot(dx, dy) / 150);
  gsap.set(c, { rotation: Math.atan2(dy, dx) * 180 / Math.PI, scaleX: s, scaleY: 1 / s });
});
```

## E11 — Sonner toast stacking
Rendu : les toasts s'empilent en profondeur (chaque toast arrière plus petit et décalé), le stack se déplie au hover.
Quand : notifications multiples. Éviter : messages qui exigent une action (utiliser une bannière ou un dialog).
Paramètres (Sonner, article d'Emil Kowalski) : décalage 14 px et `scale −0.05` par rang ; tous les toasts repliés prennent la hauteur du toast de devant ; entrée `transition: transform 400ms ease` depuis `translateY(100%)` (transition, pas keyframes → interruptible) ; durée de vie 4 s, **timer en pause au hover et quand `document.hidden`** ; swipe : dismiss si distance ≥ seuil ou vélocité > 0.11 px/ms ; swipe dans le mauvais sens = friction ; pseudo-élément `::after` qui comble les espaces pour garder le hover pendant le déplié.

```css
[data-toast] { position: absolute; bottom: 0; left: 0; right: 0; --i: 0;
  transform: translateY(calc(var(--i) * -14px)) scale(calc(1 - var(--i) * 0.05));
  transition: transform 400ms ease, opacity 400ms ease; }
[data-toast][data-mounted="false"] { transform: translateY(100%); opacity: 0; }
.toaster:hover [data-toast] { transform: translateY(calc(var(--offset) * -1)); }  /* --offset = Σ hauteurs avant + gap·i, calculé en JS */
```

## E12 — Hold-to-confirm
Rendu : maintenir le bouton remplit progressivement le fond ; relâcher avant la fin le vide rapidement ; à 100 % l'action part.
Quand : suppression, déconnexion d'appareil, action irréversible sans modal. Éviter : actions fréquentes.
Paramètres (craft) : remplissage 1.5–2 s `linear` (le temps doit se lire comme une jauge) ; retour 200 ms ease-out (asymétrie). Alternative clavier obligatoire (bouton + confirmation).

```css
.hold { position: relative; overflow: hidden; isolation: isolate; }
.hold::before { content: ""; position: absolute; inset: 0; z-index: -1; background: var(--danger);
  clip-path: inset(0 100% 0 0); transition: clip-path 200ms ease-out; }
.hold:active::before { clip-path: inset(0 0 0 0); transition: clip-path 1600ms linear; }
```
```js
btn.addEventListener("transitionend", (e) => {
  if (e.pseudoElement === "::before" && btn.matches(":active")) confirmAction();
});
```

## E13 — Ripple from origin
Rendu : une onde circulaire part du point de contact et remplit le bouton.
Quand : UI Material / Android, surfaces tactiles. Éviter : UI desktop minimaliste (bruyant), boutons < 32 px.
Paramètres (craft) : rayon = distance au coin le plus éloigné ; 400–450 ms `cubic-bezier(0.2, 0, 0, 1)` ; opacity 0.2–0.3 → 0. Seule exception légitime au `scale(0)` : une onde naît d'un point.

```js
btn.addEventListener("pointerdown", (e) => {
  const r = btn.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  const R = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
  const dot = Object.assign(document.createElement("span"), { className: "ripple" }); // absolute, border-radius 50%, bg currentColor
  Object.assign(dot.style, { left: `${x - R}px`, top: `${y - R}px`, width: `${2 * R}px`, height: `${2 * R}px` });
  btn.append(dot);
  dot.animate([{ transform: "scale(0)", opacity: 0.25 }, { transform: "scale(1)", opacity: 0 }],
    { duration: 450, easing: "cubic-bezier(0.2, 0, 0, 1)" }).onfinish = () => dot.remove();
});
```
Bouton : `position: relative; overflow: hidden`.

## E14 — Shiny text sweep
Rendu : un reflet lumineux traverse le texte en diagonale.
Quand : badge "nouveau", CTA de lancement, 1 occurrence par écran. Éviter : texte courant, boucle infinie (WCAG 2.2.2 : > 5 s auto = pause requise).
Paramètres (craft) : bande 20 % de large, 110° ; 2–2.5 s `linear` ; 2 itérations ou au hover.

```css
.shiny {
  background: linear-gradient(110deg, var(--fg) 40%, #fff 50%, var(--fg) 60%) 0 0 / 250% 100%;
  -webkit-background-clip: text; background-clip: text; color: transparent;
  animation: shine 2.4s linear 2;          /* 4.8 s au total : sous le seuil des 5 s */
}
@keyframes shine { from { background-position: 100% 0; } to { background-position: 0 0; } }
@media (prefers-reduced-motion: reduce) { .shiny { animation: none; color: var(--fg); background: none; } }
```
