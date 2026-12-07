---
name: motion-transitions
description: Typologie et specs exactes des transitions d'interface — container transform, shared axis X/Y/Z, fade through, fade (Material), FLIP, View Transitions API (same-document et cross-document @view-transition), shared element / morph via layoutId, modal/sheet/drawer enter-exit, route transitions Next.js/React avec AnimatePresence, list reorder, crossfade sans "dip", principes craft (origin-aware, exit court, geste + vélocité) et effets signature (circle reveal depuis le clic, blur bridging, page curtain, grid dissolve, staggered menu overlay, expandable card, tab indicator glide, morphing popover, Vaul drawer physics, iOS push parallax, photo zoom). Utiliser dès qu'on anime un changement d'état, de page, de vue, d'onglet, l'ouverture d'un modal/drawer, une carte qui s'agrandit, ou qu'on doit choisir entre deux patterns de transition.
---

![cover](cover.svg)

# Motion — Transitions

Une transition relie deux états. Son seul travail : dire à l'utilisateur **quelle est la relation** entre A et B (parent/enfant, frère, sans rapport, même objet transformé). On choisit le pattern d'après cette relation, pas d'après le goût.

- Patterns Material et code complet : [references/patterns.md](references/patterns.md)
- Effets signature (circle reveal, curtain, grid dissolve, staggered menu, morphing popover, Vaul…) : [references/effects.md](references/effects.md)

---

## Principes pro

| # | Règle | Chiffres | Pourquoi |
|---|---|---|---|
| 1 | **Durée ∝ surface × distance** | popover 150–200 ms ; dialog 200–300 ; plein écran 300–500 (container transform M3 500/400) | à durée égale, un grand objet paraît plus rapide et brutal qu'un petit |
| 2 | **Exit = 50–80 % de l'enter** | M2 fade 150/75, container 300/250, Vaul symétrique 500 car piloté au doigt | l'utilisateur a déjà décidé de partir ; l'attente est perçue comme du lag |
| 3 | **Scale depuis le déclencheur** | popover/menu : `transform-origin` = ancre, scale 0.9–0.96 ; dialog centré : origine centre, scale ≥ 0.8 | Kowalski : origin-aware ; un menu qui grandit de son centre se lit détaché du bouton |
| 4 | **Une seule vedette** | 1 shared element par transition ; le reste en fade (≤ 150 ms) | deux morphs concurrents = l'œil perd l'objet qu'il suivait |
| 5 | **Chevauchement calé** | l'entrant démarre à 30–35 % du sortant (Chrome 90/300 ms, Android 0.35) | séquentiel strict = trou vide ; simultané strict = bouillie |
| 6 | **Aucune transition sur raccourci clavier** | 0 ms, ou fade ≤ 100 ms | Kowalski : actions répétées des centaines de fois/jour |
| 7 | **Ne jamais bloquer l'input** | View Transition ≤ 400 ms (page inerte pendant) ; une nouvelle `startViewTransition` saute celle en cours | la navigation doit pouvoir être enchaînée sans attendre la fin |
| 8 | **Transition pilotée par le geste** | progress = distance de drag ; au relâché : seuil 25 % ou vélocité 0.4 px/ms (Vaul) ; drag bloqué 100 ms après un scroll revenu en haut | Rauno : interruptible en inversant le doigt ; Kowalski : évite le dismiss accidentel par inertie de scroll |
| 9 | **Le fond recule** | sheet : fond scale + radius 8 px + décalage haut 26 px ; sheet imbriquée −16 px (constantes Vaul) | donne la profondeur Z sans scrim opaque ; la hiérarchie se lit |
| 10 | **Blur en pont sur snapshot imparfait** | 2–8 px pendant le crossfade d'un shared element dont le contenu change | le flou fond deux images qui ne se superposent pas (Kowalski "use blur when nothing else works") |
| 11 | **Direction symétrique et RTL-aware** | aller ←, retour → ; X inversé en RTL | casse la carte mentale sinon |
| 12 | **Focus au début, scroll préservé** | focus déplacé à t = 0 de l'enter ; restaurer la position de scroll au retour | lecteur d'écran et clavier ne doivent pas attendre l'anim |
| 13 | **Signature ≠ navigation quotidienne** | curtain, grid dissolve, circle reveal : 600–1200 ms, réservés aux sites vitrine / changement de thème | sur un produit utilisé chaque jour, une transition de 1 s devient une taxe |

