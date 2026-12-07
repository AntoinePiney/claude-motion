# Catalogue des patterns — code complet

Variables de courbes : voir SKILL.md §3. "Craft" = convention de praticien, pas une norme publiée. Effets signature (magnetic, tilt, spotlight…) : [effects.md](effects.md).
Chaque pattern : Saffer (T/R/F/L), valeurs, CSS, GSAP 3, Motion for React, fallback reduced-motion.

Imports supposes dans tous les snippets :
```js
import gsap from "gsap"; // GSAP 3.13+, aucun plugin requis ici
import { motion, AnimatePresence, MotionConfig, useReducedMotion, useMotionValue, useTransform, animate } from "motion/react";
```

---

## P1 — Press (bouton)

T: pointerdown / Enter / Space. R: aucune (feedback pur). F: retrait visuel. L: aucun.
Valeurs : `scale(0.97)` (Kowalski) ; press 100 ms, release 160 ms (craft). Variante 3D Comeau : `translateY(-4px)` repos -> `-2px` press en 34 ms, retour 600 ms `cubic-bezier(0.3, 0.7, 0.4, 1)`.

```css
.btn { transition: transform 160ms var(--ease-out-quint); }
.btn:active { transform: scale(0.97); transition-duration: 100ms; }
@media (prefers-reduced-motion: reduce) { .btn:active { transform: none; filter: brightness(0.92); } }
```
```js
// GSAP
btn.addEventListener("pointerdown", () => gsap.to(btn, { scale: 0.97, duration: 0.1, ease: "power2.out" }));
["pointerup", "pointerleave"].forEach(e => btn.addEventListener(e, () => gsap.to(btn, { scale: 1, duration: 0.16, ease: "power3.out" })));
```
```jsx
<motion.button whileTap={{ scale: 0.97 }} transition={{ type: "spring", stiffness: 500, damping: 30 }} />
```

## P2 — Hover lift

Valeurs (Comeau 3D button) : repos `translateY(-4px)`, hover `-6px`, 250 ms `cubic-bezier(0.3, 0.7, 0.4, 1.5)`, `filter: brightness(110%)`. Version plate : `translateY(-2px)` + ombre, 150–200 ms (craft).

```css
@media (hover: hover) and (pointer: fine) {
  .card { transition: transform 250ms var(--ease-comeau-pop), box-shadow 250ms ease-out; }
  .card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgb(0 0 0 / .12); }
}
@media (prefers-reduced-motion: reduce) { .card:hover { transform: none; } }
```
```jsx
<motion.div whileHover={{ y: -2 }} transition={{ type: "spring", stiffness: 400, damping: 25 }} />
```
Hover ne doit jamais porter une info indispensable (inexistant au tactile).

## P3 — Toggle / switch

T: clic / Space. R: booleen ; si action serveur, etat optimiste. F: thumb glisse + track colore. L: mode desactive (opacity .38, craft Material).
Valeurs : track 52x32, thumb 24 -> deplacement 20 px ; 150–200 ms `--ease-standard` (M3 Short3–4) ; squash au press thumb `scaleX(1.15)` (craft).

```css
.switch { --w: 52px; --t: 24px; --pad: 4px; }
.thumb { transform: translateX(0); transition: transform 180ms var(--ease-standard), scale 120ms ease-out; }
.switch:active .thumb { scale: 1.15 1; } /* squash : propriete individuelle `scale`, ne combat pas le translateX */
.switch[aria-checked="true"] .thumb { transform: translateX(calc(var(--w) - var(--t) - 2 * var(--pad))); }
.track { transition: background-color 180ms linear; }
@media (prefers-reduced-motion: reduce) { .thumb { transition: none; } }
```
```jsx
<button role="switch" aria-checked={on} onClick={() => setOn(!on)} className="track"
  style={{ display: "flex", justifyContent: on ? "flex-end" : "flex-start" }}>
  <motion.span layout className="thumb" transition={{ type: "spring", stiffness: 700, damping: 35 }} />
</button>
```
Le `layout` Motion est coupe par `reducedMotion="user"` (saut direct), la couleur reste.

