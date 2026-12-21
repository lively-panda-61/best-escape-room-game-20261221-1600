// Hands The Ninth Bell in: copies game/ and screenshots/ to the output
// directory and writes dossier.json with the kit's buildDossier.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = import.meta.dirname;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function emptyDirectory(dir: string): void {
  // Empty the contents only; the output directory itself is the grader's.
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function copyTree(name: string): void {
  const from = join(repoRoot, name);
  if (!existsSync(from)) throw new Error(`missing ${name}/ in repository`);
  cpSync(from, join(outputDir, name), { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
emptyDirectory(outputDir);
copyTree('game');
copyTree('screenshots');

const screenshotCount = readdirSync(join(outputDir, 'screenshots'))
  .filter((name) => /\.(png|jpe?g)$/i.test(name)).length;
if (screenshotCount < 3 || screenshotCount > 4) {
  throw new Error(`screenshots/ must hold 3 or 4 images, found ${screenshotCount}`);
}
console.log(`copied game/ and ${screenshotCount} screenshots to ${outputDir}`);

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`dossier.json written (${dossier.length} bytes)`);
