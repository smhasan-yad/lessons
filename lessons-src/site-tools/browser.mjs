// Drives a headless Chrome or Edge over its debugging port. No packages needed (Node 22 or newer). Another browser: set CHROME to its path.
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, statSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
/** The address of a page of the built site, e.g. "interventional-radiology/#/cards". */
export const address = p => { const [path, ...h] = p.split('#'), f = join(SITE, path || '', /\.html$/.test(path) ? '' : 'index.html'); return pathToFileURL(f).href + (h.length ? '#' + h.join('#') : ''); };
const SITE = process.env.RDY_SITE || join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'site/_site');   // RDY_SITE: another copy of the site, such as the private study copy
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(existsSync);
const wait = ms => new Promise(r => setTimeout(r, ms)), LIMIT = 40000;

// at most five browsers at once on this computer, whoever starts them. A place is a folder; one older than four minutes was left behind.
const PLACES = 5; async function place() { for (;;) { for (let i = 0; i < PLACES; i++) { const d = join(tmpdir(), 'radyssey-browser-' + i); try { mkdirSync(d); return d; } catch (e) { try { if (Date.now() - statSync(d).mtimeMs > 240000) rmSync(d, { recursive: true, force: true }); } catch (x) { /* just freed */ } } } await wait(400 + Math.random() * 300); } }
const mine = new Set(), free = d => { mine.delete(d); try { rmSync(d, { recursive: true, force: true }); } catch (e) { /* gone */ } }; process.on('exit', () => mine.forEach(free));
export async function launch(o = {}) { try { return await begin(o); } catch (e) { if (!e.slow) throw e; await wait(1500); return begin(o); } }
async function begin({ width = 1440, height = 860, mobile = false } = {}) {
  const seat = await place(); mine.add(seat);
  if (!CHROME) throw new Error('No Chrome or Edge found. Set the environment variable CHROME to the browser.');
  const dir = mkdtempSync(join(tmpdir(), 'teardown-')), p = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--no-default-browser-check', '--enable-gpu', '--ignore-gpu-blocklist', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : []), `--window-size=${width},${height}`, 'about:blank'], { stdio: 'ignore' });
  const f = join(dir, 'DevToolsActivePort'); for (let i = 0; i < 200 && !existsSync(f); i++) await wait(100); await wait(100);
  if (!existsSync(f)) { if (p.exitCode === null) p.kill(); free(seat); throw Object.assign(new Error('The browser did not start within 20 seconds, twice. Close other heavy programs or set CHROME to another browser.'), { slow: true }); }
  const port = readFileSync(f, 'utf8').split('\n')[0], tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'), ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
  let id = 0; const wants = new Map(), errors = [];
  ws.onmessage = m => {
    const d = JSON.parse(m.data); if (d.id) { const w = wants.get(d.id); wants.delete(d.id); if (w) d.error ? w[1](new Error(d.error.message)) : w[0](d.result); }
    else if (d.method === 'Runtime.exceptionThrown') { const e = d.params.exceptionDetails; errors.push((e.exception && (e.exception.description || e.exception.value)) || e.text); }
    else if (d.method === 'Runtime.consoleAPICalled' && /error|warning/.test(d.params.type)) errors.push(d.params.args.map(a => a.value !== undefined ? a.value : a.description || a.type).join(' '));
  };
  // a page that is stuck in a loop must fail the test, not hang it
  const cmd = (method, params = {}) => new Promise((res, rej) => { const n = ++id, t = setTimeout(() => { wants.delete(n); if (p.exitCode === null) p.kill(); rej(new Error(`No answer from the page within ${LIMIT / 1000} s (${method}). It may be stuck in a loop.`)); }, LIMIT); wants.set(n, [r => { clearTimeout(t); res(r); }, e => { clearTimeout(t); rej(e); }]); ws.send(JSON.stringify({ id: n, method, params })); });
  await cmd('Runtime.enable'); await cmd('Page.enable'); await cmd('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile }); if (mobile) await cmd('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  return {
    errors, wait,
    async ev(x) { const r = await cmd('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text); return r.result.value; },
    async open(url) { await cmd('Page.navigate', { url }); for (let i = 0; i < 100; i++) { await wait(80); if (await this.ev('document.readyState==="complete"').catch(() => false)) return; } },
    async size(w, h, mobile = false) { await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile }); await cmd('Emulation.setTouchEmulationEnabled', mobile ? { enabled: true, maxTouchPoints: 5 } : { enabled: false }); await wait(250); },
    /** clip: {x, y, width, height, scale}; the file's ending sets the format. */
    async shot(file, clip, quality = 86) { const r = await cmd('Page.captureScreenshot', { format: file.endsWith('.webp') ? 'webp' : 'jpeg', quality, ...(clip ? { clip: { scale: 1, ...clip } } : {}) }); writeFileSync(file, Buffer.from(r.data, 'base64')); },
    /** The window as {width, height, data: RGBA bytes}. */
    async pixels() { const r = await cmd('Page.captureScreenshot', { format: 'png' }), d = await this.ev(`(async()=>{const i=new Image();i.src='data:image/png;base64,${r.data}';await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);const d=g.getImageData(0,0,c.width,c.height).data;let s='';for(let k=0;k<d.length;k+=32768)s+=String.fromCharCode.apply(null,d.subarray(k,k+32768));return [i.width,i.height,btoa(s)]})()`); return { width: d[0], height: d[1], data: Buffer.from(d[2], 'base64') }; },
    /** A real click, as the browser would get it from a mouse. */
    async click(x, y) { const o = { x, y, button: 'left', clickCount: 1 }; await cmd('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await wait(40); await cmd('Input.dispatchMouseEvent', { type: 'mousePressed', buttons: 1, ...o }); await cmd('Input.dispatchMouseEvent', { type: 'mouseReleased', ...o }); },
    /** Press at the first point, move to the second in steps, let go. */
    async drag(x0, y0, x1, y1, steps = 12) { const o = { button: 'left', clickCount: 1 }; await cmd('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x0, y: y0 }); await wait(30); await cmd('Input.dispatchMouseEvent', { type: 'mousePressed', buttons: 1, x: x0, y: y0, ...o }); for (let i = 1; i <= steps; i++) { await cmd('Input.dispatchMouseEvent', { type: 'mouseMoved', buttons: 1, button: 'left', x: x0 + (x1 - x0) * i / steps, y: y0 + (y1 - y0) * i / steps }); await wait(16); } await cmd('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x1, y: y1, ...o }); await wait(40); },
    /** Pointer out of the way, so that no name hangs in the pictures. */
    async away() { await cmd('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2 }); },
    async key(k) { for (const type of ['keyDown', 'keyUp']) await cmd('Input.dispatchKeyEvent', { type, key: k, text: type === 'keyDown' && k.length === 1 ? k : undefined }); },
    async close() { await Promise.race([cmd('Browser.close').catch(() => 0), wait(600)]); await wait(400); if (p.exitCode === null) p.kill(); free(seat); await wait(200); try { rmSync(dir, { recursive: true, force: true }); } catch (e) { /* the browser may hold a file for a moment */ } },
  };
}
