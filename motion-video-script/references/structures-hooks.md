# Structures, hooks et timings d'actes

Retour : [../SKILL.md](../SKILL.md). Les timings d'actes sont des **conventions de métier [craft]** construites sur deux contraintes publiées : proposition dans les 3 premières secondes, hook dans les 6 premières (TikTok Ads) et débit VO 150 wpm = 2,5 mots/s. Budgets de mots **[dérivé]** à 150 wpm, arrondis bas.

---

## 1. Timings d'actes par durée

### 15 s — AIDA compressé (social, pre-roll court)
| Acte | Secondes | @25 fps | @30 fps | Mots VO | Contenu |
|---|---|---|---|---|---|
| Hook / Attention | 0-2 | f0-50 | f0-60 | ≤ 5 | sujet + tension, texte écran dès f0 |
| Intérêt (proposition) | 2-5 | f50-125 | f60-150 | 7 | ce que c'est, en une phrase |
| Désir (démo / preuve) | 5-12 | f125-300 | f150-360 | 17 | 1 bénéfice montré, pas 3 |
| Action | 12-15 | f300-375 | f360-450 | 5 | CTA + logo, hold ≥ 1 s |
Total ≈ 34 mots. Pas d'acte « problème » séparé : il est dans le hook.

### 30 s — PSC (spot, explainer court)
| Acte | Secondes | @25 fps | @30 fps | Mots VO |
|---|---|---|---|---|
| Hook | 0-3 | f0-75 | f0-90 | 7 |
| Problème | 3-8 | f75-200 | f90-240 | 12 |
| Solution (2 features max) | 8-20 | f200-500 | f240-600 | 30 |
| Preuve (chiffre, logo client, témoignage) | 20-25 | f500-625 | f600-750 | 12 |
| CTA + packshot | 25-30 | f625-750 | f750-900 | 7 |
Total ≈ 68 mots (budget 75 − 10 %).

### 60 s — explainer standard
| Acte | Secondes | @25 fps | @30 fps | Mots VO |
|---|---|---|---|---|
| Hook | 0-5 | f0-125 | f0-150 | 12 |
| Problème + agitation | 5-15 | f125-375 | f150-450 | 25 |
| Solution : comment ça marche (3 étapes max) | 15-40 | f375-1000 | f450-1200 | 60 |
| Preuve | 40-50 | f1000-1250 | f1200-1500 | 22 |
| CTA + packshot | 50-60 | f1250-1500 | f1500-1800 | 15 |
Total ≈ 134 mots.

### 90 s — explainer produit / onboarding
| Acte | Secondes | @25 fps | @30 fps | Mots VO |
|---|---|---|---|---|
| Hook | 0-6 | f0-150 | f0-180 | 15 |
| Problème (situation + coût) | 6-20 | f150-500 | f180-600 | 33 |
| Solution (3 étapes, 1 scène/étape) | 20-60 | f500-1500 | f600-1800 | 95 |
| Preuve (2 éléments max) | 60-75 | f1500-1875 | f1800-2250 | 35 |
| CTA + récap 3 mots | 75-90 | f1875-2250 | f2250-2700 | 20 |
Total ≈ 198 mots. Au-delà de 90 s : chapitrer (YouTube) ou découper en série.

Règles :
- **Si la durée est imposée et le script trop long** → supprimer un acte entier de « Preuve » ou une étape de « Solution », jamais raboter chaque acte de 10 %.
- **Si cutdown 30 → 15** → garder Hook + Solution (1 feature) + CTA ; le problème passe dans le texte du hook.
- **Si cutdown 15 → 6 (bumper)** → hook visuel + bénéfice + logo, sans VO ou ≤ 12 mots.

---

## 2. Catalogue de hooks (H1-H10)

Chaque hook doit fonctionner **muet** : texte écran porteur dès f0. Exemples volontairement concrets.

