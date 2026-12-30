// First-screen gate (DESIGN.md section 3). Measures what a visitor SEES before scrolling, on desktop and phone.
//   node factory/tools/gate.mjs <slug> [page.html]   -> PASS/FAIL per rule, exit 1 on any FAIL
//   node factory/tools/gate.mjs --all                -> one row per built job-spec site, plus the sameness register
// Works offline: blocked photos are replaced by blanks of their declared size, so set width/height on every <img>.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const LIMITS = {
  desktop: { photo: 55, controls: 3, words: 60, h1: 56 },
  phone: { photo: 45, controls: 2, words: 45, h1: 34 },
};
const TYPE_LED = { photo: 0 };                 // design.md may declare "First screen: type-led" (law, finance, institutions)
const QUOTA = { ground: 0.25, face: 0.10 };    // max share of all sites with the same ground family / display face
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => server.listen(0, r));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();

async function measure(slug, page, vp) {
  const pg = await browser.newPage({ viewport: vp });
  const html = fs.readFileSync(path.join(root, slug, page), 'utf8');
  const dims = {};
  for (const m of html.matchAll(/<img\b[^>]*>/g)) { const g = a => (m[0].match(new RegExp(`\\b${a}="([^"]*)"`)) || [])[1]; if (g('src')) dims[g('src').replace(/&amp;/g, '&')] = [g('width') || 1600, g('height') || 1000]; }
  await pg.route('**/*', r => { const u = r.request().url(); if (u.startsWith(base)) return r.continue(); if (r.request().resourceType() !== 'image') return r.abort(); const [w, h] = dims[u] || [1600, 1000]; return r.fulfill({ contentType: 'image/svg+xml', body: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#789"/></svg>` }); });
  await pg.goto(`${base}/${slug}/${page}`, { waitUntil: 'load' }); await pg.waitForTimeout(2500);
  const m = await pg.evaluate(() => {
    const st = document.createElement('style'); st.textContent = '*{pointer-events:auto!important}'; document.head.append(st);
    const label = document.getElementById('concept-ribbon'), W = innerWidth, H = innerHeight;
    const inLabel = e => label && label.contains(e);
    const rgb = s => (s.match(/[\d.]+/g) || []).map(Number);
    const isPhoto = e => /^(IMG|VIDEO|CANVAS)$/.test(e.tagName) && e.getBoundingClientRect().width > 90 || /url\(/.test(getComputedStyle(e).backgroundImage) && e.getBoundingClientRect().width > 90;
    let photo = 0, n = 0; const seen = {};
    for (let y = 10; y < H; y += 20) for (let x = 10; x < W; x += 20) {
      n++;
      for (const e of document.elementsFromPoint(x, y)) {
        if (inLabel(e)) continue;
        if (isPhoto(e)) { photo++; break; }
        const c = rgb(getComputedStyle(e).backgroundColor); if (c.length >= 3 && (c[3] === undefined || c[3] > .6)) { const k = c.slice(0, 3).join(','); seen[k] = (seen[k] || 0) + 1; break; }
      }
    }
    const on = e => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return b.width > 2 && b.height > 2 && b.top < H - 4 && b.bottom > 4 && b.left < W && b.right > 0 && s.visibility !== 'hidden' && +s.opacity > .05 && !inLabel(e); };
    const controls = [...document.querySelectorAll('input:not([type=hidden]),select,textarea,[role=radiogroup],[role=slider],[role=group]')].filter(on).filter(e => !(/^(radio|checkbox)$/.test(e.type) && e.closest('[role=radiogroup],[role=group],fieldset')));
    const texts = [...document.querySelectorAll('body *')].filter(e => on(e) && [...e.childNodes].some(c => c.nodeType === 3 && c.textContent.trim()) && !e.closest('nav,script,style,noscript,[class*=sr-only]') && !(e.closest('header') && e.closest('header').getBoundingClientRect().height < 160));
    const words = texts.reduce((a, e) => a + [...e.childNodes].filter(c => c.nodeType === 3).map(c => c.textContent).join(' ').trim().split(/\s+/).filter(Boolean).length, 0);
    const lb = label && label.getBoundingClientRect();
    const covered = lb ? texts.filter(e => (e.closest('a,button,label,input,select') || /[$]\s?\d/.test(e.textContent))).filter(e => { const b = e.getBoundingClientRect(); return b.left < lb.right && b.right > lb.left && b.top < lb.bottom && b.bottom > lb.top; }).map(e => e.textContent.trim().slice(0, 30)) : [];
    const h1 = document.querySelector('h1'), hs = h1 && getComputedStyle(h1);
    const ground = Object.entries(seen).sort((a, b) => b[1] - a[1])[0];
    const filled = [...document.querySelectorAll('a,button')].filter(on).filter(e => { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length < 3 || c[3] === 0) return false; const [r, g, b] = c; return Math.max(r, g, b) - Math.min(r, g, b) > 40; });
    return { photo: Math.round(100 * photo / n), controls: controls.length, words, h1: hs ? Math.round(parseFloat(hs.fontSize)) : 0, face: hs ? hs.fontFamily.split(',')[0].replace(/"/g, '') : '', ground: ground ? ground[0] : 'photo', bodyGround: [document.body, document.documentElement, document.getElementById('root'), document.querySelector('#root > *')].filter(Boolean).map(e => rgb(getComputedStyle(e).backgroundColor)).filter(c => c.length >= 3 && c[3] !== 0).map(c => c.slice(0, 3).join(','))[0] || '', covered, filled: filled.length };
  });
  await pg.close(); return m;
}
async function compose(slug, page) {   // whole-page habits (design/HOW-CLAUDE-COMPOSES.md), desktop, text only
  const pg = await browser.newPage({ viewport: VP.desktop });
  const html = fs.readFileSync(path.join(root, slug, page), 'utf8'), dims = {};
  for (const m of html.matchAll(/<img\b[^>]*>/g)) { const g = a => (m[0].match(new RegExp(`\\b${a}="([^"]*)"`)) || [])[1]; if (g('src')) dims[g('src').replace(/&amp;/g, '&')] = [g('width') || 1600, g('height') || 1000]; }
  await pg.route('**/*', r => { const u = r.request().url(); if (u.startsWith(base)) return r.continue(); if (r.request().resourceType() !== 'image') return r.abort(); const [w, h] = dims[u] || [1600, 1000]; return r.fulfill({ contentType: 'image/svg+xml', body: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"/>` }); });
  await pg.goto(`${base}/${slug}/${page}`, { waitUntil: 'load' }); await pg.waitForTimeout(1200);
  const m = await pg.evaluate(() => {
    const cs = getComputedStyle, W = innerWidth, vis = e => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && cs(e).visibility !== 'hidden'; };
    const heads = [...document.querySelectorAll('h2')].filter(vis), txt = heads.map(h => h.innerText.trim().replace(/\s+/g, ' '));
    const wide = [...document.querySelectorAll('img,video,canvas')].filter(e => vis(e) && e.getBoundingClientRect().width >= W * .95 && e.getBoundingClientRect().height > 300).length;
    const starts = heads.map(h => { const r = document.createRange(); r.selectNodeContents(h); return Math.round(r.getBoundingClientRect().left / 60); });
    const top = Math.max(0, ...Object.values(starts.reduce((a, x) => (a[x] = (a[x] || 0) + 1, a), {})));
    const big = Math.max(0, ...[...document.querySelectorAll('body *')].filter(e => vis(e) && !e.closest('#concept-ribbon') && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(e => parseFloat(cs(e).fontSize)));
    const secs = [...document.querySelectorAll('section')].filter(e => vis(e) && !e.parentElement.closest('section')).map(e => e.getBoundingClientRect().height).filter(h => h > 200);
    return { wide, heads: heads.length, period: txt.filter(t => /\.$/.test(t)).length, sameStart: heads.length ? top / heads.length : 0, big, body: parseFloat(cs(document.querySelector('p') || document.body).fontSize), ratio: secs.length ? Math.max(...secs) / Math.min(...secs) : 0, words: document.body.innerText.split(/\s+/).length };
  });
  await pg.close(); return m;
}
const family = s => { const [r, g, b] = s.split(',').map(Number); if (Number.isNaN(b)) return 'photo'; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx < 90) return 'dark'; if (mn > 225) return r - b >= 5 ? 'cream' : (b - r >= 3 || g - r >= 2) ? 'cool white' : 'white'; if (mn > 200 && r - b >= 5) return 'cream'; return mx - mn < 12 ? 'grey' : 'colour'; };
const face = f => f.replace(/\s*(Variable|Fallback|Display|Text)$/i, '').trim();
const VP = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };
const regFile = path.join(root, 'factory/data/look-register.json');
const reg = fs.existsSync(regFile) ? JSON.parse(fs.readFileSync(regFile, 'utf8')) : {};

const arg = process.argv[2];
if (!arg) { console.error('usage: gate.mjs <slug> [page] | --all'); process.exit(2); }
let code = 0;
if (arg === '--all') {
  const slugs = fs.readdirSync(path.join(root, 'factory/status')).map(f => { try { return JSON.parse(fs.readFileSync(path.join(root, 'factory/status', f), 'utf8')); } catch { if (f.endsWith('.json')) console.log('BROKEN STATUS FILE: ' + f); return {}; } }).filter(s => s.jobspec_built && fs.existsSync(path.join(root, s.slug, 'index.html'))).map(s => s.slug);
  const rows = {};
  for (const s of slugs) { const d = await measure(s, 'index.html', VP.desktop), p = await measure(s, 'index.html', VP.phone); rows[s] = { ground: family(d.bodyGround || d.ground), face: face(d.face), desktop: { photo: d.photo, controls: d.controls, words: d.words, h1: d.h1, label_covers: d.covered.length }, phone: { photo: p.photo, controls: p.controls, words: p.words, h1: p.h1, label_covers: p.covered.length } }; console.log(`${s.padEnd(40)} desk photo ${String(d.photo).padStart(3)}% ctl ${String(d.controls).padStart(2)} words ${String(d.words).padStart(3)} | phone photo ${String(p.photo).padStart(3)}% ctl ${String(p.controls).padStart(2)} words ${String(p.words).padStart(3)} | ${rows[s].ground} | ${rows[s].face} | label covers ${d.covered.length}/${p.covered.length}`); }
  fs.writeFileSync(regFile, JSON.stringify(rows, null, 1));
  const cnt = k => Object.entries(Object.values(rows).reduce((a, r) => (a[r[k]] = (a[r[k]] || 0) + 1, a), {})).sort((a, b) => b[1] - a[1]);
  console.log('\nGROUNDS', cnt('ground')); console.log('FACES', cnt('face'));
} else {
  const page = (process.argv[3] || '').endsWith('.html') ? process.argv[3] : 'index.html';
  if (!fs.existsSync(path.join(root, arg, page))) { console.error(`not built: ${arg}/${page}`); process.exit(2); }
  const dm = path.join(root, 'factory/web/sites', arg, 'design.md');
  const typeLed = fs.existsSync(dm) && /^First screen:\s*type-led/mi.test(fs.readFileSync(dm, 'utf8'));
  const say = (ok, t) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${t}`); if (!ok) code = 1; };
  let d;
  for (const v of ['desktop', 'phone']) {
    const m = await measure(arg, page, VP[v]); if (v === 'desktop') d = m; const L = { ...LIMITS[v], ...(typeLed ? TYPE_LED : {}) };
    console.log(`\n${v.toUpperCase()}${typeLed ? ' (type-led)' : ''}`);
    say(m.photo >= L.photo, `photograph fills ${m.photo}% of the first screen (min ${L.photo}%)`);
    say(m.controls <= L.controls, `${m.controls} form controls visible (max ${L.controls})`);
    say(m.words <= L.words, `${m.words} words visible outside the header (max ${L.words})`);
    say(m.h1 >= L.h1, `h1 is ${m.h1}px (min ${L.h1}px)`);
    say(m.filled <= 2, `${m.filled} filled coloured buttons (max 2: one action, may repeat in the header)`);
    say(!m.covered.length, `concept label covers ${m.covered.length ? '"' + m.covered[0] + '"' : 'nothing'}`);
  }
  const c = await compose(arg, page);
  console.log('\nWHOLE PAGE');
  say(typeLed || c.wide >= 2, `${c.wide} full-width images (min 2)`);
  say(c.big >= 96, `largest type is ${Math.round(c.big)}px (min 96px somewhere on the page)`);
  say(c.heads < 3 || c.period / c.heads <= .34, `${c.period} of ${c.heads} headings end in a full stop (max a third)`);
  say(c.heads < 4 || c.sameStart <= .6, `${Math.round(c.sameStart * 100)}% of headings start on the same vertical line (max 60%)`);
  say(c.ratio >= 1.8, `tallest section is ${c.ratio.toFixed(1)}x the shortest (min 1.8x: dense and quiet must differ)`);
  say(c.words <= 650, `${c.words} words on the page (max 650; long menus and listings may be collapsed)`);
  const dir = (fs.existsSync(dm) && (fs.readFileSync(dm, 'utf8').match(/^Direction:\s*(.+)$/mi) || [])[1] || '').trim().toLowerCase();
  console.log('\nSAMENESS');
  const used = Object.entries(reg).filter(([s, r]) => s !== arg && dir && r.direction === dir).length;
  say(!!dir, `design.md names its Direction: ${dir || 'missing'}`); if (dir) say(used < 2, `direction "${dir}" already used ${used} times (max 2 sites)`);
  const others = Object.entries(reg).filter(([s]) => s !== arg).map(([, r]) => r), N = others.length + 1;
  const g = family(d.bodyGround || d.ground), f = face(d.face);
  const share = (k, val, q) => { const c = others.filter(o => o[k] === val).length + 1; say(c <= Math.max(2, Math.floor(q * N)), `${k} "${val}" on ${c} of ${N} sites (max ${Math.round(q * 100)}%)`); };
  share('ground', g, QUOTA.ground); share('face', f, QUOTA.face);
  if (!code && process.argv.includes('--record')) { const p = await measure(arg, page, VP.phone); reg[arg] = { direction: dir, ground: g, face: f, desktop: { photo: d.photo, controls: d.controls, words: d.words, h1: d.h1 }, phone: { photo: p.photo, controls: p.controls, words: p.words, h1: p.h1 } }; fs.writeFileSync(regFile, JSON.stringify(reg, null, 1)); console.log('recorded in look-register.json'); }
}
await browser.close(); server.close(); process.exit(code);
