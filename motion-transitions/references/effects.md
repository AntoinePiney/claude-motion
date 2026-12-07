# Effets signature — transitions

Effets nommés et reconnaissables. Chaque fiche : rendu, quand / quand éviter, paramètres, code. "Craft" = valeur de praticien, à régler à l'œil. Toujours tester `document.startViewTransition` avant appel et prévoir le chemin reduced-motion (SKILL.md §10).

Piège commun aux View Transitions custom sur `root` : le UA met `mix-blend-mode: plus-lighter` sur old/new. Dès qu'old et new sont tous deux à opacity 1 (wipe, curtain, push), forcer `mix-blend-mode: normal`, sinon l'image est surexposée.

| # | Effet | Usage type |
|---|---|---|
| T1 | Circle reveal depuis le clic | toggle dark mode, changement de section |
| T2 | Shared element + blur bridging | titre/en-tête qui change de texte en voyageant |
| T3 | Page curtain (bandes ou wipe) | navigation d'un site vitrine |
| T4 | Grid / pixel dissolve | transition de chapitre, campagne |
| T5 | Staggered menu overlay | menu plein écran |
| T6 | Expandable card (layout + crossfade masking) | carte → détail |
| T7 | Tab indicator glide | onglets, segmented control |
| T8 | Vaul drawer physics | bottom sheet mobile |
| T9 | Origin-aware popover natif | menus, popovers sans lib |
| T10 | Morphing popover | bouton qui devient panneau |
| T11 | iOS push parallax | navigation hiérarchique mobile |
| T12 | Photo zoom (thumbnail → lightbox) | galerie |

---

## T1 — Circle reveal depuis le clic
Rendu : le nouvel état s'ouvre en cercle depuis le point cliqué jusqu'au coin le plus éloigné.
Quand : changement de thème, bascule de mode. Éviter : navigation fréquente (500 ms à chaque fois), clic clavier (pas de coordonnées → partir du centre ou du bouton).
Paramètres : rayon final = `Math.hypot(max(x, W−x), max(y, H−y))` ; Chrome docs : 500 ms `ease-in` ; craft pour un theme toggle : 450–600 ms `cubic-bezier(0.65, 0, 0.35, 1)`.

```js
let lastClick;
addEventListener("click", (e) => (lastClick = e));

function circleReveal(update) {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return update();
  const x = lastClick?.clientX ?? innerWidth / 2, y = lastClick?.clientY ?? innerHeight / 2;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const t = document.startViewTransition(update);
  t.ready.then(() => document.documentElement.animate(
    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
    { duration: 500, easing: "ease-in", pseudoElement: "::view-transition-new(root)" }));
}
```
```css
::view-transition-old(root), ::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
```
Variante "rétractation" (retour au thème clair) : animer `::view-transition-old(root)` de `circle(r)` vers `circle(0)` et lui donner `z-index: 1`.

## T2 — Shared element + blur bridging
Rendu : un titre voyage d'une position à l'autre ; son ancien et son nouveau texte se fondent à travers un léger flou au lieu de s'étirer.
Quand : en-tête de carte → titre de page, label de bouton qui change. Éviter : textes longs multi-lignes (le group interpole des bounds très différents).
Paramètres (craft) : group 300–400 ms `cubic-bezier(0.2, 0, 0, 1)` ; old/new 200 ms, blur 4–8 px.

```css
.card-title, .page-title { view-transition-name: title; }   /* un seul rendu à la fois */
::view-transition-group(title) { animation-duration: 350ms; animation-timing-function: cubic-bezier(0.2, 0, 0, 1); }
::view-transition-old(title) { animation: 200ms ease-out both vt-blur-out; height: 100%; object-fit: none; object-position: left top; }
::view-transition-new(title) { animation: 200ms ease-out both vt-blur-in;  height: 100%; object-fit: none; object-position: left top; }
@keyframes vt-blur-out { to   { opacity: 0; filter: blur(6px); } }
@keyframes vt-blur-in  { from { opacity: 0; filter: blur(6px); } }
```
`object-fit: none` + ancrage haut-gauche : le texte n'est jamais étiré, il est recadré. Ici on garde le `plus-lighter` UA (crossfade).
Motion : élément `layoutId="title"` contenant un `AnimatePresence mode="popLayout"` dont l'enfant keyé sur le texte fait `opacity + filter: blur(6px)` en 0.2 s.

