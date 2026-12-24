// The chapters and words of the Physics course, for the search, the progress page and the counts on the home page.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const JS = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'site/physics/js');
/** { groups, machines, labs: [[id, { t title, s short, l opening line, f words, n things to try, h headings }], ...] in the order of the course, words, count } */
export function physics() {
  const box = { console }; box.window = box; vm.createContext(box); for (const f of ['index.js', 'lesson.js', 'words.js']) vm.runInContext(readFileSync(join(JS, f), 'utf8'), box, { filename: f });
  const L = box.PHY_LESSON, order = L.groups.flatMap(g => g.items), labs = order.filter(i => box.PHY_LABS[i]); if (labs.length !== Object.keys(box.PHY_LABS).length) throw new Error('physics/js/lesson.js leaves out a lab'); return { groups: L.groups, machines: L.machines, order, labs: labs.map(i => [i, box.PHY_LABS[i]]), words: box.PHY_WORDS.glossary, count: box.PHY_COUNT };
}
