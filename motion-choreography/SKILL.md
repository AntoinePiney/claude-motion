---
name: motion-choreography
description: Timing et chorégraphie d'animation UI/motion/vidéo — tables de durées par taille/distance/plateforme, tokens de durée Material 3 et Fluent 2, motion tokens (rôle × durée × courbe), asymétrie entrée/sortie selon qui attend, maths du stagger (each vs amount, from center/edges/grid), offset & delay comme signal de groupe, overlap et position parameter GSAP, hiérarchie lead-follow, relay sur l'arrivée perçue, principes UX in Motion (Willenskomer : parenting, cloning, obscuration, dimensionality, dolly & zoom) et 12 principes Disney traduits en UI, spacing/timing charts, holds et moving holds, on twos / frame rates mixtes, conversion ms/frames 24/25/30/60fps, seuils perceptifs (100ms, 400ms Doherty). Effets signature : grouped offset, delayed/inverse parenting, cloning and return to source, recede staging, relay, gap-close ripple, moving hold, mixed frame rates, depth offset, dolly vs zoom, timeline ramp. Utiliser dès qu'il faut choisir une durée, un délai, un stagger, séquencer plusieurs éléments, structurer une timeline GSAP/Motion/After Effects/Remotion ou corriger une anim "trop lente / molle / désordonnée".
---

![cover](cover.svg)

# Motion Choreography — timing, séquence, stagger

Objectif : décider **combien de temps**, **dans quel ordre** et **avec quel chevauchement** les éléments bougent. Les courbes elles-mêmes sont traitées sommairement ici (une seule table de référence) ; le cœur est la durée et l'orchestration.

Légende de fiabilité utilisée partout :
- **[src]** valeur publiée par une source primaire (voir Sources).
- **[dérivé]** calcul à partir d'une valeur sourcée.
- **[craft]** convention de métier, non normée : à tester, pas à présenter comme "standard".

Fichiers :
- [references/stagger-and-principles.md](references/stagger-and-principles.md) : patterns de stagger (cascade, ripple, center burst, lead-follow, shared element, sequential handoff, settle), 12 principes Disney chiffrés, frames.
- [references/effects.md](references/effects.md) : effets signature (grouped offset, delayed et inverse parenting, cloning and return to source, recede staging, relay, gap-close ripple, moving hold, mixed frame rates, depth offset, dolly vs zoom, timeline ramp).

---

## 1. Seuils perceptifs (les bornes dures)

| Seuil | Valeur | Conséquence pratique | Fiabilité |
|---|---|---|---|
| Réaction "instantanée" | 100 ms | En dessous, l'utilisateur a l'impression de manipuler directement l'objet. Feedback de press/toggle ≈ 100 ms. | [src] NN/g |
| Plancher du mouvement perceptible | ~100 ms | Une transition < 100 ms ne se lit plus comme un mouvement, juste comme un saut adouci. | [craft] dérivé de la limite 0.1 s NN/g |
| Animation "très lente" | 400 ms | NN/g réserve 400 ms aux grands déplacements sur grand écran, à utiliser avec parcimonie. | [src] NN/g |
| Plage utile UI | 100–500 ms, "dans la plupart des cas" 100–400 ms | Sortir de cette plage doit être une décision d'auteur (intro, storytelling). | [src] NN/g |
| Seuil de Doherty | 400 ms | Système + humain doivent répondre en < 400 ms pour garder l'engagement. Une transition de navigation qui bloque l'input > 400 ms casse le flow. | [src] Doherty & Thadani 1982 via Laws of UX |
| "Ça traîne" | 500 ms | Au-delà, l'anim est perçue comme un frein. | [src] NN/g |
| Flow ininterrompu | 1 s | Au-delà, montrer un indicateur d'activité. | [src] NN/g |
| Limite d'attention | 10 s | Au-delà, barre de progression + annulation. | [src] NN/g |
| Contenu auto qui bouge | 5 s | Si l'anim démarre seule et dure > 5 s en parallèle d'autre contenu : contrôle pause/stop/hide obligatoire (WCAG 2.2.2, niveau A). | [src] W3C |

Règle dérivée : **une animation déclenchée par l'utilisateur ne doit jamais retarder sa prochaine action de plus de 400 ms** ; rendre le contenu interactif avant la fin de la queue d'anim (pointer-events actifs dès ~60 % de la timeline) [craft].