## T3 — Page curtain
Rendu : des bandes de couleur montent et couvrent l'écran en cascade, la page change dessous, puis elles se retirent vers le haut.
Quand : sites vitrine, portfolios, transitions de chapitre. Éviter : produit/app (1.2–1.6 s par navigation), contenus chargés lentement (le rideau masque une attente non bornée → timeout).
Paramètres (craft) : 4–6 bandes ; 0.6 s par phase `power4.inOut` ; stagger 0.05 s ; origine bas à l'entrée, haut à la sortie (le rideau "traverse").

```js
async function curtain(swap) {
  const panels = gsap.utils.toArray(".curtain__panel"); // fixed, inset 0, flex de 5 bandes, z-index max
  await gsap.fromTo(panels, { scaleY: 0, transformOrigin: "50% 100%" },
    { scaleY: 1, duration: 0.6, ease: "power4.inOut", stagger: 0.05 });
  await swap();                                         // changer la route / le DOM, restaurer le scroll
  await gsap.to(panels, { scaleY: 0, transformOrigin: "50% 0%", duration: 0.6, ease: "power4.inOut", stagger: 0.05 });
}
```
Version View Transitions (wipe vertical sans couleur intermédiaire, ancienne page qui recule) :
```css
::view-transition-old(root) { animation: 700ms cubic-bezier(0.76, 0, 0.24, 1) both vt-push-up; mix-blend-mode: normal; }
::view-transition-new(root) { animation: 700ms cubic-bezier(0.76, 0, 0.24, 1) both vt-wipe-up;  mix-blend-mode: normal; }
@keyframes vt-push-up { to   { transform: translateY(-15%); filter: brightness(0.7); } }
@keyframes vt-wipe-up { from { clip-path: inset(100% 0 0 0); } }
```

## T4 — Grid / pixel dissolve
Rendu : une grille de carrés couvre l'écran en vague diagonale, puis se dissout dans l'autre sens.
Quand : transitions de campagne, univers digital/tech. Éviter : texte visible sous la grille pendant > 300 ms.
Paramètres (craft) : grille 8×5 (≈ carrés sur 16:10) ; 0.3 s par cellule, vague totale `amount: 0.4` ; `scale 1.02` pour supprimer les jointures d'un pixel.

```js
async function gridDissolve(swap) {          // .cell × 40 dans une grille CSS fixed 8 colonnes × 5 lignes
  gsap.set(".cell", { scale: 0 });
  await gsap.to(".cell", { scale: 1.02, duration: 0.3, ease: "power2.in", stagger: { grid: [5, 8], from: "start", amount: 0.4 } });
  await swap();
  await gsap.to(".cell", { scale: 0, duration: 0.3, ease: "power2.out", stagger: { grid: [5, 8], from: "end", amount: 0.4 } });
}
```
`from: "center"` = explosion depuis le centre ; `from: [0.8, 0.2]` (ratios x, y) ou un index de cellule = vague depuis le point cliqué.

## T5 — Staggered menu overlay
Rendu : un panneau plein écran se déroule du haut, les liens surgissent ligne par ligne depuis un masque, les métadonnées arrivent en dernier.
Quand : nav principale sur site vitrine/agence. Éviter : menus utilitaires (préférer un popover).
Paramètres (craft) : panneau 0.8 s `expo.inOut` ; liens `yPercent 110 → 0`, 0.8 s `expo.out`, stagger 0.06, démarrent à 0.35 s ; fermeture = même timeline en reverse ×1.6.

```js
const tl = gsap.timeline({ paused: true })
  .fromTo(".menu", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "expo.inOut" })
  .from(".menu__link > span", { yPercent: 110, duration: 0.8, ease: "expo.out", stagger: 0.06 }, 0.35)   // .menu__link { overflow: hidden }
  .from(".menu__meta", { autoAlpha: 0, duration: 0.4, ease: "power2.out" }, 0.6);
const open  = () => tl.timeScale(1).play();
const close = () => tl.timeScale(1.6).reverse();   // exit plus court sans écrire une 2e timeline
```
Accessibilité : `inert` sur la page derrière, focus sur le premier lien à t = 0, Échap ferme, reduced motion = fade 150 ms.

## T6 — Expandable card (layout + crossfade masking)
Rendu : la carte s'agrandit jusqu'au détail ; le contenu supplémentaire est révélé par le bord du conteneur qui grandit (masque), jamais étiré.
Quand : liste → détail, grille → fiche. Éviter : source hors écran (fade through).
Paramètres (craft) : conteneur spring `visualDuration 0.4, bounce 0.15` ; contenu additionnel opacity 0.15 s avec délai 0.1 s à l'ouverture, 0.075 s sans délai à la fermeture.

