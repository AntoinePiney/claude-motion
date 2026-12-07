---
name: motion-video-compositing
description: Compositing vidéo — faire apparaître images et textes à l'écran en montage/motion (Ken Burns chiffré, parallax 2.5D et depth map, mask reveal, split-screen, mockup push-in, lower thirds, callouts, sous-titres karaoké, stat reveal), effets signature (speed ramp / time remap, whip pan directional blur + smear, dolly zoom vertigo, camera shake avec decay, punch-in sur le beat, freeze-frame cut-out avec contour, rotoscope pop-out texte derrière le sujet, light leak / film burn, grain + halation, graphic match, echo trail, luma fade, frame-in-frame, spin transition), transitions de montage (cut, J/L cut, match cut, dip to black en frames), motion blur (shutter 180°/-90°), grade et typo vidéo (tailles min par résolution, 4:2:0), safe areas broadcast et 9:16 TikTok/Reels/Shorts, formats, fps, export H.264/H.265/ProRes et flags Remotion. À utiliser dès qu'on monte une vidéo Remotion ou After Effects, anime des photos ou des rushes, pose du texte sur de l'image, cherche un effet de transition ou de caméra, choisit des marges de sécurité, un bitrate ou un preset d'export.
---

![cover](cover.svg)

# Motion — Video Compositing

Une vidéo n'est pas une page web : le spectateur ne contrôle ni le rythme ni la pause, l'interface de la plateforme recouvre l'image, et le fichier est recompressé à l'arrivée. Tout choix ici se juge sur trois critères : **lisible au premier passage, hors des zones d'UI, et intact après recompression**.

Catalogues détaillés :
- [references/patterns.md](references/patterns.md) — typologie complète image / texte / transitions avec code par pattern.
- [references/delivery-specs.md](references/delivery-specs.md) — formats, fps, safe zones en pixels, bitrates, presets d'export par plateforme.
- [references/effects.md](references/effects.md) — effets signature nommés (speed ramp, whip pan, dolly zoom, shake, roto pop-out, depth map, light leak, grain…) avec paramètres et code.

Skills voisins (ne pas dupliquer) : script, VO, storyboard, pacing → `motion-video-script` ; courbes → `motion-easing` ; durées/stagger → `motion-choreography` ; animation de titres lettre à lettre → `motion-kinetic-type` ; sting de marque → `motion-logo-reveal` ; transitions d'UI (pas de montage) → `motion-transitions` ; looks → `motion-style-editorial`, `motion-style-glitch-digital`, `motion-style-swiss-kinetic`, `motion-style-elastic`.

---

## 0. Principes pro

Chaque règle : valeur, puis pourquoi. **[craft]** sauf mention.

