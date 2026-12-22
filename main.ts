// main.ts — hands THE PEACOCK SUITE in: copies game/ and screenshots/ from
// this repository to the output directory and writes dossier.json with the
// kit's buildDossier, byte for byte the way the grader rebuilds it.

import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
// The grader leaves MAKEFUN_OUTPUT_DIR unset and mounts /output; local
// checks point it at a scratch folder instead.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
// Empty the output contents but never remove the directory itself:
// the grader mounts it and expects it to stay put.
for (const entry of readdirSync(outputDir)) {
  rmSync(join(outputDir, entry), { recursive: true, force: true });
}

cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1_000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);

console.log(`Peacock Suite handed in: game/, screenshots/ and dossier.json (${dossier.length} bytes) -> ${outputDir}`);