---

## 1. Arbre de décision (relation → pattern)

| Relation A → B | Pattern | Exemple |
|---|---|---|
| Un élément de A **devient** B (carte → détail, FAB → feuille, vignette → plein écran) | **Container transform** / shared element (`layoutId`, `view-transition-name`) | Liste e-mails → e-mail ouvert |
| A et B sont **frères ordonnés** dans une navigation spatiale | **Shared axis X** (horizontal) | Stepper, onboarding, carrousel, tabs ordonnés |
| A et B sont frères dans un flux **vertical** | **Shared axis Y** | Étapes empilées, résultats paginés verticaux |
| A est **parent**, B est **enfant** (niveau hiérarchique) | **Shared axis Z** (scale) | Paramètres → sous-page, grille → dossier |
| A et B **sans relation forte** | **Fade through** (séquentiel + scale 0.92) | Bottom nav : Inbox → Profil |
| Élément qui **entre/sort dans les limites de l'écran** sans remplacer l'écran | **Fade** (+ scale 0.8 à l'entrée) | Dialog, menu, snackbar, FAB |
| Un bord de l'écran **pousse** une surface | **Sheet / drawer** (translate depuis le bord) | Bottom sheet, side nav |
| Changement d'ordre / de taille dans une liste | **FLIP / layout animation** | Tri, filtre, suppression d'item |

Règles :
- Si la relation n'est pas claire pour toi, elle ne le sera pas pour l'utilisateur → **fade through**, jamais un slide arbitraire.
- Si l'élément source n'est plus visible (scrollé hors champ, supprimé) → pas de container transform, repli sur fade through.
- Si l'action vient du clavier ou se répète des dizaines de fois par jour → principes 6 et 13.

---

## 2. Specs Material (valeurs vérifiées)

Source : MDC-Android `docs/theming/Motion.md` + code source `lib/java/.../transition/*.java` (relu déc. 2026). Deux générations coexistent : spec M2 / MDC ≤ 1.5 (durées fixes, FastOutSlowIn) et code actuel qui lit les tokens M3 (durée + easing thémés). Les deux sont listés.

### Tokens M3 (durée)
`Short1 50 · Short2 100 · Short3 150 · Short4 200 · Medium1 250 · Medium2 300 · Medium3 350 · Medium4 400 · Long1 450 · Long2 500 · Long3 550 · Long4 600 · ExtraLong1 700 · ExtraLong2 800 · ExtraLong3 900 · ExtraLong4 1000` (ms)

### Tokens M3 (easing)
| Token | Courbe |
|---|---|
| standard | `cubic-bezier(0.2, 0, 0, 1)` |
| standard-decelerate | `cubic-bezier(0, 0, 0, 1)` |
| standard-accelerate | `cubic-bezier(0.3, 0, 1, 1)` |
| emphasized | path `M0,0 C0.05,0 0.133333,0.06 0.166666,0.4 C0.208333,0.82 0.25,1 1,1` (2 segments, pas exprimable en un seul cubic-bezier) |
| emphasized-decelerate | `cubic-bezier(0.05, 0.7, 0.1, 1)` |
| emphasized-accelerate | `cubic-bezier(0.3, 0, 0.8, 0.15)` |
| legacy standard (M2, FastOutSlowIn) | `cubic-bezier(0.4, 0, 0.2, 1)` |

Emphasized en CSS — échantillonnage du path ci-dessus (calculé, 21 points) :
```css
--ease-emphasized: linear(0, 0.003 2%, 0.013 4%, 0.03 6%, 0.056 8%, 0.093 10%, 0.146 12%,
  0.222 14%, 0.4 16.7%, 0.586 19%, 0.706 22%, 0.773 25%, 0.84 30%, 0.883 35%,
  0.912 40%, 0.951 50%, 0.973 60%, 0.987 70%, 0.995 80%, 0.999 90%, 1);
--ease-emphasized-decel: cubic-bezier(0.05, 0.7, 0.1, 1);
--ease-emphasized-accel: cubic-bezier(0.3, 0, 0.8, 0.15);
--ease-standard: cubic-bezier(0.2, 0, 0, 1);
```

### Les 4 patterns, chiffres exacts

| Pattern | M2 (durée fixe) | M3 (attr thème lu par le code) | Easing | Mécanique |
|---|---|---|---|---|
| **Container transform** | enter 300 ms / return 250 ms | enter `Long2` (500) / return `Medium4` (400) | M2 FastOutSlowIn · M3 emphasized | Enter : fade `[0 – 0.25]`, scale `[0 – 1]`, scaleMask `[0 – 1]`, shapeMask `[0 – 0.75]` · Return : fade `[0.6 – 0.9]`, scale `[0 – 1]`, scaleMask `[0 – 0.9]`, shapeMask `[0.3 – 0.9]` · Avec `ArcMotion` : enter fade `[0.1 – 0.4]`, scale/scaleMask `[0.1 – 1]`, shapeMask `[0.1 – 0.9]` · Scrim `0x52000000` (noir 32 %) · fade mode par défaut `IN` |
| **Shared axis X/Y/Z** | 300 ms | `Long1` (450) | M2 FastOutSlowIn · M3 emphasized | X/Y : slide **30dp** · Z : scale · secondaire = fade through (seuil 0.35) |
| **Fade through** | 300 ms | `Long1` (450) | M2 FastOutSlowIn · M3 emphasized | Sortant fade `0 → 0.35` du temps · entrant fade `0.35 → 1` + scale **0.92 → 1** (pas de scale sur le sortant) |
| **Fade** | enter 150 ms / exit 75 ms | enter `Medium4` (400) / exit `Short3` (150) | M2 : opacité linear, scale decelerate `cubic-bezier(0,0,0.2,1)` · M3 : enter emphasized-decelerate, exit emphasized-accelerate | Entrant scale **0.8 → 1**, opacité finie à **30 %** de la durée (`FADE_END_THRESHOLD_ENTER = 0.3`) · sortant : fade seul |

Shared axis Z (`ScaleProvider`) :
- **forward** (on descend dans la hiérarchie) : entrant `0.8 → 1.0`, sortant `1.0 → 1.1` (tout grossit, on "traverse").
- **backward** : entrant `1.1 → 1.0`, sortant `1.0 → 0.8` (tout rétrécit, on recule).

Shared axis X/Y (`SlideDistanceProvider`, 30dp) : forward = le contenu part vers la gauche (X, LTR) / le haut (Y) ; backward = inverse. En RTL, X s'inverse (`Gravity.END/START`).

Version web de référence (Chrome DevRel, shared axis X sur `::view-transition`) : sortant fade **90 ms** `cubic-bezier(0.4, 0, 1, 1)` ; entrant fade **210 ms** `cubic-bezier(0, 0, 0.2, 1)` avec **90 ms** de délai ; slide 30px **300 ms** `cubic-bezier(0.4, 0, 0.2, 1)` sur les deux. 90/300 = 0.30 (vs 0.35 côté Android : convention proche, pas une constante unique).

---

## 3. Crossfade : éviter le "dip"

Deux calques opaques à 50 % chacun ne couvrent que `1 − 0.5 × 0.5 = 0.75` → **25 % du fond transparaît** au milieu du fondu (flash sombre/clair, "double transparency dip").

Solutions, par ordre de préférence :
1. **`mix-blend-mode: plus-lighter`** dans un conteneur `isolation: isolate` : les alphas s'additionnent (0.5 + 0.5 = 1). C'est ce que fait le UA de View Transitions (`-ua-mix-blend-mode-plus-lighter` + `isolation: isolate` sur l'image-pair).
2. **Ne fondre que le calque du dessus** : le nouveau monte de 0 à 1 par-dessus l'ancien laissé à 1, puis on retire l'ancien. Valable si le nouveau est opaque.
3. **Fade through** (séquentiel) : le dip devient intentionnel et bref — à utiliser quand les contenus ne se ressemblent pas.

Si les deux états ont des tailles différentes, `plus-lighter` montre la zone non recouverte à 50 % : ajouter `object-fit` sur les snapshots ou passer en fade through.

---

## 4. Z-order et sémantique de direction

- **Forward = l'entrant au-dessus**. Backward = le sortant au-dessus (il "se retire" vers l'utilisateur ou vers le bas). Un modal est toujours au-dessus en entrée comme en sortie.
- La direction doit être **symétrique** : si A→B slide vers la gauche, B→A slide vers la droite. Jamais le même sens dans les deux cas.
- Back du navigateur = backward. Détecter via `navigation.activation` (MPA), `types: ['backwards']` (SPA), ou un `direction` passé à `AnimatePresence custom`.
- Si le navigateur fait déjà sa propre transition (swipe back iOS), ne pas en rajouter : tester `event.hasUAVisualTransition`.
- RTL : inverser X. Shared axis Y et Z ne changent pas.

Direction en MPA (dans le document de destination, script bloquant dans `<head>`) :
```js
window.addEventListener('pagereveal', (e) => {
  if (!e.viewTransition) return;
  const { entry, from, navigationType } = navigation.activation;
  const back = navigationType === 'traverse' && entry.index < from?.index;
  e.viewTransition.types.add(back ? 'backwards' : 'forwards');
});
```

---

## 5. View Transitions API (essentiel)

Défauts UA (spec CSSWG) : `::view-transition-group(*)` → `animation-duration: 0.25s`, `fill-mode: both`, pas de timing-function définie donc `ease` (valeur initiale CSS). Old : `opacity 1 → 0`, new : `0 → 1`, group interpole `width/height/transform`.

Arbre :
```
::view-transition
└─ ::view-transition-group(name)
   └─ ::view-transition-image-pair(name)
      ├─ ::view-transition-old(name)   /* snapshot statique */
      └─ ::view-transition-new(name)   /* rendu live */
```

```js
// SPA — avec direction
function navigate(update, dir /* 'forwards' | 'backwards' */) {
  if (!document.startViewTransition) return update();
  return document.startViewTransition({ update, types: ['slide', dir] });
}
```
```css
/* MPA — dans les DEUX documents (opt-in des deux côtés, same-origin) */
@view-transition { navigation: auto; types: slide; }   /* types statiques possibles ici ; dynamiques via pagereveal (§4) */

html:active-view-transition-type(forwards) {
  &::view-transition-old(root) { animation: 90ms cubic-bezier(0.4,0,1,1) both vt-fade-out, 300ms cubic-bezier(0.4,0,0.2,1) both vt-to-left; }
  &::view-transition-new(root) { animation: 210ms cubic-bezier(0,0,0.2,1) 90ms both vt-fade-in, 300ms cubic-bezier(0.4,0,0.2,1) both vt-from-right; }
}
html:active-view-transition-type(backwards) {
  &::view-transition-old(root) { animation: 90ms cubic-bezier(0.4,0,1,1) both vt-fade-out, 300ms cubic-bezier(0.4,0,0.2,1) both vt-to-right; }
  &::view-transition-new(root) { animation: 210ms cubic-bezier(0,0,0.2,1) 90ms both vt-fade-in, 300ms cubic-bezier(0.4,0,0.2,1) both vt-from-left; }
}
@keyframes vt-fade-out  { to   { opacity: 0 } }
@keyframes vt-fade-in   { from { opacity: 0 } }
@keyframes vt-to-left   { to   { transform: translateX(-30px) } }
@keyframes vt-from-right{ from { transform: translateX(30px) } }
@keyframes vt-to-right  { to   { transform: translateX(30px) } }
@keyframes vt-from-left { from { transform: translateX(-30px) } }
```

Règles :
- `view-transition-name` **unique** parmi les éléments rendus, sinon `ready` rejette et la transition est sautée. Pour des listes : `view-transition-name: match-element` ou nom inline par id, + `view-transition-class: card` pour mutualiser le style (`::view-transition-group(.card)`).
- MPA : le CSS de la transition doit être dans le document **de destination**. Poser/retirer les noms dans `pageswap` (après `finished`) et `pagereveal` (après `ready`) pour éviter les doublons en bfcache.
- Chrome saute une transition cross-document si la navigation dépasse **4 s** (`TimeoutError`).
- `<link rel="expect" href="#hero" blocking="render">` pour garantir que l'élément nommé existe au premier rendu (mesurer l'impact LCP).
- Le snapshot old est une **image** : texte qui change de longueur = étirement. Utiliser `height: 100%` / `object-fit` sur old/new, ou `overflow: clip` sur le group.
- Keyframes custom : on remplace `animation` sur `::view-transition-old/new(name)` (les keyframes UA `-ua-view-transition-fade-out/in` sont alors écrasés). `::view-transition-group(name)` garde son keyframe UA généré (width/height/transform old → new) : on ne change que `animation-duration`/`animation-timing-function`, sinon on perd le morph.
- Pendant la transition, la page live est inerte au pointeur (le pseudo `::view-transition` est au-dessus) : rester ≤ 400 ms pour ne pas bloquer les clics.
- Support (Chrome DevRel + web.dev, déc. 2026) : same-document Chrome 111, Safari 18, Firefox 144 (Baseline oct. 2025) ; cross-document + `pageswap`/`pagereveal` Chrome/Edge 126 (événements 124), Safari 18.2, Firefox 162 ; types Chrome 125, Safari 18, Firefox 144 ; `view-transition-class` Chrome 125, Safari 18.2, Firefox 144. Toujours tester `document.startViewTransition` avant appel.

