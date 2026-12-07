# Catalogue de patterns — images, texte, transitions

Code Remotion 4 (React) + expressions After Effects. Les valeurs sont des points de départ d'atelier (convention) sauf mention « dérivé ». Courbes nommées : voir `motion-easing`. Durées/stagger : `motion-choreography`.

Constantes utilisées :
```ts
import {Easing} from 'remotion';
export const EXPO_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const IN_OUT   = Easing.bezier(0.76, 0, 0.24, 1);
export const SOFT     = Easing.bezier(0.33, 0, 0.67, 1);   // Ken Burns, dérives
```

---

## Images

### I1. Ken Burns
Voir SKILL.md §2. Variantes :
- **Push-in documentaire** : 1.00→1.08, 6–8 s, origin sur le sujet.
- **Pull-out révélation** : 1.12→1.00, 4–6 s, finir sur le cadre complet (dernier plan de séquence).
- **Pan latéral** (panorama) : scale fixe 1.10–1.15, tx de −(s−1)W/2 à +(s−1)W/2 (dérivé : course max sans bord vide). À 1.15 en 1920 : ±144 px.
Vitesse cible ≤ 1,5–2 % de scale par seconde (convention ; au-delà, l'œil voit un zoom, plus une respiration).

### I2. Parallax 2.5D depuis une photo
Préparation : 1) détourer le sujet (fg.png, alpha) ; 2) bouchage du fond derrière le sujet (content-aware fill / inpainting) → bg.png ; 3) optionnel : plan intermédiaire (mid.png). Sans bouchage, le déplacement relatif révèle un « trou fantôme » au bord du sujet.

Règle de profondeur (dérivé de la perspective) : déplacement apparent ∝ 1/distance. Si fg est 2–3× plus proche que bg, il bouge 2–3× plus.

```tsx
const Parallax25D: React.FC<{bg: string; fg: string; mid?: string}> = ({bg, fg, mid}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const p = interpolate(frame, [0, durationInFrames - 1], [0, 1], {extrapolateRight: 'clamp', easing: SOFT});
  const layer = (src: string, s0: number, s1: number, tx: number) => (
    <AbsoluteFill style={{transform: `translateX(${tx * p}px) scale(${s0 + (s1 - s0) * p})`}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {layer(bg, 1.04, 1.08, -20)}
      {mid && layer(mid, 1.02, 1.07, -35)}
      {layer(fg, 1.0, 1.08, -55)}
    </AbsoluteFill>
  );
};
```
Limites : 3–5 s par plan ; déplacement fg ≤ 3–5 % de la largeur (au-delà, bouchage et bords de détourage visibles). AE : mêmes calques en 3D + caméra 1 nœud qui avance de 100–300 px en Z, calques espacés en Z (bg plus loin, scale compensé pour remplir le cadre).

### I3. Mask reveal
```tsx
const p = interpolate(frame, [0, 16], [0, 1], {extrapolateRight: 'clamp', easing: IN_OUT});
// inset (rideau du bas vers le haut)
style={{clipPath: `inset(${(1 - p) * 100}% 0 0 0)`}}
// cercle depuis un point focal
style={{clipPath: `circle(${p * 150}% at 62% 40%)`}}
```
Ajouter un contre-mouvement de l'image dedans (scale 1.15→1.0 sur la même durée, cf. `motion-style-editorial`) : le reveal paraît plus « cinéma » qu'un simple masque. AE : masque rectangle animé (Mask Path) ou Track Matte avec un solide animé, expansion keyframée.

### I4. Split-screen
- 2 ou 3 panneaux, séparateur 4–8 px (1080p) en couleur de fond ou blanc.
- Entrées décalées 3–6 f, chaque panneau glisse depuis son bord (ou mask inset) en 12–18 f.
- Chaque panneau garde son propre Ken Burns lent (≤ 1.05), sinon l'écran est « mort ».
- 9:16 : split horizontal (haut/bas), jamais vertical (panneaux de 540 px trop étroits).

### I5. Photo stack / collage
- 3–8 photos, rotation aléatoire déterministe ±2–6° (seed par index, jamais `Math.random()` en Remotion : rendu non déterministe entre frames → utiliser `random(seed)` de `remotion`).
- Entrée de chaque carte : translateY 40→0 px + spring, stagger 4–6 f.
- Bord blanc 12–20 px (effet tirage), ombre `0 18px 40px rgba(0,0,0,.35)`.
```tsx
import {random, spring} from 'remotion';
const rot = (random(`rot-${i}`) * 2 - 1) * 5;
const s = spring({frame: frame - i * 5, fps, config: {damping: 14, stiffness: 120}});
style={{transform: `translateY(${(1 - s) * 40}px) rotate(${rot}deg) scale(${0.92 + 0.08 * s})`}}
```

