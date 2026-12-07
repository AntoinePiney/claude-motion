# claude-motion

Bibliothèque de skills Claude Code pour le motion design : courbes, ressorts, timing, typologies d'animation et styles. Chaque skill donne des valeurs vérifiées dans les docs (cubic-bezier, ms, paramètres de ressort, stagger), des patterns nommés, du code CSS / GSAP 3 / Motion for React / expressions After Effects et un fallback `prefers-reduced-motion`.

![motion-library](motion-library/cover.svg)

## Installation

```sh
git clone https://github.com/AntoinePiney/claude-motion.git
cp -R claude-motion/motion-* ~/.claude/skills/
```

Le skill `motion-library` sert de routeur : il indique quel skill charger selon la demande.

## Skills

Chaque skill contient des principes pro chiffrés, un catalogue d'effets signature nommés (`references/effects.md`), les valeurs vérifiées, le code et les sources.

### [motion-easing](motion-easing/SKILL.md)

![motion-easing](motion-easing/cover.svg)

Boîte à outils easing de niveau studio — catalogue cubic-bezier Penner (sine→back), tokens Material 3, Carbon productive/expressive, Fluent 2 (accelerate/decelerate min/mid/max), Open Props, Apple springs (duration/bounce), équivalences GSAP/Motion/CSS/Remotion, linear() pour spring/bounce, lecture des courbes (vitesse = dérivée), sculpt du speed graph After Effects (influence ↔ cubic-bezier), spacing charts 2D (halves, thirds, favoring), asymétrie fast attack / long tail. Effets signature : iOS sheet curve, snap in settle out, whip, expo zoom (expoScale), slow-mo pass-through, curve stitching / roving keyframes, overshoot calibré, asymmetric hover, eased steps on twos, anticipate, lagging curve. À utiliser dès qu'on choisit, conçoit, traduit ou débugge une courbe d'animation, un ease, un spring, une durée, ou qu'une anim "fait cheap / molle / robotique / template".

### [motion-spring-physics](motion-spring-physics/SKILL.md)

![motion-spring-physics](motion-spring-physics/cover.svg)

Physique des ressorts pour l'animation UI et vidéo — stiffness/damping/mass, damping ratio zeta, underdamped/critical/overdamped, conversion entre Apple (duration+bounce, response/dampingFraction), Motion/Framer Motion (stiffness, damping, mass, bounce, visualDuration), react-spring (tension/friction), Android SpringForce, Material 3 spring tokens, Figma, Remotion spring(). Principes WWDC18 Designing Fluid Interfaces (1:1 tracking, interruptibilité, projection du momentum, rubber-banding, seuil 10 pt), velocity handoff, inertia/decay (0.998/0.99), GSAP InertiaPlugin, approximation CSS linear(), expression After Effects d'overshoot. Effets signature : momentum tilt, toss to dismiss, PiP corner snap, discoverability nudge, spring number, flick carousel, elastic zoom, exponential damp, drop settle, spring trail. A utiliser dès qu'on parle de spring, ressort, bounce, overshoot, drag/swipe/fling, momentum, élastique, geste, "feel" physique ou conversion de paramètres entre outils.

### [motion-choreography](motion-choreography/SKILL.md)

![motion-choreography](motion-choreography/cover.svg)

Timing et chorégraphie d'animation UI/motion/vidéo — tables de durées par taille/distance/plateforme, tokens de durée Material 3 et Fluent 2, motion tokens (rôle × durée × courbe), asymétrie entrée/sortie selon qui attend, maths du stagger (each vs amount, from center/edges/grid), offset & delay comme signal de groupe, overlap et position parameter GSAP, hiérarchie lead-follow, relay sur l'arrivée perçue, principes UX in Motion (Willenskomer : parenting, cloning, obscuration, dimensionality, dolly & zoom) et 12 principes Disney traduits en UI, spacing/timing charts, holds et moving holds, on twos / frame rates mixtes, conversion ms/frames 24/25/30/60fps, seuils perceptifs (100ms, 400ms Doherty). Effets signature : grouped offset, delayed/inverse parenting, cloning and return to source, recede staging, relay, gap-close ripple, moving hold, mixed frame rates, depth offset, dolly vs zoom, timeline ramp. Utiliser dès qu'il faut choisir une durée, un délai, un stagger, séquencer plusieurs éléments, structurer une timeline GSAP/Motion/After Effects/Remotion ou corriger une anim "trop lente / molle / désordonnée".

