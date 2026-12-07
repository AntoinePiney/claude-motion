# Effets signature : chorégraphie

Techniques nommées d'orchestration (qui bouge, quand, par rapport à qui). Légende : [src] sourcé (voir SKILL.md) · [dérivé] calculé · [craft] convention d'atelier à valider à l'œil. Les effets de transition d'écran (container transform, shared axis, tab indicator) sont dans `motion-transitions` ; ici, on traite les relations temporelles entre éléments.

---

## 1. Grouped offset (le timing dit qui va avec qui)

- **Rendu** : deux blocs apparaissent ; à l'intérieur de chacun les éléments se suivent serrés, entre les blocs il y a une respiration nette. L'utilisateur perçoit les groupes avant de lire.
- **Base** : principe Offset & Delay (Willenskomer, UX in Motion) : le décalage temporel signale si des objets sont liés ou distincts [src].
- **Paramètres** [craft] : stagger intra-groupe 20–40 ms ; écart entre le dernier départ d'un groupe et le premier du suivant ≥ 2× le stagger intra ; 3 groupes max par beat.

```js
const tl = gsap.timeline({ defaults: { y: 16, autoAlpha: 0, duration: 0.4, ease: "power3.out" } });
tl.from(".group-a > *", { stagger: 0.03 })             // 4 items : derniers départ à 0.09 s
  .from(".group-b > *", { stagger: 0.03 }, "<0.15");   // premier départ B à 0.15 s : écart 60 ms = 2×
```

## 2. Delayed parenting (enfants qui suivent avec retard)

- **Rendu** : on déplace un conteneur ; son contenu le suit avec quelques frames de retard, chaque niveau un peu plus. Le groupe paraît souple et hiérarchisé.
- **Base** : Parenting (UX in Motion) : direct, delayed, inverse ; fonctionne mieux en temps réel [src].
- **Paramètres** [craft] : retard 40–80 ms par niveau de hiérarchie ; 3 niveaux max.

```js
// Temps réel : calques frères (pas imbriqués, sinon les offsets s'additionnent)
const layers = gsap.utils.toArray(".card-bg, .card-media, .card-title");   // ordre = hiérarchie
const setters = layers.map((el, i) => ({
  x: gsap.quickTo(el, "x", { duration: 0.15 + i * 0.06, ease: "power3" }),
  y: gsap.quickTo(el, "y", { duration: 0.15 + i * 0.06, ease: "power3" }),
}));
const moveGroup = (x, y) => setters.forEach(s => { s.x(x); s.y(y); });
// ex. pendant un drag : moveGroup(pointerX - startX, pointerY - startY)
```
```js
// After Effects, sur Position de l'enfant (non parenté) : rejoue le parent avec n frames de retard
var p = thisComp.layer("PARENT").transform.position;
var d = framesToTime(effect("Delay (f)")("Slider"));
p.valueAtTime(time - d) + (value - p.valueAtTime(0));
```

## 3. Inverse parenting (contre-scale)

- **Rendu** : un conteneur s'agrandit ou s'étire, mais son contenu (texte, icône) ne se déforme pas.
- **Base** : variante "inverse" du parenting (UX in Motion) [src] ; c'est la correction appliquée par toute implémentation FLIP propre.
- **Règle** : l'enfant reçoit `scale = 1 / scaleParent` à chaque frame (et un contre-translate si l'origine diffère).

```tsx
// Motion : la correction est automatique si l'enfant a aussi `layout`
<motion.div layout style={{ borderRadius: 16 }}>
  <motion.h3 layout="position">Titre</motion.h3>
</motion.div>
```
```js
// GSAP manuel
gsap.to(panel, { scaleX: 2, duration: 0.4, ease: "power3.inOut",
  onUpdate: () => gsap.set(label, { scaleX: 1 / gsap.getProperty(panel, "scaleX") }) });
```

## 4. Cloning and return to source

- **Rendu** : les actions d'un bouton (speed dial, menu radial) naissent **du** bouton, se déploient en cascade, puis rentrent dedans à la fermeture par le même chemin.
- **Base** : Cloning (UX in Motion) : montrer d'où viennent les nouveaux objets [src] ; WWDC18 : un élément a "a consistent place where it lives at both states", entrée et sortie symétriques [src].
- **Paramètres** [craft] : ouverture stagger 30 ms du plus proche au plus lointain, spring visualDuration 0.3 / bounce 0.2 ; fermeture stagger 20 ms depuis le plus lointain, sans bounce.

