# Delivery specs — formats, safe zones, export

Chiffres sourcés sauf mention « convention ». Les plateformes changent leurs specs : revérifier les pages liées dans SKILL.md > Sources avant une campagne payante.

---

## 1. Formats de travail

| Ratio | Résolution | Usage | Note |
|---|---|---|---|
| 16:9 | 1920×1080 (3840×2160 master) | YouTube, LinkedIn, site, TV | YouTube : 4K = 35–45 Mbps (24–30 fps) |
| 9:16 | 1080×1920 | TikTok, Reels, Shorts, Stories | Meta recommande 1440×2560 pour les Reels ads |
| 4:5 | 1080×1350 | Feed Instagram / Facebook / LinkedIn | occupe plus de hauteur de feed que 1:1 (convention de diffusion) |
| 1:1 | 1080×1080 | Feed, carrousels, LinkedIn | — |

Shorts : vertical ou carré, jusqu'à 3 min ; un 16:9 reste une vidéo longue (YouTube).
LinkedIn : 256×144 à 4096×2304, ratio 1:2.4 à 2.4:1, 10–60 fps, 3 s (desktop) / 2 s (mobile) à 15 min, ≤ 5 Go.
TikTok (pub non-Spark) : ≥ 540×960, ≥ 516 kbps, ≤ 10 min, ≤ 500 Mo, .mp4/.mov/.mpeg/.3gp/.avi.
Meta Reels ads : 9:16, MP4/MOV, ≤ 4 Go, H.264, pixels carrés, fps fixe, progressif, AAC stéréo ≥ 128 kbps.

**Multi-format depuis une seule source (Remotion)** : une `<Composition>` par ratio, même composant, layout piloté par `useVideoConfig()` (`width/height`). Ne pas recadrer un 16:9 en 9:16 en post : le texte sort du cadre et les safe zones ne correspondent plus.

---

## 2. Safe zones en pixels

### 16:9 (dérivé de 93 % / 90 %)
| Résolution | Action safe (marge H / V) | Title safe (marge H / V) | Zone titre utile |
|---|---|---|---|
| 1920×1080 | 67 / 38 px | 96 / 54 px | x 96→1824, y 54→1026 |
| 3840×2160 | 134 / 76 px | 192 / 108 px | x 192→3648, y 108→2052 |

### 9:16 — 1080×1920
| Zone | Valeur | Source |
|---|---|---|
| Reels haut | 14 % = 269 px | Meta ads guide |
| Reels bas | 35 % = 672 px | Meta ads guide |
| Reels côtés | 6 % = 65 px | Meta ads guide |
| TikTok | fichiers PNG officiels (In-Feed Standard LTR, with Anchor, Arabic RTL) sur la page specs | TikTok Ads Help |
| Shorts | aucune valeur publiée | — |

Zone texte commune recommandée : **x 65→1015, y 269→1248** (950×979 px). Les valeurs TikTok circulant sur des blogs (ex. haut 240 / bas 660 / côtés 120 px) ne sont pas publiées en texte par TikTok : importer le PNG officiel comme guide (AE : calque guide ; Remotion : `<Img>` en overlay à 40 % rendu uniquement en Studio via `getRemotionEnvironment().isStudio`).

### 4:5 — 1080×1350 / 1:1 — 1080×1080
Pas d'UI superposée dans le feed (légende sous la vidéo) ; garder 5 % (54 px) de marge comme title safe (convention), et éviter le texte en bas si la vidéo est aussi diffusée en Stories/Reels (recadrage).

---

## 3. Codecs et débits

### Livraison plateforme
| Cible | Codec / conteneur | Débit / qualité | Détails |
|---|---|---|---|
| YouTube 1080p 24–30 | H.264 High, MP4 | 8 Mbps VBR | GOP fermé = fps/2, 2 B-frames consécutives, CABAC, 4:2:0, progressif ; audio AAC-LC 48 kHz, stéréo 384 kbps |
| YouTube 1080p 48–60 | idem | 12 Mbps | — |
| YouTube 4K 24–30 / 48–60 | idem | 35–45 / 53–68 Mbps | — |
| LinkedIn | H.264 MP4 | ≤ 30 Mbps | — |
| Reels / TikTok / Shorts | H.264 MP4, AAC | haute qualité : Remotion CRF 16–18 (convention : uploader haut, la plateforme réencode) | fps fixe |
| Web (balise `<video>`) | H.264 MP4 + option AV1/VP9 WebM | CRF 20–23 H.264 (convention) | `+faststart` (moov en tête) |

