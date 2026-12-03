// Tailwind hand-in program.
// It packages the offline browser game and its screenshots, then asks the
// official make.fun library to produce the byte-for-byte dossier.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputRoot = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const limits = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputRoot, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputRoot, 'game'), { recursive: true });
mkdirSync(join(outputRoot, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputRoot, 'screenshots'), { recursive: true });
}
writeFileSync(join(outputRoot, 'dossier.json'), buildDossier(outputRoot, limits));
console.error('Tailwind package ready:', outputRoot);
