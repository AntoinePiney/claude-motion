---
name: motion-library
description: Index et routeur de la bibliothèque de skills motion design (easing, vidéo motion depuis un script, ressorts, chorégraphie, micro-interactions, transitions, scroll, typo animée, loops/loaders, logo reveal, styles éditorial, élastique, glitch, suisse). À utiliser quand une demande touche à l'animation sans viser un skill précis, pour choisir le bon skill ou en combiner plusieurs, ou pour régénérer les covers de la bibliothèque.
---

![cover](cover.svg)

# Bibliothèque motion

15 skills, chacun avec ses valeurs vérifiées dans les docs (cubic-bezier, ms, paramètres de ressort, stagger), une typologie nommée, du code (CSS, GSAP 3, Motion for React, expressions After Effects) et un fallback `prefers-reduced-motion`.

## Router

| Question posée | Skill |
|---|---|
| Quelle courbe ? Traduire un ease entre AE, CSS, GSAP et Motion | `motion-easing` |
| Ressort, bounce, drag, fling, momentum, rubber-band | `motion-spring-physics` |
| Durée, délai, stagger, ordre d'entrée, structure de timeline | `motion-choreography` |
| État de composant : press, hover, toggle, erreur, succès, toast | `motion-micro-interactions` |
| Changement de vue, de page ou de modal, shared element, FLIP | `motion-transitions` |
| Animation pilotée par le scroll, pin, scrub, parallax, Lenis | `motion-scroll` |
| Titre ou texte animé, SplitText, scramble, variable fonts | `motion-kinetic-type` |
| Loader, spinner, skeleton, boucle infinie, ambient | `motion-loops-loaders` |
| Animation de logo, sting, splash screen, export Lottie | `motion-logo-reveal` |
| Vidéo à partir d'un script : storyboard, durée des scènes, synchro voix off et sous-titres | `motion-video-script` |
| Vidéo : apparition des images et du texte, transitions entre scènes, safe zones, formats, export | `motion-video-compositing` |

## Styles (à combiner avec une typologie)

| Style | Signature | Skill |
|---|---|---|
| Éditorial, luxe, cinématique | `cubic-bezier(0.16,1,0.3,1)`, 900 à 1600 ms, mask reveal | `motion-style-editorial` |
| Élastique, cartoon | squash & stretch, `back.out(1.7)`, ζ 0.3 à 0.5 | `motion-style-elastic` |
| Glitch, digital, terminal | `steps(n)`, hard cuts, RGB split, max 3 flashs/s | `motion-style-glitch-digital` |
| Suisse, Bauhaus, grille | `cubic-bezier(0.76,0,0.24,1)`, snap à la grille, 120 bpm = 500 ms | `motion-style-swiss-kinetic` |

## Méthode
1. Identifier la typologie (quoi bouge, pourquoi) puis le style (comment ça doit se sentir).
2. Charger le skill de typologie et le skill de style. Les tokens du style (courbe, durée, stagger) priment sur les valeurs par défaut de la typologie.
3. Pour le timing, `motion-choreography`. Pour une courbe sur mesure, `motion-easing` ou `motion-spring-physics`.
4. Toujours livrer la variante reduced-motion.

## Covers
Chaque skill a une `cover.svg` calculée par `tools/covers.mjs` à partir de `tools/covers.json`. La courbe tracée, les points par frame à 24 fps et l'animation CSS utilisent le vrai cubic-bezier, le vrai ressort (rendu en `linear()`) ou les vrais `steps()`. Pour régénérer : `node ~/.claude/skills/motion-library/tools/covers.mjs ~/.claude/skills/motion-library/tools/covers.json`.