---

## Principes pro

Les règles que les équipes motion de design systems et les studios appliquent réellement. Chaque règle : chiffres, pourquoi.

1. **Le timing groupe avant la forme.** Même départ ou stagger serré = même groupe ; un écart net = groupe distinct (Offset & Delay, Willenskomer [src]). Intra-groupe 20–40 ms, inter-groupe ≥ 2× l'intra, 3 groupes max par beat [craft]. Pourquoi : l'œil lit la structure dans les 200 premières ms, avant le contenu.
2. **Accélérer ce que l'utilisateur attend, ralentir ce qu'il n'attend pas.** web.dev [src] : action déclenchée par l'utilisateur → ouverture ≈ 100 ms, fermeture ≈ 300 ms ; déclenchée par le système (erreur, modale imposée) → ouverture ≈ 300 ms pour être remarquée, fermeture rapide. Complète la règle "sortie plus courte" : la question n'est pas entrée/sortie mais qui attend.
3. **Un élément vit à un seul endroit.** Il sort par le chemin par lequel il est entré ; ce qui naît d'un bouton y retourne (WWDC18 "consistent place where it lives at both states" ; Cloning, UX in Motion [src]). Pourquoi : la carte mentale de l'interface se construit sur ces trajets.
4. **Un focal par beat, le reste mis en scène.** Lead unique ; le contexte recule (scale 0.94, brightness 0.8) ou s'atténue plutôt que de rester figé (Obscuration, UX in Motion ; M1 single focal point [src]). Pourquoi : deux mouvements de même intensité divisent l'attention.
5. **Enchaîner sur l'arrivée perçue, pas sur la fin du tween.** Un `expo.out` a fait 95 % de son trajet à 43 % de sa durée, `power3.out` à 53 % [dérivé] : c'est là que le suivant démarre (effects §6). Pourquoi : la queue d'un ease-out est visuellement immobile ; attendre sa fin crée un temps mort à chaque raccord.
6. **Motion tokens = rôle × durée × courbe × distance.** Nommer par rôle (`enter-small`, `exit-large`, `move-on-screen`), jamais par valeur. Échelles publiées : M3 50→1000 ms (16 pas), Fluent 2 50/100/150/200/250/300/400/500 ms, Carbon 70/110/150/240/400/700 ms (voir `motion-easing`) [src]. Durée et force de courbe montent ensemble avec la distance. Pourquoi : un retiming global se fait en changeant un token, pas 200 valeurs.
7. **Fréquence d'usage avant esthétique.** Centaines de fois par jour (palette, menu contextuel, raccourci clavier) : 0 ms (Kowalski, Rauno Freiberg [src]) ; on peut garder un fondu de fermeture discret et un flash d'accent sur la sélection (Rauno). Pourquoi : l'animation répétée devient une charge cognitive.
8. **Engager les actions au bon moment du geste.** Action légère (ouvrir un overlay) : dès que l'élément atteint sa position, en cours de geste ; action destructive : seulement au relâché (Rauno [src]). Pourquoi : la réversibilité tant que le doigt est posé.
9. **Les holds sont de la chorégraphie.** Une pose doit tenir assez pour être lue : en vidéo, ≥ 8–12 frames à 24–25 fps pour un élément graphique, plus pour du texte (voir `motion-video-script`) [craft]. Un hold long devient moving hold (dérive 1–3 %) plutôt qu'un gel (effects §8). Pourquoi : une image figée nette se lit comme un arrêt de lecture.
10. **Penser en spacing, pas seulement en timing.** Timing = nombre de frames ; spacing = où tombent les positions. Halves (chaque position à mi-chemin du restant) = ease exponentiel ; thirds = cadence plus régulière ; favoring = une seule position rapprochée de la clé (Brian Lemay [src]). Pourquoi : deux anims de même durée diffèrent entièrement par leur spacing.
11. **Le frame rate est un paramètre de style.** On ones pour l'UI et le sujet principal, twos/threes pour les couches illustratives ; mélanger les cadences sépare les plans (Spider-Verse [src]). Jamais de twos sur du texte à lire ou du scroll.
12. **Tout doit pouvoir être interrompu.** Une chorégraphie longue (> 400 ms) reste skippable ou accélérable (effects §12) et ne bloque pas l'input (§1). Pourquoi : Doherty, et l'utilisateur pressé qui reclique.

