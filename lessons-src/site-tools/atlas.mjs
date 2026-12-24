// Where the local atlas "One Patient, Six Machines" lies. It is not part of this repository.
//   Give the folder as an argument, in the variable RDY_ATLAS, or as one line in lessons-src/atlas-path.txt (git leaves that file out).
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'atlas-path.txt');
export const atlas = arg => { const p = arg || process.env.RDY_ATLAS || (existsSync(file) && readFileSync(file, 'utf8').trim()); if (!p) throw new Error('Where is the atlas? See lessons-src/site-tools/atlas.mjs'); return p; };
