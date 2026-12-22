# Other-gym workouts: build plan

## Why
The user trained a regular (not hotel) workout at a full gym in Las Vegas. The equipment differed: Smith bench 160x9 there,
but the home Smith loads differently, so 160 at home is a grind for 8. That Vegas session now feeds home targets, last
time, stalls, PRs and the 1RM chart. Separately, `exHistory` (the exercise page's 1RM chart and "best est. 1RM" tile)
includes hotel sessions and ignores starting resistance (`baseOf`), unlike every other load calculation.

## Defaults (no user questions)
- Machines, cables, Smith and plate-loaded lifts are kept per gym. Barbells, dumbbells, kettlebells, EZ, trap bar and
  bodyweight count everywhere (a barbell is a barbell).
- Home is the default. Other gyms are named, so the next visit to the same gym gets "last time here".

## Design
1. Data. Session field `gym` (optional gym id; absent = home). `state.gyms = [{ id, name, base:{ exId:n } }]`.
   Both are optional, defaulted in `migrate()` and cleaned in `cleanState()`. They must survive export/import.
2. One predicate. `gymDep(ex)`: equipment MA, SM, CA or PL, or `baseLikely(ex)`. A history session is used for an
   exercise's load comparisons only when `!gymDep(ex) || gymOf(s) === ctxGym`. `ctxGym` is the active session's gym
   (undefined = home). Add the gym to the `expoCache` key.
3. Do not copy the `away` filters wholesale. An other-gym workout is still a regular workout.
   - Session-level logic keeps counting it: day rotation, block week, streak, weekly volume, fuel and readiness.
   - Per-exercise load comparisons split by gym: targets, last time, stalls, slides, PRs and records, block records,
     the fatigue check, and the 1RM chart.
   - Layoff and gap rules still see the lift as trained. A week of Smith bench elsewhere must not trigger a layoff cut
     at home. Only the numbers are excluded, not the date.
   - Audit: grep every `state.sessions` reader and every `.away` site. List each one in the table at the bottom of this
     file with its decision.
4. Starting resistance. `baseOf(ex)` has no session context. Live math reads the active gym. History loops (`exHistory`,
   records) need the session's gym. An other gym's unknown base is 0, never the home value. Per-gym base entry is the
   first thing to cut if v1 runs long.
5. Other-gym day targets.
   - Gym-dependent lifts use that gym's own history if there is any.
   - Otherwise there is no target weight. Show the home rep range and the week's RIR, with "New machine: pick a weight
     you can do for X reps".
   - Free weights use home targets as usual.
6. Retro-tag a past session. This is how the Vegas workout moves out of home history.
   - Decide what is stored versus derived. Exposures recompute, but `it.target` on later home sessions and any PRs
     saved on the tagged session may be frozen. Decide and document what happens to each.
   - Tagging then untagging must restore identical targets.
   - Reset `expoCache` after a change.
7. `exHistory`.
   - Leave out hotel sessions and other-gym sessions for gym-dependent lifts.
   - Add the session's starting resistance.
   - Note in ROADMAP: past machine numbers on the chart rise by the base.
8. Out of v1: switching gyms mid-workout (retro-tag covers forgetting).
9. Add a "Rules that must hold" line to CLAUDE.md: other-gym sessions never feed home load comparisons for gym-dependent
   lifts, but count as workouts.

## Chats (strictly one at a time, all on branch claude/iron-log-adjustment-ea281w)
1. Engine and data (opus, high): items 1–7 and 9, plus tests. Add a minimal way to set `gym` (a function the UI chat
   wires up), so tests can drive it.
2. UI (sonnet, high):
   - A "Where?" chip at workout start: Home by default, or a recent gym or a new one.
   - "At another gym" on a past session.
   - The per-gym starting-resistance field.
   - A gym label on the summary and in history.
   - Screenshots at 390 px with `state.askReady = false`.
   - Tests.
3. Independent review and QA (opus, high):
   - Review the diff against CLAUDE.md's rules and this plan. Fix what's found.
   - Run the full suite and a 390 px walkthrough: start at another gym, finish, retro-tag a past session, then confirm
     home targets are unchanged.
   - Update ROADMAP.

Every chat:
- Reads CLAUDE.md and loads the iron-log-codebase skill.
- Pulls the branch first.
- Pushes only to the branch, never main.
- When done or blocked, sends the coordinator 10 lines or fewer, then archives itself.

## Audit table (chat 1 fills in)
| Site (function) | Reads | Decision |
|---|---|---|
