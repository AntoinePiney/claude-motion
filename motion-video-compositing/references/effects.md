# Effets signature — image, caméra, texture

Retour : [../SKILL.md](../SKILL.md). Effets de compositing nommés, reconnaissables, avec paramètres et code Remotion 4 / After Effects. Valeurs **[craft]** (conventions d'atelier) sauf mention **[src]** ou **[dérivé]** (calcul exact). Effets de montage et de narration (smash cut, cold open, drop-out, montage on beat) : `motion-video-script` > references/effects.md. Glitch, RGB split, datamosh : `motion-style-glitch-digital`.

Préambule commun :
```tsx
import {AbsoluteFill, Easing, Freeze, Img, interpolate, OffthreadVideo, Sequence, staticFile,
        useCurrentFrame, useVideoConfig} from 'remotion';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
```
Les filtres SVG (`filter: url(#id)`) s'appliquent aux éléments HTML dans Chrome, donc au rendu Remotion. Mettre `colorInterpolationFilters="sRGB"` sur chaque `<filter>` : par défaut les primitives calculent en linearRGB, ce qui décale les seuils et les cartes de déplacement. Ids uniques par instance (passer l'id en prop).

---

## 1. Speed ramp (time remapping)
**Rendu** : le plan ralentit fortement sur le moment clé puis accélère en sortie (1× → 25 % → 400 % → 1×).
**Quand** : sport, produit en action, transition énergique. **Éviter** : rushes 24/25/30 fps ralentis sous 50 % (saccades ou frames interpolées qui « fondent ») ; tourner en 60-120 fps pour les ralentis.
**Paramètres** : rampes de 6-12 f en ease in-out, plateau ralenti 12-30 f, pic rapide 4-10 f ; le pic de vitesse tombe sur un beat ou un whoosh.
```tsx
// d'après le snippet "accelerated video" de la doc Remotion [src]
const speed = (f: number) => interpolate(f, [0, 20, 28, 52, 58, 70], [1, 1, 0.25, 0.25, 4, 1],
  {...clamp, easing: Easing.inOut(Easing.quad)});
const sourceFrame = (f: number) => { let a = 0; for (let i = 0; i < f; i++) a += speed(i); return a; };

export const SpeedRamp: React.FC<{src: string}> = ({src}) => {
  const frame = useCurrentFrame();
  return (
    <Sequence from={frame}>
      <OffthreadVideo src={staticFile(src)} trimBefore={Math.round(sourceFrame(frame))}
                      playbackRate={speed(frame)} muted />
    </Sequence>
  );
};
```
Le cumul (`sourceFrame`) est obligatoire : chaque frame est rendue indépendamment, `playbackRate` seul ignore la vitesse des frames passées. Son : ne pas ramper l'audio de la source, poser un whoosh/impact.
```js
// AE : Layer > Time > Enable Time Remapping, puis expression sur Time Remap,
// pilotée par un Slider "Speed" (en %) keyframé avec des eases
var s = effect("Speed")("Slider"), fd = thisComp.frameDuration, t = 0;
for (var f = inPoint; f < time; f += fd) t += s.valueAtTime(f) / 100 * fd;
t
```
Ralentis AE : Frame Blending en Pixel Motion, ou effet Timewarp (Method Pixel Motion) pour plus de contrôle.

