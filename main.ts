// Dawncatch hand-in program.
//
// The grader runs this file with Node 22 in a sealed box: the repository is
// read-only, /output is writable, and there is no network. Locally the same
// run works by pointing MAKEFUN_OUTPUT_DIR at a scratch folder.
//
// What it does, in order:
//   1. work out where the repository root and the output folder are;
//   2. copy the playable game/ tree and the screenshots/ renders across;
//   3. ask the vendored make.fun library to describe that exact output as
//      dossier.json, under the fishing competition's caps, and write it.
// Running it twice over the same repository writes identical bytes.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

mkdirSync(outputDir, { recursive: true });

for (const part of ['game', 'screenshots']) {
  cpSync(join(repoRoot, part), join(outputDir, part), {
    recursive: true,
    dereference: false,
  });
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});

writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log('dawncatch: game, screenshots and dossier written to ' + outputDir);
