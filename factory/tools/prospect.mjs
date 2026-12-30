// Turns raw Maps search results into qualified prospects.
//   node factory/tools/prospect.mjs import <results.json> --niche food-events [--island "Grand Bahama"] [--dry]
//   node factory/tools/prospect.mjs list [n]          -> best prospects that still need work, highest score first
//   node factory/tools/prospect.mjs audit <slug> <freshness 1-5> "<reason>"   -> after LOOKING at an existing site
// <results.json> is the saved output of the Firecrawl call in RUN.md step 1. Only public business facts are stored: no reviews, no emails, no people.
import fs from 'node:fs'; import path from 'node:path';
import { loadProspects } from './lib-prospects.mjs';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const dir = path.join(root, 'factory/data/discovered');
const ex = JSON.parse(fs.readFileSync(path.join(root, 'factory/data/exclude.json'), 'utf8'));
const NICHES = ['hospitality-stay', 'marina', 'tours-experiences', 'real-estate', 'professional-services', 'industrial-b2b', 'trade-retail', 'food-events', 'institution', 'beauty-wellness', 'auto'];
const plain = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
const norm = s => plain(s).toLowerCase().replace(/&/g, ' ').replace(/['’`]/g, '').replace(/\b(ltd|limited|company|co|inc|the|and)\b/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
const slugify = s => plain(s).toLowerCase().replace(/['’`]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const digits = s => (s || '').replace(/\D/g, '').slice(-7);
const SOCIAL = ['facebook.com', 'instagram.com', 'tiktok.com', 'linktr.ee', 'wa.me', 'whatsapp.com'];
const RENTED = ['fresha.com', 'setmore.com', 'heygoldie.com', 'simplybook.me', 'as.me', 'acuityscheduling.com', 'booksy.com', 'vagaro.com', 'square.site', 'gimmeeats.com', 'opentable.com', 'ubereats.com', 'tripadvisor.com', 'business.site', 'bahamas.com'];
const on = (u, list) => { let h = ''; try { h = new URL(u).hostname.toLowerCase(); } catch { return false; } return list.some(d => h === d || h.endsWith('.' + d)); };
const webKind = u => !u ? 'none' : on(u, SOCIAL) ? 'social-only' : on(u, RENTED) ? 'rented-page' : 'own-site';
const [cmd, ...a] = process.argv.slice(2);
const opt = k => { const i = a.indexOf('--' + k); return i < 0 ? null : a[i + 1]; };

function score(p) {
  let s = { none: 45, 'social-only': 38, 'rented-page': 32, 'own-site': 5 }[p.web_kind];
  if (p.web_kind === 'own-site' && p.freshness) s = { 1: 40, 2: 32, 3: 18, 4: 3, 5: 0 }[p.freshness];
  s += Math.min(25, Math.round(Math.log10((p.review_count || 0) + 1) * 10));          // real demand
  if (p.rating >= 4.3 && p.review_count >= 5) s += 12; else if (p.rating && p.rating < 3.8) s -= 15; // a site cannot fix a service people dislike
  if (p.phone) s += 6;
  if (['food-events', 'beauty-wellness', 'hospitality-stay', 'tours-experiences', 'marina'].includes(p.niche)) s += 8; // sells by eye
  if (/freeport|lucaya|grand bahama/i.test(p.location)) s += 4;                          // the partner can visit
  return s;
}

if (cmd === 'import') {
  const niche = opt('niche'), island = opt('island') || 'Grand Bahama', dry = a.includes('--dry');
  if (!NICHES.includes(niche)) { console.error('--niche must be one of: ' + NICHES.join(', ')); process.exit(2); }
  const raw = JSON.parse(fs.readFileSync(a[0], 'utf8'));
  const only = opt('query');
  const res = (raw.data?.alexandria || []).filter(x => !only || (x.data?.query || '').includes(only)).flatMap(x => x.data?.results || []);
  if (!res.length) { console.error('no results found in that file'); process.exit(1); }
  const known = loadProspects(root), names = new Set(known.map(k => norm(k.name))), phones = new Set(known.map(k => digits(k.phone)).filter(Boolean)), ids = new Set(known.map(k => k.maps_id).filter(Boolean)), slugs = new Set(known.map(k => k.slug));
  let id = Math.max(...known.map(k => +k.id || 0)); const skip = {}, added = [];
  const no = (why, n) => { (skip[why] ||= []).push(n); };
  for (const r of res) {
    const n = norm(r.name), site = r.website || '';
    if (r.business_status && r.business_status !== 'operational') { no('not operating', r.name); continue; }
    if (ex.names.map(norm).includes(n) || ex.website_contains.some(w => site.includes(w))) { no('excluded (ours or a client)', r.name); continue; }
    if (ex.chains.some(c => n === norm(c) || n.startsWith(norm(c) + ' '))) { no('chain', r.name); continue; }
    const ph = digits(r.phone);
    if (names.has(n) || ids.has(r.feature_id) || (ph && phones.has(ph))) { no('already known', r.name); continue; }
    let slug = slugify(r.name) || 'business-' + ph; if (slugs.has(slug)) slug += '-' + slugify(island);
    if (slugs.has(slug)) { no('slug clash', r.name); continue; }
    const p = { id: ++id, slug, name: plain(r.name).trim(), size: 'Small', sector: (r.categories || [])[0] || '', niche, location: `${r.address || island}, ${island}`.replace(/(Grand Bahama), Grand Bahama$/, '$1'), phone: r.phone || '', current_site: webKind(site) === 'own-site' ? site : null, web_link: site || null, web_kind: webKind(site), rating: r.rating ?? null, review_count: r.review_count ?? 0, maps_id: r.feature_id, source: 'Maps search', found_on: new Date().toISOString().slice(0, 10), batch: 'found', tier: 'A' };
    p.score = score(p); names.add(n); if (ph) phones.add(ph); ids.add(p.maps_id); slugs.add(slug); added.push(p);
    if (!dry) { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, slug + '.json'), JSON.stringify(p, null, 1)); }
  }
  console.log(`${dry ? 'WOULD ADD' : 'ADDED'} ${added.length} of ${res.length}`);
  for (const p of added.sort((x, y) => y.score - x.score)) console.log(`${String(p.score).padStart(3)}  ${p.web_kind.padEnd(12)} ${p.name}  (${p.rating ?? '-'} / ${p.review_count})`);
  for (const [k, v] of Object.entries(skip)) console.log(`skipped, ${k}: ${v.join(', ')}`);
} else if (cmd === 'list') {
  const rows = fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))).filter(p => !fs.existsSync(path.join(root, 'factory/status', p.slug + '.json'))).sort((x, y) => y.score - x.score).slice(0, +a[0] || 10);
  for (const p of rows) console.log(`${String(p.score).padStart(3)}  ${p.slug.padEnd(38)} ${p.niche.padEnd(18)} ${p.web_kind}${p.web_kind === 'own-site' && !p.freshness ? '  LOOK AT IT, then: prospect.mjs audit' : ''}`);
} else if (cmd === 'audit') {
  const f = path.join(dir, a[0] + '.json'), p = JSON.parse(fs.readFileSync(f, 'utf8')), n = +a[1];
  if (!(n >= 1 && n <= 5) || !a[2]) { console.error('audit <slug> <1-5> "<what you saw>"  (1 broken or lost, 2 dated and weak on phones, 3 usable but plain, 4 good, 5 strong)'); process.exit(2); }
  p.freshness = n; p.freshness_reason = a[2]; p.score = score(p); fs.writeFileSync(f, JSON.stringify(p, null, 1)); console.log(`${p.slug}: ${p.score}${n >= 4 ? '  (good site: leave this business alone)' : ''}`);
} else { console.error('import | list | audit'); process.exit(2); }
