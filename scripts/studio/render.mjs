// node render.mjs <reel> sheet [t1 t2 ...] | cover | video [from to | resume | f1-f2 f3-f4 ...] | stills
// video f1-f2 ...: redraw only those frame numbers (both ends included) and encode again
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process'; import { fileURLToPath } from 'url';
const require = createRequire('/opt/node22/lib/node_modules/'); let pw; try { pw = require('playwright'); } catch { pw = createRequire(import.meta.url)('playwright'); }
const HERE = path.dirname(fileURLToPath(import.meta.url)), [reel, mode, ...rest] = process.argv.slice(2), WK = `${HERE}/work/${reel}`, FPS = 30, N = 4;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { const f = path.join(HERE, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(HERE) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const browser = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function open(extra = '') { const p = await browser.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.error('PAGE', e.message)); p.on('console', m => m.type() === 'error' && console.error('LOG', m.text())); await p.goto(`http://localhost:${srv.address().port}/page.html?reel=${reel}${typeof extra === 'string' ? extra : ''}`); await p.waitForFunction('window.READY', null, { timeout: 90000 }); return p; }
const shot = (p, t, q = .93, cover = false) => p.evaluate(([t, q, c]) => { draw(t, c); return document.getElementById('out').toDataURL('image/jpeg', q); }, [t, q, cover]).then(s => Buffer.from(s.split(',')[1], 'base64'));
const total = fs.existsSync(`${WK}/times.json`) ? JSON.parse(fs.readFileSync(`${WK}/times.json`)).total : 0;
if (mode === 'sheet') { const p = await open(); fs.mkdirSync(`${WK}/st`, { recursive: true }); for (const f of fs.readdirSync(`${WK}/st`)) fs.unlinkSync(`${WK}/st/${f}`); const ts = rest.length ? rest.map(Number) : Array.from({ length: Math.ceil(total / 1.2) }, (_, i) => i * 1.2); let i = 0; const t0 = Date.now(); for (const t of ts) fs.writeFileSync(`${WK}/st/${String(i++).padStart(3, '0')}.jpg`, await shot(p, t)); console.log('ms/frame', (Date.now() - t0) / ts.length); }
else if (mode === 'stills') { fs.mkdirSync(WK, { recursive: true }); const p = await open('&still=1'), n = await p.evaluate('STILLS'); for (let i = 0; i < n; i++) fs.writeFileSync(`${WK}/slide_${i + 1}.jpg`, await p.evaluate(i => { still(i); return document.getElementById('out').toDataURL('image/jpeg', .95); }, i).then(s => Buffer.from(s.split(',')[1], 'base64'))); }
else if (mode === 'cover') { const p = await open(); fs.writeFileSync(`${WK}/cover.jpg`, await shot(p, 0, .95, true)); }
else {
  const n = Math.round(total * FPS), D = `${WK}/fr`, more = rest[0] === 'resume', spans = rest[0]?.includes('-') ? rest.map(r => r.split('-').map(Number)) : rest.length === 2 ? [[Math.floor(rest[0] * FPS), Math.ceil(rest[1] * FPS) - 1]] : null;
  if (!spans && !more) { fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D); }
  const todo = (spans ?? [[0, n - 1]]).flatMap(([a, b]) => Array.from({ length: Math.min(n - 1, b) - a + 1 }, (_, i) => a + i)), t0 = Date.now(); let next = 0;
  const pages = await Promise.all(Array.from({ length: N }, () => open())); fs.writeFileSync(`${WK}/cues.json`, JSON.stringify(await pages[0].evaluate('CUES')));
  await Promise.all(pages.map(async p => { while (next < todo.length) { const k = next++, i = todo[k]; if (more && fs.existsSync(`${D}/${String(i).padStart(5, '0')}.jpg`)) continue; fs.writeFileSync(`${D}/${String(i).padStart(5, '0')}.jpg`, await shot(p, i / FPS)); if (k % 100 === 0) console.log(k, '/', todo.length, ((Date.now() - t0) / 1000).toFixed(0) + 's'); } }));
  await new Promise(r => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', FPS, '-i', `${D}/%05d.jpg`, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv', `${WK}/video.mp4`], { stdio: 'inherit' }).on('close', r));
}
await browser.close(); srv.close();
