# Iron Log
Phone-first workout tracker. One file, index.html (~590 KB). Never read it whole: grep -n the function, read ~40 lines.
Load the iron-log-codebase skill for the section map. ROADMAP.md says what's built and what's deferred.

## Commands
- Tests: NODE_PATH=$(npm root -g) node tests/run.js  (loads index.html in Chromium; all must pass)
- UI checks: Playwright at 390 px wide; set state.askReady = false to skip the readiness check-in.

## Git and GitHub
- Start from origin/main. Push only to the branch the session names.
- gh porcelain and GraphQL fail. Use gh api REST. Merging needs the full 40-character SHA.
- Merge to main only when the user says so.

## Rules that must hold
- Hotel (away) sessions never feed home targets, last time, stalls, PRs or block records.
- Other-gym sessions (`session.gym`) never feed home load comparisons for gym-dependent lifts (`gymDep`), but count as workouts.
- A set with set.tp (tempo) is read only by lastTempo.
- New state fields are optional, defaulted in migrate(), cleaned in cleanState().
- Never change the save format in a way that could lose history.

## Gotchas
- Lines are very long: grep, then cut -c.
- Check exercise names against lib() before using them in tests.
- tests/run.js is one scope: new const names can collide.
- Heavy dumbbell lifts become one-arm stand-ins on hotel days. To test the cap branch, build the plan item directly with from:ex.

## How we work
- Advisor on the plan and again before shipping for progression or targets logic, and for anything that touches saved history.
  Small fixes (wording, layout, one-line bugs) skip the advisor: the tests are enough.
- Research is from search summaries unless a paper was actually opened. Say which.
- Some journal hosts are blocked from the cloud container.
