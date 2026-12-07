---
name: motion-style-editorial
description: Système de motion éditorial / luxe / cinématique (maisons de mode, joaillerie, hôtellerie, agences premium, portfolios photo) — tokens de courbes expo/quart (cubic-bezier(0.16,1,0.3,1), cubic-bezier(0.76,0,0.24,1)), durées longues 900–1600 ms, mask reveal clip-path inset, image scale 1.15→1, titres ligne par ligne SplitText mask, crossfade, curseur suiveur lerp, smooth scroll Lenis, transitions de page "rideau", effets signature (shutter, split image, iris, letterbox 2.39:1, film grain, rack focus, breathing image, WebGL displacement hover, noise dissolve, trailer tracking). À utiliser dès qu'on demande un rendu "luxe", "premium", "éditorial", "magazine", "fashion", "cinématique", "générique de film", "Awwwards", "élégant/lent/posé", ou qu'une anim haut de gamme fait cheap.
---

![cover](cover.svg)

# Motion Style — Editorial / Luxury / Cinematic

Principe : **peu de mouvements, longs, décidés, puis immobilité**. L'objet part vite (courbe expo-out : forte vitesse initiale), passe la majorité de sa durée à se poser, et la composition *tient* (hold) avant l'événement suivant. Le luxe se lit dans la retenue : amplitude faible, durée longue, un seul geste à la fois.

Patterns de base (reveals, typo, pages, scroll, curseur) : [references/patterns.md](references/patterns.md). Effets signature nommés (shutter, split image, iris, letterbox, grain, displacement hover, noise dissolve...) : [references/effects.md](references/effects.md).

## 0. Principes pro

Règles d'atelier appliquées en studio sur ce registre. Les chiffres sont des conventions de craft sauf mention ; le pourquoi est ce qui les rend non négociables.

1. **Un seul héros par viewport.** Un geste principal (image ou titre), les autres couches partent à 35–50 % de sa durée. Pourquoi : en expo.out l'objet est à 90 % de sa course à t ≈ 0.33 ; attendre la fin crée un trou mort, partir en même temps crée deux sujets.
2. **L'image avant le texte.** Image à 0, titre à +0.4–0.5 s, méta à +0.8 s. Pourquoi : l'œil va d'abord à la plus grande surface contrastée ; un titre qui précède son image se lit comme un sous-titre.
3. **Une direction par page.** Tous les reveals ouvrent dans le même sens (bas → haut par défaut) ; changer de sens = changer de chapitre. Pourquoi : la direction est une grammaire, la varier au hasard la rend illisible.
4. **Amplitude inverse à la taille.** Image > 70 vw : scale d'entrée 1.08–1.10 ; vignette : 1.15. Translation de bloc 24–60 px quel que soit l'écran. Pourquoi : l'œil lit le déplacement en pixels absolus ; 15 % d'un plein écran 1440 px = 216 px de glissement, c'est un zoom, pas une respiration.
5. **Hold ≥ durée du geste.** Après un reveal de 1.2 s, au moins 1.2–2 s d'immobilité avant le geste automatique suivant. Pourquoi : la composition doit être vue posée ; c'est le hold qui coûte cher, pas le mouvement.
6. **Sortie = 50–60 % de l'entrée, stagger / 2.** Pourquoi : on ne regarde pas ce qui part ; une sortie longue retarde la page suivante.
7. **Trois couches max par séquence** (image, titre, méta + nav). Une quatrième = bruit.
8. **Décoder avant d'animer.** `await img.decode()` et `await document.fonts.ready` avant le premier reveal. Pourquoi : un mask qui s'ouvre sur un vide ou une ligne qui se re-split pendant l'anim est le défaut n° 1 en recette.
9. **Penser en frames 24.** Pour la vidéo, durées multiples de 6 frames @24 fps (250 ms) : 24 f reveal court, 29 f mask, 38 f scale. Pourquoi : le registre est cinématographique ; 24 fps est la cadence où ces durées ont été éprouvées, et des multiples ronds facilitent la synchro musique.
10. **Le scroll ne retient pas.** Un pin ≤ 1–1.5 hauteur d'écran par idée ; au-delà, l'utilisateur pense que la page est cassée.
11. **Rien ne bouge sous la lecture.** Aucun effet sur le corps de texte ; parallax et breathing uniquement sur l'image. Pourquoi : un paragraphe qui bouge empêche la lecture longue, cœur du registre magazine.

