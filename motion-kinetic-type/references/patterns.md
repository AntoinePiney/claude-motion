# Kinetic Type — Catalogue de patterns (code complet)

Conventions : GSAP 3.13+ avec plugins enregistrés (`SplitText`, `ScrambleTextPlugin`, `TextPlugin`, `CustomEase`). Valeurs **[craft]** = convention métier, pas norme.

---

## P3 — Word Rise + Fade (body, sous-titres)

```js
SplitText.create(".lede", {
  type: "lines,words", autoSplit: true,
  onSplit: (s) => gsap.from(s.words, {
    y: "0.4em", autoAlpha: 0,
    duration: 0.7, ease: "power3.out",
    stagger: { amount: 0.5 },         // total fixe quel que soit le nb de mots
  }),
});
```
Variante "par ligne puis mots" : timeline où chaque ligne démarre à `i * 0.12` et ses mots à `each: 0.03`.

## P4 — Scramble / Decode

```js
gsap.to(".label", {
  duration: 1.2, ease: "none",
  scrambleText: {
    text: "{original}",             // doc : rejoue le texte d'origine
    chars: "!<>-_\\/[]{}—=+*^?#",   // défaut doc = "upperCase"
    revealDelay: 0.3,               // reste brouillé 0.3 s avant révélation
    speed: 0.6,                     // défaut 1 ; plus bas = rafraîchissement plus lent
    tweenLength: false,             // pas de variation de longueur
  },
});
```
- Mots : `delimiter: " "`. Droite à gauche : `rightToLeft: true`.
- Police mono ou `font-variant-numeric: tabular-nums` pour chiffres, sinon le bloc "respire" en largeur.
- Charset par ton : tech `"01"`, terminal `"ABCDEF0123456789"`, éditorial = `"lowerCase"`.
- Reduced motion : pas de scramble, texte final direct.

## P5 — Typewriter

GSAP TextPlugin, durée liée au nombre de changements (doc : `duration = 0.05 / speed * changes`) :
```js
gsap.to(".tw", { text: { value: "Bonjour, monde.", speed: 1 }, ease: "none" });
// speed 1 -> 50 ms/char ; speed 1.67 -> 30 ms/char
```
CSS pur (police mono, n = nb de chars) :
```css
.tw { width: 15ch; white-space: nowrap; overflow: hidden;
  border-right: 0.08em solid; font-family: ui-monospace, monospace;
  animation: type 0.75s steps(15) both, caret 1s steps(1) infinite; }
@keyframes type  { from { width: 0; } }
@keyframes caret { 50% { border-color: transparent; } }
```
`steps(n)` doit égaler le nombre de caractères ; `ch` n'est exact qu'en monospace. Pauses humaines : ajouter 150-300 ms après ponctuation **[craft]** (timeline de plusieurs tweens).

## P6 — Variable Axis Wave

```css
@property --wght { syntax: "<number>"; inherits: true; initial-value: 400; }
.vf .char { font-variation-settings: "wght" var(--wght); }
```
```js
const s = SplitText.create(".vf", { type: "chars", smartWrap: true });
gsap.to(s.chars, {
  "--wght": 900, duration: 1.2, ease: "sine.inOut",
  // repeat/yoyo DANS stagger = chaque char boucle avec son propre décalage (vague continue)
  stagger: { each: 0.05, from: "center", repeat: -1, yoyo: true },
});
```
- Ranges propres à chaque fonte (MDN / web.dev : pas de range universelle) — lire `@font-face font-weight: 100 900`, `font-stretch: 75% 125%`, etc.
- Registered axes (MDN) : `wght`, `wdth`, `slnt`, `ital`, `opsz` (minuscules) ; axes custom en MAJUSCULES (`GRAD`, `XTRA`).
- `slnt` dans `font-variation-settings` est sans unité (`"slnt" -10`).
- Préférer `font-weight`/`font-stretch` pour axes enregistrés (MDN) ; `font-variation-settings` écrase la cascade.
- Boucle > 5 s auto-démarrée -> bouton pause (WCAG 2.2.2). Pause hors écran via IntersectionObserver (web.dev).
- Animer `wdth` change la largeur -> reflow : fixer la largeur du conteneur ou animer un seul mot isolé.

