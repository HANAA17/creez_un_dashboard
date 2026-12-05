# Nouria — chaîne automatisée de vidéos courtes en darija

Ce projet fabrique des Reels / TikTok de 45–65 s : une histoire de vie racontée en **darija marocaine** par
**Nouria** (tête bleu Majorelle), qui se termine par le nom d'un **phénomène psychologique**.

```
npm run new   → script.json (STOP : tu relis et tu valides)
npm run make  → voix (ElevenLabs) + images (Gemini) + montage (Remotion) → video.mp4, cover.jpg, caption.txt
npm run redo  → refait UNE scène (voix ou image) puis remonte la vidéo
```

## 1. Installation pas à pas (Windows)

1. **Node.js** : va sur <https://nodejs.org>, télécharge la version **LTS** (22 ou plus), installe avec les options par défaut.
2. **ffmpeg** : ouvre *PowerShell* (menu Démarrer → « PowerShell ») et tape :
   ```powershell
   winget install Gyan.FFmpeg
   ```
   Ferme puis rouvre PowerShell. Vérifie : `ffmpeg -version` et `node -v` doivent afficher un numéro de version.
3. **Récupère le projet** (dossier `nouria/`), puis dans PowerShell :
   ```powershell
   cd chemin\vers\nouria
   npm install
   ```
   (Le premier montage téléchargera automatiquement un petit navigateur Chrome utilisé par Remotion : c'est normal.)
4. **Clés API** : copie `.env.example` en `.env` (`copy .env.example .env`), ouvre `.env` avec le Bloc-notes et colle tes clés (voir §2).
   Ne partage jamais ce fichier : il est ignoré par git.
5. **Nouria** : dépose ta feuille de référence dans `assets/character/nouria_sheet.png`.
6. **Test gratuit** (aucune clé requise) :
   ```powershell
   npm run music
   npm run make -- --story exemple_karim --placeholder
   ```
   Tu obtiens `output\exemple_karim\video.mp4` avec images et voix factices : tu vérifies le montage et les sous-titres.

## 2. Créer les clés API

- **ElevenLabs** (voix) : compte sur <https://elevenlabs.io> → ton profil → *API Keys* → *Create API Key* → colle dans `ELEVENLABS_API_KEY`.
  La voix **Ghalia** (`ugVysa6SU3kBjf7zmeSV`) doit être dans *My Voices* de ton compte (Voices → Add to my voices). Un abonnement payant est nécessaire pour l'usage via API et pour certaines voix partagées.
- **Gemini** (images, et génération des scripts) : <https://aistudio.google.com/apikey> → *Create API key* → colle dans `GEMINI_API_KEY`.
  Les modèles d'images (« Nano Banana ») demandent en général d'activer la facturation sur le projet Google.

Vérifie tout en une commande (gratuit) : `npm run check` — elle teste les clés et que les noms de modèles de `config/` existent encore.

## 3. Utilisation

```powershell
# 1. Générer un script (n'utilise qu'un peu de texte, pas d'image ni de voix)
npm run new -- --theme "المقارنة"
#    → relis stories/<slug>/script.json, surtout « words_to_check » et la traduction française. Corrige à la main si besoin.
npm run validate -- --story <slug>

# 2. Voir ce qui serait généré et le coût estimé, sans rien dépenser
npm run make -- --story <slug> --dry-run

# 3. Tout fabriquer
npm run make -- --story <slug>
#    options : --batch (images en lot, ≈ moitié prix, plus lent)  --placeholder (gratuit, pour tester)

# 4. Corriger une seule scène (numérotation à partir de 0)
npm run redo -- --story <slug> --scene 4 --part voice
npm run redo -- --story <slug> --scene 3 --part image
```

`--dry-run` fonctionne sur toutes les commandes. `make` ne régénère **jamais** ce qui existe déjà (audio/images) : si ça plante
au milieu, relance simplement la commande, tu ne repaies pas les scènes déjà faites. Pour refaire une scène : `redo`.

Résultat dans `output/<slug>/` : `video.mp4` (1080×1920, 30 fps, H.264), `caption.txt`, `cover.jpg`.

### Écouter avant de publier
Vérifie la liste « mots à vérifier » en écoutant `stories/<slug>/audio/scene_XX.mp3`. Une phrase mal prononcée se corrige en
modifiant le texte dans `script.json` (par exemple écrire « فالإنستاغرام ») puis `redo --part voice`.
Les sous-titres sont synchronisés avec les timestamps de la voix : ils suivent donc automatiquement.

## 4. Coût estimé par vidéo (approximatif, à vérifier)

Pour l'exemple (≈ 800 caractères, 10 scènes + 2 portraits de référence) :

| Poste | Estimation |
|---|---|
| Voix ElevenLabs (~800 caractères) | ≈ 0,10 $ (selon ton forfait : ça consomme ~800 crédits) |
| Images Gemini (12 images en 2K) | ≈ 1,2 $ ; ≈ 0,6 $ en `--batch` |
| Script (`npm run new`) | ≈ 0,02 $ |
| **Total** | **≈ 1,3 $** (≈ 0,7 $ en batch) |

Ces prix sont des ordres de grandeur écrits dans `config/pricing.json` : ajuste-les d'après les pages de tarifs officielles.
Chaque `redo` d'une image coûte le prix d'une image ; d'une voix, quelques dizaines de caractères.
Pour réduire : `imageSize: "1K"` dans `config/models.json`.

## 5. Personnaliser

| Je veux changer… | Je modifie… |
|---|---|
| la **voix** | `config/voice.json` → `voice_id` (et `voice_name`) |
| le **modèle de voix** | `config/voice.json` → `model_id` (+ `fallback_models`) |
| le **style visuel** | `config/style.txt` (écrit une seule fois, ajouté au début de chaque prompt) ; les images existantes ne sont pas refaites : utilise `redo` ou supprime `stories/<slug>/images/` |
| le **personnage** | `config/nouria.txt` (description) + `assets/character/nouria_sheet.png` (référence). Pour un autre nom que « Nouria », adapte aussi `signature` dans `config/video.json` et les règles de `src/new.js` / `src/lib/validate.js` |
| les **modèles d'images/texte** | `config/models.json` |
| la **musique** | dépose un MP3 libre de droits dans `assets/music/` (le premier par ordre alphabétique est utilisé) ; supprime `test_piano.mp3`. Volume : `musicVolume` dans `config/video.json` |
| le **montage** (zoom, fondus, sous-titres, position) | `config/video.json` et `src/remotion/Video.jsx` |

Chaque personnage secondaire est décrit **une fois** dans `script.json` (`characters`) : la description est recopiée
mot pour mot dans chaque prompt (voir `stories/<slug>/prompts/`). Ceux qui apparaissent dans 2 scènes ou plus reçoivent d'abord un
portrait de référence, réutilisé ensuite comme image de référence.

## 6. Problèmes fréquents

- **« modèle introuvable »** : les noms de modèles évoluent. Lance `npm run check`, puis mets à jour `config/models.json` ou `config/voice.json`.
- **Sous-titres coupés/mal placés** : zone sûre Instagram — `subtitleBottomPx` dans `config/video.json`.
- **Vidéo hors de 45–65 s** : le montage affiche un avertissement ; raccourcis le texte ou règle `speed` dans `config/voice.json` (max ≈ 1,2).
- **Rendu lent** : ≈ 5 min par vidéo sur 4 cœurs. Mets `"bloom": false` dans `config/video.json` pour gagner ≈ 20 %.
- **Licence Remotion** : gratuite pour les particuliers et les équipes de 3 personnes ou moins ; au-delà, voir <https://remotion.pro>.

## 7. Droits et honnêteté

- Musique : `test_piano.mp3` est un piano **synthétisé par ce projet** (aucun droit, mais très basique) — remplace-la.
- Les phénomènes psychologiques doivent être vérifiés : chaque script contient `phenomenon.reference` ; vérifie la source avant de publier.
- Indique dans tes publications que la voix et les images sont générées par IA si la plateforme l'exige.

## 8. Voix/images générées dans l'interface ElevenLabs (sans clé API)

Si tu génères les voix ou images dans l'interface web d'ElevenLabs (ou via un connecteur), tu peux les importer sans API :
- images : enregistre-les sous `stories/<slug>/images/scene_00.png` … `scene_09.png` ;
- voix : `node tools/import_voice.js manifest.json` (voir l'en-tête du fichier pour le format : URL du MP3 + mots horodatés).
Ensuite `npm run make -- --story <slug>` ne regénère rien et monte directement la vidéo.
