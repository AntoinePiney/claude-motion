---
name: motion-scroll
description: Motion pilotée par le scroll — GSAP ScrollTrigger (scrub, pin, pinSpacing, start/end, snap, batch, containerAnimation horizontal), CSS scroll-driven animations (animation-timeline scroll()/view(), animation-range entry/exit/cover/contain), Lenis smooth scroll + intégration ScrollTrigger, parallax, reveal, scrollytelling, image sequence canvas, perf et reduced-motion, effets signature (sticky stacking cards, text fill on scroll, zoom-through hero, horizontal gallery + velocity skew, scroll velocity skew/blur, marquee directionnel, inner image parallax, clip-path expand, split reveal, smart header, perspective tilt-in, inertial columns). À utiliser dès qu'on parle de scroll animation, parallax, pin, scrub, horizontal scroll, smooth scroll, scrollytelling, reveal au scroll, effet Awwwards au scroll ou séquence d'images style Apple.
---

![cover](cover.svg)

# Motion Scroll — scroll-driven motion

Le scroll est une **timeline contrôlée par l'utilisateur** : la progression = position, pas le temps. Conséquence directe : en scrub, l'ease d'un tween est presque toujours `"none"`/`linear` (la "courbe" vient du doigt/de la molette, ou du lissage). Les eases expressifs vivent dans les tweens *déclenchés* (toggle), pas *scrubés*.

- Patterns de base (code complet) : [references/patterns.md](references/patterns.md)
- Effets signature (stacking cards, text fill, zoom-through, velocity skew, marquee directionnel…) : [references/effects.md](references/effects.md)

## Principes pro

| # | Règle | Chiffres | Pourquoi |
|---|---|---|---|
| 1 | **Chaque état scrubé est une image fixe** | concevoir les poses clés à 0 / 50 / 100 % du range et les valider à l'arrêt | l'utilisateur peut lâcher la molette n'importe où ; un état intermédiaire laid sera vu |
| 2 | **Le texte est stable avant d'être lu** | reveal fini à `cover 30%` (avant le milieu de l'écran) ; jamais d'opacity < 1 sur du texte en zone de lecture | on lit au centre du viewport ; un texte encore en mouvement là est illisible |
| 3 | **Longueur en vh, pas en px** | pin `end: "+=100%"` par étape ; distances horizontales via fonction + `invalidateOnRefresh` | le même storyboard tient sur 700 px et 1 400 px de haut |
| 4 | **Linéaire en scrub, sauf compensation perceptive** | `ease: "none"` ; exception : zoom de grande amplitude en `expoScale(1, N)` | le doigt est la courbe ; mais un scale ×40 linéaire paraît décélérer, expoScale rend la vitesse perçue constante |
| 5 | **Effets de vélocité bornés et qui retombent** | skew ±8–10°, blur ≤ 4 px, retour à 0 en 0.5–0.8 s après l'arrêt | sans borne, un flick trackpad produit 40° ; sans retour, l'élément reste penché à l'arrêt |
| 6 | **Natif d'abord** | `position: sticky` + CSS `view()` avant pin GSAP ; pin seulement si `pinSpacing`/snap nécessaires | sticky garde le scroll natif, l'accessibilité et la perf compositor |
| 7 | **Un seul lissage** | Lenis `lerp 0.1` **ou** ScrollSmoother **ou** `scrub` numérique ≥ 1, jamais cumulés | les lags s'additionnent : la page "flotte" derrière le doigt |
| 8 | **Ratio 1:1 sur l'horizontal** | `end` = distance horizontale réelle | sinon la vitesse perçue ne correspond plus à la molette |
| 9 | **Mobile = amplitude ÷ 2, pas de pin long** | parallax ≤ 10 %, pas d'horizontal forcé < 800 px | barre d'URL qui bouge, inertie OS, NN/g : scrolljacking pire sur petit écran |
| 10 | **Direction = sens** | header caché au scroll ↓ après 64 px, réaffiché au moindre ↑ ; marquee qui suit le sens | l'utilisateur qui remonte cherche la nav |
| 11 | **Pas plus de 3 moments scénarisés par page** | ~1 pin / 3 écrans, scroll normal entre deux | NN/g : alterner sections scrolljackées et scroll libre |
| 12 | **Refresh après tout changement de hauteur** | `ScrollTrigger.refresh()` après fonts/images ; `ignoreMobileResize: true` | start/end calculés au refresh ; une image chargée tard décale tout |

