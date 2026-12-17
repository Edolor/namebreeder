# Namebreeder

**Live:** https://namebreeder.vercel.app

Namebreeder is for anyone starting a business or side project who hates every name they have thought of. You describe what you are naming in one line, then breed names together, star or kill what hatches, and watch your taste take shape. Every word you keep comes with its real, sourced history, because the best names usually have a story behind them.

## What you can do

- **Sign up and log in** with your own email and password. Each person's projects are private to them.
- **Start a project** from one line, such as "a bakery for people who can't eat gluten". Eight starting names appear.
- **Breed two names** by dragging one onto another, or with **Breed with** on phones and keyboards. Four new names hatch, each with a one-line idea that links both parents.
- **Star or kill** names. The taste panel counts what your choices reveal, in words ("Calm names: kept 3 of 4").
- **Read a word's real history.** Starring a name looks it up on English Wiktionary, with a picture from Wikimedia Commons when one fits, and links to both.
- **Say why** you like or dislike a name in your own words. It becomes a rule you can see and remove, and later batches follow it.
- **Answer a question** when a choice breaks your own pattern.
- **Crown a winner** and copy a short "why this name" to share.
- **Try it before signing up.** The front page has a playable board, and names you star there can come with you into your first project.

## What is incomplete

- No password reset and no email confirmation.
- No check that a name is free as a domain or trademark.
- Syllable counts are estimates for English, used only to enforce rules like "two syllables at most".
- The crown's written reason is shown when you crown a name but is not saved; after a refresh the winner shows its one-line idea instead.
- The question that appears when a choice breaks your pattern is covered by unit tests but was not exercised end to end in the browser.
- Dragging on a real phone was not tested; **Breed with** is there for that case.

## How it decides

Plain TypeScript decides everything that can be counted or checked, and every rule has a unit test beside it:

- `lib/names/`: whether a name is valid, too close to one you already have (including names you killed), or breaks a rule such as a syllable limit.
- `lib/taste/`: what your stars and kills say about each trait, and when a choice is worth asking about.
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

## A note on how this was made

The accounts (Supabase, OpenAI, Vercel) were set up before the two hours started. All of the code was written within the two hours, with help from AI coding tools. The landing page's example names were generated in advance by `scripts/breed-pairs.ts` and saved in `lib/landing/pairs.json`, so the front page makes no AI calls.