| # | Nom | Mécanique | Exemple (texte écran f0) | Visuel f0-f30 | Quand |
|---|---|---|---|---|---|
| H1 | **Chiffre choc** | statistique précise, non ronde | « 4 h 12 min / semaine en réunions inutiles » | compteur qui roule jusqu'à la valeur (odometer, `motion-kinetic-type`) | B2B, LinkedIn |
| H2 | **Résultat d'abord** | montrer l'état final avant le process | « Ce dashboard s'est construit seul. » | écran final, puis rewind visuel | produit visuel, Shorts |
| H3 | **Question ciblée** | question à laquelle la cible répond « oui » | « Vous exportez encore vos factures en CSV ? » | objet du problème en gros plan | SaaS, niche identifiable |
| H4 | **Contradiction** | affirme l'inverse du consensus | « Arrêtez de faire des onboarding vidéos. » | texte barré / corrigé | thought leadership |
| H5 | **Avant / après** | split screen ou wipe | « Lundi / Vendredi » | split vertical, wipe sur le beat | transformation, BAB |
| H6 | **Pattern interrupt** | mouvement/son inattendu f0-f8 | — (visuel d'abord) | objet qui tombe, cut sec, zoom 1,0→1,3 en 6 f | social, saturation de feed |
| H7 | **Liste annoncée** | promesse comptée | « 3 erreurs qui tuent vos animations » | « 1/3 » persistant en coin | organique, rétention |
| H8 | **POV / mise en situation** | la cible se reconnaît | « POV : le client demande "juste un petit changement" » | interface en vue subjective | TikTok, ton léger |
| H9 | **Démo en 1 geste** | une action produit, un résultat | « Glissez. C'est traduit. » | geste + résultat en < 2 s | app, feature launch |
| H10 | **Enjeu / perte** | ce que la cible perd sans agir | « Votre site perd 1 visiteur sur 2 en 3 s de chargement » (sourcer le chiffre) | barre de progression qui se vide | perf, urgence |

Anti-hooks : logo seul, « Bonjour, aujourd'hui nous allons… », fondu au noir d'entrée, plan d'ambiance sans sujet, chiffre non sourcé.

---

## 3. Structures nommées (détail)

### S1 — PSC (Problem → Solution → CTA)
- Problème formulé du point de vue de la cible (« vous »), pas de la marque.
- Solution = mécanique (comment), pas une liste d'adjectifs.
- Motion : problème en palette désaturée / mouvement saccadé (steps, cuts), solution en couleur de marque / mouvements fluides out-expo — contraste de rythme = contraste narratif.

### S2 — AIDA
- A : hook (§2). I : ce que c'est. D : bénéfice + preuve sensorielle (démo). A : CTA.
- Le D porte le plus de durée (40-50 %).

### S3 — PAS (Problem → Agitate → Solve)
- Agitation = conséquence chiffrée ou situation vécue, 1 scène. Ne pas dépasser 25 % de la durée : au-delà, ton anxiogène.

### S4 — BAB (Before → After → Bridge)
- Before et After au même cadrage (même layout, mêmes positions) pour que la différence soit lisible ; transition = morph ou wipe directionnel (`motion-transitions`).

### S5 — Demo-first
- 0-3 s résultat, 3-X s « voilà comment », fin = résultat à nouveau + CTA. Fonctionne en boucle (Shorts) si la dernière frame raccorde à la première.

### S6 — Listicle
- Compteur persistant « n/N » ; chaque item = 1 scène de durée égale ± 20 % ; le dernier item est le plus fort (pas le premier, sinon chute de rétention).

### S7 — Témoignage animé
- Citation courte (≤ 15 mots) en kinetic type, nom + rôle en lower third, logo client ; la VO est la voix du client si disponible.

### S8 — Manifeste / brand film
- Pas de CTA produit ; rythme calé sur la musique (cuts sur downbeats), texte écran = phrases courtes une par carton, durée tenue = règle BBC 0,3 s/mot + 0,5 s. DA : `motion-style-editorial` ou `motion-style-swiss-kinetic`.

---

## 4. Rythme de coupe par acte [craft]

| Acte | Durée de plan moyenne | Transitions |
|---|---|---|
| Hook (social) | 0,5-1,5 s | hard cuts, match cuts |
| Problème | 1,5-3 s | cuts, léger push-in |
| Solution | 2-4 s (1 étape = 1 scène) | transitions spatiales (slide, container transform) qui montrent la continuité |
| Preuve | 2-3 s par élément | cuts sur beat |
| CTA / packshot | 2-3 s tenus | une seule transition d'entrée, puis immobile |

Règle : **la durée moyenne de plan ralentit au fil de la vidéo** (hook rapide, CTA tenu). L'inverse (fin frénétique) noie le CTA.
