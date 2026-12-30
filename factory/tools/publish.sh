#!/usr/bin/env bash
# Usage: bash factory/tools/publish.sh <slug>            publish the finished site (refused unless gate.mjs passes and the critic scores are in)
#        bash factory/tools/publish.sh --review <slug>   put the build at /review-<slug>/ so the critic can open the real page; removed on publish
# Commits only this business's files and pushes with rebase retries (parallel sessions are safe:
# each session touches different files, and the dashboard is built client-side, so rebases never conflict).
set -u
review=0; [ "${1:-}" = "--review" ] && { review=1; shift; }
slug="$1"
cd "$(git rev-parse --show-toplevel)"
git config user.name >/dev/null || git config user.name "Site Factory"
git config user.email >/dev/null || git config user.email "factory@users.noreply.github.com"
[ -f "factory/status/$slug.json" ] || { echo "ERROR: write factory/status/$slug.json first"; exit 1; }
if ! grep -q '^Standard: v3' "factory/web/sites/$slug/design.md" 2>/dev/null; then echo "REFUSED: factory/web/sites/$slug/design.md must follow DESIGN-TEMPLATE.md (Standard: v3)"; exit 1; fi
for page in "$slug"/*.html; do
  if [ "$(basename "$page")" = "index.html" ]; then node factory/tools/gate.mjs "$slug" || { echo "REFUSED: first-screen gate failed. Fix the design, not the numbers."; exit 1; }; fi
done
if [ "$review" = 1 ]; then
  rm -rf "review-$slug"; cp -r "$slug" "review-$slug"; git add -- "review-$slug"; git commit -q -m "review: $slug" -- "review-$slug" || true
else
  node -e '
    const s=require("./factory/status/'"$slug"'.json"), need=["desire","photography","type","composition","colour","tool","phone"], c=s.critic_v3||{};
    const bad=need.filter(k=>!(c[k]>=4));
    if(s.state==="built"&&(bad.length||s.standard!=="v3")){console.log("REFUSED: status needs standard:\"v3\" and critic_v3 with every line 4+. Missing or low: "+bad.join(", "));process.exit(1)}' || exit 1
  node factory/tools/gate.mjs "$slug" --record >/dev/null; git add factory/data/look-register.json
  [ -d "review-$slug" ] && { git rm -rq --cached "review-$slug" 2>/dev/null; rm -rf "review-$slug"; }
fi
for p in $([ "$review" = 1 ] || echo "$slug") "factory/web/sites/$slug" "factory/status/$slug.json" "factory/briefs/$slug.md" "factory/directions/$slug.json" "factory/audit/$slug.json" "factory/fingerprints/$slug.json" "factory/fingerprints/$slug.jpg"; do [ -e "$p" ] && git add -- "$p"; done
state=$(node -e "console.log(require('./factory/status/$slug.json').state)")
git commit -q -m "site: $slug ($state)" || echo "nothing new to commit"
branch=$(git rev-parse --abbrev-ref HEAD)
for i in 1 2 3 4 5 6; do
  if git pull -q --rebase --autostash origin "$branch" && git push -q origin "HEAD:$branch"; then
    base=$(node -e "console.log(require('./factory/config.json').pages_base)")
    [ "$review" = 1 ] && echo "REVIEW LINK (live in 1 to 3 minutes) ${base}review-${slug}/" || echo "PUBLISHED $slug -> ${base}${slug}/"
    exit 0
  fi
  echo "push attempt $i failed, retrying in $((i*7))s"; sleep $((i*7))
done
echo "ERROR: could not push $slug after 6 attempts. Work is committed locally; retry publish.sh later."
exit 1
