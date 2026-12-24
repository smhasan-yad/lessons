// The built site as it is served when published: under /lessons/, folders redirected to their slash, unknown addresses answered with 404.html.
//   node lessons-src/site-tools/serve.mjs [port]        prints the address and serves until it is stopped
import { createServer } from 'node:http';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
export const OUT = process.env.RDY_SITE ? join(process.env.RDY_SITE) : join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'site/_site');
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.xml': 'text/xml', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json', '.woff2': 'font/woff2' };
/** { host, at(page), missed: Set of addresses that were asked for and do not exist, close() } */
export async function serve(port = 0) {
  const have = new Set(readdirSync(OUT, { recursive: true }).map(f => join(OUT, f)));      // exact names: GitHub tells Card.png from card.png, Windows does not
  const missed = new Set(), server = createServer((q, r) => {
    let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p === '/') { r.writeHead(302, { Location: '/lessons/' }); return r.end(); } if (!p.startsWith('/lessons/')) { r.writeHead(404); return r.end(); } p = p.slice(9); let f = join(OUT, p);
    if (existsSync(f) && statSync(f).isDirectory()) { if (p && !p.endsWith('/')) { r.writeHead(301, { Location: '/lessons/' + p + '/' }); return r.end(); } f = join(f, 'index.html'); }
    if (!have.has(f)) { missed.add(p); r.writeHead(404, { 'Content-Type': TYPE['.html'] }); return r.end(have.has(join(OUT, '404.html')) ? readFileSync(join(OUT, '404.html')) : 'not found'); }
    r.writeHead(200, { 'Content-Type': TYPE[extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); r.end(readFileSync(f));
  });
  await new Promise(r => server.listen(port, '127.0.0.1', r)); const host = `http://127.0.0.1:${server.address().port}`; return { host, at: p => host + '/lessons/' + p, missed, close: () => server.close() };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) { const s = await serve(+process.argv[2] || 8794); console.log(s.at('')); }
