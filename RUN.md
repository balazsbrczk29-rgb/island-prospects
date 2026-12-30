# RUN.md: from finding a business to a drafted email

One run does this without asking Balazs anything. He appears once, at the end, to approve emails.
Design rules: `DESIGN.md`. Hard rules: `CLAUDE.md`. Nothing else needs reading up front.

## Before anything: can you see?
Open `https://www.contramar.com.mx` in a browser tool (cloud browser, built-in browser or Chrome) and take a screenshot.
**No browser, or no photographs in the picture: stop the run and say so.** Forty-one sites were built blind and all of them show it.
Then `bash factory/tools/setup.sh | tail -3` and `git pull --rebase`.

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
1. Open two references and the current site. Write `factory/web/sites/<slug>/design.md` from `factory/DESIGN-TEMPLATE.md`.
2. Get the photographs first (DESIGN.md section 5) and **look at every one at full size**. A weak opening photo is replaced now, not after the build.
3. Build screen 1 only, phone then desktop. `node factory/tools/build-site.mjs <slug>`, then `node factory/tools/gate.mjs <slug>` until it passes.
   Never pass by hiding things (invisible inputs, text as an image, tiny type). The gate measures; the critic judges.
4. Build the rest. `inspect.mjs`, `interact.mjs`, `qa.mjs`: no failures.
5. Checkpoint to `wip/<slug>` at every step above.

## E. Judge on the real page
1. `bash factory/tools/publish.sh --review <slug>` puts it at `/review-<slug>/`. Wait for it to load in the browser.
2. A fresh critic subagent follows DESIGN.md section 12 on that link. At most two fix rounds, re-scored each time.
3. Write the status file: `"state":"built"`, `"standard":"v3"`, `"jobspec_built":true`, `"critic_v3":{"desire":,"photography":,"type":,"composition":,"colour":,"tool":,"phone":,"evidence":""}`.
4. `bash factory/tools/publish.sh <slug>`. It refuses if the gate fails or any score is under 4. Then the site is `needs-review` and you move on. Never edit a score to get through.

## F. Contact and draft
Follow `factory/OUTREACH.md`: find the address the business itself published, write the email, `outreach.mjs check`. **Draft only. A run never sends.**
No published address: the business goes on the call-and-visit list (`outreach.mjs visits`).

## End of a run
At most 3 sites a run, then stop: quality falls as the context fills. On a usage limit push the checkpoint and stop.
Finish with one message: sites published (link and lowest score), sites held back and why, emails waiting for approval.

## Every tenth site
Open the last ten first screens side by side. If you can describe two of them with the same sentence, name the habit, add it to DESIGN.md section 1 or 6, and rebuild the weaker one.