### I6. Device mockup push-in
- Mockup = cadre PNG du device + screen recording dans un conteneur aux dimensions exactes de l'écran (ratio identique, sinon letterbox visible).
- Push-in : 1.00→1.15 en 1,5–3 s, IN_OUT ; ou entrée 0.90→1.00 + translateY 60→0 px, EXPO_OUT, 20–30 f.
- Légère rotation 3D (rotateY −12°→0, perspective 2000 px) pour du dynamisme ; voir figma 3D / `motion-transitions` pour la perspective.
- Le screen recording doit être capturé au fps de la comp (60 si scroll).

### I7. Cut-out pop
```tsx
const s = spring({frame, fps, config: {damping: 12, stiffness: 180, mass: 0.8}});
style={{
  transform: `scale(${0.6 + 0.4 * s})`,
  filter: `drop-shadow(0 ${12 * s}px ${24 * s}px rgba(0,0,0,${0.3 * s}))`,
}}
```
Ombre qui « grandit » avec le scale = l'objet se décolle du fond. Damping 12 donne un léger overshoot ; voir `motion-spring-physics`, `motion-style-elastic`. Contour blanc 6–10 px (sticker) seulement si le style l'assume.

### I8. Zoom-through
Plonger dans un détail de A pour arriver sur B.
- A : scale 1→4–8 sur 8–14 f, ease-in (accélère dans le détail), origin sur le détail.
- B : commence à scale 1.3–1.6 → 1.0 sur 10–14 f, ease-out.
- Recouvrement 2–4 f en crossfade + `CameraMotionBlur` shutterAngle 180–270.
- Source de A doit supporter le zoom ou finir dans une zone floue (le flou de mouvement masque l'upscale).

---

## Texte

### T1. Lower third (nom + fonction)
Timing 25 fps (convention broadcast) : barre verticale 6×96 px 0–12 f (scaleY 0→1, origin bas, EXPO_OUT) ; nom 6–18 f (mask par le bas, translateY 100 %→0) ; fonction 10–22 f ; hold 4–6 s ; sortie 8–10 f, tout ensemble, opacité + translateY 0→20 px.

```tsx
const LowerThird: React.FC<{name: string; role: string}> = ({name, role}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames, width, height} = useVideoConfig();
  const inP = (start: number, len = 12) =>
    interpolate(frame, [start, start + len], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EXPO_OUT});
  const out = interpolate(frame, [durationInFrames - 10, durationInFrames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: IN_OUT});
  const safeX = width * 0.05, safeY = height * 0.05;   // title safe 90 %
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', padding: `0 ${safeX}px ${safeY + height * 0.06}px`,
                          opacity: 1 - out, transform: `translateY(${out * 20}px)`}}>
      <div style={{width: 6, height: 96, background: '#E8FF3A', position: 'absolute', left: safeX,
                   bottom: safeY + height * 0.06, transform: `scaleY(${inP(0)})`, transformOrigin: 'bottom'}} />
      <div style={{paddingLeft: 24}}>
        <div style={{overflow: 'hidden'}}><div style={{fontSize: 52, fontWeight: 700, color: '#fff',
             transform: `translateY(${(1 - inP(6)) * 100}%)`}}>{name}</div></div>
        <div style={{overflow: 'hidden'}}><div style={{fontSize: 32, color: 'rgba(255,255,255,.85)',
             transform: `translateY(${(1 - inP(10)) * 100}%)`}}>{role}</div></div>
      </div>
    </AbsoluteFill>
  );
};
// <Sequence from={48} durationInFrames={5 * 25}><LowerThird .../></Sequence>
```
Taille : nom ≈ 4,5–5 % de la hauteur (≈ 48–54 px en 1080p), fonction ≈ 60 % du nom (convention). Exporter en ProRes 4444 si le monteur pose l'habillage lui-même.

AE (sortie automatique, calée sur outPoint du calque) :
```js
// Opacity
fadeIn = 12 * thisComp.frameDuration; fadeOut = 10 * thisComp.frameDuration;
Math.min(linear(time, inPoint, inPoint + fadeIn, 0, 100),
         linear(time, outPoint - fadeOut, outPoint, 100, 0))
```

### T2. Title card / carton
- Plein cadre, fond uni ou image floutée (gaussian 20–40 px) + scrim.
- Entrée 15–24 f, hold ≥ max(2 s, car/17 + 0,5 s), sortie par cut ou 8–12 f.
- Centre optique : baseline à ~45 % de la hauteur, pas 50 %.
- Animation lettre/ligne : `motion-kinetic-type`.

### T3. Callout / annotation avec leader line
Ordre : point d'ancrage (dot scale 0→1, 6–8 f) → ligne (draw 10–15 f) → label (8–12 f). Sortie inverse et plus rapide.
```tsx
// SVG plein cadre
const len = Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2);
const draw = interpolate(frame, [6, 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: IN_OUT});
<polyline points={`${x1},${y1} ${x2},${y2} ${x3},${y3}`} fill="none" stroke="#fff" strokeWidth={3}
          strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
```
Règles : ≤ 2 segments (1 coude), angles 0/45/90°, label côté où il y a de l'espace négatif, ligne avec contour sombre 1 px ou ombre si fond clair. Si l'objet pointé bouge : tracker (AE : Track Motion → Null, ancrage parenté au null ; Remotion : positions keyframées interpolées).
AE : Shape Layer > Trim Paths End 0→100 % en 12 f.

### T4. Captions mot à mot (karaoké)
Voir SKILL.md §3 pour le composant. Réglages :
- `combineTokensWithinMilliseconds` : 600–1200 ms → 1 à 4 mots/page (convention social). `breakOnSilenceAfterMilliseconds` (≥ 4.0.514) : nouvelle page sur silence, ex. 300.
- Police : sans-serif grasse, 64–80 px en 1080×1920 (≈ 3,5–4 % de la hauteur, convention), contour ou ombre forte.
- Mot actif : couleur d'accent ou pastille de fond `padding: 0 .15em; border-radius: .15em`. Pas de pop en scale au-delà de 1.05.
- Source des timestamps : transcription Whisper (`@remotion/install-whisper-cpp` / `@remotion/openai-whisper`) → `Caption[]`. Toujours relire (noms propres, chiffres).

### T5. Stat / number reveal
```tsx
const v = interpolate(frame, [0, 30], [0, 1], {extrapolateRight: 'clamp', easing: EXPO_OUT});
const n = Math.round(target * v);
<span style={{fontVariantNumeric: 'tabular-nums'}}>{n.toLocaleString('fr-FR')}</span><span style={{fontSize: '0.45em'}}> %</span>
```
- 20–40 f de comptage, EXPO_OUT (ralentit sur la valeur finale = l'œil s'y fixe).
- Valeur finale tenue ≥ 1,5 s. Source de la donnée en petit (≥ 24 px en 1080p).
- Odometer / rolling digits : `motion-kinetic-type`.
- AE : Slider Control + Source Text `Math.round(effect("Slider Control")("Slider")).toLocaleString()`.

---

## Transitions

### X1. Cut / J-cut / L-cut (Remotion)
```tsx
// Cut : séquences adjacentes
<Sequence from={0} durationInFrames={cut}><A /></Sequence>
<Sequence from={cut}><B /></Sequence>
// J-cut : le son de B commence 12 f avant l'image
<Sequence from={cut - 12}><Audio src={staticFile('b.wav')} /></Sequence>
// L-cut : le son de A continue 18 f sous B
<Sequence from={0} durationInFrames={cut + 18}><Audio src={staticFile('a.wav')} /></Sequence>
```
Fondre l'audio sur le chevauchement (volume via callback `volume={(f) => interpolate(...)}`) 6–12 f pour éviter le clic.

### X2. Match cut
Aligner au pixel : même position/taille de la forme commune sur la dernière frame de A et la première de B. AE : guides + onion skin manuel (calque A à 50 % sur B). Rien à animer : c'est un cut.

### X3. Crossfade / dip to black
```tsx
<TransitionSeries.Transition presentation={fade()} timing={linearTiming({durationInFrames: 15})} />
```
Dip to black : séquence noire de 0–4 f entre deux `fade()` de 10 f chacun (le noir est une Sequence `<AbsoluteFill style={{background:'#000'}}/>`). Dip to white : même chose, attention WCAG 2.3.1 si répété.

### X4. Wipe
`wipe({direction: 'from-left'})`, 10–18 f. Version « barre de couleur » : un solide de couleur marque traverse l'écran (translateX −100 %→100 %, IN_OUT, 14 f) et la coupe A→B a lieu au frame où il couvre tout l'écran (milieu) → `<TransitionSeries.Overlay durationInFrames={14}>` (≥ 4.0.415 ; ne raccourcit pas la timeline, ne peut pas être adjacent à une Transition).

### X5. Whip pan
- A : translateX 0→−W×1.5 sur 6–8 f, ease-in ; B : translateX +W×1.5→0 sur 6–8 f, ease-out ; cut au milieu.
- `CameraMotionBlur shutterAngle={270} samples={8}` autour des deux. Sans flou, c'est un saut.
- Variante caméra réelle : filmer le whip sur les deux plans et couper dans le flou.
```tsx
<TransitionSeries.Transition presentation={slide({direction: 'from-right'})}
  timing={linearTiming({durationInFrames: 8, easing: IN_OUT})} />
```
(envelopper le `TransitionSeries` ou la scène dans `CameraMotionBlur`.)

### X6. Zoom transition
A : scale 1→1.6 + blur radial (AE : CC Radial Fast Blur / Remotion : `filter: blur()` léger), 6 f, ease-in ; B : scale 0.7→1 ou 1.6→1, 6–8 f, ease-out. Voir aussi I8 zoom-through.

### X7. Mask / shape transition
Forme qui grossit depuis un point (cercle, logo) : `clipPath: circle(r% at x y)` sur B, r 0→150 %, 14–20 f, IN_OUT. Rayon final dérivé : pour couvrir un cadre depuis un point, r ≥ distance au coin le plus éloigné ; `circle(150%)` couvre tout depuis n'importe où en 16:9 (dans l'unité de référence `circle()` en % = √(W²+H²)/√2).
Forme de logo : AE track matte avec le logo vectoriel scalé ×20–40 ; sting complet → `motion-logo-reveal`.