---

## 6. FLIP (Paul Lewis)

1. **First** : `getBoundingClientRect()` de l'état initial.
2. **Last** : appliquer l'état final (classe, réordonnancement DOM), re-mesurer (force un layout synchrone — un seul batch de lectures).
3. **Invert** : `transform: translate(dx, dy) scale(sx, sy)` pour replacer visuellement l'élément en First. `dx = first.left − last.left`, `sx = first.width / last.width`, `transform-origin: 0 0`.
4. **Play** : animer le transform vers `none`.

Budget : le calcul doit tenir dans la fenêtre de ~100 ms après l'interaction (Lewis) ; l'animation elle-même ne touche que `transform`/`opacity`.

```js
function flip(els, mutate, { duration = 300, easing = 'cubic-bezier(0.2, 0, 0, 1)' } = {}) {
  const first = new Map(els.map(el => [el, el.getBoundingClientRect()]));
  mutate();                                   // Last
  for (const el of els) {
    const f = first.get(el), l = el.getBoundingClientRect();
    const dx = f.left - l.left, dy = f.top - l.top;
    const sx = f.width / l.width, sy = f.height / l.height;
    if (!dx && !dy && sx === 1 && sy === 1) continue;
    el.animate([
      { transformOrigin: '0 0', transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
      { transformOrigin: '0 0', transform: 'none' }
    ], { duration, easing });
  }
}
```
GSAP (Flip gratuit depuis 3.13 : `import gsap from 'gsap'; import { Flip } from 'gsap/Flip'; gsap.registerPlugin(Flip);`) : `const s = Flip.getState(items); mutate(); Flip.from(s, { duration: 0.4, ease: 'power2.inOut', absolute: true, nested: true, onEnter: el => gsap.fromTo(el,{opacity:0,scale:0.8},{opacity:1,scale:1}), onLeave: el => gsap.to(el,{opacity:0,scale:0.8}) })`.