## P7 — Odometer / Rolling Word

```html
<span class="roll">
  <span class="sr-only">Motion, Type, Design</span>        <!-- aria-label sur un <span> générique n'est pas annoncé de façon fiable -->
  <span class="roll-track" aria-hidden="true">
    <span>Motion</span><span>Type</span><span>Design</span><span>Motion</span> <!-- 1er mot dupliqué = boucle sans saut -->
  </span>
</span>
```
```css
.roll { display:inline-block; height:1.1em; overflow:hidden; vertical-align:bottom; }
.roll-track > span { display:block; height:1.1em; line-height:1.1; }
```
```js
const cells = 4;                       // 3 mots + copie du premier
const tl = gsap.timeline({ repeat: -1 });
for (let i = 1; i < cells; i++) {
  tl.to(".roll-track", { yPercent: (-100 / cells) * i, duration: 0.8, ease: "expo.inOut" }, "+=1.6");
}
tl.set(".roll-track", { yPercent: 0 }); // la cellule 4 = cellule 1, le retour à 0 est invisible
```
Hold 1.6 s par mot (1 mot : >= 1/3 s de lecture + marge ; 1.5-2 s **[craft]** pour un rythme confortable). Chiffres : une colonne 0-9 par digit, `yPercent: -10 * digit` (track de 10 cellules), stagger `from:"end"` 0.05 s pour l'effet compteur mécanique. Le DOM lisible doit porter la valeur finale : texte `.sr-only` ou, pour une valeur qui change, un élément `aria-live="polite"` mis à jour une seule fois à la fin du roulement (pas à chaque digit). Boucle infinie > 5 s -> pause (WCAG 2.2.2).

## P8 — Scale-Blur In (titrage cinéma)

```js
gsap.from(".title", {
  scale: 1.15, filter: "blur(12px)", autoAlpha: 0,
  duration: 1.4, ease: "expo.out",
});
```
Version par char : `stagger: 0.03`, `filter: blur(8px)`. Blur coûteux : limiter à < 40 éléments simultanés **[craft]**, `will-change: transform, filter` pendant l'anim seulement. Le blur compte comme motion (errata WCAG) -> fallback opacity.

## P9 — Outline to Fill

```css
.of {
  --ink: #111;                      /* couleur explicite : currentColor vaudrait transparent ici */
  -webkit-text-stroke: 1px var(--ink); color: transparent;
  background: linear-gradient(var(--ink) 0 0) no-repeat 0 100% / 100% 0%;
  -webkit-background-clip: text; background-clip: text;
  transition: background-size 1s cubic-bezier(0.83, 0, 0.17, 1); /* easeInOutQuint */
}
.of.is-in { background-size: 100% 100%; }
```
Piège : avec `color: transparent`, `currentColor` résout à transparent, donc stroke et remplissage seraient invisibles. Il faut une variable (`--ink`). Remplissage de bas en haut (origine `0 100%`). Variante gauche->droite : `0 0 / 0% 100%` -> `100% 100%`.

## P10 — Tracking Collapse

```js
gsap.fromTo(".cine",
  { letterSpacing: "0.5em", autoAlpha: 0 },
  { letterSpacing: "-0.02em", autoAlpha: 1, duration: 2, ease: "expo.out" });
```
`letter-spacing` provoque du layout à chaque frame : réservé à une ligne isolée, centrée (`text-align:center` sinon le bloc glisse vers la droite). Alternative sans reflow : split chars + `x` calculé depuis le centre (`stagger` fonction).

## P11 — Text on Path

