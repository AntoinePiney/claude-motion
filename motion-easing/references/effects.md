# Effets signature : easing

Techniques nommées, reconnaissables, avec paramètres exacts. Chiffres marqués "calculé" = obtenus par calcul sur la formule (pas de source tierce). Les autres viennent des sources listées dans SKILL.md.

---

## 1. iOS sheet curve (courbe Vaul)

- **Rendu** : le panneau part très vite et glisse longtemps avant de se poser, comme une sheet iOS.
- **Quand** : drawers, bottom sheets, side panels sans spring. **Éviter** : petits éléments (< 100 px), la queue paraît molle.
- **Paramètres** : `cubic-bezier(0.32, 0.72, 0, 1)`, 500 ms (valeurs Vaul citées par Emil Kowalski, reprises d'Ionic). Pente de départ 0.72/0.32 = 2.25× la vitesse moyenne (calculé).

```css
.sheet { transform: translateY(100%); transition: transform 500ms cubic-bezier(0.32, 0.72, 0, 1); }
.sheet[data-open="true"] { transform: translateY(0); }
```
```tsx
<motion.div animate={{ y: open ? 0 : "100%" }} transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }} />
```

## 2. Snap in, settle out (sculpt au speed graph)

- **Rendu** : pic de vitesse dès la frame 1, longue décroissance, pose invisible. La signature "motion design pro" face au F9 plat.
- **Quand** : toute entrée, tout titre, tout élément qui se pose. **Éviter** : déplacement A→B entre deux positions visibles (préférer un inOut).
- **AE** : Graph Editor → Edit Speed Graph. Clé 1 : Outgoing Influence 5 %, vitesse 0. Clé 2 : Incoming Influence 90 %, vitesse 0. Équivalent `cubic-bezier(0.05, 0, 0.1, 1)` (formule influence du SKILL.md §4). Pour plus de "sharp" : Incoming 95–100 %. Règle de lecture : la poignée d'arrivée tirée loin vers la gauche = queue longue ; le pic doit être une pointe, pas une bosse.

```js
// Remotion 4
import { interpolate, Easing, useCurrentFrame } from "remotion";
const frame = useCurrentFrame();
const y = interpolate(frame, [0, 24], [80, 0], {
  easing: Easing.bezier(0.05, 0, 0.1, 1),
  extrapolateLeft: "clamp", extrapolateRight: "clamp",
});
```
```js
// GSAP : même courbe que l'AE
CustomEase.create("snapSettle", "0.05,0,0.1,1");
gsap.from(".title", { y: 80, duration: 0.9, ease: "snapSettle" });
```

## 3. Whip (speed ramp symétrique)

- **Rendu** : quasi immobile, accélération violente, quasi immobile. Le milieu dure 2–3 frames et se lit comme un flou.
- **Quand** : transitions de scène, whip pan, swap de produit, changement de slide en vidéo. **Éviter** : UI interactive (aucune lisibilité pendant le mouvement).
- **Paramètres** : AE influence 90 % / 90 %, vitesse 0 aux deux clés → `cubic-bezier(0.9, 0, 0.1, 1)` ; web : expo inOut `cubic-bezier(0.87, 0, 0.13, 1)` ou `expo.inOut`. Durée 10–14 frames à 25 fps (400–560 ms). Activer le motion blur (shutter 180°) sinon strobing.

```js
gsap.to(".track", { xPercent: -100, duration: 0.5, ease: "expo.inOut" });
```
```css
.slide-out { transition: transform 480ms cubic-bezier(0.87, 0, 0.13, 1); }
```

## 4. Expo zoom (scale perceptuellement uniforme)

- **Rendu** : un zoom 1→20 qui avance à vitesse constante pour l'œil, au lieu d'exploser à la fin.
- **Pourquoi** : la taille perçue est logarithmique ; un scale linéaire de 1 à 20 fait 50 % du chemin visuel dans les derniers 15 % du temps.
- **Quand** : zoom dans une image/carte, "dive into" un élément, transition par agrandissement. **Éviter** : scales proches de 1 (0.95→1), aucune différence.

```js
import { gsap } from "gsap";
import { EasePack } from "gsap/EasePack";
gsap.registerPlugin(EasePack);
gsap.to(".map", { scale: 20, duration: 1.4, ease: "expoScale(1, 20, power2.inOut)" }); // start/end non nuls
```
```js
// After Effects, sur Scale (2 clés, valeurs non nulles) : interpolation géométrique
if (numKeys > 1) {
  var t1 = key(1).time, t2 = key(2).time, a = key(1).value[0], b = key(2).value[0];
  var p = ease(time, t1, t2, 0, 1);            // courbe de base, remplacer par linear() si besoin
  var s = a * Math.pow(b / a, p); [s, s];
} else value;
```

## 5. Slow-mo pass-through (traversée de bande-annonce)

- **Rendu** : le texte arrive vite, ralentit fortement au centre (lisible), repart vite. Grammaire de trailer.
- **Quand** : titres qui traversent l'écran, mots-clés de manifeste, logos qui défilent. **Éviter** : tout ce qui doit rester à l'écran.
- **Paramètres GSAP** : `slow(linearRatio 0.7, power 0.7, yoyoMode false)` par défaut. Pour un centre plus lent : `slow(0.5, 0.8)`. `yoyoMode: true` sur un tween compagnon fait aller-retour (opacité 0→1→0 synchronisée).

```js
gsap.registerPlugin(EasePack);
gsap.fromTo(".word", { xPercent: 120 }, { xPercent: -120, duration: 2.4, ease: "slow(0.5, 0.8)" });
gsap.fromTo(".word", { opacity: 0 }, { opacity: 1, duration: 2.4, ease: "slow(0.5, 0.8, true)" });
```

## 6. Curve stitching (raccord de vitesse entre deux segments)

- **Rendu** : deux tweens enchaînés sans "accroc" de vitesse au raccord.
- **Règle** : une courbe power-n `in` finit à n × vitesse moyenne ; la `out` de même exposant démarre à n × vitesse moyenne. Donc `powerN.in` puis `powerN.out` de **même distance et même durée** = raccord continu (c'est un `powerN.inOut` coupé en deux, calculé). Si les distances diffèrent, garder le rapport distance/durée identique.
- **AE** : pour une trajectoire à plusieurs clés intermédiaires, sélectionner les clés du milieu → clic droit → Rove Across Time (roving keyframes) : AE redistribue le temps pour une vitesse constante, seules les clés de début/fin portent l'ease.

```js
const tl = gsap.timeline();
tl.to(el, { x: 200, duration: 0.3, ease: "power2.in" })   // accélère vers la porte
  .call(swapContent)                                      // changement au pic de vitesse
  .to(el, { x: 400, duration: 0.3, ease: "power2.out" });  // même distance, même durée
```

## 7. Overshoot calibré

- **Rendu** : dépassement dosé au pourcentage près au lieu d'un `back.out` au hasard.
- **Table GSAP `back.out(s)`** (calculé, pic sur la formule Penner) : s 0.9 → 3 % · 1.17 → 5 % · 1.4 → 7 % · 1.7 → 10 % · 2.16 → 15 % · 2.59 → 20 %.
- **Table CSS** `cubic-bezier(0.34, y1, 0.64, 1)` (calculé) : y1 1.25 → 2 % · 1.39 → 5 % · 1.56 → 10 %.
- **Dosage** : UI produit 2–5 % ; marketing ludique 10 % ; cartoon 15–20 %. Jamais sur data, layout, modale.

```css
:root { --ease-overshoot-2: cubic-bezier(0.34, 1.25, 0.64, 1); --ease-overshoot-5: cubic-bezier(0.34, 1.39, 0.64, 1); }
.badge { animation: pop 320ms var(--ease-overshoot-5) both; }
@keyframes pop { from { transform: scale(0.6); opacity: 0; } }
```
```js
gsap.from(".badge", { scale: 0.6, autoAlpha: 0, duration: 0.32, ease: "back.out(1.17)" }); // 5 %
```

## 8. Asymmetric hover (entrée rapide, sortie lente)

- **Rendu** : réagit tout de suite au survol, se relâche doucement quand on part. Ne "clignote" pas quand la souris traverse une liste.
- **Base** : web.dev, animation déclenchée par l'utilisateur : ouverture ≈ 100 ms, fermeture ≈ 300 ms. Kowalski : `ease` pour les hovers de couleur/opacité.
- **Mécanique CSS** : la transition qui s'applique est celle de l'état d'arrivée → mettre la durée courte sur `:hover`, la longue sur l'état de base.

```css
.card { transition: transform 320ms cubic-bezier(0.25, 1, 0.5, 1), background-color 320ms ease; }
.card:hover { transform: translateY(-2px); background-color: var(--surface-2);
              transition-duration: 120ms; }
@media (hover: none) { .card:hover { transform: none; } }
```

## 9. Linear time bar (hold-to-confirm)

- **Rendu** : une jauge qui se remplit à vitesse constante pendant l'appui, puis se vide vite au relâché.
- **Pourquoi linear** : la valeur représente du temps écoulé, toute courbe ment sur le temps restant (Kowalski : linear réservé au temps et au mouvement constant).
- **Paramètres** : remplissage 1.5–2 s linear ; annulation 200 ms ease-out.

```css
.hold .fill { clip-path: inset(0 100% 0 0); transition: clip-path 200ms ease-out; }
.hold:active .fill { clip-path: inset(0 0 0 0); transition: clip-path 2s linear; }
```
Valider l'action sur `transitionend` de l'état plein, pas sur un `setTimeout` parallèle (désynchro si l'onglet ralentit).

## 10. Eased steps (animer "on twos" en gardant la courbe)

- **Rendu** : le mouvement saccade volontairement à 12 images/s mais garde son easing. Look stop-motion, illustration, Spider-Verse.
- **Quand** : illustrations, personnages, typo dessinée. **Éviter** : UI, scroll, texte à lire.
- **Paramètres** : 12 poses/s (on twos à 24 fps), 8 poses/s (on threes) pour un rendu plus brut.

```js
// GSAP : quantifier le temps, puis appliquer la courbe
const stepped = (base, duration, fps = 12) => {
  const ease = gsap.parseEase(base), n = Math.max(1, Math.round(duration * fps));
  return p => ease(Math.floor(p * n) / n);
};
gsap.to(".char", { y: -40, duration: 0.6, ease: stepped("power3.out", 0.6) });
```
```js
// After Effects, sur la propriété (ou sur un calque d'ajustement : effet Posterize Time)
posterizeTime(12); value;
```
```tsx
// Remotion : figer la frame par paires
const frame = useCurrentFrame();
const f2 = Math.floor(frame / 2) * 2; // on twos à 24 fps
const x = interpolate(f2, [0, 24], [0, 300], { easing: Easing.out(Easing.cubic), extrapolateRight: "clamp" });
```
CSS : `steps()` ne se combine pas à une courbe ; générer un `linear()` à paliers (deux positions par stop = palier) : ex. `power3.out` en 12 paliers : `linear(0 0% 8.33%, 0.294 8.33% 16.67%, ...)`, chaque valeur = ease(i/12).

## 11. Anticipate (wind-up)

- **Rendu** : léger recul, puis départ franc et dépassement. Annonce le mouvement.
- **Quand** : éléments lancés (envoi, swipe programmatique, carte qui part), mascottes. **Éviter** : réponses à un clic utilitaire (le recul se lit comme de la latence).
- **Paramètres** : recul 5–15 % de l'amplitude (back 1.2–1.7).

```tsx
<motion.div animate={{ x: 300 }} transition={{ duration: 0.6, ease: "anticipate" }} />
```
```js
gsap.to(".plane", { x: 300, duration: 0.6, ease: "back.inOut(1.4)" });
```
```css
.send { transition: transform 600ms cubic-bezier(0.68, -0.6, 0.32, 1.6); } /* easeInOutBack */
```

## 12. Lagging curve (traîne des éléments secondaires)

- **Rendu** : un groupe bouge ensemble, mais les éléments secondaires "traînent" derrière le principal et se posent après lui, sans délai visible au départ.
- **Technique** : même départ, courbe plus douce (exposant plus faible) et durée +20–30 %. Plus organique qu'un simple `delay`, car le secondaire part avec l'objet principal (pas de décrochage) mais accumule du retard.
- **Paramètres** : principal `expo.out` 0.6 s ; secondaire `power2.out` 0.75 s ; tertiaire `power1.out` 0.85 s.
- **AE** : dupliquer les clés sur le calque secondaire, décaler la clé d'arrivée de +2–4 frames, baisser l'Incoming Influence de 90 % à 60 %.

```js
const tl = gsap.timeline();
tl.to(".card",       { y: 0, duration: 0.6,  ease: "expo.out" }, 0)
  .to(".card-title", { y: 0, duration: 0.75, ease: "power2.out" }, 0)
  .to(".card-meta",  { y: 0, duration: 0.85, ease: "power1.out" }, 0);
```

## 13. Spring CSS généré (sans liste à la main)

- **Rendu** : vrai profil de ressort en CSS pur, sans recopier de liste `linear()`.
- **Quand** : composants CSS-only, design systems qui veulent un token spring. **Limite** : pas de vélocité héritée (voir `motion-spring-physics`).

```js
import { spring } from "motion";
el.style.transition = "transform " + spring(0.5); // génère durée + linear()
```
Alternative statique : listes prêtes dans `curve-catalog.md` §8, ou Open Props (`--ease-spring-1` à `--ease-spring-5`, listes `linear()` de force croissante).
