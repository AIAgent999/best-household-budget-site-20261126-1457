// NestEgg — household budget site, hand-in program.
//
// What this program does: it takes the site that lives next to this file
// (the plain static files in app/ and the screenshots in screenshots/),
// copies them into the grader's output directory, and writes the dossier
// there — the summary the judge reads — using the vendored make.fun
// frontend library. Nothing here talks to the network and nothing is
// installed: only Node's own standard library is used.
//
// The grader runs this file twice and the two runs must produce identical
// bytes, so the copy is a straight recursive copy and the dossier is built
// deterministically from whatever is in app/ and screenshots/ at that
// moment. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The folder this file sits in is the repository root.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));

// The grader gives us /output; a local run uses MAKEFUN_OUTPUT_DIR.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });

// The whole site goes over as-is: every file under app/ is served.
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });

// Screenshots are optional on disk but expected; copy them when present so
// a missing folder is a clean empty one rather than a crash.
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The dossier must be exactly what the vendored library writes from the
// copied files, within the caps the gate enforces: at most four screenshots
// of 256 KiB each, at most 993 files and 16 MiB under app/, and a dossier
// text capped at 160 KiB.
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