Piège FLIP + scale : enfants et `border-radius` se déforment → contre-scale des enfants (`scale(1/sx, 1/sy)`), ou n'animer que la position (`layout="position"` en Motion), ou passer par un clip-path.

---

## 7. React / Next.js (Motion)

- `layout` : anime tout changement de taille/position dû à un render. `layoutId` : deux éléments au même id = un seul objet qui se déplace ; si l'original est encore monté, ils crossfadent.
- `borderRadius` et `boxShadow` sont corrigés du scale **seulement** s'ils passent par `style`/`animate`.
- Le `transition` utilisé pour un shared element est celui de l'élément **d'arrivée**.
- `AnimatePresence mode`: `sync` (défaut, chevauchement), `wait` (séquentiel, un seul enfant — c'est le fade through), `popLayout` (le sortant sort du flux, les voisins reflowent immédiatement — pour les listes).
- `custom={direction}` sur `AnimatePresence` **et** sur l'enfant + variants fonction, pour que l'élément **sortant** connaisse la direction (il ne reçoit plus de props). Alternative : `usePresenceData()` dans l'enfant.
- `popLayout` : l'enfant direct, s'il est un composant custom, doit faire `forwardRef` vers le nœud DOM ; le parent doit avoir `position` ≠ `static` (le sortant passe en `position: absolute`).
- `AnimatePresence` imbriqués : sans `propagate`, les exits des enfants ne jouent pas quand le parent sort.
- Imports : `import { motion, AnimatePresence, LayoutGroup, MotionConfig } from 'motion/react'` (paquet `motion`, ex-`framer-motion`).

Route transition App Router (shared axis X, direction) — voir [patterns.md § Route transitions](references/patterns.md#route-transitions-nextjs-app-router). Point clé : en App Router, le layout se re-rend sans démonter l'ancienne page ; il faut figer l'ancien arbre (pattern communautaire `FrozenRouter` via le contexte interne `LayoutRouterContext` — API non publique, à revalider à chaque version de Next) ou passer par la View Transitions API (§5) — ne pas compter sur `AnimatePresence` seul. Ne pas mettre `AnimatePresence` dans `template.tsx` : le template est remonté à chaque navigation, `AnimatePresence` avec lui, donc aucun exit. Côté React natif : `<ViewTransition>` (React canary/experimental, activé dans Next par `experimental: { viewTransition: true }`) — statut à revérifier avant usage en prod.

---

## 8. Modal, sheet, drawer — enter/exit

| Surface | Enter | Exit | Origine |
|---|---|---|---|
| Dialog centré | opacity 0→1 + scale 0.8→1 (Material fade), opacité finie à 30 % | opacity seul, plus court que l'enter (ratio M2 75/150 = 0.5) | centre |
| Popover / menu | idem, scale 0.8→1 (craft : 0.9–0.96 si l'on veut plus discret) | fade | **depuis le déclencheur** (`transform-origin` = côté de l'ancre ; Radix expose `--radix-popover-content-transform-origin`) |
| Bottom sheet / drawer | translateY(100%) → 0, **500 ms `cubic-bezier(0.32, 0.72, 0, 1)`** (Vaul) | même courbe, ou velocity-based si drag | bord |
| Side nav | translateX(-100%) → 0 | inverse | bord |
| Scrim | 0 → 32 % noir (Material) en parallèle | fade avec la surface | — |

Dialog natif sans JS d'animation (`@starting-style` + `transition-behavior: allow-discrete`, Chrome 117 / Safari 17.5 / Firefox 129 ; `overlay` Chromium seulement — ailleurs l'exit peut être coupé) :
```css
dialog {                       /* état fermé = timings d'EXIT (75 ms, opacité seule) */
  opacity: 0;
  transition: opacity 75ms linear, overlay 75ms allow-discrete, display 75ms allow-discrete;
}
dialog[open] {                 /* timings d'ENTER (150 ms, Material fade) */
  opacity: 1; transform: none;
  transition: opacity 45ms linear, transform 150ms cubic-bezier(0, 0, 0.2, 1),
              overlay 150ms allow-discrete, display 150ms allow-discrete;
}
@starting-style { dialog[open] { opacity: 0; transform: scale(0.8); } }
dialog::backdrop { background: rgb(0 0 0 / 0); transition: background-color 75ms linear, overlay 75ms allow-discrete, display 75ms allow-discrete; }
dialog[open]::backdrop { background: rgb(0 0 0 / 0.32); transition-duration: 150ms; }
@starting-style { dialog[open]::backdrop { background: rgb(0 0 0 / 0); } }
```
La transition qui s'applique est celle de l'état **d'arrivée** : c'est ce qui permet l'asymétrie enter/exit sans JS.

Vaul (drawer de référence, Emil Kowalski, `constants.ts`) : `DURATION 0.5`, `EASE [0.32, 0.72, 0, 1]` (courbe Ionic proche de la sheet iOS) ; fermeture si drag > **25 %** (`CLOSE_THRESHOLD`) ou vélocité > **0.4** px/ms (`VELOCITY_THRESHOLD`) ; `SCROLL_LOCK_TIMEOUT 100` ms ; fond `BORDER_RADIUS 8`, `WINDOW_TOP_OFFSET 26` ; nested `NESTED_DISPLACEMENT 16`. Pendant le drag, `transform` écrit directement sur l'élément (une variable CSS héritée forçait un recalcul de style sur tous les enfants). Détail complet : effects.md T8.

Règles (en plus des principes 2 et 3) :
- Garder l'interaction **interruptible** : un modal qui se ferme pendant son ouverture doit repartir de sa valeur courante (transitions CSS ou Motion, pas de keyframes CSS figées).

---

## 9. Anti-patterns

| Anti-pattern | Pourquoi c'est faux | Correction |
|---|---|---|
| Slide horizontal entre onglets **non ordonnés** | Invente une spatialité qui n'existe pas | Fade through |
| Même direction aller et retour | Casse la carte mentale | Direction symétrique (§4) |
| Crossfade 50/50 de deux images opaques | Dip de 25 % | `plus-lighter` ou fade du dessus seul (§3) |
| Container transform depuis un élément hors écran | Aucun ancrage visuel | Fade through |
| Animer `width/height/top/left` | Layout + paint à chaque frame | FLIP / transform |
| Route transition > 500 ms | Bloque la navigation, ressenti lent ; Emil : "usually shorter than 300ms" | 250–450 ms selon distance (tokens M3) |
| Deux `view-transition-name` identiques rendus | Transition sautée silencieusement | Nom par id / `match-element` |
| `AnimatePresence` sans `key` stable | Pas d'exit | `key={pathname}` / `key={item.id}` |
| `mode="wait"` sur une liste | N'accepte qu'un enfant | `popLayout` |
| Scale du conteneur sans correction | Texte et radius déformés | `layout="position"`, radius via `style`, contre-scale |

---

## 10. Accessibilité — prefers-reduced-motion

WCAG 2.3.3 (AAA) : l'animation déclenchée par interaction doit pouvoir être désactivée, sauf si essentielle. Reduced motion ≠ zéro motion (Chrome DevRel) : on **remplace** le déplacement par un fondu, on ne casse pas la compréhension.

Mapping :
- Shared axis X/Y/Z, sheet, container transform → **fade 150 ms** (crossfade `plus-lighter`), sans translate ni scale.
- Shared element / `layoutId` → crossfade sur place.
- Fade / fade through → conserver (pas de mouvement), retirer le scale.

```css
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*) { animation: none !important; }       /* pas de morph de position */
  ::view-transition-old(*), ::view-transition-new(*) {
    animation-duration: 150ms !important;                          /* garde le crossfade UA */
  }
  :root { --slide: 0px; --scale-in: 1; }
}
```
```jsx
<MotionConfig reducedMotion="user">{children}</MotionConfig>
// "user" : transform et layout désactivés, opacity/backgroundColor conservés.
```
GSAP : `gsap.matchMedia().add({ reduce: '(prefers-reduced-motion: reduce)' }, ({ conditions }) => { /* slide = conditions.reduce ? 0 : 30 */ })`.

---

## Sources (consultées)
- https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md
- https://raw.githubusercontent.com/material-components/material-components-android/master/lib/java/com/google/android/material/transition/ (FadeThroughProvider, MaterialFadeThrough, MaterialSharedAxis, MaterialFade, ScaleProvider, SlideDistanceProvider, res/values/dimens.xml)
- https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using
- https://developer.chrome.com/docs/web-platform/view-transitions/same-document
- https://developer.chrome.com/docs/web-platform/view-transitions/cross-document
- https://drafts.csswg.org/css-view-transitions-1/
- https://aerotwist.com/blog/flip-your-animations/
- https://motion.dev/docs/react-layout-animations
- https://motion.dev/docs/react-animate-presence
- https://motion.dev/docs/react-transitions
- https://motion.dev/docs/react-motion-config
- https://emilkowal.ski/ui/great-animations
- https://emilkowal.ski/ui/7-practical-animation-tips
- https://emilkowal.ski/ui/building-a-drawer-component
- https://rauno.me/craft/interaction-design
- https://vercel.com/design/guidelines
- https://raw.githubusercontent.com/emilkowalski/vaul/main/src/constants.ts
- https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html
- https://developer.mozilla.org/en-US/docs/Web/CSS/@starting-style
- https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available
- https://gsap.com/docs/v3/Plugins/Flip/
