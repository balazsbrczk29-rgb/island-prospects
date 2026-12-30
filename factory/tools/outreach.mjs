// Checks and queues personal emails to business owners. It NEVER sends anything.
//   node factory/tools/outreach.mjs check              -> every draft against the rules below
//   node factory/tools/outreach.mjs queue [n]          -> the next n (max 10) drafts, in full, for Balazs to approve
//   node factory/tools/outreach.mjs mark <slug> <approved|sent|replied|meeting|won|no|stop>
//   node factory/tools/outreach.mjs visits             -> businesses with a finished site and no published email: call or visit
// Files live in a separate PRIVATE repo: OUTREACH_DIR (default ../island-outreach). This repo is public, so the tool refuses to use a folder inside it.
import fs from 'node:fs'; import path from 'node:path';
import { loadProspects } from './lib-prospects.mjs';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const out = path.resolve(process.env.OUTREACH_DIR || path.join(root, '../island-outreach'));
if ((out + path.sep).startsWith(root + path.sep)) { console.error('REFUSED: outreach data must not live in this public repo.'); process.exit(2); }
if (!fs.existsSync(out)) { console.error(`No private outreach folder at ${out}. See factory/OUTREACH.md, "Set up once".`); process.exit(2); }
const cdir = path.join(out, 'contacts'); fs.mkdirSync(cdir, { recursive: true });
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'factory/config.json'), 'utf8'));
const STATES = ['draft', 'approved', 'sent', 'replied', 'meeting', 'won', 'no', 'stop'];
const all = Object.fromEntries(loadProspects(root).map(p => [p.slug, p]));
const recs = fs.readdirSync(cdir).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(cdir, f), 'utf8')));
const save = r => fs.writeFileSync(path.join(cdir, r.slug + '.json'), JSON.stringify(r, null, 1));
const site = s => { try { return JSON.parse(fs.readFileSync(path.join(root, 'factory/status', s + '.json'), 'utf8')); } catch { return null; } };
const words = t => new Set((t.toLowerCase().match(/[a-z']{4,}/g) || []));
const body = r => (r.body || '').split(/\n--\s*\n|\nBalazs\b/)[0];
const alike = (x, y) => { const A = words(body(x)), B = words(body(y)); if (!A.size || !B.size) return 0; return [...A].filter(w => B.has(w)).length / Math.min(A.size, B.size); };

function problems(r) {
  const p = [], b = r.body || '', st = site(r.slug), link = cfg.pages_base + r.slug + '/';
  if (!all[r.slug]) p.push('unknown business');
  if (!st || st.state !== 'built' || st.standard !== 'v3') p.push('its site is not published at standard v3');
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(r.email || '')) p.push('no valid email');
  if (!/^https?:\/\//.test(r.email_source || '')) p.push('email_source must be the public page where the BUSINESS published this address');
  if (!(r.details || []).length || (r.details || []).filter(d => b.toLowerCase().includes(d.toLowerCase())).length < 2) p.push('needs at least 2 details true only of this business, listed in "details" and used in the body');
  if (!b.includes(link)) p.push('body must contain the site link ' + link);
  const n = b.split(/\s+/).filter(Boolean).length; if (n < 60 || n > 150) p.push(`${n} words, should be 60 to 150`);
  if (!/ESTATIQ/i.test(b) || !/Balazs/.test(b)) p.push('must say who is writing (Balazs, ESTATIQ AI Solutions)');
  if (!/(without being asked|nobody asked|not asked|unasked|on our own initiative|you did not ask|you didn't ask)/i.test(b)) p.push('must say plainly that the site was made unasked');
  if (!/(won't write again|will not write again|not hear from (me|us) again|take it down)/i.test(b)) p.push('must offer a way out: say no and we will not write again');
  if (/[$€£]\s?\d/.test(r.subject + b)) p.push('no price in a first email');
  if (b.includes('—') || (r.subject || '').includes('—')) p.push('em dash');
  if (/^(re|fwd?):/i.test(r.subject || '')) p.push('fake reply subject');
  for (const o of recs) if (o.slug !== r.slug) { if (o.email && o.email.toLowerCase() === (r.email || '').toLowerCase()) p.push(`same address as ${o.slug}`); const s = alike(r, o); if (s > 0.6) { p.push(`${Math.round(s * 100)}% the same words as ${o.slug}: write it for this owner`); break; } }
  return p;
}
const [cmd, x, y] = process.argv.slice(2);
if (cmd === 'check') { let bad = 0; for (const r of recs.filter(r => r.state === 'draft')) { const p = problems(r); if (p.length) bad++; console.log(`${p.length ? 'FIX ' : 'OK  '} ${r.slug}${p.map(q => '\n      ' + q).join('')}`); } process.exit(bad ? 1 : 0); }
else if (cmd === 'queue') {
  const n = Math.min(10, +x || 10), day = new Date().toISOString().slice(0, 10), sent = recs.filter(r => (r.sent_on || '') === day).length, room = Math.max(0, 10 - sent);
  const ok = recs.filter(r => r.state === 'draft' && !problems(r).length).slice(0, Math.min(n, room));
  console.log(`${ok.length} to approve (${sent} sent today, limit 10 a day)\n`);
  for (const r of ok) console.log(`=== ${all[r.slug].name}\nTo: ${r.email}   (published at ${r.email_source})\nSubject: ${r.subject}\n\n${r.body}\n`);
}
else if (cmd === 'mark') { const r = recs.find(r => r.slug === x); if (!r || !STATES.includes(y)) { console.error('mark <slug> <' + STATES.join('|') + '>'); process.exit(2); } if (y === 'sent' && r.state !== 'approved') { console.error('REFUSED: not approved by Balazs'); process.exit(1); } if (y === 'approved' && ['stop', 'no'].includes(r.state)) { console.error('REFUSED: this owner said no'); process.exit(1); } if (y === 'approved' && problems(r).length) { console.error('REFUSED: run check first'); process.exit(1); } r.state = y; if (y === 'sent') r.sent_on = new Date().toISOString().slice(0, 10); (r.log ||= []).push(`${new Date().toISOString()} ${y}`); save(r); console.log(`${x}: ${y}`); }
else if (cmd === 'visits') { for (const p of Object.values(all)) { const s = site(p.slug); if (s?.state === 'built' && s.standard === 'v3' && !recs.some(r => r.slug === p.slug && r.email)) console.log(`${p.name} | ${p.phone || 'no phone'} | ${p.location} | ${cfg.pages_base}${p.slug}/`); } }
else { console.error('check | queue | mark | visits'); process.exit(2); }
