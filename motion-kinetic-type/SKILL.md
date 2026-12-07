---
name: motion-kinetic-type
description: Kinetic typography / typo animée — split text (GSAP SplitText chars/words/lines, mask, autoSplit, aria), line mask reveal, char stagger, scramble/decode, typewriter, variable-font axis (wght/wdth/slnt), text on path, odometer/rolling words, blur-in, tracking, AE text animators (range/wiggly/expression selector). Effets signature : type as image, video in type (knockout), stretch rhythm scaleY, line flip rotateX, echo trail, word swap Flip, velocity skew, proximity weight, shine sweep, highlighter, sliced type, word cylinder, kinetic type grid, word punch-in. Use when animating titles, headlines, hero text, captions, manifesto/lyric videos, kinetic posters, or translating AE text animators to web code.
---

![cover](cover.svg)

# Motion — Kinetic Typography

Skill de référence pour animer du texte (web + After Effects). Toutes les courbes viennent d'easings.net / Material 3 / docs GSAP ; les durées et staggers marqués **[craft]** sont des conventions de métier, pas des standards publiés.

Catalogue des patterns de base P1-P12 (code complet) : [references/patterns.md](references/patterns.md)
Effets signature E1-E14 (type as image, knockout vidéo, echo, Flip swap, cylinder, grid poster…) : [references/effects.md](references/effects.md)

---

## 0. Principes pro

Règles appliquées en studio. Chaque règle a une valeur et une raison ; les valeurs **[craft]** sont des conventions, pas des normes.

1. **Une unité de split par niveau de hiérarchie.** H1 en lignes, sous-titre en mots, body en bloc. Jamais chars + words + lines animés ensemble sur le même texte. Pourquoi : l'œil suit une seule cadence ; deux cadences imbriquées se lisent comme du bruit.
2. **Distances en unités typographiques, pas en px.** `yPercent: 100` (une hauteur de ligne) dans un mask, `y: "0.3-0.5em"` hors mask. Pourquoi : le mouvement reste proportionnel au corps du mobile au 4K ; 50 px est énorme sur un 14 px et invisible sur un 200 px.
3. **Stagger = 5-15 % de la durée unitaire** (1.1 s → `each` 0.06-0.15). Au-delà de ~25 %, les éléments se lisent comme des événements séparés, en dessous de 3 % comme un bloc **[craft]**.
4. **Lire, puis bouger.** Hold après entrée ≥ mots / 3 s + 0.5 s (BBC 160-180 mots/min). Le temps d'animation n'est pas du temps de lecture.
5. **Un seul mot héros par phrase.** L'accent (couleur, scale 1.05-1.15, weight) se pose sur le mot porteur de sens, synchronisé sur la syllabe accentuée de la VO ou sur un temps. Pourquoi : si tout est accentué, rien ne l'est.
6. **Le tracking suit le corps.** Display ≥ 64 px : -0.02 à -0.05em ; capitales en petit corps : +0.05 à +0.1em. Une anim de tracking doit finir sur la valeur optique correcte, pas sur 0 **[craft]**.
7. **Entrée longue, sortie courte.** Sortie = 60-75 % de l'entrée, ease-in, et elle chevauche l'entrée suivante de 0.2-0.3 s. Pourquoi : une sortie lente retarde l'information suivante.
8. **Contraste de vitesses.** Dans une composition, un élément lent (fond, mot géant, 2-6 s) contre un élément rapide (titre, 0.6-1.1 s). Deux éléments à la même vitesse se concurrencent **[craft]**.
9. **Sur le tempo, compter en frames.** frames par temps = fps × 60 / bpm (120 bpm à 30 fps = 15 f, à 25 fps = 12.5 f : choisir 24 ou 30 fps pour avoir des temps entiers). Les coupes de mots tombent sur un temps ou une demi-croche, l'impact visuel sur la frame du transitoire audio.
10. **Variation contrôlée dans un poster cinétique.** Une grille, un mot, une seule variable qui change à la fois (rotation par 90°, poids, échelle). Répétition + variation = système ; trois variables simultanées = chaos.
11. **Revenir au texte vivant.** Après l'anim : `split.revert()` (kerning et sélection restaurés), ou SplitText `aria:"auto"`. Un titre figé en spans inline-block perd ses paires de kerning.
12. **Rotations courtes.** Chars : 6-15°, origine sur la ligne de base. 3D (flip, cylinder) : `perspective` 600-1000 px ; en dessous de 400 px la distorsion devient caricaturale **[craft]**.

