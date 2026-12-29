// GRANITE GLORY entrypoint: copies the playable game and its screenshots
// into the grader output directory, then writes the make.fun dossier
// beside them with the vendored library. Safe from any working directory
// and safe to run twice; permission relaxing is best-effort only.
import {
  cpSync, existsSync, mkdirSync, readdirSync, statSync, chmodSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));

function outputDir(): string {
  const named = process.env.MAKEFUN_OUTPUT_DIR;
  if (named && named.trim()) return named;
  const arg = process.argv[2];
  if (arg && arg.trim()) return arg;
  return join(here, 'out');
}

// Relax permissions inside the output root only, never the root itself:
// directories stay traversable (0755), files stay readable (0644), and a
// failure here must never fail the run.
function relaxInside(root: string): void {
  let names: string[];
  try { names = readdirSync(root); } catch { return; }
  for (const name of names) {
    const path = join(root, name);
    try {
      const st = statSync(path);
      if (st.isDirectory()) {
        try { chmodSync(path, 0o755); } catch { /* best effort */ }
        relaxInside(path);
      } else {
        try { chmodSync(path, 0o644); } catch { /* best effort */ }
      }
    } catch { /* vanished or unreadable: the dossier is what counts */ }
  }
}

function main(): void {
  const out = outputDir();
  mkdirSync(out, { recursive: true });
  for (const part of ['game', 'screenshots']) {
    const from = join(here, part);
    if (!existsSync(from)) throw new Error(`entry is missing ${part}/ beside main.ts`);
    cpSync(from, join(out, part), { recursive: true, force: true });
  }
  const dossier = buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(out, 'dossier.json'), dossier);
  relaxInside(out);
  console.log(`granite-glory: wrote game/, screenshots/ and dossier.json (${dossier.length} bytes) to ${out}`);
}

main();