```tsx
import { motion, stagger } from "motion/react";
const list = {
  open:   { transition: { delayChildren: stagger(0.03) } },
  closed: { transition: { delayChildren: stagger(0.02, { from: "last" }) } },
};
const item = {
  closed: { y: 0, scale: 0.6, opacity: 0, transition: { type: "spring", visualDuration: 0.2, bounce: 0 } },
  open: (i: number) => ({ y: -(i + 1) * 56, scale: 1, opacity: 1,
                          transition: { type: "spring", visualDuration: 0.3, bounce: 0.2 } }),
};
<motion.div variants={list} initial="closed" animate={open ? "open" : "closed"} style={{ position: "relative" }}>
  {actions.map((a, i) => <motion.button key={a.id} custom={i} variants={item} style={{ position: "absolute" }} />)}
</motion.div>
```
Retour d'un panneau détaillé vers sa vignette (GSAP Flip) : `gsap.registerPlugin(Flip); Flip.fit(panel, thumb, { scale: true, duration: 0.3, ease: "power2.in" });`

## 5. Recede staging (l'arrière-plan recule)

- **Rendu** : quand une sheet ou une modale arrive, la page derrière recule (scale < 1, coins arrondis, assombrie). Le premier plan est mis en scène, pas juste posé dessus.
- **Base** : Obscuration (UX in Motion) : montrer le contexte secondaire derrière le principal par flou ou opacité réduite [src] ; Staging (Disney, IxDF) [src].
- **Paramètres** [craft] : scale 0.92–0.95, translateY 8–16 px, radius 10–12 px, brightness 0.7–0.85 ; **même durée et même courbe que la sheet** (les deux sont liés, un seul beat).

```css
.app { transform-origin: 50% 0; transition: transform 500ms var(--ease-sheet), border-radius 500ms var(--ease-sheet), filter 500ms ease; }
body[data-sheet="open"] .app { transform: scale(0.94) translateY(12px); border-radius: 12px; filter: brightness(0.8); }
:root { --ease-sheet: cubic-bezier(0.32, 0.72, 0, 1); }
```

## 6. Relay (passage de relais)

- **Rendu** : l'élément B démarre au moment où A arrive **visuellement**, pas quand le tween de A finit. L'énergie semble passer de l'un à l'autre, sans temps mort.
- **Règle** [dérivé] : démarrer B quand A a couvert ~95 % de sa distance. Instant correspondant : `expo.out` 43 % de sa durée, `power4.out` (quint) 45 %, `power3.out` (quart) 53 %, `power2.out` (cubic) 63 %.
- **Différence avec lead-follow** : lead-follow décale du début (`"<0.08"`) ; relay cale sur l'arrivée perçue, robuste quand on change les durées.

```js
tl.to(a, { x: 0, duration: 0.8, ease: "expo.out" })
  .to(b, { x: 0, duration: 0.8, ease: "expo.out" }, "<43%")    // position en % de l'anim précédente (GSAP ≥ 3.7)
  .to(c, { x: 0, duration: 0.6, ease: "power3.out" }, "<43%");
```

## 7. Gap-close ripple (la liste se referme en vague)

- **Rendu** : un item supprimé disparaît ; les suivants remontent l'un après l'autre depuis le trou, comme une onde.
- **Paramètres** [craft] : sortie de l'item 150 ms (opacity + scale 0.96) ; remontée 300–350 ms `power3.out`, stagger 15–25 ms à partir de l'index supprimé ; seuls les items **sous** le trou sont animés.

```js
import { Flip } from "gsap/Flip";
gsap.registerPlugin(Flip);
async function removeAt(items, i) {
  await gsap.to(items[i], { autoAlpha: 0, scale: 0.96, duration: 0.15, ease: "power1.in" });
  const below = items.slice(i + 1);
  const state = Flip.getState(below);
  items[i].remove();
  Flip.from(state, { targets: below, duration: 0.32, ease: "power3.out", stagger: 0.02 });
}
```

## 8. Moving hold (pose qui reste vivante)

- **Rendu** : après l'arrivée, l'élément ne se fige pas ; il continue de dériver très légèrement dans la direction de son dernier mouvement pendant tout le hold.
- **Base** : en animation de personnage, la dérive suit la direction du dernier changement de momentum et ne doit pas commencer trop tôt [src AnimSchool]. Personnages, overshoot hold et squash : `motion-style-elastic`.
- **Quand** : vidéo, hero, packshot, titres qui restent 1–4 s. **Éviter** : UI interactive (un bouton qui bouge encore se lit comme instable).
- **Paramètres** [craft] : scale +1 à +3 % ou 4–8 px sur la durée du hold, `ease: "none"` ou `sine.inOut` ; démarrer la dérive dans la queue de l'arrivée (pas après un arrêt net).

