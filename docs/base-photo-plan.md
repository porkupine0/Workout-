# Find starting resistance from a photo: draft plan

User ask: take a picture of the machine; the app looks it up and automatically enters the starting resistance.

Building blocks already there: askClaude (user's own API key, json_schema output, image content), askResearch
(web_search_20250305 server tool), photo log (blobImage -> scaled -> jpeg -> blobB64), setBase(exId, v, gymId),
baseKnown, the exercise page's starting-resistance field(s) (per gym, ~line 691).

Design
- "📷 Find it" next to each starting-resistance field (Home and each gym), on gymDep/baseLikely loaded lifts.
- Photo -> Claude with image + exercise name + units + gym name; web_search allowed (few uses).
  Order of evidence: 1) a sticker/placard on the machine ("starting resistance", "sled weight", "bar weight"),
  2) identify make/model from logos/shape, search the manufacturer spec, 3) else say it can't tell (no guess entered).
- Returns { value, unit, source: sticker|maker|none, brand, model, note, url }. Convert kg/lb to the user's units.
- Fills the field for that gym and saves; shows a line under it: "120 lb from the sticker" / "Hammer Strength
  Linear Leg Press: 105 lb sled (maker spec, link)" with Undo. Source none: nothing saved, a short why.
- Leg press/hack sled: makers often list sled weight, not the load along the incline. Claude must say which; we store
  what the maker lists and note it (consistent at that gym is what matters for targets).
- Saved base changes jumps/back-offs/1RM math: treat like a manual edit (expoCache reset).
- No key / offline: the button says what's needed, like photo log.
- Tests: mock askClaude/ask path; sticker -> saved for that gym only; none -> nothing saved; Undo restores prior;
  kg conversion; per-gym isolation.

Chats
1. Build (opus? sonnet?) incl. prompt + schema + UI + tests; check the claude-api skill on web_search + json_schema together.
2. Review + QA at 390 px (opus high).

## Advisor decisions (supersede the draft above where they differ)
1. API shape: nobody can run the live call here (no key), so copy askResearch's working request (client.beta.messages.stream
   with web_search_20250305) and add the image block. Do NOT combine output_config.format with web_search unless the
   claude-api skill confirms the pair; otherwise ask for JSON in the final text and parse defensively from the LAST text
   block (not the first: with search the first is often preamble). Handle pause_turn per the skill. Show the error kind
   in the UI. Tell the user the first real photo is the true test.
2. Auto-enter only on strong evidence: a sticker read in the photo, or a named brand+model with a spec URL that came from
   search results. Anything weaker is a one-tap suggestion ("Use 25 lb"). If a value already exists, show old vs found
   and ask before replacing.
3. Entry points: the in-workout ⚙️ starting-resistance hint (~line 2606) opens the camera and defaults to the active gym
   (first visit to a gym has no field on the exercise page yet). Also a button by each field on the exercise page.
4. Model output is untrusted: accept only a number 0–999 after unit conversion, esc() every string, render the link
   only if it is https:.
5. No new saved fields: the source note lives in memory only; migrate/cleanState unchanged.
6. Prompt says which number it found (bar/sled weight vs effective starting resistance); for a counterbalanced Smith,
   prefer the listed starting resistance. Put that in the note.
7. Chats: build (opus high), then review + 390 px QA (opus medium) with points 2–4 as its checklist. Branch only; never main.