## 2. Whip pan avec directional blur + smear
**Rendu** : l'image file latéralement en 6-8 f, étirée et floutée dans l'axe, puis le plan suivant se pose.
**Quand** : même lieu / autre moment, énergie social. **Éviter** : enchaîné plus d'une fois toutes les ~15 s ; plans très contrastés (flash clair/sombre).
**Paramètres** : 6-8 f, ease in-out fort ; flou proportionnel à la vitesse (≈ 25 % du déplacement par frame, plafonné 120 px en 1080p) ; smear scaleX 1 → 1,3-1,6 au pic ; cut au pic de vitesse, dans le flou.
```tsx
// A et B côte à côte sur une "bande" de 2 largeurs, la bande glisse de -W
export const WhipPan: React.FC<{A: React.FC; B: React.FC; id?: string}> = ({A, B, id = 'whip'}) => {
  const frame = useCurrentFrame();
  const {width: W} = useVideoConfig();
  const pos = (f: number) => interpolate(f, [0, 8], [0, -W], {...clamp, easing: Easing.bezier(0.7, 0, 0.3, 1)});
  const x = pos(frame), v = Math.abs(x - pos(frame - 1));          // px par frame
  const blur = Math.min(120, v * 0.25), smear = 1 + (v / W) * 1.2;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={id} x="-20%" y="0" width="140%" height="100%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={`${blur} 0`} />
        </filter>
      </svg>
      <div style={{position: 'absolute', inset: 0, width: 2 * W, transform: `translateX(${x}px) scaleX(${smear})`,
                   transformOrigin: `${-x + W / 2}px 50%`, filter: blur > 0.5 ? `url(#${id})` : 'none'}}>
        <div style={{position: 'absolute', left: 0, width: W, height: '100%'}}><A /></div>
        <div style={{position: 'absolute', left: W, width: W, height: '100%'}}><B /></div>
      </div>
    </AbsoluteFill>
  );
};
```
```js
// AE : effet Directional Blur (Direction 90°) sur le calque/précomp qui bouge, Blur Length :
transform.position.speed * thisComp.frameDuration * 0.25
```

## 3. Dolly zoom (vertigo)
**Rendu** : le sujet garde sa taille, le fond s'étire ou s'écrase autour de lui ; malaise, révélation intérieure.
**Quand** : 1 fois par film, moment de bascule. **Éviter** : sans séparation sujet / fond (photo non détourée).
**Paramètres** : 1,5-3 s, ease in-out ; sujet à z = 0, fond à z = −D.
**Math [dérivé]** : en CSS, un plan à z = 0 a toujours une échelle apparente 1, un plan à −D a `perspective / (perspective + D)`. Animer `perspective` = dolly zoom exact. Scale du fond pour remplir le cadre au pire cas : `(pMin + D) / pMin`.
```tsx
export const DollyZoom: React.FC<{bg: string; fg: string}> = ({bg, fg}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const pMax = 1500, pMin = 500, D = 1000;
  const persp = interpolate(frame, [0, durationInFrames - 1], [pMax, pMin], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const fill = (pMin + D) / pMin;                     // 3 : le fond apparaît à 1,8 puis 1,0
  return (
    <AbsoluteFill style={{perspective: `${persp}px`, perspectiveOrigin: '50% 45%', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translateZ(${-D}px) scale(${fill})`}}>
        <Img src={staticFile(bg)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <AbsoluteFill><Img src={staticFile(fg)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></AbsoluteFill>
    </AbsoluteFill>
  );
};
```
Source du fond ≥ 1,8× la résolution de sortie (échelle apparente max au départ). Inverser `pMax`/`pMin` = le fond « fonce » vers le sujet.
```js
// AE : caméra 1 nœud qui avance en Z (keyframes), sur Zoom :
// la taille apparente d'un calque = zoom / distance ; on garde le ratio constant
var subj = thisComp.layer("SUJET");
var d  = length(transform.position, subj.toWorld(subj.anchorPoint));
var d0 = length(transform.position.valueAtTime(inPoint), subj.toWorld(subj.anchorPoint, inPoint));
value * d / d0
```

## 4. Camera shake avec decay
**Rendu** : secousse forte sur l'impact qui s'éteint en 0,5 s ; pas un tremblement permanent.
**Quand** : impact, drop, hit de logo, chiffre qui tombe. **Éviter** : `wiggle()` permanent (lit comme une erreur de stabilisation), sur du texte à lire.
**Paramètres** : amplitude 12-30 px en 1080p (rotation ≤ 1°), fréquence 8-12 Hz, enveloppe `exp(−t/τ)` avec τ = 4-8 f (95 % éteint à 3τ = 12-24 f) ; overscale `1 + 2·amp/W` pour ne jamais montrer de bord.
```tsx
import {noise2D} from '@remotion/noise';                // renvoie −1..1 [src]
export const useShake = (hitF: number, amp = 24, tauF = 6, hz = 10) => {
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const t = frame - hitF;
  if (t < 0) return {transform: 'none'};
  const e = amp * Math.exp(-t / tauF), u = (t / fps) * hz;
  const x = noise2D('sx', u, 0) * e, y = noise2D('sy', u, 0) * e * 0.7, r = noise2D('sr', u, 0) * e * 0.03;
  return {transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${1 + (2 * amp) / width})`};
};
```
```js
// AE : Position d'un Null parent de la caméra (ou de la précomp), marker de comp "HIT"
var h = thisComp.marker.key("HIT").time, t = time - h;
var amp = 24, tau = 6 * thisComp.frameDuration, hz = 10;
var e = (t < 0) ? 0 : amp * Math.exp(-t / tau);
add(value, [noise(t * hz) * e, noise(t * hz + 50) * e * 0.7]);
```
Caméra « à l'épaule » continue : même code sans enveloppe, 0,5-2 Hz, 2-6 px.

## 5. Punch-in (zoom bump) sur le beat
**Rendu** : le cadre « saute » de 8-15 % sur un temps fort, soit en cut sec, soit en bump qui retombe.
**Quand** : talking head, montage musical, emphase d'un mot. **Éviter** : plus d'un bump par mesure ; sur un plan déjà en Ken Burns.
**Paramètres** : cut sec 1,00 → 1,12-1,20 (tenu jusqu'à la coupe suivante) ; ou bump 1,00 → 1,08 → 1,00 en décroissance exponentielle τ = 3 f. Origin sur les yeux / le sujet.
```tsx
const t = frame - beatF;
const s = t < 0 ? 1 : 1 + 0.08 * Math.exp(-t / 3);
<AbsoluteFill style={{transform: `scale(${s})`, transformOrigin: '50% 38%'}}><Plate /></AbsoluteFill>
```

## 6. Freeze-frame cut-out avec contour
**Rendu** : l'image se fige, le fond s'assombrit et se désature, le sujet détouré se décolle avec un contour blanc et une étiquette.
**Quand** : présentation de personnage, « record scratch », tuto (« ce bouton-là »). **Éviter** : sujet flou de mouvement à la frame choisie.
**Paramètres** : freeze sur la frame la plus nette et expressive ; fond brightness 0,45 saturate 0 en 6 f ; sujet scale 1 → 1,06 spring (damping 14) ; contour 8-12 px en 1080p ; tenue 1,5-3 s.
```tsx
// matte.png = sujet détouré à la frame F (AE Roto Brush ou outil de détourage), même cadrage
const k = interpolate(frame, [F, F + 6], [0, 1], clamp);
<Freeze frame={F} active={(f) => f >= F}>
  <AbsoluteFill style={{filter: `brightness(${1 - 0.55 * k}) saturate(${1 - k})`}}><OffthreadVideo src={staticFile('plate.mp4')} /></AbsoluteFill>
</Freeze>
<svg width={0} height={0} style={{position: 'absolute'}}>
  <filter id="stroke" colorInterpolationFilters="sRGB">
    <feMorphology in="SourceAlpha" operator="dilate" radius="10" result="d" />
    <feFlood floodColor="#fff" /><feComposite in2="d" operator="in" result="s" />
    <feMerge><feMergeNode in="s" /><feMergeNode in="SourceGraphic" /></feMerge>
  </filter>
</svg>
{frame >= F && <Img src={staticFile('matte.png')} style={{position: 'absolute', inset: 0, filter: 'url(#stroke)',
  transform: `scale(${1 + 0.06 * k})`, transformOrigin: '50% 60%'}} />}
```
AE : Freeze Frame (Layer > Time), duplicata détouré au-dessus, Layer Styles > Stroke (Position Outside) 10 px.

## 7. Rotoscope pop-out (texte derrière le sujet)
**Rendu** : un grand titre est posé **entre** le fond et le sujet ; le sujet passe devant les lettres, ou sort du cadre d'une carte.
**Quand** : titre d'ouverture, portrait, produit. **Éviter** : détourage approximatif (cheveux, flou de mouvement) sur un plan long.
**Paramètres** : 3 couches synchronisées : plate → titre → sujet détouré (vidéo avec alpha : ProRes 4444 ou WebM VP9 alpha). Même fps, même `trimBefore`. Titre ≥ 25 % de la hauteur pour que le chevauchement se lise.
```tsx
<AbsoluteFill>
  <OffthreadVideo src={staticFile('plate.mp4')} />
  <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}><h1 style={{fontSize: 320}}>ATLAS</h1></AbsoluteFill>
  <OffthreadVideo src={staticFile('subject-alpha.webm')} transparent />
</AbsoluteFill>
```
Variante « sortie de cadre » : appliquer `clipPath: inset(...)` (la carte) à la plate seulement ; le sujet, non clippé, déborde. AE : Roto Brush sur un duplicata de la plate, placé au-dessus du titre ; Refine Edge pour les cheveux.

## 8. Parallax 2.5D par depth map
**Rendu** : une photo unique gagne une profondeur continue (pas 2-3 plans découpés) ; la caméra semble glisser.
**Quand** : archive, photo produit, couverture éditoriale. **Éviter** : déplacement > 3-4 % de la largeur (étirements visibles aux bords de profondeur).
**Paramètres** : depth map en niveaux de gris, blanc = proche (générée par un modèle d'estimation de profondeur monoculaire puis retouchée : flou 2-4 px pour adoucir les ruptures). Déplacement horizontal −40 → +40 px en 1080p sur 3-5 s, image overscalée 1,05.
**Math [src SVG]** : `feDisplacementMap` déplace chaque pixel de `scale × (C − 0,5)` ; proche et lointain bougent en sens opposés autour de la profondeur moyenne.
```tsx
export const DepthParallax: React.FC<{img: string; depth: string; id?: string}> = ({img, depth, id = 'dp'}) => {
  const frame = useCurrentFrame();
  const {durationInFrames, width, height} = useVideoConfig();
  const s = interpolate(frame, [0, durationInFrames - 1], [-40, 40], {...clamp, easing: Easing.inOut(Easing.sin)});
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feImage href={staticFile(depth)} x="0" y="0" width={width} height={height} preserveAspectRatio="none" result="d" />
          {/* G forcé à 0,5 = aucun déplacement vertical */}
          <feColorMatrix in="d" type="matrix" values="1 0 0 0 0  0 0 0 0 0.5  0 0 0 0 0  0 0 0 0 1" result="m" />
          <feDisplacementMap in="SourceGraphic" in2="m" scale={s} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <Img src={staticFile(img)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: `url(#${id})`, transform: 'scale(1.05)'}} />
    </AbsoluteFill>
  );
};
```
AE : effet Displacement Map, Displacement Map Layer = précomp de la depth map, Use For Horizontal Displacement = Luminance, Max Horizontal Displacement keyframé −20 → 20, vertical 0. Pour de vrais déplacements de caméra (orbite), passer en 3D (Blender, mesh déplacé par la depth map).

## 9. Light leak / film burn
**Rendu** : une fuite de lumière orange/magenta balaie le cadre ; la coupe se cache sous le pic de luminosité.
**Quand** : brand lifestyle, mariage, souvenirs, transition chaude. **Éviter** : corporate tech ; enchaînement rapide (c'est un flash : WCAG 2.3.1, ≤ 3 par seconde, en pratique ≤ 1 toutes les 5 s).
**Paramètres** : 20-40 f, pic au milieu = frame du cut ; blend Screen ou Add ; teinte cohérente avec le grade.
```tsx
import {LightLeak} from '@remotion/light-leaks';   // ≥ 4.0.415, révèle sur la 1re moitié, se retire sur la 2de [src]
<Sequence from={cutF}><SceneB /></Sequence>
<LightLeak from={cutF - 15} durationInFrames={30} seed={3} hueShift={20} />
```
`@remotion/light-leaks` ne sera plus publié à partir de Remotion 5 ; équivalent `lightLeak({seed, hueShift, progress})` de `@remotion/effects/light-leak` (≥ 4.0.500) appliqué via `effects` sur `<CanvasImage>` **[src]**. AE : stock de light leak au-dessus de la coupe, mode Screen, 70-100 % ; film burn = stock plus saturé et plus long (12-24 f de plein feu), cut caché sous le blanc.

## 10. Film grain + halation
**Rendu** : grain organique qui vit à chaque frame, halo rouge-orangé autour des hautes lumières (pellicule sans couche anti-halo).
**Quand** : unifier des sources hétérogènes (3D + photo + screen), look cinéma, et masquer le banding des dégradés. **Éviter** : grain figé (lit comme une texture sale) ; grain > 10 % (la recompression plateforme le transforme en bouillie).
**Paramètres** : grain 4-8 % d'opacité, overlay, seed nouvelle à chaque frame (ou toutes les 2 frames pour un look 12 i/s) ; halation : seuil ≈ 75 % de luminance, flou 10-20 px, teinte rouge.
```tsx
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.06}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{mixBlendMode: 'overlay', opacity, pointerEvents: 'none'}}>
      <svg width="100%" height="100%">
        <filter id="grain" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={frame} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};