## 1. Tokens de courbe

Toutes les valeurs cubic-bezier ci-dessous sont celles d'easings.net (source du repo `ai/easings.net`, fichier `easings.yml`). Ce sont des **approximations cubiques** des fonctions de Penner, pas les fonctions exactes.

| Token | cubic-bezier | GSAP | Rôle |
|---|---|---|---|
| `--ease-out-expo` (signature) | `0.16, 1, 0.3, 1` | `"expo.out"` | Entrées : mask reveal, montée de ligne, image scale |
| `--ease-out-quart` | `0.25, 1, 0.5, 1` | `"power3.out"` (= quart) | Entrées secondaires, UI sur page éditoriale |
| `--ease-out-quint` | `0.22, 1, 0.36, 1` | `"power4.out"` (= quint) | Alternative plus douce que expo sur grandes distances |
| `--ease-inout-quart` | `0.76, 0, 0.24, 1` | `"power3.inOut"` | Transitions de page, rideaux, slider : l'objet quitte ET arrive à l'écran |
| `--ease-inout-expo` | `0.87, 0, 0.13, 1` | `"expo.inOut"` | Rideau plein écran très "coupé", à réserver à 1 geste/page |
| `--ease-in-quart` | `0.5, 0, 0.75, 0` | `"power3.in"` | Sorties seules (rare : on préfère crossfade ou inOut) |

Équivalences GSAP : la doc GSAP associe `power4` à Quint ; `power1`=Quad, `power2`=Cubic, `power3`=Quart (même convention de nommage, power N = puissance N+1).

Lecture chiffrée de la signature `expo.out` (dérivé de `1 − 2^(−10t)`) :
- 50 % du trajet à t = 0.1 ; 90 % à t ≈ 0.33 ; 99 % à t ≈ 0.66.
- Sur 1200 ms : l'objet est à 90 % de sa position à ~400 ms, les 800 ms restantes sont la "pose". C'est **pourquoi** une durée longue en expo ne paraît pas lente : la perception d'arrivée est à ~1/3 de la durée.
- Conséquence : en expo-out, ne déclenche pas l'élément suivant à la fin du tween mais à ~35–50 % de sa durée (sinon trou mort).

Règle : **une seule famille par projet** — expo.out pour entrer, quart.inOut pour traverser. Pas de back, elastic, bounce (voir §4).

```css
:root {
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-out-quart: cubic-bezier(0.25, 1, 0.5, 1);
  --ease-inout-quart: cubic-bezier(0.76, 0, 0.24, 1);
  --ease-inout-expo: cubic-bezier(0.87, 0, 0.13, 1);
}
```
```js
gsap.registerPlugin(CustomEase);
CustomEase.create("edOut",   "0.16,1,0.3,1");   // CustomEase accepte les chaînes cubic-bezier à 4 nombres
CustomEase.create("edInOut", "0.76,0,0.24,1");
```
Motion (React) : `ease: [0.16, 1, 0.3, 1]`, durées en **secondes**.

## 2. Tokens de durée

Convention craft du segment luxe (pas une norme publiée) : 900–1600 ms pour le contenu. NN/g recommande 100–500 ms pour l'UI et dit qu'au-delà de 500 ms l'anim "drag" — **ça reste vrai pour les contrôles**. D'où la séparation stricte :

| Token | ms | Usage |
|---|---|---|
| `--d-ui` | 200–300 | Hover bouton, menu items, focus — régime NN/g, même sur un site luxe |
| `--d-text` | 900 | Ligne de titre (par ligne), labels, chiffres |
| `--d-reveal` | 1200 | Mask reveal image, rideau de section |
| `--d-scale` | 1600 | Scale 1.15→1 de l'image *sous* le mask (plus long que le mask : l'image continue de respirer après l'ouverture) |
| `--d-page` | 1000–1200 | Transition de page inOut (out ~500 + in ~700, ou un seul rideau 1000–1200) |
| `--d-crossfade` | 800–1200 | Fondu enchaîné slider / hero |
| `--hold` | 2000–5000 | Temps d'immobilité minimal entre deux gestes automatiques (slider auto, intro) |