### [motion-micro-interactions](motion-micro-interactions/SKILL.md)

![motion-micro-interactions](motion-micro-interactions/cover.svg)

Micro-interactions UI de niveau studio (button press, hover, toggle, checkbox draw, like burst, shake d'erreur, toast Sonner, tooltip delay, skeleton, pull-to-refresh, checkmark, compteur, copy-to-clipboard) et effets signature (magnetic button, tilt 3D spring + glare, spotlight border, text roll, morphing icon, Dynamic Island morph, gooey/metaball, cursor image reveal, hold-to-confirm, ripple, direction-aware hover) avec valeurs exactes (scale, ms, cubic-bezier, springs), règles craft Kowalski/Rauno, code CSS / GSAP 3 / Motion for React, fallback prefers-reduced-motion. À utiliser dès qu'on anime un état de composant, un feedback, un hover/active/focus/error/success, un curseur, ou qu'on revoit le "feel" d'une UI.

### [motion-transitions](motion-transitions/SKILL.md)

![motion-transitions](motion-transitions/cover.svg)

Typologie et specs exactes des transitions d'interface — container transform, shared axis X/Y/Z, fade through, fade (Material), FLIP, View Transitions API (same-document et cross-document @view-transition), shared element / morph via layoutId, modal/sheet/drawer enter-exit, route transitions Next.js/React avec AnimatePresence, list reorder, crossfade sans "dip", principes craft (origin-aware, exit court, geste + vélocité) et effets signature (circle reveal depuis le clic, blur bridging, page curtain, grid dissolve, staggered menu overlay, expandable card, tab indicator glide, morphing popover, Vaul drawer physics, iOS push parallax, photo zoom). Utiliser dès qu'on anime un changement d'état, de page, de vue, d'onglet, l'ouverture d'un modal/drawer, une carte qui s'agrandit, ou qu'on doit choisir entre deux patterns de transition.

### [motion-scroll](motion-scroll/SKILL.md)

![motion-scroll](motion-scroll/cover.svg)

Motion pilotée par le scroll — GSAP ScrollTrigger (scrub, pin, pinSpacing, start/end, snap, batch, containerAnimation horizontal), CSS scroll-driven animations (animation-timeline scroll()/view(), animation-range entry/exit/cover/contain), Lenis smooth scroll + intégration ScrollTrigger, parallax, reveal, scrollytelling, image sequence canvas, perf et reduced-motion, effets signature (sticky stacking cards, text fill on scroll, zoom-through hero, horizontal gallery + velocity skew, scroll velocity skew/blur, marquee directionnel, inner image parallax, clip-path expand, split reveal, smart header, perspective tilt-in, inertial columns). À utiliser dès qu'on parle de scroll animation, parallax, pin, scrub, horizontal scroll, smooth scroll, scrollytelling, reveal au scroll, effet Awwwards au scroll ou séquence d'images style Apple.

### [motion-kinetic-type](motion-kinetic-type/SKILL.md)

![motion-kinetic-type](motion-kinetic-type/cover.svg)

Kinetic typography / typo animée — split text (GSAP SplitText chars/words/lines, mask, autoSplit, aria), line mask reveal, char stagger, scramble/decode, typewriter, variable-font axis (wght/wdth/slnt), text on path, odometer/rolling words, blur-in, tracking, AE text animators (range/wiggly/expression selector). Effets signature : type as image, video in type (knockout), stretch rhythm scaleY, line flip rotateX, echo trail, word swap Flip, velocity skew, proximity weight, shine sweep, highlighter, sliced type, word cylinder, kinetic type grid, word punch-in. Use when animating titles, headlines, hero text, captions, manifesto/lyric videos, kinetic posters, or translating AE text animators to web code.

### [motion-loops-loaders](motion-loops-loaders/SKILL.md)

![motion-loops-loaders](motion-loops-loaders/cover.svg)

Loops, loaders et motion ambiante — math de boucle seamless (période, LCM des sous-boucles, loopOut cycle/pingpong/offset AE), spinner circulaire Material (1333 ms, arc 10°→270°, 1568 ms), progress determinate vs indeterminate, dot pulse avec déphasage 2πi/n, skeleton vs spinner (seuils 1 s / 10 s), wiggle/noise/sinus bouclés, breathing, Lottie markers/playSegments, export GIF/vidéo en boucle. À utiliser dès qu'on fait un loader, spinner, progress bar, skeleton, animation infinie, idle/ambient, background vivant, boucle GIF/MP4/Lottie ou qu'une boucle "saute". Effets signature : pendulum wave, Lissajous, symmetry tick, infinite zoom Droste, isometric conveyor, ripple field, blob morph, mesh gradient drift, conic border spin, noise gradient Remotion, orbit system, squash bounce, OKLCH hue cycle, morph cycle.

### [motion-logo-reveal](motion-logo-reveal/SKILL.md)

![motion-logo-reveal](motion-logo-reveal/cover.svg)

Logo reveal / brand sting / animation de logo (After Effects, Lottie/Bodymovin, SVG web) — typologies de reveal (stroke draw-on trim paths puis fill, mask wipe, build/assemble, morph depuis primitive, particle converge, slice/split, liquid fill, kinetic stamp), expressions AE (overshoot Ebberts, inertial bounce amp/freq/decay, valueAtTime, linear/ease), structure 3-5 s (anticipation, build, hit, settle, hold), sync son sur la frame d'impact, contraintes d'export Lottie par plateforme, équivalent stroke-dasharray / GSAP DrawSVG / Motion pathLength, définition de principes et tokens de brand motion. Effets signature : light sweep, counter zoom-through, logo as container, construction reveal, 3D extrude turn, sonic sync, audio-reactive mark, lens reveal, gooey merge, slot roll, iris out, mosaic resolve, pattern collapse, endframe/packshot. À utiliser dès qu'on anime un logo, un intro/outro de marque, un splash screen, un sting vidéo, un endframe, un système de brand motion ou qu'on exporte un logo animé en Lottie/SVG.

### [motion-style-editorial](motion-style-editorial/SKILL.md)

![motion-style-editorial](motion-style-editorial/cover.svg)

Système de motion éditorial / luxe / cinématique (maisons de mode, joaillerie, hôtellerie, agences premium, portfolios photo) — tokens de courbes expo/quart (cubic-bezier(0.16,1,0.3,1), cubic-bezier(0.76,0,0.24,1)), durées longues 900–1600 ms, mask reveal clip-path inset, image scale 1.15→1, titres ligne par ligne SplitText mask, crossfade, curseur suiveur lerp, smooth scroll Lenis, transitions de page "rideau", effets signature (shutter, split image, iris, letterbox 2.39:1, film grain, rack focus, breathing image, WebGL displacement hover, noise dissolve, trailer tracking). À utiliser dès qu'on demande un rendu "luxe", "premium", "éditorial", "magazine", "fashion", "cinématique", "générique de film", "Awwwards", "élégant/lent/posé", ou qu'une anim haut de gamme fait cheap.

### [motion-style-elastic](motion-style-elastic/SKILL.md)

![motion-style-elastic](motion-style-elastic/cover.svg)

Style motion élastique / cartoon / playful — squash & stretch à volume constant (scaleX = 1/scaleY), anticipation, overshoot back.out(1.7→3), elastic.out(amplitude, period), springs bouncy (damping ratio 0.3–0.5), smear frames (elongated inbetween, multiples), rubber hose, moving hold, pose-to-pose vs straight-ahead, timing charts en frames, follow-through et overlapping action (y compris sur l'UI chrome), arcs, jelly wobble (skew piloté par la vélocité), bounce-to-settle, rebond physique avec coefficient de restitution. Tokens, recettes jump/land/pop-in/wobble, code CSS linear() / GSAP 3 (CustomBounce, CustomWiggle) / Motion for React, expressions After Effects (overshoot, bounce-back). À utiliser pour mascottes, personnages, jeux, onboarding ludique, stickers, boutons "juicy", logos rebondissants, ou quand une anim doit paraître vivante/élastique sans devenir enfantine.

### [motion-style-glitch-digital](motion-style-glitch-digital/SKILL.md)

![motion-style-glitch-digital](motion-style-glitch-digital/cover.svg)

Style motion digital / glitch / brutalist / terminal — timing en paliers (steps(n), posterizeTime), hard cuts 0 ms, RGB split, slice displacement clip-path, scanlines, text scramble à charset, curseur qui clignote 530 ms, flicker irrégulier (GSAP RoughEase), datamosh, pixel sort, bitcrush/posterize, dithering Bayer, CRT barrel + scanline shader, VHS tracking, ASCII render, digital decay, terminal boot sequence, RGB split sur vélocité, shader GLSL RGB shift + bruit, recettes After Effects, et sécurité épilepsie WCAG 2.3.1 (max 3 flashs/s). À utiliser dès qu'on parle de glitch, effet terminal/CRT/VHS, cyberpunk, brutalisme web, décodage de texte, scramble, chromatic aberration, effet "bug" volontaire, ou qu'un glitch existant fait "bruit gratuit".

### [motion-style-swiss-kinetic](motion-style-swiss-kinetic/SKILL.md)

![motion-style-swiss-kinetic](motion-style-swiss-kinetic/cover.svg)

Style motion Swiss / Bauhaus / géométrique cinétique — mouvement contraint à une grille (snap au module), formes primaires, courbes inOut strictes, timing quantifié sur BPM (120 bpm = 500 ms, croches/doubles), staggers mathématiques (index, Manhattan, centre), rotations par 90°/45°, reveal par cellule, color block wipes, grid wipes, tile transitions, Truchet rotation systems, modular type, type fill stretch, Flip re-grid, constraint-based variation, generative grids, colour block cuts sans flicker, systèmes répétition/variation, kinetic poster loops. Recettes CSS, GSAP 3, Motion for React, p5.js, expressions After Effects (Math.round(value/grid)*grid, posterizeTime). Utiliser dès qu'on demande une anim "suisse", "Bauhaus", "International Typographic Style", "grid motion", "poster animé", "kinetic poster", "motion géométrique", "beat sync", "anim sur le tempo", ou qu'un motion doit paraître rigoureux, modulaire, typographique.

### [motion-video-script](motion-video-script/SKILL.md)

![motion-video-script](motion-video-script/cover.svg)

Du script à la vidéo animée — structure de script explainer/promo/social (hook 0-3 s, cold open, open loop, pattern interrupt, problème/solution/CTA, AIDA), calcul durée VO (130-160 wpm, 150 mots ≈ 60 s), découpage en scènes, pipeline studio script → styleframes → boardomatic → animatic, shot list / storyboard, grammaire de montage (Rule of Six de Murch, cut on action, règles des 30° et 180°, smash cut, match cut, J/L cut, montage on beat), texte à l'écran et sous-titres (BBC 160-180 wpm, Netflix 42 car./ligne, 17-20 cps, 20 frames min), sync motion sur la VO, sync musique (frames par beat = fps×60/bpm), sound design (whoosh pre-roll, riser, drop-out, ducking, LUFS −14/−16/−23), end cards, pacing TikTok/Reels/Shorts/YouTube/LinkedIn, workflows Remotion (Sequence, Series, TransitionSeries, Freeze, Audio, calculateMetadata) et After Effects (markers, Essential Graphics). À utiliser dès qu'on écrit un script vidéo, une voix off, un storyboard, une shot list, un animatic, qu'on choisit où couper, qu'on cale une anim sur une VO ou une musique, qu'on mixe une vidéo, ou qu'on monte une vidéo motion design pour un réseau social.

### [motion-video-compositing](motion-video-compositing/SKILL.md)

![motion-video-compositing](motion-video-compositing/cover.svg)

Compositing vidéo — faire apparaître images et textes à l'écran en montage/motion (Ken Burns chiffré, parallax 2.5D et depth map, mask reveal, split-screen, mockup push-in, lower thirds, callouts, sous-titres karaoké, stat reveal), effets signature (speed ramp / time remap, whip pan directional blur + smear, dolly zoom vertigo, camera shake avec decay, punch-in sur le beat, freeze-frame cut-out avec contour, rotoscope pop-out texte derrière le sujet, light leak / film burn, grain + halation, graphic match, echo trail, luma fade, frame-in-frame, spin transition), transitions de montage (cut, J/L cut, match cut, dip to black en frames), motion blur (shutter 180°/-90°), grade et typo vidéo (tailles min par résolution, 4:2:0), safe areas broadcast et 9:16 TikTok/Reels/Shorts, formats, fps, export H.264/H.265/ProRes et flags Remotion. À utiliser dès qu'on monte une vidéo Remotion ou After Effects, anime des photos ou des rushes, pose du texte sur de l'image, cherche un effet de transition ou de caméra, choisit des marges de sécurité, un bitrate ou un preset d'export.

## Covers

Une affiche animée par skill : aplats saturés, titre géant animé lettre par lettre, et une scène qui montre l'effet signature du skill avec de vraies courbes (expo, back, inOut, ressort en `linear()`, `steps()`) et des principes d'anim (anticipation, overshoot, follow-through, overlap, motion trail). Générées par `motion-library/tools/covers.mjs` à partir de `covers.json`.

```sh
node motion-library/tools/covers.mjs motion-library/tools/covers.json
```
