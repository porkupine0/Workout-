# Iron Log roadmap

Planned work that isn't built yet. Each item says why it's wanted, what to check before starting, and the build order.

---

## Under-18 mode (planned, not started)

**Why:** an under-18 user who also trains for school endurance sports may start using the app. Today the app treats every user as an adult. Nothing outside the Claude prompts reads `state.goals.age` or `state.goals.sex`.

**Women:** no changes needed. Research supports the same programming, rest times, exercises and frequency for both sexes (Roberts 2020; Lundberg 2024; Nuckols 2026). Cycle-based training has no support (Colenso-Semple 2023). Lighter lifters can already set a smaller jump per exercise (`ownStep`).

### What the research says (provisional)
These come from search-result summaries. The journal hosts were blocked when this was researched, so confirm the numbers in step 0.

| Topic | Youth guidance | What the app does now |
|---|---|---|
| Effort | Stop with some fatigue, not at failure | `effortFor` goes to 0–1 reps in reserve in the last week of a block. Only heavy barbell lifts are held at 1–2 (`targetFor`). |
| Load and reps | Novices: 1–2 sets, ≤60% 1RM (about 15+ reps, our conversion). Add 5–10% once 15 reps are easy. | 3 sets by default. Heavy lifts 6–10 reps, or 3–6 on the strength scheme (`DEFAULTS`, `SCHEMES`). The general scheme's "Lighter" option (10–15 / 10–15 / 12–20) is close. |
| Frequency | 2–3 sessions a week on non-consecutive days, rising in the late teens | Day chips allow 2–6, with no spacing rule |
| Weekly volume | Low to start | The planner's floor is 8 hard sets a week per major muscle (6 on the general goal), the cap is 20, and the "recovers fast, +2 sets" rule adds more |
| Rest between sets | About 1 min for most youth; 2–3 min as loads get heavier. Teens may need more than children (Bottaro 2011). | 75–150 s (`DEFAULTS`, `restFor`), editable per exercise. **No change needed.** |
| Recovery between sessions | Youth may need *more* recovery between hard sessions, not less (Faigenbaum & Westcott). Sport practice counts toward the total load. | Fatigue check and check-ins exist but don't know about sport |
| Diet and weight | AAP 2016: don't encourage dieting or weight talk in adolescents; focus on habits | Goal "Lose fat, keep muscle", Cutting and Gaining phases, calorie advice in `weightAdvice`, and an adult protein target in `proteinGoal` |
| Maximal lifts | AAP 2008: no 1-rep-max attempts until fully grown. Not yet confirmed that AAP 2020 keeps this. | The app doesn't schedule max attempts |
| Exercises | Technique and supervision first; no confirmed banned list | Full library. Coach the first few sessions of heavy barbell lifts. |
| Claude | Anthropic's usage policy (effective Nov 12, 2026) allows under-18s only with safeguards: age checks, filtering, AI disclosure and COPPA compliance | Key entry and AI features open to everyone |

### Build order

**0. Before building**
- Read in full and confirm or correct the table above:
  - Lloyd et al. 2014 international consensus (BJSM, doi 10.1136/bjsports-2013-092952)
  - AAP 2020, "Resistance Training for Children and Adolescents" (doi 10.1542/peds.2020-1011)
  - AAP 2016, Golden et al. on obesity and eating-disorder prevention, especially anything on self-weighing
- Decisions for the parent:
  - Hide the whole Body tab, or only its advice (weigh-ins and photos stay, coaching goes)?
  - Do Claude features stay off entirely?

**1. Foundation**
- Add one helper, e.g. `const youth = () => (state.goals.age || 0) > 0 && state.goals.age < 18`. It's derived from age, so there's no new saved field and no save-format change.
- **Age unset must behave exactly as today.**
- Move the age field somewhere it's seen at setup, with a line saying it adjusts training for under-18s. It's a guardrail, not a lock.

