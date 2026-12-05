export function printScript(s, v) {
  console.log(`\n══ ${s.title} — phénomène : ${s.phenomenon.name} ══`);
  console.log(`${s.phenomenon.definition_fr}\nRéférence : ${s.phenomenon.reference}${s.phenomenon.reference_confidence ? ' (' + s.phenomenon.reference_confidence + ')' : ''}\n`);
  s.scenes.forEach((x, i) => console.log(`[${i}] ${x.narration}\n    FR : ${x.fr}\n    personnages : ${(x.characters || []).join(', ')}`));
  console.log('\nMots à vérifier :'); (s.words_to_check || []).forEach((w) => console.log(`  • ${w.word} — ${w.note}`));
  console.log(`\nLégende : ${s.caption}\n${(s.hashtags || []).join(' ')}`);
  if (v) { v.errors.forEach((e) => console.log('✖ ' + e)); v.warnings.forEach((e) => console.log('⚠ ' + e)); console.log(`Durée parlée estimée ≈ ${v.estSec.toFixed(0)} s`); }
}