## 1. Choisir le moteur (règles de décision)

| Besoin | Outil | Pourquoi |
|---|---|---|
| Reveal / parallax / progress bar sans JS, aucun pin | CSS `animation-timeline: view()/scroll()` | Peut tourner hors main thread (Chrome dev docs). Baseline 2026 "newly available" (MDN) → garder `@supports` |
| Pin, séquence multi-étapes, horizontal, snap, callbacks | GSAP ScrollTrigger | Pas d'équivalent CSS au pin + pinSpacing |
| Inertie molette "premium" | Lenis (+ ScrollTrigger) | lerp sur le scroll natif, garde `position: sticky` et scroll natif |
| Séquence vidéo frame par frame | Canvas + image sequence scrubée | `<video>.currentTime` seek est saccadé hors keyframes vidéo (convention craft) |

- Si l'anim est un simple **one-shot à l'entrée** → toggle (`toggleActions`) ou `batch`, **pas** de scrub.
- Si l'anim **raconte** un état continu (progression, morph, déplacement de caméra) → scrub.

## 2. GSAP ScrollTrigger — valeurs exactes (docs gsap.com)

| Prop | Défaut / sémantique |
|---|---|
| `start` | `"top bottom"` ; `"top top"` si `pin: true`. Syntaxe `"<point trigger> <point viewport>"` : `"top 80%"` = top du trigger touche 80% de la hauteur viewport. Offsets : `"top bottom-=100px"`. `clamp()` depuis 3.12 |
| `end` | `"bottom top"`. Relatif : `"+=500"`, `"+=100%"` (100% de la hauteur du scroller), `"max"` |
| `scrub` | `true` = progression collée au scroll. Nombre = secondes de rattrapage du playhead (`scrub: 0.5` → 0.5 s de lag) |
| `toggleActions` | `"play none none none"` — ordre onEnter, onLeave, onEnterBack, onLeaveBack |
| `pin` | épingle le trigger (ou un autre élément) tant que actif |
| `pinSpacing` | padding ajouté en bas (ou droite en horizontal) ; `false` = superposition ; `"margin"`. Défaut `false` si le parent est `display:flex` |
| `anticipatePin` | défaut 0 ; `1` "typiquement suffisant" pour éviter le flash avant pin |
| `snap.ease` | `"power3"` (= power3.out) |
| `snap.delay` | moitié du scrub numérique, sinon 0.1 s |
| `snap.duration` | nombre ou `{min, max}` modulé par la vélocité |
| `snap.directional` | `true` depuis 3.8 |
| `invalidateOnRefresh` | `true` → recalcule les valeurs de départ au resize (obligatoire si valeurs fonctionnelles type `() => -track.scrollWidth`) |
| `containerAnimation` | tween/timeline horizontal **en `ease: "none"`** ; pin et snap **indisponibles** sur les triggers enfants |
| `once` | `true` → le trigger se `kill()` après le premier onEnter (reveals lus une fois) |
| `fastScrollEnd` | `true` (= 2500 px/s) ou nombre : force la fin de l'anim toggle si on quitte la zone plus vite que ce seuil |
| `preventOverlaps` | `true` ou nom de groupe : force la fin des anims précédentes (toggle) avant de lancer la suivante |
| `markers` | `true` en dev uniquement ; retirer avant prod |

Config globale utile (mobile) : `ScrollTrigger.config({ ignoreMobileResize: true })` évite les `refresh()` quand la barre d'URL mobile se replie (ignoré si le resize change la largeur). `ScrollTrigger.normalizeScroll(true)` uniquement si les pins tremblent sur iOS : il prend la main sur le scroll tactile (= scrolljacking léger) et n'est pas compatible avec Lenis → choisir l'un ou l'autre.

