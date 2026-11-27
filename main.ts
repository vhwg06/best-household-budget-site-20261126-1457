// main.ts — the entrypoint (Node 22, standard library only).
//
// The site is plain static files under app/ next to this file, and the
// screenshots of it running are under screenshots/. This program hands both
// in: it copies them to the output directory and writes dossier.json there,
// the summary the judge reads, built with the kit's vendored library
// (vendor/makefun-frontend.ts, shipped unchanged).
//
// The grader runs this twice in a fresh container with no network, a
// read-only copy of the repository and a writable /output, on 1 CPU, 1024 MB
// and 10 seconds. Both runs must write the same bytes — copying files and
// building the dossier from them is deterministic, so they do.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outDir, 'app'), { recursive: true });

mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// The caps mirror the scorer's gate (see the kit's RULES.txt): at most 4
// screenshots of 256 KiB, at most 993 files / 16 MiB under app/, and the
// dossier text capped at 160 KiB.
writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
