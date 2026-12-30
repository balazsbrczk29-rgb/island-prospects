# Contact and email

**Nothing here is stored in this repo, because this repo is public.** Contacts, drafts and replies live in the private repo `island-outreach`.

## Set up once (Balazs)
Create an empty **private** GitHub repo called `island-outreach` and give Claude access to it. A run clones it next to this one, or sets `OUTREACH_DIR`.

## Finding the address
In this order: contact page of their own site, "About" on their official Facebook or Instagram page, their listing at bahamas.com or a chamber of commerce.
- Only an address the **business itself published for customers**. Record the exact page as `email_source`.
- Never guess (info@...), never buy or enrich, never use a staff member's or owner's private address, never collect addresses in bulk.
- No address found after 4 lookups: stop. Many small Freeport businesses only have a phone. They get a call or a visit.

## The file: `contacts/<slug>.json`
```json
{ "slug": "", "state": "draft", "email": "", "email_source": "https://...", "details": ["", ""], "subject": "", "body": "" }
```
`details` are at least two things true only of this business that appear in the body (a dish, a street, a year, what is wrong with their current page).

## Writing it
One owner, one email, written from scratch. If it could go to the shop next door it is spam, and the checker rejects drafts that share more than 60% of their words.
1. Something specific you noticed about their business. True, and not flattery.
2. What you made and why: a design for their website, made without being asked. The link.
3. One thing in it that would help them this month.
4. One easy question: 15 minutes on a video call?
5. "If it is not for you, tell me and I will take it down and not write again."
6. Balazs, ESTATIQ AI Solutions, estatiq.co

60 to 150 words. No price, no "I hope this finds you well", no urgency, no invented numbers, no pretending to have eaten there, no pretending to be local.

## Sending
1. `outreach.mjs queue` prints up to 10 complete emails: recipient, where the address was published, text.
2. **Balazs approves each one by name.** `outreach.mjs mark <slug> approved`.
3. The approved ones go out from balazs@estatiq.co, then `mark <slug> sent`. Limit 10 a day: a new sender that blasts gets the whole domain filtered.
4. One follow-up after 6 working days, also approved, then silence. "No" or "stop" is final, and the concept page comes down if they ask.
5. A reply is answered by Balazs. Claude may draft it.
