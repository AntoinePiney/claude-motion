# Catalogue des patterns de transition — code complet

Effets signature (circle reveal, curtain, Vaul détaillé…) : [effects.md](effects.md). Valeurs issues de SKILL.md §2 (MDC-Android, Chrome DevRel, Vaul). Les durées web ci-dessous prennent la colonne M2 (300 ms) car c'est l'échelle que la démo Chrome transpose au web ; passer aux tokens M3 (450 ms) pour des surfaces plein écran sur grand écran est une décision de craft, pas une règle.

Variables communes :
```css
:root {
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --ease-legacy: cubic-bezier(0.4, 0, 0.2, 1);        /* FastOutSlowIn */
  --ease-in-legacy: cubic-bezier(0.4, 0, 1, 1);       /* sortie fade (Chrome shared axis) */
  --ease-out-legacy: cubic-bezier(0, 0, 0.2, 1);      /* entrée fade */
  --ease-emph-decel: cubic-bezier(0.05, 0.7, 0.1, 1);
  --ease-emph-accel: cubic-bezier(0.3, 0, 0.8, 0.15);
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);      /* Vaul */
  --slide: 30px;
}
```

---

## P1. Container transform

Anatomie (MDC-Android ; M2 enter 300 ms / return 250 ms, M3 enter 500 ms / return 400 ms emphasized) :
- 0 → 25 % : le contenu sortant (carte) s'efface, l'entrant apparaît (fade thresholds `[0 – 0.25]`).
- 0 → 75 % : le masque de forme (radius de la carte → radius de l'écran) se résout.
- 0 → 100 % : bounds (position + taille) interpolés.
- Scrim noir 32 % sous le conteneur.
- Retour (250 ms) : fade à `[0.6 – 0.9]`, scaleMask `[0 – 0.9]`, shape `[0.3 – 0.9]` — la forme d'origine revient tard, le contenu bascule tard.

### Motion (React)
```jsx
const T = { type: 'tween', duration: 0.3, ease: [0.4, 0, 0.2, 1] };

function Grid({ items, openId, setOpenId }) {
  return (
    <LayoutGroup>
      <ul className="grid">
        {items.map(it => (
          <motion.li key={it.id} layoutId={`card-${it.id}`} onClick={() => setOpenId(it.id)}
            style={{ borderRadius: 16 }} transition={T}>
            <motion.img layoutId={`img-${it.id}`} src={it.src} transition={T} />
            <motion.h3 layout="position">{it.title}</motion.h3>
          </motion.li>
        ))}
      </ul>
      <AnimatePresence>
        {openId && (
          <>
            <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 0.32 }}
              exit={{ opacity: 0 }} transition={{ duration: 0.3 }} onClick={() => setOpenId(null)} />
            <motion.article layoutId={`card-${openId}`} style={{ borderRadius: 0 }} transition={T}>
              <motion.img layoutId={`img-${openId}`} src={items.find(i => i.id === openId)?.src} transition={T} />
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.075, duration: 0.15 } }}
                exit={{ opacity: 0, transition: { duration: 0.075 } }}>…</motion.div>
            </motion.article>
          </>
        )}
      </AnimatePresence>
    </LayoutGroup>
  );
}
```
`borderRadius` passé via `style` → Motion corrige la distorsion. Le contenu détaillé n'apparaît qu'après 25 % (75 ms / 300) : sinon il est écrasé par le scale.

### View Transitions
```css
.card.is-source, .detail { view-transition-name: hero-card; }
::view-transition-group(hero-card) { animation-duration: 300ms; animation-timing-function: var(--ease-legacy); }
::view-transition-old(hero-card), ::view-transition-new(hero-card) { height: 100%; object-fit: cover; overflow: clip; }
::view-transition-old(hero-card) { animation: 75ms linear both vt-fade-out; }          /* 0 – 25 % */
::view-transition-new(hero-card) { animation: 75ms linear both vt-fade-in; }
```
Ne poser `view-transition-name` que sur la carte cliquée (inline style), sinon doublons.

### GSAP Flip
```js
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
gsap.registerPlugin(Flip);

const img = card.querySelector('img');
const state = Flip.getState(img);                  // capturer l'élément qui VA bouger
detail.append(img);                                // reparenting (ou toggleClass .is-expanded)
Flip.from(state, { duration: 0.3, ease: 'power2.inOut', absolute: true, zIndex: 10 });
```

---

## P2. Shared axis X (horizontal, ordonné)

| Calque | Opacité | Transform |
|---|---|---|
| Sortant | 1 → 0 en 90 ms `cubic-bezier(0.4,0,1,1)` | 0 → ∓30px en 300 ms `cubic-bezier(0.4,0,0.2,1)` |
| Entrant | 0 → 1 en 210 ms `cubic-bezier(0,0,0.2,1)`, délai 90 ms | ±30px → 0 en 300 ms |

### Motion (direction-aware)
```jsx
const axisX = {
  enter: d => ({ x: d > 0 ? 30 : -30, opacity: 0 }),
  center: { x: 0, opacity: 1,
    transition: { x: { duration: 0.3, ease: [0.4, 0, 0.2, 1] },
                  opacity: { duration: 0.21, delay: 0.09, ease: [0, 0, 0.2, 1] } } },
  exit: d => ({ x: d > 0 ? -30 : 30, opacity: 0,
    transition: { x: { duration: 0.3, ease: [0.4, 0, 0.2, 1] },
                  opacity: { duration: 0.09, ease: [0.4, 0, 1, 1] } } }),
};

<AnimatePresence custom={dir} initial={false} mode="popLayout">
  <motion.section key={step} custom={dir} variants={axisX} initial="enter" animate="center" exit="exit" />
</AnimatePresence>
```
`mode="popLayout"` : les deux écrans se chevauchent (le sortant passe en `position: absolute` → parent en `position: relative; overflow: clip`). `mode="wait"` rallongerait à 600 ms.

### GSAP
```js
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
gsap.registerPlugin(CustomEase);

function sharedAxisX(outEl, inEl, dir = 1) {
  const d = 30 * dir;
  return gsap.timeline()
    .to(outEl, { x: -d, duration: 0.3, ease: 'power2.inOut' }, 0)
    .to(outEl, { opacity: 0, duration: 0.09, ease: 'power2.in' }, 0)
    .fromTo(inEl, { x: d }, { x: 0, duration: 0.3, ease: 'power2.inOut' }, 0)
    .fromTo(inEl, { opacity: 0 }, { opacity: 1, duration: 0.21, ease: 'power2.out' }, 0.09);
}
```
Les eases `power2.*` sont une approximation des cubic-bezier legacy ; pour l'exactitude : `CustomEase.create('std', '0.4,0,0.2,1')`, `CustomEase.create('accel', '0.4,0,1,1')`, `CustomEase.create('decel', '0,0,0.2,1')` puis `ease: 'std'`.

## P3. Shared axis Y
Identique à X sur `y`. Forward : le contenu monte (sortant `0 → -30px`, entrant `30px → 0`).

## P4. Shared axis Z (hiérarchie)
| | Forward (vers l'enfant) | Backward (vers le parent) |
|---|---|---|
| Entrant | scale 0.8 → 1, fade in `0.35 → 1` du temps | scale 1.1 → 1, fade in |
| Sortant | scale 1 → 1.1, fade out `0 → 0.35` | scale 1 → 0.8, fade out |
| Z-order | entrant au-dessus | sortant au-dessus |

```jsx
const axisZ = {
  enter: f => ({ scale: f ? 0.8 : 1.1, opacity: 0 }),
  center: { scale: 1, opacity: 1, transition: { scale: { duration: 0.3, ease: [0.4,0,0.2,1] }, opacity: { duration: 0.195, delay: 0.105 } } },
  exit: f => ({ scale: f ? 1.1 : 0.8, opacity: 0, transition: { scale: { duration: 0.3, ease: [0.4,0,0.2,1] }, opacity: { duration: 0.105 } } }),
};
```
105 ms = 0.35 × 300 (seuil `FADE_THROUGH_THRESHOLD`).

## P5. Fade through (sans relation)
- Sortant : opacité 1 → 0 sur `0 → 35 %` ; **pas de scale**.
- Entrant : opacité 0 → 1 sur `35 → 100 %` + scale **0.92 → 1** sur toute la durée.
- 300 ms (doc) → sortie 105 ms, entrée 195 ms.

```css
.ft-out { animation: ft-out 105ms var(--ease-in-legacy) both; }
.ft-in  { animation: ft-in-o 195ms var(--ease-out-legacy) 105ms both, ft-in-s 300ms var(--ease-legacy) both; }
@keyframes ft-out   { to   { opacity: 0 } }
@keyframes ft-in-o  { from { opacity: 0 } }
@keyframes ft-in-s  { from { transform: scale(0.92) } }
```
Motion : `AnimatePresence mode="wait"` avec exit 105 ms puis enter 195 ms — `wait` reproduit naturellement le séquentiel.

## P6. Fade (entrée/sortie dans l'écran)
- Enter 150 ms : opacité 0 → 1 finie à 30 % (45 ms), scale 0.8 → 1 sur 150 ms.
- Exit 75 ms : opacité seule, linear.
```css
[data-state=open]   { animation: fade-in-o 45ms linear both, fade-in-s 150ms var(--ease-out-legacy) both; }
[data-state=closed] { animation: fade-out 75ms linear both; }
@keyframes fade-in-o { from { opacity: 0 } }
@keyframes fade-in-s { from { transform: scale(0.8) } }
@keyframes fade-out  { to   { opacity: 0 } }
```
Spec M2 : opacité linear, scale en decelerate `cubic-bezier(0,0,0.2,1)`. Version M3 (Android actuel) : enter 400 ms emphasized-decelerate, exit 150 ms emphasized-accelerate — à réserver aux grandes surfaces ; pour un menu/tooltip web, 150/75 reste la bonne échelle.

---

## P7. Bottom sheet / drawer (Vaul)
```css
.sheet { transform: translate3d(0, 100%, 0); transition: transform 500ms var(--ease-drawer); }
.sheet[data-open] { transform: translate3d(0, 0, 0); }
.overlay { opacity: 0; transition: opacity 500ms var(--ease-drawer); }
.overlay[data-open] { opacity: 1; }
/* fond "pushed" façon iOS : scale calculé par Vaul, radius 8px */
```
Drag : fermer si `dragged / height > 0.25` ou `velocity > 0.4` px/ms ; sinon snap back avec la même courbe. Pendant le drag : `transition: none`, transform suivi au pointeur ; relâché : on remet la transition.

Motion équivalent :
```jsx
const ref = useRef(null);
<motion.div ref={ref} drag="y" dragConstraints={{ top: 0 }} dragElastic={{ top: 0, bottom: 1 }}
  initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
  transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
  onDragEnd={(e, { offset, velocity }) => {
    const h = ref.current?.offsetHeight ?? 1;   // e.currentTarget n'est pas fiable (événement pointer sur window)
    if (offset.y / h > 0.25 || velocity.y > 400) onClose(); // Motion: px/s ; 0.4 px/ms = 400 px/s
  }} />
```

## P8. Popover / menu
```css
.popover { transform-origin: var(--radix-popover-content-transform-origin); }
.popover[data-state=open]   { animation: pop-in 150ms var(--ease-out-legacy) both; }
.popover[data-state=closed] { animation: fade-out 75ms linear both; }
@keyframes pop-in { from { opacity: 0; transform: scale(0.8); } }
```
Origine = ancre. Un menu qui grandit depuis son centre alors qu'il est attaché à un bouton est un bug de lecture.

---

## P9. List reorder / insert / remove

Motion :
```jsx
<ul>
  <AnimatePresence mode="popLayout" initial={false}>
    {items.map(it => (
      <motion.li key={it.id} layout
        initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.075 } }}
        transition={{ type: 'spring', visualDuration: 0.3, bounce: 0 }} />
    ))}
  </AnimatePresence>
</ul>
```
- `popLayout` : le supprimé sort du flux → les voisins remontent **pendant** son fade, pas après.
- `bounce: 0` (critique) pour du réordonnancement utilitaire ; un léger rebond (0.15–0.25, défaut Motion 0.25) se réserve au drag-and-drop où l'objet "tombe".
- Liste scrollable : `layoutScroll` sur le conteneur. Parent `position: fixed` : `layoutRoot`.

View Transitions :
```css
li { view-transition-name: match-element; view-transition-class: row; }
::view-transition-group(.row) { animation-duration: 300ms; animation-timing-function: var(--ease-standard); }
```

GSAP Flip : `Flip.from(state, { targets: 'li', duration: 0.3, ease: 'power2.inOut', absolute: true, onEnter: …, onLeave: … })` — `absolute: true` évite que les sortants poussent la grille pendant l'anim.

---

## Route transitions (Next.js App Router)

### Option A — View Transitions (recommandé, natif)
```tsx
'use client';
import { useRouter } from 'next/navigation';
export function useVTNavigate() {
  const router = useRouter();
  return (href: string, dir: 'forwards' | 'backwards' = 'forwards') => {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches)
      return router.push(href);
    document.startViewTransition({
      update: () => new Promise<void>(res => { router.push(href); requestAnimationFrame(() => requestAnimationFrame(() => res())); }),
      types: ['slide', dir],
    });
  };
}
```
Alternatives : React `<ViewTransition>` (canary/experimental, `experimental: { viewTransition: true }` dans `next.config`) ou le paquet `next-view-transitions`. Le double rAF est une heuristique (craft) : `router.push` ne renvoie pas de promesse de rendu ; si la page charge des données, résoudre plutôt sur un signal de montage de la page cible.

### Option B — AnimatePresence + FrozenRouter (pattern communautaire)
Composant client monté dans `app/layout.tsx` (`<PageTransition>{children}</PageTransition>`), **pas** dans `template.tsx` (remonté à chaque navigation → aucun exit).
```tsx
'use client';
import { useContext, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutRouterContext } from 'next/dist/shared/lib/app-router-context.shared-runtime'; // interne
function FrozenRouter({ children }) {
  const ctx = useContext(LayoutRouterContext);
  const frozen = useRef(ctx).current;
  return <LayoutRouterContext.Provider value={frozen}>{children}</LayoutRouterContext.Provider>;
}
export default function PageTransition({ children }) {
  const pathname = usePathname();
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.main key={pathname} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}>
        <FrozenRouter>{children}</FrozenRouter>
      </motion.main>
    </AnimatePresence>
  );
}
```
Import interne : peut casser à chaque mise à jour de Next. Pages Router : `AnimatePresence` autour de `<Component key={router.asPath} />` suffit.

---

## After Effects (expressions)

Shared axis X, sur la Position du calque entrant (marqueur au début de la transition) :
```js
// 300 ms, cubic-bezier(0.4,0,0.2,1) approché par ease() AE ; slide 30 px
d = 0.3; t0 = marker.key(1).time; p = linear(time, t0, t0 + d, 0, 1);
eased = ease(p, 0, 1);            // ease() AE = courbe symétrique type easeInOut, approximation
value + [30 * (1 - eased), 0];
```
Opacité du calque entrant (fade 210 ms après 90 ms) :
```js
t0 = marker.key(1).time; linear(time, t0 + 0.09, t0 + 0.3, 0, 100);
```
Pour une courbe exacte en AE : keyframes + influence (Graph Editor) ou plugin Flow ; les expressions `ease()` ne prennent pas de cubic-bezier arbitraire.

---

## Chiffres dérivés utiles
| Durée totale | Seuil 0.30 (Chrome) | Seuil 0.35 (Android) |
|---|---|---|
| 250 ms | 75 / 175 | 88 / 163 |
| 300 ms | 90 / 210 | 105 / 195 |
| 450 ms (Long1 M3) | 135 / 315 | 158 / 293 |