## P4 — Checkbox draw

Voir SKILL.md §6. Sequence : fond `scale 0.9 -> 1` + couleur 120 ms, puis trait `stroke-dashoffset 1 -> 0` 200 ms delai 40 ms. Decochage : trait efface en 100 ms, sans delai (sortie < entree).

```js
gsap.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.2, delay: 0.04, ease: "power2.out" });
```
```jsx
<motion.path d="M3.5 8.5l3 3 6-7" initial={false}
  animate={{ pathLength: checked ? 1 : 0 }}
  transition={{ duration: checked ? 0.2 : 0.1, delay: checked ? 0.04 : 0, ease: [0.33, 1, 0.68, 1] }} />
```
Reduced motion : opacity 0 -> 1 du check (pathLength n'est pas un transform -> a gerer avec `useReducedMotion`).

## P5 — Like / heart burst

T: clic (ou double-tap). R: toggle + requete optimiste. F: coeur pop + anneau + particules. L: unlike = pas de burst (asymetrie volontaire : la celebration seulement dans le sens positif).
Valeurs (craft) : coeur `scale 1 -> 0.8 (press) -> 1.2 -> 1` sur ~350 ms ; anneau `scale 0 -> 1.4`, stroke-width 8 -> 0, 300 ms ; 6–8 particules a 360/n degres, distance 16–24 px, 400 ms, opacity -> 0 sur la 2e moitie.

```css
@keyframes heart-pop { 0% { transform: scale(.8); } 50% { transform: scale(1.2); } 100% { transform: scale(1); } }
.like[aria-pressed="true"] .heart { animation: heart-pop 350ms var(--ease-out-back); fill: #e0245e; }
```
```js
// GSAP : particules
function burst(el, r = 20) {
  const dots = el.querySelectorAll(".dot"), n = dots.length; // 6–8 .dot en position absolue au centre
  const tl = gsap.timeline();
  tl.fromTo(el.querySelector(".heart"), { scale: 0.8 }, { scale: 1, duration: 0.35, ease: "back.out(3)" });
  dots.forEach((d, i) => {
    const a = (i / n) * Math.PI * 2;
    tl.fromTo(d, { x: 0, y: 0, scale: 1, opacity: 1 },
      { x: Math.cos(a) * r, y: Math.sin(a) * r, scale: 0, opacity: 0, duration: 0.4, ease: "expo.out" }, 0.05);
  });
  return tl;
}
```
```jsx
<motion.svg key={liked ? "on" : "off"} initial={liked ? { scale: 0.8 } : false}
  /* remount seulement au like ; initial false = pas de pop a l'unlike */ animate={{ scale: 1 }}
  transition={{ type: "spring", visualDuration: 0.35, bounce: 0.5 }} />
```
Reduced motion : pas de particules ; changement de fill + crossfade 150 ms. WCAG 2.3.1 : pas de flash couleur repete.

## P6 — Shake d'erreur

Voir SKILL.md §6. GSAP / Motion :
```js
gsap.to(field, { keyframes: { x: [0, -6, 6, -4, 4, -2, 0], easeEach: "sine.inOut" }, duration: 0.36, ease: "none" });
// easeEach par defaut = "power1.inOut" ; `ease` s'applique a l'ensemble (GSAP >= 3.9)
```
```jsx
<motion.div key={submitCount} animate={error ? { x: [0, -6, 6, -4, 4, -2, 0] } : { x: 0 }}
  transition={{ duration: 0.36, ease: "easeInOut" }} />
// sans duration explicite, Motion prend 0.8 s pour des keyframes multiples ; key = rejoue a chaque submit
```
Motion : plusieurs keyframes -> tween ; chaque segment egal par defaut (`times` pour ajuster). Declencher sur **submit**, jamais a chaque frappe.

## P7 — Toast / snackbar

R (Material) : un seul a la fois, affichage 4–10 s ; file d'attente. Pause du timer au hover / focus (craft, requis de facto par WCAG 2.2.1 si action contenue).
Valeurs : entree `translateY(100%) -> 0` + opacity, 300 ms `--ease-emph-decel` ; sortie 200 ms `--ease-emph-accel` (M3 Medium2 / Short4). Swipe-to-dismiss : seuil 30–50 % largeur ou velocite > 0.5 px/ms (craft).

```css
.toast { transform: translateY(16px); opacity: 0;
  transition: transform 200ms var(--ease-emph-accel), opacity 200ms linear; }
.toast[data-open] { transform: none; opacity: 1;
  transition: transform 300ms var(--ease-emph-decel), opacity 150ms linear; }
```
```jsx
<AnimatePresence>
  {open && <motion.div role="status" aria-live="polite"
    initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
    exit={{ y: 16, opacity: 0, transition: { duration: 0.2, ease: [0.3, 0, 0.8, 0.15] } }}
    transition={{ type: "spring", visualDuration: 0.3, bounce: 0.15 }} />}
</AnimatePresence>
```
Empilement : voir effects.md E11 (Sonner, valeurs sourcées).

## P8 — Tooltip

Voir SKILL.md §6. Radix : `<Tooltip.Provider delayDuration={400} skipDelayDuration={300}>` pour passer sous le defaut 700 ms.

## P9 — Skeleton shimmer

R: affiche seulement si chargement > ~300 ms (sinon flash, craft) ; garde la forme du contenu final. L: boucle tant que pas de donnees ; WCAG 2.2.2 si > 5 s et decoratif -> arreter / figer.
Valeurs (craft) : gradient 3 stops, bande ~ 40 % de largeur, cycle 1.2–1.6 s `linear`, `infinite`.

```css
.skeleton { background: linear-gradient(90deg, #e9e9ee 25%, #f5f5f8 37%, #e9e9ee 63%);
  background-size: 400% 100%; animation: shimmer 1.4s linear infinite; border-radius: 6px; }
@keyframes shimmer { 0% { background-position: 100% 50%; } 100% { background-position: 0 50%; } }
@media (prefers-reduced-motion: reduce) { .skeleton { animation: none; background: #ececf1; } }
```
Version perf : pseudo-element `::after` avec `transform: translateX(-100% -> 100%)` (compositor) plutot que `background-position` (repaint). Sortie : crossfade 150–200 ms vers le contenu, pas de slide. Ajouter `aria-busy="true"` sur le conteneur.

## P10 — Pull-to-refresh

T: overscroll vers le bas au top. R: seuil de declenchement ~ 64–80 px (craft) ; resistance. F: indicateur qui suit le doigt puis spinner. L: pendant refresh, le geste est ignore.
Resistance (rubber band iOS, c = 0.55) : `y = (1 - 1 / (d * c / limit + 1)) * limit` — borne par `limit` (ex. 120 px) ; version simple non bornee : `y = d * 0.5`. Rotation indicateur = `progress * 270deg` avant seuil.
Release : si y >= seuil -> snap a hauteur spinner (spring stiffness 400 damping 30) ; sinon retour a 0 (200–300 ms ease-out).

```jsx
const y = useMotionValue(0);
const rotate = useTransform(y, [0, 80], [0, 270]);
<motion.div drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={0.5} style={{ y }}
  onDragEnd={() => y.get() > 64 && refresh()} />
// dragConstraints 0/0 + dragElastic 0.5 = resistance 50 % et retour spring auto a 0 ;
// pendant le refresh, tenir l'indicateur : animate(y, 56, { type: "spring", stiffness: 400, damping: 30 }) puis animate(y, 0) a la fin.
```
Reduced motion : pas de rotation, label texte "Actualisation..." + spinner statique ou opacity pulse lente.

## P11 — Success checkmark

Sequence (craft, total ~550 ms) : cercle stroke draw 0–300 ms `ease-out` ; check draw 250–450 ms (chevauchement 50 ms) ; scale global `1 -> 1.05 -> 1` a 450–550 ms (back).

```js
const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
tl.fromTo(circle, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.3 })
  .fromTo(check, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.2 }, 0.25)
  .to(svg, { scale: 1.05, duration: 0.05, yoyo: true, repeat: 1, ease: "power1.inOut", transformOrigin: "50% 50%" }, 0.45);
```
(paths avec `pathLength="1"`, `stroke-dasharray: 1`.) Annoncer "Paiement confirme" via `aria-live`. Reduced motion : check affiche en fondu 150 ms.

## P12 — Number counter roll

Deux typologies :
- **Tween de valeur** (compteur KPI) : 600–800 ms `expo.out`, arrondi a chaque frame, `font-variant-numeric: tabular-nums` (sinon largeur qui saute).
- **Odometer** (digit roll) : chaque digit est une colonne 0–9, `translateY(-digit * 1em)`, 300–500 ms, stagger droite -> gauche 30–50 ms (craft) ; `overflow: hidden; height: 1em; line-height: 1`.

```js
const o = { v: from };
gsap.to(o, { v: to, duration: 0.7, ease: "expo.out", onUpdate: () => (el.textContent = Math.round(o.v).toLocaleString("fr-FR")) });
```
```jsx
const mv = useMotionValue(from); const txt = useTransform(mv, v => Math.round(v).toLocaleString("fr-FR"));
useEffect(() => { const c = animate(mv, to, { duration: 0.7, ease: [0.16, 1, 0.3, 1] }); return () => c.stop(); }, [to]);
<motion.span style={{ fontVariantNumeric: "tabular-nums" }}>{txt}</motion.span>
```
Accessibilite : l'element anime `aria-hidden`, valeur finale dans un noeud `sr-only`. Reduced motion : valeur finale directe.

## P13 — Copy to clipboard

T: clic. R: `navigator.clipboard.writeText` (async, peut echouer). F: icone copy -> check, label "Copie", retour apres 1500–2000 ms (craft). L: re-clic = reset du timer.
Valeurs : crossfade des icones 150 ms, l'entrante `scale 0.8 -> 1` + `blur(2px) -> 0` (Kowalski utilise 2px de blur sur un crossfade).

```jsx
<button style={{ position: "relative" }} /* popLayout sort l'element en absolute */ onClick={async () => {
  try { await navigator.clipboard.writeText(v); } catch { setError(true); return; } // HTTPS requis, peut etre refuse
  setCopied(true);
  clearTimeout(t.current); t.current = setTimeout(() => setCopied(false), 1800); }} aria-label="Copier">
  <AnimatePresence mode="popLayout" initial={false}>
    <motion.span key={copied ? "ok" : "copy"}
      initial={{ opacity: 0, scale: 0.8, filter: "blur(2px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, scale: 0.8, filter: "blur(2px)" }}
      transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}>
      {copied ? <CheckIcon /> : <CopyIcon />}
    </motion.span>
  </AnimatePresence>
  <span role="status" className="sr-only">{copied ? "Copie" : ""}</span>
</button>
```
Echec -> icone erreur + shake leger (P6 a 50 % d'amplitude).

---

## AE (After Effects) — prototypes de micro-interactions

Overshoot spring sur une propriete keyframee (expression classique "inertial bounce", craft) :
```
amp = .06; freq = 3; decay = 6;
n = 0;
if (numKeys > 0) { n = nearestKey(time).index; if (key(n).time > time) n--; }
if (n == 0) { value; } else {
  t = time - key(n).time;
  v = velocityAtTime(key(n).time - thisComp.frameDuration / 10);
  value + v * amp * Math.sin(freq * t * 2 * Math.PI) / Math.exp(decay * t);
}
```
Like pop : `amp .08 freq 2.5 decay 7` ; press : pas d'expression, 3 frames a 30 fps (= 100 ms).
Shake d'erreur sur Position x, 11 frames a 30 fps (~360 ms) : `t = time - inPoint; [value[0] + 6*Math.sin(t*2*Math.PI*8)*Math.exp(-6*t), value[1]]`.