// Halation : à appliquer sur le conteneur de la plate (rendu plus lent)
<filter id="halation" colorInterpolationFilters="sRGB">
  <feComponentTransfer in="SourceGraphic" result="hi">
    <feFuncR type="linear" slope="4" intercept="-3" /><feFuncG type="linear" slope="4" intercept="-3" /><feFuncB type="linear" slope="4" intercept="-3" />
  </feComponentTransfer>
  <feGaussianBlur in="hi" stdDeviation="14" result="b" />
  <feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 0.3 0 0 0  0 0 0.15 0 0  0 0 0 1 0" result="red" />
  <feBlend in="red" in2="SourceGraphic" mode="screen" />
</filter>
```
AE : Add Grain / Match Grain (prend le grain d'un rush réel) ; halation = duplicata, Levels (input black ≈ 190), Fast Box Blur 15, teinte rouge, mode Screen.

## 11. Graphic match transition
**Rendu** : une forme de A (cercle d'une tasse, rectangle d'écran) devient exactement une forme de B (logo, carte UI) ; le cut disparaît dans la continuité géométrique.
**Quand** : passage réel → interface, produit → logo. **Éviter** : formes dont le ratio diffère de > 30 % (la déformation se voit).
**Paramètres** : relever la bbox de la forme sur la dernière frame de A et dans B ; dans B, l'élément part de la géométrie de A et rejoint la sienne en 10-16 f, expo-out ; couleur interpolée sur la même durée.
```tsx
type Box = {x: number; y: number; w: number; h: number};
const flip = (a: Box, b: Box) => ({tx: a.x - b.x, ty: a.y - b.y, sx: a.w / b.w, sy: a.h / b.h});
// dans la scène B (frame 0 = cut)
const d = flip(boxA, boxB);
const p = interpolate(frame, [0, 14], [1, 0], {...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1)});
<div style={{position: 'absolute', left: boxB.x, top: boxB.y, width: boxB.w, height: boxB.h, transformOrigin: '0 0',
  transform: `translate(${d.tx * p}px, ${d.ty * p}px) scale(${1 + (d.sx - 1) * p}, ${1 + (d.sy - 1) * p})`}} />
