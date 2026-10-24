---
date: YYYY-MM-DD
topic: what only the owner of <project> can do or decide
status: exploring
---

# Pending · <project>

The owner's pending list (PROJECT_OS.md 3.22). What only the owner can do or
decide, written the same turn a session learns it, so nobody has to remember
it from a chat reply. One `## Title` per item, then `- key: value` lines.
Keys: tags, what, where, why, recommend, team, done.

Three kinds of item, said in `tags`:
- `owner` · only the owner can do or decide it (a console step, a key, a purchase, a policy call).
- `team` · a team task that goes to no tracker (an account to open, a text to approve, a coordination).
- `goal` · an overarching result: what orders several tasks, with its date and the evidence that closes it.

Priority P0 to P3 in `tags`. The lead removes an item, or marks it `- done: <date>`,
when it is resolved; a done-mark in a tool is never the source. Never a work
order for the lead disguised as an owner item, and never something the lead can
resolve alone.

## Example: add the domain at the DNS provider
- tags: owner, P1
- what: Add <domain> as a zone and switch the nameservers at the registrar.
- where: the DNS provider's dashboard
- why: The site cannot go live on the new host without it.
- recommend: Before the next deploy of the site.
- team: web

## Example: launched with a 4.5 rating after 30 days
- tags: goal, P0
- what: Published in the store and holding a rating of 4.5 or more in the first month.
- why: The result that orders pricing, the audits and the review loop.
- recommend: Target date <date>; evidence: the public listing, the ratings dashboard.