```jsx
<motion.div layoutId={`card-${id}`} style={{ borderRadius: 24, overflow: "hidden" }}  // overflow = le masque
  transition={{ type: "spring", visualDuration: 0.4, bounce: 0.15 }}>
  <motion.img layoutId={`img-${id}`} />
  <motion.h2 layout="position">{title}</motion.h2>                                     // position seule : texte jamais scalé
  {expanded && (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.1, duration: 0.15 } }}
      exit={{ opacity: 0, transition: { duration: 0.075 } }}>{body}</motion.div>
  )}
</motion.div>
```
`borderRadius` dans `style` → corrigé du scale par Motion. Spec Material complète du container transform : patterns.md P1.

## T7 — Tab indicator glide
Rendu : la pastille active glisse d'un onglet à l'autre en s'étirant, au lieu de disparaître/réapparaître.
Quand : onglets, segmented control, nav. Éviter : navigation clavier par flèches répétée (réduire à 150 ms tween).
Paramètres (craft) : spring `visualDuration 0.3, bounce 0.2`.

```jsx
<LayoutGroup id={useId()}>                                       {/* isole plusieurs instances */}
  {tabs.map((t) => (
    <button key={t} onClick={() => setActive(t)} style={{ position: "relative" }}>
      {active === t && <motion.span layoutId="pill" className="pill" style={{ position: "absolute", inset: 0, borderRadius: 999 }}
        transition={{ type: "spring", visualDuration: 0.3, bounce: 0.2 }} />}
      <span style={{ position: "relative" }}>{t}</span>
    </button>
  ))}
</LayoutGroup>
```
Variante "clip-path tabs" (couleur du texte qui bascule exactement au bord de la pastille) : dupliquer la liste en couleur active par-dessus, et animer son `clip-path: inset(0 R 0 L round 999px)` vers les bornes de l'onglet actif (300 ms `cubic-bezier(0.2, 0, 0, 1)`).

## T8 — Vaul drawer physics
Rendu : sheet iOS qui suit le doigt, se ferme sur un flick court, fait reculer la page derrière.
Paramètres (Vaul `constants.ts` + article) : 500 ms `cubic-bezier(0.32, 0.72, 0, 1)` ; fermeture si drag > 25 % ou vélocité > 0.4 px/ms ; drag vers le haut amorti ; drag autorisé seulement si le contenu est scrollé en haut, puis bloqué 100 ms après retour en haut ; 2e doigt ignoré jusqu'au relâché ; fond : `border-radius` 8 px, décalage haut 26 px, interpolés selon le progress du drag ; sheet imbriquée décalée de 16 px ; snap points en fraction de viewport ou px, un flick peut en sauter.

```js
// pendant le drag : p ∈ [0,1], 1 = sheet ouverte
function onDrag(dy, h) {
  sheet.style.transition = "none";
  sheet.style.transform = `translate3d(0, ${Math.max(dy, -Math.sqrt(-Math.min(dy, 0)) * 4)}px, 0)`; // vers le haut : amortissement en √ (craft)
  const p = 1 - Math.max(dy, 0) / h;
  wrapper.style.transition = "none";
  wrapper.style.transform = `translateY(${26 * p}px) scale(${1 - 0.06 * p})`;   // 0.06 = craft
  wrapper.style.borderRadius = `${8 * p}px`;
}
function onRelease(dy, h, velocity /* px/ms */) {
  const ease = "transform 500ms cubic-bezier(0.32, 0.72, 0, 1)";
  sheet.style.transition = wrapper.style.transition = `${ease}, border-radius 500ms cubic-bezier(0.32, 0.72, 0, 1)`;
  (dy / h > 0.25 || velocity > 0.4) ? close() : snapBack();
}
```
Transform écrit directement sur l'élément, pas via une variable CSS héritée (recalcul de style sur tous les enfants). Motion équivalent : patterns.md P7.

## T9 — Origin-aware popover natif
Rendu : le menu grandit depuis son bouton, se ferme plus vite qu'il ne s'ouvre, sans JS d'animation.
Paramètres : enter 150 ms scale 0.96 → 1 ; exit 100 ms opacity (craft, ratio Material) ; `transform-origin` = côté de l'ancre.

