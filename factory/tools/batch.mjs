// Usage:
//   node factory/tools/batch.mjs 07          -> records for batch 07 (skip those with _done)
//   node factory/tools/batch.mjs pending 6   -> the 6 highest-priority businesses not yet built or claimed
//   node factory/tools/batch.mjs claim <slug> -> mark a business as being built (push it right away) so parallel resume sessions don't collide
import fs from 'node:fs';
import path from 'node:path';
import { loadProspects } from './lib-prospects.mjs';
import { execSync } from 'node:child_process';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
// Global pause: while factory/PAUSE exists, nothing can be claimed and the queue is empty, so running workers finish their current site and stop.
if (fs.existsSync(path.join(root, 'factory/PAUSE')) && ['claim', 'pending', 'review'].includes(process.argv[2])) { console.log('PAUSED: factory/PAUSE exists (' + fs.readFileSync(path.join(root, 'factory/PAUSE'), 'utf8').trim() + '). Do not start any new business or review. Finish and publish the site you are on (or push its WIP), then end the run.'); process.exit(3); }
const all = loadProspects(root);
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'factory/config.json'), 'utf8'));
const stFile = s => path.join(root, 'factory/status', s + '.json');
const status = s => fs.existsSync(stFile(s)) ? JSON.parse(fs.readFileSync(stFile(s), 'utf8')) : null;
const mode = process.argv[2] || '';
const auditDir = path.join(root, 'factory/audit');   // one file per business, so parallel sessions never collide
const audit = fs.existsSync(auditDir) ? Object.fromEntries(fs.readdirSync(auditDir).filter(f => f.endsWith('.json')).map(f => { try { const r = JSON.parse(fs.readFileSync(path.join(auditDir, f), 'utf8')); return [r.slug, r.audit]; } catch { return [f, null]; } })) : {};
const size = r => ({ Small: 0, Medium: 1, Large: 2 })[r.size] ?? 1;   // easy (small) businesses first within a priority
const prio = slug => ({ A: 0, B: 1, C: 2, D: 3 })[audit[slug]?.priority] ?? 1.5;   // unaudited sits between B and C
const GEN = 2;   // generation 2 = rebuilt with the art-director pipeline; generation-1 'built' sites are pending again
const needsWork = s => !s || (s.state !== 'skipped' && s.standard !== 'v3');   // DESIGN.md: anything not yet built to standard v3
if (mode === 'active') {   // number of live building claims (each worker session holds one); used to cap parallel workers
  const dir = path.join(root, 'factory/status');
  const n = fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))
    .filter(s => (s.state === 'building' && Date.now() - new Date(s.claimed_at).getTime() < 1.5 * 3600 * 1000) || (s.review_claimed_at && s.state === 'needs-review' && Date.now() - new Date(s.review_claimed_at).getTime() < 1.5 * 3600 * 1000)).length;
  console.log(n); process.exit(0);
}
if (mode === 'review') {   // sites published as needs-review that still wait for the independent critic
  const dir = path.join(root, 'factory/status');
  const rows = fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))).filter(s => s.state === 'needs-review' && (s.generation || 1) >= GEN && !s.review_claimed_at);
  console.log(rows.map(s => s.slug).join('\n') || '(none)'); process.exit(0);
}
if (mode === 'claim') {
  const slug = process.argv[3]; const r = all.find(x => x.slug === slug); if (!r) { console.error('unknown slug'); process.exit(1); }
  try { execSync('git pull -q --rebase --autostash origin main', { cwd: root, stdio: 'inherit' }); } catch {}
  const cur = status(slug);
  if (cur && !needsWork(cur) && !(cur.state === 'building' && Date.now() - new Date(cur.claimed_at).getTime() > 1.5 * 3600 * 1000)) { console.log(`SKIP ${slug}: already ${cur.state} by another session. Move to the next business.`); process.exit(3); }
  fs.writeFileSync(stFile(slug), JSON.stringify({ slug, id: r.id, name: r.name, batch: r.batch, tier: r.tier, state: 'building', generation: GEN, history: cur && cur.history, rebuild_of: cur && cur.state === 'built' ? 1 : undefined, claimed_at: new Date().toISOString() }, null, 1));
  execSync(`git add factory/status/${slug}.json && git commit -q -m "claim: ${slug}"`, { cwd: root, stdio: 'inherit', shell: '/bin/bash' });
  let ok = false;   // parallel sessions push at the same moment: retry instead of crashing
  for (let i = 0; i < 6 && !ok; i++) { try { execSync('git pull -q --rebase --autostash origin main && git push -q origin HEAD:main', { cwd: root, stdio: 'inherit', shell: '/bin/bash', timeout: 60000 }); ok = true; } catch { execSync('sleep ' + (3 + i * 4)); } }
  if (!ok) { console.log('CLAIM PUSH FAILED after retries; continue anyway and publish.sh will retry.'); }
  console.log('CLAIMED', slug); process.exit(0);
}
let rows;
if (mode === 'pending') {
  const n = parseInt(process.argv[3] || '5', 10);
  const stale = ms => Date.now() - new Date(ms).getTime() > 1.5 * 3600 * 1000;   // a "building" claim older than 2.5h = crashed session
  const approved = slug => { try { return /^Status:\s*(auto-)?approved/i.test(fs.readFileSync(path.join(root, 'factory/jobspecs', slug + '.md'), 'utf8')); } catch { return false; } };
  // GUIDE.md: only businesses with a job spec approved by Balazs are built; built-to-spec sites carry status.jobspec_built
  rows = all.filter(r => { const s = status(r.slug); if (!approved(r.slug)) return false; if (s && s.state === 'building' && !stale(s.claimed_at)) return false; return needsWork(s); }).sort((a, b) => ((status(b.slug)?.reroll ? 1 : 0) - (status(a.slug)?.reroll ? 1 : 0)) || ((status(a.slug)?.jobspec_built ? 1 : 0) - (status(b.slug)?.jobspec_built ? 1 : 0)) || ((b.score || 0) - (a.score || 0)) || (prio(a.slug) - prio(b.slug)) || (size(a) - size(b))).slice(0, n); // rerolls, then never-built, then rebuilds; by score, then audit priority
  console.log(`PENDING (top ${n} by priority). For EACH: run "node factory/tools/batch.mjs claim <slug>" immediately before you start it, then build and publish it.`);
} else {
  const b = mode.padStart(2, '0');
  rows = all.filter(r => r.batch === b);
  if (!rows.length) { console.error('No records for batch', b); process.exit(1); }
  console.log(`BATCH ${b}: ${rows.length} businesses. Skip any with _done set (already built or being built).`);
}
for (const r of rows) { const s = status(r.slug); r._done = s ? s.state : null; }
console.log(`Pages base: ${cfg.pages_base}\n`);
console.log(JSON.stringify(rows, null, 1));
