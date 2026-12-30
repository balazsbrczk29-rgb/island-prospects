// The whole finished page in ONE picture, for the builder's look and the critic's look. No browser tool, no publishing, no page snapshots.
//   node factory/tools/sheet.mjs <slug> [page.html]   -> /tmp/shots/<slug>/sheet.jpg (about 1400 px wide)
// Left: phone opening. Right: desktop opening. Below: every desktop screen in order, small. Photos come from the photos.py cache.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const [slug, page = 'index.html'] = process.argv.slice(2);
if (!slug || !fs.existsSync(path.join(root, slug, page))) { console.error('usage: sheet.mjs <slug> [page.html] (build it first)'); process.exit(2); }
const idxF = `/tmp/photos/${slug}/index.json`, idx = fs.existsSync(idxF) ? JSON.parse(fs.readFileSync(idxF, 'utf8')) : {};
const T = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, r)); const base = `http://127.0.0.1:${srv.address().port}`;
const out = `/tmp/shots/${slug}`, tmp = `${out}/.parts`; fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const missing = new Set();
async function open(vp) { const pg = await b.newPage({ viewport: vp }); await pg.route('**/*', async r => { const u = r.request().url(); if (u.startsWith(base)) return r.continue(); if (idx[u]) return r.fulfill({ path: idx[u], contentType: 'image/jpeg' }); if (r.request().resourceType() !== 'image') return r.abort(); try { const x = await r.fetch({ timeout: 15000 }); if (x.ok()) return r.fulfill({ response: x }); } catch {} missing.add(u); return r.abort(); }); await pg.goto(`${base}/${slug}/${page}`, { waitUntil: 'load' }); await pg.waitForTimeout(2200); return pg; }
const ph = await open({ width: 390, height: 844 }); await ph.screenshot({ path: `${tmp}/phone.png` }); await ph.close();
const pg = await open({ width: 1440, height: 900 }); const H = await pg.evaluate(() => document.documentElement.scrollHeight); const n = Math.min(12, Math.max(1, Math.ceil(H / 900)));
for (let i = 0; i < n; i++) { const y = Math.min(i * (H / n > 900 ? H / n : 900), H - 900); await pg.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await pg.waitForTimeout(700); await pg.screenshot({ path: `${tmp}/d${String(i).padStart(2, '0')}.png` }); }
await b.close(); srv.close();
execFileSync('python3', ['-c', `
import glob,sys
from PIL import Image
t='${tmp}';p=Image.open(t+'/phone.png').convert('RGB');d=[Image.open(f).convert('RGB') for f in sorted(glob.glob(t+'/d*.png'))]
W=1400;h=600;p=p.resize((int(p.width*h/p.height),h));m=d[0].resize((960,h));c=4;tw=W//c;th=int(tw*900/1440);r=d[1:]
s=Image.new('RGB',(W,h+20+(-(-len(r)//c))*(th+6)),'#ff00ff');s.paste(p,(0,0));s.paste(m,(p.width+20,0))
for i,x in enumerate(r): s.paste(x.resize((tw-6,th)),((i%c)*tw,h+20+(i//c)*(th+6)))
s.save('${out}/sheet.jpg',quality=74)`]);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${out}/sheet.jpg: phone opening, desktop opening, then ${n - 1} further screens in order (magenta is the sheet, not the site)`);
if (missing.size) { console.log(`${missing.size} photographs could not be shown. A design with unseen photographs may not be judged or published:`); [...missing].slice(0, 5).forEach(u => console.log('  ' + u)); process.exit(1); }
