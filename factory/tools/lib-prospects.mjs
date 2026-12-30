// One list of all businesses: the original 100 plus everything prospect.mjs has added (one file each, so parallel runs never collide).
import fs from 'node:fs'; import path from 'node:path';
export function loadProspects(root) {
  const base = JSON.parse(fs.readFileSync(path.join(root, 'factory/data/prospects.json'), 'utf8'));
  const dir = path.join(root, 'factory/data/discovered');
  const extra = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))) : [];
  return [...base, ...extra];
}
