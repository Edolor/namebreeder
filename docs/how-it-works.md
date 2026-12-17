# How it works

## The canvas

The board is a custom canvas with no graph library: plain React, CSS transforms and SVG.

**Layout** (`lib/canvas/layout.ts`). Positions come from lineage, not from saved coordinates. Starting names sit in a grid. Every round of bred names gets its own row, centred under its two parents and placed below every earlier round, so the board always reads top to bottom in the order things happened and two rounds can never collide. Names saved in the same instant are ordered by id, so the board looks the same on every load. A card dragged by hand keeps its spot (saved in the browser); **Tidy up** clears those spots and everything glides back into order.

**Rounds** (`lib/canvas/groups.ts`). Each round sits in a labelled frame, "Round 2 · Needlepoint × Parlor Trick", so the parents are named even when their lines are hidden.

**Lines** (`lib/canvas/route.ts`, `components/canvas/lineage-lines.tsx`). A round is drawn as a family: both parents meet at a × join that fans out to the children. The short fan is always shown. The long lines up to the parents show only for the card you hover or select, or a round that just hatched. When a card sits between a parent and its join, the line steps into the gap beside the column instead of crossing it. Lines are drawn behind cards.

**Motion.** The camera glides to a new round, its cards hatch one after another, and lines and frames ease into their new shape. Panning and zooming by hand stay instant. Reduced-motion settings turn the animations off.

## Domains

`lib/domains/domains.ts` turns a name into plain spellings (`name.com`, `name.app`, `name.dev`, `name.io`, `name.net`, then `getname.com`, `tryname.com`, `usename.com`, `nameco.com`, `namehq.com`) and asks the registry over RDAP whether each is registered. A 404 means not registered ("looks free"), a record means taken, anything else is "couldn't tell".

Only sources that answer reliably are used: Verisign for .com and .net, Google for .app and .dev. The .io registry has no RDAP service, so .io is checked in DNS instead: a registered .io name is listed in the zone, so "no such name" means not registered. Public RDAP proxies returned false "free" answers for other endings, so those are left out rather than guessed.

Each card checks spellings in order and stops at the first free one, which keeps it to a few lookups per name. The card shows that domain and how many were checked; opening the name lists every spelling checked, marks the recommended one, and can check the rest. "Looks free" means not registered; a registrar may still charge a premium price.

## Data and access

Supabase holds projects, names, rules and feedback, with row level security so each person only reads and writes their own rows. Every API route checks the session before doing anything. Model calls happen only in server routes; nothing in the browser imports the model client, and the person's text is passed as input, never as instructions.

## What is code and what is the model

Anything that can be counted or checked is plain TypeScript with unit tests beside it: name validity and similarity, rule checks such as syllable limits, taste scoring, when to ask a question, layout, line routing and domain answers. The model does the creative and language work: inventing names, turning your words into rules, phrasing questions, and summarising a word's history from the Wiktionary text it is given. Its output is checked by the code before you see it.