**2. Training limits.** Apply each limit where the value is produced, not in the display.
- `effortFor`: never return less than 2 reps in reserve when `youth()`. That also covers the heavy-lift override in `targetFor`.
- `DEFAULTS` and `SCHEMES`: use 10–15-rep ranges, and start at 2 sets. Hide or adjust the strength scheme's 3–6 range.
- Planner volume (the weekly set targets near `capN` and the floor): first read how that section builds targets, then set a lower floor and cap for youth, and turn off or limit the "+2 sets" feedback rule.
- Day chips: offer at most 3, and warn when training days are back to back.
- `targetFor` first-time text: say "a weight you could lift 15+ times; stop at 10–15 with 2–3 left".
- `stepFor` / `granFor`: check the default jumps against "add 5–10%". A 5 lb dumbbell jump is far more than 10% for light weights. Consider smaller default steps for youth.

**3. Body and diet**
- Hide the "Lose fat, keep muscle" goal and the Cutting and Gaining phases in `goalsBody`, and force `phaseOf()` to maintain.
- Remove **all** of `weightAdvice` for youth, not only the cut branch. The maintain branch would flag a growing teen's normal weight gain as off target, and the gain branch gives calorie advice.
- `proteinGoal`: drop the adult g/kg target. Show habits, or nothing.
- Review the waist-to-height line and the "fits" notes (`waistNote` and nearby) for adult framing.
- Apply the parent's decision from step 0 on weigh-ins and progress photos.

**4. Claude**
- When `youth()`: hide the key entry and every AI entry point (coach, plan the next block, log from a photo, ask for an exercise). The app already works without a key.
- If AI is ever enabled for youth, AI-built blocks must pass the same limits as step 2. Today the plan reader only clamps sets to 1–8 and rest to 30–300 s.

**5. In-season sport**
- Add one optional setting (e.g. `state.goals.sport = { inSeason:bool }`) and default it in `migrate()`.
- When in season: 2 lifting days a week, lower volume and no hard final week. Reuse the existing check-in ("rough" / "recovery") and `fatigueCheck`; don't build a new system.

**6. Tests and checks**
- In `tests/run.js`:
  - With age 14, no exercise in any week of a block gets a target under 2 reps in reserve.
  - With age unset, the output is identical to today (regression).
  - A backup made before the change restores cleanly after it.
- Check the layout at 390 px.
- No new offline files are expected, so `sw.js` stays as it is.

---

## Travel pause and hotel workouts (built)

**What it does:** a trip pauses the plan. Iron Log builds a hotel workout for each Program day you'd normally do on those dates, and you pick up the same block week and "Up next" day when you're back.