---

## 1. Courbes de référence (vérifiées)

| Rôle typo | Nom | cubic-bezier | GSAP équivalent |
|---|---|---|---|
| Line reveal hero (signature) | easeOutExpo | `0.16, 1, 0.3, 1` | `expo.out` |
| Line reveal plus doux | easeOutQuint | `0.22, 1, 0.36, 1` | `power4.out` (= Quint, doc GSAP) |
| Body / sous-titres | easeOutQuart | `0.25, 1, 0.5, 1` | `power3.out` (= Quart) |
| Chars entrée élastique légère | easeOutBack | `0.34, 1.56, 0.64, 1` | `back.out(1.7)` |
| Sortie de titre (accélère) | easeInQuart | `0.5, 0, 0.75, 0` | `power3.in` |
| Transition titre -> titre | easeInOutQuint | `0.83, 0, 0.17, 1` | `power4.inOut` |
| Typewriter / scramble progression | linear | `0, 0, 1, 1` | `none` |

Règle : entrée = decelerate (out), sortie = accelerate (in), sortie ~60-75 % de la durée d'entrée **[craft]**. GSAP par défaut = `power1.out` (doc) : toujours surcharger, c'est trop mou pour du titrage.

## 2. Valeurs de timing [craft sauf mention]

| Unité animée | Durée par item | Stagger `each` | Amplitude |
|---|---|---|---|
| Lignes (mask reveal) | 0.9-1.2 s | 0.08-0.12 s | `yPercent: 100 -> 0` |
| Mots | 0.6-0.9 s | 0.03-0.06 s | `yPercent: 100` ou `y: 0.4em` |
| Caractères (titre court < 20 chars) | 0.5-0.8 s | 0.015-0.03 s | `yPercent: 100`, `rotate: 8-15deg` |
| Caractères (texte long) | utiliser `stagger.amount` 0.4-0.6 s total | — | — |
| Scramble | 0.8-1.6 s, `speed` 0.4-1 | — | — |
| Typewriter | 30-60 ms/char (≈ 17-33 cps) | — | — |
| Variable font axis loop | 1.5-3 s yoyo | 0.05 s | `wght` delta >= 300 pour être lisible |

Calcul de durée totale : `T = duration + each * (n - 1)`. Si `T > 1.6 s` pour un titre, passer en `amount` (total fixe, doc GSAP : `amount` = temps total réparti) plutôt que `each`.

## 3. Lisibilité (règles dures)

- **Hold time minimum** : les BBC Subtitle Guidelines recommandent 160-180 mots/min (≈ 2.7-3 mots/s). Donc temps de lecture texte statique `>= mots / 3` s, + 0.5 s de marge de réaction **[craft]**. Ex. 9 mots -> 3 s + 0.5 = **3.5 s** de hold après la fin de l'animation d'entrée.
- Le temps d'entrée **ne compte pas** dans le hold : on ne lit pas des lettres en mouvement.
- Max **1 ligne en mouvement par 300 ms** pour du body **[craft]** ; au-delà l'œil abandonne.
- Animer chars uniquement sur titres <= ~25 caractères ; au-delà, words ou lines.
- Jamais de blur > 1 frame sur texte < 16px final.
- WCAG 2.2.2 : texte animé en boucle qui démarre seul et dure > 5 s -> contrôle pause/stop obligatoire. WCAG 2.3.1 : <= 3 flashes/s (scramble/glitch couleur inclus).

## 4. Typologie (catalogue court — détail dans references/patterns.md)

