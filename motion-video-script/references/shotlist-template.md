# Template script + shot list, exemple 30 s

Retour : [../SKILL.md](../SKILL.md)

---

## 1. Fiche projet (à remplir avant d'écrire)

```
PROJET        :
OBJECTIF      : (1 action mesurable : inscription, clic, mémorisation du nom)
CIBLE         : (rôle + situation, pas une démographie)
MESSAGE UNIQUE: (1 phrase ≤ 12 mots)
PLATEFORMES   : [ ] TikTok [ ] Reels [ ] Shorts [ ] YouTube [ ] LinkedIn [ ] site
FORMATS       : [ ] 16:9 1920×1080 [ ] 9:16 1080×1920 [ ] 1:1 [ ] 4:5 1080×1350
CADENCE       : 25 fps (LinkedIn / broadcast EU) | 30 fps | 24 fps
DURÉE         : 15 / 30 / 60 / 90 s     -> budget mots @150 wpm : 34 / 68 / 134 / 198
STRUCTURE     : PSC | AIDA | PAS | BAB | Demo-first | Listicle | Témoignage | Manifeste
HOOK          : H1…H10 (voir structures-hooks.md)
CTA           : verbe + objet + destination
MUSIQUE       : titre / bpm / frames par beat (= fps × 60 / bpm) / 1er downbeat (frame)
VOIX          : genre, débit cible (wpm), ton ; scratch VO le :
DA            : skill motion-style-* retenu
LIVRABLES     : master + cutdowns + SRT + versions langues
```

---

## 2. Script deux colonnes (VO | écran)

```
| T (s)  | VO (mots)                            | TEXTE ÉCRAN (mots)   | NOTE VISUELLE          |
|--------|--------------------------------------|----------------------|------------------------|
| 0-3    |                                  ( ) |                  ( ) |                        |
| 3-8    |                                  ( ) |                  ( ) |                        |
| ...    |                                      |                      |                        |
| TOTAL  | ___ mots -> ___ s @150 wpm           |                      |                        |
```
Souligner dans la VO le **mot accentué** de chaque phrase : c'est le cue d'animation.

---

## 3. Shot list (vierge)

```
| #   | TC in       | Durée (f) | VO                 | Texte écran | Visuel | Motion (cue = mot souligné) | Transition -> | SFX / musique |
|-----|-------------|-----------|--------------------|-------------|--------|-----------------------------|---------------|---------------|
| 010 | 00:00:00:00 |           |                    |             |        |                             |               |               |
| 020 |             |           |                    |             |        |                             |               |               |
| 030 |             |           |                    |             |        |                             |               |               |
```
Contrôles par ligne : durée (f) ≥ VO de la scène + 6-12 f ; texte écran tenu ≥ max(1 s, 0,3 s/mot) ; ≤ 42 car./ligne (25 en 9:16).

---

## 4. Exemple rempli — spot 30 s, 16:9, 25 fps, musique 100 bpm

Produit fictif « Relevé » (comptes rendus de réunion automatiques). Les chiffres du script sont des **placeholders** à remplacer par des données réelles et sourcées.

Musique 100 bpm @25 fps → **15 frames par beat** (dérivé : 25 × 60 / 100), mesure 4/4 = 60 f. Tous les cuts tombent sur des multiples de 15. Structure PSC, hook H1 (chiffre choc). VO : 64 mots → 25,6 s @150 wpm, reste 4,4 s de respiration + packshot.

| # | TC in | Durée (f) | VO | Texte écran | Visuel | Motion | Transition → | SFX / musique |
|---|---|---|---|---|---|---|---|---|
| 010 | 00:00:00:00 | 75 | « Quatre heures par semaine en **comptes rendus**. » (7) | **4 h / semaine** | calendrier plein, cases grises | odometer 0 → 4 h de f0 à f12, état lisible f12 ; cases qui se remplissent en stagger 1 f | hard cut f75 (beat 5) | tic-tac 15 f/beat, hit sur « 4 h » |
| 020 | 00:00:03:00 | 120 | « Prendre des notes, mettre au propre, envoyer. Et personne ne les **lit**. » (12) | Notes → Propre → Envoi | 3 icônes en ligne, puis mail « non lu » | 3 icônes entrent sur 3 beats (f0, f15, f30), badge « 0 ouverture » pop sur « lit » − 2 f | cut f195 (beat 13) | 3 clics doux, « bonk » discret sur « lit » |
| 030 | 00:00:07:20 | 150 | « Relevé écoute la réunion et rédige le compte rendu **pendant que vous parlez**. » (13) | **Rédigé en direct** | fenêtre visio + document qui s'écrit à droite | texte du doc en typewriter 2 car./f calé sur la VO ; palette passe désaturée → couleur marque (f0-f20) | container transform vers le doc (18 f) | musique : entrée basse/batterie |
| 040 | 00:00:13:20 | 150 | « Décisions, tâches, responsables : tout est extrait et envoyé dans **Slack** en fin d'appel. » (14) | Décisions · Tâches · Responsables | doc qui se scinde en 3 cartes, cartes qui partent vers une interface de messagerie | 3 cartes en stagger 4 f sur chaque mot ; envoi arc + motion blur sur « Slack » | slide X 15 f | 3 « tick » + whoosh 8 f avant l'arrivée |
| 050 | 00:00:19:20 | 120 | « Deux mille équipes l'utilisent déjà. Gain moyen : **trois heures** par semaine. » (12) | **2 000 équipes** / **−3 h / sem.** | logos clients en grille, puis chiffre géant | grille reveal par cellule (`motion-style-swiss-kinetic`), compteur 4 h → 1 h barré | cut f615 | hit sur « trois heures » |
| 060 | 00:00:24:15 | 135 | « Essayez Relevé gratuitement sur **relevé.app**. » (6) | **relevé.app** + bouton « Essai gratuit » | logo + URL, fond couleur marque | logo reveal 20 f (`motion-logo-reveal`), URL entre sur « relevé.app » − 2 f, puis **hold immobile ≥ 50 f** | — | musique résout sur le downbeat f720 (mesure 13), ducking relâché |

