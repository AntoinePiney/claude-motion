---
name: motion-video-script
description: Du script à la vidéo animée — structure de script explainer/promo/social (hook 0-3 s, cold open, open loop, pattern interrupt, problème/solution/CTA, AIDA), calcul durée VO (130-160 wpm, 150 mots ≈ 60 s), découpage en scènes, pipeline studio script → styleframes → boardomatic → animatic, shot list / storyboard, grammaire de montage (Rule of Six de Murch, cut on action, règles des 30° et 180°, smash cut, match cut, J/L cut, montage on beat), texte à l'écran et sous-titres (BBC 160-180 wpm, Netflix 42 car./ligne, 17-20 cps, 20 frames min), sync motion sur la VO, sync musique (frames par beat = fps×60/bpm), sound design (whoosh pre-roll, riser, drop-out, ducking, LUFS −14/−16/−23), end cards, pacing TikTok/Reels/Shorts/YouTube/LinkedIn, workflows Remotion (Sequence, Series, TransitionSeries, Freeze, Audio, calculateMetadata) et After Effects (markers, Essential Graphics). À utiliser dès qu'on écrit un script vidéo, une voix off, un storyboard, une shot list, un animatic, qu'on choisit où couper, qu'on cale une anim sur une VO ou une musique, qu'on mixe une vidéo, ou qu'on monte une vidéo motion design pour un réseau social.
---

![cover](cover.svg)

# Motion — Du script à la vidéo

Une vidéo motion se construit **à partir de l'audio** : script → VO enregistrée (ou scratch) → cues au mot → scènes → animation. Jamais l'inverse. Toute durée de scène découle de la VO + du temps de lecture du texte à l'écran.

Légende : **[src]** = valeur publiée (voir Sources) ; **[dérivé]** = calcul à partir d'une valeur [src] ; **[craft]** = convention de métier, pas une norme.

Références longues :
- Catalogue de hooks, structures nommées, timings d'actes en frames : [references/structures-hooks.md](references/structures-hooks.md)
- Template script + shot list à remplir et exemple 30 s complet : [references/shotlist-template.md](references/shotlist-template.md)
- Effets signature de montage / narration / son, avec paramètres et code : [references/effects.md](references/effects.md)

Skills voisins (ne pas dupliquer) : courbes → `motion-easing` ; durées/stagger intra-scène → `motion-choreography` ; titres animés et captions mot à mot → `motion-kinetic-type` ; Ken Burns, lower thirds, transitions de montage, export/bitrates → `motion-video-compositing` ; ouverture/fermeture de marque → `motion-logo-reveal` ; types de transitions → `motion-transitions` ; DA → `motion-style-*` (editorial, elastic, glitch-digital, swiss-kinetic).

---

## 0. Principes pro

Règles qu'applique un monteur / directeur d'animation avant de toucher une courbe. Chaque règle : valeur, puis pourquoi.

1. **Hiérarchie de la coupe (Murch, *Rule of Six*)** : émotion 51 %, histoire 23 %, rythme 10 %, eye-trace 7 %, plan 2D de l'écran 5 %, espace 3D 4 % **[src]**. Si une coupe oblige à sacrifier quelque chose, sacrifier par le bas de la liste. *Pourquoi* : un raccord spatial imparfait passe si l'émotion porte ; un raccord parfait sur la mauvaise réaction ne passe jamais. En motion design : une transition « propre » qui tue le punch d'un chiffre est une mauvaise coupe.
2. **Eye-trace** : le point d'attention de la dernière frame de A doit être à ≤ 1/3 de la largeur du point d'attention de la première frame de B, sauf effet voulu **[craft]**. *Pourquoi* : après chaque saut, l'œil doit relocaliser le sujet avant de lire ; sur des plans de 1 s, ce temps de recherche se prend sur la lecture. Si le saut est voulu (pattern interrupt), le rendre franc : coin opposé du cadre.
3. **Cut on action** : couper 2-4 f après le début d'un mouvement, B reprend au même stade **[craft]**. *Pourquoi* : l'œil suit le geste, la coupe devient invisible. Recette : [effects.md §5](references/effects.md).
4. **Règle des 30°** appliquée aux caméras virtuelles (AE, Three, Blender) : entre deux plans du même sujet, changer l'angle de ≥ 30° **ou** la valeur de plan d'au moins un cran (scale ≥ ×1,4) **[craft]**. *Pourquoi* : en dessous, la coupe lit comme un saut d'image (jump cut involontaire).
5. **Règle des 180°** : garder la caméra d'un seul côté de l'axe d'action ; un objet qui sort à droite entre par la gauche du plan suivant. Changer de côté seulement via un plan neutre (face, plongée) ou un mouvement de caméra visible qui traverse l'axe **[craft]**. *Pourquoi* : une inversion de direction écran se lit comme un retour en arrière (le produit « repart »).
6. **Le son précède l'image** : whoosh qui démarre 4-6 f avant le pic visuel, VO pre-lap 6-12 f avant une coupe (J-cut), hit d'impact 0-1 f avant la frame de contact **[craft]**. *Pourquoi* : l'oreille anticipe ; un son exactement synchrone sur un mouvement rapide paraît en retard (cf. asymétrie ITU-R BT.1359, §5).
7. **Respiration avant le CTA** : 12-24 f sans nouvelle information juste avant le CTA (fin de musique de phrase, plan tenu), CTA tenu ≥ 2 s immobile **[craft]**. *Pourquoi* : l'œil doit avoir fini de lire l'acte précédent ; un CTA enchaîné au vol est lu en même temps que le dernier bénéfice et perdu.
8. **Rythme = variance** : sur 5 plans consécutifs, l'écart entre le plus court et le plus long ≥ ×2 ; la durée moyenne de plan diminue dans le hook et augmente vers le CTA **[craft]**. *Pourquoi* : des durées égales créent un métronome que le cerveau cesse d'écouter.
9. **Un seul canal verbal à la fois** : le texte écran reprend le mot clé de la VO, jamais une autre phrase **[craft]**. *Pourquoi* : lire et écouter deux phrases différentes saturent le même canal ; le spectateur abandonne les deux.
10. **Gates de validation** : le timing se verrouille à l'animatic, la DA aux styleframes ; toute demande de changement de timing après l'animatic est une reprise chiffrée (§4.2). *Pourquoi* : c'est ce qui protège le budget d'animation.
11. **Mix au niveau plateforme** : livrer à la loudness cible (§7.2) plutôt que « fort ». *Pourquoi* : la plateforme baisse un mix trop fort ; vous perdez la dynamique sans gagner de volume.