```js
tl.from(".hero", { y: 60, duration: 0.9, ease: "expo.out" })
  .to(".hero", { y: -6, scale: 1.02, duration: 3, ease: "none" }, "<0.5");  // chevauche la queue
```
```js
// After Effects, sur Position (≥ 2 clés) : prolonge la dérive dans la direction d'arrivée
var n = numKeys;
if (n >= 2 && time > key(n).time) {
  var dir = normalize(key(n).value - key(n - 1).value);
  value + dir * (time - key(n).time) * effect("Drift px/s")("Slider");
} else value;
```

## 9. Mixed frame rates (on ones, twos, threes par couche)

- **Rendu** : le sujet principal bouge fluide, les couches secondaires ou décoratives bougent en saccades volontaires. Séparation des plans par le rythme, look illustratif.
- **Base** : Across the Spider-Verse, Spider-Punk : veste en 4, corps surtout en 3 (parfois en 2), guitare parfois en 6 ; un élément aux changements brusques "pops a lot more" [src Before & Afters].
- **Paramètres** : à 24 fps, on twos = 12 poses/s, on threes = 8, on fours = 6. Garder **un** élément en ones/twos comme repère de lecture.

```js
// After Effects : une expression par calque
posterizeTime(8); value;   // on threes à 24 fps
```
```tsx
// Remotion : quantifier la frame par couche
const q = (f: number, n: number) => Math.floor(f / n) * n;
const frame = useCurrentFrame();
const bgY   = interpolate(q(frame, 4), [0, 48], [0, -40], { extrapolateRight: "clamp" });  // on fours
const heroY = interpolate(q(frame, 2), [0, 24], [80, 0], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
```

## 10. Depth offset (la profondeur dans le timing)

- **Rendu** : composition en plans (fond, milieu, premier plan) ; les plans proches partent plus tard et parcourent plus de distance. Profondeur perçue sans 3D ni scroll.
- **Base** : Dimensionality et Parallax (UX in Motion) : les objets plus rapides paraissent plus proches [src].
- **Paramètres** [craft] : distance = base × (1 + 0.6 × plan) ; délai = plan × 50 ms ; même courbe pour tous.

```js
gsap.utils.toArray("[data-depth]").forEach(el => {
  const z = +el.dataset.depth;                    // 0 fond, 1 milieu, 2 premier plan
  gsap.from(el, { y: 60 * (1 + 0.6 * z), autoAlpha: 0, duration: 1, ease: "expo.out", delay: z * 0.05 });
});
```

## 11. Dolly vs zoom

- **Rendu** : dolly = la caméra avance dans l'espace, les plans se séparent (parallaxe) ; zoom = l'objet grossit à plat, on "entre" dans son contenu.
- **Base** : Dolly & Zoom (UX in Motion) : le zoom (scale sans déplacement spatial) suggère que le contenu est à l'intérieur de l'objet [src].
- **Règle** : drill-down dans un contenu (carte → détail, photo → plein écran) = zoom. Navigation entre lieux, intro de scène = dolly. Le dolly zoom vertigo relève du montage : `motion-video-compositing`.

```css
.stage { perspective: 1000px; }
.world { transform-style: preserve-3d; }
.layer { transform: translateZ(calc(var(--depth) * -300px)); }
```
```js
gsap.to(".world", { z: 600, duration: 1.4, ease: "power2.inOut" });   // dolly : les plans divergent
gsap.to(".tile",  { scale: 1.6, duration: 0.5, ease: "expo.out" });    // zoom : à plat
```

## 12. Timeline ramp (accélérer une séquence entière)

- **Rendu** : un "passer l'intro" qui ne coupe pas : toute la chorégraphie accélère progressivement jusqu'à sa fin, en gardant ses relations internes.
- **Quand** : skip d'onboarding, intro rejouée, retour arrière rapide. **Éviter** : séquences porteuses de texte à lire.
- **Paramètres** [craft] : ramp de `timeScale` 1 → 4 en 300–400 ms `power2.in` ; ou `tweenTo` jusqu'au label final en 500–700 ms.

```js
skipBtn.addEventListener("click", () => {
  gsap.to(intro, { timeScale: 4, duration: 0.35, ease: "power2.in" });
  // variante : intro.tweenTo("end", { duration: 0.6, ease: "power3.inOut" });
});
```