Règles :
- Si l'élément est déclenché par une **action utilisateur répétée** (onglet, filtre, menu) → `--d-ui`, jamais 1200 ms.
- Si c'est du **contenu vu une fois** (hero, entrée de section, page) → tokens longs.
- Si l'action bloque la navigation (transition de page) → ≤ 1200 ms total, et le contenu cible doit être lisible avant la fin.
- Distance plein écran (rideau 100vh) → 1200 ; translation de 40–100 % de hauteur de ligne → 900.

## 3. Tokens de stagger et d'amplitude

| Token | Valeur | Commentaire |
|---|---|---|
| Stagger lignes de titre | 0.08–0.12 s (each) | Doc SplitText : exemple `stagger: 0.1` avec `expo.out` |
| Stagger cartes/images | 0.1–0.15 s, **max 3–4 éléments** | Au-delà : `amount` total ≤ 0.4 s ou batch |
| Stagger caractères | à éviter (registre kinetic/tech) | Exception : logotype court ≤ 8 lettres, each 0.03 s |
| Translation ligne | `yPercent: 100` dans un mask | Le texte sort *de sous* sa propre ligne, pas de nulle part |
| Translation bloc | 24–60 px (convention) | Plus = "slide-in" de template |
| Scale image | 1.15 → 1 (entrée) ; 1 → 1.05 (hover, 800–1200 ms) | Convention craft ; > 1.2 pixellise et "zoome" |
| Opacité | 0 → 1 seulement en complément d'un mask/translation | Un fade seul n'est acceptable que pour crossfade |
| Lerp curseur | 0.1–0.15 par frame à 60 fps | Voir §5.5 |

Chiffrage du lerp (dérivé : résidu = (1−a)^n) : a = 0.1 → 99 % atteint en ~44 frames ≈ 730 ms à 60 fps ; a = 0.15 → ~28 frames ≈ 470 ms. C'est cohérent avec les durées éditoriales. À 120 Hz la même valeur va **2× plus vite** → normaliser par le delta (code §5.5).

## 4. Faire / ne pas faire

| Faire | Ne pas faire | Pourquoi |
|---|---|---|
| Mask reveal `inset()` + scale 1.15→1 sous le mask | Fade-up identique sur tous les blocs (`opacity 0, y 50, 0.6s`) | Signature n° 1 du template ; aucune hiérarchie |
| expo.out pour entrer, quart.inOut pour traverser | `back`, `elastic`, `bounce`, springs à dépassement | L'overshoot dit "ludique", le registre dit "décidé" |
| Ligne de titre qui sort de son propre mask (`yPercent: 100`) | Stagger par caractère sur un titre long ou un paragraphe | Registre kinetic/tech, illisible |
| Parallax 8–10 % sur une image par écran | Parallax sur tous les éléments, skew au scroll | "Ça n'arrête pas de bouger", lecture template 2018 |
| 200–300 ms sur l'UI répétée (menu, filtre, onglet) | 1200 ms sur un contrôle | Les durées longues sont réservées au contenu vu une fois |
| Hold ≥ 2 s entre gestes automatiques | Slider qui enchaîne sans pause | Le luxe se lit dans l'immobilité |
| Crossfade où seule l'entrante fond | Deux fondus croisés 1→0 / 0→1 | Dip : ~25 % de fond visible à mi-course |
| `img.decode()` puis reveal ; source ≥ 1.15 × taille affichée × DPR | Scale > 1.2, image 1× | Pixellisation, mask qui révèle un vide |
| `transform` / `opacity` ; clip-path sur 1–3 éléments à la fois | `top/left`, clip-path scrubbé sur 20 éléments | Jank : clip-path n'est pas composité |
| `linear` uniquement en scrub | `linear` sur un tween déclenché | Mécanique, sans intention |
| Rotation d'entrée ≤ 5° sur un seul titre (Line Rise Rotated) | Rotation, flip 3D, skew prononcé en entrée | Tape-à-l'œil |
| `ease-out` natif remplacé par expo/quart | `ease-out` CSS (`0,0,0.58,1`) ou power1 | Départ trop lent : "mou, ça flotte" |

## 5. Recettes (code prêt à coller)

Imports communs (GSAP ≥ 3.13 : SplitText, CustomEase, ScrollTrigger sont gratuits et inclus dans le package `gsap`) :
```js
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import Lenis from "lenis";                  // package "lenis" (ex "@studio-freight/lenis", déprécié)
gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
```

