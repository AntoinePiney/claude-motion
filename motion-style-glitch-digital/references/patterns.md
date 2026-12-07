# Catalogue de patterns glitch / digital

Chaque pattern : **timing** (fps / paliers / durée), **paramètres**, **implémentation**, **risque WCAG**. Les valeurs marquées *(conv.)* sont des conventions de métier, pas des standards ; les autres sont dérivées (1000/fps, n = D×f) ou sourcées dans SKILL.md.

## A. Familles (choisir UNE machine source)

| Famille | Machine imitée | Signature temporelle | Effets autorisés | Interdits |
|---|---|---|---|---|
| Terminal | TTY, shell, BIOS | caractère par caractère, curseur 530 ms, `steps(n)` = n caractères | scramble, typewriter, blink, carriage-return wipe | RGB split, blur, grain |
| CRT | tube cathodique | scanlines fixes, roll linéaire lent, power-on vertical | scanlines, phosphor persistence (trail), barrel léger | slices numériques |
| VHS / analogique | bande magnétique | tracking jitter horizontal, bande de bruit qui monte, chroma bleed | décalage horizontal par ligne, RGB split léger, noise band | pixel sort, blocs carrés |
| Numérique / codec | MPEG, JPEG | blocs 8×8 / 16×16, gel de frame, datamosh | macroblocks, freeze, time displacement | scanlines |
| Brutalist web | navigateur nu | hard cuts 0 ms, pas d'ease, inversion de couleurs au hover | `step-end`, swap instantané, outline, marquee linear | gradients, glow, ombres douces |

Note : la taille 8×8 des macroblocs vient du DCT JPEG/MPEG (blocs 8×8 ; macroblocs 16×16 en MPEG). Fait technique connu, pas une source fetchée ici ; au besoin le vérifier.

## B. Patterns nommés

