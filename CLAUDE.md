# Namebreeder

A web app for naming a business or project. People breed names together, star or kill them,
watch their taste appear, and read the real, sourced history of the words they keep.

## Commands
- `npm run dev`: run locally on http://localhost:3000 (Node 22)
- `npm test -- --run`: unit tests (Vitest)
- `npx tsc --noEmit && npm run lint && npm run build`: checks to pass before every push
- Check anything visible in a browser too, at desktop and at 375px wide.

## Map
- `app/`: pages and thin API routes under `app/api/`
- `components/`: show things and report clicks; no rules or counting
- `lib/names/`, `lib/taste/`: pure rules, tested beside each file
- `lib/ai/`: server-only AI calls, schemas and prompts
- `lib/origin/`: Wiktionary and Wikipedia lookups and checks
- `lib/canvas/`: card layout, line routing, round frames, panel sizes, right-click menu items
- `lib/domains/`: domain spellings; registry (RDAP) lookups, and DNS for .io
- `lib/auth/`, `lib/site.ts`: plain sign-in errors; the public site address and copy for metadata
- `app/opengraph-image.tsx`, `robots.ts`, `sitemap.ts`, `manifest.ts`: search and sharing
- `docs/how-it-works.md`: how the canvas, domains and data fit together
- `supabase/migrations/`: tables and row-level security (`npx supabase db push`)

## Code standards
- One job per file, under about 150 lines.
- Logic lives in `lib/` as pure functions: values in, values out. No database, network or clock.
- Routes: check the user, check the body, check the limit, call `lib/`, save, reply.
- Pass outside services in as an argument with a default, so tests need no network.
- Expected failures are returned as `{ ok: false }`, not thrown. Throw only for bugs.
- Types come from `lib/types.ts`. Limits are named constants beside the function that uses them.
- No extra layers, no `any`, no `@ts-ignore`, no disabled lint rules, no `console.log`.
- Full-word names; kebab-case files.

## Comments
- Explain why, never what. Comment where a reader would be surprised.
- Exported functions in `lib/` get one line on what they promise, unless the name says it.
- No banner comments or TODOs.

## Rules that must not break
1. AI calls happen only on the server. Nothing marked `"use client"` imports `lib/ai/`.
   `OPENAI_API_KEY` never starts with `NEXT_PUBLIC_`. User text goes in `input`, never `instructions`.
2. Word histories must be sourced: English Wiktionary text only, and any summary must quote it.
3. Every table is locked to its owner with row-level security.
4. Floating panels over the canvas stop pointer presses from reaching it, or the canvas pan takes their clicks.
   Panels that scroll carry `data-own-scroll`, so the canvas leaves their wheel events alone.
5. Signed-out paths (share image, icons, robots, sitemap, manifest) are listed in the `proxy.ts` matcher, or crawlers get the login page.