### Masters / échange
| Usage | Codec | Remotion |
|---|---|---|
| Master monteur | ProRes 422 HQ, .mov | `--codec=prores --prores-profile=hq` (profil par défaut) |
| Proxy | ProRes Proxy / LT | `--prores-profile=proxy` / `light` |
| Overlay avec alpha | ProRes 4444 (ou 4444 XQ) | `--prores-profile=4444 --image-format=png --pixel-format=yuva444p10le` |
| Archive compacte | H.265 10 bits | `--codec=h265 --pixel-format=yuv420p10le --crf=18` |

### Remotion CLI — flags utiles
| Flag | Valeurs | Défaut |
|---|---|---|
| `--codec` | h264, h265, av1, vp8, vp9, prores, gif, h264-mkv, h264-ts, mp3, aac, wav | h264 |
| `--crf` | H.264 1–51 (18), H.265 0–51 (23), VP8 4–63 (9), VP9 0–63 (28), AV1 0–63 (30) | entre () |
| `--video-bitrate` | syntaxe ffmpeg `8M` | — (exclusif avec `--crf`) |
| `--x264-preset` | ultrafast … veryslow, placebo | medium |
| `--pixel-format` | yuv420p, yuva420p, yuv422p, yuv444p, yuv420p10le, yuv422p10le, yuv444p10le, yuva444p10le | — |
| `--prores-profile` | 4444-xq, 4444, hq, standard, light, proxy | hq |
| `--image-format` | png, jpeg, none | jpeg |
| `--jpeg-quality` | 0–100 | — |
| `--frames` | `0-9`, `100-`, `0,30-59` | tout |
| `--concurrency` | 1…nb threads, ou `50%` | — |
| `--hardware-acceleration` | disable, if-possible, required | disable |

Recettes :
```bash
# Preview rapide d'un passage
npx remotion render Main out/preview.mp4 --frames=300-450 --crf=28 --x264-preset=veryfast
# Livraison YouTube à débit cible (plutôt que CRF)
npx remotion render Main out/yt.mp4 --codec=h264 --video-bitrate=12M --x264-preset=slow
# Dégradés/scrims sans banding : rendu PNG intermédiaire + CRF bas
npx remotion render Main out/clean.mp4 --image-format=png --crf=16
```
Banding sur dégradés sombres (scrims) : cause = 8 bits 4:2:0 + compression. Remèdes : CRF plus bas, grain léger (bruit 1–2 % en overlay, convention), ou H.265 10 bits pour les masters. La plateforme réencodera en 8 bits : le grain est le remède le plus robuste.

### After Effects / Media Encoder
- Rendu depuis AE : Render Queue > Output Module > Format **H.264** (natif depuis AE 23, moteur AME en arrière-plan ; presets débit 5 / 15 / 40 Mbps) pour un rendu simple ; **Add to Adobe Media Encoder Queue** pour VBR 2 passes, presets plateforme ou rendu en tâche de fond.
- Preset AME « Match Source – Adaptive High Bitrate » (H.264) pour le social ; ajuster en VBR 2 passes, cible = débit YouTube ci-dessus, max = 1,5× cible (convention).
- Masters : Render Queue > QuickTime > Apple ProRes 422 HQ ; alpha : ProRes 4444, Channels RGB + Alpha, Straight ou Premultiplied selon le logiciel d'accueil (Premiere/Resolve gèrent les deux ; en cas de doute, Premultiplied sur noir).
- Comp : fps = fps des rushes ; motion blur activé au niveau comp **et** calque ; Shutter 180 / Phase −90.
- Vérifier en sortie : `ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt,bit_rate fichier.mp4`.

---

## 4. Checklist avant export

1. fps comp = fps source, constant.
2. Texte dans title safe (16:9) ou zone 65→1015 / 269→1248 (9:16).
3. Contraste texte/fond ≥ 4,5:1 (≥ 3:1 grand texte) sur la frame la plus claire.
4. Captions : ≤ 42 car/ligne, 2 lignes, ≤ 17–20 car/s, ≥ 20 f, gaps ≥ 2 f, bruitages et locuteurs inclus.
5. ≤ 3 flashs/s.
6. Audio 48 kHz, true peak ≤ −1 dBTP, loudness à la cible de la destination (−14 LUFS streaming/social, −16 podcast, −23 EBU R128 : voir `motion-video-script` §7.2) ; J/L cuts fondus 6–12 f.
7. Codec/débit selon tableau ; `ffprobe` du fichier final.
8. Premier frame et dernier frame regardés (pas de frame noire parasite, pas de texte coupé par une transition).
