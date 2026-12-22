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

## Chat 1: built (engine and data)

### How it works
- `ctxGym()` is the gym whose numbers count right now: the active workout's gym, or null (home). `atGym(gymId, fn)` runs
  `fn` as if at that gym. `sameGym(session, ex, gym)` is the one filter. `baseOf`, `exposures`, `lastPerf`, `prHistory`,
  `sessionPRs`, `repRecords` and `exHistory` all follow `ctxGym()` unless told otherwise. Pass **null** for home.
- `gymDep(ex)`: equipment MA, SM, CA or PL, or `baseLikely(ex)` on something that isn't a free weight. The second half is
  tighter than the plan: `baseLikely` matches the word "Hammer", so dumbbell Hammer Curls would have been per gym. It still
  covers landmine and T-bar lifts. PL also covers loose-plate moves (Plate Press, Weighted Crunch), as the plan says.
- A return visit uses that gym's history. A machine never used there gets `kind:"new"`, no weight and the "New machine" line.
- `H.trained` on an exposures list holds every date the lift was trained, other gyms included. The layoff rules read it.
- A picked gym beats an ongoing trip: `startSession(day, rd, gym)` is then a regular workout there, not a hotel one.
  The trip's own hotel days stay hotel days.

### Stored or derived, after a retro-tag (`setSessionGym`)
Only `session.gym` and `session.gym0` change, so tagging and then untagging gives back byte-identical data.
| What | Kind | Decision |
|---|---|---|
| Targets, stalls, slides, last time, records tables, 1RM chart, block trends | Derived | Follow the tag at once. |
| `it.target` (with `flag`) and `it.back` on later home workouts | Stored | Left alone. They record what you were told and did that day. A later `flag` such as "reset" still steers the stall logic, because that lighter day did happen. |
| `prs` / `prk` on the tagged workout | Stored | Never rewritten. `gym0` remembers the gym they were worked out at ("" = home), and `prsOf(s)` measures the machine lifts again at the new gym. **Read PRs through `prsOf(s)`, never `s.prs`.** |
| `prs` / `prk` on later home workouts | Stored | Left alone. A record the other gym's numbers hid isn't awarded afterwards, but the records tables are right. |
| `state.blocks[].best` / `worst` (finished blocks) | Stored | Left alone: a snapshot from when the block ended. "Blocks side by side" is derived and follows. |
| Targets in a workout already in progress | Stored | Not rebuilt. New exercises added to it use the new history. |

### For chat 2
- `startSession(day, rd, gymId)`: third argument optional, null = home. An unknown id is treated as home. The callers to
  pass it from: `rdNever`, `rdSkip`, the ready-check start, `startSaved`, `startEmpty`.
- `addGym(name)` → id. Reuses a gym with the same name (any case), null for an empty name. Saves.
- `recentGyms()` → `[{ id, name, base }]`, last used first. `gymById(id)` → gym or null. `gymOf(session)` → id or null.
- `setSessionGym(sessionId, gymId|null)` → true, or false when refused (hotel workout, unknown gym or workout). Saves and
  keeps `summary` in step. Does not call `render()`.
- `setBase(exId, value|null, gymId|null)`, `baseOf(ex, gymId|null)`, `baseKnown(ex, gymId|null)`. With no gym given they use
  the active workout's gym. The exercise page's field and the ⚙️ card hint already do, but nothing on screen says which gym.
- `prsOf(session)` → `{ prs, prk }`. The summary and History already use it.
- `gymDep(ex)`: hide per-gym wording for free weights.
- `exHistory(id, gymId|null)` → `{ pts, spark, skipped }`. `skipped` has the hotel and other-gym workouts left out
  (`{ at, sets, pain, away, gym }`), so the page can list or count them. `EX_ELSEWHERE` is the line when nothing is left.
- The exercise page opened during an other-gym workout shows that gym's numbers. The Progress tab is always home.
- `esc()` gym names when drawing them.

### Known limits
- Merge keeps this phone's copy of a workout both devices have, so a gym tag added on the other device is lost.
- The smallest jump (`state.steps`), "My gym's equipment" and notes aren't per gym.
- A hotel (`away`) workout can't be turned into an other-gym one.
- A lighter week done at another gym doesn't restart the home stall count for machine lifts.

### Open question for the user
Pain marked on a machine at another gym makes that lift lighter only at that gym, as hotel pain already works. Should it
also make the next home session lighter?

