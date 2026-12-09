# Réglages de montage — Nouria

Fichiers sources : `config/video.json` (réglages), `src/montage.js` (chronologie, audio, rendu),
`src/remotion/Video.jsx` (visuel), `src/remotion/Cover.jsx` (couverture), `src/remotion/Fonts.jsx` (police).

## Format
- 1080 × 1920 (9:16), 30 images/s, H.264 yuv420p, CRF 18 puis passe finale CRF 17, faststart, audio 192 kb/s
- Durée cible 45–65 s (avertissement sinon)

## Police
- Cairo Gras (700), depuis @fontsource/cairo, arabe + latin, rendu RTL pour l'arabe
- Fallback : Noto Naskh Arabic, sans-serif

## Tailles et couleurs
| Élément | Taille | Couleur / effet | Position |
|---|---|---|---|
| Sous-titres arabes | 74 px, interligne 1.4 | blanc, contour noir 11 px (paint-order stroke), ombre noire 14 px | bas, marge 430 px ; côtés 60 px ; 3 mots par sous-titre |
| Nom du phénomène (anglais) | 132 px, interligne 1.08, largeur 940 px | blanc + halo doré rgba(255,190,90) qui pulse (0.55 → 0.8), voile noir 45 % en dégradé | haut, 290 px |
| Signature « نورية » | 46 px | blanc 60 % + halo bleu rgba(70,120,255,0.8) | haut, 200 px |
| Couverture : accroche | 90 px, interligne 1.35 | blanc, contour noir 12 px | y = 1010 px, côtés 80 px |
| Couverture : signature | 52 px | blanc 75 % + halo bleu | haut, 200 px |
| Couverture : voile | — | dégradé noir 15 % → 0 % (30 %) → 55 % (62 %) → 85 % (bas) | plein cadre |

## Mouvement et transitions
- Zoom lent : 1.00 → 1.10 sur toute la durée de la scène (courbe sinus entrée/sortie)
- Panoramique léger : ±10 px horizontal (sens alterné d'une scène à l'autre), 8 → −8 px vertical
- Lueur (bloom) : copie floutée de l'image (flou 16 px, luminosité ×1.5, contraste ×1.9, fusion « screen ») dont l'opacité pulse entre 0.02 et 0.26 (période ≈ 1.8 s)
- Transition entre scènes : fondu enchaîné de 10 images (≈ 0,33 s)
- Début : image directe ; fin : fondu au noir de 18 images (0,6 s)
- Sous-titre : apparition en 3 images (opacité) avec petit zoom 0.92 → 1 en 4 images ; un sous-titre reste jusqu'au suivant si l'écart < 0,35 s ; durée mini 0,4 s
- Nom du phénomène : apparaît 0,15 s avant d'être prononcé ; fondu 8 images, effet « rebond » 0.85 → 1 en 14 images

## Audio
- Voix : Ghalia (eleven_v4), une piste par scène ; vitesse × 1.15 via ffmpeg atempo (hauteur inchangée)
- Marges par scène : 0,15 s avant la voix, 0,25 s après
- Musique : dossier `assets/music/`, normalisée à −16 LUFS, volume 0.15, entrée en fondu 1 s, sortie en fondu 2 s, en boucle