---

## 2. Durées : table de décision

### 2.1 Par plateforme (Material, base mobile 300 ms)

| Plateforme | Facteur | 300 ms devient | Fiabilité |
|---|---|---|---|
| Mobile | ×1.0 | 300 ms (transitions plein écran complexes jusqu'à 375 ms) | [src] M1 |
| Tablette | ×1.3 | 390 ms | [src] M1 |
| Wearable | ×0.7 | 210 ms | [src] M1 |
| Desktop | — | 150–200 ms | [src] M1 |

Pourquoi : plus l'écran est grand, plus la distance parcourue est longue → durée plus longue. Desktop est plus court car les transitions y sont plus fréquentes, souris précise, et l'utilisateur attend la réactivité d'un outil.

### 2.2 Par taille / distance de l'élément

| Typologie | Distance / surface | Durée | Fiabilité |
|---|---|---|---|
| Changement d'état sans déplacement (couleur, opacity de hover, checkbox, switch) | 0–8 px | 100–150 ms | [src] NN/g (~100 ms), Material short2–3 |
| Micro-déplacement (tooltip, menu déroulant, chip) | 8–48 px | 150–200 ms | [craft] aligné Material short3–4 |
| Composant moyen (card expand, snackbar, bottom sheet partiel) | 48–300 px | 200–300 ms | [src] NN/g (modal 200–300) |
| Plein écran mobile / nav transition | 300–800 px | 300–375 ms | [src] M1 |
| Plein écran tablette / desktop large | > 800 px | 350–450 ms, plafond 500 ms | [src] NN/g (400 ms = gros mouvement grand écran) |
| Hero / intro de page / storytelling | — | 600–1200 ms (tokens long/extra-long) | [craft] hors plage UI, réservé aux moments vus une fois |

Règle de durée proportionnelle [craft] : quand la distance double, la durée n'augmente que de ~20–30 %, pas ×2 (vitesse perçue constante = mouvement mou sur les grandes distances). Approximation utile : `d(ms) ≈ 150 + 50 × log2(distance_px / 25)` bornée à [150, 450]. Formule d'atelier, à valider à l'œil.

### 2.3 Par fréquence d'exposition

| Fréquence | Durée | Pourquoi |
|---|---|---|
| Action clavier / répétée des centaines de fois par jour | 0 ms (pas d'anim) | [src] Emil Kowalski : ne pas animer les actions déclenchées au clavier |
| Plusieurs fois par jour (menu, palette, launcher) | ≤ 200 ms | [src] Kowalski cite 500 ms comme frustrant pour un launcher |
| Quelques fois par session | 200–300 ms | [src] NN/g, Kowalski (< 300 ms) |
| Une fois (onboarding, hero, intro) | 400–1200 ms | [craft] |

### 2.4 Tokens de durée Material 3 [src]

| Token | ms | Usage typique |
|---|---|---|
| short1 / short2 / short3 / short4 | 50 / 100 / 150 / 200 | ripple, hover, toggle, petite sélection |
| medium1 / medium2 / medium3 / medium4 | 250 / 300 / 350 / 400 | expand, sheet, entrée de composant, nav mobile |
| long1 / long2 / long3 / long4 | 450 / 500 / 550 / 600 | transitions plein écran larges, container transform |
| extra-long1 / 2 / 3 / 4 | 700 / 800 / 900 / 1000 | ambiant, intro, illustrations |

```css
:root {
  --dur-short-1: 50ms;  --dur-short-2: 100ms; --dur-short-3: 150ms; --dur-short-4: 200ms;
  --dur-medium-1: 250ms; --dur-medium-2: 300ms; --dur-medium-3: 350ms; --dur-medium-4: 400ms;
  --dur-long-1: 450ms;  --dur-long-2: 500ms;  --dur-long-3: 550ms;  --dur-long-4: 600ms;
  --dur-xlong-1: 700ms; --dur-xlong-2: 800ms; --dur-xlong-3: 900ms; --dur-xlong-4: 1000ms;

  /* Easings M3 [src] */
  --ease-standard:             cubic-bezier(0.2, 0, 0, 1);
  --ease-standard-decelerate:  cubic-bezier(0, 0, 0, 1);
  --ease-standard-accelerate:  cubic-bezier(0.3, 0, 1, 1);
  --ease-emph-decelerate:      cubic-bezier(0.05, 0.7, 0.1, 1);
  --ease-emph-accelerate:      cubic-bezier(0.3, 0, 0.8, 0.15);
  /* Legacy M1/M2 [src] */
  --ease-m2-standard:   cubic-bezier(0.4, 0, 0.2, 1);
  --ease-m2-decelerate: cubic-bezier(0, 0, 0.2, 1);
  --ease-m2-accelerate: cubic-bezier(0.4, 0, 1, 1);
  --ease-m2-sharp:      cubic-bezier(0.4, 0, 0.6, 1);
}
```

Note : l'easing "emphasized" M3 n'est pas un cubic-bezier unique mais un path à deux segments `M0,0 C0.05,0 0.133333,0.06 0.166666,0.4 C0.208333,0.82 0.25,1 1,1` [src]. En CSS, l'approcher avec `linear()` échantillonné, ou utiliser `--ease-emph-decelerate` pour les entrées.

---

## 3. Asymétrie entrée / sortie

| Règle | Valeur | Fiabilité |
|---|---|---|
| L'entrée dure plus que la sortie | Mobile M1 : entrée 225 ms, sortie 195 ms (ratio ≈ 0.87) | [src] M1 |
| Popup | entrée ~300 ms, sortie ~200–250 ms | [src] NN/g |
| Courbe d'entrée | decelerate (arrive vite, se pose) | [src] M1/M3 |
| Courbe de sortie | accelerate (part doucement, file hors champ) | [src] M1/M3 |
| Élément qui reste à l'écran et se déplace | standard (ease-in-out) | [src] M1/M3 |
| Qui attend ? | user-triggered : ouvrir ≈ 100 ms, fermer ≈ 300 ms ; system-triggered : ouvrir ≈ 300 ms, fermer vite | [src] web.dev |
| Sortie temporaire (peut revenir) vs définitive | temporaire : standard ; définitive (dismiss, delete) : accelerate, plus court | [craft] dérivé de la logique M2 sharp/accelerate |

Raisons : l'entrée apporte de l'information nouvelle à lire, la sortie retire quelque chose que l'utilisateur a déjà décidé d'écarter ; la sortie retarde l'action suivante.

Règle "si X alors Y" :
- Si l'élément sort **et** un autre entre au même endroit → sortie d'abord (≈ 40 % de la durée totale), entrée ensuite avec overlap de 0 à 50 ms [craft] ; jamais deux éléments pleinement opaques superposés.
- Si l'élément sort par l'action de l'utilisateur (swipe) → reprendre la vélocité du geste (spring avec `velocity`), pas de durée fixe.
- Si une liste se vide en sortie → stagger inversé (`from: "end"`) et `each` divisé par 2 à 3 par rapport à l'entrée [craft]. Motion le fait dans sa doc : entrée `stagger(0.1)`, sortie `stagger(0.01, { from: "last" })` [src].

---

## 4. Stagger : maths

Notation : `n` éléments, `d` durée unitaire, `s` décalage entre deux départs.

**Durée totale d'un stagger linéaire** : `T = d + (n − 1) × s` [dérivé].

| Mode | Définition | Quand l'utiliser |
|---|---|---|
| Fixed (`each`) | `s` constant, T croît avec n | Listes de taille connue et petite (≤ 8) ; rythme garanti |
| Distribué (`amount`) | dernier départ à `amount` s ; `s = amount / (n − 1)` en linéaire | Listes de taille variable (résultats de recherche, grilles CMS) : T borné |

GSAP [src] : `amount: 1` sur 100 éléments ≈ 0.01 s entre chaque ; `each: 1` = 1 s entre chaque, quel que soit n.

Bornes :
- Material M1 : départs **au plus 20 ms** d'écart pour peupler une liste/grille, sans attendre la fin de l'élément précédent [src]. Valeur très serrée, adaptée au produit.
- Web éditorial / marketing : `each` 40–80 ms, plafonner l'étalement total (`amount`) à 300–500 ms [craft].
- Règle d'or [craft] : l'étalement total `(n−1)×s` ne doit pas dépasser ~1× `d`. Au-delà, l'utilisateur attend le dernier élément.
- Au-delà de ~10–12 éléments visibles : passer en `amount` ou ne stagger que les éléments dans le viewport [craft].

### 4.1 Origine (`from`)

| `from` | Lecture | Pattern |
|---|---|---|
| `"start"` / `0` | ordre de lecture | listes, nav, paragraphes |
| `"end"` | inverse | sortie de liste, pile qui se vide |
| `"center"` | onde qui s'ouvre | grilles de produits, logo wall, tap au centre |
| `"edges"` | se referme vers le centre | fermeture, focus convergent |
| `"random"` | scintillement | particules, étoiles, glitch ; jamais pour du contenu à lire |
| index `i` | radial depuis l'élément cliqué | grille où l'on tape une carte (cf. M1 "réactions proches du point de touch plus tôt") |
| `[0.5, 0.5]` (grid) | centre géométrique en progression | grilles non carrées |

### 4.2 GSAP 3 [src]

```js
// Liste : rythme fixe
gsap.from(".item", {
  y: 24, autoAlpha: 0, duration: 0.4, ease: "power3.out",
  stagger: 0.06              // = { each: 0.06 }
});

// Grille de taille inconnue : étalement borné, onde depuis le centre
gsap.from(".card", {
  scale: 0.92, autoAlpha: 0, duration: 0.5, ease: "power2.out",
  stagger: { amount: 0.4, grid: "auto", from: "center", ease: "power1.in" }
});

// Onde radiale depuis la carte cliquée, uniquement le long de l'axe x
card.addEventListener("click", (e) => {
  const i = cards.indexOf(e.currentTarget);
  gsap.to(cards, { y: -8, yoyo: true, repeat: 1, duration: 0.18,
    stagger: { each: 0.03, grid: [4, 6] /* [lignes, colonnes] */, from: i, axis: "x" } });
});
```

Pièges GSAP [src] :
- `grid: "auto"` mesure via `getBoundingClientRect()` **au moment de la création** du stagger : recréer après resize.
- `repeat` au niveau tween attend la fin de tous les éléments ; `repeat` dans l'objet `stagger` fait boucler chaque élément indépendamment (idem `onComplete`).
- `stagger.ease` redistribue les **départs**, pas l'animation de chaque élément. `"power2.in"` = départs serrés au début puis espacés.

### 4.3 Motion for React [src]

```jsx
import { motion, stagger } from "motion/react";

const list = {
  hidden: { opacity: 0, transition: { when: "afterChildren",
            delayChildren: stagger(0.02, { from: "last" }) } },
  show:   { opacity: 1, transition: { when: "beforeChildren",
            delayChildren: stagger(0.06, { startDelay: 0.1 }) } },
};
const item = {
  hidden: { opacity: 0, y: 16, transition: { duration: 0.15, ease: [0.3, 0, 1, 1] } },
  show:   { opacity: 1, y: 0,  transition: { duration: 0.3,  ease: [0, 0, 0, 1] } },
};

<motion.ul variants={list} initial="hidden" animate="show" exit="hidden">
  {items.map(i => <motion.li key={i.id} variants={item} />)}
</motion.ul>
```

Grille : `delayChildren: stagger(0.05, { grid: [8, 6], from: "center" })` [src]. Attention : Motion lit `grid` comme **[colonnes, lignes]**, GSAP comme **[lignes, colonnes]** : inverser en portant du code. `from` Motion : `"first"` (défaut) / `"last"` / `"center"` / `"edges"` / `"random"` / index (GSAP dit `"start"`/`"end"`). `stagger(..., { ease })` accepte un tableau bezier, un nom ou une fonction. Depuis Motion 12, `delayChildren: stagger()` remplace `staggerChildren`/`staggerDirection` (dépréciés). La variante `exit` ne joue que si le composant est enfant direct d'`<AnimatePresence>`.

### 4.4 After Effects (expression de délai par index)

```js
// Sur Position d'un calque enfant. Calque "CTRL" avec Slider "delayFrames".
// Décale l'anim du calque d'index (index - 1) × délai, en lisant l'anim du calque leader.
delayF = thisComp.layer("CTRL").effect("delayFrames")("Slider");
leader = thisComp.layer("LEAD");
t = time - (index - leader.index) * framesToTime(delayF);
leader.transform.position.valueAtTime(t) + (value - leader.transform.position.valueAtTime(0));
```

`framesToTime()` convertit en secondes selon le framerate de la compo. Délai en frames : voir table section 7.

---

## 5. Offset, overlap et position parameter (GSAP timeline) [src]

| Syntaxe | Effet |
|---|---|
| `3` | à 3 s absolues |
| `"+=0.2"` | 0.2 s **après la fin** de la timeline (gap) |
| `"-=0.2"` | 0.2 s **avant la fin** de la timeline (overlap) |
| `"<"` | au **début** de l'anim précédente (simultané) |
| `">"` | à la fin de l'anim **précédemment ajoutée** (≠ défaut : sans position, GSAP place à la fin de la timeline entière, ce qui diffère si le tween précédent a été placé plus tôt) |
| `"<0.1"` | 0.1 s après le début de la précédente (lead-follow) |
| `">-0.1"` | 0.1 s avant la fin de la précédente |
| `"label"` / `"label+=0.3"` | relatif à un label (créé en fin si absent) |

Le "-=0.2 trick" : enchaîner en séquence pure (`>`) produit un temps mort perçu à chaque raccord, car chaque ease-out passe ses derniers ~20–30 % presque immobile [craft]. Chevaucher de ~25–40 % de la durée de l'anim précédente rend la séquence continue [craft]. Préférer `"<0.1"` (relatif au départ, robuste si on change la durée) à `"-=0.2"` (relatif à la fin de la timeline entière, casse dès qu'on insère un tween plus long).

```js
const tl = gsap.timeline({ defaults: { duration: 0.5, ease: "power3.out" } });

tl.addLabel("intro")
  .from(".hero-media",   { scale: 1.08, autoAlpha: 0, duration: 0.8 }, "intro")
  .from(".hero-title",   { yPercent: 100, duration: 0.6 }, "intro+=0.15")
  .from(".hero-sub",     { y: 16, autoAlpha: 0 }, "<0.08")
  .from(".hero-cta",     { y: 12, autoAlpha: 0, duration: 0.4 }, "<0.08")
  .addLabel("nav", ">-0.2")
  .from(".nav a",        { y: -10, autoAlpha: 0, stagger: 0.04, duration: 0.3 }, "nav");

// Master timeline : chapitres = fonctions qui retournent une timeline
const master = gsap.timeline();
master.add(intro()).add(features(), "-=0.3").add(outro(), "+=0.2");
```

Structurer une timeline :
1. Un label par **beat** narratif (`intro`, `reveal`, `settle`), jamais par élément.
2. Toutes les positions internes sont relatives à un label ou à `<` → on peut retimer un beat sans casser les autres.
3. `defaults` porte durée/ease du "ton" de la séquence ; on n'override que les exceptions.
4. Les chapitres sont des fonctions (`intro()`) imbriquées dans une master : testables isolément via `tl.play("reveal")`.

---

## 6. Hiérarchie : lead / follow

Principe [src M1, IxDF] : un seul point focal par transition ; l'élément le plus important (élément partagé, image) bouge en premier, les secondaires suivent. Éviter que des éléments se croisent [src M1].

Ordre canonique d'une carte / d'un hero [craft] :

| Rang | Élément | Départ relatif | Durée |
|---|---|---|---|
| 1 Lead | conteneur / média | 0 | d |
| 2 | titre | +8–15 % de d | 0.8 d |
| 3 | texte secondaire, méta | +15–25 % | 0.7 d |
| 4 | actions (CTA), icônes | +25–35 % | 0.6 d |

Règles :
- Si le conteneur change de taille (container transform), le contenu interne **ne commence à apparaître qu'après ~30–50 %** de la transformation du conteneur, et disparaît dans les premiers ~30 % en sortie [craft, cohérent avec le "fade through" Material].
- Les followers ont des durées **plus courtes** que le lead pour finir *avec* ou *avant* lui : la séquence se pose d'un bloc [craft].
- Le lead porte l'easing emphasized ; les followers un easing standard [craft].
- Si plus de 4 niveaux : regrouper. Au-delà de 4 rangs, l'œil ne lit plus la hiérarchie mais un "ruissellement".

---

## 7. ms ↔ frames [dérivé]

Durée d'une frame : 24 fps = 41.67 ms · 25 fps = 40 ms · 30 fps = 33.33 ms · 60 fps = 16.67 ms (budget de rendu par frame sur le web à 60 Hz).

| ms | 24 fps | 25 fps | 30 fps | 60 fps |
|---|---|---|---|---|
| 50 | 1.2 | 1.25 | 1.5 | 3 |
| 100 | 2.4 | 2.5 | 3 | 6 |
| 150 | 3.6 | 3.75 | 4.5 | 9 |
| 200 | 4.8 | 5 | 6 | 12 |
| 250 | 6 | 6.25 | 7.5 | 15 |
| 300 | 7.2 | 7.5 | 9 | 18 |
| 400 | 9.6 | 10 | 12 | 24 |
| 500 | 12 | 12.5 | 15 | 30 |
| 1000 | 24 | 25 | 30 | 60 |

En AE/Lottie, arrondir aux frames entières : à 24 fps, un 300 ms UI devient 7 f (292 ms) ou 8 f (333 ms). Un stagger de 20 ms est **sous la frame** à 24/25/30 fps : minimum 1 f (≈ 33–42 ms). Livrer les Lottie UI à 60 fps si des staggers < 33 ms sont nécessaires [dérivé].

---

## 8. Patterns et effets nommés

Patterns de base (cascade, ripple, center burst, collapse to edges, lead-follow, shared-element handoff, sequential handoff, settle, typewriter rhythm, grid par axe) : `references/stagger-and-principles.md` §A. Effets signature : `references/effects.md`.

---

## 9. Anti-patterns

| Anti-pattern | Pourquoi c'est faux | Correction |
|---|---|---|
| Même durée partout (tout à 300 ms) | Un toggle et un plein écran n'ont pas la même distance ; le petit paraît mou, le grand brusque | Table 2.2 |
| Entrée et sortie symétriques | La sortie retarde l'action suivante | Sortie ≈ 0.65–0.87 × entrée, accelerate |
| Stagger `each` fixe sur liste de 40 éléments | 40 × 60 ms = 2.4 s d'attente | `amount` ≤ 0.5 s ou stagger viewport uniquement |
| Séquence sans overlap (`>` partout) | Temps morts dans chaque queue d'ease-out | `"<0.1"` ou overlap 25–40 % |
| `"-=0.5"` sur une timeline qui contient un tween long | Le décalage est relatif à la fin globale, pas au tween voisin | `"<"`/`">"` ou labels |
| `from: "random"` sur du texte ou du contenu à lire | Ordre de lecture détruit | start/center |
| Plusieurs points focaux qui bougent en même temps | L'œil ne sait pas où regarder (M1 : un seul focal) | Lead-follow |
| Anim > 400 ms qui bloque l'input | Dépasse Doherty | Interactif dès ~60 % de la timeline |
| Animer les raccourcis clavier | Répété des centaines de fois | Aucune anim |
| Stagger de 15 ms exporté en Lottie 24 fps | Sous la frame : tout part en même temps | 60 fps ou ≥ 1 f |

---

## 10. Accessibilité : reduced motion

Principe [src WCAG 2.3.3 AAA, MDN, Comeau] : toute anim déclenchée par interaction et non essentielle doit pouvoir être désactivée. Stratégie par défaut : **opt-in** (aucune anim hors `no-preference`), et remplacer le mouvement par un fondu court plutôt que par rien quand l'anim porte du sens.

En reduced motion, la chorégraphie devient [craft] : pas de translation/scale/parallax, `opacity` uniquement, durée ≤ 150 ms, **stagger supprimé** (tout apparaît ensemble), timelines sautées à leur état final.

```css
.item { opacity: 1; }
@media (prefers-reduced-motion: no-preference) {
  .item { animation: rise var(--dur-medium-2) var(--ease-emph-decelerate) both;
          animation-delay: calc(var(--i) * 50ms); }
}
@media (prefers-reduced-motion: reduce) {
  .item { animation: fade 120ms linear both; animation-delay: 0ms; }
}
@keyframes rise { from { opacity: 0; transform: translateY(16px); } }
@keyframes fade { from { opacity: 0; } }
```

```js
// GSAP [src gsap.matchMedia]
const mm = gsap.matchMedia();
mm.add({ ok: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
  ({ conditions: { reduce } }) => {
    gsap.from(".item", reduce
      ? { autoAlpha: 0, duration: 0.12 }
      : { y: 24, autoAlpha: 0, duration: 0.4, ease: "power3.out", stagger: { each: 0.05 } });
  });
```

```jsx
// Motion for React
import { useReducedMotion, stagger } from "motion/react";
const reduce = useReducedMotion();
const list = { show: { transition: { delayChildren: reduce ? 0 : stagger(0.06) } } };
const item = { hidden: { opacity: 0, y: reduce ? 0 : 16 }, show: { opacity: 1, y: 0,
               transition: { duration: reduce ? 0.12 : 0.3 } } };
```

Contenu auto > 5 s (loops, marquees, hero qui tourne) : bouton pause obligatoire même hors reduced motion [src WCAG 2.2.2].

---

## 11. Checklist avant livraison

1. Chaque durée justifiée par la table 2 (taille, plateforme, fréquence).
2. Sortie plus courte que l'entrée, courbes accelerate/decelerate respectées.
3. Étalement total du stagger ≤ durée unitaire, ou `amount` borné.
4. Un seul lead par beat ; followers relatifs (`<`) et plus courts.
5. Pas de temps mort entre beats (overlap), pas d'input bloqué > 400 ms.
6. Valeurs converties en frames entières si export AE/Lottie.
7. Reduced motion : opacity seule, sans stagger, ≤ 150 ms.

---

## Sources (consultées)

- Material Design 1 — Duration & easing : https://m1.material.io/motion/duration-easing.html
- Material Design 1 — Choreography : https://m1.material.io/motion/choreography.html
- Material Components Android — Motion (tokens M3) : https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md
- GSAP — Staggers : https://gsap.com/resources/getting-started/Staggers
- GSAP — Timeline (position parameter, labels, defaults) : https://gsap.com/docs/v3/GSAP/Timeline/
- GSAP — gsap.matchMedia() : https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/
- Motion — stagger() : https://motion.dev/docs/stagger
- Motion — React transitions (orchestration, defaults) : https://motion.dev/docs/react-transitions
- Nielsen Norman Group — Animation duration : https://www.nngroup.com/articles/animation-duration/
- Nielsen Norman Group — Response times, 3 limits : https://www.nngroup.com/articles/response-times-3-important-limits/
- Laws of UX — Doherty Threshold : https://lawsofux.com/doherty-threshold/
- Emil Kowalski — Great animations : https://emilkowal.ski/ui/great-animations
- MDN — prefers-reduced-motion : https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
- Josh W. Comeau — prefers-reduced-motion : https://www.joshwcomeau.com/react/prefers-reduced-motion/
- W3C — Understanding SC 2.3.3 : https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- W3C — Understanding SC 2.2.2 : https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
- IxDF — Disney's 12 principles in UI : https://ixdf.org/literature/article/ui-animation-how-to-apply-disney-s-12-principles-of-animation-to-ui-design
- Issara Willenskomer — UX in Motion Manifesto (12 principes) : https://uxmag.com/articles/creating-usability-with-motion-the-ux-in-motion-manifesto
- Apple WWDC18 — Designing Fluid Interfaces : https://developer.apple.com/videos/play/wwdc2018/803/
- Rauno Freiberg — Invisible details of interaction design : https://rauno.me/craft/interaction-design
- web.dev — Asymmetric animation timing : https://web.dev/articles/asymmetric-animation-timing
- Fluent UI — tokens de durée : https://raw.githubusercontent.com/microsoft/fluentui/master/packages/tokens/src/global/durations.ts
- Brian Lemay — Timing charts : https://brianlemay.com/Pages/animationschool/animation/lipsyncbook/timingcharts.html
- AnimSchool — Moving holds : https://blog.animschool.edu/?p=858
- Before & Afters — Spider-Verse, frame rates mixtes : https://beforesandafters.com/2023/06/17/the-across-the-spider-verse-spider-punk-character-hobie-was-animated-with-different-frame-rates-for-different-parts-of-his-own-body-and-accessories/
- Remotion — spring : https://www.remotion.dev/docs/spring
