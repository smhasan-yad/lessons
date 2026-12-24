// The chapters and words of the MRI lesson, for the search, the progress page and the counts on the home page.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const JS = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'site/mri-physics/js');
/** { labs: [[id, { t title, l opening line, f words, n things to try, h headings }], ...] in the order of the lesson, words, count: { q, tf, w } } */
export function mri() {
  const box = { console }; box.window = box; vm.createContext(box); for (const f of ['index.js', 'lesson.js', 'words.js']) vm.runInContext(readFileSync(join(JS, f), 'utf8'), box, { filename: f });
  const order = box.MRI_LESSON.groups.flatMap(g => g.items).filter(i => box.MRI_LABS[i]); if (order.length !== Object.keys(box.MRI_LABS).length) throw new Error('mri-physics/js/lesson.js leaves out a lab'); return { labs: order.map(i => [i, box.MRI_LABS[i]]), words: box.MRI_WORDS.glossary, count: box.MRI_COUNT };
}
