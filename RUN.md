# RUN.md: from finding a business to a drafted email

One run does this without asking Balazs anything. He appears once, at the end, to approve emails.
Design rules: `DESIGN.md`. Hard rules: `CLAUDE.md`. Nothing else needs reading up front.

## The budget (credits are money)
Earlier checks opened live pages in a browser tool. Each visit returned up to 44,000 characters of page structure for one useful picture. That is finished.

| Step | Allowed per site |
|---|---|
| Browser tools | **none** (only the hand audit of an existing site in step A4) |
| Pictures looked at | **5**: one photo sheet, one sheet of the opening, one of the page, one after each of at most two fix rounds |
| Research calls | 12 new, 4 for a rebuild |
| Image generation | one set, one repair round |
| Critic | one subagent, one re-score |
| Reading | CLAUDE.md, DESIGN.md, HOW-CLAUDE-COMPOSES.md, one type file, imagery.md section 3. Nothing else |

Pipe every tool through `tail -25`. Text checks first, always; a picture only when they pass.
**Stop early.** If the photo sheet has no strong opening picture, stop there: status `skipped`. That is the cheapest moment to be right.

## Before anything: can you see photographs?
Run `python3 factory/tools/photos.py test <file with one photo URL of this site>`. If it prints BLOCKED, stop the run and tell Balazs which domains to allow. Never design blind.

## A. Find (only when `prospect.mjs list` shows fewer than 10)
1. Firecrawl `alexandria_library_read`, provider `firecrawl-maps`, capability `businesses/search`, options
   `{"query":"<trade> in <town>, <island>","country":"bs","include_opening_hours":false}`. About 10 credits for 20 businesses. Save the result to a file.
2. `node factory/tools/prospect.mjs import <file> --niche <niche> --island "<island>"`. It removes duplicates, chains, closed places and Balazs's own venues, and scores the rest.
3. Rotate trades so one week is not all restaurants: restaurants and bars, salons and spas, auto, tours and charters, small hotels, trades, shops, events. Freeport first, then Nassau, Abaco, Exuma, Eleuthera.
4. For each `own-site` near the top: open it on a phone-sized window and `prospect.mjs audit <slug> <1-5> "<what you saw>"`.
   1 broken or lost, 2 dated and weak on phones, 3 usable but plain, 4 good, 5 strong. **4 and 5 are left alone.**

## B. Choose and claim
Take the highest score from `prospect.mjs list`. After the new businesses, rebuild the old 41 in the order `batch.mjs pending` gives.
Research (at most 12 calls): own pages, official social pages, tourism listing. Collect name as they spell it, services or menu with prices, hours, phones, and every photo URL with its size.
**Not enough to be truthful (no confirmed services and no photo of A, C or D quality): status `skipped` with the reason. Next.**

## C. Spec, approved by a critic instead of Balazs
Write `factory/jobspecs/<slug>.md` from the template. Give it to one fresh subagent with this question: "Is every fact sourced? Is this the one job that makes this business money? Does screen 1 create desire before asking for anything? What would you cut?"
Fix what it finds, then set the first line to `Status: auto-approved`. Push, then `batch.mjs claim <slug>`.

## D. Design, then build
1. List every candidate photo URL in a text file, run `photos.py <slug> <list>`, look at the one sheet. Generate only what is missing, add it, look once more.
2. Write `factory/web/sites/<slug>/design.md` from the template with the type file open. No code before it is complete.
3. Build the opening only. `build-site.mjs`, `gate.mjs`, then `sheet.mjs` and one look. Rework until it creates desire.
   Never pass the gate by hiding things (invisible inputs, text as an image, one giant invisible word). The gate measures; the critic judges.
4. Build the rest. `gate.mjs`, `inspect.mjs`, `interact.mjs`, `qa.mjs` until nothing fails. Text only.
5. Checkpoint to `wip/<slug>` after every step.

## E. Judge once, fix, publish
1. `sheet.mjs <slug>`, then the critic (DESIGN.md section 12). Fix, re-score once.
2. Status file: `"state":"built"`, `"standard":"v3"`, `"jobspec_built":true`, `"critic_v3":{"desire":,"photography":,"type":,"composition":,"colour":,"tool":,"phone":,"evidence":""}`.
3. `bash factory/tools/publish.sh <slug>`. It refuses if the gate fails or any score is under 4: then the site is `needs-review` and you move on. Never edit a score to get through.
(`publish.sh --review` still exists for showing Balazs a page before it goes live. Do not use it for checking.)

## F. Contact and draft
Follow `factory/OUTREACH.md`: find the address the business itself published, write the email, `outreach.mjs check`. **Draft only. A run never sends.**
No published address: the business goes on the call-and-visit list (`outreach.mjs visits`).

## End of a run
At most 3 sites a run, then stop: quality falls as the context fills. On a usage limit push the checkpoint and stop.
Finish with one message: sites published (link and lowest score), sites held back and why, emails waiting for approval.

## Every tenth site
Put the last ten `sheet.jpg` openings into one picture. If you can describe two of them with the same sentence, name the habit, add it to DESIGN.md section 1 or 6, and rebuild the weaker one.