| # | Pattern | Usage | Courbe | Ce qui le rend "pro" |
|---|---|---|---|---|
| P1 | **Line Mask Reveal** | Hero, manifesto, editorial | expo.out 1.1 s, each 0.1 | `mask:"lines"` + `yPercent:100` (pas d'opacity) |
| P2 | **Char Cascade** | Titres courts, logos | power4.out 0.7 s, each 0.02 | `rotate` + `yPercent`, `transformOrigin:"0% 100%"` |
| P3 | **Word Rise + Fade** | Sous-titres, body | power3.out 0.7 s, each 0.04 | `y:"0.4em"` + `autoAlpha` |
| P4 | **Scramble / Decode** | Tech, data, UI labels | none, 1.2 s | charset restreint (`"01"`, `"!<>-_\\/[]{}—=+*^?#"`) |
| P5 | **Typewriter** | Narration, terminal | none, `steps()` | caret blink 1 s steps(1) |
| P6 | **Variable Axis Wave** | Brand display | sine.inOut yoyo | `font-variation-settings` par char via `propIndex` |
| P7 | **Odometer / Rolling Word** | Chiffres, mots rotatifs | expo.inOut 0.8 s | colonne verticale `yPercent:-100*n` dans un mask |
| P8 | **Scale-Blur In** | Trailer, titrage cinéma | expo.out 1.4 s | `scale:1.15->1`, `filter:blur(12px)->0` |
| P9 | **Outline to Fill** | Display XXL | power2.inOut 1 s | `-webkit-text-stroke` + `background-clip:text` |
| P10 | **Tracking Collapse** | Titres cinéma, luxe | expo.out 1.6-2.4 s | `letter-spacing:0.5em -> -0.02em` |
| P11 | **Text on Path** | Badges, sceaux, flows | none ou sine.inOut | `startOffset` animé |
| P12 | **Split Flap / Stepped Chars** | Signalétique, aéroport | steps(n) | `rotateX` par char + scramble |

## 5. Code — SplitText (GSAP 3.13+, gratuit)

```js
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
gsap.registerPlugin(SplitText);

// P1 Line Mask Reveal — la base de tout titrage éditorial
document.fonts.ready.then(() => {
  SplitText.create(".hero-title", {
    type: "lines,words",      // inclure words évite les sauts de ligne parasites
    mask: "lines",            // wrapper clip par ligne (accès via self.masks)
    linesClass: "line++",     // .line .line1, .line2 ...
    autoSplit: true,          // re-split au resize / chargement des fonts
    aria: "auto",             // défaut : aria-label sur parent, aria-hidden sur enfants
    onSplit(self) {
      // retourner le tween : SplitText le revert et reprend son totalTime au re-split
      return gsap.from(self.lines, {
        yPercent: 100,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.1,
      });
    },
  });
});
```

Points clés (doc SplitText) :
- `mask` accepte une seule valeur : `"lines" | "words" | "chars"`.
- `autoSplit:true` + **toujours** créer l'animation dans `onSplit` (sinon elle cible des nodes détruits).
- `deepSlice:true` (défaut) coupe `<em>/<strong>` qui chevauchent 2 lignes.
- `smartWrap:true` si `type:"chars"` seul (garde les mots insécables).
- `propIndex:true` -> `--char: n` / `--word: n` / `--line: n` utilisables en CSS pur.
- `split.revert()` en `onComplete` si le texte doit redevenir sélectionnable/reflowable.

```js
// P2 Char Cascade
const s = SplitText.create(".title", { type: "words,chars", mask: "chars" });
gsap.from(s.chars, {
  yPercent: 110, rotate: 12, transformOrigin: "0% 100%",
  duration: 0.7, ease: "power4.out",
  stagger: { each: 0.02, from: "start" }, // "center" pour un titre centré
});
```

## 6. Code — CSS pur (sans JS de split)

```css
/* P1 en CSS : chaque ligne déjà wrappée côté serveur/template */
.line { display:block; overflow:hidden; padding-bottom:0.08em; } /* padding = descendantes non coupées */
.line > span {
  display:block; transform:translateY(100%);
  animation: lineUp 1.1s cubic-bezier(0.16,1,0.3,1) forwards;
  animation-delay: calc(var(--line, 0) * 100ms);
}
@keyframes lineUp { to { transform:translateY(0); } }

@media (prefers-reduced-motion: reduce) {
  .line > span { animation: fadeIn 0.3s linear forwards; transform:none; opacity:0; }
  @keyframes fadeIn { to { opacity:1; } }
}
```

## 7. Code — Motion for React

```tsx
import { motion, stagger } from "motion/react";

const container = {
  hidden: {},
  show: { transition: { delayChildren: stagger(0.1) } }, // doc Motion : stagger() dans delayChildren
};
const line = {
  hidden: { y: "100%" },
  show: { y: "0%", transition: { duration: 1.1, ease: [0.16, 1, 0.3, 1] } },
};

export function LineReveal({ lines }: { lines: string[] }) {
  return (
    <motion.h1 variants={container} initial="hidden" animate="show" aria-label={lines.join(" ")}>
      {lines.map((l, i) => (
        <span key={i} aria-hidden style={{ display: "block", overflow: "hidden", paddingBottom: "0.08em" }}>
          <motion.span variants={line} style={{ display: "block" }}>{l}</motion.span>
        </span>
      ))}
    </motion.h1>
  );
}
```
Pour le reduced-motion : `useReducedMotion()` -> remplacer `y` par `opacity` 0->1, 0.3 s.

## 8. After Effects — Text Animators (correspondance web)

| AE | Équivalent web |
|---|---|
| Range Selector Start/End/Offset animé | stagger GSAP (`Offset` -100% -> 100% = balayage) |
| Based On: Characters / Words / Lines | `type:"chars"/"words"/"lines"` |
| Shape: Square + Smoothness | stagger dur, `Smoothness` = recouvrement entre chars |
| Shape: Ramp Up / Round / Smooth | `stagger.ease` (répartition des départs) |
| Ease High / Ease Low (-100 à +100 %) | ≈ ease in/out *de la transition par char* (doc : proche de 100 % = changement plus graduel) |
| Randomize Order + Random Seed | `stagger.from:"random"` |
| Wiggly Selector (Wiggles/Second, Correlation) | `gsap.utils.random` + `CustomWiggle` ; Correlation 100 % = tous synchrones, 0 % = indépendants |
| Expression Selector | fonction `stagger: (i, el, list) => ...` |

Recette "Line reveal" AE : Animator Position `0, h` (h = hauteur de ligne en px, ex. 120 pour un corps de 100 px ; la Position d'animator est en pixels, pas en %) + Opacity 0 sur un Range Selector Based On Lines, Shape Square, Smoothness 100 %, keyframes `Offset` 0 -> 100 % (ou `Start`), easing graphe vitesse ~ 85-90 % influence en entrée de la clé finale **[craft]** ; masquer avec un track matte par ligne (AE ne clippe pas par ligne nativement).

Expression Selector (Amount), valeurs vérifiées : `textIndex` commence à 1, `textTotal` dépend de *Based On*, `selectorValue` = sortie du sélecteur précédent ; défaut Adobe : `selectorValue * textIndex/textTotal`.

```js
// Cascade avec délai par char, courbe expo out — coller dans Expression Selector > Amount
delay = 0.03;          // s entre chars
dur   = 0.7;           // s par char
t = (time - inPoint) - (textIndex - 1) * delay;
p = clamp(t / dur, 0, 1);
eased = p == 1 ? 1 : 1 - Math.pow(2, -10 * p);   // easeOutExpo (formule easings.net)
100 * (1 - eased);     // 100 % = état animé (décalé), 0 % = état final
```

```js
// Flicker aléatoire binaire par char (decode AE)
seedRandom(textIndex, true);
start = random(0, 1);               // s
(time - inPoint) > start ? 0 : (Math.floor(time * 24) % 2) * 100;
```
Attention : un flicker à 12 Hz plein écran contrastant dépasse 3 flashes/s -> limiter à petite taille ou faible contraste (WCAG 2.3.1).

## 9. Règles de décision

- **Si** titre hero éditorial **alors** P1 lines + expo.out 1.1 s each 0.1 ; jamais chars.
- **Si** titre <= 3 mots en display XXL **alors** P2 chars (each 0.02-0.03) ou P10 tracking.
- **Si** body / paragraphe **alors** P3 words via `stagger.amount: 0.5` ou simple fade ligne ; pas de chars.
- **Si** donnée qui change (prix, compteur, statut) **alors** P7 odometer (digits) ; P4 scramble seulement si le ton est "tech".
- **Si** marque avec variable font **alors** P6 ; animer `wght` via `font-weight` (registered axis) si possible, `font-variation-settings` seulement pour axes custom (reco MDN).
- **Si** le texte doit rester sélectionnable/SEO **alors** `aria:"auto"` + `revert()` en fin, ou CSS pur.
- **Si** layout responsive avec lines **alors** `autoSplit:true` + anim dans `onSplit` (obligatoire).
- **Si** scroll-triggered **alors** `once:true` pour le titrage (re-jouer un titre à chaque passage fatigue) **[craft]**.
- **Si** campagne / section breaker avec un mot fort **alors** E1 type as image (scrub) ou E2 knockout vidéo si l'image porte le message.
- **Si** liste de services / tagline rotative **alors** E6 word swap Flip (phrase qui se réajuste) ou E12 cylinder ; P7 si la largeur est fixe.
- **Si** vidéo sociale rythmée sur VO/musique **alors** E14 punch-in, coupes sur les temps, un mot clé accentué.
- **Si** poster animé / ouverture d'event **alors** E13 grid ou E3 stretch rhythm, une seule variable qui change.
- **Si** sortie avant nouveau titre **alors** sortie `yPercent:-100` power3.in 0.6-0.7 s, overlap entrée suivante de 0.2-0.3 s (`"-=0.25"`) **[craft]**.

## 10. Anti-patterns

| Anti-pattern | Pourquoi c'est faux | Correction |
|---|---|---|
| Split avant `document.fonts.ready` | lignes calculées avec la font de fallback -> mauvais retours à la ligne (SplitText warn) | `autoSplit:true` ou attendre `fonts.ready` |
| `opacity` 0 -> 1 + `y:50px` sur chaque ligne | "fade-up" générique ; pas de sensation de coupe | mask + `yPercent:100`, opacity inutile |
| Mask sans `padding-bottom` | descendantes (g, p, y) coupées | `padding-bottom:0.08-0.12em` + `margin-bottom` négatif équivalent **[craft]** |
| Stagger chars `each:0.05` sur 60 chars | 3 s d'attente avant lecture | `amount` ou passer en words |
| Split chars laissé en place sur un titre statique | les paires de kerning sont perdues (chaque char = inline-block), le texte paraît « troué » | `split.revert()` en `onComplete` |
| Animer `letter-spacing` en continu sur body | reflow layout à chaque frame | réservé aux titres isolés, sinon `scaleX` |
| Animer `font-variation-settings` sur 500 chars | coût de rendu (web.dev : risque perf) | limiter aux titres, pauser hors écran (IntersectionObserver) |
| Animer une custom property `--wght` sans `@property` | ne s'interpole pas (web.dev) | `@property --wght { syntax:"<number>"; inherits:true; initial-value:400 }` ou animer `font-variation-settings` |
| Scramble avec charset A-Z sur texte minuscule | largeur qui saute, texte qui "danse" | charset de même casse/chasse, police mono ou `font-variant-numeric: tabular-nums` |
| Tout le texte bouge en même temps que l'image | concurrence d'attention | texte après le mouvement image principal, offset 0.2-0.4 s **[craft]** |
| `aria:"none"` sans alternative | lecteurs d'écran épellent lettre par lettre | laisser `"auto"` |

## 11. Accessibilité

- `prefers-reduced-motion: reduce` -> remplacer translate/rotate/scale/blur/scramble par un fade opacité 200-300 ms, ou texte affiché direct. Pas de typewriter : afficher le texte complet.
- GSAP : `gsap.matchMedia()` avec deux branches :

```js
const mm = gsap.matchMedia();
mm.add({ full: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" }, (ctx) => {
  const { full } = ctx.conditions;
  SplitText.create(".hero-title", {
    type: "lines", mask: "lines", autoSplit: true,
    onSplit: (self) => full
      ? gsap.from(self.lines, { yPercent: 100, duration: 1.1, ease: "expo.out", stagger: 0.1 })
      : gsap.from(self.lines, { autoAlpha: 0, duration: 0.3, ease: "none" }),
  });
});
```
- WCAG 2.3.3 (AAA) : l'animation déclenchée par interaction doit pouvoir être coupée ; WCAG 2.2.2 (A) : boucles auto > 5 s -> pause.
- Le flou et les variations de taille/position comptent comme "motion animation" (errata WCAG 2.2 : la définition de « motion animation » est amendée pour ne plus exclure le blur) ; la seule couleur/opacité n'en est pas.

## Sources

- https://gsap.com/docs/v3/Plugins/SplitText/
- https://gsap.com/docs/v3/Plugins/ScrambleTextPlugin/
- https://gsap.com/docs/v3/Plugins/TextPlugin/
- https://gsap.com/docs/v3/Eases/
- https://gsap.com/resources/getting-started/Staggers
- https://motion.dev/docs/stagger
- https://github.com/ai/easings.net (src/easings.yml — valeurs cubic-bezier)
- https://developer.mozilla.org/en-US/docs/Web/CSS/font-variation-settings
- https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/textPath
- https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
- https://web.dev/articles/variable-fonts
- https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
- https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- https://helpx.adobe.com/after-effects/using/animating-text.html (Range/Wiggly/Expression selectors)
- https://www.bbc.co.uk/accessibility/forproducts/guides/subtitles/ (vitesse 160-180 mots/min)
- https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html
- https://gsap.com/docs/v3/Plugins/Flip/
- https://developer.mozilla.org/en-US/docs/Web/CSS/background-clip
- https://developer.mozilla.org/en-US/docs/Web/CSS/@property
- https://www.remotion.dev/docs/spring
- https://www.remotion.dev/docs/interpolate