### 1. Hard Cut
- Timing : 0 ms. CSS `transition: none` ; GSAP `tl.set()` ; AE hold keyframe.
- Usage : changement d'état brutaliste, swap de couleur au hover.
- WCAG : si swap clair↔sombre sur grande surface, compter les flashs (hover répété manuel = déclenché par l'utilisateur, mais un auto-loop non).

### 2. Frame Snap (2-frame hold)
- Timing : chaque état tenu 2 frames @60 Hz = 33 ms.
- `ease: steps(Math.round(D * 30))` pour une anim "à 30 fps" dans un site 60 Hz.

### 3. Posterized Move (on twos / threes)
- 12 fps (83,3 ms) "on twos", 8 fps (125 ms) "on threes" d'une base 24.
- Formule : `steps(round(D × fps))`. AE : `posterizeTime(12)`.
- Sensation : stop-motion, robotique, "machine lente".

### 4. RGB Split (chromatic offset)
- Amplitude repos 0 ; burst 1–4 px texte, 0,3–0,8 % largeur image *(conv.)*.
- Canal R à gauche, B à droite (ou inverse), G au centre ; blend `screen` sur fond sombre, `multiply` sur fond clair.
- Durée burst : 2–6 frames.

### 5. Slice Displacement
- Bandes horizontales : 3–6 bandes par burst, hauteur 4–18 % *(conv.)*, décalage X ±2–12 px ou ±1–6 % largeur.
- CSS : `clip-path: inset(top% 0 bottom% 0)` avec `bottom = 100 - top - h`.
- Shader : `floor(uv.y * bands)` + `hash(band, floor(t*fps))`.

### 6. Macroblock Corruption
- Grille 8, 16 ou 32 px ; 5–15 % des blocs corrompus *(conv.)*.
- Shader (même `hash`/`tq`/`uRes` que SKILL.md § 7) :
```glsl
float B = 16.0;                                     // taille de bloc en px
vec2 cell = floor(gl_FragCoord.xy / B);
if (hash(cell + tq) > 1.0 - 0.10 * uAmount) {       // ~10 % des blocs à uAmount=1
  vec2 src = cell + floor(vec2(hash(cell + 1.7), hash(cell + 3.1)) * 6.0 - 3.0); // bloc voisin ±3
  uv = (src * B + mod(gl_FragCoord.xy, B)) / uRes;  // recopie le contenu d'un autre bloc
}
```

### 7. Datamosh-like (motion bleed)
- Vrai datamosh = suppression des I-frames d'un flux codé ; les P-frames (vecteurs de mouvement) s'appliquent alors à l'image précédente.
- Web : ping-pong framebuffer, frame N = frame N−1 déplacée par la différence (ou un flow field), mix 0,9–0,97 avec le passé *(conv.)*.
- AE : *Time Displacement* (map = calque à bandes) ou *Echo* ; ou export avec I-frames supprimés via outil dédié.
- Durée : 0,5–2 s puis "I-frame" = hard cut vers image propre.

### 8. Freeze Frame Stutter
- Répéter un état : séquence de frames `1,2,3,3,3,4,2,5` (rétro-saut).
- GSAP : timeline de `tl.set` lisant des positions pré-calculées dans le désordre.
- AE : *Time Remap* + `posterizeTime(6)` + `valueAtTime(time - random(0,0.2))` seedé.

### 9. Text Scramble / Decode
- Résolution gauche→droite, chaque caractère tourne 3–8 frames avant de se fixer *(conv.)*, rafraîchissement 30–60 ms.
- GSAP ScrambleText : `speed` 0,3–0,5, `revealDelay` 0,2–0,4 s, `tweenLength:false` en monospace.
- Vanilla :
```js
function scramble(el, final, { chars = "!<>-_\\/[]{}=+*^?#", fps = 24, spread = 12 } = {}) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = final; return; }
  const start = [...final].map((_, i) => i + Math.floor(Math.random() * spread));
  let f = 0; el.setAttribute("aria-label", final);
  const id = setInterval(() => {
    el.textContent = [...final].map((c, i) =>
      f >= start[i] || c === " " ? c : chars[(Math.random() * chars.length) | 0]).join("");
    if (++f > Math.max(...start)) clearInterval(id);
  }, 1000 / fps);
}
```
  Durée totale ≈ (len + spread) / fps : 14 caractères, spread 12, 24 fps → ≈ 1,08 s.
- a11y : `aria-label` = texte final ; contenu animé `aria-hidden` si on clone.

### 10. Typewriter + Cursor
- `steps(n, end)` avec n = nombre de caractères ; 40–80 ms/caractère *(conv.)*.
- Curseur 530/530 ms, se fige visible pendant la frappe (un vrai terminal ne clignote pas pendant l'input), reprend le blink à la fin, arrêt < 5 s.

### 11. Carriage Return Wipe
- Ligne effacée de gauche à droite en `steps(n)` puis réécrite ; `clip-path: inset(0 0 0 X%)`.

### 12. Irregular Flicker (néon, reconnexion)
- GSAP `rough({ points: ≤ 2×3×D, taper:"out", clamp:true })` pour rester ≤ 3 flashs/s sur grande surface.
- Amplitude d'opacité 0,6→1 plutôt que 0→1 (variation de luminance réduite).
- Alternative déterministe CSS :
```css
@keyframes flicker { 0%,19%,21%,23%,55%,57%,100% { opacity: 1 } 20%,22%,56% { opacity: .55 } }
.neon { animation: flicker 3s steps(1,end) 1; }   /* 3 creux sur 3 s ; pire fenêtre d'1 s = 2 creux (20 % et 22 %) ≤ 3 flashs/s */
```

### 13. Scanline Roll
- Motif `repeating-linear-gradient` période P (2–4 px *(conv.)*), translation = k × P, `linear`, 6–12 s par boucle.

### 14. CRT Power-On / Off
- Off : `scaleY 1 → 0.005` (80–120 ms, steps(3)), puis `scaleX 1 → 0` (80–120 ms), point blanc 1 frame. *(conv.)*
- On : inverse. WCAG : le point blanc doit être petit (< 25 % de 341×256 px).

### 15. VHS Tracking Jitter
- Par ligne/bande : `x += (noise(y*0.05 + tq) - 0.5) * amp`, amp 2–6 px ; bande de bruit 6–12 % hauteur montant en 1–3 s linear *(conv.)*.

### 16. Pixel Sort Sweep
- Tri de pixels par luminance sur une colonne/ligne au-dessus d'un seuil ; animer le seuil 1 → 0,4 en `steps(8)`. Shader multi-pass ou Canvas 2D offline (coûteux en temps réel).

### 17. Brutalist Hover Invert
- `transition: none;` `background: #000; color: #FFF` au hover. Instantané = intention. Ne pas ajouter de 150 ms "pour adoucir".

### 18. ASCII Spinner
- Frames `| / - \` ou braille `⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏`, 80–100 ms/frame, `linear`. 10 frames × 80 ms = 800 ms/tour.
```css
.spin::before { content: "|"; animation: spin 320ms steps(1,end) infinite; }
@keyframes spin { 25% { content: "/" } 50% { content: "-" } 75% { content: "\\" } }
```
(`content` est une propriété discrète : l'animation de keyframes saute sans interpolation.)

## C. Charsets

| Nom | Chaîne | Usage |
|---|---|---|
| Binaire | `01` | data, matrice |
| Hex | `0123456789ABCDEF` | mémoire, debug |
| Symboles terminal | `!<>-_\/[]{}=+*^?#%&@$` | decode générique |
| Box drawing | `─│┌┐└┘├┤┬┴┼░▒▓█` | UI TUI, blocs |
| Braille (spinner) | `⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏` | loaders |
| Katakana demi-chasse | `ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿ` | référence "Matrix" — à éviter sauf brief explicite (cliché) |

Règle : le charset doit avoir la **même chasse** que la police finale (monospace) sinon la ligne bouge à chaque frame.

## D. Budget de glitch par contexte *(conv.)*

| Contexte | Durée max événement | Fréquence max | Effets |
|---|---|---|---|
| UI produit (erreur, offline) | 300 ms | 1 / action | split 2 px + 1 slice |
| Landing hero | 600 ms en entrée | 1, puis idle ou 1 / 4–8 s | split + slices + scramble titre |
| Transition de page | 200–400 ms | 1 / navigation | slices plein écran + hard cut |
| Clip / motion vidéo | libre | ≤ 3 flashs/s (WCAG) | tout, mais une famille |
