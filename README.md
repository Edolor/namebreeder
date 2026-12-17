# Namebreeder

**Live:** https://namebreeder.vercel.app

Namebreeder is for anyone starting a business or side project who hates every name they have thought of. You describe what you are naming in one line, then mix names together on a canvas, keep or pass on what hatches, and watch your taste take shape. Every word you keep comes with its real, sourced history, because the best names usually have a story behind them.

## What you can do

- **Sign up and log in** with your own email and password. The button shows progress until your projects open, and errors are plain sentences that say what to do next. Each person's projects are private to them.
- **Start a project** from one line, such as "a bakery for people who can't eat gluten", in a chat-style composer that shows each step as it happens. Eight starting names appear on a canvas.
- **Mix two names** by dragging one onto another, or with the mix button (B) on phones and keyboards. Four new names hatch in their own labelled round ("Round 1 · Bower × Verdant"), joined to both parents. Each new name says what kind it is: close in meaning, close in sound, a bold leap, or one that tests your taste.
- **Right-click** a name to open it, mix it, keep it, pass on it, bring it back or crown it; right-click empty canvas to fit, zoom or tidy up.
- **Move around the canvas** with pan, zoom and fit. Cards you move stay where you put them; a card dropped on another moves to the nearest free spot.
- **See what it is doing.** An activity log shows each step of a request, then what came back, including names it rejected and why. It keeps the whole session and scrolls on its own.
- **Keep or pass** on names (K and X). The taste panel counts what your choices reveal, in words ("Calm names: kept 3 of 4").
- **See a clean domain on every card.** Each name is turned into plain spellings (name.com, name.app, name.io, getname.com and so on), checked against the registries in order, and the first free one is shown with how many were checked. Opening a name lists every spelling checked, marks the recommended one, and can check the rest.
- **Read a word's real history.** Keeping a name looks it up on English Wiktionary, with a picture from Wikimedia Commons when one fits, and links to both.
- **Say why** you like or dislike a name in your own words. It becomes a rule, listed under "Rules every batch follows" in the side panel with a Remove button, and later batches follow it.
- **Answer a question** when a choice breaks your own pattern.
- **Choose a final name** and copy a short "why this name" to share.
- **See your projects at a glance.** Each project card shows its winner, or the names you have kept so far.
- **Use it on a phone.** The canvas fits the screen and a name's details open as a sheet from the bottom.
- **Try it before signing up.** The front page has a short animated walkthrough and a playable canvas with a full-screen mode, and names you keep there can come with you into your first project.
- **Share a link that looks right.** Pages have their own titles and descriptions, a preview image for chat apps and social sites, a sitemap, and icons for phones.

## What is incomplete

- No password reset (the page says it is coming soon) and no email confirmation.
- Projects cannot be shared publicly yet. The next step is a "shared" flag on a project, a read-only row-level security rule for shared projects, and a public page at a share link.
- Domains are checked for .com and .net (Verisign), .app and .dev (Google), and .io (through DNS, since its registry has no public lookup). Other endings are not checked. "Looks free" means not registered; premium prices can still apply. There is no trademark check.
- Syllable counts are estimates for English, used only to enforce rules like "two syllables at most".
- The crown's written reason is shown when you crown a name but is not saved; after a refresh the winner shows its one-line idea instead.
- The question that appears when a choice breaks your pattern is covered by unit tests but was not exercised end to end in the browser.
- Tested at phone width in a desktop browser, not on a real phone. Dragging is the part most likely to differ; the mix button and the right-click menu's Mix are there for that case.
- The animated walkthrough on the front page is small on phones.
- Canvas positions you set by hand are saved in the browser, not in the database.

## How it decides

More detail on the canvas, the domain checks and the data model is in [docs/how-it-works.md](docs/how-it-works.md).

Plain TypeScript decides everything that can be counted or checked, and every rule has a unit test beside it:

- `lib/names/`: whether a name is valid, too close to one you already have (including names you killed), or breaks a rule such as a syllable limit.
- `lib/taste/`: what your stars and kills say about each trait, and when a choice is worth asking about.
- `lib/canvas/`: where each card goes, so batches never overlap, and how lines route around cards.
- `lib/domains/`: turning a name into clean domain spellings and reading registry and DNS answers.
- `lib/auth/`: turning sign-in errors into plain sentences.
- `lib/origin/`: taking only the English etymology from a Wiktionary page, and checking that any summary quotes the source word for word.

The AI (OpenAI, called only from server routes) does the creative and language work: inventing names, turning your words into rules, phrasing questions, and summarising a word's history from the Wiktionary text it is given. Its output is checked by the code above before you see it. If a history summary cannot be matched to the source, the source text is shown on its own.

## Run it locally

1. Node 22, then `npm install`.
2. Create a Supabase project. Under Authentication, sign-in providers, Email, turn **Confirm email** off.
3. Apply the schema: either paste `supabase/migrations/20261217213600_schema.sql` into the Supabase SQL editor and run it, or run `npx supabase login`, `npx supabase link --project-ref <your ref>` and `npx supabase db push`.
4. Copy `.env.example` to `.env.local` and fill in the Supabase URL and publishable key and an OpenAI API key.
5. `npm run dev` and open http://localhost:3000.

```bash
npm test -- --run
```

Before pushing: `npm test -- --run && npx tsc --noEmit && npm run lint && npm run build`.

## Sources

Word histories come from English Wiktionary and pictures from Wikimedia Commons via Wikipedia, under CC BY-SA 4.0 or the licence shown with each picture. Each is credited and linked where it appears.
