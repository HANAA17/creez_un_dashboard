import fs from 'node:fs';
import { cfg, p, requireKey, fetchJSON, storyPaths, writeJSON, die, estimate } from './lib/common.js';
import { validateScript } from './lib/validate.js';
import { printScript } from './show.js';

const API = 'https://generativelanguage.googleapis.com/v1beta';

const PHENOMENA = ['Upward Social Comparison', 'Sunk Cost Fallacy', 'Spotlight Effect', 'Hedonic Adaptation', 'Dunning-Kruger Effect', 'Impostor Syndrome', 'Confirmation Bias', 'Scarcity Mindset', 'Fundamental Attribution Error', 'Endowment Effect', 'Social Proof', 'Anchoring Effect'];

export function buildPrompt(theme) {
  const example = JSON.parse(fs.readFileSync(p('stories', 'exemple_karim', 'script.json'), 'utf8'));
  return `Tu écris le script d'une vidéo courte (Reels/TikTok, 45–65 s) racontée en DARIJA MAROCAINE (écriture arabe) par « Nouria ». Thème demandé : « ${theme} ».

RÈGLES
- Histoire ORIGINALE du quotidien marocain, jamais copiée d'un compte existant. Choisis un VRAI phénomène psychologique documenté (ex. ${PHENOMENA.join(', ')}) qui correspond au thème, et assure-toi que l'histoire l'illustre CORRECTEMENT. Indique sa définition et une référence réelle (auteur, année) dans phenomenon.reference ; si tu n'es pas sûr d'une référence, écris-le dans phenomenon.reference_confidence.
- 9 à 11 scènes. Scène 0 : accroche = Nouria + une question qui touche tout le monde. Scènes 1 à N-3 : situation, montée, retournement surprenant. Avant-dernière scène (kind:"explain") : « هادشي عندو سمية فعلم النفس... » + nom ANGLAIS du phénomène + une phrase d'explication simple + une morale courte et marquante. Dernière scène : exactement « تبع نورية، باش تسمع حكاية جديدة. »
- Darija naturelle et parlée, pas d'arabe classique, pas de tournures traduites mot à mot. « ياك؟ » pour « n'est-ce pas ? », jamais « صافي؟ ». Expressions courantes (ماشاء الله، الله يبارك، واش، ديال، بزاف…). « ... » pour les pauses dramatiques. Pas de voyelles (tashkeel).
- Longueur totale de narration comparable à l'exemple (≈ 700–800 caractères arabes).
- Nouria apparaît seulement au début, à l'explication et à la fin. Les autres personnages : liste "characters" avec une description FIXE (âge, coiffure, vêtements) en anglais, dessinés en blanc et gris au trait fin.
- "image_prompt" : en ANGLAIS, décrit seulement l'action/le décor/la lumière de la scène (le style global et les descriptions de personnages sont ajoutés automatiquement ; n'écris pas le style). Aucun texte, logo, icône d'application ni marque dans l'image. Écrans de téléphone = simple lueur dorée. Garde le tiers inférieur sombre et libre.
- "characters" de chaque scène : ids présents dans l'image ("nouria" pour la narratrice).
- "fr" : traduction française fidèle. "words_to_check" : expressions dont tu n'es pas sûr à 100 %, avec "word" et "note".
- "caption" en darija + "hashtags" mélangeant darija, français et anglais (8 à 12).
- "slug" : minuscules ASCII avec underscores, court. "status": "draft". "cover_scene": index de la scène visuellement la plus forte.

Réponds UNIQUEMENT par un objet JSON de même structure que cet exemple validé :
${JSON.stringify(example)}`;
}

export async function newScript(a) {
  if (!a.theme) die('Précise le thème : npm run new -- --theme "المقارنة"');
  const prompt = buildPrompt(a.theme);
  const pr = cfg('pricing');
  if (a['dry-run']) {
    console.log('— DRY-RUN : aucune API appelée —');
    console.log(`Thème : ${a.theme}\nPrompt : ${prompt.length} caractères, modèle texte : ${cfg('models').text.model}`);
    console.log(`Coût estimé du script : ≈ ${pr.gemini_text_per_script} ${pr.currency}`);
    return;
  }
  const key = requireKey('GEMINI_API_KEY');
  const { model, fallbacks = [] } = cfg('models').text;
  let res, last;
  for (const m of [model, ...fallbacks]) {
    try {
      res = await fetchJSON(`${API}/models/${m}:generateContent`, {
        method: 'POST', headers: { 'x-goog-api-key': key, 'content-type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.9 } }),
      });
      break;
    } catch (e) { last = e; if (![400, 404].includes(e.status)) throw e; }
  }
  if (!res) throw last;
  let script;
  try { script = JSON.parse(res.candidates[0].content.parts.map((x) => x.text).join('')); } catch { die('Réponse du modèle illisible. Relance la commande.'); }
  script.status = 'draft';
  script.slug = String(script.slug || 'histoire').replace(/[^a-z0-9_]/g, '_');
  const sp = storyPaths(script.slug);
  if (fs.existsSync(sp.script)) script.slug += '_' + Date.now().toString(36).slice(-4);
  const v = validateScript(script);
  writeJSON(storyPaths(script.slug).script, script);
  printScript(script, v);
  console.log(`\nScript enregistré : stories/${script.slug}/script.json  (statut : draft)`);
  console.log(`\n⏸  STOP — relis le script (surtout « mots à vérifier »), corrige-le si besoin, puis valide :\n   npm run validate -- --story ${script.slug}\n   npm run make -- --story ${script.slug} --dry-run   (coût estimé)\n`);
}