---

## 1. Script → durée (VO)

Formule **[dérivé]** : `durée_s = mots / wpm × 60` ; `mots = durée_s × wpm / 60`.

| Débit VO | mots/s | 15 s | 30 s | 60 s | 90 s |
|---|---|---|---|---|---|
| 130 wpm (posé, explainer technique, luxe) | 2,17 | 32 | 65 | 130 | 195 |
| 150 wpm (référence pub/explainer) | 2,5 | 37 | 75 | 150 | 225 |
| 160 wpm (dynamique, social) | 2,67 | 40 | 80 | 160 | 240 |

- 150 wpm ≈ 75 mots pour 30 s est la référence courante des agences de voix ; elles recommandent d'écrire **10 % sous le plafond** (65-70 mots pour 30 s) pour laisser respirer l'accentuation **[craft, convergent dans les guides VO]**.
- **Budget silence** **[craft]** : réserver 0,5-1 s de musique seule en ouverture si pas de hook parlé, 1,5-3 s de packshot/CTA sans VO ou avec VO très courte en fin. Ces secondes sortent du budget mots.
- Chiffres, URL, noms propres : compter **chaque groupe lu** comme mots (« 2026 » = « deux mille vingt-six » = 4 mots). Une URL = 3-6 mots.
- Français : à texte égal, une VO FR est ~10-20 % plus longue qu'une VO EN **[craft]** → si le script est adapté de l'anglais, recouper.
- Règle : **si le script dépasse le budget de > 10 %, couper des idées, pas accélérer la voix.** Une VO poussée à 180+ wpm passe en pub radio, pas en explainer.
- Vérification finale obligatoire : enregistrer une scratch VO (même au téléphone) et mesurer. Le compte de mots est une estimation ; la durée de la piste fait foi (et pilote `calculateMetadata`, §8).

---

## 2. Structure du script

### 2.1 Squelettes (détail, timings d'actes en frames : [structures-hooks.md](references/structures-hooks.md))
**PSC** douleur → remède → action (explainer 30-90 s) · **AIDA** (spot 15-30 s) · **PAS** problème → agitation → solution (social perf) · **BAB** before → after → bridge (transformation) · **Demo-first** résultat puis explication (Shorts/Reels) · **Listicle** « 3 façons de… » (rétention par compteur).

