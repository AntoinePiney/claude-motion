# Effets signature — montage, narration, son

Retour : [../SKILL.md](../SKILL.md). Effets d'écriture et de montage qui se décident **au script / à l'animatic**, pas à l'animation. Les effets d'image (speed ramp, whip pan, dolly zoom, shake, light leak, roto pop-out…) sont dans `motion-video-compositing` > references/effects.md.

Toutes les valeurs sont **[craft]** (conventions de montage) sauf mention. Frames à 25 / 30 fps. Helpers Remotion communs :

```ts
import {interpolate} from 'remotion';
export const f = (ms: number, fps: number) => Math.round((ms / 1000) * fps);
export const beat = (n: number, fps: number, bpm: number, offsetF = 0) => Math.round(offsetF + (n * fps * 60) / bpm);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
```

---

## 1. Cold open
**Ce que c'est** : on lâche le spectateur au milieu de l'action (le moment le plus fort ou le plus étrange), sans titre ni logo ; le contexte arrive après.
**Quand** : brand film, case study, social. **Éviter** : explainer purement pédagogique où le moment fort n'a pas de sens sans contexte.
**Paramètres** : 2-5 s de cold open, coupe sèche sur la première image « normale » ; le titre (title drop, §14) tombe à la fin du cold open, sur un downbeat.
**Règle d'écriture** : extraire du script la phrase ou l'image de l'acte 3 (résultat, chiffre, chute) et la placer en f0. Elle doit être compréhensible muette.

## 2. Open loop (tease → payoff)
**Ce que c'est** : une question ou un résultat montré partiellement au début, résolu plus tard (« le 3e point change tout »). Effet Zeigarnik appliqué à la rétention.
**Quand** : listicle, tutoriel, vidéo > 30 s. **Éviter** : < 15 s (pas le temps de payer), ou promesse non tenue (taux de rejet, commentaires négatifs).
**Paramètres** : tease dans les 3 premières s ; payoff entre 60 % et 85 % de la durée ; un rappel visuel discret (compteur « 2/3 », vignette floutée) à mi-parcours.
```tsx
// vignette du payoff floutée en coin pendant l'attente, nette au payoff
const blur = interpolate(frame, [payoffF - 8, payoffF], [24, 0], clamp);
<Img src={staticFile('payoff.jpg')} style={{filter: `blur(${blur}px)`, width: 220, position: 'absolute', right: 65, top: 300}} />
```

## 3. Pattern interrupt
**Ce que c'est** : rupture volontaire du motif établi (cadrage, couleur, son, vitesse) pour relancer l'attention.
**Quand** : social, toutes les 3-6 s dans les 15 premières s ; puis toutes les 6-10 s. **Éviter** : sur une phrase porteuse d'information (l'interruption mange le mot).
**Paramètres** : une rupture = un seul paramètre qui change fort (cadrage ×1,3 punch-in, inversion de palette, cut au noir 2 f, silence 6 f). Placer sur la pause de VO entre deux phrases.
**Shot list** : colonne « Motion » marquée `INT` pour les vérifier en lecture : si deux INT sont à < 2 s, en retirer un.

## 4. Smash cut
**Ce que c'est** : coupe brutale entre deux plans au contraste maximal (calme → chaos, promesse → réalité), souvent au milieu d'une phrase ou d'un son.
**Quand** : comédie, PAS (problème agité), avant/après. **Éviter** : brand premium lent, sauf une fois comme climax.
**Paramètres** : 0 f de transition ; couper l'audio de A **en même temps** (pas de L-cut) ; B commence plein volume ou en silence total. La VO de A peut être coupée au milieu d'un mot (le contraste est le gag).
```tsx
<Sequence durationInFrames={cutF}><SceneCalm /><Audio src={staticFile('ambiance.wav')} /></Sequence>
<Sequence from={cutF}><SceneChaos /><Audio src={staticFile('chaos.wav')} volume={1} /></Sequence>
```