React (`@gsap/react`) : créer les triggers dans `useGSAP(() => {...}, { scope: ref })` → revert/kill automatique au démontage ; sans ça, pins fantômes et `pin-spacer` orphelins après navigation.

### Choisir la valeur de `scrub` (convention craft, non normée)
- `true` : HUD, progress bar, compteurs, image sequence (doit coller au doigt).
- `0.3`–`0.6` : parallax décoratif, léger amorti.
- `1`–`1.5` : séquences "cinéma" pinées, transformation de gros objets.
- > `2` : sensation de latence/flottement → à éviter.
- Avec Lenis actif : baisser d'un cran (le lissage s'additionne : lerp Lenis + scrub GSAP).

### Base
```js
gsap.registerPlugin(ScrollTrigger);

gsap.timeline({
  scrollTrigger: {
    trigger: ".story",
    start: "top top",
    end: "+=300%",          // 3 hauteurs d'écran de scroll pour la séquence
    pin: true,
    scrub: 1,
    anticipatePin: 1,
    snap: { snapTo: "labels", duration: { min: 0.2, max: 0.6 }, ease: "power3.out" },
    invalidateOnRefresh: true,
  },
})
  .addLabel("s1")
  .to(".story__a", { yPercent: -100, ease: "none" })
  .addLabel("s2")
  .to(".story__b", { scale: 1.2, autoAlpha: 0, ease: "none" })
  .addLabel("s3");
```

Règle de longueur pin : `end: "+=N%"` avec N ≈ 100 × nombre d'étapes. Moins de 100% par étape → les étapes défilent trop vite (NN/g : "scroll rate too fast → contenu manqué").

## 3. CSS scroll-driven animations (MDN, Chrome for Developers)

Syntaxes :
- `scroll( [<scroller> || <axis>]? )` — scroller `nearest` (défaut) | `root` | `self` ; axis `block` (défaut) | `inline` | `x` | `y`.
- `view( [<axis> || <inset>]? )` — inset 1–2 valeurs `auto | <length-percentage>` (start, end ; positif = rentre).

Ranges nommés (view timeline) :

| Range | 0% | 100% |
|---|---|---|
| `cover` (défaut) | bord début du sujet touche le bord fin du scrollport | bord fin du sujet atteint le bord début |
| `contain` | sujet entièrement visible (début) | encore entièrement visible (fin) |
| `entry` | sujet commence à entrer | sujet entièrement entré |
| `exit` | sujet commence à sortir | sujet entièrement sorti |
| `entry-crossing` / `exit-crossing` | idem mais non clampés à la taille du scrollport |

Pièges vérifiés :
- Déclarer `animation-timeline` **après** le shorthand `animation` (le shorthand le reset).
- Mettre une durée (`1ms` ou `auto`) — Firefox exige une durée pour appliquer l'anim (MDN).
- `animation-fill-mode: both` pour garder l'état hors range.
- Les ranges se calculent sur la box **non transformée** : `translate/scale` n'influencent pas le range.

```css
@keyframes reveal {
  from { opacity: 0; transform: translateY(24px); }
  to   { opacity: 1; transform: none; }
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .reveal {
      animation: reveal 1ms linear both; /* 1ms : durée explicite, cf. piège Firefox */
      animation-timeline: view();
      animation-range: entry 10% cover 30%;
    }
  }
}

/* Progress bar de lecture */
@keyframes grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.progress {
  position: fixed; inset: 0 0 auto; height: 3px; transform-origin: 0 50%;
  animation: grow 1ms linear both;
  animation-timeline: scroll(root block);
}
```