### 2.2 Le hook
- TikTok demande d'**introduire la proposition dans les 3 premières secondes** et de prioriser le hook **dans les 6 premières** **[src TikTok Ads]**.
- Donc **[dérivé]** : à 30 fps, le hook est lisible/compris avant **f90**. Premier mouvement à l'écran **dès f0-f3** : une frame 0 fixe sur fond uni est perçue comme un écran noir dans un feed.
- Le hook est **visuel ET textuel** (l'audio est souvent coupé dans les feeds, §6) : la frame 0 doit déjà porter le texte du hook ou le sujet.
- Patterns de hook nommés (H1-H10) : [references/structures-hooks.md](references/structures-hooks.md).

### 2.3 Écriture pour l'oreille [craft]
- Une idée par phrase ; phrases ≤ 15 mots ; verbe tôt.
- Le mot clé de chaque phrase en **fin de phrase** (position d'accent naturel) → c'est là qu'on posera l'animation (§5).
- Pas d'énumération à > 3 items en VO sans support écran.
- Le CTA est un verbe + un objet + un lieu : « Essayez Studio gratuitement sur studio.fr ». Un seul CTA.

---

## 3. Découpage en scènes

**Règle 1 : une idée = une scène.** Si une scène porte deux idées, elle se coupe sur la transition logique de la VO (« mais », « alors », « résultat »).

Durée de scène **[dérivé]** :
```
durée_scène = max(durée_VO_de_la_scène + respiration, temps_lecture_texte_écran) 
temps_lecture = max(0,3 s × mots_écran, caractères / 17 cps)   # BBC / Netflix enfants, conservateur
respiration   = 6-12 frames @25-30 fps [craft]
```
- Plancher **[craft]** : 1,5 s pour une scène porteuse d'information ; plan « impact » sans texte : 8-15 frames possible.
- Plafond **[craft]** : au-delà de 6-8 s sans changement de plan/état, ajouter un événement (zoom, reveal, nouvel élément) — sinon chute d'attention en social.
- Coupes sur les **pauses de la VO** (respirations entre phrases), ou sur le beat musical si la pause tombe à ≤ 3 frames d'un beat (§7).

---

## 4. Shot list / storyboard / animatic

### 4.1 Format de la shot list (colonnes obligatoires)
| # | TC in | Durée (f) | VO | Texte écran | Visuel | Motion | Transition → | SFX / musique |
|---|---|---|---|---|---|---|---|---|
| 010 | 00:00:00:00 | 75 | « Vos réunions durent 40 min. » | **40 min** | horloge iso, fond #F2EFE8 | aiguille qui tourne 2 tours, ease-in vers le mot « 40 » | hard cut sur beat | tic-tac, whoosh court sur « 40 » |

- Numéroter de 10 en 10 (010, 020…) pour insérer des plans (015) sans renuméroter **[craft, convention montage]**.
- Durées en **frames** à la cadence du projet, pas en secondes : c'est ce que lit Remotion et AE.
- Template vierge + exemple 30 s complet : [references/shotlist-template.md](references/shotlist-template.md).

### 4.2 Pipeline
Pipeline studio (ordre courant en agence et studio motion ; chaque étape a un livrable et ce qu'elle **gèle**) :

| Étape | Livrable | Gèle | Coût d'un retour arrière |
|---|---|---|---|
| 1. Script | texte deux colonnes VO / écran, budget mots §1 | message, ordre des idées | faible |
| 2. Moodboard | 10-20 références images/vidéos, palette, typo | direction (3 pistes max) | faible |
| 3. Styleframes | 2-4 frames finies en résolution de sortie, sur les scènes clés (hook, démo, CTA) | DA : couleurs, typo, rendu | moyen |
| 4. Storyboard | 1 vignette par scène = état **tenu** pendant la VO, flèches de mouvement, n° de plan | cadrages, contenu de chaque plan | moyen |
| 5. Boardomatic | vignettes du storyboard posées sur scratch VO + musique, cuts réels | **durées de plan, rythme** | élevé |
| 6. Animatic | boardomatic où les mouvements principaux sont bloqués (positions clés, pas de courbes fines), caméra posée | mouvements et transitions | élevé |
| 7. Production | animation finale scène par scène, VO finale (re-caler les cues) | — | très élevé |
| 8. Finishing | grade, sound design, mix, captions, exports | — | — |

- Validation client **sur le boardomatic / animatic** : le timing ne se rediscute plus après. En petit budget, 5 et 6 fusionnent.
- La scratch VO arrive **avant** l'étape 5 ; transcription horodatée (Whisper) ou markers à la main.
- Styleframes avant storyboard quand la DA est le risque principal (brand), storyboard d'abord quand c'est la narration (explainer).

Règle : **si la VO finale diffère de la scratch de > 5 % en durée, recalculer toutes les durées de scène** avant d'animer (Remotion : automatique si les cues viennent de la transcription).

---

## 5. Sync motion ↔ VO

- **Animer sur le mot accentué**, pas sur le début de phrase. L'élément visuel lié au mot clé atteint son état lisible (fin de l'ease-out, ou hit) **2-4 frames avant la frame d'attaque du mot** (lead visuel) **[craft]**.
- Pourquoi le lead : le texte/objet doit être déjà posé quand l'oreille entend le mot. Seuils de détectabilité ITU-R BT.1359 : son en avance détecté dès ~45 ms, son en retard seulement à ~125 ms **[src]** → un visuel en retard (= son en avance) se remarque ~3× plus tôt qu'un visuel en avance. Seuils d'acceptabilité : +90 / −185 ms **[src]**. 2-4 frames = 67-133 ms @30 fps, 80-160 ms @25 fps d'avance visuelle : sous −185 ms, donc acceptable ; ne pas dépasser 4 frames.
- Pour les sous-titres, Netflix : in-time sur la première frame de l'audio ou à 1-2 frames près **[src]** ; BBC : ne pas anticiper ni traîner de plus de 1,5 s quand le locuteur est à l'image **[src]**.
- Kinetic type mot à mot : chaque mot entre à `startFrame(mot) − 2`, durée d'entrée 4-8 frames **[craft]** → recettes dans `motion-kinetic-type`.
- Gestes longs (transition de scène, camera move) : **finir** sur le cue, donc démarrer à `cue − durée`. Le spectateur lit la fin du mouvement, pas son début.
- Ne pas animer chaque mot : 1 accent visuel par phrase, 2 max. Le reste tient.

Positions des mots → frames **[dérivé]** : `frame = Math.round(ms / 1000 × fps)`.

---

## 6. Texte à l'écran et sous-titres

### 6.1 Sous-titres / captions (valeurs publiées)
| Paramètre | Valeur | Source |
|---|---|---|
| Débit de lecture | 160-180 wpm = 0,33-0,375 s/mot | BBC [src] |
| Durée minimale cible | ~0,3 s par mot (4 mots → 1,2 s) | BBC [src] |
| Débit max | 20 cps adulte, 17 cps enfants | Netflix [src] |
| Caractères par ligne | 42 max | Netflix [src] |
| Largeur ligne | 68 % de la largeur en 16:9 ; 90 % en 1:1, 4:5, 9:16 | BBC [src] |
| Équivalence vertical | 37 car. en 16:9 (région 75 %) ≈ **25 car.** en 9:16 (région 90 %) | BBC [src] |
| Lignes max | 2 en 16:9/1:1 ; 3 en 9:16 | BBC [src] |
| Hauteur de ligne | 7-8 % de la hauteur en 16:9 (≈ 76-86 px @1080) ; 3,9-4,5 % en 9:16 (≈ 75-86 px @1920) | BBC [src] / [dérivé] |
| Durée min d'un sous-titre | 20 frames | Netflix [src] |
| Gap entre deux sous-titres | 2 frames min ; sinon ≥ 0,5 s (12 f @24) | Netflix [src] |
| Fin après l'audio (sans suivant) | idéalement ≥ 0,5 s après la fin de la parole | Netflix [src] |
| Out-time près d'un cut | ≤ 0,5 s avant un cut → prolonger jusqu'au cut − 2 frames | Netflix [src] |

Contrôle **[dérivé]** : 2 lignes pleines de 42 car. = 84 car. → **≥ 4,2 s** à 20 cps, ≥ 4,9 s à 17 cps.

### 6.2 Texte graphique (titres, key messages) [craft sauf mention]
- 3-7 mots par carton ; 1 idée ; ≤ 2 lignes en 16:9, ≤ 3 en 9:16.
- Temps tenu (après fin d'animation d'entrée) ≥ `max(1 s, 0,3 s × mots)` (dérivé BBC) + 0,5 s si le texte n'est **pas** dit par la VO (double lecture : il faut le lire sans support audio).
- TikTok annonce « 5-10 mots par seconde » pour du texte **[src]** : valable pour du texte qui *double* la VO mot à mot (captions dynamiques), pas pour un message à lire seul. **Si texte non doublé par la VO → règle BBC.**
- Texte écran ≠ transcription : le carton résume la phrase (mot clé + chiffre), les captions transcrivent.
- Taille mini : corps du texte ≥ hauteur de ligne sous-titre BBC (~7 % de la hauteur en 16:9) ; titres 2-3× ce corps.

### 6.3 Zones de sécurité
EBU R95 : graphics safe 5 % par bord (96 / 54 px en 1080p) **[src]**. 9:16 : textes clés et CTA dans **x 65-1015, y 270-1250** sur 1080×1920. Détail par plateforme et overlays officiels : `motion-video-compositing` §6.

---

## 7. Musique et SFX

Frames par beat **[dérivé]** : `fpb = fps × 60 / bpm`.

| bpm | @24 fps | @25 fps | @30 fps | @60 fps |
|---|---|---|---|---|
| 90 | 16 | 16,67 | 20 | 40 |
| 100 | 14,4 | 15 | 18 | 36 |
| 120 | 12 | 12,5 | 15 | 30 |
| 128 | 11,25 | 11,72 | 14,06 | 28,13 |
| 140 | 10,29 | 10,71 | 12,86 | 25,71 |

- Fractionnaire → calculer chaque beat **depuis l'origine** (`Math.round(offset + n × fpb)`), jamais `beat_précédent + round(fpb)` : à 128 bpm/30 fps, l'arrondi cumulé dérive de ~1 frame tous les 16 beats.
- Choisir un bpm qui tombe juste si on compose/choisit la musique : 120 bpm @30/60/24, 100 ou 150 bpm @25 **[dérivé]**.
- Cuts sur les temps forts (1 et 3 d'une mesure 4/4) ; changements d'acte sur le **downbeat** d'une mesure (4 beats = 2 s à 120 bpm) **[craft]**.
- Si VO et beat se contredisent : **la VO gagne** pour l'information, la musique pour les transitions sans texte.

### 7.1 Sound design en couches [craft]
Un « whoosh » pro n'est pas un fichier, c'est 3 couches calées différemment :

| Couche | Rôle | Placement | Niveau relatif |
|---|---|---|---|
| Pre-roll (air, swish, reverse) | annonce le mouvement | démarre 4-6 f avant le pic de vitesse visuel | −6 dB |
| Corps (whoosh principal) | vitesse | pic sur la frame de vitesse max (milieu du mouvement) | 0 dB |
| Transient / impact (click, thump grave < 120 Hz) | contact, arrêt | 0-1 f avant la frame d'arrêt / contact | 0 à −3 dB |

- Un son par **événement perçu**, pas par élément animé : 12 cartes en stagger = 1 texture (ou 3 ticks), pas 12 clicks.
- Ambiance (room tone, nappe) continue sous les cuts : un trou de 1 f dans l'ambiance s'entend plus qu'un cut image.
- Riser, drop-out, record scratch : [effects.md](references/effects.md) §9-11.

### 7.2 Mix : ducking et loudness
- **Ducking musique sous VO** : −12 à −18 dB pendant la parole **[craft]** ; sidechain compressor sur le bus musique, clé = VO, attack 10-50 ms, release 200-400 ms (assez lent pour ne pas « pomper » entre les mots) **[craft]**. Remonter la musique sur les respirations > 1 s et sur le packshot.
- VO au-dessus du mix de 6-10 dB en intégré ; jamais de musique avec chant sous une VO (deux voix = intelligibilité effondrée) **[craft]**.
- Cibles de loudness intégrée (mesure ITU-R BS.1770) :

| Destination | Cible | True peak | Statut |
|---|---|---|---|
| Spotify (normalisation par défaut) | −14 LUFS | ≤ −1 dBTP (−2 si master > −14) | [src] |
| Apple Podcasts | −16 LKFS ± 1 dB | ≤ −1 dBFS | [src] |
| Broadcast Europe EBU R128 | −23 LUFS | ≤ −1 dBTP | [src] cible ; TP [craft courant] |
| YouTube, réseaux sociaux | −14 LUFS | ≤ −1 dBTP | [craft] : normalisation non documentée officiellement |
| Web autoplay muet | −14 à −16 LUFS | ≤ −1 dBTP | [craft] |

- Remotion : `volume` numérique par frame (la forme callback est déconseillée par la doc **[src]**) → ducking calculé : `const duck = isVoActive(frame) ? 0.2 : 0.6` lissé par `interpolate` sur 6 f (0,2 ≈ −14 dB, 0,6 ≈ −4,4 dB). Mesurer la loudness finale hors Remotion (`ffmpeg -i out.mp4 -af loudnorm=print_format=summary -f null -`).

---

## 8. Remotion 4 — workflow VO-driven

Durée de composition calculée depuis la VO (calculateMetadata accepte un async et renvoie `durationInFrames`, `fps`, `width`, `height`, `props` **[src]** ; `getAudioDurationInSeconds` est déprécié au profit de Mediabunny **[src]**).

```tsx
// Root.tsx
import {Composition, staticFile, type CalculateMetadataFunction} from 'remotion';
import {Input, ALL_FORMATS, UrlSource} from 'mediabunny';
import {Video, VideoProps} from './Video';

const FPS = 30;
const OUTRO_S = 2; // packshot après la dernière phrase

const calc: CalculateMetadataFunction<VideoProps> = async ({props}) => {
  const input = new Input({formats: ALL_FORMATS, source: new UrlSource(staticFile(props.vo))});
  const voSeconds = await input.computeDuration();
  return {durationInFrames: Math.ceil((voSeconds + OUTRO_S) * FPS), fps: FPS};
};

export const Root = () => (
  <Composition id="Promo-9x16" component={Video} width={1080} height={1920} fps={FPS}
    durationInFrames={300} defaultProps={{vo: 'vo.wav', cues: []}} calculateMetadata={calc} />
);
```

Scènes calées sur les cues VO (`cues` = début de chaque scène en ms, issu de la transcription ou de markers). `Series` enchaîne bout à bout ; `useCurrentFrame()` dans une Sequence est relatif à son début **[src]**.

```tsx
// Video.tsx
import {AbsoluteFill, Series, staticFile, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';

export type VideoProps = {vo: string; cues: {scene: string; ms: number}[]};
const SCENES: Record<string, React.FC> = {/* '010': Scene010, ... */};

export const Video: React.FC<VideoProps> = ({vo, cues}) => {
  const {fps, durationInFrames} = useVideoConfig();
  const f = (ms: number) => Math.round((ms / 1000) * fps);
  return (
    <AbsoluteFill>
      <Series>
        {cues.map((c, i) => {
          // Series colle les scènes bout à bout depuis f0 : la 1re scène doit démarrer à 0,
          // sinon tout le film part en avance de f(cues[0].ms) sur la VO
          const start = i === 0 ? 0 : f(c.ms);
          const end = i < cues.length - 1 ? f(cues[i + 1].ms) : durationInFrames;
          const S = SCENES[c.scene];
          return <Series.Sequence key={c.scene} durationInFrames={end - start} premountFor={fps}><S /></Series.Sequence>;
        })}
      </Series>
      <Audio src={staticFile(vo)} />
    </AbsoluteFill>
  );
};
```

**TransitionSeries** : les transitions **chevauchent** les scènes, donc durée totale = Σ scènes − Σ transitions **[src]** (40 + 60 − 30 = 70). Avec une VO continue, compenser sinon toutes les scènes suivantes partent en avance :
```ts
// milieu de la transition i posé sur le cue de la scène i+1
// T[i] = durée transition entre scène i et i+1 (0 si cut)
// total = durationInFrames de la composition (calculateMetadata)
const start = cues.map((c, i) => (i === 0 ? 0 : f(c.ms) - Math.round(T[i - 1] / 2)));
const dur = start.map((s, i) => (i < start.length - 1 ? start[i + 1] - s + T[i] : total - s));
// vérif : début réel scène i+1 = Σ dur[0..i] − Σ T[0..i] = start[i+1]
// contrainte [src] : T[i] <= dur[i] et T[i] <= dur[i+1] ; deux transitions jamais adjacentes
```
```tsx
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
<TransitionSeries>
  <TransitionSeries.Sequence durationInFrames={dur[0]}><Scene010 /></TransitionSeries.Sequence>
  <TransitionSeries.Transition presentation={fade()} timing={linearTiming({durationInFrames: T[0]})} />
  <TransitionSeries.Sequence durationInFrames={dur[1]}><Scene020 /></TransitionSeries.Sequence>
</TransitionSeries>
```

Mot accentué → animation (lead 2 frames, état lisible sur l'attaque du mot) :
```tsx
import {interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
const LEAD = 2;
export const KeyWord: React.FC<{text: string; atMs: number; sceneStartMs: number}> = ({text, atMs, sceneStartMs}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const hit = Math.round(((atMs - sceneStartMs) / 1000) * fps); // frame relative à la Sequence
  const IN = 6;                                                  // entrée 6 f, finit sur le hit
  const p = interpolate(frame, [hit - IN - LEAD, hit - LEAD], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const pop = spring({frame: frame - (hit - LEAD), fps, config: {damping: 14, stiffness: 180}});
  return <span style={{opacity: p, transform: `translateY(${(1 - p) * 24}px) scale(${1 + 0.06 * (1 - pop)})`}}>{text}</span>;
};
```
- `spring()` : défauts mass 1, damping 10, stiffness 100 **[src]** — damping 10 rebondit trop pour du texte ; damping ≥ 14 ou `overshootClamping: true` pour des captions. Choix de ressort : `motion-spring-physics`.
- Captions façon TikTok : `createTikTokStyleCaptions({captions, combineTokensWithinMilliseconds})` de `@remotion/captions` regroupe les tokens horodatés en pages ; valeur basse = mot à mot **[src]**. Pour respecter §6, viser des pages de 1 200-2 000 ms **[craft]** (≈ 3-5 mots à 150 wpm).
- Beat grid : `const beat = (n: number) => Math.round(offsetF + n * fps * 60 / bpm);`
- Audio : `<Audio>` de `@remotion/media` ; `volume` en nombre de préférence, `trimBefore` en frames **[src]**. Projets plus anciens : `<Audio>` / `<Html5Audio>` de `remotion`, mêmes props.
- « Markers » côté Remotion : il n'y a pas de markers de timeline ; les cues sont des **données** (tableau `{scene, ms}` ou mots horodatés de la transcription) passées en `props`, et chaque scène/accent se positionne avec `<Sequence from={f(ms)}>` ou `Series`.

---

## 9. After Effects — workflow

Structure de projet **[craft]** :
```
00_MASTER_16x9 (1920×1080, 25 ou 30 fps)  ← VO, MUSIC, SFX, CAPTIONS, précomps scènes
  SC_010 … SC_090 (précomps à la durée exacte de la shot list)
01_MASTER_9x16 (1080×1920) ← mêmes précomps recadrées, pas ré-animées si possible
_EG_ (textes exposés en Essential Graphics : titres, CTA, captions → versions langues sans ouvrir les précomps)
_GUIDES_ (calque guide : safe zones EBU 5 % / gabarit 9:16)
```
- Poser les cues : sélectionner le calque VO, preview, touche `*` du pavé numérique à chaque mot accentué → markers de calque ; renommer le commentaire avec le n° de scène (« 020 ») ou le mot.
- Markers de **composition** = débuts de scène (coupe) ; markers de **calque** VO = mots accentués.
- Animation pilotée par markers (le calque démarre son anim au dernier marker passé, lead 2 frames) :
```js
// sur Opacity/Scale/Position d'un calque — markers posés sur le calque VO
var vo = thisComp.layer("VO"); var lead = 2 * thisComp.frameDuration;
var n = 0;
if (vo.marker.numKeys > 0) { n = vo.marker.nearestKey(time + lead).index;
  if (vo.marker.key(n).time > time + lead) n--; }
// mul()/add() : obligatoires avec le moteur JavaScript d'AE (pas d'opérateurs sur les tableaux)
if (n == 0) { mul(value, 0); } else {                  // caché avant le 1er cue
  var t = time + lead - vo.marker.key(n).time;
  var d = 6 * thisComp.frameDuration;                  // entrée 6 frames
  ease(t, 0, d, mul(value, 0), value);                 // marche pour Opacity (scalaire) et Scale ([x,y])
}
```
- Lire un marker par son commentaire : `thisComp.marker.key(1).comment`, `.duration` (s) **[src]**.
- Beat (expression de pulse sur Scale) :
```js
var bpm = 120, offset = 0;                 // offset en s : 1er downbeat
var spb = 60 / bpm; var t = Math.max(0, time - offset) % spb;
var k = (time < offset) ? 0 : Math.exp(-t * 12);   // décroissance du pulse
mul(value, 1 + 0.05 * k);
```
- Courbes : `motion-easing` (conversion influence AE ↔ cubic-bezier).

---

## 10. Effets signature (index)

Catalogue complet (quand / éviter / paramètres / code Remotion et AE) : [references/effects.md](references/effects.md).

- **Ouverture** : cold open (moment fort de l'acte 3 en f0), open loop (tease < 3 s, payoff à 60-85 %), pattern interrupt (1 rupture / 3-6 s dans les 15 premières s), title drop (downbeat, tenue ≥ 1,5 s).
- **Coupe** : smash cut (0 f, audio coupé net), cut on action (2-4 f après le début du geste), VO pre-lap (6-12 f), match cut sur le mot (attaque − 2 f, forme alignée au px), jump cut (silences > 300 ms, punch-in 1,12-1,20 alterné).
- **Rythme** : kinetic montage on beat (4 → 2 → 1 → ½ beat jusqu'au hit), règle de trois (3e item 1,5-2× plus long).
- **Son** : drop-out (musique coupée en 2-4 f, silence 8-24 f), riser → hit (fin du riser sur le hit), record scratch freeze (tenue 1,5-3 s).
- **Fin** : callback / bookend (même cadrage au px), button (15-45 f après le CTA tenu).

---

## 11. Pacing par plateforme

| Plateforme | Format | Durée | Spécificités vérifiées | Règles [craft] |
|---|---|---|---|---|
| TikTok | 9:16, ≥ 720p | — | proposition dans les 3 premières s, hook dans les 6 ; son/musique recommandés ; 5-10 mots/s de texte ; zone UI à respecter [src] | cut ou changement d'état toutes les 1-2 s dans les 5 premières s ; captions incrustées |
| Reels (Meta) | 9:16 1080×1920 | — | Safe Zone Guardrail dans Ads Manager [craft/tiers] | idem TikTok, CTA au-dessus de la barre UI |
| YouTube Shorts | carré ou vertical | ≤ 3 min [src] | — | boucle : la dernière frame raccorde à la première |
| YouTube long | 16:9 | libre | end screen : vidéo ≥ 25 s, 5-20 dernières s, ≤ 4 éléments en 16:9 [src] ; encodage : `motion-video-compositing` | hook 5-15 s, chapitres, captions fermées (.srt) |
| LinkedIn | 16:9, 1:1, 4:5, 9:16 | 3 s-30 min ; 15-30 s pour tous les placements ; in-stream ≤ 90 s [src] | < 30 fps, MP4 H.264, 75 Ko-500 Mo, sous-titres SRT texte seul [src] | lecture auto sans son → captions incrustées OU SRT ; ton factuel, chiffre dans le hook |

Décisions :
- **Si diffusion feed (TikTok/Reels/Shorts/LinkedIn)** → captions **incrustées** (le spectateur démarre sans son ; LinkedIn le dit explicitement pour l'autoplay). + SRT quand la plateforme l'accepte (indexation, accessibilité réglable).
- **Si LinkedIn** → exporter à 25 ou 24 fps (spec < 30 fps) ; animer à 25 fps dès le départ plutôt que convertir 30→25 (frames dupliquées/sautées).
- **Si un master sert plusieurs formats** → animer en 9:16 safe d'abord si le social est prioritaire ; le 16:9 se compose autour, l'inverse coupe le texte.
- **Si la vidéo dure > 60 s en social** → elle doit marcher en 15 s coupée : livrer un cutdown, pas compter sur la rétention.

### End cards [craft sauf mention]
- **YouTube** : end screen dans les 5-20 dernières s, vidéo ≥ 25 s, 4 éléments max en 16:9 [src]. Prévoir dans le montage une plage **vide** de 10-20 s (fond animé lent, musique qui se résout) avec emplacements réservés ; pas de texte important sous les éléments, ils le masquent.
- **Spot / brand** : logo + 1 CTA + URL, tenue 2-3 s immobile, entrée ≤ 20 f ; musique qui résout sur le downbeat de l'entrée du logo. Mentions légales ≥ temps de lecture BBC (§6).
- **Social vertical** : pas d'end card > 1,5 s (la plateforme relance la boucle) ; CTA intégré au dernier plan de contenu, ou raccord de boucle (effects.md §13).

---

## 12. Accessibilité

- **WCAG 1.2.2 (A)** : captions pour tout audio préenregistré dans un média synchronisé ; elles incluent dialogues, **identification du locuteur** et sons signifiants (SFX, musique) [src]. Captions incrustées (open) et fermées sont toutes deux des techniques suffisantes [src] → les captions burned-in doivent donc aussi transcrire `[musique tendue]`, `[bip]` si l'info en dépend.
- **WCAG 2.3.1 (A)** : ≤ 3 flashs généraux et ≤ 3 flashs rouges par seconde, ou surface cumulée sous le seuil (25 % d'un champ de 10° ≈ 341×256 px à 1024×768) [src]. Flash = variation de luminance relative ≥ 10 % avec image sombre < 0,80 ; rouge saturé = R/(R+G+B) ≥ 0,8 [src]. **[dérivé]** à 30 fps : jamais d'alternance clair/sombre plus rapide que 1 inversion toutes les 5 frames sur grande surface. Strobes sur beat 140 bpm (2,33 beats/s → OK seulement si 1 flash/beat, pas 2). Recettes glitch sûres : `motion-style-glitch-digital`.
- **Reduced motion** (vidéo embarquée web) : `prefers-reduced-motion: reduce` → pas d'autoplay, poster statique + bouton play ; si autoplay en boucle > 5 s, contrôles pause (détails : `motion-choreography` §10).
- Contraste texte sur vidéo : fond (bande ou ombre portée) sous captions ; ne jamais compter sur la couleur du plan.
- Texte clé jamais uniquement dans la VO ni uniquement à l'écran pour l'info critique (prix, URL, date) : les deux.

---

## 13. Anti-patterns

| Anti-pattern | Pourquoi c'est faux | Correctif |
|---|---|---|
| Logo/intro de marque en 0-3 s | brûle la fenêtre de hook TikTok (3 s) sur zéro info | hook d'abord, logo au CTA (`motion-logo-reveal`) |
| Captions = transcription intégrale en blocs de 3 lignes | dépasse 20 cps, masque l'image | pages 3-5 mots, ≤ 42 car./ligne (25 en 9:16) |
| Animer chaque mot | plus d'accent = plus d'accent nulle part | 1-2 accents par phrase |
| Transition décorative à chaque coupe | la transition devient le sujet, le rythme s'alourdit | cut par défaut ; transition = changement de lieu/temps/acte |
| Whoosh posé au début du mouvement | le son arrive avant qu'il se passe quelque chose, puis meurt au pic | corps du whoosh sur le pic de vitesse, pre-roll 4-6 f |
| Musique au même niveau du début à la fin | la VO se bat avec elle, puis le CTA n'a pas de résolution | ducking −12/−18 dB sous VO, remontée sur le packshot |
| Mix « le plus fort possible » | normalisé à la baisse par la plateforme, dynamique perdue | cible LUFS §7.2 |
| Changer le timing après l'animatic | reprise de toutes les scènes animées | gate de validation §4.2 |
| CTA à 2 actions | aucune n'est faite | 1 verbe, 1 destination |

---

## 14. Checklist avant export

- [ ] Script dans le budget mots (−10 %), CTA unique, hook compréhensible muet avant 3 s.
- [ ] Shot list : 1 idée/scène, durées en frames, chaque scène ≥ temps de lecture de son texte.
- [ ] VO finale recalée, cues re-mesurées ; accents visuels à `mot − 2 f`.
- [ ] Cuts sur pauses VO ou beats ; beats calculés depuis l'origine.
- [ ] Captions : ≤ 42 car./ligne (≤ 25 en 9:16), ≤ 2 lignes (3 en 9:16), ≤ 20 cps, ≥ 20 frames, gap 2 frames, SFX signifiants transcrits.
- [ ] Safe zones : 5 % EBU en 16:9 ; bande 9:16 vérifiée sur gabarit plateforme.
- [ ] Pas plus de 3 flashs/s ; test PEAT/Harding si effets stroboscopiques.
- [ ] Mix : VO intelligible son de téléphone, ducking actif, loudness cible §7.2, true peak ≤ −1 dB.
- [ ] Exports : YouTube H.264 8 Mbps 1080p30, AAC 48 kHz ; LinkedIn < 30 fps, ≤ 500 Mo + SRT ; 9:16 1080×1920 pour TikTok/Reels/Shorts.
- [ ] Visionnage complet **son coupé** puis **image cachée** : chaque version doit transmettre le message.

---

## Sources (consultées)
- Remotion — calculateMetadata : https://www.remotion.dev/docs/calculate-metadata
- Remotion — TransitionSeries : https://www.remotion.dev/docs/transitions/transitionseries
- Remotion — Sequence : https://www.remotion.dev/docs/sequence — Series : https://www.remotion.dev/docs/series
- Remotion — spring : https://www.remotion.dev/docs/spring — interpolate : https://www.remotion.dev/docs/interpolate
- Remotion — Audio (@remotion/media) : https://www.remotion.dev/docs/media/audio
- Remotion — getAudioDurationInSeconds (déprécié) : https://www.remotion.dev/docs/get-audio-duration-in-seconds — Mediabunny metadata : https://www.remotion.dev/docs/mediabunny/metadata
- Remotion — createTikTokStyleCaptions : https://www.remotion.dev/docs/captions/create-tiktok-style-captions
- BBC Subtitle Guidelines : https://www.bbc.co.uk/accessibility/forproducts/guides/subtitles/
- Netflix English (USA) Timed Text Style Guide : https://partnerhelp.netflixstudios.com/hc/en-us/articles/217350977-English-USA-Timed-Text-Style-Guide
- Netflix Subtitle Timing Guidelines : https://partnerhelp.netflixstudios.com/hc/en-us/articles/360051554394-Timed-Text-Style-Guide-Subtitle-Timing-Guidelines
- EBU R 95 Safe areas : https://tech.ebu.ch/publications/r095
- W3C — Understanding SC 2.3.1 : https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html
- W3C — Understanding SC 1.2.2 : https://www.w3.org/WAI/WCAG22/Understanding/captions-prerecorded.html
- YouTube — Recommended upload encoding settings : https://support.google.com/youtube/answer/1722171
- YouTube — Shorts length : https://support.google.com/youtube/answer/15424877
- YouTube — Add end screens to videos : https://support.google.com/youtube/answer/6388789
- Remotion — Freeze : https://www.remotion.dev/docs/freeze
- Spotify for Artists — Loudness normalization : https://support.spotify.com/us/artists/article/loudness-normalization/
- Apple Podcasts — Audio requirements : https://podcasters.apple.com/support/audio-requirements
- EBU R 128 : https://tech.ebu.ch/publications/r128
- Murch's Rule of Six (UT Austin RTF wiki) : https://cloud.wikis.utexas.edu/wiki/spaces/rtf318/pages/80022510/Murch+s+Rule+of+Six
- TikTok Ads — Creative best practices : https://ads.tiktok.com/help/article/creative-best-practices?lang=en
- LinkedIn — Video ads specifications : https://www.linkedin.com/help/linkedin/answer/85306
- After Effects Expression Reference — MarkerKey : https://ae-expressions.docsforadobe.dev/objects/markerkey/
- ITU-R BT.1359 — Relative timing of sound and vision : https://www.itu.int/rec/R-REC-BT.1359