## 5. Cut on action
**Ce que c'est** : on coupe pendant un mouvement, le plan suivant reprend le même mouvement ; l'œil suit le geste et ne voit pas la coupe.
**Quand** : enchaîner deux cadrages du même objet (produit qui tourne, carte qui glisse). **Éviter** : sur un objet immobile (il n'y a rien pour masquer la coupe).
**Paramètres** : couper 2-4 f après le **début** du mouvement dans A ; B reprend au même stade (même vitesse, même direction écran). Chevauchement d'action 0-2 f (montrer 1 f du geste deux fois masque mieux qu'en sauter une).
```js
// AE : B démarre son anim au cut, avec la phase atteinte dans A
// sur Rotation de B (A tourne de 0 à 180° en 20 f, cut à la frame 3 du mouvement)
var cut = thisComp.marker.key("CUT").time, d = 20 * thisComp.frameDuration;
ease(time, cut - 3 * thisComp.frameDuration, cut - 3 * thisComp.frameDuration + d, 0, 180);
```

## 6. VO pre-lap (J-cut écrit)
**Ce que c'est** : la phrase de la scène suivante démarre sous l'image précédente.
**Quand** : enchaînement d'idées dans un explainer ; la coupe paraît motivée par la voix. **Éviter** : avant un smash cut ou un title drop.
**Paramètres** : VO en avance de 6-12 f sur la coupe image. Dans la shot list, le TC du cut = attaque du mot + 6-12 f. Le L-cut inverse (VO qui déborde) sert à tenir un plan de réaction.

## 7. Match cut sur le mot
**Ce que c'est** : l'image change exactement sur le mot qui la nomme, et la forme est conservée d'un plan à l'autre (« le **cercle** de la tasse » → logo circulaire).
**Quand** : transition entre deux actes, rebrand. **Éviter** : si les deux formes ne peuvent pas être alignées au pixel.
**Paramètres** : cut sur la frame d'attaque du mot − 2 f (lead visuel), forme identique en position/taille sur les 2 frames de part et d'autre. Écrire le mot pivot en fin de phrase.

