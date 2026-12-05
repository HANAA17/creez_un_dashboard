// Vérifie la structure d'un script.json. Retourne { errors, warnings }.
export function validateScript(s) {
  const errors = [], warnings = [];
  const need = (c, m) => { if (!c) errors.push(m); };
  need(s.title && s.slug, 'title / slug manquants');
  need(s.phenomenon?.name && /^[\x20-\x7E]+$/.test(s.phenomenon.name), 'phenomenon.name doit être le nom ANGLAIS (ASCII)');
  need(s.phenomenon?.definition_fr && s.phenomenon?.reference, 'phenomenon.definition_fr et phenomenon.reference (source) sont obligatoires pour vérification');
  need(Array.isArray(s.scenes) && s.scenes.length >= 9 && s.scenes.length <= 11, 'il faut 9 à 11 scènes');
  need(Array.isArray(s.characters), 'characters[] manquant');
  const scenes = s.scenes || [];
  scenes.forEach((sc, i) => {
    need(sc.narration, `scène ${i} : narration manquante`);
    need(sc.fr, `scène ${i} : traduction française manquante`);
    need(sc.image_prompt, `scène ${i} : image_prompt manquant`);
    need(Array.isArray(sc.characters), `scène ${i} : characters[] manquant`);
    (sc.characters || []).forEach((c) => need(c === 'nouria' || (s.characters || []).some((x) => x.id === c), `scène ${i} : personnage « ${c} » non défini`));
    if (/صافي\s*[؟?]/.test(sc.narration || '')) errors.push(`scène ${i} : « صافي؟ » interdit, utilise « ياك؟ »`);
    if (/[ً-ْ]/.test(sc.narration || '')) warnings.push(`scène ${i} : voyelles (tashkeel) présentes, à éviter pour la voix`);
  });
  if (scenes.length) {
    need((scenes[0].characters || []).includes('nouria'), 'la scène 0 doit montrer Nouria');
    const ex = scenes.findIndex((x) => x.kind === 'explain');
    need(ex >= 0, 'une scène doit avoir kind: "explain"');
    if (ex >= 0) {
      need((scenes[ex].characters || []).includes('nouria'), "la scène d'explication doit montrer Nouria");
      need(scenes[ex].narration.includes('هادشي عندو سمية فعلم النفس'), 'la scène explication doit contenir « هادشي عندو سمية فعلم النفس »');
      need(scenes[ex].narration.includes(s.phenomenon?.name), 'la narration doit contenir le nom anglais du phénomène');
    }
    const last = scenes[scenes.length - 1];
    need(last.narration.trim() === 'تبع نورية، باش تسمع حكاية جديدة.', 'la dernière scène doit être : تبع نورية، باش تسمع حكاية جديدة.');
    need((last.characters || []).includes('nouria'), 'la dernière scène doit montrer Nouria');
  }
  need(s.caption && Array.isArray(s.hashtags) && s.hashtags.length >= 5, 'caption + au moins 5 hashtags requis');
  need(Array.isArray(s.words_to_check), 'words_to_check[] manquant');
  const chars = scenes.reduce((n, x) => n + (x.narration || '').length, 0);
  const estSec = chars / 12;
  if (estSec < 40 || estSec > 70) warnings.push(`durée parlée estimée ≈ ${estSec.toFixed(0)} s (cible 45–65 s)`);
  return { errors, warnings, estSec };
}
