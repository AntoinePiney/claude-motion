# Tables de conversion spring (m = 1)

Calculé à partir des valeurs publiées (source dans la colonne "Origine") avec :
`ζ = c / 2√k` · `bounce = 1 − ζ` (ζ ≤ 1) ou `1/ζ − 1` (ζ > 1) · `duration Apple = 2π/√k` · `visualDuration Motion = duration Apple / 1.2` · overshoot `= exp(−ζπ/√(1−ζ²))` · settling = dernier instant où |x − 1| > 0.1 % (réponse à un échelon, v0 = 0, simulation pas 1 ms).

| Origine | k | c | ζ | bounce | dur. Apple (s) | visualDuration (s) | Overshoot | Settle 0.1 % (s) |
|---|---|---|---|---|---|---|---|---|
| react-spring `default` 170/26 | 170 | 26 | 0.997 | 0.00 | 0.482 | 0.402 | 0 % | 0.701 |
| react-spring `gentle` 120/14 | 120 | 14 | 0.639 | 0.36 | 0.574 | 0.478 | 7.4 % | 0.942 |
| react-spring `wobbly` 180/12 | 180 | 12 | 0.447 | 0.55 | 0.468 | 0.390 | 20.8 % | 1.136 |
| react-spring `stiff` 210/20 | 210 | 20 | 0.690 | 0.31 | 0.434 | 0.361 | 5.0 % | 0.713 |
| react-spring `slow` 280/60 | 280 | 60 | 1.793 | −0.44 | 0.375 | 0.313 | 0 % | 1.373 |
| react-spring `molasses` 280/120 | 280 | 120 | 3.586 | −0.72 | 0.375 | 0.313 | 0 % | 2.910 |
| Motion défaut x/y/rotate 500/25 | 500 | 25 | 0.559 | 0.44 | 0.281 | 0.234 | 12.0 % | 0.561 |
| Motion défaut scale 550/30 | 550 | 30 | 0.640 | 0.36 | 0.268 | 0.223 | 7.3 % | 0.440 |
| Motion physique défaut 100/10 | 100 | 10 | 0.500 | 0.50 | 0.628 | 0.524 | 16.3 % | 1.270 |
| M3 standard spatial fast | 1400 | 67.35 | 0.90 | 0.10 | 0.168 | 0.140 | 0.2 % | 0.223 |
| M3 standard spatial default | 700 | 47.62 | 0.90 | 0.10 | 0.237 | 0.198 | 0.2 % | 0.316 |
| M3 standard spatial slow | 300 | 31.18 | 0.90 | 0.10 | 0.363 | 0.302 | 0.2 % | 0.483 |
| M3 expressive spatial fast | 800 | 33.94 | 0.60 | 0.40 | 0.222 | 0.185 | 9.5 % | 0.359 |
| M3 expressive spatial default | 380 | 31.19 | 0.80 | 0.20 | 0.322 | 0.269 | 1.5 % | 0.434 |
| M3 expressive spatial slow | 200 | 22.63 | 0.80 | 0.20 | 0.444 | 0.370 | 1.5 % | 0.599 |
| M3 effects fast / default / slow | 3800 / 1600 / 800 | 2√k | 1.00 | 0 | 0.102 / 0.157 / 0.222 | — | 0 % | — / 0.230 / — |
| SwiftUI `.smooth` (0.5, 0) | 157.9 | 25.13 | 1.00 | 0 | 0.500 | 0.417 | 0 % | 0.734 |
| SwiftUI `.snappy` (0.5, 0.15) | 157.9 | 21.36 | 0.85 | 0.15 | 0.500 | 0.417 | 0.6 % | 0.696 |
| SwiftUI `.bouncy` (0.5, 0.3) | 157.9 | 17.59 | 0.70 | 0.30 | 0.500 | 0.417 | 4.6 % | 0.818 |
| Android défaut MEDIUM 1500 / 0.5 | 1500 | 38.73 | 0.50 | 0.50 | 0.162 | 0.135 | 16.3 % | 0.327 |
| Android LOW 200 / LOW_BOUNCY 0.75 | 200 | 21.21 | 0.75 | 0.25 | 0.444 | 0.370 | 2.8 % | 0.565 |
| Android VERY_LOW 50 / HIGH_BOUNCY 0.2 | 50 | 2.83 | 0.20 | 0.80 | 0.889 | 0.740 | 52.7 % | 4.672 |

Constantes Android complètes : stiffness `HIGH 10000`, `MEDIUM 1500`, `LOW 200`, `VERY_LOW 50` ; dampingRatio `HIGH_BOUNCY 0.2`, `MEDIUM_BOUNCY 0.5`, `LOW_BOUNCY 0.75`, `NO_BOUNCY 1.0`.

Constantes Motion (motion-dom `spring.ts`) : restSpeed défaut 2 (granulaire 0.01), restDelta défaut 0.5 (granulaire 0.005), plancher ζ 0.05, duration clampée 0.01–10 s, `duration` défaut 800 ms, `bounce` défaut 0.3 (source), facteur `visualDuration` 1.2. `bounce` négatif accepté avec `visualDuration` (ζ = 1/(1+b), fréquence réajustée par `overdampedFreqScale`). Défauts `drag` : inertia `power 0.8`, `timeConstant 750`, rebond contraintes 200/40 si `dragElastic` ≠ 0 ; `dragElastic` défaut 0.35. La page docs motion.dev peut afficher des défauts différents selon la version : la source fait foi.

## Courbes CSS `linear()` supplémentaires (31 stops, durée = settling 0.1 %)

```css
/* Motion défaut x/y : k 500, c 25 (ζ 0.56) — 561 ms */
--spring-motion-default: linear(0, 0.074, 0.248, 0.461, 0.668, 0.844, 0.975, 1.061, 1.106, 1.12, 1.112, 1.092, 1.066, 1.041, 1.02, 1.004, 0.993, 0.987, 0.986, 0.986, 0.989, 0.992, 0.995, 0.997, 0.999, 1.001, 1.001, 1.002, 1.002, 1.001, 1);

/* wobbly react-spring : k 180, c 12 (ζ 0.45) — 1136 ms */
--spring-wobbly: linear(0, 0.109, 0.359, 0.648, 0.903, 1.084, 1.183, 1.208, 1.182, 1.128, 1.068, 1.016, 0.98, 0.961, 0.957, 0.963, 0.974, 0.987, 0.997, 1.005, 1.008, 1.009, 1.008, 1.005, 1.003, 1, 0.999, 0.998, 0.998, 0.998, 1);
```

Régénérer (Node) :
```js
import { springAt } from "./spring.js"; // solveur du SKILL.md
const gen = (k, c, N = 30) => {
  let T = 0; for (let t = 0; t < 20; t += 0.001) if (Math.abs(springAt(t, { k, c }) - 1) > 0.001) T = t;
  const pts = Array.from({ length: N + 1 }, (_, i) => i === N ? 1 : +springAt(T * i / N, { k, c }).toFixed(3));
  return { ms: Math.round(T * 1000), css: `linear(${pts.join(", ")})` };
};
```
Pour ζ < 0.5, monter à 60+ stops : les oscillations rapides sont sous-échantillonnées à 31.
