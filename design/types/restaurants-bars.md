# Restaurants, bars, conch stands

**The buyer's ten seconds.** Hungry, on a phone, often a visitor choosing between five places. Asks: does it look good, what does it cost, is it open, how far. The menu is the product. Everything else supports it.
**What the default looks like.** Dark photo, "Experience authentic island flavours", three dish cards, a chef story, a reservation form. Delete on sight.

## Directions (worked examples: each may be used twice at most, then invent the next)
**1. One Plate.** Opening O2: a single plate from directly above, 130% of screen width, cropped on three sides. The name is small, top left. No headline.
The full menu starts immediately on a saturated field in the restaurant's own colour, white type, two columns that never align with each other. Axis: none, everything hangs from the edges. Scale jump 8x, on the prices of the three signature dishes only.
Rhythm: plate (700 px), menu (dense, long), one drink at arm's length (quiet, full bleed), hours set as the largest type on the page, map and call.
Moment: tapping a dish slides its photograph up behind the menu text.
**2. The Counter.** For stands and takeaways. Opening O4: hands cracking conch, the lime coming down. White ground, one loud display face (Chonburi, Shrikhand, Bagel Fat One) at 180 px and more, running off the right edge.
The menu is one single column, each item a full-width line: name huge, price the same size, nothing else. Tap adds it to a WhatsApp order. Axis: hard left, no margins on phone.
Moment: the order writes itself in the message bubble as you tap.
**3. The Evening.** For waterfront bars. Opening O6: eight seconds, sun going into the water, glasses in front. The page moves from day to night down the scroll: ground goes from white through their sunset colour to near-black, then one light section for the menu.
The menu is arranged by hour (from 11, from 3, after sunset), not by course. Centred axis, narrow, tall type in Yeseva One or Rozha One.
Moment: a thin horizon line stays on screen and today's real sunset time for the island sits on it (calculate it, never type it).
**4. The Long Table.** For family places. Opening O8 if their own photo exists, else O1 of the room. Horizontal scroll through the dishes as one continuous table, plates overlapping the screen edges. Menu as a normal page behind one button that is always there.

## The menu tool (screen 2, this is what they pay for)
- Every item with price; sections stick while scrolling; filter: seafood, vegetarian, spicy, kids (only what the real menu supports).
- "Open now, until 10 pm", calculated in `America/Nassau`, correct on Sundays and holidays they publish.
- **Order on WhatsApp:** tap items, quantity, note, pickup time; it composes a clean message to their number. States: empty, 1 item, closed ("Opens 11 am tomorrow, send it anyway?"), sent.
- Table request: people, day, time; composes a message or call. Label it "Ask for a table" or "Come tonight", never "Book a Table".
- No confirmed menu: show the kitchen's real categories and "Ask what came in today" on WhatsApp. **Never invent a dish or a price.**
- Data in `site-data.json` as items with id, price, tags: the future delivery platform reads the same file.

## Photographs (min. 6)
1. Signature plate, straight down, hard daylight, wet highlights, real plate and table, 2400 px. 2. Same plate at 20 cm, texture only. 3. Hands at work. 4. The room or deck, no guests facing the camera. 5. One drink, condensation. 6. Something ugly-honest: the grill, the ice box, the boat the fish came on.
Hard side light at noon beats golden hour here: food looks fresh, not moody. Generated food is labelled illustrative and matches a dish that is really on their menu.

## Words
Yes: "Cracked conch, $18." · "Fish is what came in this morning." · "Kitchen closes at 9. The bar doesn't." (each only if true)
No: "culinary journey", "nestled", "authentic flavours", "a true gem", any sentence about passion.

## Fails if
The price of the first dish is not visible within one thumb-scroll · dishes sit in cards · you cannot tell if it is open now · the photo makes you admire the lighting and not want the food.