## 8. Kinetic montage on beat (accélération)
**Ce que c'est** : série de plans courts coupés sur la musique, dont la durée se divise par deux à chaque groupe (4 beats → 2 → 1 → ½) jusqu'à un hit.
**Quand** : montée vers une révélation, sizzle, récap de fonctionnalités. **Éviter** : sous une VO dense (aucun plan n'est lu).
**Paramètres** : à 120 bpm/30 fps, 1 beat = 15 f ; groupes 60/60, 30×2, 15×4, 8×4 (½ beat), puis hit. Plans ≥ 6 f (en dessous : flash, vérifier WCAG 2.3.1 si alternance clair/sombre).
```tsx
// durées en frames calculées depuis l'origine (pas d'arrondi cumulé)
const pattern = [4, 4, 2, 2, 1, 1, 1, 1, 0.5, 0.5, 0.5, 0.5]; // en beats
let acc = 0;
const cuts = pattern.map((b) => { const s = beat(acc, fps, bpm); acc += b; return {from: s, dur: beat(acc, fps, bpm) - s}; });
{cuts.map((c, i) => <Sequence key={i} from={c.from} durationInFrames={c.dur}><Shot i={i} /></Sequence>)}
```

## 9. Record scratch freeze-frame
**Ce que c'est** : l'image se fige, son de vinyle rayé ou coupure nette, une VO ou un texte commente (« Oui, c'est moi. Laissez-moi vous expliquer. »). Device narratif de cold open.
**Quand** : ton léger, social, case study autodérisoire. **Éviter** : brand luxe, sujet sérieux.
**Paramètres** : freeze sur une frame à forte expression (pic du geste) ; scratch 6-10 f avant le freeze, musique coupée sur la frame du freeze ; tenue 1,5-3 s ; contour blanc + cut-out du sujet (effet image : `motion-video-compositing`).
```tsx
import {Freeze} from 'remotion';
<Freeze frame={freezeF} active={(fr) => fr >= freezeF}><Scene /></Freeze>
<Sequence from={freezeF - 8} durationInFrames={20}><Audio src={staticFile('scratch.wav')} /></Sequence>
```

## 10. Drop-out (silence avant le hit)
**Ce que c'est** : la musique (et parfois tout le son) disparaît 0,3-1 s juste avant le moment clé ; le hit arrive dans le silence.
**Quand** : révélation produit, chiffre clé, logo. **Éviter** : plus d'une fois par minute.
**Paramètres** : fade musique 2-4 f (un fondu long tue l'effet), silence 8-24 f, hit sur la frame d'impact visuel. Le dernier mot de VO avant le silence est le mot clé.
```tsx
const music = interpolate(frame, [hitF - 18, hitF - 15, hitF, hitF + 1], [1, 0, 0, 1], clamp);
<Audio src={staticFile('music.wav')} volume={music * 0.5} />
```
```js
// AE : Audio Levels de la musique, marker de comp "HIT"
var h = thisComp.marker.key("HIT").time, fd = thisComp.frameDuration;
var db = (time < h - 18*fd) ? 0 : (time < h - 15*fd) ? linear(time, h-18*fd, h-15*fd, 0, -60) : (time < h) ? -60 : 0;
[db, db]
```

## 11. Riser → hit
**Ce que c'est** : montée (riser, reverse cymbal, white noise sweep) qui se termine exactement sur le hit visuel.
**Quand** : transition d'acte, logo. **Éviter** : sous la VO (masquage des consonnes).
**Paramètres** : riser de 1-4 mesures, **fin** calée sur le hit (placer à `hitF − durée`), pas le début. Reverse cymbal : pic 0-1 f avant la frame d'impact.
```tsx
<Sequence from={hitF - riserFrames} durationInFrames={riserFrames + 2}><Audio src={staticFile('riser.wav')} /></Sequence>
```

## 12. Règle de trois (escalade)
**Ce que c'est** : deux occurrences installent un motif, la troisième le casse ou l'amplifie (gag, chute, bénéfice principal).
**Quand** : énumération de bénéfices, comédie. **Éviter** : listes de 4+ (le 4e casse le rythme).
**Paramètres** : items 1 et 2 de durée égale (± 10 %), item 3 tenu 1,5-2× plus long ou coupé en smash cut. Item 3 = le plus fort.

## 13. Callback / bookend
**Ce que c'est** : la dernière image reprend la première (même cadrage, état transformé) ; la boucle narrative est fermée.
**Quand** : BAB, brand film, Shorts en boucle. **Éviter** : si l'état final n'est pas visiblement différent.
**Paramètres** : même composition, même position des éléments à ± 0 px ; changer un seul paramètre (couleur, objet résolu). Pour une boucle Shorts, la dernière frame doit raccorder à f0 (`motion-loops-loaders`).

## 14. Title drop
**Ce que c'est** : le nom du film / produit apparaît après le cold open ou au moment où la VO le prononce pour la première fois.
**Quand** : brand film, lancement. **Éviter** : avant le hook (anti-pattern logo en 0-3 s).
**Paramètres** : sur un downbeat, hit sonore, tenue ≥ 1,5 s, sortie par cut. Si la VO dit le nom : titre lisible 2 f avant l'attaque du mot. Animation du titre : `motion-kinetic-type` / `motion-logo-reveal`.

## 15. Jump cut (resserrage)
**Ce que c'est** : coupes dans un même plan fixe (face caméra) pour supprimer les silences ; saut visible assumé.
**Quand** : talking head social, UGC. **Éviter** : sur des plans larges (le saut ressemble à une erreur).
**Paramètres** : silences > 300 ms supprimés ; alterner cadrage 1,00 / 1,12-1,20 (punch-in numérique) toutes les 1-3 coupes pour transformer le saut en changement de valeur de plan (règle des 30°, voir SKILL.md). Source ≥ 1,2× la résolution de sortie.

## 16. Button
**Ce que c'est** : un dernier temps de 0,5-2 s après la fin « officielle » (réplique, clin d'œil, objet qui tombe) avant le noir ou la boucle.
**Quand** : social, campagne à ton léger. **Éviter** : quand il retarde un CTA payant ; le button vient **après** le CTA tenu, jamais à la place.
**Paramètres** : CTA tenu ≥ 2 s, puis button 15-45 f, puis noir 0-6 f ou raccord de boucle.