```
AE : calque A à 50 % sur B (onion skin) pour aligner, puis keyframes Position/Scale de B depuis la bbox de A.

## 12. Echo / time trail
**Rendu** : l'objet laisse 3-6 copies de lui-même décroissantes derrière lui ; vitesse rendue graphique.
**Quand** : danse, sport, objet produit en rotation, style années 90 assumé. **Éviter** : sur fond détaillé (les échos se mélangent au décor) ; objets sans alpha.
**Paramètres** : 4-6 échos, écart 1-2 f, intensité × 0,5-0,7 par écho.
```tsx
const ECHOES = 5, GAP = 2;
<>
  {Array.from({length: ECHOES}, (_, i) => ECHOES - i).map((k) => (
    <Freeze key={k} frame={Math.max(0, frame - k * GAP)}>
      <AbsoluteFill style={{opacity: 0.6 * Math.pow(0.65, k - 1)}}><Subject /></AbsoluteFill>
    </Freeze>
  ))}
  <Subject />
</>
```
AE : effet Echo, Echo Time = −1 frame (−0,033 s à 30 fps), Number of Echoes 4-8, Starting Intensity 1, Decay 0,6, Echo Operator Composite In Back.

## 13. Luma fade / gradient wipe
**Rendu** : B apparaît à travers A en suivant une carte de luminance (encre, nuage, radial doux) au lieu d'un fondu uniforme.
**Quand** : ellipse douce mais plus « designée » qu'un crossfade ; transition organique. **Éviter** : carte sans rapport avec le contenu (texture gratuite).
**Paramètres** : 14-24 f, softness 10-30 %, carte de luminance plein cadre (les zones sombres basculent d'abord).
```tsx
// Remotion : version radiale douce via mask-image sur B
const r = interpolate(frame, [0, 18], [0, 120], {...clamp, easing: Easing.bezier(0.76, 0, 0.24, 1)});
<AbsoluteFill style={{maskImage: `radial-gradient(circle at 60% 40%, #000 ${r}%, transparent ${r + 15}%)`}}><SceneB /></AbsoluteFill>
```
AE : effet Gradient Wipe sur A, Transition Completion 0 → 100 % (keyframes ease), Transition Softness 20 %, Gradient Layer = précomp de la carte (masquée hors champ), Gradient Placement « Stretch Gradient to Fit ».

## 14. Zoom-out reveal (frame-in-frame)
**Rendu** : le plan plein cadre recule et se révèle être l'écran d'un téléphone, une affiche, une fenêtre dans le plan suivant.
**Quand** : passer du contenu au contexte (« voilà ce que voit l'utilisateur »), fin de démo. **Éviter** : si l'écran de B est en perspective forte (passer par un corner pin AE).
**Math [dérivé]** : écran de B = rectangle (sx, sy, sw, sh). Scale initiale de toute la scène B = `W / sw`, origin au centre de l'écran ; A est rendu dans l'écran.
```tsx
const p = interpolate(frame, [0, 30], [0, 1], {...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1)});
const s0 = width / scr.w, s = s0 + (1 - s0) * p;
<AbsoluteFill style={{transform: `scale(${s})`, transformOrigin: `${scr.x + scr.w / 2}px ${scr.y + scr.h / 2}px`}}>
  <SceneBBackground />
  <div style={{position: 'absolute', left: scr.x, top: scr.y, width: scr.w, height: scr.h, overflow: 'hidden'}}><SceneA /></div>