```css
[popover].menu {
  transform-origin: var(--transform-origin, top left);              /* Base UI / Radix exposent la variable */
  opacity: 0; transform: scale(0.96);
  transition: opacity 100ms linear, transform 100ms ease-in, overlay 100ms allow-discrete, display 100ms allow-discrete;
}
[popover].menu:popover-open {
  opacity: 1; transform: none;
  transition: opacity 150ms ease-out, transform 150ms cubic-bezier(0.22, 1, 0.36, 1), overlay 150ms allow-discrete, display 150ms allow-discrete;
}
@starting-style { [popover].menu:popover-open { opacity: 0; transform: scale(0.96); } }
```
La transition appliquée est celle de l'état d'arrivée : règle de base = exit, `:popover-open` = enter.

## T10 — Morphing popover
Rendu : le bouton lui-même s'agrandit et devient le panneau (même fond, même label qui glisse), puis se rétracte en bouton.
Quand : feedback, partage, recherche dans une toolbar. Éviter : panneaux > 50 % de l'écran (dialog).
Paramètres (craft) : spring `visualDuration 0.35, bounce 0.15` ; contenu du panneau fade 150 ms après 50 ms.

```jsx
<div style={{ position: "relative", width: 120, height: 40 }}>     {/* réserve la place du bouton */}
  <AnimatePresence initial={false}>
    {!open ? (
      <motion.button key="btn" layoutId="surface" style={{ borderRadius: 20 }} onClick={() => setOpen(true)}
        transition={{ type: "spring", visualDuration: 0.35, bounce: 0.15 }}>
        <motion.span layoutId="label">Feedback</motion.span>
      </motion.button>
    ) : (
      <motion.div key="panel" layoutId="surface" role="dialog" style={{ borderRadius: 14, position: "absolute", width: 320 }}
        transition={{ type: "spring", visualDuration: 0.35, bounce: 0.15 }}>
        <motion.span layoutId="label">Feedback</motion.span>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.05, duration: 0.15 } }}
          exit={{ opacity: 0, transition: { duration: 0.05 } }}><textarea autoFocus /></motion.div>
      </motion.div>
    )}
  </AnimatePresence>
</div>
```

## T11 — iOS push parallax
Rendu : la nouvelle vue arrive de la droite par-dessus ; l'ancienne glisse d'un tiers vers la gauche en s'assombrissant.
Quand : navigation hiérarchique mobile / PWA. Éviter : desktop large (déplacement de 1 400 px trop violent → shared axis X 30 px).
Paramètres (craft) : 400 ms courbe Vaul/Ionic `cubic-bezier(0.32, 0.72, 0, 1)` ; ancienne vue −30 %, luminosité 0.8 ; retour = types inversés.

```css
html:active-view-transition-type(push) {
  &::view-transition-old(root) { animation: 400ms cubic-bezier(0.32, 0.72, 0, 1) both vt-under; mix-blend-mode: normal; }
  &::view-transition-new(root) { animation: 400ms cubic-bezier(0.32, 0.72, 0, 1) both vt-over;  mix-blend-mode: normal;
    box-shadow: -8px 0 24px rgb(0 0 0 / .15); }
}
@keyframes vt-under { to   { transform: translateX(-30%); filter: brightness(0.8); } }
@keyframes vt-over  { from { transform: translateX(100%); } }
```
Retour (`pop`) : old au-dessus (`z-index: 1`) part vers `translateX(100%)`, new arrive de −30 %. Ne rien jouer si `event.hasUAVisualTransition` (swipe back natif déjà animé).

## T12 — Photo zoom (thumbnail → lightbox)
Rendu : la vignette grandit jusqu'au plein écran, recadrage compris, sans déformation.
Paramètres (craft) : 350–450 ms `cubic-bezier(0.2, 0, 0, 1)` ; scrim 0 → 80 % en parallèle.

```js
function openPhoto(thumb) {
  if (!document.startViewTransition) return showLightbox(thumb.src);
  thumb.style.viewTransitionName = "photo";               // nom posé seulement sur la vignette cliquée
  document.startViewTransition(() => {
    thumb.style.viewTransitionName = "";
    showLightbox(thumb.src);                              // <img class="lightbox-img"> avec view-transition-name: photo
  });
}
```
```css
::view-transition-group(photo) { animation-duration: 400ms; animation-timing-function: cubic-bezier(0.2, 0, 0, 1); }
::view-transition-old(photo), ::view-transition-new(photo) { height: 100%; object-fit: cover; overflow: clip; }
```
Fermeture : même chose dans l'autre sens, nom reposé sur la vignette d'origine (si elle est toujours visible, sinon fade).