- **Missed days:** the rotation continues from "Up next", one workout on each weekday you usually train (from `calDefaults`). Each day can be started early, moved a day, or skipped.
- **Hotel workouts (`hotelItems`):** same muscles and order; the exercise stays if the kit allows it, otherwise the closest stand-in (`kitSwap`: same muscle and movement, a pull never becomes a hinge). Dumbbells heavier than the hotel's are capped, with 12–30 reps. Your usual set count at 1–2 reps in reserve (drop a set with "Remove last set" when short on time). Spiering 2021: strength and size hold for weeks on far fewer sets if the relative load is kept; capped dumbbells can't keep it, so heavy-lift strength may dip slightly and return quickly. Schoenfeld 2017: light loads build size when sets end near failure. (Both from search-result summaries; the full papers couldn't be opened here.) Cardio only where the missed day had it.
- **Kit per trip:** heaviest dumbbells, cable stack (yes, no, or "find out on the day": then each hotel day asks at Start and rebuilds with cables if there are some), flat and adjustable bench, pull-up bar, cardio machines. The global "my gym's equipment" setting isn't touched.
- **Pause:** sessions are saved with `away`. Outside a hotel workout they're invisible to `exposuresRaw` and `lastPerf`, so home targets, stalls, bests and "last time" are exactly as if the trip never happened; they're also left out of `blockSessions`, muscle feedback, the fatigue check and "Up next", and the summary doesn't ask for feedback. The calendar weeks a trip touches count as one block week, and a week left unfinished (some but not all workouts done) stays open through the first home week back (`tripWeeks`, `weekKey`); the trip panel shows that week (`tripPickUp`). Missed Program days don't lower "% of planned". Starting a regular Program day on a trip counts as normal training.
- **Data:** `state.trips` (optional, defaulted in `migrate()`), dates as day keys. A plan made early is rebuilt from "Up next" until you edit it or do a hotel day.

**Known limits:**
- Once a day in a planned-ahead trip is moved or skipped, the plan stops following "Up next" (rebuild it with "Change trip").
- The return-week rule isn't tested for back-to-back trips.
- Hotel days skip the feedback questions and the typo / too-heavy checks, so a mistyped hotel weight is saved as entered.

**Possible follow-ups:** a ↓ for hotel days in the workout list; hotel workouts for a trip with no regular gym days set up.

---

## Tempo sets for hotel workouts (built, hotel only)

**Why:** with 50 lb dumbbells, a lift you do heavy at home turns into 20–30 reps. Slower reps (a pause in the stretch, a lengthened negative) make a light weight hard in 8–15 reps, and the user wants to record that.

### What the research says
From search-result summaries; the full papers were mostly not opened, so treat the numbers as provisional.
- **Slow vs fast eccentric (2 s vs 4 s):** Azevedo, Oliveira & Schoenfeld 2022. Only the abstract and results were read (the page was cut off). 10 untrained adults, one leg per tempo, 70% 1RM, 8 weeks, sets to failure: similar whole-muscle growth and strength; only vastus medialis favoured 4 s. It shows tempo isn't better; it doesn't test light loads. **Tempo gets to near-failure in fewer reps, it doesn't build more.**
- **Light loads work if sets end near failure:** Schoenfeld 2017 (already cited above).
- **Very slow reps:** Schoenfeld 2015 (8 studies): over ~10 s per rep looks worse for growth. Few controlled studies. Keep the whole rep well under 10 s.
- **Amdi & King 2025 meta-analysis (fast vs slow eccentric):** could not be read; effect sizes unknown. Don't cite it for numbers.
- **Long muscle length:** lengthened partials do at least as well as full range for size (2025 PeerJ, 30 trained adults; Stronger by Science review), and long-length isometrics beat short-length ones (Oranchuk 2019 review). **No trial found compares a pause at the bottom of a rep with touch-and-go**, so the pause is an inference from long-length work.
- Don't cite the 43% calf figure (a preprint seen only in a news write-up).

### Plan (v1, hotel sessions only)
0. **Records bug (fixed):** `prHistory` had no `away` filter, so hotel sets fed home records (3×25 at 50 lb could hide a real home best day or rep record). Now home workouts compare only with home history and a hotel workout only with earlier hotel workouts; the records tables and block records show home only.
1. **Scope:** hotel (`away`) sessions only. At home, fewer reps at the same weight would read as a regression to `targetFor`, stalls and e1RM.
2. **Data:** optional `tempo: { pause, neg }` (seconds) per item, copied onto the saved item. Absent means normal.
3. **Available vs suggested:** the chips (Normal / Pause / Slow negative / Both) show on every hotel rep exercise, including bodyweight stand-ins (push-ups for bench). **Suggested** (pre-selected) when the normal-tempo reps at the cap would pass about 15, estimated from the home e1RM of the lift (or of `from` for a stand-in with no history). That is a gate, not a rep prescription.
4. **No tempo-to-reps formula.** First tempo day: range 8–15 reps, no target, 1–2 reps from failure. Next hotel day with that tempo: above 15 reps last time, add 1 s of pause (max 3 s); below 8, go back to normal reps. Compare only with the last **hotel** item for that exercise **with the same tempo**, using a new lookup (not `lastPerf`, which returns a home session if one came between).
5. **Technique by movement (`patternOf`):** pause only where the muscle works stretched at the bottom (press, fly, row to full reach, squat, lunge, RDL, pulldown, lateral raise is slow negative). Where the arm hangs straight (standing curl, kickback) the pause does little: use slow negative, and when unsure use slow negative.
6. **Bounds:** pause 1–3 s, negative 3–4 s, whole rep well under 10 s.
7. **UI:** the chip row on the hotel exercise card, tempo in set history. "Normal" keeps the 12–30 reps behaviour.
8. **Tests:** home targets and home PRs unchanged after tempo and capped hotel sessions (including a record that a hotel set would have blocked); hotel day after a home Friday still compares with the last hotel day; no e1RM point from a tempo set; backup round-trip with and without `tempo`.

### As built
- Tempo chips (Normal / Pause / Slow ↓3s / Both) on every hotel rep exercise. Each set is stamped with its tempo (`set.tp`) when ticked; the chip is the current choice (`it.tempo`).
- Pre-selected only when `tempoGate` says your home e1RM would give more than 15 reps at the hotel weight (`rtfAt`). A stand-in with no home history starts on Normal and gets a toast after a set over 15 reps.
- Tempo items show an 8–15 rep range with no target; Normal restores the 12–30 range. The next tempo day shows the last tempo sets and adds a second of pause above 15 reps (3 s max) or shortens it under 8 (`tempoAdvice`).
- **Invariant:** a tempo set is read only by `lastTempo`. `lastPerf`, `exposuresRaw`, `prHistory`, `itemPRs`, the set PR badge and the `exHistory` e1RM skip it, and `lastTempo` reads hotel sessions only, so a home Friday between hotel days never mixes in (tests cover it). Tempo values are cleaned on load and import, and `it.pre` keeps only what Normal must restore, never the weight.
- Not chosen on trip plan items (the plan rebuilds), only when the workout starts.

**Known limits / next:**
- Wind-down or build-up use of tempo (deloads) was not researched. Nothing found supports tempo for a whole block, as a regular home habit, or as a lighter last set (drop sets match straight sets, Coleman 2022, Sødal 2023; past-failure partials rest on two small calf studies).
- Pause length is 1–3 s, lowering fixed at 3 s; there's no control for 4 s.
- Tempo at home is not built: fewer reps at the same weight would look like a regression to the progression engine.

---

## Top weight first, then a lighter weight (built)

**Why:** with dumbbells in 5 lb steps, a lifter may do 80 × 10 and then drop to 75 to stay in range. The target used to read only the 80 set and ask for 80 on every set, and one set reaching 12 jumped every set.

- `splitOf` spots it: last time's sets (warm-ups and a build-week 4th set left out) are the top weight first, then one lower weight. Sets tagged D (a drop or burnout set) are left out first, so a light burnout set doesn't break the layout; an untagged one does (three weights fall back to the old rule).
- `targetFor` (a wrapper around `targetForBase`) applies it only on the normal path. Pain, step-backs, stalls, layoffs (3+ weeks), learning, easy and light weeks, and rough or off days keep their own rules.
- Next time follows the layout with a rep more at each weight (`target.ws`, per-set weights; `target.w` stays the top weight). The lighter sets move up one step once they reach the top of the range, never past the top weight. The top weight only goes up once every set is on it, so the sets come back to one weight (the user's choice).
- `target.ws` is converted by `convertUnits`, cleaned in `cleanState`, used by the set prefill, `targetLine` and `hitTarget`, and dropped when a hotel day caps the dumbbells.
- Research (search summaries): dropping load to stay in range gave the same growth and 10RM as a fixed load, with lower effort ratings (2018 load-reduction trial, 21 people, arms); pyramid schemes match straight sets (2023 review); adding reps counts like adding load (Plotkin 2022). No trial tests this exact heavy-then-lighter pattern.

- Sets tagged D also stay out of "more total work", best day and the records check behind stalls (`exposuresRaw`, `prHistory`, `itemPRs`), so a burnout set can't hide a stall.

**Known limits:** three or more different weights, or a lighter set before the top one, fall back to the old single-weight rule. Stall advice (push, rest, pair, late, cut) still asks for the top weight on every set. A flat-reps test is overruled by the split (dropping the weight says the top weight was not light).

---

## First-run "Plan it for me" (built)

**Why:** friends opening the app get a long goals form and a fixed template that ignores equipment, experience and time (Dumbbells only still gets barbell squats; a new lifter gets deadlifts for 3–5). The smart planner (`planNext`) respects all of that but only runs at a block review, and as a first block for a new lifter it picked good mornings 5×5–8 and turned day C's squat and press into leg extensions and flies (step 6, angle coverage).

**Plan (advisor-reviewed), three commits:**
1. **Learning week and guidance.** A first block (no sessions logged at all) starts with the learning week, from the template or the plan. "Find your weight" says how: barbell lifts ramp up from the empty bar; dumbbells and machines start at a weight you could lift ~3 more times than the top of the range; pull-ups and dips can use the assisted machine or a band.
2. **Planner, beginner rules (experience "Under 1 year").** The layout's jobs are the plan: no added slots, at most 4 sets per exercise, never convert a day's only lower-body compound, push or pull. First block uses the higher-rep scheme. Unfamiliar hinges (good morning, stiff-leg) lose out to RDLs. This is judgment, not research (no beginner-specific volume data found). Everyone's full-body days keep a lower compound, a push and a pull. States with history at other experience levels must give identical plans (baseline saved before the change).
3. **First-run screen.** "Plan it for me": goal, experience, where you train (pull-up bar / dip station tick boxes for Dumbbells only and Bodyweight), days a week and workout length. Builds the first block with the planner and shows it; no block archived, block number stays 1.

**Tests:** property matrix over equipment × experience × days × seeds: equipment and gear respected, no exercise twice in a week, each full-body day has a lower compound + push + pull, minutes within the setting, beginners ≤4 sets and the layout's exercise count.

**As built:** the Train tab's empty state leads with "Plan it for me". The screen asks goal, experience, where you train (chips for each piece of equipment that matters for that kind of gym; until you tick anything, dumbbells-only and bodyweight assume none, a home gym assumes only a pull-up bar, a full gym has a collapsed list with everything on), days a week (2–6), layout (full body, upper/lower, push/pull/legs, pick for me) and workout length, and the plan below updates live. "Start my plan" makes the days and keeps block 1 with the learning week on; nothing is archived.

**Known limits:**
- The layout chip is a preference: the planner overrides it when the days don't fit (full body at 4 days becomes upper/lower), and the line under the chips shows what you'll get.
- Beginners can still get supersets when time is short (45 min, or 60 min on 2 days).
- Bodyweight-only plans still pick Banded Good Morning or Cossack Squat when nothing easier fits, and bodyweight rep ranges follow the goal's scheme.
- "Dumbbells only" also allows bands, kettlebells, a stability ball, an ab wheel and a bench, as it did before.
- Bodyweight at 4–6 days repeats an exercise or two in the week (Band Hammer Curl, Banded Good Morning); the library is small. Same on main before this change.
- Ungated kit: suspension trainer and rings (bodyweight), stability ball and ab wheel (dumbbells) have no equipment chip.
- A full gym assumes every machine (pendulum squat, landmine, etc.) unless the person opens the equipment list.

## Shorter rests (built)

**Why:** some people hate 2–3 minute rests. Resting more than 60 s helps growth a little and past ~90 s adds little (Singer 2024). Small one-session studies suggest women recover faster between sets (PeerJ 2026; 2024 squat study). Supersets build about the same size and strength (Zhang/Weakley 2025 meta-analysis), with a small strength cost when big lifts are paired (Iversen 2024). All from search summaries. It's a preference anyone can pick, not a rule by sex; a female profile only gets a one-line hint.

**As built:** goals and the first-run screen have "Rest between sets: Standard / Shorter". Shorter means 90 s main lifts, 75 s other compounds, 60 s isolation (the strength goal's main lifts keep 180 s). Moves between exercises cap at 90 s instead of 120. Switching to Shorter trims longer rests in your days and remembers them (`restStd`); switching back restores any you didn't change since. Templates and new plans loaded while on Shorter are trimmed too. The first-run screen also offers the Supersets choice. Claude's planner is told.

**Checked:** Standard plans identical to before. A 10-week rep-loss simulation (2–3 reps lost a set on Shorter vs 1.5 on Standard) gives no extra resets, swaps or step-back boxes; weight moves up later, because later sets must stay within a rep of the range.

**Known limits:**
- A superset round rests the second exercise's rest (bench + row 120 s on Standard; the time estimate assumes 75% of the longer one).
- With "Only to save time", Shorter means fewer supersets, since days already fit.
- New lifters' plans are trimmed to time with Standard rests, so Shorter finishes sooner instead of adding sets (at most 1 extra set a day from the shorter moves between exercises).
- Saved workouts aren't trimmed. Changing goal from strength to another goal while on Shorter leaves main lifts at their long rest until Shorter is switched off and on.

## Fuel check and ran out of gas (built)

**Why:** the user ran out of gas mid-workout and couldn't finish a couple of 4th sets. The app now asks when you last ate before a workout and whether you ran out of gas after, so the pattern shows up and a gas-out day doesn't read as a stall. Fuel never changes weights. A research pass found that eating before lifting mostly helps the late sets of long sessions, not load (King 2022, a meta-analysis of 21 studies, opened in part; Henselmans 2022, opened in part). So a fasted day protects late sets instead. The user chose this over scoring fuel into readiness.

**As built:**
- The readiness check-in has a 4th row, Last ate: within 1 h / 1–3 h / 3+ h / fasted. Every answer scores 0 (`READY_PTS.fed` keeps the slot), so the score and level are what they were before fuel existed. It's never preselected. Only Fasted shows a tip (late sets can drop off; a small snack with carbs helps some people).
- **Fasted day** (`ctx.fasted`, `fastedDay`): feedback and build weeks add no extra sets ("one set fewer" calls still apply), and an exercise with 4+ working sets marks its last planned set "⛽ Optional today (fasted)" (`it.optN`, the planned count, so Remove or Add set can't move it). Doing fewer than that many working sets saves `optSkip` on that exercise, which excuses it from stall and slide reads like a gas-out. A coach rebuild mid-workout reapplies the marks.
- With the check-in off, starting a program day or a saved workout still shows a one-question sheet (Last ate? + Start + Skip). Its answer is saved as the session's `ready: { fed, level }` and used the same way (a fasted answer protects late sets). "Start, and stop asking" turns off the full check-in only and keeps a fuel answer already given. No setting turns the fuel question off; Skip starts with no check-in.
- Fatigue trends (the "whole-body fatigue" box) leave fuel out: it's fuel, not recovery. Fuel-only check-ins don't count there.
- The workout summary asks "Ran out of gas?": No / Near the end / Early on (`sess.gas`), changeable, and tapping your answer again clears it. History details have the same row, so it can be answered later.
- A gas-out sets the history `bad` flag (`gasHit`): "Early on" covers every exercise that day, "Near the end" only the back half (position ≥ half the exercise count, so a 4-exercise day excuses the 3rd and 4th). Excused lifts don't count toward a stall, a slide or a block's "stuck" read, unless you made progress anyway. It doesn't block PRs, doesn't make it a light day, and "last time" still points at it.
- Once there are 3 gas-outs among workouts with both answers, and 3 such workouts on each side, a line shows on the summary (after answering) and at the top of History: "Ran out of gas 3 of 4 times you hadn't eaten within 3 h, 0 of 3 when you had."
- History lines show "last ate 3+ h before" / "fasted" and "ran out of gas …". Claude sees fuel and gas per workout, the pattern line, and a block's fuel and gas counts in the block review.
- `cleanState` drops a `fed` or `gas` that isn't one of the choices; backup restore and merge keep valid ones.

**Known limits:**
- Hotel trip days and empty workouts start without any check-in, as before, so they don't ask about fuel. Their gas answer is stored; hotel days already don't feed home targets.
- Merge keeps this phone's copy of a workout both devices have, so a gas answer given on the other device for that workout is lost.
- The pattern counts all time, hotel workouts included.

## Diet phase on the Train tab (built)

**Why:** the user asked for a "building" or "cutting" tag, not knowing Goals → "Eating right now" already had one. A research pass (December 2026) found no support for changing rest times or RIR by phase, so the phase still changes only volume caps, extra sets, stall reading, protein and fatigue warnings.
- The Train tab's block panel shows the phase as a chip (🔻 Cutting / ⚖️ Maintaining / 🔺 Gaining) with a short line on what it does. Tapping it opens Goals at the phase choice. Hidden until goals are set or a phase is picked.
- Research summary: rest, RIR and the volume caps stay as they are. Rest and volume claims (Singer 2024, Murphy & Koehler 2022, Robinson 2024) came from search summaries only. Roth 2022, King 2022, Henselmans 2022 and Refalo 2023 were opened, some only in part. Low-confidence open question: whether "a flat lift on a cut counts as a win" is too generous, since strength gains largely survive a deficit (Murphy & Koehler 2022, summary only).

## Easier weeks are saved as easier weeks (fixed, December 2026)

**Bug:** `finishSession` built the saved workout without `light`, `easy` or the block week, so lighter weeks, mid-block easy weeks and learning weeks all fed the next targets ("last time" became the deload) and counted in stall reads. Tests had only used hand-built sessions that already carried the flags.
- A saved workout now keeps `light`, `easy` and `intro` (learning week, never on hotel days). `cleanState` keeps each only when it's `true`.
- `exposuresRaw` treats a learning-week workout as light only for an exercise done within the 3 weeks before it. For a brand-new exercise, or one back after 3+ weeks, the learning week is the fresh starting point. The fatigue check skips learning weeks too.
- `deloadBackfill()` runs once from `migrate()` (guarded by `state.dlFix`) and only adds marks: the current block's learning week and easy mid-block week (from its week count), and the last lighter week. It skips a block extended with "1 more week" (its easy week moved) and older blocks, so past deloads stay unmarked.
- **A deload restarts the stall count** (user's call): `targetForBase` reads stalls and slides only from workouts after the last light one, and needs 3 of them to call a stall, so a lift that was flat before a deload isn't cut 10% on the first workout back. The block review's "stuck" read and the "stalled again → swap" read after a 10% reset restart the same way. A real stall still shows after 3 flat workouts back.

## Superset rests, round two (built, December 2026)

**Why:** after a superset the app gave only the 60 s "different muscles" setup time, not the exercise's 1:30, and a 30 s round timer looked like a bug.
- **After the last round** (whichever exercise finishes it), rest at least the longer of the pair's rests: timer note "full rest after superset". `estTime` gives the same rest, so plan time checks match the timer.
- **Round rest floor** (`ssFloor`): 60 s when the pair has a compound (heavy or comp) or is two leg exercises; 30 s otherwise. Supersets feel harder overall even when each muscle is rested (Zhang 2025 meta-analysis, abstract only).
- **Timer note** (`state.timer.note`, optional): the dock's small line shows what the muscle really gets, e.g. "Ends 7:24 AM · calves rest ~2:05" (round rest + 20 s switch + the other exercise's set).
- **Not fixed:** a report that the page sometimes jumps to the bottom while typing. An instrumented pass (redraws and scroll calls while a box is focused: ✓, RIR, add/remove set, timer ±15/Skip/ring, toast, notes) found none in Chromium; likely iPhone Safari keyboard behavior. Waiting on details from the user.
- **Effort line on the summary** (`effortNote`): the average reps in reserve is judged against what the workout was planned at (`summary.rirT`, from the week's RIR after a rough day or a lighter week; hotel days 1–2; 1–3 when there was no plan). A learning week at 3 RIR now reads "Right on plan for this week (aim 3–4)" instead of "push closer to failure". Each set is judged against its own range (`effortLine`, `planRir`): big barbell lifts keep their 1–2 in a 0–1 week, shared with the target engine. "This week is meant to be easier" shows only on a learning, easier or lighter week.

## Cable machines at one gym (built December 2026)

**Why:** the home gym has three cable machines (Life Fitness, FreeMotion, Hoist) whose labels don't match, and whichever is free gets used. One mixed history gave wrong targets, stalls and PRs.
- `state.machs` (`{ id, name, start, step, top, plates, k, st, u }`) and `item.mach`, both optional. `sameGym(s, ex, g, it)` also checks the machine, and `ctxMach` / `atMach` say whose numbers count, like `ctxGym` / `atGym`. Nothing set up: everything is null and behaves as before.
- Targets, last time, stalls, records and charts are per machine. Sets, volume and layoffs count together. A block review judges a lift on the machine it was done on most.
- **Weights land on real labels** (`stackAt`). `k` is how much of the label reaches the handle. The Life Fitness and FreeMotion labels already show it (1); the Hoist adjustable arm is 2:1 (.5), but not its pulldown and row stations (`st`). Pulley ratios are from search summaries of the makers' spec pages; the labels on the Hoist and Life Fitness were read from photos. The Hoist's first plate (20) and the FreeMotion's labels are assumed.
- **First time on a machine** (`machStart`): the latest weight on another one, through both pulleys, about 15% lighter, marked "~".
- **Earlier workouts** are sorted on the Cable machines page. A suggestion comes from the weight, and nothing is tagged until it's saved. `mach0` works like `gym0`; `machQ` means "not sure, stop asking".
- **Not built:** changing machine partway through an exercise and keeping both (all its sets move to the one picked), and machines at other gyms.

## Other-gym workouts (built and reviewed, December 2026)

**Why:** a regular workout at a gym in another city used different machines, and its Smith bench fed home targets, last time, PRs and the 1RM chart. The full plan, the audit of every history reader and the decisions are in `docs/gym-plan.md`.
- `session.gym` (absent = home) and `state.gyms` (`{ id, name, base }`), both optional. Machine, cable, Smith and plate lifts are compared only within one gym. Free weights and bodyweight count everywhere. The workout itself always counts (rotation, block weeks, streak, volume), and training a lift elsewhere isn't a layoff at home.
- A past workout can be moved to another gym and back with nothing lost (`setSessionGym`).
- **The 1RM chart changed (`exHistory`):** it now leaves out hotel workouts and other gyms' machines, and adds the machine's starting resistance like every other load calculation. Past numbers for a machine with a starting resistance rise by about that much, on the chart, the "best est. 1RM" tile and the history table.
- Fixed on the way: "Best day" in the records table included hotel workouts, and a lift only done at a hotel showed −Infinity.
- **Screens:** a "Where?" row on the check-in and above "Start an empty workout" (Home by default, the 3 last-used gyms, "+ Other gym"). The active workout, summary and History name the gym. History rows move a past workout ("📍 At another gym?"). The exercise page has a starting resistance per gym for machines done there, and both 1RM charts say how many workouts they leave out.
- **Renaming a gym:** Program → Settings → Other gyms. Its workouts and numbers stay with it.
- **Review:** the version before this feature and the new one gave the same targets, records and pages on 250 random histories, at home and on hotel days. Fixed: a coach or photo start ignored the picked gym, and Claude's block review read the other gym's numbers when opened mid-workout there.
- **Not built:** deleting a gym, and switching gyms mid-workout (finish, then move it in History).

## Starting resistance from a photo (built, December 2026; not yet tried on a real photo)

**Why:** many machines state their starting resistance only on a small sticker, or only in the maker's spec, so it rarely got entered. The plan and the decisions are in `docs/base-photo-plan.md`.
- **Where:** "📷 Find it with a photo" under the ⚙️ hint in a workout (opens the camera, saves for the gym you're at) and "📷 Find it" beside each starting-resistance field on the exercise page. Gym machines only. Hidden during a hotel workout, so a hotel machine can't set a home number.
- **What saves by itself:** a number that's really in the sticker's words (with the right unit), or a named brand and model with an https page that the search returned. A guess, a number for one side only, some other number than a starting, sled or bar weight, an unconfirmed page or the wrong machine is a one-tap "Use X". A number for one side also gets "Use double". A number that's already there (0 counts) is only replaced after asking. Undo is on the result, and under the field until the app is closed or the number changes.
- **No new saved fields.** The photo and the note about where a number came from are held in memory only (`bfind`, `baseSrc`).
- **Request (`askBasePhoto`):** `askResearch`'s streamed call with `web_search_20250305`, plus the photo and a `json_schema` answer. Anthropic's docs (opened December 2026) say the pair works, with the JSON in the last text block and no citations, so the app checks the link against the search results itself. `pause_turn` sends the reply back unchanged, up to 5 requests. The whole job stops after 5 minutes (`bfWait`), because the SDK's own timeout ends once a reply starts; Cancel stops the request too. No model fallback, because older models may refuse the pair.
- **Review:** walked through at 390 px, with the real SDK file against a fake server.
- **Not tested:** the live call. The first real photo is the true test.