## Audit table
"Counts" means the site treats an other-gym workout like any other. "Per gym" means gym-dependent lifts only see the same
gym. Exercises in both groups: free weights always count.
| Site (function) | Reads | Decision |
|---|---|---|
| `lastFirst`, `sideGap` | Which side led, left/right reps | Counts: a side-to-side ratio, not a load |
| `weekGuess`, `calDefaults` (`calNow`), `cardioIn` | Training days, times, cardio minutes | Counts |
| `convertUnits` | Every stored weight | All workouts, plus `state.gyms[].base` |
| `migrate`, `deloadBackfill`, `blockSessions`, `blockInfo`, `weekKey` | Block start, easier-week marks, block weeks | Counts (hotel stays out) |
| `cleanState` → `gymFix` | Data | Cleans `gyms`, `gym`, `gym0`. A tag whose gym is missing keeps the tag and gets an "Other gym" entry, so it can't leak into home |
| `snapSummary`, `dailySnap`, `hasData`, backup and setup nudges, `programView` count | Number of workouts | Counts |
| `restoreFrom` (restore, merge) | Data | Restore keeps gyms. Merge joins them by id, then by name, and re-points incoming tags |
| `lastPerf` (also `topW`, `overloadHint`, `swapView`, `buildSessionItem`) | Last time | Per gym (`.away` filter kept) |
| `prHistory`, `sessionPRs`, `repRecords`, live 🏆 badge | Records | Per gym (`.away` split kept) |
| `exposures` / `exposuresRaw` | Targets, stalls, slides | Per gym. The gym is in the cache key. Dates kept in `H.trained` |
| `targetForBase`, `splitOf` | Layoff, 6+ weeks, 3–5 week hold | Numbers per gym, gaps from `lastTrained(H)` |
| `exposuresRaw` learning-week check | "Did it in the last 3 weeks" | Counts the date |
| `extraOK`, `mateOK`, `finishIssues`, `usualDrop`, `overreach` | `exposures` | Per gym, through `exposures` |
| `analyzeBlock` (review, `blockCard`, `archiveBlock`, `planNext`) | Block trends, sets, adherence | Loads: home only. Sets per muscle, effort and adherence: count. A lift done only elsewhere isn't listed |
| `blockCompare` | 1RM and sets per block | 1RM home only, sets count |
| `fatigueCheck` | Most lifts down, check-ins | Workouts and check-ins count, lift scores per gym |
| `homeE1`, `tempoGate` | Best home 1RM | Home only |
| `lastTempo`, `tempoRow`, `hotelFit`, `tripMark` | Hotel only | No change |
| `tripFresh`, `tripWeeks`, `tripPickUp` | Home workouts around a trip | Counts |
| `calDue`, `calBias`, `pickCalibration` | Reps-in-reserve check | Counts. Never picks a new machine at another gym |
| `muscleCall` | Soreness, progress of that workout's lifts | Counts. Each workout is compared within its own gym, and all-new machines aren't read as "no progress" |
| `fbPanel`, `fbSet`, `sfrOf`, `gasSet`, `gasPattern` | Feedback, gas | Counts (`.away` rule for `fbPanel` kept) |
| `upNextIdx` (last program day), day cards, `savedPanel` | Rotation, last done | Counts |
| `historyView`, `summaryView` | List, PRs | All workouts, PRs through `prsOf` |
| `exHistory` | 1RM chart, history table | Hotel left out, machines per gym, starting resistance added |
| `exPageView` | "Last done", pain dates | Dates from every workout, numbers per gym |
| `progressView` | Streak, calendar, volume, sets per muscle | Counts |
| `progressView` records table | Heaviest, 1RM, best day | Home only. Also fixed: best day included hotel days, and a hotel-only lift showed −Infinity |
| `doneBefore`, `swapSuggestions`, `planNext` notes | "You've done it" | Counts |
| `weekSetsText`, `programText`, `readyText`, `painText`, est. time ratio | Claude and time estimates | Counts |
| `sessText`, `activeText` | Workouts sent to Claude | All, labelled "at another gym" so Claude doesn't compare the weights |
| `liftsText` | Block lifts for Claude | PRs and stall flags: home only |
| `plogSave` | Photo log | Saved as home. `setSessionGym` can move it |
| `startSession`, `finishSession`, `tryFinish` | `.away` and the new `.gym` | Gym set at start and saved at the finish. Feedback, build sets and checks run as at home |
| `saveHist`, `histPain`, `delSess` | One workout | No change |

## Chat 2: built (screens)
No engine logic changed, and no engine bug found. The only engine-side line added is in `startSession`: it resets the
empty-workout "Where?" pick.
- Code: the block after `prsOf` ("Other gyms: the screens": `whereRow`, `startWhere`, `gymTagRow`, `moveSession`,
  `baseFields`, `skipNote`), the `gym*` cases in the click handler, and the `gyms screens` tests (`gu*`) in tests/run.js.
- Typing a new gym's name and tapping Start without "Add" still starts there.
- During a trip, the first chip for an empty or saved start reads "✈️ Trip", since that start is a travel workout.

## Chat 3: review and QA
Checked by a random comparison of the version before this feature with the new one (250 histories, home and hotel: no
difference), by moving random workouts between gyms and back (250 histories: identical), and by a click-through at 390 px.

Fixed, each with a test (`guVia`, `guRev`, `guRen`, `guStart.row`):
- A workout started by the coach or from a photo ignored the gym picked under "Where?" and was logged at home.
- `liftsText` (the block review sent to Claude) read the other gym's numbers when opened during a workout there. It is now
  always home, like `analyzeBlock`.
- A machine only done at another gym said "First time logging this one" at home. It now says it's the first time at your
  home gym.
- A merge kept the stand-in name "Other gym" when the backup had the gym's real name.
- The "Where?" chips wrap, so "+ Other gym" needs no swipe. `renameGym` and Settings → Other gyms rename a gym.

Still open:
- A gym can't be deleted, and one added at a start that is then abandoned is kept.
- A gym renamed on one device and merged by name from another (different ids) comes in as a second gym.
- "Log from a photo" for a past day saves as home. Move it in History.
- The open question on pain above.
