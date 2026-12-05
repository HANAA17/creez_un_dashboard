import { parseArgs } from 'node:util';
export function args(argv, extra = {}) {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      theme: { type: 'string' },
      story: { type: 'string' },
      scene: { type: 'string' },
      part: { type: 'string' },
      'dry-run': { type: 'boolean' },
      force: { type: 'boolean' },
      'skip-video': { type: 'boolean' },
      batch: { type: 'boolean' },
      placeholder: { type: 'boolean' },
      'placeholder-images': { type: 'boolean' },
      'placeholder-voice': { type: 'boolean' },
      ...extra,
    },
  });
  return { ...values, _: positionals };
}