</AbsoluteFill>
```
Ratio de l'écran = ratio de A, sinon A est recadré. La résolution de B doit supporter la scale initiale ou B entre floutée/sombre au départ.

## 15. Spin transition (rotation dans le flou)
**Rendu** : A tourne de 90-180° en accélérant, le cut se cache dans le flou de rotation, B termine la rotation en freinant.
**Quand** : social énergique, changement de sujet. **Éviter** : plus d'une par vidéo ; texte à lire autour du cut.
**Paramètres** : 6 f ease-in sur A (0 → 90°), 6 f ease-out sur B (−90 → 0°), motion blur shutter 270-360°. Overscale pour ne jamais voir les coins.
**Math [dérivé]** : scale de couverture d'un cadre W×H tourné de θ = `max((W|sinθ| + H|cosθ|)/H, (W|cosθ| + H|sinθ|)/W)` ; en 16:9 le pire cas vaut √(W²+H²)/H ≈ 2,04.
```tsx
import {CameraMotionBlur} from '@remotion/motion-blur';
const cover = (deg: number, W: number, H: number) => {
  const t = (deg * Math.PI) / 180, s = Math.abs(Math.sin(t)), c = Math.abs(Math.cos(t));
  return Math.max((W * s + H * c) / H, (W * c + H * s) / W);
};
const a = interpolate(frame, [0, 6], [0, 90], {...clamp, easing: Easing.in(Easing.cubic)});
<CameraMotionBlur shutterAngle={300} samples={8}>
  <AbsoluteFill style={{transform: `rotate(${a}deg) scale(${cover(a, width, height)})`}}><SceneA /></AbsoluteFill>
</CameraMotionBlur>
```
AE : précomps A et B, Rotation keyframée + effet Radial Blur (Type Spin) dont l'amount suit la vitesse de rotation, ou motion blur de comp à 360°.