### 5.1 Image mask reveal + scale (pattern signature)
```html
<figure class="reveal"><img src="..." alt="..."></figure>
```
```css
.reveal { overflow: hidden; }
.reveal img { display: block; width: 100%; }
@media (prefers-reduced-motion: no-preference) {
  .reveal { clip-path: inset(100% 0 0 0); }          /* fermé par le bas */
  .reveal img { transform: scale(1.15); }
  .reveal.is-in { clip-path: inset(0 0 0 0);
    transition: clip-path 1200ms var(--ease-out-expo); }
  .reveal.is-in img { transform: scale(1);
    transition: transform 1600ms var(--ease-out-expo); }
}
```
Déclencheur (une seule fois, image décodée avant d'ouvrir le mask) :
```js
const io = new IntersectionObserver((entries) => entries.forEach(async (e) => {
  if (!e.isIntersecting) return;
  io.unobserve(e.target);
  await e.target.querySelector("img").decode().catch(() => {});
  e.target.classList.add("is-in");
}), { rootMargin: "0px 0px -20% 0px" });   // ≈ ScrollTrigger start "top 80%"
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
```
`clip-path` n'est interpolable qu'entre deux `basic-shape` compatibles (MDN) : toujours `inset()` → `inset()` avec le même nombre de valeurs. `clip-path` n'est ni `transform` ni `opacity` : web.dev recommande de se limiter à ces deux-là pour rester en compositing → réserver le mask à 1–3 images simultanées, jamais en scrub sur 20 éléments.

GSAP :
```js
const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
tl.fromTo(fig, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2 })
  .fromTo(img, { scale: 1.15 }, { scale: 1, duration: 1.6 }, 0);
```

### 5.2 Titre ligne par ligne (SplitText, mask lines)
```js
gsap.registerPlugin(SplitText);
SplitText.create(".title", {
  type: "lines", mask: "lines", autoSplit: true, aria: "auto",
  onSplit: (self) => gsap.from(self.lines, {
    yPercent: 100, duration: 0.9, stagger: 0.1, ease: "expo.out"
  })   // retourner le tween : SplitText le revert/resync au re-split (fonts, resize)
});
```
Pas d'`opacity` ici : le mask fait le travail, l'opacité ajoute un "flou de template". `autoSplit: true` évite les lignes cassées après chargement de la webfont.

### 5.3 Crossfade (slider hero)
```css
.slide { position: absolute; inset: 0; opacity: 0; z-index: 0;
  transition: opacity 0s 1000ms; }                       /* se cache seulement APRÈS le fondu */
.slide.is-prev { opacity: 1; z-index: 1; transition: none; } /* sortante : reste pleine, dessous */
.slide.is-active { opacity: 1; z-index: 2;
  transition: opacity 1000ms var(--ease-inout-quart); }  /* seule l'entrante fond */
.slide img { transform: scale(1.08); transition: transform 0s 1000ms; } /* reset invisible, après le fondu */
.slide.is-active img, .slide.is-prev img { transform: scale(1); transition: transform 6000ms linear; } /* Ken Burns pendant le hold */
```
```js
function go(next) {               // hold entre deux appels : 4000–6000 ms (token --hold)
  slides.forEach(s => s.classList.remove("is-prev"));
  current.classList.replace("is-active", "is-prev");
  next.classList.add("is-active"); current = next;
}
```
Règle anti-"dip" : seule l'entrante anime son opacité ; la sortante reste à `opacity: 1` dessous. Si les deux fondent en même temps (1→0 et 0→1), à 50 % on voit ~25 % du fond au travers.

### 5.4 Rideau de transition de page
```js
const curtain = document.querySelector(".curtain");
gsap.timeline()
  .fromTo(curtain, { clipPath: "inset(100% 0% 0% 0%)" },
    { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55, ease: "power3.inOut" })
  .add(() => swapPage())                                  // changement de contenu sous rideau (synchrone)
  .to(curtain, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.55, ease: "power3.inOut" }, "+=0.1");
```
Total 1.2 s (plafond §2). Si `swapPage` est asynchrone (fetch), mettre la timeline en pause après le premier tween et `tl.play()` quand le DOM est prêt, sinon le rideau s'ouvre sur l'ancienne page. Le rideau sort **par le haut** (continuité de direction), jamais il ne "retourne" d'où il vient.

### 5.5 Curseur suiveur (lerp normalisé au framerate)
```js
const el = document.querySelector(".cursor");
let x = innerWidth/2, y = innerHeight/2, tx = x, ty = y, last = performance.now();
addEventListener("pointermove", e => { tx = e.clientX; ty = e.clientY; });
function tick(now) {
  const dt = now - last; last = now;
  const a = 1 - Math.pow(1 - 0.12, dt / (1000/60));   // 0.12 "par frame 60 fps", indépendant du Hz
  x += (tx - x) * a; y += (ty - y) * a;
  el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
```
Alternative GSAP : `gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" })` (valeurs de la démo officielle quickTo) ; pour un rendu plus éditorial monter à `duration: 0.8–1`.
Désactiver sur `(pointer: coarse)`.

### 5.6 Smooth scroll (Lenis + ScrollTrigger)
```js
const lenis = new Lenis({ lerp: 0.1, autoRaf: false });  // ticker GSAP aux commandes ; défaut lerp 0.1, 0.07–0.08 = plus "lourd" (conv.)
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
```
Importer aussi `lenis/dist/lenis.css` (gère `html.lenis` / `data-lenis-prevent`). Ne jamais combiner lerp < 0.05 et pin long : latence perçue de plusieurs centaines de ms.

### 5.7 Motion for React
```jsx
import { motion, MotionConfig } from "motion/react";   // package "motion" (ex framer-motion)
const edOut = [0.16, 1, 0.3, 1];
<motion.figure initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
  whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }} viewport={{ once: true, amount: 0.3 }}
  transition={{ duration: 1.2, ease: edOut }}>
  <motion.img initial={{ scale: 1.15 }} whileInView={{ scale: 1 }} viewport={{ once: true }}
    transition={{ duration: 1.6, ease: edOut }} />
</motion.figure>
```
`viewport={{ once: true }}` : un reveal éditorial ne se rejoue pas au scroll retour.

### 5.8 After Effects
Conversion keyframes `cubic-bezier(x1,y1,x2,y2)` (graphe de vitesse, cf. skill motion-easing) : clé 1 influence = x1 × 100 %, vitesse = (y1/x1) × vitesse moyenne ; clé 2 influence = (1 − x2) × 100 %, vitesse = ((1 − y2)/(1 − x2)) × vitesse moyenne. Vitesse moyenne = distance / durée.
- **edOut `0.16,1,0.3,1`** : clé 1 influence sortante 16 %, vitesse = 6.25 × vitesse moyenne ; clé 2 vitesse 0, influence entrante 70 %.
- **edInOut `0.76,0,0.24,1`** : clé 1 vitesse 0 influence 76 % ; clé 2 vitesse 0 influence 76 %.

Expression de suiveur lerp (calque "curseur" suivant un null) :
```js
// Position — lerp 0.12/frame, recalculé de la frame 0 à l'actuelle (déterministe au rendu)
target = thisComp.layer("Target").transform.position;
a = 0.12; p = target.valueAtTime(0);
f = timeToFrames(time);
for (i = 1; i <= f; i++) { p = p + (target.valueAtTime(framesToTime(i)) - p) * a; }
p
```
Coût O(n) par frame : pré-composer/convertir en keyframes (Keyframe Assistant > Convert Expression to Keyframes) sur les longues comps.

### 5.9 CSS scroll-driven (parallax sans JS)
Uniquement pour ce qui *doit* être une jauge (parallax). Un mask reveal ne se scrubbe pas (§D des patterns).
```css
.parallax { overflow: hidden; position: relative; view-timeline: --plx block; }
.parallax img { position: absolute; top: -10%; height: 120%; width: 100%; object-fit: cover; }
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .parallax img { animation: ed-plx linear both; animation-timeline: --plx;
      animation-range: cover 0% cover 100%; }
  }
}
@keyframes ed-plx { from { transform: translateY(-8%); } to { transform: translateY(8%); } }
```
±8 % de 120 % = ±9,6 % du cadre < marge de 10 % : jamais de bord vide. `linear` obligatoire (la courbe vient du scroll). Support : Chromium 115+, Safari 26 ; sans support, l'image reste statique (fallback acceptable).

### 5.10 View Transitions (Image Bridge)
Same-document : `document.startViewTransition(() => updateDOM())` ; cross-document (MPA, même origine) : `@view-transition { navigation: auto; }` dans les deux pages. Timing éditorial : voir patterns §C. Un `view-transition-name` doit être **unique** dans la page au moment de la capture.

## 6. Références de mouvement

Approches décrites factuellement, pour cadrer un brief ; s'en inspirer dans la mécanique, pas dans la copie.

- **Saul Bass (titres de films, 1955–1995)** : papier découpé animé blanc sur noir (*The Man with the Golden Arm*, 1955 ; *Anatomy of a Murder*), typographie cinétique dont les lignes défilent jusqu'à devenir la façade d'un immeuble (*North by Northwest*, 1959), iris et spirales (*Vertigo*, 1958), lignes de texte qui se séparent et se rejoignent (*Psycho*, 1960). À retenir : un seul motif graphique par générique, développé, jamais d'effets empilés. → effets Iris, Shutter, Split Image.
- **Grammaire du générique cinéma** : format 2.39:1 (standard SMPTE depuis 1971, souvent arrondi à 2.40), cartons tenus plusieurs secondes, fondus au noir de 12–24 frames, titres en capitales espacées qui se resserrent lentement. → effets Letterbox, Trailer Tracking, Cinema Timing.
- **Maisons de mode / joaillerie (sites et films)** : hero image ou vidéo plein cadre, crossfade lent, serif à grand corps révélé ligne par ligne, quasi aucun stagger, grain photographique.
- **Studios digitaux premium (registre Awwwards)** : rideaux de page inOut, image cliquée qui devient le hero suivant (FLIP / View Transitions), hover d'image en distorsion WebGL par texture de déplacement, curseur lerp avec label.
- **Magazines longform** : scrollytelling sobre, image en mask au scroll, aucun effet sur le corps de texte.

## 7. Diagnostic rapide

| Symptôme | Cause probable | Correctif |
|---|---|---|
| "Mou, ça flotte" | ease-out natif, power1 | expo.out / quart.out |
| "Template" | même fade-up partout | 1 héros en mask, le reste en ligne masquée ou statique |
| "Gadget" | overshoot, rotation, elastic | supprimer |
| "Lent à l'usage" | 1200 ms sur menu/filtre | 200–300 ms |
| "Saccadé" | clip-path ×20, images 4K non décodées | transform/opacity, `decode()`, limiter les masks |
| Mask révèle un vide | image pas chargée | attendre `img.decode()` |

## 8. Accessibilité (prefers-reduced-motion)

- WCAG 2.3.3 (AAA) : le mouvement déclenché par interaction doit pouvoir être désactivé sauf s'il est essentiel ; le W3C cite explicitement le **parallax** comme non essentiel.
- Approche "no-motion-first" (J. Comeau) : écrire l'état final par défaut, n'ajouter l'animation que dans `@media (prefers-reduced-motion: no-preference)` (cf. §5.1).
- Fallback éditorial (reduce) : mask/scale/translation → **opacity 0→1 en 400 ms** (le fondu n'est pas du mouvement ; convention) ; crossfade conservé ; Ken Burns, parallax, curseur lerp, Lenis → désactivés (scroll natif).
```js
const mm = gsap.matchMedia();
mm.add("(prefers-reduced-motion: no-preference)", () => { /* recettes 5.x */ });
mm.add("(prefers-reduced-motion: reduce)", () => {
  gsap.from(".reveal, .title", { opacity: 0, duration: 0.4, ease: "none" });
});
```
Motion : `<MotionConfig reducedMotion="user">` pour couper transform/layout et garder l'opacité.

## Sources
- https://easings.net/ et https://github.com/ai/easings.net (`easings.yml`, valeurs cubic-bezier)
- https://gsap.com/docs/v3/Eases/
- https://gsap.com/docs/v3/Eases/CustomEase/
- https://gsap.com/docs/v3/Plugins/SplitText/
- https://gsap.com/docs/v3/GSAP/gsap.quickTo()/
- https://gsap.com/docs/v3/Plugins/ScrollTrigger/
- https://github.com/darkroomengineering/lenis
- https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline/view
- https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API
- https://motion.dev/docs/react-transitions
- https://motion.dev/docs/react-motion-config
- https://developer.mozilla.org/en-US/docs/Web/CSS/clip-path
- https://developer.mozilla.org/en-US/docs/Web/CSS/basic-shape/inset
- https://web.dev/articles/animations-guide
- https://www.nngroup.com/articles/animation-duration/
- https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html
- https://www.joshwcomeau.com/react/prefers-reduced-motion/
- https://en.wikipedia.org/wiki/Saul_Bass
- https://en.wikipedia.org/wiki/Anamorphic_format