Timelines nommées (sujet ≠ élément animé, ex. barre dans un header pilotée par une section) :
```css
.gallery { view-timeline: --gal block; }              /* ou scroll-timeline: --x inline sur un scroller */
body { timeline-scope: --gal; }                       /* hisse le nom pour qu'un non-descendant y accède */
.gallery-bar { animation: grow 1ms linear both; animation-timeline: --gal; animation-range: contain 0% contain 100%; }
```
JS équivalent sans lib : `el.animate(keyframes, { timeline: new ViewTimeline({ subject: el }), rangeStart: "entry 10%", rangeEnd: "cover 30%", fill: "both" })` (même `@supports`/feature-detect : `"ViewTimeline" in window`).
Exemple Chrome (reveal clip-path) : `animation-range: entry 25% cover 50%` avec `clip-path: inset(0% 60% 0% 50%) → inset(0)`.

Ranges recommandés (convention craft) :
- Reveal lisible : `entry 10% cover 30%` (fini avant le milieu de l'écran → texte stable quand on lit).
- Fade-out à la sortie : `exit 0% exit 80%`.
- Parallax : `cover 0% cover 100%` (tout le trajet visible).
- Animation tant que l'élément est pleinement visible : `contain`.

## 4. Lenis (README darkroomengineering/lenis)

Défauts : `lerp 0.1`, `duration 1.2` (ignoré si lerp défini), `easing (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))` (expo-out), `wheelMultiplier 1`, `touchMultiplier 1`, `smoothWheel true`, `syncTouch false`, `syncTouchLerp 0.075`, `autoRaf false`, `anchors false`, `respectReducedMotion true`.

- `lerp` : fraction de la distance restante parcourue par frame **calibrée à 60 fps** (Lenis l'applique en damping exponentiel indexé sur le delta-time, donc même ressenti à 120 Hz). 0.1 = défaut ; 0.05–0.08 = plus "lourd" ; > 0.15 = presque natif (plage = convention craft). Si `lerp` est défini, `duration`/`easing` ne s'appliquent qu'à `lenis.scrollTo()`.
- Modale / menu ouvert : `lenis.stop()` puis `lenis.start()` à la fermeture ; zones scrollables internes : attribut `data-lenis-prevent` (ou `allowNestedScroll: true`).
- Ancres : `lenis.scrollTo("#id", { offset: -80, duration: 1.2 })` plutôt que `scrollIntoView` (sinon saut sans lissage).
- Ne pas activer `syncTouch` par défaut : le scroll natif tactile a déjà son inertie OS.

```js
import Lenis from "lenis";
import "lenis/dist/lenis.css";

const lenis = new Lenis({ lerp: 0.1, anchors: true });
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000)); // GSAP en s, Lenis en ms
gsap.ticker.lagSmoothing(0);
```
Un seul rAF (celui de GSAP) : ne pas mettre `autoRaf: true` en plus.

## 5. Parallax — ratios de profondeur

Modèle : vitesse relative = 1 − profondeur. Convention craft (pas de norme) :

| Couche | Déplacement sur le range `cover` | `data-speed` équivalent |
|---|---|---|
| Fond lointain | `yPercent: 30` à `40` (recul) | 0.6–0.7 |
| Plan moyen | `yPercent: 10` à `15` | 0.85–0.9 |
| Sujet | 0 | 1 |
| Avant-plan | `yPercent: -15` à `-25` | 1.15–1.25 |

Règles : amplitude max ~20–30% de la hauteur de l'élément sinon on voit les bords → sur-dimensionner l'image (`height: 130%` pour 30% de course). Toujours `ease: "none"` + `scrub: true` ou ≤ 0.5. Ne jamais parallaxer du texte courant (WCAG 2.3.3 cite le parallax comme motion non essentielle).

## 6. Performance

- Animer **uniquement `transform` et `opacity`** (web.dev). Exemple web.dev : `top/left` = 50% de frames perdues, 37 ms rendering + 79 ms paint ; `transform` = 1%, 0 ms.
- `will-change: transform` seulement sur ce qui bouge en continu (couches parallax, pin) ; ailleurs l'ajouter avant / retirer après (web.dev le déconseille "early in your optimization process").
- Pas de lecture de layout (`getBoundingClientRect`, `offsetTop`) dans un handler de scroll : ScrollTrigger pré-calcule au `refresh()`. Appeler `ScrollTrigger.refresh()` après chargement d'images/fonts qui changent la hauteur.
- `filter: blur()` et `box-shadow` animés = paint coûteux → pré-rendre en deux couches et cross-fader l'opacité.
- Image sequence : stocker les `Image` préchargées dans un tableau et `drawImage` depuis le tableau (réassigner `src` relance des requêtes — CSS-Tricks).

## 7. Accessibilité et reduced-motion

WCAG 2.3.3 (AAA) : la motion déclenchée par interaction doit pouvoir être désactivée sauf si essentielle ; scroller est essentiel, la motion **ajoutée** au scroll ne l'est pas. Techniques C39 (CSS) et SCR40 (JS).

```js
const mm = gsap.matchMedia();
mm.add({
  motion: "(prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
  desktop: "(min-width: 800px)",
}, (ctx) => {
  const { motion, desktop } = ctx.conditions;
  if (motion && desktop) {
    // pin, horizontal, parallax
  } else {
    // contenu empilé en flux normal, reveals en opacity seule, durée ≤ 0.2 s ou 0
  }
}); // revert automatique quand une condition bascule
```
Fallback reduced : remplacer translate/scale par opacity seule, supprimer pin/horizontal (sections en flux vertical), supprimer parallax. Lenis respecte déjà reduced-motion par défaut (`respectReducedMotion: true`).

## 8. Anti-patterns (et pourquoi)

| Anti-pattern | Problème | Correctif |
|---|---|---|
| Scrolljacking (vitesse/direction modifiées) sur la page entière | NN/g : désorientation, "page cassée", illusion de fin de contenu | Sections courtes, entre du scroll normal, sous la ligne de flottaison |
| Texte long dans une section pinée/horizontale | NN/g : problème le plus sévère | Texte hors scrolljack, ou statique pendant le pin |
| Horizontal forcé sur mobile | Direction inattendue, sortie difficile | `matchMedia` → pile verticale < 800px |
| `ease: "power2.out"` sur un tween scrubé | La vitesse perçue ne suit plus la molette ; avec containerAnimation, casse le mapping | `ease: "none"` |
| Animer `top/left/width/height/background-position` | Layout/paint à chaque frame | `transform` / `opacity` |
| `scrub: 3` + Lenis | Double lissage, latence | `scrub: true` ou ≤ 1 avec Lenis |
| Pas de `refresh()` après lazy-load | Start/end décalés, pin qui saute | `ScrollTrigger.refresh()` sur `load` / après images |
| Pin dans un parent `display:flex` en attendant du spacing | `pinSpacing` vaut `false` ici | Wrapper block ou `pinSpacing: true` explicite |
| Reveals qui rejouent à chaque passage (toggleActions `restart`) sur du contenu lu | Fatigue, contenu qui "disparaît" | `once: true` ou `"play none none none"` |
| Contenu `opacity: 0` en CSS sans JS | Invisible si JS échoue | Classe `.js` sur `<html>` ou `gsap.set` au runtime |

## Sources (ouvertes)
- https://gsap.com/docs/v3/Plugins/ScrollTrigger/
- https://gsap.com/docs/v3/Plugins/ScrollTrigger/static.batch()/
- https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/
- https://developer.mozilla.org/en-US/docs/Web/CSS/animation-range
- https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations/Timeline_range_names
- https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline/view
- https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline/scroll
- https://developer.chrome.com/docs/css-ui/scroll-driven-animations
- https://github.com/darkroomengineering/lenis
- https://scroll-driven-animations.style/demos/stacking-cards/css/
- https://gsap.com/docs/v3/GSAP/gsap.quickTo()/
- https://gsap.com/docs/v3/Plugins/Observer/
- https://motion.dev/docs/react-use-velocity , https://motion.dev/docs/react-use-spring
- https://web.dev/articles/animations-guide
- https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html
- https://www.nngroup.com/articles/scrolljacking-101/
- https://css-tricks.com/lets-make-one-of-those-fancy-scrolling-animations-used-on-apple-product-pages/
