# DESIGN.md: the standard every site is built to

This is the only design authority. Where GUIDE.md, a skill, a playbook, a job spec or a checklist disagrees, this file wins.
Read with it: `design/HOW-CLAUDE-COMPOSES.md` (the habits to break) and exactly one file from `design/types/` (the trade). How a site moves through the factory is in `RUN.md`. Hard rules (truth, concept label, noindex) are in `CLAUDE.md`.

## 1. What was wrong with the first 41 sites (measured 30 Dec 2026)
Every one was checked, scored 4 or 5 by a critic, and published. Then we looked at them the way an owner does:

| First screen | Our 41 sites | The standard |
|---|---|---|
| Photograph, share of the desktop screen (median) | 28% | 55% or more |
| Photograph on a phone (median) | 23% | 45% or more; 0 of 41 reached it |
| Words visible (median) | 134 | 60 or fewer |
| Sites with more than 3 form controls | 22 of 41 | 0 |
| Sites on a cream background | 30 of 41 | at most 1 in 4 |

One instruction caused most of it: "the core tool is the hero". Every page opened with a form on cream paper under a soft serif.
A marina's harbour photo was 130 px wide, and the critic gave photography 4 out of 5. So numbers now come before opinions.

## 2. The principle: desire first, tool second
A visitor decides in two beats. Design them as two separate moments.
1. **Desire (screen 1).** One image that makes them want this place, dish, haircut or finished job. One line. One action.
2. **Decision (screen 2).** The working tool: menu, dates, quote builder, slip check. Full width, generous, excellent.

The tool may peek into screen 1 as a **dock**: one slim row on the bottom edge, at most 88 px high, at most 3 controls, no result panel.
Everything the old tools did well is kept. It moves down one screen and gets more room.

## 3. The first screen: hard numbers
`node factory/tools/gate.mjs <slug>` measures these. `publish.sh` refuses a site that fails.

| Rule | Desktop 1440x900 | Phone 390x844 |
|---|---|---|
| Photograph, film or 3D share of the screen | 55% min | 45% min |
| Visible form controls | 3 max | 2 max |
| Words outside the header | 60 max | 45 max |
| h1 size | 56 px min | 34 px min |
| Filled coloured buttons | 2 max | 2 max |
| Price, button or field under the concept label | none | none |

Only law, finance and institutions may be exempt from the photograph rule. Their design.md must contain the line `First screen: type-led`,
and the type must then be the spectacle: h1 at 96 px or more, one real architectural or material photograph on screen 2.

## 4. Pick one opening (write it in design.md as `Opening: O3`)
Choose by asking "what would make someone want this?", then check `factory/data/look-register.json`. The same opening never appears twice in a row in one niche.

- **O1 The place, edge to edge.** One photograph fills the screen; the name and one line sit in its quiet area. Hotels, marinas, beach bars.
- **O2 The one dish.** The signature plate shot from above or very close, cropped so it leaves the frame. The complete menu with prices starts directly below on a strong colour. Restaurants, bakeries, bars.
- **O3 The result, close up.** Hair, nails, skin, paint, chrome, stitching: a tight crop at the level of texture. Salons, detailing, upholstery.
- **O4 Hands at work.** The critical second of the craft: spark, cut, pour, weld. Mechanics, contractors, jewellers, kitchens.
- **O5 Before and after.** One full-screen photo pair with a draggable divide. Only where the change is the product: auto body, roofing, cleaning, upholstery.
- **O6 Film loop.** 5 to 8 silent seconds, one slow movement, poster image first. Tours, resorts, nightlife.
- **O7 The object.** A studio-lit product, alone, very large, turning or coming apart as you scroll. Industrial, equipment, boats. The only opening that may use real-time 3D.
- **O8 The people.** A documentary portrait of the owner or crew, from the business's own published photos only. Family businesses with a real story.
- **O9 Type-led.** Section 3's exemption.

Composition rules for all of them:
- Type sits in a naturally quiet part of the photograph, or on a solid field beside or under it. Never darken a photo to rescue type: choose or generate a photo with space.
- The image leaves the frame on at least two sides. A photo in a rounded box in a column is an illustration, not an opening.
- Header: name, up to 4 links, one action. No second bar.

## 5. Photographs decide the result
Rank what exists before designing, and write it in design.md:
- **A.** Their own photo, 1600 px or wider, good light. Use it as the opening.
- **B.** Their own photos, small or uneven. Use them at native size further down (work grid, team, dishes). Open with C.
- **C.** Generated photographs of the trade, art-directed with the seven-part prompt in `art-director/references/imagery.md`, one style lock for the set, hero at 1920 px or wider plus a separate 4:5 phone crop. Labelled "Illustrative photograph" on the page.
- **D.** Licensed Commons photo of the real place.

Never shown larger than native. Never a generated image passed off as their dish, room, staff, car or finished job: truth rule 1 in CLAUDE.md.
No usable A, C or D means the site is not built today. A page without a photograph worth looking at does not sell a $1,000 website.

At least five photographs on a home page, and three different scales: one edge to edge, one tight detail, one small and quiet.

## 6. Colour: take it from the business, not from a mood
1. Find three real colours: the logo, the building, the uniform, the food, the product. Record the source of each.
2. Choose the ground from this list. **Cream, sand and warm off-white are closed until they are on fewer than 1 in 4 sites** (the gate counts):
   - pure white, with colour coming only from photographs and one field;
   - a clear cool white;
   - a pale tint of the business's own colour, visible as a colour and not as paper;
   - **a saturated field**: the brand colour over whole sections, menu or prices set on it in white. The fastest way to look like nobody else;
   - near-black, only for businesses that live at night or underwater, with one light section.
