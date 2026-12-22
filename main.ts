// Hand-in program for The Midnight Glasshouse: copies game/ and
// screenshots/ into the output directory and writes dossier.json with the
// kit library. Runs twice in the grader and must write identical bytes.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = import.meta.dirname;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function emptyOutputDirectory(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function copyEntryTree(name: string): void {
  const source = join(repoRoot, name);
  if (!existsSync(source)) throw new Error(`missing ${name}/ in repository`);
  cpSync(source, join(outputDir, name), { recursive: true });
}

emptyOutputDirectory(outputDir);
copyEntryTree('game');
copyEntryTree('screenshots');

// Caps mirror the bounty gate: 160 KiB dossier text, 4 screenshots of at
// most 256 KiB each, and the game tree limits from the rules.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`Midnight Glasshouse hand-in written to ${outputDir}`);