```html
<svg viewBox="0 0 400 200">
  <path id="arc" d="M20,180 Q200,0 380,180" fill="none"/>
  <text font-size="20"><textPath id="tp" href="#arc" startOffset="0%">KINETIC TYPE · KINETIC TYPE ·</textPath></text>
</svg>
```
```js
gsap.fromTo("#tp", { attr: { startOffset: "-100%" } },
  { attr: { startOffset: "0%" }, duration: 6, ease: "none", repeat: -1 });
```
`startOffset` est animatable (MDN). Boucle sans couture : dupliquer le texte et animer -50% -> 0%. `side="right"` pour inverser le côté. Boucle continue -> pause requise si > 5 s (WCAG 2.2.2).

## P12 — Split Flap

```js
const s = SplitText.create(".flap", { type: "chars" });
gsap.set(s.chars, { transformPerspective: 400, transformOrigin: "50% 50%" });
gsap.from(s.chars, {
  rotateX: -90, duration: 0.5, ease: "steps(4)",
  stagger: { each: 0.04, from: "random" },
});
```
Combiner avec `scrambleText` sur chaque char (chars `"ABCDEFGHIJKLMNOPQRSTUVWXYZ"`) pour le cycle des palettes.

---

## Chorégraphie titre vs body

| Niveau | Unité | Courbe | Durée | Offset relatif |
|---|---|---|---|---|
| Eyebrow / kicker | ligne | power3.out | 0.6 s | 0 |
| H1 | lignes masquées | expo.out | 1.1 s | +0.1 s |
| Sous-titre | mots | power3.out | 0.7 s | H1 start + 0.35 s |
| Body | lignes, fade + y 0.3em | power3.out | 0.6 s | sous-titre start + 0.2 s |
| CTA | bloc | expo.out | 0.6 s | dernier élément - 0.3 s (overlap) |

Toutes ces valeurs sont **[craft]** : un seul élément "héros" doit porter l'expo long ; tout ce qui suit est plus court et plus discret. Hiérarchie de durée décroissante = hiérarchie de lecture.

```js
// kicker, h1 : SplitText avec mask:"lines" (sinon yPercent:100 n'est pas clippé) ; sub, body : type "lines,words" sans mask
const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
tl.from(kicker.lines, { yPercent: 100, duration: 0.6 })
  .from(h1.lines,     { yPercent: 100, duration: 1.1, ease: "expo.out", stagger: 0.1 }, 0.1)
  .from(sub.words,    { y: "0.4em", autoAlpha: 0, duration: 0.7, stagger: 0.03 }, 0.45)
  .from(body.lines,   { y: "0.3em", autoAlpha: 0, duration: 0.6, stagger: 0.08 }, 0.65)
  .from(".cta",       { yPercent: 100, autoAlpha: 0, duration: 0.6, ease: "expo.out" }, "-=0.3");
```

## AE — Recettes complémentaires

- **Wiggly decode** : Animator Character Offset (valeur 20-40) + Wiggly Selector (Max 100 %, Min -100 %, Wiggles/Second 8-12 **[craft]**, Correlation 0 %) multiplié (Mode: Intersect) par un Range Selector Offset 100 % -> 0 % : les chars se stabilisent dans l'ordre.
- **Range selector cascade** : Shape Ramp Up + Ease Low 100 % = départs progressifs ; Shape Square + Smoothness 0 % = coupe nette char par char (équivalent `steps`).
- **Tracking / kerning AE** : Animator Tracking (Tracking Type: Before & After, Tracking Amount 200 -> 0) sur Range Selector Based On Characters ; équivalent web `letter-spacing`. Le kerning optique se règle dans le panneau Caractère (Metrics vs Optical), il ne s'anime pas : animer le tracking. Web : garder `font-kerning: normal` ; sur un split en chars, chaque char est un `inline-block`, les paires de kerning sont perdues -> `revert()` en fin d'anim pour récupérer le kerning.
- **Randomize Order** + Random Seed non nul : ordre stable quand on duplique l'animator (manuel AE).