3. One accent, for the primary action. Teal and navy are the island default: use them only if they are the business's real colours.
4. Orange and red accents only if they are the brand's own.

## 7. Type: one voice per business
The face is chosen by how the owner would speak, not by "premium means serif". Fonts come from `@fontsource`; check the face with the gate, which allows 1 in 10 sites per display face.
**Closed for now: Newsreader, Fraunces.** Two families at most.

| Voice | Try |
|---|---|
| Loud, funny, hungry (bars, conch stands, grills) | Chonburi, Rammetto One, Bagel Fat One, Shrikhand, Lilita One |
| Quietly expensive (salon, spa, boutique stay) | Italiana, Tenor Sans, Gilda Display, Marcellus, Bodoni Moda |
| Straight-talking trade (auto, roofing, tyres) | Archivo, Familjen Grotesk, Anybody, Darker Grotesque |
| Precise and technical (marine, electrical, IT) | Schibsted Grotesk, Onest, Geologica, Martian Grotesk |
| Handmade (bakery, florist, events) | Young Serif, Gloock, Caprasimo, Yeseva One |
| Old and proud (family firm, church, law) | Libre Caslon, Goudy Bookletter 1911, Cormorant Infant |

Scale: display to body at least 5 to 1 on desktop. Tracking -0.02 to -0.04em above 48 px. Body 17 to 19 px, 45 to 70 characters a line.
No tracked uppercase label above headings. No single italic word in a headline.

## 8. The page after the opening
Six to nine screens, each with one job. This is a set of parts, not an order to copy:
the tool · the full list (menu, services, prices) · the proof (own work, big) · the detail that shows care · the people · how it works, in 3 facts · where and when · the close.

- **Alternate scale and density.** A dense screen follows a quiet one. Two screens with the same skeleton in a row means one is redesigned.
- **No** alternating photo-left/photo-right rows, three equal cards, icon rows, section numbering, or paragraphs over 45 words.
- **One moment people talk about**, built from the subject: a tyre that turns with the scroll, a menu that opens like the real one, the tide moving under the dock. One. Write it as `Moment:` in design.md.
- **The close** is a full screen: the strongest second photograph, one sentence, one action, phone, address, hours.
- **Copy** sounds like the owner on a good day. Short, concrete, sourced. A headline that would fit a competitor is rewritten.

## 9. Motion
One entrance on screen 1 (600 to 900 ms, once). One scroll moment. Feedback in 150 to 250 ms. Nothing else moves.
No fade-up on every section. A price or total never counts up from a wrong number on load: it appears correct. Transform and opacity only; reduced motion gets a finished still page.

## 10. Phone first, for real
Most owners will open the link on WhatsApp or email on a phone. Design that screen first, in design.md before the desktop.
Call, WhatsApp and directions within one thumb. Targets 44 px. A bottom bar appears only after screen 1 and hides over the contact section.
Reserve the bottom-left corner for the concept label on every screen: nothing priced or clickable there.

## 11. References
The type file and `factory/references.md` hold what was seen on real sites, so nobody pays to look again. Do not browse references for every site.
A new reference is opened once, by one session, written down as one row, and never opened again.

## 12. The critic
A fresh subagent that did not build the site. It gets exactly four things: `/tmp/shots/<slug>/sheet.jpg` (one picture of the whole page), the gate output, design.md, and the "Fails if" lines of the type file. No browser, no source code, no other screenshots.
**It may not start until `gate.mjs` passes and `sheet.mjs` shows every photograph**, and it answers in this order:
1. **Five-second test.** After 5 seconds on the phone: what do they sell, and do I want it? Write both. A vague answer fails.
2. **Name the habit.** Which of the seven habits in HOW-CLAUDE-COMPOSES.md is still visible? Point at the screen. Two or more fails.
3. **Swap test.** Replace the name with a competitor's. If the page still works, it fails.
4. **Does it work?** Read the `interact.mjs` result: every control answered, every hand-off has the right number and text.
5. **Score 1 to 5** with evidence for each number ("photo fills the screen, but the plate is soft at the edge"): desire, photography, type, composition, colour, tool, phone.
   3 is competent. 4 means a studio would put it in its portfolio. 5 is rare. A score without a visible reason counts as 2.

Publish at 4 or more on every line. Two fix rounds at most, always re-scored on the new page. Still below: state `needs-review`, not published, and no email.

## 13. What a $5,000 site does that a $500 one does not
Design gets the meeting; this keeps it. Every concept has all of it, working, unless marked (paid build).
- **One real tool** that finishes the visitor's job, with every state designed: empty, partly filled, ready, closed, impossible, sent.
- **It knows the time.** Open or closed, next opening, season, cut-off, in `America/Nassau`.
- **The message writes itself.** WhatsApp, email or their booking page receives everything the owner needs to answer once.
- **The link looks good when shared.** Its own 1200x630 image and title: the owner first sees the site as a WhatsApp preview.
- **It is fast on island mobile data.** First screen under 700 KB, largest image visible within 2.5 s, no layout shift, no font flash.
- **It works for everyone.** Keyboard, screen reader, contrast, 44 px targets, reduced motion.
- **It can be found.** Real title, description and schema for the trade; answers to the three questions people type.
- **The small places are finished too.** 404, focus, selection colour, loading, print for menus and price lists.
- **The owner can change it.** All prices, hours and items sit in one data file. (Paid build: an edit screen, saved to Supabase.)
- **It shows results.** (Paid build: calls, WhatsApp taps and bookings counted, one monthly email.)