Vérifications sur l'exemple :
- Somme des durées : 75 + 120 + 150 + 150 + 120 + 135 = **750 f = 30 s** @25 fps.
- Scène 020 : 12 mots VO = 4,8 s = 120 f → scène = VO pile ; respiration prise dans le pré-roll du cue de 030. Si la scratch VO dépasse, passer 020 à 135 f et 030 à 135 f (garder les multiples de 15).
- Texte écran 010 « 4 h / semaine » (3 mots) : lisible de f12 à f75 = 2,5 s ≥ 1 s. OK.
- Scène 050 : texte non dit tel quel (« 2 000 équipes » est dit, logos non) → logos sans lecture obligatoire.
- LinkedIn : 25 fps conforme (< 30 fps), captions incrustées + SRT.

---

## 5. Shot list → données Remotion

```ts
// shotlist.ts — source de vérité unique : la même table pilote l'animatic et le rendu final
export const FPS = 25;
export const BPM = 100;
export const SHOTS = [
  {id: '010', frames: 75,  vo: 'Quatre heures par semaine en comptes rendus.', cueWord: 'comptes', screen: '4 h / semaine', transition: 'cut'},
  {id: '020', frames: 120, vo: 'Prendre des notes, mettre au propre, envoyer. Et personne ne les lit.', cueWord: 'lit', screen: 'Notes → Propre → Envoi', transition: 'cut'},
  {id: '030', frames: 150, vo: 'Relevé écoute la réunion et rédige le compte rendu pendant que vous parlez.', cueWord: 'pendant', screen: 'Rédigé en direct', transition: 'container'},
  {id: '040', frames: 150, vo: "Décisions, tâches, responsables : tout est extrait et envoyé dans Slack en fin d'appel.", cueWord: 'Slack', screen: 'Décisions · Tâches · Responsables', transition: 'slide'},
  {id: '050', frames: 120, vo: "Deux mille équipes l'utilisent déjà. Gain moyen : trois heures par semaine.", cueWord: 'trois', screen: '2 000 équipes', transition: 'cut'},
  {id: '060', frames: 135, vo: 'Essayez Relevé gratuitement sur relevé.app.', cueWord: 'relevé.app', screen: 'relevé.app', transition: 'none'},
] as const;

// garde-fous exécutés au build (animatic)
const fpb = (FPS * 60) / BPM;                                     // 15
const words = (s: string) => s.trim().split(/\s+/).length;
SHOTS.forEach((s) => {
  const voFrames = Math.ceil((words(s.vo) / 150) * 60 * FPS);    // 150 wpm
  if (voFrames > s.frames) console.warn(`${s.id}: VO ${voFrames}f > scène ${s.frames}f`);
  if (s.frames % fpb !== 0) console.warn(`${s.id}: durée hors grille beat (${fpb}f)`);
  const longest = Math.max(...s.screen.split('\n').map((l) => l.length));
  if (longest > 42) console.warn(`${s.id}: ligne écran ${longest} car. > 42`);
});
```

Les positions exactes des mots (`cueWord`) viennent ensuite de la transcription horodatée de la VO finale ; l'estimation 150 wpm ne sert qu'à l'animatic.

---

## 6. After Effects — équivalent

- Importer la shot list (CSV) dans un tableur → créer une précomp `SC_010`… par ligne à la durée en frames.
- Calque `VO` dans `00_MASTER` : markers de composition = TC in de chaque ligne (commentaire = n° de scène) ; markers de calque VO = mots soulignés.
- Le texte écran passe par Essential Graphics (propriétés maîtres) pour éditer les cartons et décliner les langues sans ouvrir les précomps.