1. **Un plan = un mouvement dominant.** Si la caméra bouge (Ken Burns, push-in), les éléments internes bougent peu (≤ 1/3 de l'amplitude), et inversement. *Pourquoi* : deux mouvements de même amplitude se disputent l'eye-trace ; l'image paraît « flotter ».
2. **La caméra a une masse.** Jamais de départ ou d'arrêt linéaire sur une caméra : ease in/out ≥ 8 f à 25-30 fps, ou dérive continue sans arrêt. Shake = impulsion qui décroît (τ 4-8 f), jamais un `wiggle()` permanent. *Pourquoi* : une vraie caméra (opérateur, dolly) a de l'inertie ; un démarrage sec trahit le keyframe.
3. **Profondeur par indices, pas seulement par vitesse.** Plan lointain = moins de contraste, saturation −10-30 %, légèrement plus clair et teinté couleur d'ambiance ; plan proche = net, contrasté. Défocus (blur 2-8 px) sur le plan non lu. *Pourquoi* : la perspective atmosphérique et la mise au point sont lues avant le parallax.
4. **Intégrer, puis animer.** Un élément détouré posé sur un nouveau fond reçoit : ombre dans la direction de la lumière du plan, light wrap (bord de 5-15 px teinté par le fond flouté), même grain que la plate, même niveau de noir. *Pourquoi* : un cut-out sans ces 4 éléments lit comme un collage, quel que soit l'easing.
5. **Grain commun sur tout le film.** Une couche de grain 4-8 % au-dessus de toutes les sources (3D, photo, screen recording, vidéo). *Pourquoi* : unifie des textures hétérogènes et casse le banding des dégradés avant recompression (effects.md §10).
6. **Grade : une référence, un espace.** Choisir une styleframe « hero » comme référence et ajuster chaque plan sur elle (noirs, blancs, teinte des peaux, saturation) en vérifiant waveform et vectorscope, pas à l'œil sur un écran non calibré. Vidéo SDR = Rec.709 ; en AE, régler la Working Space du projet ; en Remotion, `--color-space=bt709` (défaut `default`, `bt709` par défaut à partir de Remotion 5) **[src]**. *Pourquoi* : sans espace explicite, le même rendu sort plus terne ou plus contrasté selon le lecteur.
7. **Typo vidéo : tailles plancher.** Dérivé de la hauteur de ligne BBC (7-8 % de la hauteur en 16:9) **[dérivé]** et conventions broadcast **[craft]** :

| Élément | 1920×1080 | 1080×1920 (9:16) | 3840×2160 |
|---|---|---|---|
| Titre / carton | ≥ 80 px | ≥ 88 px | ≥ 160 px |
| Corps, captions | 48-60 px | 64-80 px | 96-120 px |
| Lower third (nom / fonction) | 48-54 / 30-34 px | 56-64 / 36-40 px | ×2 du 1080p |
| Mentions, sources, légal | ≥ 24-28 px | ≥ 32 px | ≥ 48 px |
| Filets, traits | ≥ 2 px | ≥ 3 px | ≥ 4 px |

   *Pourquoi* : 1 px de trait scintille dès qu'il bouge en subpixel ; le 4:2:0 divise la résolution couleur par deux, un petit texte rouge sur bleu bave. Graisse ≥ regular (pas de light/thin sous 48 px), tracking +1 à +3 % sur le petit texte.
8. **Ne jamais mélanger les cadences.** Composer au fps des rushes (25 en Europe, 30 pour du social pur, 24 pour un look cinéma, 60 pour screen recording / scroll). `frames = round(s × fps)`. *Pourquoi* : 30 fps sur rushes 25 = une frame dupliquée toutes les 5, judder visible sur les panoramiques.
9. **Le motion blur suit la vitesse, pas le style.** Shutter 180° par défaut ; rien sous ~1 % de la largeur par frame ; 270-360° sur les whips et spins (§5). *Pourquoi* : le flou est ce qui rend un mouvement rapide continu à 25-30 fps ; sur du lent il ne fait qu'ajouter du temps de rendu.
10. **Chaque effet se cache derrière un événement.** Le cut d'un whip, d'un light leak, d'un spin tombe au pic de vitesse ou de luminosité, et sur un son. *Pourquoi* : c'est le pic qui masque la discontinuité ; un cut avant ou après le pic se voit.
11. **Tenue lisible après chaque entrée.** Tout texte animé atteint son état final puis tient ≥ budget de lecture (§3) avant tout autre mouvement. *Pourquoi* : en vidéo, le spectateur ne peut ni mettre en pause ni revenir.

---

## 2. Images : arbre de décision

| Situation | Pattern | Valeurs de départ |
|---|---|---|
| Photo seule à tenir 4–8 s, ton documentaire | **Ken Burns** | scale 1.00→1.10 sur 5–8 s, translate ≤ (s−1)·W/2 |
| Photo seule, besoin de « wow » / profondeur | **Parallax 2.5D** | bg 1.04→1.08, fg 1.00→1.08, fg se déplace 2–3× le bg, 3–5 s |
| Image qui doit « arriver » avec une forme | **Mask reveal** (inset / circle / ligne) | 12–20 f, `cubic-bezier(0.76,0,0.24,1)` |
| Comparer 2 éléments / avant-après | **Split-screen** | séparateur 4–8 px, entrée décalée 3–6 f |
| Série de 3–8 photos (souvenirs, UGC) | **Photo stack / collage** | rotation ±2–6°, stagger 4–6 f, ombre douce |
| Produit numérique (app, site) | **Device mockup push-in** | scale 0.90→1.00 ou 1.00→1.15 sur 1,5–3 s |
| Objet / personne détouré(e) qui doit sauter | **Cut-out pop** | spring scale 0.6→1, drop shadow offset 0/12 px, blur 24 px, 25–35 % |
| Passer d'une image à la suivante « dans » l'image | **Zoom-through** | scale ×3–×8 sur 8–14 f + motion blur |

Les valeurs « départ » sont des conventions d'atelier, à ajuster à l'œil ; ce qui est dérivé (marges de translate, résolution source) est exact.

### Règles dures

- **Résolution source ≥ résolution de sortie × scale max.** Ken Burns 1.0→1.1 en 1920×1080 ⇒ source ≥ 2112×1188. Sinon upscale visible (flou) en fin de mouvement.
- **Pas de bords vides** : avec un origin en fraction `ox`, `tx` doit rester dans `[−(s−1)(1−ox)W ; +(s−1)·ox·W]`. Origin centré ⇒ `|tx| ≤ (s−1)W/2` : à scale 1.10 en 1920, |tx| ≤ 96 px. Origin décentré (0.62) ⇒ la marge devient asymétrique (−73 / +119 px) : le garde-fou centré serait faux. Calculer au frame **le plus défavorable** (souvent le premier si scale croît).
- **Vitesse perçue constante** : un Ken Burns se fait en `linear` ou ease très doux (`Easing.bezier(0.33, 0, 0.67, 1)`). Un `ease-out` fort fait « freiner » la photo au milieu du plan — ça lit comme une erreur.
- **Direction = sens de lecture** : zoom avant pour « entrer » dans un sujet, zoom arrière pour révéler le contexte/finir une séquence. Alterner les directions entre plans consécutifs, jamais deux zooms identiques à la suite.
- **Point focal** : `transform-origin` sur le visage / sujet (ex. `ox=0.62, oy=0.38`), pas au centre par défaut.

### Ken Burns — Remotion 4

```tsx
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

// ox/oy = transform-origin en fraction (0.62 = 62 %) : point focal du zoom
type KB = {src: string; from?: number; to?: number; panX?: number; panY?: number; ox?: number; oy?: number};

export const KenBurns: React.FC<KB> = ({src, from = 1, to = 1.1, panX = 0, panY = 0, ox = 0.5, oy = 0.5}) => {
  const frame = useCurrentFrame();
  const {durationInFrames, width, height} = useVideoConfig();
  const p = interpolate(frame, [0, durationInFrames - 1], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.33, 0, 0.67, 1),
  });
  const s = from + (to - from) * p;
  // garde-fou au scale COURANT : l'image déborde de (s−1)·ox·W à gauche et (s−1)·(1−ox)·W à droite
  const tx = Math.max(-(s - 1) * (1 - ox) * width, Math.min((s - 1) * ox * width, panX * p));
  const ty = Math.max(-(s - 1) * (1 - oy) * height, Math.min((s - 1) * oy * height, panY * p));
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#000'}}>
      <Img src={staticFile(src)} style={{
        width: '100%', height: '100%', objectFit: 'cover',
        transform: `translate(${tx}px, ${ty}px) scale(${s})`,
        transformOrigin: `${ox * 100}% ${oy * 100}%`,
      }} />
    </AbsoluteFill>
  );
};
```

`<Img>` et non `<img>` : Remotion attend le chargement avant de rendre la frame (sinon frames vides/flicker en rendu). Pas de GIF dans `<Img>` → `@remotion/gif`.

### Ken Burns — After Effects

```js
// Scale (calque photo). Durée = durée du calque.
s = linear(time, inPoint, outPoint, 100, 110);
[s, s]
```
```js
// Position : dérive de caméra sans wiggle (sinus lents déphasés, pas de saccade)
amp = [14, 8];          // px
f = 0.07;               // Hz -> une oscillation toutes les ~14 s
t = (time - inPoint) * f * 2 * Math.PI;
value + [Math.sin(t) * amp[0], Math.sin(t * 0.71 + 1.3) * amp[1]]   // calque 3D : ajouter un 3e terme 0
```
`wiggle()` produit des changements de direction à chaque cycle : sur une caméra, ça lit « caméra à l'épaule » mal faite. Le sinus ou `noise(time * 0.3) * amp` (sortie −1..1, continue) donnent une dérive organique.

Parallax 2.5D, mask reveal, split, stack, mockup, cut-out, zoom-through : code complet dans [references/patterns.md](references/patterns.md#images).

---

## 3. Texte à l'écran

### Budget de lecture (la seule règle qui compte)

Référence sous-titrage Netflix (EN) : **42 caractères/ligne, 2 lignes max, 20 caractères/s adulte, 17 car/s enfants, durée min 20 frames, écart min 2 frames entre deux sous-titres**. BBC : 160–180 mots/min.

Dérivé pour tout texte posé à l'écran (lower third, callout, carton) :
```
hold_min (s) = nb_caractères / 17  +  0,5 s (temps de localisation de l'œil, convention)
```
Ex. « Claire Martin — Directrice R&D » = 31 car ⇒ 31/17 + 0,5 ≈ **2,3 s minimum de texte pleinement lisible**, hors animation d'entrée/sortie. En pratique un lower third reste 4–6 s (convention broadcast).

### Catalogue texte (résumé — détails et code dans references/patterns.md)

| Pattern | Entrée | Hold | Sortie | Placement |
|---|---|---|---|---|
| **Lower third** (nom/fonction) | 12–18 f, ligne 1 puis ligne 2 décalée 4–6 f | 4–6 s | 8–12 f (plus court que l'entrée) | tiers inférieur, dans le **title safe** (90 %) |
| **Title card** / carton | 15–24 f | ≥ 2 s + budget lecture | cut ou 8–12 f | centre optique (légèrement au-dessus du centre) |
| **Callout + leader line** | trait 10–15 f (trim/`stroke-dashoffset`), puis label 8–12 f | budget lecture | inverse, 6–10 f | label hors du sujet, ligne ≤ 2 coudes |
| **Captions mot à mot (karaoké)** | page entière visible, mot actif surligné à `fromMs` | durée de la page | cut sec | 9:16 : bas de la zone sûre, jamais dans les 35 % du bas (Reels) |
| **Stat / number reveal** | compteur 0→N sur 20–40 f, ease-out | ≥ 1,5 s sur la valeur finale | 8 f | gros chiffre + unité plus petite + source |

Règles :
- **Sortie plus rapide que l'entrée** (≈ 2/3) : l'œil a déjà lu, on libère l'image. Voir `motion-choreography`.
- **Un seul texte animé à la fois** dans le champ de lecture. Deux blocs qui entrent ensemble = aucun n'est lu.
- **Compteur** : `Math.round` + chiffres tabulaires (`font-variant-numeric: tabular-nums`), sinon la largeur saute à chaque frame.
- Titre lettre à lettre, mask par ligne, scramble → `motion-kinetic-type`.

### Lisibilité sur image (valeurs dérivées de WCAG 1.4.3)

WCAG : **4,5:1** texte courant, **3:1** grand texte (≥ 18 pt = 24 px, ou ≥ 14 pt gras ≈ 18,7 px ; en vidéo 1080p tout lower third est « grand »). Le contraste se mesure contre le pixel **le plus clair** sous le texte, sur toute la durée du plan (une image en Ken Burns bouge).

Scrim noir sous texte blanc, composition sRGB (navigateur/Remotion/AE en 8 bits non linéaire), pire cas fond blanc pur :
- opacité noire **≥ 0,55** ⇒ fond ≤ sRGB 0,45 ⇒ contraste ≈ 4,8:1 → OK texte courant.
- opacité noire **≥ 0,45** ⇒ ≈ 3,4:1 → OK grand texte seulement.

```css
/* Scrim bas de cadre pour lower third / captions 16:9 */
background: linear-gradient(to top,
  rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.55) 18%, rgba(0,0,0,0) 40%);
```
Alternatives : boîte pleine (`rgba(0,0,0,0.75)`, padding 0,3–0,5 em), ou ombre portée `0 2px 8px rgba(0,0,0,0.6)` — l'ombre seule **ne garantit pas** le ratio, elle ne fait qu'aider sur fonds texturés.

### Captions TikTok-style — Remotion 4

```tsx
import {useMemo} from 'react';
import {createTikTokStyleCaptions, type Caption, type TikTokPage} from '@remotion/captions';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';

const Page: React.FC<{page: TikTokPage}> = ({page}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const nowMs = page.startMs + (frame / fps) * 1000;   // temps absolu
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 720}}>
      <div style={{whiteSpace: 'pre', fontSize: 72, fontWeight: 800, color: '#fff',
                   textShadow: '0 3px 12px rgba(0,0,0,.7)', textAlign: 'center', maxWidth: 950}}>
        {page.tokens.map((t) => {
          const active = nowMs >= t.fromMs && nowMs < t.toMs;
          return <span key={`${t.fromMs}-${t.text}`} style={{color: active ? '#FFD400' : '#fff'}}>{t.text}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
};

// captions : Caption[] (texte avec espace en tête : ' world'), ex. chargé via calculateMetadata
export const Captions: React.FC<{captions: Caption[]}> = ({captions}) => {
  const {fps} = useVideoConfig();
  const {pages} = useMemo(() => createTikTokStyleCaptions({
    captions,
    combineTokensWithinMilliseconds: 900, // 1 page ≈ 2–4 mots (convention social)
  }), [captions]);
  return <>{pages.map((p, i) => {
    const next = pages[i + 1]?.startMs ?? p.startMs + p.durationMs;
    return (
      <Sequence key={p.startMs} from={Math.round((p.startMs / 1000) * fps)}
                durationInFrames={Math.max(1, Math.round(((next - p.startMs) / 1000) * fps))}>
        <Page page={p} />
      </Sequence>
    );
  })}</>;
};
```
`whiteSpace: 'pre'` obligatoire (les espaces de tête sont les délimiteurs). `paddingBottom: 720` en 1080×1920 = au-dessus des 35 % bas Reels (672 px) + marge. Surligner par **couleur ou fond**, pas par scale > 1.08 : un mot qui grossit pousse ses voisins à chaque mot.

---

## 4. Transitions de scène (montage)

| Transition | Durée | Quand | Ne pas |
|---|---|---|---|
| **Cut** | 0 f | Par défaut. Continuité d'action, rythme, 90 %+ des raccords | — |
| **J-cut** (son de B avant l'image) | audio en avance 8–24 f | Amener une nouvelle scène/voix sans heurt | Sur un changement de sujet brutal voulu |
| **L-cut** (son de A continue sur B) | audio prolongé 8–24 f | Réaction, plan de coupe, b-roll sur interview | — |
| **Match cut** | 0 f | Forme, mouvement ou couleur identiques entre A et B | Si l'alignement n'est pas au pixel près (sinon « saut ») |
| **Crossfade** | 12–24 f (0,5–1 s) | Ellipse temporelle douce, montage photo lent | Entre deux plans très contrastés (fantôme gris au milieu) |
| **Dip to black** | 8–12 f out + 0–4 f noir + 8–12 f in | Fin de chapitre, passage du temps | Toutes les 10 s (le rythme meurt) |
| **Wipe** | 10–18 f | Comparaison, liste, style graphique assumé | En corporate « sérieux » (daté) |
| **Whip pan** | 6–10 f, motion blur fort | Énergie, même lieu/autre moment | Sans motion blur (strobe illisible) |
| **Zoom transition** | 8–14 f | Plonger dans un détail, social énergique | Plus d'une fois toutes les ~20 s |
| **Mask / shape** | 12–20 f | Forme liée à la marque (logo, cercle produit) | Forme sans lien avec le contenu |

Durées = conventions de montage. La relation A→B choisit la transition : même temps/lieu → **cut** ; ellipse → crossfade/dip ; énergie → whip/zoom. En cas de doute : **cut**.

### TransitionSeries — Remotion 4

```tsx
import {TransitionSeries, linearTiming, springTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {wipe} from '@remotion/transitions/wipe';

<TransitionSeries>
  <TransitionSeries.Sequence durationInFrames={150}><SceneA /></TransitionSeries.Sequence>
  <TransitionSeries.Transition presentation={fade()} timing={linearTiming({durationInFrames: 15})} />
  <TransitionSeries.Sequence durationInFrames={150}><SceneB /></TransitionSeries.Sequence>
  <TransitionSeries.Transition presentation={wipe({direction: 'from-left'})}
                               timing={springTiming({config: {damping: 200}})} />
  <TransitionSeries.Sequence durationInFrames={120}><SceneC /></TransitionSeries.Sequence>
</TransitionSeries>
```
- **Durée totale = Σ séquences − Σ transitions** (les scènes se chevauchent). 150+150+120 − 15 − d(spring).
- Durée d'un `springTiming` : `timing.getDurationInFrames({fps})` — à calculer pour `durationInFrames` de la `<Composition>`, idéalement dans `calculateMetadata` :
```tsx
import {Composition, CalculateMetadataFunction} from 'remotion';
import {springTiming} from '@remotion/transitions';
type Props = {scenes: number[]};               // durées des séquences en frames
const FPS = 30;
const wipeTiming = springTiming({config: {damping: 200}});
const calc: CalculateMetadataFunction<Props> = async ({props}) => ({
  durationInFrames: props.scenes.reduce((a, b) => a + b, 0)
    - 15                                       // fade linearTiming
    - wipeTiming.getDurationInFrames({fps: FPS}),
});
<Composition id="Main" component={Main} fps={FPS} width={1920} height={1080}
  defaultProps={{scenes: [150, 150, 120]}} calculateMetadata={calc} />
```
  `calculateMetadata({props, defaultProps, abortSignal, compositionId})` peut aussi renvoyer `fps`, `width`, `height`, `props` (ex. captions JSON fetchées) ; `durationInFrames` de `<Composition>` devient alors optionnel.
- Une transition ne peut pas dépasser la séquence avant ou après ; deux transitions ne peuvent pas se suivre.
- `presentation` omis = `slide()` par défaut : toujours l'écrire explicitement.
- Pour un **cut**, ne pas mettre de Transition : séquences adjacentes.
- `wipe` directions : `from-left` (défaut), `from-top-left`, `from-top`, `from-top-right`, `from-right`, `from-bottom-right`, `from-bottom`, `from-bottom-left`.

J/L cut en Remotion : décaler l'`<Audio>` de B dans une `<Sequence from={cutFrame - 12}>` hors du TransitionSeries. Zoom-through, dip to black, wipe barre : [references/patterns.md](references/patterns.md#transitions) ; whip pan, spin, luma fade, light leak : [references/effects.md](references/effects.md).

---

## 5. Motion blur

- **Shutter angle 180°** = exposition d'une demi-frame (règle cinéma) : 1/48 s à 24 fps, 1/60 s à 30, 1/120 s à 60. `exposition = (angle/360) / fps`.
- After Effects : Composition Settings > Advanced, **Shutter Angle 180, Shutter Phase −90** (= −angle/2, flou centré sur la frame). Samples per frame 16, adaptive limit 128 sont les valeurs couramment par défaut ; monter si « échos » sur objets rapides.
- Remotion : `@remotion/motion-blur`.
```tsx
import {CameraMotionBlur} from '@remotion/motion-blur';
<CameraMotionBlur shutterAngle={180} samples={8}><AbsoluteFill>{/* whip pan */}</AbsoluteFill></CameraMotionBlur>
```
`samples` défaut 10, doc recommande 5–10 ; temps de rendu × samples, et le moyennage peut dégrader les couleurs → n'envelopper **que** la séquence rapide, pas toute la vidéo. Enfants en `AbsoluteFill`.
- À angle égal, plus de fps = moins de flou : à 60 fps un whip pan demande souvent 270–360° pour paraître aussi fluide (convention).
- **Pas** de motion blur sur du texte statique ou lent : ça ne change rien sauf le temps de rendu ; **oui** dès ~1 % de la largeur par frame (≈ 20 px/f en 1080p), indispensable au-delà de ~5 %.

---

## 6. Safe areas

### Broadcast / 16:9 (SMPTE / ITU-R BT.1848)
- **Action safe 93 %** (marge 3,5 % par côté), **title/graphics safe 90 %** (marge 5 %).
- 1920×1080 : title safe = marges **96 px** H / **54 px** V ; action safe = **67 px** / **38 px**.
- 3840×2160 : title **192 / 108 px** ; action **134 / 76 px**.
- En web/social 16:9, tout le cadre est visible, mais garder le texte dans 90 % reste la norme (players avec contrôles en bas, TV connectées qui overscannent).

### 9:16 (1080×1920)
| Plateforme | Marges à garder libres | Statut |
|---|---|---|
| **Instagram Reels** (Meta ads guide) | haut **14 % = 269 px**, bas **35 % = 672 px**, côtés **6 % = 65 px** | officiel (pub) ; appliquer aussi à l'organique |
| **TikTok** | fichiers safe zone officiels téléchargeables sur la page specs pub (In-Feed, In-Feed with Anchor, RTL arabe) ; pas de pixels publiés en texte | superposer le PNG officiel dans la comp |
| **YouTube Shorts** | pas de safe zone publiée par Google | utiliser la zone Reels (la plus contraignante) |

Règle pratique : **une seule comp 9:16, zone texte = x 65→1015, y 269→1248** (intersection Reels), puis vérifier avec l'overlay TikTok officiel. Côté droit : boutons (like/partage) → décaler le texte vers la gauche plutôt que centrer si le texte frôle 1015 px. Détail et 4:5 / 1:1 : [references/delivery-specs.md](references/delivery-specs.md).

---

## 7. Formats et export (résumé)

| Livrable | Résolution | Codec | Débit / qualité |
|---|---|---|---|
| YouTube 16:9 | 1920×1080 | H.264 High, 4:2:0, GOP fermé = fps/2, 2 B-frames | **8 Mbps** (24–30) / **12 Mbps** (48–60) ; 4K 35–45 / 53–68 |
| Reels / TikTok / Shorts | 1080×1920 | H.264, AAC 48 kHz | Remotion `--crf=18` (défaut H.264) ; TikTok min 516 kbps |
| Feed 4:5 | 1080×1350 | H.264 | idem |
| LinkedIn | ≤ 4096×2304, 10–60 fps | H.264 | 192 kbps – **30 Mbps** max, ≤ 5 Go |
| Master / handoff | natif | **ProRes 422 HQ** ; alpha → **ProRes 4444** | — |

```bash
# Social H.264, qualité constante
npx remotion render MyComp out/social.mp4 --codec=h264 --crf=18 --x264-preset=slow
# Master ProRes 422 HQ
npx remotion render MyComp out/master.mov --codec=prores --prores-profile=hq
# Overlay avec alpha (lower third à poser dans Premiere/Resolve)
npx remotion render LowerThird out/lt.mov --codec=prores --prores-profile=4444 \
  --image-format=png --pixel-format=yuva444p10le
```
CRF Remotion : H.264 1–51 (défaut 18), H.265 0–51 (défaut 23), VP9 0–63 (28), AV1 0–63 (30). `--crf` incompatible avec `--video-bitrate` et avec `--hardware-acceleration=required`. Tableau complet + presets Media Encoder : [references/delivery-specs.md](references/delivery-specs.md).

---

## 8. Effets signature (index)

Code complet et paramètres : [references/effects.md](references/effects.md).

| Effet | Rendu en une ligne | Paramètres clés |
|---|---|---|
| Speed ramp | 1× → 25 % → 400 % → 1× | rampes 6-12 f, rushes 60-120 fps pour le ralenti, vitesse cumulée frame à frame |
| Whip pan + directional blur + smear | filé latéral flouté dans l'axe | 6-8 f, flou ≈ 25 % de la vitesse (≤ 120 px), scaleX ≤ 1,6, cut au pic |
| Dolly zoom | sujet fixe, fond qui s'étire | animer `perspective` (sujet z = 0), 1,5-3 s |
| Camera shake avec decay | impulsion qui s'éteint | 12-30 px, 8-12 Hz, τ 4-8 f, overscale 1 + 2·amp/W |
| Punch-in sur le beat | saut de cadre 8-15 % | cut sec ou bump τ 3 f |
| Freeze-frame cut-out | arrêt sur image, sujet détouré + contour | fond brightness 0,45 désaturé, contour 8-12 px, tenue 1,5-3 s |
| Rotoscope pop-out | titre entre fond et sujet | 3 couches synchro, vidéo alpha |
| Parallax par depth map | profondeur continue depuis 1 photo | `feDisplacementMap`, ±40 px en 1080p |
| Light leak / film burn | fuite de lumière chaude sur la coupe | 20-40 f, cut au pic, Screen |
| Grain + halation | texture pellicule, halo rouge | grain 4-8 %, seed par frame ; seuil 75 %, flou 14 px |
| Graphic match | une forme de A devient une forme de B | bbox → FLIP 10-16 f expo-out |
| Echo trail | copies décroissantes | 4-6 échos, 1-2 f, × 0,65 |
| Luma fade | fondu à travers une carte de luminance | 14-24 f, softness 20 % |
| Zoom-out frame-in-frame | le plan devient l'écran d'un autre plan | scale initiale W / largeur écran |
| Spin transition | rotation 90° dans le flou | 6 + 6 f, shutter 270-360°, overscale ≤ 2,04 en 16:9 |

---

## 9. Décisions rapides (si X alors Y)

- Si une photo reste > 3 s sans mouvement **et** sans texte à lire → Ken Burns 1.0→1.06–1.10. Si un texte est posé dessus → mouvement ≤ 1.05 (l'œil doit lire, pas suivre).
- Si la photo a un sujet net sur fond séparable → parallax 2.5D ; sinon Ken Burns (un détourage raté se voit plus qu'il n'impressionne).
- Si le texte doit tenir sur des images variées → scrim/boîte systématique, pas de « je vérifierai plan par plan ».
- Si 9:16 avec captions → captions dans y 1000–1248, jamais au-dessus du visage, jamais dans les 672 px du bas.
- Si vidéo jouée muette par défaut (feed social) → captions brûlées obligatoires.
- Si livrable pour un monteur → ProRes HQ + overlays ProRes 4444 séparés, pas un MP4 final.
- Si fps de rushes inconnu → `ffprobe` d'abord, composer à ce fps.
- Si un effet ne se justifie pas par un changement de lieu, de temps ou d'énergie → cut.
- Si plusieurs sources hétérogènes (3D, photo, screen) → grain commun + même niveau de noir avant tout effet.

---

## 10. Anti-patterns

| Anti-pattern | Pourquoi c'est faux | Correction |
|---|---|---|
| Ken Burns identique (même zoom, même sens) sur 10 photos | Lit comme un diaporama auto-généré | Alterner in/out, sens de pan, point focal par photo |
| Scale 1.0→1.3 sur 3 s | Vitesse de zoom ≈ 10 %/s : nausée, upscale visible | ≤ 1,5–2 %/s (1.0→1.1 sur 5–8 s) |
| Ease-out fort sur Ken Burns | La photo « freine » en plein plan | linear ou bezier(0.33,0,0.67,1) |
| Texte blanc direct sur photo | Contraste aléatoire, < 3:1 sur ciels/peaux claires | Scrim ≥ 0,55 noir ou boîte |
| Lower third qui sort avant le budget lecture | Information perdue, pas de pause possible | hold ≥ car/17 + 0,5 s, typ. 4–6 s |
| Captions karaoké qui scale chaque mot à 1.2 | Reflow de la ligne à chaque mot | Couleur/fond actif, scale ≤ 1.05 avec largeur fixe |
| Captions dans les 35 % bas en 9:16 | Masquées par légende + CTA | y ≤ 1248 px |
| Crossfade partout | Mollesse, fantôme gris, ne signifie plus rien | Cut par défaut, fondu = ellipse |
| Whip pan sans motion blur | Strobe, 6 frames nettes qui sautent | directional blur proportionnel à la vitesse (effects.md §2) |
| `wiggle()` permanent comme « caméra vivante » | Tremblement uniforme, lit comme un défaut de stabilisation | shake à décroissance sur impact, dérive sinus/noise lente sinon |
| Cut-out sans ombre ni grain | Collage visible | ombre directionnelle + light wrap + grain commun |
| Speed ramp sur rushes 25 fps sous 50 % | Saccades ou frames interpolées qui fondent | tourner en 60-120 fps, ou ralentir ≥ 50 % |
| Exporter en bitrate bas « pour la plateforme » | Double compression : banding sur dégradés et scrims | Uploader haut débit (CRF 16–18), laisser la plateforme compresser une fois |
| `<img>` au lieu de `<Img>` en Remotion | Frames rendues avant chargement → flashs noirs | `<Img>` + `staticFile()` |
| Dip to white / flash cuts rapprochés | Risque photosensible (WCAG 2.3.1) | ≤ 3 flashs/s, voir §11 |

---

## 11. Accessibilité

- **Sous-titres (WCAG 1.2.2, niveau A)** : toute vidéo préenregistrée avec audio porteur d'information a des captions, incluant **identification du locuteur, bruitages, musique** (pas seulement la parole). Brûlés (open) pour le social muet, fichier SRT/VTT (closed) quand la plateforme le permet — idéalement les deux ne se superposent pas (si open captions, ne pas activer d'auto-captions).
- Timing captions : 2 lignes max, ≤ 42 car/ligne, ≤ 17–20 car/s, ≥ 20 frames, ≥ 2 frames de gap quel que soit le fps ; écart soit 2 f, soit ≥ 0,5 s (à 24 fps, un écart de 3–11 f est refermé à 2 f) (Netflix). Le karaoké mot à mot social reste soumis à ces vitesses : pages de 2–4 mots, jamais plus rapides que la parole.
- **Photosensibilité (WCAG 2.3.1)** : pas plus de **3 flashs par seconde** (flash général = variation de luminance relative ≥ 10 % avec l'état sombre < 0,80) sauf si la zone de flash reste < 25 % d'un champ de 10° (≈ 341×256 px sur 1024×768). Flash rouge saturé compté à part. Concerne : dip to white, strobe cuts, glitch, whip pans clair/sombre enchaînés. Tester avec un analyseur (PEAT, Harding) avant diffusion TV.
- **Reduced motion** : une vidéo ne lit pas `prefers-reduced-motion`. Si la vidéo est rendue dans une page via `@remotion/player`, passer un prop `reducedMotion` (lu par `matchMedia('(prefers-reduced-motion: reduce)')`) qui remplace Ken Burns/parallax par une image fixe et transitions par cut/crossfade 8 f. Sinon : offrir les contrôles pause du player et éviter l'autoplay en boucle infinie de mouvements amples.
- **Contraste** : §3, mesurer sur la frame la plus défavorable.

---

## Sources (consultées)

- Remotion — TransitionSeries : https://www.remotion.dev/docs/transitions/transitionseries
- Remotion — wipe() : https://www.remotion.dev/docs/transitions/presentations/wipe
- Remotion — createTikTokStyleCaptions : https://www.remotion.dev/docs/captions/create-tiktok-style-captions
- Remotion — interpolate : https://www.remotion.dev/docs/interpolate
- Remotion — spring : https://www.remotion.dev/docs/spring
- Remotion — Img : https://www.remotion.dev/docs/img
- Remotion — CameraMotionBlur : https://www.remotion.dev/docs/motion-blur/camera-motion-blur
- Remotion — CLI render (dont `--color-space`) : https://www.remotion.dev/docs/cli/render
- Remotion — Encoding guide : https://www.remotion.dev/docs/encoding
- Remotion — calculateMetadata : https://www.remotion.dev/docs/calculate-metadata
- Remotion — Accelerated video (speed ramp) : https://www.remotion.dev/docs/miscellaneous/snippets/accelerated-video
- Remotion — OffthreadVideo : https://www.remotion.dev/docs/offthreadvideo
- Remotion — Freeze : https://www.remotion.dev/docs/freeze — Sequence : https://www.remotion.dev/docs/sequence
- Remotion — noise2D : https://www.remotion.dev/docs/noise/noise-2d
- Remotion — LightLeak : https://www.remotion.dev/docs/light-leaks/light-leak — lightLeak() : https://www.remotion.dev/docs/effects/light-leak
- Adobe — Export H.264 depuis la Render Queue AE : https://helpx.adobe.com/after-effects/desktop/render-and-export/export-h-264-from-the-after-effects/exporting-h264-from-the-after-effects-render-queue.html
- YouTube — Recommended upload encoding settings : https://support.google.com/youtube/answer/1722171
- YouTube — Shorts : https://support.google.com/youtube/answer/15424877
- Meta — Instagram Reels ads specs : https://www.facebook.com/business/ads-guide/update/video/instagram-reels
- Meta — Instagram Feed video specs : https://www.facebook.com/business/ads-guide/update/video/instagram-feed
- TikTok — Video ads specifications : https://ads.tiktok.com/help/article/video-ads-specifications
- LinkedIn — Video specs : https://www.linkedin.com/help/linkedin/answer/a548372
- BBC Subtitle Guidelines : https://www.bbc.co.uk/accessibility/forproducts/guides/subtitles/
- Netflix — English (USA) Timed Text Style Guide : https://partnerhelp.netflixstudios.com/hc/en-us/articles/217350977-English-USA-Timed-Text-Style-Guide
- Netflix — Subtitle Timing Guidelines : https://partnerhelp.netflixstudios.com/hc/en-us/articles/360051554394-Timed-Text-Style-Guide-Subtitle-Timing-Guidelines
- W3C — WCAG 2.2 SC 2.3.1 : https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html
- W3C — WCAG 2.2 SC 1.2.2 : https://www.w3.org/WAI/WCAG22/Understanding/captions-prerecorded.html
- W3C — WCAG 2.2 SC 1.4.3 : https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html

Non consultés directement (valeurs relayées, à vérifier si critique) : SMPTE/ITU-R BT.1848 pour 93/90 %, aide Adobe AE sur le motion blur (180 / −90 relayé).
