// Iron Log engine tests. Run from the repo folder:  npm i -D playwright && npx playwright install chromium && node tests/run.js
// Loads index.html in headless Chromium, feeds training histories to the progression engine and checks the answers.
const path = require('path');
const { chromium } = require('playwright');
let fails = 0, passes = 0;
const ok = (cond, name, detail) => { if (cond){ passes++; } else { fails++; console.log('FAIL', name, detail || ''); } };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport:{ width:390, height:844 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(500);
  await p.evaluate(() => { window.__T = (name, hist, ctxx = {}, tplx = {}) => {
    const F = lib().find(e => e.n === name), W = 7*864e5, n = hist.length; expoCache.key = 'x'; state.light = null;
    state.sessions = hist.map((h, k) => { const t = Date.now() - (n - k) * W * (h.gap || 1);
      return { id:'s'+k, dayId:'d1', start:t-3600e3, end:t, ...(h.ready ? { ready:{ level:h.ready } } : {}), ...(h.easy ? { easy:true } : {}),
        items:[{ ex:F.id, sets:h.s.map(([w, r, rir]) => ({ w:w === '' ? '' : String(w), r:String(r), done:true, ...(rir != null ? { rir } : {}) })), ...(h.back ? { back:h.back } : {}), ...(h.pain ? { pain:true } : {}), ...(h.extra ? { extra:true } : {}), ...(h.flag ? { target:{ flag:h.flag } } : {}) }] }; });
    return targetFor({ ex:F.id, sets:3, lo:8, hi:12, ...tplx }, { dayId:'d1', week:3, weeks:5, intro:false, rir:[1,2], ...ctxx }); }; });
  const T = (...a) => p.evaluate(a => __T(...a), a), S = (...s) => ({ s });
  const PD = 'Wide-Grip Lat Pulldown';
  let t;
  t = await T(PD, [S([140,10],[140,9],[140,8])]); ok(t.kind === 'same' && t.w === 140 && t.reps[0] === 11, 'adds a rep', t);
  t = await T(PD, [S([140,12],[140,10],[140,9])]); ok(t.kind === 'up' && t.w === 145, 'moves up when ready', t);
  t = await T(PD, [S([140,10],[140,10],[140,10])]); ok(t.flag === 'test' && t.w === 145, 'flat reps test a jump', t);
  t = await T(PD, [S([140,10],[140,10],[140,10]), { s:[[145,9],[145,7],[145,6]], back:{ w:140, reps:[11,10,10] } }, S([140,11],[140,11],[140,11])]); ok(t.flag !== 'test', 'no re-test after a failed test', t);
  t = await T(PD, [{ s:[[140,10],[140,9],[140,8]], pain:true }]); ok(t.kind === 'deload' && t.w < 140, 'pain backs off', t);
  t = await T(PD, [{ s:[[140,10],[140,9],[140,8]], gap:7 }]); ok(t.kind === 'down' && t.w < 140, 'long layoff restarts lighter', t);
  t = await T(PD, [{ s:[[140,12],[140,10],[140,9]], gap:4 }]); ok(t.kind === 'same' && t.w === 140, '3-5 weeks off holds the weight, no jump', t);
  t = await T(PD, [{ s:[[140,12],[140,10],[140,9]], gap:2 }]); ok(t.kind === 'up', '2 weeks off can still move up', t);
  t = await T(PD, [{ s:[[140,10],[140,9],[140,8]], gap:4 }]); ok(t.kind === 'same' && t.w === 140 && t.reps[0] === 11, '3-5 weeks off: reps can still go up', t);
  t = await T(PD, [{ s:[[140,11],[140,10],[140,9]], gap:4 }, { s:[[140,12],[140,10],[140,9]], gap:4 }]); ok(t.kind === 'up', 'a lift done every 4 weeks still moves up', t);
  t = await T(PD, [{ s:[[140,12],[140,10],[140,9]], gap:4, pain:true }]); ok(t.kind === 'deload', 'pain wins over the layoff hold', t);
  t = await T(PD, Array(4).fill(S([140,10],[140,9],[140,8]))); ok(t.flag === 'reset', 'stall resets', t);
  t = await T(PD, Array(4).fill(S([140,10,3],[140,9,3],[140,8,3]))); ok(t.flag === 'push', 'stall with reps left says push', t);
  t = await T(PD, [{ s:[[140,12],[140,10],[140,9],[140,7]], extra:true }]); ok(t.kind === 'up', 'tired 4th set does not block a jump', t);
  t = await T(PD, [S([140,11],[140,10],[140,9])], { easy:true, rir:[3,4] }); ok(t.kind === 'deload' && t.w === 140, 'easier week holds weight', t);
  t = await T('Back Squat', [S([225,8],[225,7],[225,6])], { rir:[0,1], week:5 }, { lo:5, hi:8 }); ok(t.kind === 'up' && t.w === 235, 'squat +10', t);
  t = await T('Lateral Raise', [S([15,12],[15,11],[15,10])]); ok(t.kind === 'same', 'big isolation jump waits', t);
  t = await T('Assisted Pull-Up', [S([50,12],[50,12],[50,12])]); ok(t.kind === 'up' && t.w === 45, 'assisted: less help', t);
  // top weight first, then one lighter weight (the next dumbbell down): follow the layout, converge to one weight
  const DBP = 'Dumbbell Bench Press';
  t = await T(DBP, [{ s:[[80,10,1],[75,10,1],[75,9,0],[75,6,0]], extra:true }]); ok(JSON.stringify(t.ws) === '[80,75,75]' && t.reps.join() === '11,11,10' && t.w === 80, 'split: 80 then 75s gives 80x11, 75x11, 75x10', JSON.stringify(t));
  t = await T(PD, [S([150,12],[130,10],[130,9])]); ok(t.w === 150 && JSON.stringify(t.ws) === '[150,130,130]' && t.kind === 'same', 'split: one top set at 12 does not jump every set', JSON.stringify(t));
  t = await T(DBP, [S([80,12],[75,12],[75,11])]); ok(t.w === 80 && !t.ws && t.kind === 'up' && t.reps[0] === 12, 'split: lighter sets ready, every set moves to the top weight', JSON.stringify(t));
  t = await T(PD, [S([150,11],[130,12],[130,11])]); ok(JSON.stringify(t.ws) === '[150,135,135]', 'split: lighter sets move up one step, not past the top', JSON.stringify(t));
  t = await T(DBP, [S([80,10],[75,10,null],[75,9])], { ready:'rough' }); ok(!t.ws, 'split: a rough day keeps its own rule', JSON.stringify(t));
  t = await T(DBP, [{ s:[[80,10],[75,10],[75,9]], pain:true }]); ok(!t.ws && t.kind === 'deload', 'split: pain keeps its own rule', JSON.stringify(t));
  t = await T(DBP, [S([80,10],[80,9],[75,10])], {}, { sets:2 }); ok(!t.ws && t.kind !== 'up', 'split: fewer sets today than top sets keeps the usual rule', JSON.stringify(t));
  t = await T(DBP, [S([80,6],[75,10],[75,9])]); ok(JSON.stringify(t.ws) === '[80,75,75]' && t.reps[0] >= 8 && t.reps.every(r => r >= 7), 'split: reps never under the range floor', JSON.stringify(t));
  t = await T(DBP, [S([80,10],[80,10],[75,10])]); ok(t.w === 80 && JSON.stringify(t.ws) === '[80,80,75]' && t.flag !== 'test', 'split: two flat top sets then a drop does not test a jump', JSON.stringify(t));
  const bo = await p.evaluate(() => { const F = lib().find(e => e.n === 'Dumbbell Bench Press'), W = 7*864e5, ctx = { dayId:'d1', week:3, weeks:5, intro:false, rir:[1,2] }, out = {};
    const mk = (k, sets) => ({ id:'bo'+k, dayId:'d1', start:Date.now()-(5-k)*W-3600e3, end:Date.now()-(5-k)*W, items:[{ ex:F.id, sets:sets.map(([w, r, tag]) => ({ w:String(w), r:String(r), done:true, ...(tag ? { tag } : {}) })) }] });
    state.sessions = [mk(4, [[80,11],[75,11],[75,10],[40,20,'D']])]; expoCache.key = Math.random(); out.t = targetFor({ ex:F.id, sets:3, lo:8, hi:12 }, ctx);
    state.sessions = [0,1,2,3].map(k => mk(k, [[80,10],[80,9],[80,8],[40,18 + k,'D']])); expoCache.key = Math.random(); out.imp = exposures(F.id).map(h => h.improved);
    state.sessions = []; return out; });
  ok(JSON.stringify(bo.t.ws) === '[80,75,75]' && bo.t.reps.join() === '12,12,11', 'a burnout set tagged D keeps the split layout', JSON.stringify(bo.t));
  ok(JSON.stringify(bo.imp) === '[true,false,false,false]', 'a growing burnout set (D) does not hide a stall', JSON.stringify(bo.imp));
  const spl = await p.evaluate(() => { const F = lib().find(e => e.n === 'Dumbbell Bench Press'), W = 7*864e5, out = {}; expoCache.key = Math.random();
    state.sessions = [{ id:'z', dayId:'d1', start:Date.now()-W-3600e3, end:Date.now()-W, items:[{ ex:F.id, sets:[['80','10'],['75','10'],['75','9']].map(([w, r]) => ({ w, r, done:true })) }] }];
    state.sessions[0].items[0].sets[1].tag = 'D'; state.sessions[0].items[0].sets[2].tag = 'D'; expoCache.key = Math.random(); out.dTag = !targetFor({ ex:F.id, sets:3, lo:8, hi:12 }, { dayId:'d1', week:3, weeks:5, intro:false, rir:[1,2] }).ws; delete state.sessions[0].items[0].sets[1].tag; delete state.sessions[0].items[0].sets[2].tag; expoCache.key = Math.random();
    const it = buildSessionItem({ ex:F.id, sets:3, lo:8, hi:12 }, { dayId:'d1', week:3, weeks:5, intro:false, rir:[1,2] }, true); out.pre = it.sets.map(q => q.w).join();
    out.line = targetLine(it, F); it.sets.forEach((q, k) => { q.r = String(it.target.reps[k]); q.done = true; }); out.hit = hitTarget(it); it.sets[1].w = '70'; out.miss = !hitTarget(it); it.sets[1].w = '75';
    state.active = { id:'a1', items:[it] }; convertUnits('kg'); state.units = 'kg'; out.kg = JSON.stringify(it.target.ws); convertUnits('lb'); state.units = 'lb'; out.back = JSON.stringify(it.target.ws);
    const c = JSON.parse(JSON.stringify({ active:{ items:[it] }, sessions:[] })); cleanState(c); out.clean = JSON.stringify(c.active.items[0].target.ws);
    const bad = JSON.parse(JSON.stringify({ active:{ items:[{ ex:F.id, sets:[], target:{ w:80, ws:['x'], reps:[] } }] }, sessions:[] })); cleanState(bad); out.bad = bad.active.items[0].target.ws === undefined;
    state.active = null; state.sessions = []; return out; });
  ok(spl.dTag, 'split: lighter sets all tagged D keep the old single-weight rule', JSON.stringify(spl));
  ok(spl.pre === '80,75,75' && /80 lb × 11, then 75 lb × 11, 10/.test(spl.line) && spl.hit && spl.miss, 'split: sets prefill per weight, the line shows both, the target check uses each weight', JSON.stringify(spl));
  ok(spl.back === '[80,75,75]' && spl.kg !== spl.back && spl.clean === '[80,75,75]' && spl.bad, 'split: per-set weights survive a unit switch and a backup; bad values are dropped', JSON.stringify(spl));
  // first block: the learning week is on, and "find your weight" says how
  const fr = await p.evaluate(() => { const out = {}, F = n => lib().find(e => e.n === n), old = { s:state.sessions, d:state.days, b:state.block };
    state.sessions = []; state.days = []; confirmKey = null; document.body.insertAdjacentHTML('beforeend', '<button id="tplT" data-act="tpl" data-v="fb"></button>'); document.getElementById('tplT').click();
    out.intro = state.block.intro === true; state.sessions = [{ id:'x', dayId:'y', start:1, end:2, items:[] }]; state.days = []; document.body.insertAdjacentHTML('beforeend', '<button id="tplT2" data-act="tpl" data-v="fb"></button>'); document.getElementById('tplT2').click(); out.introLater = state.block.intro;
    const w = (n, intro) => firstTimeWhy(F(n), 8, 12, intro); out.dl = /empty bar/.test(w('Deadlift', true)); out.pu = /assisted/.test(w('Pull-Up', true)); out.db = /15 times/.test(w('Dumbbell Curl', false));
    state.sessions = old.s; state.days = old.d; state.block = old.b; return out; });
  ok(fr.intro && !fr.introLater, 'a first block starts with the learning week; later ones do not', JSON.stringify(fr));
  ok(fr.dl && fr.pu && fr.db, 'first time: barbell ramps from the empty bar, pull-ups can use help, dumbbells pick a weight', JSON.stringify(fr));
  // first plan from the planner: equipment respected, nothing twice, each full-body day has legs + push + pull, new lifters <= 4 sets
  const pm = await p.evaluate(() => { const fails = [], old = { s:state.sessions, d:state.days, b:state.block, bl:state.blocks, g:JSON.stringify(state.goals) }, ALLG = GEAR.map(g => g[0]);
    const role = x => { const pt = patternOf(x); return ['squat','lunge','hinge','dead'].includes(pt) && ['Quads','Hamstrings','Glutes'].includes(x.m) ? 'legs' : ['hpush','vpush','dip'].includes(pt) ? 'push' : ['hpull','vpull'].includes(pt) ? 'pull' : null; };
    let sch = null;
    for (const where of ['full','home','db','bw']) for (const exp of ['new','mid']) for (const days of [2,3]) {
      state.sessions = []; state.blocks = []; state.days = []; state.block = { id:'b', n:1, start:Date.now(), weeks:6, intro:true, scheme:0 };
      Object.assign(state.goals, { goal:'muscle', exp, where, split:'full', minutes:60, priority:[], looks:[], ssPref:'time', noGear:where === 'full' ? [] : gearGates(where) });
      const P = planNext({ days, seed:0, first:true }), eqs = WHERE_EQ[where] ? new Set(WHERE_EQ[where].split(' ')) : null, ids = [], key = where + '/' + exp + '/' + days;
      if (where === 'full' && exp === 'new' && days === 3) sch = P.schemeIdx;
      P.days.forEach(d => { const xs = d.items.map(q => exById(q.cands[0].id)); ids.push(...xs.map(x => x.id));
        xs.forEach(x => { if ((eqs && !eqs.has(x.e)) || !gearOK(x)) fails.push(key + ' kit ' + x.n); });
        const rs = new Set(xs.map(role)); ['legs','push','pull'].forEach(k => { if (!rs.has(k)) fails.push(key + ' ' + d.name + ' no ' + k); });
        if (exp === 'new' && d.items.some(q => q.sets > 4)) fails.push(key + ' over 4 sets'); });
      if (new Set(ids).size !== ids.length) fails.push(key + ' repeats'); }
    state.sessions = old.s; state.days = old.d; state.block = old.b; state.blocks = old.bl; state.goals = JSON.parse(old.g); return { fails, sch }; });
  ok(!pm.fails.length, 'first plan: kit, no repeats, legs + push + pull every full-body day, new lifters at most 4 sets', pm.fails.join('; '));
  ok(pm.sch === 0, 'first plan for muscle starts on moderate reps', String(pm.sch));
  // first-run screen: Plan it for me builds the days, keeps block 1 with the learning week, archives nothing, honours the kit
  const fs1 = await p.evaluate(() => { const old = JSON.stringify(state), click = id => { document.getElementById(id).click(); };
    state.sessions = []; state.blocks = []; state.days = []; state.block = { id:'b', n:1, start:Date.now(), weeks:6, auto:true, intro:false, scheme:0 };
    Object.assign(state.goals, { split:'keep', noGear:[], where:'full', exp:'mid' }); review = null; summary = null; state.tab = 'train'; render();
    const card = !!document.getElementById('planFirst'); click('planFirst');
    const split0 = state.goals.split; click('g-exp-new'); click('g-where-db'); const chipsDb = [...document.querySelectorAll('[id^="gg-"]')].map(e => e.id.slice(3) + ':' + e.getAttribute('aria-pressed')).join(','); click('rvd-3');
    const shown = document.getElementById('rvStart').innerText; click('rvStart');
    const split1 = state.goals.split; const names = state.days.flatMap(d => d.items.map(i => exById(i.ex)));
    const r = { card, split0, split1, shown, n:state.block.n, intro:state.block.intro, weeks:state.block.weeks, blocks:state.blocks.length, days:state.days.length, review:review === null,
      chipsDb, bar:names.filter(x => labelOf(x).gear.length).map(x => x.n), kit:names.filter(x => !WHERE_EQ.db.split(' ').includes(x.e)).map(x => x.n), sets:Math.max(...state.days.flatMap(d => d.items.map(i => i.sets))) };
    state.days = []; render(); click('planFirst'); r.reopened = !!review; state.days = [{ id:'t', name:'T', items:[] }]; render(); r.stale = review === null;
    state = JSON.parse(old); review = null; render(); return r; });
  ok(fs1.card && fs1.split0 === 'full' && fs1.shown === 'Start my plan' && fs1.n === 1 && fs1.split1 === 'keep' && fs1.intro && fs1.weeks === 10 && fs1.blocks === 0 && fs1.days === 3 && fs1.review
    && !fs1.bar.length && !fs1.kit.length && fs1.sets <= 4 && /pullbar:false/.test(fs1.chipsDb) && !/:true/.test(fs1.chipsDb) && fs1.reopened && fs1.stale, 'first-run Plan it for me: block 1, learning week, nothing archived, dumbbells only assumes no extra gear, a template made meanwhile closes the screen', JSON.stringify(fs1));
  // no bouncing: a lifter who loses ~1.5 reps a set, 10 weeks, the "went heavy" box should stay quiet
  const bounce = await p.evaluate(() => {
    const F = n => lib().find(e => e.n === n).id, W = 7*864e5, ex = exById(F('Chest-Supported Dumbbell Row')); let e1 = 100 * (1 + 13/30), boxes = 0, ws = [];
    const realNow = Date.now; let now = realNow(); Date.now = () => now;
    state.sessions = []; state.light = null; state.block = { id:'b', n:1, start:now, weeks:20, intro:false, scheme:0 };
    for (let w = 0; w < 10; w++){ expoCache.key = 'x'; now += W;
      const it = buildSessionItem({ ex:ex.id, sets:3, lo:10, hi:12, rest:90 }, { dayId:'d1', week:3, weeks:20, intro:false, rir:[1,2] }, true);
      const wt = num(it.sets[0].w) || 100; ws.push(wt);
      it.sets.forEach((s, k) => { s.w = String(wt); s.r = String(Math.max(1, Math.floor(30 * (e1 / wt - 1)) - 1 - Math.round(k * 1.5))); s.done = true; });
      if (overreach({ items:[it] }).length) boxes++;
      state.sessions.push({ id:'w'+w, dayId:'d1', start:now - 3600e3, end:now, items:[it] }); e1 *= 1.01; }
    Date.now = realNow; return { boxes, ws };
  });
  ok(bounce.boxes === 0, 'no step-back box for normal fatigue', JSON.stringify(bounce));
  ok(bounce.ws.every((w, k) => !k || w >= bounce.ws[k-1]), 'weights never bounce down', JSON.stringify(bounce.ws));
  ok(bounce.ws[bounce.ws.length - 1] > bounce.ws[0], 'weight goes up over 10 weeks', JSON.stringify(bounce.ws));
  // security: names can't carry markup
  const xss = await p.evaluate(() => { const st = cleanState({ custom:[{ id:'c1', n:'<img src=x onerror=alert(1)>' }], days:[], sessions:[] }); return st.custom[0].n; });
  ok(!/[<>]/.test(xss), 'custom names are cleaned', xss);

  // effort cap: heavy barbell lifts stay 1-2 reps short in the hardest week
  const cap = await p.evaluate(() => { const F = lib().find(e => e.n === 'Back Squat'); state.sessions = [{ id:'h', dayId:'d1', start:Date.now()-8*864e5, end:Date.now()-7*864e5, items:[{ ex:F.id, sets:[{w:'225',r:'8',done:true},{w:'225',r:'7',done:true},{w:'225',r:'6',done:true}] }] }]; expoCache.key = 'x';
    const a = targetFor({ ex:F.id, sets:3, lo:5, hi:8 }, { dayId:'d1', week:5, weeks:5, rir:[0,1] }), b = targetFor({ ex:F.id, sets:3, lo:5, hi:8 }, { dayId:'d1', week:5, weeks:5, rir:[1,2] }); return [a.reps[0], b.reps[0]]; });
  ok(cap[0] === cap[1], 'heavy lifts ignore 0-1 RIR', cap);
  // lb -> kg -> lb is exact
  const rt = await p.evaluate(() => { const F = lib().find(e => e.n === 'Back Squat'); state.units = 'lb'; state.unitOrig = {}; state.sessions = [{ id:'u', dayId:'d1', start:1, end:2, items:[{ ex:F.id, sets:[{ w:'50', r:'8', done:true }, { w:'227.5', r:'8', done:true }], target:{ w:50, reps:[8] } }] }];
    state.body.log['2026-01-01'] = { w:181.3, waist:33.5 }; convertUnits('kg'); state.units = 'kg'; const mid = state.sessions[0].items[0].sets[0].w; convertUnits('lb'); state.units = 'lb';
    return { mid, back:state.sessions[0].items[0].sets.map(q => q.w), t:state.sessions[0].items[0].target.w, body:state.body.log['2026-01-01'] }; });
  ok(rt.back[0] === '50' && rt.back[1] === '227.5' && rt.t === 50 && rt.body.w === 181.3 && rt.body.waist === 33.5, 'unit round trip is lossless', JSON.stringify(rt));
  // shorter rests: restFor values, switching caps days and remembers, switching back restores (hand edits kept), old saves load as Standard, backups keep it
  const rp = await p.evaluate(async () => { const old = JSON.stringify(state), F = n => exById(lib().find(e => e.n === n).id), sq = F('Back Squat'), row = F('Chest-Supported Dumbbell Row'), curl = F('Dumbbell Curl');
    const click = (k, v) => { const b = document.createElement('button'); b.dataset.act = 'goal'; b.dataset.k = k; b.dataset.v = v; b.id = 'tmp-rp'; document.body.appendChild(b); b.click(); b.remove(); };
    state.goals.goal = 'muscle'; state.goals.restPref = 'std'; const std = [sq, row, curl].map(restFor);
    state.days = [{ id:'r1', name:'R', items:[{ ex:sq.id, sets:3, lo:6, hi:10, rest:150 }, { ex:row.id, sets:3, lo:8, hi:12, rest:90 }, { ex:curl.id, sets:3, lo:10, hi:15, rest:45 }] }];
    click('restPref', 'short'); const short = [sq, row, curl].map(restFor), capped = state.days[0].items.map(i => i.rest + '/' + (i.restStd || ''));
    state.goals.goal = 'strength'; const strHeavy = restFor(sq); state.goals.goal = 'muscle';
    state.days[0].items[1].rest = 70;   // a hand edit while on Shorter
    click('restPref', 'std'); const back = state.days[0].items.map(i => i.rest + '/' + (i.restStd == null ? '' : i.restStd));
    click('restPref', 'short'); const raw = JSON.stringify({ ...state, timer:null });
    await restoreFrom(JSON.stringify({ ...JSON.parse(raw), goals:{ ...JSON.parse(raw).goals, restPref:undefined } }), 'train'); const oldSave = state.goals.restPref;
    await restoreFrom(raw, 'train'); const trip = state.goals.restPref + ' ' + state.days[0].items.map(i => i.rest + '/' + (i.restStd || '')).join(',');
    state = JSON.parse(old); render(); return { std, short, strHeavy, capped, back, oldSave, trip }; });
  // Shorter: a template or a first-run plan made on Shorter goes back to Standard rests when switched
  const rp2 = await p.evaluate(async () => { const old = JSON.stringify(state), click = (k, v) => { const b = document.createElement('button'); b.dataset.act = 'goal'; b.dataset.k = k; b.dataset.v = v; document.body.appendChild(b); b.click(); b.remove(); };
    const tr = () => state.days.flatMap(d => d.items.map(i => i.rest)), noConfirm = window.confirmThen; window.confirmThen = (k, f) => f();
    state.sessions = []; state.days = []; state.goals.goal = 'muscle'; state.goals.restPref = 'short'; review = null; summary = null; render();
    const tb = document.createElement('button'); tb.dataset.act = 'tpl'; tb.dataset.v = 'fb'; document.body.appendChild(tb); tb.click(); tb.remove();
    const tplOrig = TEMPLATES.fb.days.flatMap(d => d.items.map(i => i.rest)), onShort = tr(), mem = state.days.flatMap(d => d.items.map(i => i.restStd || i.rest));
    click('restPref', 'std'); const tplBack = tr();
    state.days = []; state.goals.restPref = 'short'; state.goals.split = 'full'; render(); document.getElementById('planFirst').click(); document.getElementById('rvStart').click();
    const planShort = tr(); click('restPref', 'std'); const planBack = state.days.flatMap(d => d.items.map(i => i.rest === restFor(exById(i.ex)))).every(Boolean);
    window.confirmThen = noConfirm; state = JSON.parse(old); review = null; render();
    return { maxShort:Math.max(...onShort), memOk:mem.join() === tplOrig.join(), tplBack:tplBack.join() === tplOrig.join(), planMax:Math.max(...planShort), planBack }; });
  ok(rp2.maxShort <= 90 && rp2.memOk && rp2.tplBack && rp2.planMax <= 90 && rp2.planBack, 'Shorter: templates and first-run plans are trimmed and go back exactly', JSON.stringify(rp2));
  ok(rp.std.join() === '150,120,75' && rp.short.join() === '90,75,60' && rp.strHeavy === 180 && rp.capped.join() === '90/150,75/90,45/' && rp.back.join() === '150/,70/,45/'
    && rp.oldSave === 'std' && rp.trip === 'short 90/150,70/,45/', 'shorter rests: values, cap and restore, hand edits kept, old saves Standard, backup round-trip', JSON.stringify(rp));
  // hostile backup: nothing in it can run
  const hostile = await p.evaluate(async () => { window.__pwn = 0; const bad = '<img src=x onerror="window.__pwn++">';
    await restoreFrom(JSON.stringify({ units:'lb' + bad, bar:bad, custom:[{ id:'c1', n:bad, m:'Chest', e:'MA', t:'reps' }], days:[{ id:'d', name:bad, items:[{ ex:'c1', sets:bad, lo:bad, hi:bad, rest:bad }] }],
      block:{ n:bad, weeks:bad, start:Date.now() }, sessions:[{ id:'s', dayName:bad, start:1, end:Date.now(), items:[{ ex:'c1', sets:[{ w:bad, r:bad, done:true }], target:{ w:bad, reps:[bad], why:bad } }] }] }), 'program');
    for (const t of ['train','body','program','history','progress']){ state.tab = t; render(); } await new Promise(r => setTimeout(r, 300)); return { pwn:window.__pwn, units:state.units }; });
  ok(hostile.pwn === 0 && hostile.units === 'lb', 'hostile backup cannot run code', JSON.stringify(hostile));
  // left/right: the set counts as the weaker side, history shows both
  const lr = await p.evaluate(() => fmtSet({ w:'15', r:'9', rl:'11', rr:'9' }, 'reps'));
  ok(lr === '15×11L/9R', 'left/right shown in history', lr);
  // six lifter types x 10 weeks: no step-back box from normal fatigue, steady climb
  for (const [policy, dropPer] of [['rir',1],['rir',1.5],['rir',2],['target',1],['target',1.5],['target',2]]){
    const r = await p.evaluate(([policy, dropPer]) => {
      const F = n => lib().find(e => e.n === n).id, W = 7*864e5, ex = exById(F('Chest-Supported Dumbbell Row')); let e1 = 100 * (1 + 13/30), boxes = 0, ws = [];
      const realNow = Date.now; let now = realNow(); Date.now = () => now; state.units = 'lb'; state.sessions = []; state.light = null; state.calib = []; state.block = { id:'b', n:1, start:now, weeks:20, intro:false, scheme:0 };
      for (let w = 0; w < 10; w++){ expoCache.key = 'x'; now += W;
        const it = buildSessionItem({ ex:ex.id, sets:3, lo:8, hi:12, rest:90 }, { dayId:'d1', week:3, weeks:20, intro:false, rir:[1,2] }, true), wt = num(it.sets[0].w) || 100; ws.push(wt);
        it.sets.forEach((s, k) => { const cap = Math.floor(30 * (e1 / wt - 1)) - Math.round(k * dropPer), tg = num(s.r) || 8; s.w = String(wt); s.r = String(Math.max(1, policy === 'target' ? Math.min(cap, tg) : cap - 1)); s.done = true; });
        if (overreach({ items:[it] }).length) boxes++;
        state.sessions.push({ id:'w'+w, dayId:'d1', start:now - 3600e3, end:now, items:[it] }); e1 *= 1.01; }
      Date.now = realNow; return { boxes, ws }; }, [policy, dropPer]);
    ok(r.boxes === 0 && r.ws.every((w, k) => !k || w >= r.ws[k-1]), `lifter ${policy}/${dropPer}: no bounce`, JSON.stringify(r));
  }

  // RTS load chart: more reps at a weight = higher estimated max, and it's continuous at 10/11 reps
  const rts = await p.evaluate(() => [e1rm(100, 9), e1rm(100, 10), e1rm(100, 11), rtfAt(e1From(225, 5), 225)]);
  ok(rts[0] < rts[1] && rts[1] < rts[2] && rts[3] === 5, 'load chart is monotonic and invertible', rts);
  // muscle feedback: not sore + no progress → one more set; still sore → one fewer; on a cut only priority muscles get more
  const fbr = await p.evaluate(() => { const F = n => lib().find(e => e.n === n).id, S = (w, r) => ({ w:String(w), r:String(r), done:true }), W = 7*864e5, out = {};
    const run = (fb, phase, prio, prevFb, better) => { expoCache.key = 'x'; state.active = null; state.light = null; state.phase = phase; state.goals.priority = prio || [];
      state.days = [{ id:'d1', name:'U', items:[{ ex:F('Incline Dumbbell Press'), sets:3, lo:8, hi:12, rest:120 }, { ex:F('Wide-Grip Lat Pulldown'), sets:3, lo:8, hi:12, rest:120 }] }];
      state.block = { id:'b', n:2, start:Date.now() - W - 864e5, weeks:6, intro:false, scheme:0 };
      state.sessions = [2,1].map(k => ({ id:'f'+k, dayId:'d1', start:Date.now()-k*W*.5-3600e3, end:Date.now()-k*W*.5, items:[{ ex:F('Incline Dumbbell Press'), sets:[S(60,10),S(60,9),S(60,9)] }, { ex:F('Wide-Grip Lat Pulldown'), sets:[S(140,10),S(140,9),S(140,9)] }] }));
      if (better) state.sessions[1].items[0].sets = [S(60,11),S(60,10),S(60,10)]; state.sessions[1].fb = fb; if (prevFb) state.sessions[0].fb = prevFb; startSession(state.days[0], null); return state.active.items.map(it => it.sets.length).join(','); };
    const C0 = { m:{ Chest:{ sore:0 } } };
    out.base = run(null, 'maintain'); out.once = run({ m:{ Chest:{ sore:0 }, Back:{ sore:2 } } }, 'maintain'); out.fb = run({ m:{ Chest:{ sore:0 }, Back:{ sore:2 } } }, 'maintain', null, C0); out.cut = run(C0, 'cut', null, C0); out.cutPrio = run(C0, 'cut', ['Chest'], C0);
    out.pump = run({ m:{ Chest:{ sore:0 } }, x:{ [F('Incline Dumbbell Press')]:{ stim:0 } } }, 'maintain', null, C0, true);
    state.active = null; return out; });
  ok(fbr.base === '3,3' && fbr.once === '3,2' && fbr.fb === '4,2' && fbr.cut === '3,3' && fbr.cutPrio === '4,3' && fbr.pump === '3,3', 'muscle feedback: sore removes at once, adding needs two sessions, pump alone never adds', JSON.stringify(fbr));
  // on a cut, a flat lift is held, not reset
  const cutT = await p.evaluate(() => { const F = lib().find(e => e.n === 'Wide-Grip Lat Pulldown'), S = (w, r) => ({ w:String(w), r:String(r), done:true }); state.phase = 'cut'; expoCache.key = 'x';
    state.sessions = [4,3,2,1].map(k => ({ id:'c'+k, dayId:'d1', start:Date.now()-k*7*864e5-3600e3, end:Date.now()-k*7*864e5, items:[{ ex:F.id, sets:[S(140,10),S(140,9),S(140,8)] }] }));
    const t = targetFor({ ex:F.id, sets:3, lo:8, hi:12 }, { dayId:'d1', week:3, weeks:6, rir:[1,2] }); state.phase = undefined; return t.flag; });
  ok(cutT === 'cut', 'cutting holds a flat lift instead of resetting', cutT);
  // body-only data is converted when switching units, and a value corrected after a switch is not reverted
  const bu = await p.evaluate(() => { state.units = 'lb'; state.unitOrig = {}; state.sessions = []; state.days = []; state.active = null; state.body.log = { '2026-01-02':{ w:180, waist:34 } };
    const go = () => document.querySelector('[data-act="units"][data-v="kg"]');
    state.tab = 'program'; render(); const btn = go(); if (!btn) return 'no units button'; btn.click(); if (state.units !== 'kg') { go().click(); }
    const kg = { ...state.body.log['2026-01-02'] }; state.body.log['2026-01-02'].w = 79; convertUnits('lb'); state.units = 'lb';
    return { kg, back:state.body.log['2026-01-02'] }; });
  ok(bu.kg && bu.kg.w === 81.6 && bu.kg.waist === 86.4 && bu.back.w === 174.2 && bu.back.waist === 34, 'body-only units convert; corrections stick', JSON.stringify(bu));
  // typos in a weigh-in are caught
  const typo = await p.evaluate(() => { state.units = 'lb'; const k = dkey(Date.now()); state.body.log = {}; for (let i = 1; i < 7; i++) state.body.log[dkey(addDays(Date.now(), -i))] = { w:180 };
    state.tab = 'body'; render(); const save = v => { document.getElementById('bwIn').value = v; document.getElementById('bwSave').click(); return (state.body.log[k] || {}).w; };
    const r = [save('1800'), save('81.6'), save('81.6'), save('181')];
    // typed once, Save tapped twice: the box keeps the number and the second tap stores it
    delete state.body.log[k]; render(); document.getElementById('bwIn').value = '195'; document.getElementById('bwSave').click(); const kept = document.getElementById('bwIn').value; document.getElementById('bwSave').click();
    return [...r, kept, (state.body.log[k] || {}).w]; });
  ok(typo[0] == null && typo[1] == null && typo[2] === 81.6 && typo[3] === 181 && typo[4] === '195' && typo[5] === 195, 'weigh-in typos need a second tap or are refused', JSON.stringify(typo));
  // build week: no 4th set on the day the weight goes up; a 4th set on a same-weight day matches its note
  const bw = await p.evaluate(() => { const F = n => lib().find(e => e.n === n).id, W = 7*864e5, S = (w, r) => ({ w:String(w), r:String(r), done:true, rir:2 }); expoCache.key = 'x'; state.phase = 'maintain'; state.light = null; state.buildOn = true; state.goals.priority = [];
    state.days = [{ id:'d1', name:'U', items:[{ ex:F('Wide-Grip Lat Pulldown'), sets:3, lo:8, hi:12, rest:120 }, { ex:F('Incline Dumbbell Press'), sets:3, lo:8, hi:12, rest:120 }] }];
    state.block = { id:'b', n:2, start:Date.now() - 4.5*W, weeks:6, intro:false, scheme:0 };
    state.sessions = [{ id:'h0', dayId:'d1', start:Date.now()-2*W-3600e3, end:Date.now()-2*W, items:[{ ex:F('Wide-Grip Lat Pulldown'), sets:[S(150,11),S(150,10),S(150,9)] }, { ex:F('Incline Dumbbell Press'), sets:[S(60,10),S(60,9),S(60,9)] }] }, { id:'h1', dayId:'d1', start:Date.now()-W-3600e3, end:Date.now()-W, items:[{ ex:F('Wide-Grip Lat Pulldown'), sets:[S(150,12),S(150,10),S(150,9)] }, { ex:F('Incline Dumbbell Press'), sets:[S(60,10),S(60,10),S(60,9)] }] }];
    startSession(state.days[0], null); const a = state.active.items.map(it => ({ n:it.sets.length, kind:it.target.kind, reps:it.target.reps.join(', '), why:it.target.why || '' })); state.active = null; state.phase = undefined; return a; });
  ok(bw[0].kind === 'up' && bw[0].n === 3, 'no 4th set on a jump day', JSON.stringify(bw));
  ok(bw[1].n === 4 && bw[1].reps.split(', ').length === 4, 'build week still adds a 4th set on a same-weight day', JSON.stringify(bw));
  ok(bw[1].n !== 4 || !/\d+, \d+, \d+, \d+/.test(bw[1].why) || bw[1].why.includes(bw[1].reps), '4th-set note matches headline', JSON.stringify(bw[1]));
  // supersets stay in step: a partner of an exercise that gets a 4th set gets one too, unless it can't take one
  const ssb = await p.evaluate(() => { const F = n => lib().find(e => e.n === n).id, W = 7*864e5, S = (w, r) => ({ w:String(w), r:String(r), done:true, rir:2 }); state.phase = 'maintain'; state.light = null; state.buildOn = true; state.goals.priority = [];
    const PD = F('Wide-Grip Lat Pulldown'), IP = F('Incline Dumbbell Press'), LR = F('Lateral Raise');
    const hist = (pain, extra) => { expoCache.key = 'x'; state.sessions = [{ id:'h0', dayId:'d1', start:Date.now()-2*W-3600e3, end:Date.now()-2*W, items:[{ ex:PD, sets:[S(150,11),S(150,10),S(150,9)] }, { ex:IP, sets:[S(60,10),S(60,9),S(60,9)] }, { ex:LR, sets:[S(20,15),S(20,15),S(20,15)] }] },
      { id:'h1', dayId:'d1', start:Date.now()-W-3600e3, end:Date.now()-W, items:[{ ex:PD, sets:[S(150,12),S(150,10),S(150,9)], ...(pain ? { pain:true } : {}) }, { ex:IP, sets:[S(60,10),S(60,10),S(60,9)] }, { ex:LR, sets:[S(20,15),S(20,15),S(20,15)] }, ...(extra || [])] }]; };
    const run = (links, pain, three) => { hist(pain); state.days = [{ id:'d1', name:'U', items:[PD, IP, ...(three ? [LR] : [])].map((ex, i) => ({ ex, sets:3, lo:8, hi:12, rest:120, ss:links.includes(i) })) }];
      state.block = { id:'b', n:2, start:Date.now() - 4.5*W, weeks:6, intro:false, scheme:0 }; startSession(state.days[0], null);
      const r = state.active.items.map(it => it.sets.length + (it.match ? 'm' : '')).join(','); state.active = null; return r; };
    const out = { pair:run([0]), pain:run([0], true), trio:run([0, 1], false, true), solo:run([]) };
    // a short matching 4th set doesn't end the partner's own build for the block
    const weak = match => { expoCache.key = 'y' + match; state.sessions = [{ id:'h0', dayId:'d1', start:Date.now()-2*W-3600e3, end:Date.now()-2*W, items:[{ ex:IP, sets:[S(60,10),S(60,9),S(60,9)] }] },
      { id:'h1', dayId:'d1', start:Date.now()-W-3600e3, end:Date.now()-W, items:[{ ex:IP, sets:[S(60,10),S(60,10),S(60,9),S(60,5)], extra:true, ...(match ? { match:true } : {}) }] }];
      state.days = [{ id:'d1', name:'U', items:[{ ex:IP, sets:3, lo:8, hi:12, rest:120 }] }]; const ctx = sessionCtx('d1'); return extraOK(state.days[0].items[0], buildSessionItem(state.days[0].items[0], ctx)); };
    out.weakOwn = weak(false); out.weakMatch = weak(true); state.phase = undefined; return out; });
  ok(ssb.solo === '3,4', 'unlinked: only the earning exercise gets a 4th set', JSON.stringify(ssb));
  ok(ssb.pair === '4m,4', 'superset partner gets the 4th set too', JSON.stringify(ssb));
  ok(!/4/.test(ssb.pain.split(',').slice(0, 2).join(',')), 'partner flagged pain: neither gets a 4th set', JSON.stringify(ssb));
  ok(ssb.trio === '4m,4,4m', 'a triset all follows', JSON.stringify(ssb));
  ok(ssb.weakOwn === false && ssb.weakMatch === true, 'a short matching 4th set does not end the partner build', JSON.stringify(ssb));
  // travel: a trip pauses the plan and its hotel workouts don't steer anything at home
  const trv = await p.evaluate(() => { const F = n => lib().find(e => e.n === n).id, W = 7*864e5, D = 864e5, S = (w, r) => ({ w:String(w), r:String(r), done:true, rir:2 });
    const DB = F('Dumbbell Bench Press'), out = {}; state.light = null; state.trips = [];
    const ses = (id, end, w, reps, extra) => ({ id, dayId:'d1', start:end-3600e3, end, items:[{ ex:DB, sets:reps.map(r => S(w, r)) }], ...(extra || {}) });
    const tgt = () => { expoCache.key = Math.random(); const t = targetFor({ ex:DB, sets:3, lo:8, hi:12 }, { dayId:'d1', week:3, weeks:5, intro:false, rir:[1,2] }); return t.w; };
    state.sessions = [ses('a', Date.now()-4*W, 60, [10,9,8]), ses('b', Date.now()-3*W, 60, [11,10,9])]; out.home = tgt();
    state.sessions.push(ses('h', Date.now()-W, 35, [15,15,14], { dayId:'trip:x:2026-01-01', away:{ trip:'x', date:'2026-01-01' } })); out.afterHotel = tgt();
    // up next doesn't move for a hotel day
    state.days = [{ id:'d1', name:'A', items:[{ ex:DB, sets:3, lo:8, hi:12 }] }, { id:'d2', name:'B', items:[{ ex:DB, sets:3, lo:8, hi:12 }] }]; out.upNext = upNextIdx();
    // a trip from a Wednesday to the next Tuesday keeps the block week
    const B = weekOf(Date.now()), monA = B - 7*D + 9*3600e3; state.block = { id:'b', n:1, start:B - 21*D, weeks:6, intro:false, scheme:0 };
    state.sessions = [ses('w1', B - 20*D, 60, [10]), ses('w2', B - 13*D, 60, [10]), ses('mA', monA, 60, [10])];
    out.weekNoTrip = blockInfo().week;
    state.trips = [{ id:'t', from:dkey(B - 5*D), to:dkey(B + D), kit:{ ...KIT_DEF }, plan:[], ...(Date.now() < B + 2*D ? { ended:Date.now() - 1000 } : {}) }];
    out.weekTrip = blockInfo().week; out.weekA = (() => { const T = state.trips; state.trips = []; const real = Date.now; Date.now = () => monA + 3600e3; const w = blockInfo().week; Date.now = real; state.trips = T; return w; })();
    // a hotel workout: same muscles, only the kit, nothing over the dumbbells
    const kit = { ...KIT_DEF, db:35, cable:false, bench:true, adj:false, bar:false, cardio:['treadmill'] };
    const day = { id:'d3', name:'Upper', items:['Barbell Bench Press','Incline Barbell Bench Press','Lat Pulldown','Seated Cable Row','Cable Lateral Raise','Rope Pushdown','Barbell Curl','Back Squat','Leg Extension','Stationary Bike'].map(n => lib().find(e => e.n === n)).filter(Boolean).map(x => ({ ex:x.id, sets:3, lo:8, hi:12 })) };
    const h = hotelItems(day, kit); out.hotelN = h.items.length; out.dayN = day.items.length;
    out.allKit = h.items.every(it => kitOK(exById(it.ex), kit)); out.names = h.items.map(it => exById(it.ex).n);
    const mDay = new Set(day.items.map(it => exById(it.ex).m)), mHot = new Set(h.items.map(it => exById(it.ex).m)); out.covered = [...mDay].every(m => mHot.has(m) || h.miss.includes(m));
    out.cable = hotelItems(day, { ...kit, cable:true }).items.some(it => exById(it.ex).e === 'CA');
    // the dumbbell cap: a 60 lb press is capped at 35 with more reps
    state.sessions = [ses('a', Date.now()-4*W, 60, [10,9,8]), ses('b', Date.now()-3*W, 60, [11,10,9])]; expoCache.key = Math.random();
    const tr = { id:'t2', from:dkey(Date.now()), to:dkey(Date.now() + 3*D), kit:{ ...kit, db:35 }, plan:[] }; state.trips = [tr];
    const q = { date:tr.from, dayId:'d1', name:'A', items:[{ ex:DB, sets:2, lo:8, hi:12, rest:120, ss:false, from:DB }], miss:[] };
    tr.plan = [q]; startSession(tripDayObj(tr, q)); const it = state.active.items[0]; out.cap = { w:it.sets[0].w, hi:it.hi, n:it.sets.length, away:!!state.active.away, tempo:it.tempo || null, lo:it.lo };
    // lighter cut (55 lb): normal reps stay in range, so no tempo is pre-selected and the 12-30 reps rule stands
    state.active = null; tr.kit.db = 55; startSession(tripDayObj(tr, q)); { const i2 = state.active.items[0]; out.cap55 = { hi:i2.hi, tempo:i2.tempo || null }; } state.active = null; tr.kit.db = 35; startSession(tripDayObj(tr, q));
    state.active.items[0].sets.forEach(z => { z.r = '20'; z.done = true; }); tryFinish(true); out.marked = !!tr.plan[0].sid; out.savedAway = !!state.sessions.slice(-1)[0].away;
    // backup round-trip keeps the trip
    out.trips = state.trips.length; state.trips = []; state.sessions = []; state.days = []; state.block = { id:'b0', n:1, start:Date.now(), weeks:6, intro:false, scheme:0 }; state.active = null; summary = null; return out; });
  ok(trv.home === 60 && trv.afterHotel === 60, 'a lighter hotel workout leaves the home target alone', JSON.stringify(trv));
  ok(trv.upNext === 1, 'a hotel workout does not move up next', JSON.stringify(trv));
  ok(trv.weekNoTrip === trv.weekA + 1 && trv.weekTrip === trv.weekA, 'a Wed-to-Tue trip keeps the same block week', JSON.stringify({ a:trv.weekA, no:trv.weekNoTrip, trip:trv.weekTrip }));
  ok(trv.allKit && trv.covered && trv.hotelN === trv.dayN, 'hotel workout uses only the kit and covers the muscles', JSON.stringify(trv.names));
  ok(trv.cable, 'a cable stack brings cable moves back', '');
  ok(trv.cap.w === '35' && trv.cap.n === 2 && trv.cap.away, 'dumbbells capped at the heaviest, 2 hard sets', JSON.stringify(trv.cap));
  ok(trv.cap.tempo && trv.cap.hi === 15 && trv.cap.lo === 8, 'a heavy home lift capped far below starts on a tempo, 8-15 reps', JSON.stringify(trv.cap));
  ok(trv.cap55.hi === 30 && !trv.cap55.tempo, 'a smaller cap keeps 12-30 reps with no tempo', JSON.stringify(trv.cap55));
  ok(trv.marked && trv.savedAway, 'finishing a hotel day ticks it off and saves it as away', JSON.stringify(trv));
  // home targets are identical with or without hotel sessions, whatever happened at the hotel
  const same = await p.evaluate(() => { const F = n => lib().find(e => e.n === n).id, W = 7*864e5, D = 864e5, S = (w, r) => ({ w:String(w), r:String(r), done:true, rir:2 });
    const DB = F('Dumbbell Bench Press'); state.light = null; state.active = null; state.trips = [];
    const ses = (id, end, w, reps, extra, itx) => ({ id, dayId:'d1', start:end-3600e3, end, items:[{ ex:DB, sets:reps.map(r => S(w, r)), ...(itx || {}) }], ...(extra || {}) });
    const away = { dayId:'trip:x:d', away:{ trip:'x', date:'2026-01-01' } };
    const T = () => { expoCache.key = Math.random(); return JSON.stringify(targetFor({ ex:DB, sets:3, lo:8, hi:12 }, { dayId:'d1', week:3, weeks:5, intro:false, rir:[1,2] })); };
    const cases = {
      cap20: [[ses('a', Date.now()-4*W, 60, [10,9,8]), ses('b', Date.now()-3*W, 60, [11,10,9])], [ses('h', Date.now()-W, 35, [25,22], away)]],
      twoDays: [[ses('a', Date.now()-4*W, 60, [10,9,8]), ses('b', Date.now()-3*W, 60, [11,10,9])], [ses('h1', Date.now()-10*D, 35, [20,18], away), ses('h2', Date.now()-5*D, 35, [22,19], away)]],
      stalled: [[0,1,2,3].map(k => ses('s'+k, Date.now()-(6-k)*W, 60, [10,9,8])), [ses('h', Date.now()-W, 35, [30,25], away)]],
      stepBack: [[ses('a', Date.now()-4*W, 60, [10,9,8]), ses('b', Date.now()-3*W, 60, [11,10,9])], [ses('h', Date.now()-W, 35, [6,5,5], away, { back:{ w:30, reps:[10,10,10], why:'yours' }, pain:true })]],
    };
    const out = {}; Object.entries(cases).forEach(([k, [home, hotel]]) => { state.sessions = home; const a = T(); state.sessions = home.concat(hotel).sort((x, y) => x.end - y.end); const b = T(); out[k] = a === b ? 'same' : a + ' vs ' + b; });
    // a blank workout on a trip doesn't tick off the hotel day; no dumbbells means no dumbbell moves
    const tr = { id:'tm', from:'2026-12-01', to:'2026-12-03', kit:{ ...KIT_DEF }, plan:[{ date:'2026-12-01', dayId:'d1', name:'A', items:[], miss:[] }] }; state.trips = [tr];
    tripMark({ id:'blank', away:{ trip:'tm', date:'2026-12-01' } }); out.blankTicks = !!tr.plan[0].sid;
    const day = { items:['Barbell Bench Press','Lat Pulldown','Barbell Curl','Back Squat','Stationary Bike'].map(n => ({ ex:F(n), sets:3, lo:8, hi:12, ...(n === 'Stationary Bike' ? { lo:1200, hi:1800 } : {}) })) };
    const bw = hotelItems(day, { ...KIT_DEF, db:0, cable:false, cardio:['treadmill'] }); out.bwDB = bw.items.some(it => exById(it.ex).e === 'DB'); out.bwMiss = bw.miss;
    const ti = hotelItems(day, { ...KIT_DEF, cardio:['treadmill'] }).items.find(it => exById(it.ex).m === 'Cardio'); out.timed = ti ? [ti.lo, ti.hi, exById(ti.ex).n] : null;
    const dup = hotelItems({ items:['Dumbbell Bench Press','Barbell Bench Press','Machine Chest Press'].map(n => ({ ex:F(n), sets:3, lo:8, hi:12 })) }, { ...KIT_DEF }).items.map(it => it.ex); out.dupFree = new Set(dup).size === dup.length;
    state.trips = []; state.sessions = []; return out; });
  ok(Object.values({ a:same.cap20, b:same.twoDays, c:same.stalled, d:same.stepBack }).every(v => v === 'same'), 'home targets ignore hotel sessions entirely', JSON.stringify(same));
  ok(!same.blankTicks, 'a blank workout on a trip does not tick off a hotel day', '');
  ok(!same.bwDB, 'no dumbbells: no dumbbell moves', JSON.stringify(same.bwMiss));
  ok(same.timed && same.timed[0] === 1200 && same.timed[1] === 1800, 'a cardio stand-in keeps the duration', JSON.stringify(same.timed));
  ok(same.dupFree, 'no exercise twice in a hotel workout', '');
  // tempo sets: read only by lastTempo, never by targets, last time, stalls, PRs or e1RM
  const tpt = await p.evaluate(() => { const F = n => lib().find(e => e.n === n).id, W = 7*864e5, DB = F('Dumbbell Bench Press'), S = (w, r, x) => ({ w:String(w), r:String(r), done:true, rir:2, ...(x || {}) });
    state.active = null; state.trips = [];
    const mk = (id, end, sets, extra) => ({ id, dayId:'d1', start:end-3600e3, end, items:[{ ex:DB, sets }], ...(extra || {}) });
    const away = { trip:'x', date:'2026-01-01' }, P2 = { p:2, n:0 };
    const home = [mk('a', Date.now()-4*W, [S(60,10), S(60,9), S(60,8)]), mk('b', Date.now()-3*W, [S(60,11), S(60,10), S(60,9)])], T = () => { expoCache.key = Math.random(); return JSON.stringify(targetFor({ ex:DB, sets:3, lo:8, hi:12 }, { dayId:'d1', week:3, weeks:5, intro:false, rir:[1,2] })); };
    const out = {}; state.sessions = home; const base = T(); out.gate = tempoGate(exById(DB), 35); out.gateOff = tempoGate(exById(DB), 80);
    const hot = mk('h', Date.now()-W, [S(50,18,{ tp:P2 }), S(50,17,{ tp:P2 }), S(50,16,{ tp:P2 })], { away });
    state.sessions = home.concat(hot); out.homeSame = T() === base;
    state.active = { away:{ trip:'x' }, items:[] }; expoCache.key = Math.random();
    out.lastIsHome = lastPerf(DB).at === home[1].end; out.hotelHist = prHistory(DB, null, true).n; out.expoN = exposuresRaw(DB).length;
    out.chart = exHistory(DB).pts.every(q => !q.sets.some(z => z.tp) || q.best === 0);
    out.lt = lastTempo(DB, P2) && lastTempo(DB, P2).sets.length; out.adv = tempoAdvice(DB).pz; out.advNote = !!tempoAdvice(DB).note;
    state.sessions = home.concat(mk('h', Date.now()-W, [S(50,6,{ tp:P2 }), S(50,6,{ tp:P2 })], { away })); out.advLow = tempoAdvice(DB).pz;
    state.active = null; state.sessions = []; return out; });
  ok(tpt.gate > 15 && tpt.gateOff === 0, 'tempo is suggested only when home numbers say 15+ reps at the hotel weight', JSON.stringify(tpt));
  ok(tpt.homeSame && tpt.lastIsHome && tpt.hotelHist === 0 && tpt.expoN === 2 && tpt.chart, 'tempo sets stay out of targets, last time, PRs and the e1RM chart', JSON.stringify(tpt));
  ok(tpt.lt === 3 && tpt.adv === 3 && tpt.advNote && tpt.advLow === 1, 'next tempo day: over 15 reps adds a second, under 8 shortens it', JSON.stringify(tpt));
  // tempo survives a reload or backup, no target is safe, and Normal never brings back a stale weight
  const tpr = await p.evaluate(() => { const F = n => lib().find(e => e.n === n).id, DB = F('Dumbbell Shoulder Press'), out = {};
    const it = { ex:DB, lo:8, hi:12, sets:[{ w:'35', r:'', done:false }, { w:'35', r:'12', done:true, tp:{ p:2, n:3 } }], target:{ w:'35', reps:['8','8'], kind:'same', why:'x' } };
    applyTempo(it, { p:2, n:3 }); const keep = JSON.parse(JSON.stringify({ active:{ items:[it] }, sessions:[{ items:[{ ex:DB, sets:[{ w:'35', r:'12', done:true, tp:{ p:2, n:3 } }] }] }] })); cleanState(keep);
    const k = keep.active.items[0]; out.kept = !!(k.tempo && k.tempo.p === 2 && k.pre && k.sessions === undefined) && keep.sessions[0].items[0].sets[0].tp.n === 3 && k.sets[1].tp.p === 2;
    const bad = JSON.parse(JSON.stringify({ active:{ items:[{ ex:DB, sets:[{ w:'1', r:'1', tp:'x' }, { w:'1', r:'1', tp:{ p:99, n:'z' } }], tempo:{ p:'q' }, pre:{ lo:1 } }] }, sessions:[] })); cleanState(bad);
    const b0 = bad.active.items[0]; out.bad = !b0.sets[0].tp && b0.sets[1].tp.p === 5 && b0.sets[1].tp.n === 0 && !b0.tempo && !b0.pre;
    const nt = { ex:DB, lo:8, hi:12, sets:[{ w:'', r:'' }] }; applyTempo(nt, { p:2, n:0 }); out.noTgt = !/undefined/.test(targetLine(nt, exById(DB))) && !!nt.tempo; applyTempo(nt, null); out.noTgtBack = !nt.tempo && !nt.pre;
    const st = { ex:DB, lo:12, hi:30, sets:[{ w:'35', r:'' }], target:{ w:'35', reps:[''], kind:'same', why:'Hotel' } }; applyTempo(st, { p:0, n:3 }); st.target.w = '40'; st.sets[0].w = '40'; applyTempo(st, null); out.noStale = st.target.w === '40' && st.hi === 30 && st.target.why === 'Hotel';
    return out; });
  ok(tpr.kept && tpr.bad, 'tempo on sets and items survives a reload or backup; bad values are cleaned', JSON.stringify(tpr));
  ok(tpr.noTgt && tpr.noTgtBack && tpr.noStale, 'a tempo chip is safe with no target and Normal never restores a stale weight', JSON.stringify(tpr));
  // records stay apart: 3x25 on light hotel dumbbells can't hide a home best day, and a hotel set earns no badge against home history
  const rec = await p.evaluate(() => { const F = n => lib().find(e => e.n === n).id, W = 7*864e5, DB = F('Dumbbell Bench Press'), S = (w, r) => ({ w:String(w), r:String(r), done:true });
    state.active = null; state.trips = [];
    const mk = (id, end, w, reps, extra) => ({ id, dayId:'d1', start:end-3600e3, end, items:[{ ex:DB, sets:reps.map(r => S(w, r)) }], ...(extra || {}) });
    state.sessions = [mk('a', Date.now()-3*W, 60, [8,8,8]), mk('h', Date.now()-W, 35, [25,25,25], { away:{ trip:'x', date:'2026-01-01' } })];
    const homeNew = [{ ex:DB, sets:[S(60,9), S(60,8), S(60,8)] }], hotelNew = [{ ex:DB, sets:[S(35,30), S(35,28), S(35,26)] }];
    const out = { home:sessionPRs(homeNew, undefined, false).prs.length, hotel:sessionPRs(hotelNew, undefined, true).prs.length, hotelVsHome:sessionPRs(hotelNew, undefined, false).prs.length };
    state.sessions = [mk('h', Date.now()-W, 35, [25,25,25], { away:{ trip:'x', date:'2026-01-01' } })]; out.noHomeHist = prHistory(DB, null, false).n;
    state.sessions = []; return out; });
  ok(rec.home === 1, 'a home record still fires after a hotel 3x25', JSON.stringify(rec));
  ok(rec.hotel === 1 && rec.noHomeHist === 0, 'hotel sets only count against hotel history, never home', JSON.stringify(rec));
  // an unfinished week stays open through the first home week back; a finished one doesn't
  const rw = await p.evaluate(() => { const F = n => lib().find(e => e.n === n).id, D = 864e5, real = Date.now, DB = F('Dumbbell Bench Press');
    const B = weekOf(real()), A = B - 7*D, ses = (id, end, extra) => ({ id, dayId:'d1', dayName:'A', start:end - 3600e3, end, items:[{ ex:DB, sets:[{ w:'60', r:'10', done:true }] }], ...(extra || {}) });
    state.days = ['d1','d2','d3'].map(id => ({ id, name:id, items:[{ ex:DB, sets:3, lo:8, hi:12 }] })); state.block = { id:'b', n:1, start:A - 14*D, weeks:6, intro:false, scheme:0 };
    const at = (t, f) => { Date.now = () => t; try { return f(); } finally { Date.now = real; } };
    const run = doneBefore => { const pre = [ses('w1', A - 13*D + 9*3600e3), ses('w2', A - 6*D + 9*3600e3)].concat([0,1,2].slice(0, doneBefore).map(k => ses('a'+k, A + k*D/2 + 9*3600e3)));
      const tr = { id:'t', from:dkey(A + 2*D), to:dkey(A + 6*D), kit:{ ...KIT_DEF }, plan:[] }; state.trips = [tr]; state.sessions = pre.slice();
      const panel = at(A + 4*D, () => tripPickUp(tr)), mon = B + 10*3600e3;
      const before = at(mon, () => { const I = blockInfo(); return [I.week, I.done]; });
      state.sessions.push(ses('back', mon - 3600e3)); const after = at(mon, () => { const I = blockInfo(); return [I.week, I.done]; });
      state.trips = []; const noTrip = at(mon, () => blockInfo().week); return { panel, before, after, noTrip }; };
    const o = { one:run(1), three:run(3) }; state.sessions = []; state.days = []; return o; });
  ok(rw.one.before[0] === 3 && rw.one.after[0] === 3 && rw.one.after[1] === 2 && rw.one.panel === 3 && rw.one.noTrip === 4, '1 of 3 done: Monday back continues that week', JSON.stringify(rw.one));
  ok(rw.three.before[0] === 4 && rw.three.after[0] === 4 && rw.three.panel === 4, '3 of 3 done: Monday back is the next week', JSON.stringify(rw.three));
  // usual set count; "find out on the day" builds without cables until you say there are some
  const cab = await p.evaluate(() => { const F = n => lib().find(e => e.n === n).id;
    const day = { id:'dc', name:'Pull', items:['Lat Pulldown','Cable Curl','Dumbbell Row'].map((n, i) => ({ ex:F(n), sets:i === 2 ? 4 : 3, lo:8, hi:12 })) };
    const ask = hotelItems(day, { ...KIT_DEF, cable:'ask' }), yes = hotelItems(day, { ...KIT_DEF, cable:true });
    return { sets:ask.items.map(it => it.sets), askCA:ask.items.some(it => exById(it.ex).e === 'CA'), yesCA:yes.items.some(it => exById(it.ex).e === 'CA') }; });
  ok(cab.sets.join() === '3,3,4', 'hotel days keep your usual set count', JSON.stringify(cab));
  ok(!cab.askCA && cab.yesCA, 'cables only once you say there are some', JSON.stringify(cab));
  const trb = await p.evaluate(async () => { state.trips = [{ id:'z', from:'2026-12-01', to:'2026-12-07', kit:{ ...KIT_DEF }, plan:[{ date:'2026-12-02', dayId:'d1', name:'A', items:[], miss:[] }] }];
    const raw = JSON.stringify(state); state.trips = []; await restoreFrom(raw, 'train'); const n = (state.trips || []).length, k = state.trips[0] && state.trips[0].kit.db; state.trips = []; return { n, k }; });
  ok(trb.n === 1 && trb.k === 35, 'a backup keeps the trip', JSON.stringify(trb));
  // weight advice: stale logs are flagged, a typo doesn't flip the advice, a clearly fast cut is still called out
  const wa = await p.evaluate(() => { state.units = 'lb'; state.phase = 'cut'; const set = (f, from = 0) => { state.body.log = {}; for (let d = from; d < 28; d++) state.body.log[dkey(addDays(Date.now(), -d))] = { w:f(d) }; };
    const zig = d => (d % 2 ? .6 : -.6);
    set(d => 180 * (1 + .0075 * d / 7) + zig(d), 8); const stale = weightAdvice().txt;
    set(d => 180 * (1 + .0075 * d / 7) + zig(d)); state.body.log[dkey(addDays(Date.now(), -1))].w = 1800; const typo = weightAdvice().txt;
    set(d => 180 * (1 + .02 * d / 7) + zig(d)); const fast = weightAdvice().txt; state.phase = undefined; state.body.log = {}; return { stale, typo, fast }; });
  ok(/days ago/.test(wa.stale) && /On target/.test(wa.typo) && /calories more/.test(wa.fast), 'weight advice: stale, outlier, fast cut', JSON.stringify(wa));
  // a backup with wrong-typed fields can't break the app
  const badRestore = await p.evaluate(async () => { const n0 = state.sessions.length;
    const r = await restoreFrom(JSON.stringify({ days:[], sessions:[], body:'oops', goals:7, cardio:{ log:'x' } }), 'program');
    let drew = true; try{ drawPage(); }catch(e){ drew = false; } return { r, drew, body:typeof state.body, rescue:!!document.getElementById('rzSave') }; });
  ok(badRestore.drew && badRestore.body === 'object' && !badRestore.rescue, 'bad-typed backup is cleaned or refused', JSON.stringify(badRestore));
  // fuel check and "ran out of gas": scoring, the old-check-in rule, the stall excuse, cleanup and the one-tap flows
  const fuelT = await p.evaluate(() => { const base = { sleep:'730-815', sore:'2', energy:'3' }, mid = { sleep:'6-645', sore:'2', energy:'3' };
    return { old:[readyScore(base), readyLevel(base)], oldLv:readyLevel({ level:'rough' }), noFedMid:[readyScore(mid), readyLevel(mid)], fastMid:[readyScore({ ...mid, fed:'fasted' }), readyLevel({ ...mid, fed:'fasted' })],
      ateMid:readyLevel({ ...mid, fed:'1-3' }), only:[readyScore({ fed:'fasted' }), readyLevel({ fed:'fasted' }), readyScore({ fed:'lt1' }), readyLevel({ fed:'lt1' }), readyScore({})],
      junk:readyScore({ ...base, fed:'toString' }), noFed:readyScore({ ...mid, fed:'3+' }, true), fo:[fuelOnly({ fed:'3+' }), fuelOnly({ ...base, fed:'3+' }), fuelOnly({ level:'off' })] }; });
  ok(fuelT.old.join() === '1,normal' && fuelT.oldLv === 'rough' && fuelT.noFedMid.join() === '-1,normal' && fuelT.fastMid.join() === '-1,normal' && fuelT.ateMid === 'normal'
    && fuelT.only.join() === '0,normal,0,normal,0' && fuelT.junk === 1 && fuelT.noFed === -1 && fuelT.fo.join() === 'true,false,false',
    'fuel: unanswered or older check-ins score as before, fuel never changes the score (so never the weights), a fuel-only check-in scores without NaN, fatigue can leave fuel out', JSON.stringify(fuelT));
  const gasH = await p.evaluate(() => { const old = JSON.stringify(state), PD = 'Wide-Grip Lat Pulldown', H = Array(4).fill({ s:[[140,10],[140,9],[140,8]] });
    const tpl = { ex:lib().find(e => e.n === PD).id, sets:3, lo:8, hi:12 }, ctx = { dayId:'d1', week:3, weeks:5, intro:false, rir:[1,2] };
    const flat = __T(PD, H), run = g => { state.sessions[3].gas = g; expoCache.key = ''; const t = targetFor(tpl, ctx), h = exposures(tpl.ex)[3]; return { flag:t.flag || null, bad:h.bad, light:h.light }; };
    const r = { flat:flat.flag, late:run('late'), early:run('early'), no:run('no') };
    // a gas-out that still set a record keeps its PR and its progress
    state.sessions[3].items[0].sets[0] = { w:'150', r:'10', done:true }; r.imp = run('late'); r.improved = exposures(tpl.ex)[3].improved;
    state = JSON.parse(old); expoCache.key = ''; return r; });
  ok(gasH.flat === 'reset' && gasH.late.bad && !gasH.late.light && gasH.late.flag !== 'reset' && gasH.early.bad && gasH.early.flag !== 'reset' && !gasH.no.bad && gasH.no.flag === 'reset' && gasH.improved,
    'ran out of gas: excuses the day from the stall read, is not a light day, and a record that day still counts', JSON.stringify(gasH));
  const gasHalf = await p.evaluate(() => { const L = { gas:'late' }, E = { gas:'early' }, N = { gas:'no' };
    return [gasHit(L, 0, 4), gasHit(L, 1, 4), gasHit(L, 2, 4), gasHit(L, 3, 4), gasHit(L, 0, 1), gasHit(L, 1, 5), gasHit(L, 2, 5), gasHit(E, 0, 4), gasHit(N, 3, 4), gasHit({}, 3, 4)].join(); });
  ok(gasHalf === 'false,false,true,true,true,false,true,true,false,false',
    'ran out of gas near the end excuses only the back half of the workout; early on excuses all of it', gasHalf);
  const fastT = await p.evaluate(() => { const old = JSON.stringify(state), r = {}, PD = lib().find(e => e.n === 'Wide-Grip Lat Pulldown').id, R = lib().find(e => e.n === 'Barbell Row').id;
    const W = it => it.sets.filter(q => q.tag !== 'W'), go = fed => { state.active = null; summary = null; startSession(state.days[0], { fed, level:'normal' }); return state.active; };
    // do the first n working sets of each exercise, then finish
    const finish = (a, n) => { a.items.forEach(it => W(it).forEach((q, k) => { if (k < n[a.items.indexOf(it)]){ q.w = '100'; q.r = '10'; q.done = true; } })); finishSession(); expoCache.key = ''; return state.sessions[state.sessions.length - 1]; };
    state.trips = []; state.sessions = []; state.active = null; summary = null; ready = null;
    state.days = [{ id:'dF', name:'Pull', items:[{ ex:PD, sets:4, lo:8, hi:12, rest:90 }, { ex:R, sets:3, lo:6, hi:10, rest:120 }] }];
    let a = go('fasted'); r.opt = a.items.map(it => it.optN || 0); r.label = !!document.getElementById('opt-0') && !document.getElementById('opt-1');
    // 1) set 4 left unchecked
    let sv = finish(a, [3, 3]); r.skip = sv.items.map(it => [!!it.optSkip, 'optN' in it]); r.bad = exposures(PD).slice(-1)[0].bad; r.badR = exposures(R).slice(-1)[0].bad;
    // 2) "Remove last set" before finishing: still 3 of the planned 4
    a = go('fasted'); W(a.items[0]); a.items[0].sets.pop(); render(); r.labelGone = !document.getElementById('opt-0'); sv = finish(a, [3, 3]); r.removed = !!sv.items[0].optSkip;
    // 3) "+ Add set": the 4 planned sets done, set 5 left: not a skip, and the label stays on set 4
    a = go('fasted'); const l = a.items[0].sets[a.items[0].sets.length - 1]; a.items[0].sets.push({ w:l.w, r:l.r, done:false }); render();
    r.labelOn4 = (document.getElementById('opt-0') || {}).previousElementSibling === document.getElementById('ck-0-' + (a.items[0].sets.length - 2)); sv = finish(a, [4, 3]); r.added = !!sv.items[0].optSkip;
    // fed: nothing optional
    r.fed = go('1-3').items.some(it => it.optN); state.active = null;
    // the gates: a fed day asks for build and feedback extras, a fasted day never does
    const bc = buildCount, xo = extraOK, mc = muscleCall; let calls = [];
    buildCount = () => { calls.push('bc'); return 0; }; extraOK = () => { calls.push('xo'); return false; }; muscleCall = () => ({ call:'more', why:'t' });
    try{ const A = { items:state.days[0].items.map(it => buildSessionItem(it, { week:3, weeks:6, rir:[1,2] })) };
      addBuildSets(A, state.days[0], {}); applyFeedback(A, state.days[0], { rir:[1,2] }); r.fedCalls = calls.join(); calls = [];
      addBuildSets(A, state.days[0], { fasted:true }); applyFeedback(A, state.days[0], { rir:[1,2], fasted:true }); r.fastCalls = calls.join(); }
    finally{ buildCount = bc; extraOK = xo; muscleCall = mc; }
    const c = { sessions:[{ id:'x', items:[{ ex:PD, optSkip:'yes', optN:'4', sets:[] }, { ex:PD, optSkip:true, optN:4, sets:[] }] }] }; cleanState(c);
    r.clean = c.sessions[0].items.map(it => ['optSkip' in it, 'optN' in it].join('/')).join();
    state = JSON.parse(old); expoCache.key = ''; summary = null; render(); return r; });
  ok(fastT.opt.join() === '4,0' && fastT.label && JSON.stringify(fastT.skip) === '[[true,false],[false,false]]' && fastT.bad && !fastT.badR && fastT.labelGone && fastT.removed
    && fastT.labelOn4 && !fastT.added && !fastT.fed && /bc/.test(fastT.fedCalls) && /xo/.test(fastT.fedCalls) && fastT.fastCalls === '' && fastT.clean === 'false/false,true/true',
    'fasted: the 4th planned set is optional (by planned count, so Remove or Add set can\'t move it), skipping it is excused, no extra sets are tried; fed days unchanged; junk cleaned', JSON.stringify(fastT));
  const gasCache = await p.evaluate(() => { const old = JSON.stringify(state), PD = lib().find(e => e.n === 'Wide-Grip Lat Pulldown').id, D = 864e5, now = Date.now();
    const mk = (k, w, reps) => ({ id:'g' + k, dayId:'d1', dayName:'Pull', start:now - (5 - k)*3*D - 3e6, end:now - (5 - k)*3*D, items:[{ ex:PD, sets:reps.map(x => ({ w:String(w), r:String(x), done:true })) }] });
    state.trips = []; state.sessions = [mk(0,140,[10,9,8]), mk(1,140,[11,10,9]), mk(2,140,[10,9,8]), mk(3,140,[10,9,8]), mk(4,140,[10,9,8])];
    const tpl = { ex:PD, sets:3, lo:8, hi:12 }, ctx = { dayId:'d1', week:3, weeks:6, intro:false, rir:[1,2] };
    const before = targetFor(tpl, ctx).flag || null; gasSet(state.sessions[4].id, 'early'); const after = targetFor(tpl, ctx).flag || null;
    state = JSON.parse(old); expoCache.key = ''; summary = null; render(); return { before, after }; });
  ok(gasCache.before === 'reset' && gasCache.after !== 'reset', 'a gas answer given after the workout reaches the next target without a reload', JSON.stringify(gasCache));
  const dlT = await p.evaluate(() => { const old = JSON.stringify(state), id = lib().find(e => e.n === 'Hack Squat').id, D = 864e5, now = Date.now(), r = {};
    const mk = (daysAgo, w, reps) => ({ id:'q'+daysAgo, dayId:'dL', dayName:'Legs', start:now-daysAgo*D-3e6, end:now-daysAgo*D, items:[{ ex:id, sets:reps.map(x => ({ w:String(w), r:String(x), done:true })) }] });
    const next = () => { expoCache.key = ''; const t = targetFor({ ex:id, sets:3, lo:8, hi:12 }, { dayId:'dL', week:2, weeks:6, intro:false, rir:[2,3] }); return t.w + ' x ' + t.reps.join(','); };
    const doIt = () => { startSession(state.days[0]); const w = state.active.items[0].target.w; state.active.items[0].sets.forEach(q => { q.w = String(w); q.r = '10'; q.done = true; }); finishSession(); summary = null; return state.sessions.at(-1); };
    const hist = () => [mk(21,140,[10,8,8]), mk(14,140,[10,8,7]), mk(7,140,[9,7,7])];
    state.trips = []; state.base = {}; state.blocks = []; state.days = [{ id:'dL', name:'Legs', items:[{ ex:id, sets:3, lo:8, hi:12, rest:120 }] }];
    // learning week of a new block: saved as intro, and next week reads the workout before it
    state.light = null; state.sessions = hist(); state.block = { id:'B2', n:2, start:now - 2*D, weeks:6, intro:true, scheme:0 };
    r.intro = !!doIt().intro; r.introNext = next();
    // a brand-new exercise's learning-week numbers still count
    const nid = lib().find(e => e.n === 'Leg Extension').id; state.days[0].items = [{ ex:nid, sets:3, lo:10, hi:15, rest:90 }]; doIt(); expoCache.key = ''; r.newLight = exposures(nid).at(-1).light;
    state.days[0].items = [{ ex:id, sets:3, lo:8, hi:12, rest:120 }];
    // lighter week, in an ordinary block week
    state.sessions = hist(); state.block = { id:'B3', n:3, start:now - 30*D, weeks:6, intro:false, scheme:0 }; state.light = { start:now - 1000, until:now + 7*D };
    r.light = !!doIt().light; state.light = null; r.lightNext = next();
    // backfill: workouts saved without the mark get it back on load
    const sv = state.sessions.at(-1); delete sv.light; state.light = { start:now - 1000, until:now + 7*D }; delete state.dlFix; migrate(); r.back = !!sv.light && state.dlFix === 1;
    state.light = null; state.sessions = hist(); state.block = { id:'B4', n:4, start:now - 2*D, weeks:6, intro:true, scheme:0 }; state.sessions.push(mk(0.5,125,[10,10,10])); delete state.dlFix; migrate(); r.backIntro = !!state.sessions.at(-1).intro && !state.sessions[2].intro;
    // runs once: a later load doesn't add marks again
    const last = state.sessions.at(-1); delete last.intro; migrate(); r.once = !last.intro;
    // an extended block ("1 more week") is skipped
    state.sessions = hist(); state.sessions.push(mk(0.5,125,[10,10,10])); state.block.ext = 1; delete state.dlFix; migrate(); r.ext = !state.sessions.at(-1).intro; delete state.block.ext;
    // a lift back after 10 weeks: its learning week is the fresh start
    state.sessions = [mk(80,140,[10,8,8]), mk(70,140,[9,7,7])]; state.block = { id:'B5', n:5, start:now - 2*D, weeks:6, intro:true, scheme:0 }; delete state.dlFix;
    doIt(); expoCache.key = ''; r.gap = exposures(id).at(-1).light; r.gapNext = next();
    // mid-block easier week, real flow: 4 earlier weeks in an 8-week block, so this is week 5
    state.sessions = [mk(28,130,[10,9,8]), mk(21,135,[10,9,8]), mk(14,140,[10,8,8]), mk(7,140,[10,8,7])]; state.block = { id:'B6', n:6, start:now - 30*D, weeks:8, intro:false, scheme:0 };
    r.easyWk = blockInfo().week === easyWeekOf(8); r.easy = !!doIt().easy; r.easyNext = next();
    const c = { dlFix:'x', sessions:[{ id:'z', light:'yes', easy:true, intro:1, items:[] }] }; cleanState(c); r.cleanFix = 'dlFix' in c; r.clean = ['light','easy','intro'].map(k => k in c.sessions[0]).join();
    state = JSON.parse(old); expoCache.key = ''; summary = null; render(); return r; });
  ok(dlT.intro && dlT.introNext === '140 x 10,8,8' && dlT.newLight === false && dlT.light && dlT.lightNext === '140 x 10,8,8' && dlT.back && dlT.backIntro && dlT.clean === 'false,true,false' && dlT.once && dlT.ext && dlT.gap === false && /^1[23]\d x/.test(dlT.gapNext) && dlT.easyWk && dlT.easy && dlT.easyNext === '140 x 11,9,8' && !dlT.cleanFix,
    'easier weeks: learning and lighter weeks are saved as such, the next target reads the workout before them, new exercises keep their learning week, older saves are backfilled', JSON.stringify(dlT));
  const dlStall = await p.evaluate(() => { const old = JSON.stringify(state), id = lib().find(e => e.n === 'Hack Squat').id, D = 864e5, now = Date.now(), r = {};
    const mk = (daysAgo, w, reps, x) => ({ id:'f'+daysAgo, dayId:'dL', dayName:'Legs', start:now-daysAgo*D-3e6, end:now-daysAgo*D, ...(x || {}), items:[{ ex:id, sets:reps.map(q => ({ w:String(w), r:String(q), done:true })) }] });
    const T = () => { expoCache.key = ''; const t = targetFor({ ex:id, sets:3, lo:8, hi:12 }, { dayId:'dL', week:3, weeks:6, intro:false, rir:[1,2] }); return t.flag || t.kind; };
    state.trips = []; state.base = {}; const flat = [mk(40,140,[10,8,8]), mk(33,140,[9,7,7]), mk(26,140,[9,7,7]), mk(19,140,[9,7,7])];
    state.sessions = flat; r.noDeload = T();
    state.sessions = [...flat, mk(12,125,[10,10,10], { intro:true })]; r.firstBack = T();
    state.sessions = [...flat, mk(12,125,[10,10,10], { light:true }), mk(9,140,[9,7,7]), mk(6,140,[9,7,7])]; r.twoBack = T();
    state.sessions.push(mk(3,140,[9,7,7])); r.threeBack = T();
    // after a 10% reset and flat workouts, a deload: the first workout back isn't told to swap the exercise
    const rs = (daysAgo, w, reps) => { const x = mk(daysAgo, w, reps); x.items[0].target = { w, reps, kind:'down', flag:'reset' }; return x; };
    const rec = [mk(60,140,[10,9,8]), mk(53,140,[9,8,7]), mk(46,140,[9,8,7]), mk(39,140,[9,8,7]), rs(32,125,[11,10,9]), mk(25,125,[11,10,9]), mk(18,125,[11,10,9]), mk(14,125,[11,10,9])];
    state.sessions = rec; r.recNoDeload = T();
    state.sessions = [...rec.slice(0, -1), mk(11,115,[10,10,10], { light:true }), mk(4,125,[11,10,9])]; r.recBack = T();
    // the block review's "stuck" read restarts the same way
    state.block = { id:'BS', n:1, start:now - 45*D, weeks:8, intro:false, scheme:0 }; state.days = [{ id:'dL', name:'Legs', items:[{ ex:id, sets:3, lo:8, hi:12 }] }];
    state.sessions = [...flat, mk(12,125,[10,10,10], { easy:true }), mk(9,140,[9,7,7])]; expoCache.key = ''; const rb = analyzeBlock(state.block).ex.find(x => x.id === id); r.stuckAfter = rb ? rb.stuck : null;
    state = JSON.parse(old); expoCache.key = ''; render(); return r; });
  ok(dlStall.noDeload === 'reset' && ['same','up'].includes(dlStall.firstBack) && ['same','up'].includes(dlStall.twoBack) && dlStall.recNoDeload === 'swap' && ['same','up'].includes(dlStall.recBack) && dlStall.threeBack === 'reset' && dlStall.stuckAfter === false,
    'a deload restarts the stall count: no 10% cut on the first workouts back, but 3 flat workouts after it still call a stall', JSON.stringify(dlStall));
  const ssEnd = await p.evaluate(() => { const old = JSON.stringify(state), L = lib(), F = n => L.find(e => e.n === n), hip = F('Machine Hip Thrust'), calf = F('Single-Leg Calf Raise'), r = {};
    const iso = L.filter(e => klass(e) === 'iso' && !LOWER.has(e.m) && e.t !== 'time').slice(0, 2);
    r.legs = ssRoundRest({ x:hip, rest:90 }, { x:calf, rest:90 }); r.arms = ssRoundRest({ x:iso[0], rest:75 }, { x:iso[1], rest:75 });
    const next = L.find(e => e.m === 'Hamstrings' && klass(e) === 'iso') || L.find(e => e.m === 'Hamstrings');
    state.askReady = false; state.trips = []; state.sessions = []; summary = null; ready = null; state.timer = null;
    state.days = [{ id:'dS', name:'Legs', items:[{ ex:hip.id, sets:4, lo:8, hi:12, rest:90, ss:true }, { ex:calf.id, sets:3, lo:10, hi:15, rest:90 }, { ex:next.id, sets:3, lo:8, hi:12, rest:90 }] }];
    startSession(state.days[0]); const a = state.active; a.items.forEach(it => it.sets.forEach(q => { q.w = '50'; q.r = '10'; q.rl = '10'; q.rr = '10'; }));
    const tap = (x, k) => { document.getElementById(`ck-${x}-${k}`).click(); return state.timer ? [state.timer.total, state.timer.note || ''] : null; };
    tap(0, 0); r.round = tap(1, 0); tap(0, 1); tap(1, 1); tap(0, 2); tap(1, 2); r.end = tap(0, 3);   // the first exercise finishes the superset
    // the time estimate gives the same full rest after a superset
    const E = (ss) => estTime([{ x:hip, sets:3, rest:90, ss }, { x:calf, sets:3, rest:90 }, { x:next, sets:3, rest:90 }], true);
    r.estSS = E(true); r.trSec = transitionRest([{ x:hip, rest:90 }, { x:calf, rest:90 }], { x:next, rest:90 }).sec;
    { const tr0 = transitionRest; transitionRest = (f, t) => f.length > 1 ? { sec:90, why:'' } : tr0(f, t); try{ r.est90 = E(true); } finally{ transitionRest = tr0; } }
    state = JSON.parse(old); summary = null; state.timer = null; render(); return r; });
  ok(ssEnd.legs === 60 && ssEnd.arms === 30 && ssEnd.round[0] === 60 && /calves rest ~2:05/.test(ssEnd.round[1]) && ssEnd.end[0] === 90 && /full rest after superset/.test(ssEnd.end[1]) && ssEnd.trSec < 90 && ssEnd.estSS === ssEnd.est90,
    'supersets: 60 s round floor for a compound or leg pair (30 s otherwise), a labeled round timer, and a full rest once the superset is done', JSON.stringify(ssEnd));
  const effT = await p.evaluate(() => [effortNote(3.0, [3, 4]), effortNote(4.0, [1, 2]), effortNote(2.5, [0, 1]), effortNote(1.0, [3, 4]), effortNote(2.0, null), effortNote(3.8, [3, 4])]);
  ok(/Right on plan.*aim 3–4/.test(effT[0]) && /Easier than planned.*aim 1–2/.test(effT[1]) && /Easier than planned.*aim 0–1/.test(effT[2]) && /Harder than planned/.test(effT[3]) && /usual range/.test(effT[4]) && /Right on plan/.test(effT[5]),
    'effort line: judged against the reps in reserve the workout was planned at, not one fixed rule', JSON.stringify(effT));
  const effUI = await p.evaluate(() => { const old = JSON.stringify(state), id = lib().find(e => e.n === 'Wide-Grip Lat Pulldown').id;
    state.askReady = false; state.trips = []; state.sessions = []; summary = null; ready = null; state.light = null; state.days = [{ id:'dE', name:'Pull', items:[{ ex:id, sets:2, lo:8, hi:12, rest:90 }] }];
    state.block = { id:'BE', n:1, start:Date.now() - 1000, weeks:6, intro:true, scheme:0 }; startSession(state.days[0]);
    state.active.items[0].sets.forEach(q => { q.w = '100'; q.r = '10'; q.rir = 3; q.done = true; }); finishSession();
    const t = (document.getElementById('effortLine') || {}).textContent || ''; state = JSON.parse(old); summary = null; render(); return t; });
  const effB = await p.evaluate(() => { const sq = lib().find(e => e.n === 'Back Squat').id, cu = lib().find(e => e.n === 'Wide-Grip Lat Pulldown').id;
    const mk = (rirT, items, f) => effortLine({ rirT, items, ...(f || {}) });
    return [mk([0, 1], [{ ex:sq, sets:[{ rir:1.5 }, { rir:2 }] }, { ex:cu, sets:[{ rir:0.5 }, { rir:0.5 }] }]),
      mk([2, 3], [{ ex:cu, sets:[{ rir:1.2 }, { rir:1.2 }] }]),
      mk([3, 4], [{ ex:cu, sets:[{ rir:1 }, { rir:1 }] }], { intro:true })]; });
  ok(/Right on plan.*big lifts 1–2/.test(effB[0]) && /Harder than planned/.test(effB[1]) && !/meant to be easier/.test(effB[1]) && /meant to be easier/.test(effB[2]),
    'effort line: big lifts are judged against their own 1–2 in the last week; "meant to be easier" only on an easier week', JSON.stringify(effB));
  ok(/Right on plan for this week \(aim 3–4\)/.test(effUI), 'a learning-week workout at 3 reps in reserve reads as on plan, not "push closer"', effUI);
  const phaseUI = await p.evaluate(() => { const old = JSON.stringify(state), r = {};
    state.days = [{ id:'dP', name:'Push', items:[{ ex:lib().find(e => e.n === 'Wide-Grip Lat Pulldown').id, sets:3, lo:8, hi:12, rest:90 }] }]; state.trips = []; state.goals.set = true; state.phase = 'cut'; state.tab = 'train'; state.active = null; summary = null; ready = null; render();
    const c = document.getElementById('phaseGo'); r.txt = c ? c.textContent.trim() : null; c && c.click(); r.tab = state.tab; r.open = !!(document.getElementById('goalsPanel') || {}).open;
    r.pressed = !!document.querySelector('#ph-cut[aria-pressed="true"]');
    state.phase = 'gain'; state.tab = 'train'; render(); r.gain = (document.getElementById('phaseGo') || {}).textContent;
    state.goals.set = false; delete state.phase; render(); r.unset = !!document.getElementById('phaseGo');
    state = JSON.parse(old); goalsOpen = null; render(); return r; });
  ok(phaseUI.txt === '🔻 Cutting' && phaseUI.tab === 'program' && phaseUI.open && phaseUI.pressed && /Gaining/.test(phaseUI.gain) && !phaseUI.unset,
    'phase chip on the block panel shows the diet phase, opens Goals at the phase choice, and hides until goals are set', JSON.stringify(phaseUI));
  const gasCl = await p.evaluate(async () => { const old = JSON.stringify(state), F = lib()[0].id, S = (id, ready, gas) => ({ id, dayId:'d', dayName:id, start:1000, end:2000 + id.length, ready, ...(gas !== undefined ? { gas } : {}), items:[{ ex:F, sets:[{ w:'50', r:'8', done:true }] }] });
    const st = cleanState({ sessions:[S('a', { sleep:'730-815', sore:'2', energy:'3', fed:'lt1', level:'normal' }, 'late'), S('bb', { fed:'pizza', level:'normal' }, 'maybe'), S('ccc', { fed:'__proto__' }, 'toString'), S('dddd', 'x', null)], active:{ items:[], ready:{ fed:7 } } });
    const r = { a:[st.sessions[0].ready.fed, st.sessions[0].gas], b:['fed' in st.sessions[1].ready, 'gas' in st.sessions[1]], c:['fed' in st.sessions[2].ready, 'gas' in st.sessions[2]], d:'gas' in st.sessions[3], act:'fed' in st.active.ready };
    state.trips = [];
    const ok1 = await restoreFrom(JSON.stringify({ days:[], sessions:[S('r1', { fed:'fasted', level:'normal' }, 'early'), S('r2', { fed:'nope', level:'normal' }, 'whenever')] }), 'program');
    r.restored = [ok1, state.sessions.map(x => (x.ready.fed || '-') + '/' + (x.gas || '-')).join()];
    state = JSON.parse(old); expoCache.key = ''; render(); return r; });
  ok(gasCl.a.join() === 'lt1,late' && gasCl.b.join() === 'false,false' && gasCl.c.join() === 'false,false' && !gasCl.d && !gasCl.act && gasCl.restored[0] && gasCl.restored[1] === 'fasted/early,-/-',
    'cleanState keeps valid fuel and gas answers, drops junk, and a backup restore keeps them', JSON.stringify(gasCl));
  const gasPat = await p.evaluate(() => { const old = JSON.stringify(state), F = lib()[0].id, mk = (fed, gas, k) => ({ id:'p' + k, dayId:'d', dayName:'D', start:k * 1000, end:k * 1000 + 500, ready:{ fed, level:'normal' }, ...(gas ? { gas } : {}), items:[{ ex:F, sets:[{ w:'50', r:'8', done:true }] }] });
    const L = [['fasted','late'],['3+','early'],['3+','late'],['fasted','no'],['1-3','no'],['lt1','no'],['1-3','no'],['lt1',null],['lt1','late']];
    state.sessions = L.map(([f, g], k) => mk(f, g, k + 1)); const full = gasPattern();
    state.sessions = L.slice(0, 7).map(([f, g], k) => mk(f, g, k + 1)); const seven = gasPattern();
    state.sessions = L.slice(0, 6).map(([f, g], k) => mk(f, g, k + 1)); const thin = gasPattern();
    state.sessions = L.slice(0, 7).map(([f, g], k) => mk(f, g === 'early' ? 'no' : g, k + 1)); const two = gasPattern();
    state = JSON.parse(old); return { full, seven, thin, two }; });
  ok(gasPat.full === "Ran out of gas 3 of 4 times you hadn't eaten within 3 h, 1 of 4 when you had." && gasPat.seven === "Ran out of gas 3 of 4 times you hadn't eaten within 3 h, 0 of 3 when you had." && gasPat.thin === '' && gasPat.two === '',
    'gas pattern: needs 3 gas-outs and 3 answered workouts on each side, counts only workouts with both answers', JSON.stringify(gasPat));
  const gasUI = await p.evaluate(() => { const old = JSON.stringify(state), click = id => { const e = document.getElementById(id); if (!e) throw new Error('missing ' + id); e.click(); }, has = id => !!document.getElementById(id);
    const F = lib().find(e => e.n === 'Wide-Grip Lat Pulldown').id; state.trips = []; state.sessions = []; state.active = null; summary = null; ready = null;
    state.days = [{ id:'dG', name:'Pull', items:[{ ex:F, sets:3, lo:8, hi:12, rest:90 }] }]; state.tab = 'train'; const r = {};
    // check-in off: only the fuel question shows, nothing is preselected, and its answer is saved
    state.askReady = false; render(); click('start-0'); r.sheet = [has('rdSkip'), has('rd-sleep-730-815'), document.querySelectorAll('[id^="rd-fed-"][aria-pressed="true"]').length, has('fedHint')];
    click('rd-fed-fasted'); r.hint = has('fedHint'); click('rdStart'); r.rd = JSON.stringify(state.active.ready);
    state.active.items[0].sets[0].w = '140'; state.active.items[0].sets[0].r = '10'; state.active.items[0].sets[0].done = true; finishSession();
    r.sum = has('gasSum'); click('gasSum-late'); r.gas1 = state.sessions[0].gas; click('gasSum-early'); r.gas2 = state.sessions[0].gas; click('gasSum-early'); r.gas3 = state.sessions[0].gas === undefined; click('gasSum-late');
    // skipping starts with no check-in at all
    summary = null; render(); click('start-0'); click('rdSkip'); r.skip = state.active && state.active.ready === null; state.active = null;
    // check-in on: four rows, fuel unanswered by default and left out of what's saved
    state.askReady = true; render(); click('start-0'); r.full = [has('rd-sleep-730-815'), has('rd-fed-lt1'), document.querySelectorAll('[id^="rd-fed-"][aria-pressed="true"]').length, has('rdNever')];
    click('rdStart'); r.rd2 = JSON.stringify(state.active.ready); state.active = null;
    render(); click('start-0'); click('rd-fed-3+'); r.hint2 = has('fedHint'); click('rdNever'); r.never = [state.askReady, JSON.stringify(state.active.ready)]; state.active = null; render(); click('start-0'); r.after = has('rdSkip');
    ready = null; state.tab = 'history'; render(); r.hist = document.querySelector('.sess span.sm.num').innerText; r.histRow = has('gh-0-late');
    state = JSON.parse(old); ready = null; summary = null; render(); return r; });
  ok(gasUI.sheet.join() === 'true,false,0,false' && gasUI.hint && gasUI.rd === '{"fed":"fasted","level":"normal"}' && gasUI.sum && gasUI.gas1 === 'late' && gasUI.gas2 === 'early' && gasUI.gas3 && gasUI.skip
    && gasUI.full.join() === 'true,true,0,true' && gasUI.rd2 === '{"sleep":"730-815","sore":"2","energy":"3","level":"normal"}' && !gasUI.hint2 && gasUI.never[0] === false && gasUI.never[1] === '{"fed":"3+","level":"normal"}' && gasUI.after
    && /last ate 3\+ h before/.test(gasUI.hist) === false && /fasted/.test(gasUI.hist) && /ran out of gas near the end/.test(gasUI.hist) && gasUI.histRow,
    'fuel sheet with the check-in off, four-row check-in with it on, ran out of gas on the summary and in History', JSON.stringify(gasUI));
  // swapping the second exercise of a superset after a round keeps the pair together; removing a done set asks first
  const ssw = await p.evaluate(() => { const F = n => lib().find(e => e.n === n).id; state.days = [{ id:'dS', name:'Arms', items:[{ ex:F('Dumbbell Curl'), sets:3, lo:8, hi:12, rest:90, ss:true }, { ex:F('Rope Pushdown'), sets:3, lo:8, hi:12, rest:90 }] }];
    startSession(state.days[0], null); const a = state.active; a.items[0].sets[0].r = '10'; a.items[0].sets[0].done = true; a.items[1].sets[0].r = '10'; a.items[1].sets[0].done = true;
    swap = { x:1 }; applySwap(F('Overhead Cable Extension'), false); const order = a.items.map(it => exById(it.ex).n + (it.ss ? '+' : ''));
    a.items[0].sets.push({ w:'', r:'8', done:true }); const n0 = a.items[0].sets.length; const btn = () => document.querySelector('[data-act="rmSet"][data-x="0"]'); state.tab = 'train'; render(); btn().click(); const n1 = a.items[0].sets.length; btn().click(); const n2 = a.items[0].sets.length;
    state.active = null; return { order:order.join(' | '), n0, n1, n2 }; });
  ok(ssw.order === 'Rope Pushdown | Dumbbell Curl+ | Overhead Cable Extension' && ssw.n1 === ssw.n0 && ssw.n2 === ssw.n0 - 1, 'superset swap keeps the pair; removing a done set asks first', JSON.stringify(ssw));
  // per-session volume counts helper sets as half, like the weekly targets
  const cs = await p.evaluate(() => { const F = n => lib().find(e => e.n === n).id; const items = [{ ex:F('Dumbbell Curl'), sets:3 }, { ex:F('Barbell Row'), sets:4 }, { ex:F('Wide-Grip Lat Pulldown'), sets:4 }];
    state.phase = 'maintain'; const r = { biceps:creditSets(items, 'Biceps', x => x.sets), back:creditSets(items, 'Back', x => x.sets), cap:volCaps().day }; state.phase = undefined; return r; });
  ok(cs.biceps === 7 && cs.back === 8 && cs.cap === 11, 'session volume: helper sets count half; cap 11', JSON.stringify(cs));
  // weight-jump day: "still sore" still removes a set from the jumping lift
  const jd = await p.evaluate(() => { const F = n => lib().find(e => e.n === n).id, S = (w, r) => ({ w:String(w), r:String(r), done:true, rir:2 }), W = 7*864e5; expoCache.key = 'x'; state.phase = 'maintain'; state.light = null; state.goals.priority = [];
    state.days = [{ id:'dJ', name:'P', items:[{ ex:F('Wide-Grip Lat Pulldown'), sets:3, lo:8, hi:12, rest:120 }] }]; state.block = { id:'bJ', n:2, start:Date.now() - 1.5*W, weeks:6, intro:false, scheme:0 };
    state.sessions = [{ id:'j1', dayId:'dJ', start:Date.now()-W-3600e3, end:Date.now()-W, items:[{ ex:F('Wide-Grip Lat Pulldown'), sets:[S(150,12),S(150,10),S(150,9)] }], fb:{ m:{ Back:{ sore:2 } } } }];
    startSession(state.days[0], null); const it = state.active.items[0], r = { kind:it.target.kind, n:it.sets.length }; state.active = null; state.phase = undefined; return r; });
  ok(jd.kind === 'up' && jd.n === 2, 'jump day: sore still removes a set', JSON.stringify(jd));
  // focus mode: a finished exercise stays open until a set elsewhere is logged, then shrinks to one line; tap reopens
  const fm = await p.evaluate(() => { const F = n => lib().find(e => e.n === n).id; state.days = [{ id:'dF', name:'F', items:[{ ex:F('Dumbbell Curl'), sets:2, lo:8, hi:12, rest:60 }, { ex:F('Rope Pushdown'), sets:2, lo:8, hi:12, rest:60 }] }];
    startSession(state.days[0], null); const a = state.active, t0 = Date.now(); a.items[0].sets.forEach((q, k) => { q.r = '10'; q.done = true; q.ts = t0 + k; }); a.lastDone = t0 + 1; render();
    const openAfterOwn = !document.getElementById('open-0'); a.items[1].sets[0].r = '10'; a.items[1].sets[0].done = true; a.items[1].sets[0].ts = t0 + 5; a.lastDone = t0 + 5; render();
    const shut = !!document.getElementById('open-0'); document.getElementById('open-0').click(); const reopened = !!document.getElementById('w-0-0'); state.active = null; return { openAfterOwn, shut, reopened }; });
  ok(fm.openAfterOwn && fm.shut && fm.reopened, 'focus mode collapses finished exercises after you move on', JSON.stringify(fm));
  // merge restore: adds what's missing, keeps what's here, refuses a unit mismatch
  const mg = await p.evaluate(async () => { const F = lib()[0].id, S = (id, end) => ({ id, dayId:'d', dayName:id, start:end - 3600e3, end, items:[{ ex:F, sets:[{ w:'100', r:'8', done:true }] }] });
    state.units = 'lb'; state.days = [{ id:'keep', name:'Mine', items:[] }]; state.sessions = [S('a', 1e12), S('b', 1.2e12)]; state.body.log = { '2026-01-01':{ w:180 } }; state.cardio.log = [];
    const bk = { units:'lb', days:[{ id:'other', name:'Theirs', items:[] }], sessions:[S('b', 1.2e12), S('c', 1.1e12)], body:{ log:{ '2026-01-01':{ w:181, waist:33 }, '2026-01-02':{ w:179 } }, photos:[] }, cardio:{ log:[{ id:'k1', at:5, min:30, kind:'walk' }] } };
    const ok1 = await restoreFrom(JSON.stringify(bk), 'program', true);
    const r = { ok1, ids:state.sessions.map(x => x.id).join(''), day1:state.body.log['2026-01-01'], day2:state.body.log['2026-01-02'], days:state.days.map(d => d.id).join(), cardio:state.cardio.log.length };
    const ok2 = await restoreFrom(JSON.stringify({ ...bk, units:'kg', sessions:[S('z', 1.3e12)] }), 'program', true); r.ok2 = ok2; r.after = state.sessions.length; return r; });
  ok(mg.ok1 && mg.ids === 'acb' && mg.day1.w === 180 && mg.day1.waist === 33 && mg.day2.w === 179 && mg.days === 'keep' && mg.cardio === 1 && mg.ok2 === false && mg.after === 3, 'merge restore adds, keeps, refuses unit mismatch', JSON.stringify(mg));
  // photo repeatability: 4 back-to-back shots set a per-metric threshold (2.77 x pooled spread, never under 2%);
  // with 2% noise, months with no real change stay quiet; flagged photos aren't a comparison base
  const pc = await p.evaluate(() => { state.body.photos = []; state.body.prep = {}; const m = (taper, waist, shoulder, hip) => ({ ok:true, m:{ taper, waist, shoulder, hip }, flags:[] });
    const P = (id, at, a) => ({ id, at, pose:'front', a });
    const base = P('p1', 1000, m(1.50, .80, 1.20, .90)), flagged = P('p2', 2000, { ...m(1.40, .90, 1.20, .90), flags:['turned'] }), now = P('p3', 3000, m(1.535, .79, 1.21, .90));
    state.body.photos.push(base, flagged, now); const before = photoSummary(now), prev = prevOf(now).id, floor0 = photoTh('front', 'taper');
    let seed = 123456789; const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; }, gauss = () => { let u = 0; while (!u) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd()); };
    const shot = () => ({ taper:1.5 * (1 + .02 * gauss()), waist:.8 * (1 + .02 * gauss()), shoulder:1.2 * (1 + .02 * gauss()), hip:.9 * (1 + .02 * gauss()) });
    state.body.prep = { front:{ sessions:[0, 1, 2].map(k => ({ at:k, v:SCAN_V, shots:[shot(), shot(), shot(), shot()] })) } };
    const th = photoTh('front', 'waist'); let calls = 0; for (let i = 0; i < 400; i++){ const a = shot().waist, b = shot().waist; if (Math.abs(a - b) / b >= th) calls++; }
    const after = photoSummary(now); state.body.photos = []; state.body.prep = {}; return { prev, before, floor0, th:+th.toFixed(3), falseRate:calls / 400, after }; });
  ok(pc.prev === 'p1' && /ratio up/.test(pc.before) && pc.floor0 === .02 && pc.th > .04 && pc.th < .08 && pc.falseRate < .1 && !/ratio up/.test(pc.after), 'photo repeatability: quiet when nothing changed; flagged photos skipped', JSON.stringify(pc));
  // blocks side by side: one column per block, e1RM and weekly sets from that block's workouts
  const bc = await p.evaluate(() => { const F = n => lib().find(e => e.n === n).id, W = 7*864e5, t0 = Date.now() - 8*W; state.units = 'lb';
    state.sessions = [0, 1, 4, 5].map(w => ({ id:'k'+w, dayId:'d', dayName:'D', start:t0 + w*W - 3600e3, end:t0 + w*W, items:[{ ex:F('Barbell Bench Press'), sets:[{ w:String(w < 4 ? 135 : 145), r:'8', done:true }] }] }));
    state.blocks = [{ id:'x1', n:1, start:t0 - 864e5, end:t0 + 3*W, weeks:3, days:[] }]; state.block = { id:'x2', n:2, start:t0 + 3*W, weeks:6, intro:false, scheme:0 };
    const h = blockCompare(), d = document.createElement('div'); d.innerHTML = h; const cells = [...d.querySelectorAll('tr')].find(r => /Bench/.test(r.textContent)); return { heads:d.querySelectorAll('thead th').length, bench:cells ? [...cells.querySelectorAll('td')].slice(1).map(td => td.textContent) : null }; });
  ok(bc.heads === 3 && bc.bench && /^\d+$/.test(bc.bench[0]) && /\+7%/.test(bc.bench[1]), 'blocks side by side', JSON.stringify(bc));
  // exercise page: opens from the workout card, saves its fields through the normal handlers, closes back in place
  const xpg = await p.evaluate(() => { const F = n => lib().find(e => e.n === n).id; state.days = [{ id:'dX', name:'X', items:[{ ex:F('Machine Chest Press'), sets:3, lo:8, hi:12, rest:90 }] }];
    startSession(state.days[0], null); state.tab = 'train'; render(); document.getElementById('xpg-0').click(); const open = !!document.getElementById('exPageClose');
    const el = document.getElementById('xp-base'); el.value = '30'; el.dispatchEvent(new Event('input', { bubbles:true })); document.getElementById('exPageClose').click();
    const r = { open, base:state.base[F('Machine Chest Press')], closed:!document.getElementById('exPageClose'), cardHasBase:!!document.getElementById('base-0') }; state.active = null; delete state.base[F('Machine Chest Press')]; return r; });
  ok(xpg.open && xpg.base === 30 && xpg.closed && !xpg.cardHasBase, 'exercise page opens, saves, closes', JSON.stringify(xpg));
  // multi-shot months: a photo's reading is the median of its clean shots (current version); the shots feed the noise pool
  const ms = await p.evaluate(() => { state.body.photos = []; state.body.prep = {}; const m = w => ({ taper:1.5, waist:w, shoulder:1.2, hip:.9 });
    const q = { id:'m1', at:1, pose:'front', a:{ ok:true, m:m(.80), flags:[], v:SCAN_V }, extra:[{ ok:true, m:m(.82), flags:[], v:SCAN_V }, { ok:true, m:m(.79), flags:[], v:SCAN_V }, { ok:true, m:m(.95), flags:['turned'], v:SCAN_V }, { ok:true, m:m(.70), flags:[], v:SCAN_V - 1 }] };
    const q2 = { id:'m2', at:2, pose:'front', a:{ ok:true, m:m(.81), flags:[], v:SCAN_V }, extra:[{ ok:true, m:m(.80), flags:[], v:SCAN_V }, { ok:true, m:m(.83), flags:[], v:SCAN_V }] };
    state.body.photos.push(q, q2); const r = { n:shotsOf(q).length, med:pm(q).waist, sd:!!photoSD('front', 'waist') }; state.body.photos = []; return r; });
  ok(ms.n === 3 && ms.med === .8 && ms.sd, 'multi-shot: median of clean shots, feeds noise', JSON.stringify(ms));
  // photo trend: a no-change series stays quiet, a real 1%/month waist drop shows; setup note flags a different setup
  const tr = await p.evaluate(() => { let seed = 99; const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; }, g = () => { let u = 0; while (!u) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd()); };
    state.body.prep = {}; const mo = 30.4 * 864e5, mk = (i, waist, arm = 15) => ({ id:'t' + i, at:Date.now() - (8 - i) * mo, pose:'front', a:{ ok:true, v:SCAN_V, flags:[], torso:.27, setup:{ arm, sep:.6 }, m:{ shoulder:1.2 * (1 + .015 * g()), waist, hip:.9 * (1 + .015 * g()), taper:1.5 } } });
    let quiet = 0, seen = 0;
    for (let run = 0; run < 40; run++){ state.body.photos = Array.from({ length:8 }, (_, i) => mk(i, .8 * (1 + .015 * g()))); if (!photoTrend('front').find(r => r.k === 'waist').real) quiet++;
      state.body.photos = Array.from({ length:8 }, (_, i) => mk(i, .8 * (1 - .01 * i) * (1 + .015 * g()))); const w = photoTrend('front').find(r => r.k === 'waist'); if (w.real && w.total < 0) seen++; }
    state.body.photos = [mk(0, .8), mk(1, .8), mk(2, .8, 35)]; const note = setupNote(state.body.photos[2]);
    state.body.photos = []; return { quiet, seen, note:/arms further out/.test(note) }; });
  ok(tr.quiet >= 36 && tr.seen >= 30 && tr.note, 'photo trend: quiet without change, catches a real one; setup note', JSON.stringify(tr));
  // tape sites: height parsing, a tape-only day survives, lb/kg converts tape too, save checks typos, WHtR, fits note
  const tp = await p.evaluate(() => { const H = v => { state.goals.height = v; return heightCm(); };
    const hs = [H(`5'11"`), H('5 ft 11 in'), H('5-11'), H('71 in'), H('180 cm'), H('1.80 m'), H('180'), H('tall')];
    state.units = 'lb'; state.unitOrig = {}; state.sessions = []; state.days = []; state.active = null; state.body.log = {}; const k = dkey(Date.now());
    state.tab = 'body'; render(); const set = (f, v) => { document.getElementById('tp-' + f).value = v; };
    set('arm', '160'); document.getElementById('tapeSave').click(); const refused = blog()[k] == null;
    set('arm', '15.5'); set('calf', '15'); document.getElementById('tapeSave').click(); const saved = { ...(blog()[k] || {}) };
    tidy(k); const kept = !!blog()[k];
    state.goals.height = `5'11"`; state.body.log[k].waist = 33; const wh = +whtr().toFixed(3);
    convertUnits('kg'); state.units = 'kg'; const cm = { ...blog()[k] }; convertUnits('lb'); state.units = 'lb';
    // fits: weight clearly up, waist steady over 4 weeks -> "fits gaining mostly muscle"
    state.phase = 'gain'; state.body.log = {}; for (let d = 0; d < 28; d++) state.body.log[dkey(addDays(Date.now(), -d))] = { w:+(180 * (1 - .006 * d / 7)).toFixed(1) };
    state.body.log[dkey(addDays(Date.now(), -30))] = { waist:33 }; state.body.log[k].waist = 33.2; const fits = fitsNote();
    state.body.log = {}; state.phase = undefined; state.goals.height = ''; return { hs, refused, saved, kept, wh, cm, fits }; });
  ok(JSON.stringify(tp.hs) === '[180,180,180,180,180,180,180,null]' && tp.refused && tp.saved.arm === 15.5 && tp.saved.calf === 15 && tp.kept && tp.wh === .466 && tp.cm.arm === 39.4 && /mostly muscle/.test(tp.fits), 'tape sites, height, WHtR, fits note', JSON.stringify(tp));
  // a hip warning keeps the waist; more shots lower the bar; stale tape stays quiet; '511' isn't a height; backup round trip keeps the new data
  const nx = await p.evaluate(async () => { const q = { id:'h1', at:1, pose:'front', a:{ ok:true, v:SCAN_V, flags:['hip-unclear'], m:{ waist:.8, hip:.9, shoulder:1.2, taper:1.5, waistHip:.88 } } };
    const keep = shotsOf(q)[0], hipGone = keep && keep.hip == null && keep.waist === .8;
    state.body.photos = []; state.body.prep = { front:{ sessions:[{ at:1, v:SCAN_V, shots:[.8, .84, .77, .83, .79].map(w => ({ waist:w })) }] } };
    const t1 = photoTh('front', 'waist'), t4 = photoTh('front', 'waist', 4, 4);
    state.body.log = {}; state.body.log[dkey(addDays(Date.now(), -40))] = { waist:33, arm:15 }; state.body.log[dkey(addDays(Date.now(), -70))] = { waist:35, arm:14 };
    const stale = fitsNote();
    state.goals.height = '511'; const h511 = heightOk(heightCm()); state.goals.height = '';
    state.body.log = { '2026-01-05':{ w:180, arm:15.5, calf:15 } }; state.body.photos = [{ id:'x1', at:5, pose:'front', a:{ ok:true, v:SCAN_V, flags:[], m:{ waist:.8 }, setup:{ arm:15, sep:.6 } }, extra:[{ ok:true, v:SCAN_V, flags:[], m:{ waist:.81 } }] }];
    state.days = [{ id:'d', name:'D', items:[] }]; state.sessions = [];
    const bk = JSON.stringify({ app:'iron-log', v:2, data:{ ...state, timer:null } }); state.body = { log:{}, photos:[] };
    await restoreFrom(bk, 'body'); const rt = { arm:(blog()['2026-01-05'] || {}).arm, extra:(photos()[0] || {}).extra && photos()[0].extra.length, setup:!!(photos()[0] || {}).a && !!photos()[0].a.setup, prep:!!(state.body.prep && state.body.prep.front) };
    state.body.photos = []; state.body.prep = {}; state.body.log = {}; return { hipGone, t1:+t1.toFixed(3), t4:+t4.toFixed(3), stale, h511, rt }; });
  ok(nx.hipGone && nx.t4 < nx.t1 && nx.stale === '' && nx.h511 === null && nx.rt.arm === 15.5 && nx.rt.extra === 1 && nx.rt.setup && nx.rt.prep, 'photo per-reading warnings, shot-count threshold, stale fits, height range, backup round trip', JSON.stringify(nx));
  // ---- other gyms: a machine lift's numbers stay at their own gym; free weights and the workout itself count everywhere ----
  await p.evaluate(() => { const W = 7*864e5, F = n => { const x = lib().find(e => e.n === n); if (!x) throw new Error('no exercise ' + n); return x; }, S = (w, r, x) => ({ w:String(w), r:String(r), done:true, ...(x || {}) });
    const mk = (id, ago, ex, sets, x) => ({ id, dayId:'d1', dayName:'Day', start:Date.now() - ago*W - 3600e3, end:Date.now() - ago*W, items:[{ ex, sets:sets.map(q => S(...q)) }], ...(x || {}) });
    const ctx = { dayId:'d1', week:3, weeks:5, intro:false, rir:[1,2] };
    window.__G = { W, F, S, mk, ctx, SM:F('Smith Machine Bench Press').id, BB:F('Barbell Bench Press').id,
      set:L => { state.sessions = L; expoCache.key = ''; }, tgt:(ex, c, t) => targetFor({ ex, sets:3, lo:8, hi:12, ...(t || {}) }, { ...ctx, ...(c || {}) }),
      reset:() => { state.active = null; state.trips = []; state.sessions = []; state.base = {}; state.gyms = []; state.light = null; state.calib = []; state.days = []; summary = null; expoCache.key = ''; } }; __G.reset(); });
  const gyDep = await p.evaluate(() => { const { F } = __G, d = n => gymDep(F(n)); return { yes:['Smith Machine Bench Press','Wide-Grip Lat Pulldown','T-Bar Row','Assisted Pull-Up'].map(d), no:['Barbell Bench Press','Dumbbell Bench Press','Hammer Curl','Back Squat','Pull-Up'].map(d) }; });
  ok(gyDep.yes.every(Boolean) && !gyDep.no.some(Boolean), 'gyms: machines, cables and Smith are per gym; free weights (Hammer Curl too) are not', JSON.stringify(gyDep));
  const gyHome = await p.evaluate(() => { const { SM, BB, mk, set, tgt, reset } = __G, out = {}, g = addGym('Vegas');
    const look = ex => JSON.stringify({ t:(({ kind, w, ws, reps, flag }) => ({ kind, w, ws, reps, flag }))(tgt(ex)), last:lastPerf(ex).at, n:prHistory(ex, null, false).n, pr:sessionPRs([{ ex, sets:[__G.S(150, 9)] }], undefined, false).prk, imp:exposures(ex).map(h => h.improved), e1:homeE1(exById(ex)), rec:repRecords(exById(ex)) });
    const home = ex => [mk('a', 4, ex, [[140,10],[140,9],[140,8]]), mk('b', 3, ex, [[140,10],[140,9],[140,8]]), mk('c', 2, ex, [[140,10],[140,9],[140,8]])];
    for (const [k, ex] of [['sm', SM], ['bb', BB]]){ const hm = home(ex); set(hm); const was = look(ex); set(hm.concat(mk('v', 1, ex, [[160,9],[160,8],[160,8]], { gym:g }))); out[k] = { same:look(ex) === was, last:lastPerf(ex).at === state.sessions[3].end, w:tgt(ex).w }; }
    // it's still a workout: block, streak and volume
    set(home(SM).concat(mk('v', 1, SM, [[160,9],[160,8],[160,8]], { gym:g }))); state.block = { id:'k', n:1, start:Date.now() - 5*__G.W, weeks:6, intro:false, scheme:0 };
    const A = analyzeBlock(), r = A.ex.find(q => q.id === SM); out.blk = { S:blockSessions(state.block).length, n:r.n, to:r.to, sets:A.mus.Chest.direct };
    set([mk('v', 1, SM, [[160,9]], { gym:g })]); const A2 = analyzeBlock(); out.only = { ex:A2.ex.length, sets:A2.mus.Chest.direct };
    // four flat home workouts are a stall whether or not one elsewhere went up in between
    const flat = home(SM).concat(mk('d', 1, SM, [[140,10],[140,9],[140,8]])); set(flat); const f0 = tgt(SM).flag; set(flat.concat(mk('v', .5, SM, [[200,10],[200,10],[200,10]], { gym:g }))); out.stall = [f0, tgt(SM).flag];
    reset(); return out; });
  ok(gyHome.sm.same && !gyHome.sm.last && gyHome.sm.w === 140, 'gyms: a Smith bench elsewhere leaves the home target, last time, PRs, stalls and records alone', JSON.stringify(gyHome.sm));
  ok(!gyHome.bb.same && gyHome.bb.last && gyHome.bb.w === 160, 'gyms: a barbell bench elsewhere counts at home', JSON.stringify(gyHome.bb));
  ok(gyHome.blk.S === 4 && gyHome.blk.n === 3 && /140/.test(gyHome.blk.to) && gyHome.blk.sets === 12 && gyHome.only.ex === 0 && gyHome.only.sets === 1, 'gyms: the workout counts for the block and weekly sets, its machine loads do not', JSON.stringify(gyHome));
  ok(gyHome.stall[0] === 'reset' && gyHome.stall[1] === 'reset', 'gyms: a big day elsewhere does not hide a home stall', JSON.stringify(gyHome.stall));
  // at the other gym: that gym's last time and target; a machine that's new there gets no weight; free weights use home
  const gyBack = await p.evaluate(() => { const { SM, BB, mk, reset } = __G, out = {}, g = addGym('Vegas'), g2 = addGym('Reno'), day = { id:'d1', name:'Day', items:[{ ex:SM, sets:3, lo:8, hi:12 }, { ex:BB, sets:3, lo:8, hi:12 }] };
    out.same = addGym(' vegas ') === g; state.days = [day]; state.block = { id:'k', n:1, start:Date.now() - 20*864e5, weeks:5, intro:false, scheme:0 };
    state.base = { [SM]:45 }; setBase(SM, 20, g);
    state.sessions = [mk('v', 2, SM, [[160,9],[160,8],[160,8]], { gym:g }), mk('h', 1, SM, [[140,10],[140,9],[140,8]])]; state.sessions[1].items.push(mk('x', 1, BB, [[185,10],[185,9],[185,8]]).items[0]); expoCache.key = '';
    const go = gym => { startSession(day, undefined, gym); const a = state.active, r = { gym:a.gym || null, w:a.items[0].target.w, kind:a.items[0].target.kind, why:a.items[0].target.why, reps:a.items[0].sets.map(q => q.w + 'x' + q.r).join(), lo:a.items[0].lo, bb:a.items[1].target.w, last:(lastPerf(SM) || {}).at, base:baseOf(exById(SM)), known:baseKnown(exById(SM)), line:targetLine(a.items[0], exById(SM)) }; return r; };
    out.g = go(g); out.vAt = state.sessions[0].end; state.active = null; out.g2 = go(g2); state.active = null; out.home = go(null); out.hAt = state.sessions[1].end; state.active = null; out.bad = go('nope').gym; state.active = null;
    // finishing keeps the tag, and the first time on a machine at a gym can't be a PR
    go(g2); state.active.items[0].sets.forEach(q => { q.w = '200'; q.r = '10'; q.done = true; }); state.active.items.length = 1; finishSession(); const L = state.sessions[state.sessions.length - 1]; out.saved = { gym:L.gym === g2, prs:L.prs.length, recent:recentGyms().map(q => q.name).join() };
    // on a trip, a picked gym makes it a regular workout there, not a hotel one
    state.trips = [{ id:'t', from:dkey(Date.now()), to:dkey(Date.now()), kit:{ ...KIT_DEF }, plan:[] }]; startSession(null, undefined, g); out.trip = [!!state.active.away, state.active.gym === g]; state.active = null; startSession(null); out.tripHotel = [!!state.active.away, state.active.gym === undefined];
    reset(); return out; });
  ok(gyBack.g.gym && gyBack.g.w === 160 && gyBack.g.last === gyBack.vAt && gyBack.g.base === 20 && gyBack.g.bb === 185 && gyBack.same, 'gyms: back at the same gym, last time and the target are from there, with its starting resistance', JSON.stringify(gyBack.g));
  ok(gyBack.g2.kind === 'new' && gyBack.g2.w === '' && gyBack.g2.last === undefined && gyBack.g2.base === 0 && !gyBack.g2.known && /^New machine: pick a weight you can do for 8–12 reps with \d–\d left/.test(gyBack.g2.why) && gyBack.g2.reps === 'x,x,x' && gyBack.g2.bb === 185 && !/undefined/.test(gyBack.g2.line), 'gyms: a new machine there has no target weight and no home starting resistance; free weights keep theirs', JSON.stringify(gyBack.g2));
  ok(gyBack.home.gym === null && gyBack.home.w === 140 && gyBack.home.last === gyBack.hAt && gyBack.home.base === 45 && gyBack.bad === null, 'gyms: a home start reads home, and an unknown gym is home', JSON.stringify([gyBack.home, gyBack.bad]));
  ok(gyBack.saved.gym && gyBack.saved.prs === 0 && gyBack.saved.recent === 'Reno,Vegas' && !gyBack.trip[0] && gyBack.trip[1] && gyBack.tripHotel[0] && gyBack.tripHotel[1], 'gyms: the tag is saved, a first time there is no PR, and a picked gym beats an ongoing trip', JSON.stringify([gyBack.saved, gyBack.trip, gyBack.tripHotel]));
  // moving a past workout: home reads as if it never happened, and moving it back restores everything exactly
  const gyTag = await p.evaluate(() => { const { SM, BB, mk, set, tgt, reset } = __G, out = {}, g = addGym('Vegas');
    const H = [mk('a', 3, SM, [[140,10],[140,9],[140,8]]), mk('b', 2, SM, [[140,11],[140,10],[140,9]])], v = mk('v', 1, SM, [[160,9],[160,8],[160,8]], { prs:[SM, BB], prk:{ [SM]:['Weight PR: 160 lb'], [BB]:['Rep PR: 1'] } }); v.items.push(mk('x', 1, BB, [[185,10]]).items[0]);
    const read = () => JSON.stringify([tgt(SM), tgt(BB), lastPerf(SM), exposures(SM), prHistory(SM, null, false), exHistory(SM).spark]);
    set(H); const clean = JSON.stringify(exposures(SM)); set(H.concat(v)); const t0 = read(), raw = JSON.stringify(state.sessions); out.t0 = tgt(SM).w;
    out.ok = setSessionGym('v', g); out.t1 = tgt(SM).w; out.clean = JSON.stringify(exposures(SM)) === clean; out.moved = prsOf(v); cleanState(state); out.keep = v.gym === g && v.gym0 === ''; out.gyms = state.gyms.length;
    out.back = setSessionGym('v', null) && read() === t0 && JSON.stringify(state.sessions) === raw; out.prs = prsOf(v).prs.length;
    out.no = [setSessionGym('v', 'nope'), setSessionGym('zz', g)]; v.away = { trip:'x', date:'2026-01-01' }; out.hotel = setSessionGym('v', g); reset(); return { ...out, SM, BB }; });
  ok(gyTag.ok && gyTag.t0 === 160 && gyTag.t1 === 140 && gyTag.clean && gyTag.back, 'gyms: tagging a past workout takes it out of home, untagging restores the same targets and data', JSON.stringify(gyTag));
  ok(gyTag.keep && gyTag.moved.prs.join() === gyTag.BB && gyTag.prs === 2 && !gyTag.no[0] && !gyTag.no[1] && !gyTag.hotel, 'gyms: a moved workout re-measures its machine PRs only; unknown gyms and hotel workouts are refused', JSON.stringify(gyTag));
  // the date still counts: no layoff cut or hold at home after training the lift elsewhere, or there after training at home
  const gyGap = await p.evaluate(() => { const { SM, mk, set, tgt, reset } = __G, out = {}, g = addGym('Vegas'), top = [[140,12],[140,10],[140,9]], v = (id, ago, x) => mk(id, ago, SM, [[160,9],[160,8],[160,8]], x), pick = t => ({ kind:t.kind, w:t.w, why:t.why });
    set([mk('a', 7, SM, top)]); out.off7 = pick(tgt(SM)); set([mk('a', 7, SM, top), v('v', 1, { gym:g })]); out.on7 = pick(tgt(SM)); set([mk('a', 4, SM, top)]); out.off4 = pick(tgt(SM)); set([mk('a', 4, SM, top), v('v', 1, { gym:g })]); out.on4 = pick(tgt(SM));
    set([v('v', 8, { gym:g }), mk('a', 1, SM, top)]); out.there = atGym(g, () => pick(tgt(SM))); set([mk('a', 7, SM, top), v('v', 1, { away:{ trip:'x', date:'2026-01-01' } })]); out.hotel = tgt(SM).kind; reset(); return out; });
  ok(gyGap.off7.kind === 'down' && gyGap.on7.kind === 'up' && gyGap.on7.w > 140 && gyGap.off4.kind === 'same' && gyGap.on4.kind === 'up' && gyGap.there.w === 160 && gyGap.there.kind === 'same' && gyGap.hotel === 'down' && /last time here/.test(gyGap.on7.why), 'gyms: training the lift elsewhere is not a layoff (hotel days still are)', JSON.stringify(gyGap));
  // saved data: cleaning, export and restore, merge, unit switch
  const gyData = await p.evaluate(async () => { const { SM, mk, set, tgt, reset } = __G, out = {}, g = addGym("Vegas"); setBase(SM, 20, g); state.days = [{ id:'d1', name:'Day', items:[] }];
    const ses = [mk('a', 2, SM, [[140,10]]), mk('v', 1, SM, [[160,9]], { gym:g, gym0:'' })]; set(ses);
    const file = JSON.stringify({ app:'iron-log', v:2, data:{ ...state, timer:null } }); reset(); await restoreFrom(file, 'history'); out.rt = { gym:state.sessions[1].gym === g, gym0:state.sessions[1].gym0, name:gymById(g).name, base:gymById(g).base[SM], w:tgt(SM).w };
    // merging into a phone that has the same gym under another id
    const mine = state.gyms[0]; mine.id = 'mine'; mine.base = {}; state.sessions = [mk('z', 3, SM, [[150,9]], { gym:'mine' })]; await restoreFrom(file, 'history', true); out.mg = { n:state.gyms.length, gyms:state.sessions.map(x => x.gym || '-').join(), base:state.gyms[0].base[SM] };
    convertUnits('kg'); state.units = 'kg'; out.kg = state.gyms[0].base[SM]; convertUnits('lb'); state.units = 'lb'; out.lb = state.gyms[0].base[SM];
    const bad = { days:[], gyms:[{ id:'g1', name:'<b>A', base:{ x:'5', y:-1, z:'no' } }, { id:'g1', name:'dup' }, { id:'a b' }, 7, null], sessions:[{ items:[], gym:'gone' }, { items:[], gym:{} }, { items:[], gym:'g1', away:{ trip:'t' } }, { items:[], gym:'g1', gym0:'g1' }], active:{ items:[], gym:'g1' } }; cleanState(bad); cleanState(bad);
    out.bad = { gyms:bad.gyms.map(q => q.id + ':' + q.name + ':' + JSON.stringify(q.base)).join('|'), s:bad.sessions.map(q => (q.gym || '-') + ('gym0' in q ? '!' : '')).join(), act:bad.active.gym };
    const old = { days:[], sessions:[{ items:[] }] }; cleanState(old); out.old = !('gyms' in old) && !('gym' in old.sessions[0]); delete state.gyms; migrate(); out.def = state.gyms.length === 1 && state.gyms[0].id === 'mine';
    reset(); state.tab = 'train'; return out; });
  ok(gyData.rt.gym && gyData.rt.gym0 === '' && gyData.rt.name === 'Vegas' && gyData.rt.base === 20 && gyData.rt.w === 140 && gyData.old && gyData.def, 'gyms: the tag, the gym and its starting resistance survive export and restore', JSON.stringify(gyData));
  ok(gyData.mg.n === 1 && gyData.mg.gyms === 'mine,-,mine' && gyData.mg.base === 20 && gyData.kg > 8 && gyData.kg < 10 && gyData.lb === 20, 'gyms: a merge joins the same gym by name, and units convert losslessly', JSON.stringify(gyData));
  ok(gyData.bad.gyms === 'g1:bA:{"x":5}|gone:Other gym:{}' && gyData.bad.s === 'gone,-,-,g1' && gyData.bad.act === 'g1', 'gyms: bad gym data is cleaned, and a missing gym keeps the workout away from home', JSON.stringify(gyData.bad));
  // the 1RM chart: no hotel, no other gym's machine, starting resistance added; free weights from other gyms stay
  const gyEx = await p.evaluate(() => { const { SM, BB, mk, set, reset } = __G, out = {}, g = addGym('Vegas'), aw = { away:{ trip:'x', date:'2026-01-01' } }; state.base = { [SM]:45 }; setBase(SM, 20, g);
    set([mk('a', 4, SM, [[140,10]]), mk('h', 3, SM, [[60,12]], aw), mk('v', 2, SM, [[160,9]], { gym:g }), mk('b', 1, SM, [[145,10]])]);
    const E = exHistory(SM); out.at = E.pts.map(q => q.sets[0].w).join(); out.best = E.pts[0].best === e1rm(185, 10); out.skip = E.skipped.map(q => q.away ? 'hotel' : q.gym === g ? 'gym' : '?').join(); out.there = exHistory(SM, g).pts.map(q => q.best === e1rm(180, 9)).join();
    set([mk('a', 3, BB, [[140,10]]), mk('h', 2, BB, [[60,12]], aw), mk('v', 1, BB, [[160,9]], { gym:g })]); out.bb = exHistory(BB).pts.map(q => q.sets[0].w).join();
    // a lift only done elsewhere: every page still opens, with no empty record row
    set([mk('h', 2, SM, [[60,12]], aw), mk('v', 1, SM, [[160,9]], { gym:g })]); progressEx = null; const html = progressView(); exPage = SM; const pg = exPageView(); exPage = null; out.pages = !/Infinity|undefined|NaN/.test(html + pg + historyView()) && html.includes(EX_ELSEWHERE) && /at another gym \(Vegas/.test(historyText(3)); reset(); return out; });
  ok(gyEx.at === '140,145' && gyEx.best && gyEx.skip === 'hotel,gym' && gyEx.there === 'true' && gyEx.bb === '140,160', 'the 1RM chart leaves out hotel and other-gym machine workouts and adds the starting resistance', JSON.stringify(gyEx));
  ok(gyEx.pages, 'gyms: a lift only done elsewhere shows no broken records', JSON.stringify(gyEx));
  // muscle feedback after a workout elsewhere is judged against that gym, and a new machine is no proof of "no progress"
  const gyFb = await p.evaluate(() => { const { SM, mk, set, reset } = __G, g = addGym('Vegas'), fb = { fb:{ m:{ Chest:{ sore:0 } }, x:{} } }, out = {}; state.block = { id:'k', n:1, start:Date.now() - 6*__G.W, weeks:6, intro:false, scheme:0 };
    const flat = [[140,10],[140,9],[140,8]]; set([mk('a', 3, SM, flat, fb), mk('b', 2, SM, flat, fb)]); out.home = muscleCall('Chest').call; out.fromGym = atGym(g, () => muscleCall('Chest').call);
    set([mk('a', 3, SM, flat, fb), mk('b', 2, SM, flat, fb), mk('v', 1, SM, [[100,10]], { gym:g, ...fb })]); out.blind = muscleCall('Chest').call; reset(); return out; });
  ok(gyFb.home === 'more' && gyFb.fromGym === 'more' && gyFb.blind === 'hold', 'gyms: muscle feedback compares each workout within its own gym', JSON.stringify(gyFb));
  // ---- other gyms, the screens: clicked through like a person would ----
  const guDay = () => p.evaluate(() => { const { SM, BB, mk, reset } = __G; reset(); ready = null; exPage = null; tagAt = null; emptyAt = { gym:null, name:null }; state.askReady = false; state.tab = 'train'; state.sessions = [mk('g0', 1, SM, [[140,10],[140,9],[140,8]])];
    state.days = [{ id:'d1', name:'Day', items:[{ ex:SM, sets:3, lo:8, hi:12 }, { ex:BB, sets:3, lo:8, hi:12 }] }]; state.block = { id:'k', n:1, start:Date.now() - 20*864e5, weeks:5, intro:false, scheme:0 }; save(); render(); });
  const guAct = () => p.evaluate(() => state.active && { gym:state.active.gym ? gymName(state.active.gym) : null, away:!!state.active.away });
  const guDrop = () => p.evaluate(() => { state.active = null; state.timer = null; render(); });
  const guStart = {}; await guDay();
  await p.click('#start-0'); guStart.def = await p.getAttribute('#rd-gym-home', 'aria-pressed');
  await p.click('#rd-gym-new'); await p.fill('#rd-gym-name', 'Vegas'); await p.click('#rdStart'); guStart.typed = await guAct();   // typed, not added: it still counts
  guStart.label = await p.textContent('#sessGym'); guStart.hint = await p.textContent('#app'); await guDrop();
  await p.click('#start-0'); guStart.again = await p.getAttribute('#rd-gym-home', 'aria-pressed'); await p.click('#rdStart'); guStart.home = await guAct(); guStart.homeLabel = await p.$$eval('#sessGym', e => e.length); await guDrop();
  const guVegas = await p.evaluate(() => state.gyms[0].id);
  await p.click(`#empty-gym-${guVegas}`); await p.click('#startEmpty'); guStart.empty = await guAct(); await guDrop();
  await p.click('#startEmpty'); guStart.emptyHome = await guAct(); await guDrop();
  await p.click(`#empty-gym-${guVegas}`); await p.click('#start-0'); await p.click('#rdStart'); guStart.reset = await p.evaluate(() => emptyAt.gym === null && !state.active.gym); await guDrop();
  await p.click('#empty-gym-new'); await p.fill('#empty-gym-name', 'Reno'); await p.press('#empty-gym-name', 'Enter'); guStart.enter = await p.evaluate(() => emptyAt.name === null && gymName(emptyAt.gym));
  await p.evaluate(() => { state.askReady = true; addGym('A gym with a very long name indeed'); addGym('Another long gym name here'); render(); });
  await p.click('#start-0'); guStart.row = await p.$$eval('.modal .where .chip', e => [e.every(x => { const q = x.getBoundingClientRect(), w = x.parentElement; return q.left >= 0 && q.right <= 390 && w.scrollWidth <= w.clientWidth; }), document.documentElement.scrollWidth]); guStart.chips = await p.$$eval('.modal .where .chip', e => e.length);
  await p.click('#rdClose'); await p.evaluate(() => { state.askReady = false; }); await p.click('#start-0'); guStart.picked = await p.textContent('.modal .where .chip >> nth=1'); await p.click('.modal .where .chip >> nth=1'); await p.click('#rdSkip'); guStart.skip = await guAct(); await guDrop();
  await p.evaluate(() => { state.askReady = true; }); await p.click('#start-0'); await p.click('#rd-gym-new'); await p.fill('#rd-gym-name', 'Vegas'); await p.click('#rdNever'); guStart.never = await guAct(); await guDrop();
  await p.evaluate(() => { state.trips = [{ id:'t', from:dkey(Date.now()), to:dkey(Date.now()), kit:{ ...KIT_DEF }, plan:[] }]; render(); }); guStart.trip = await p.textContent('#empty-gym-home');
  ok(guStart.def === 'true' && guStart.again === 'true' && guStart.typed.gym === 'Vegas' && guStart.home.gym === null && guStart.homeLabel === 0 && /Vegas/.test(guStart.label) && /New machine: pick a weight/.test(guStart.hint), 'gym screens: Home is the default, a new gym can be named at start, and the workout names it', JSON.stringify({ ...guStart, hint:'' }));
  ok(guStart.empty.gym === 'Vegas' && guStart.emptyHome.gym === null && guStart.enter === 'Reno' && guStart.skip.gym === guStart.picked && guStart.chips === 5 && guStart.never.gym === 'Vegas' && guStart.reset && /Trip/.test(guStart.trip), 'gym screens: empty, skip and never-ask starts carry the gym', JSON.stringify({ ...guStart, hint:'' }));
  ok(guStart.row[0] && guStart.row[1] <= 390, 'gym screens: every Where chip, "+ Other gym" too, is on screen at 390 px without a swipe', JSON.stringify(guStart.row));
  // moving a past workout from History, and back
  await guDay(); const guIds = await p.evaluate(() => { const { SM, mk, set } = __G, aw = { away:{ trip:'x', date:'2026-01-01' } };
    set([mk('h', 3, SM, [[140,10],[140,9],[140,8]]), mk('t', 2, SM, [[60,10]], aw), mk('v', 1, SM, [[160,9],[160,8],[160,8]])]); state.tab = 'history'; save(); render(); return { SM, raw:JSON.stringify(state.sessions) }; });
  const guTag = {}; guTag.hotel = await p.$$eval('#gt-1', e => e.length); guTag.before = await p.textContent('#gt-2'); await p.click('#gt-2'); await p.click('#tag-gym-new'); await p.fill('#tag-gym-name', 'Vegas'); await p.click('#tag-gym-add');
  guTag.after = await p.textContent('#gt-2'); guTag.closed = await p.$$eval('#tagBox', e => e.length); guTag.moved = await p.evaluate(SM => [gymName(state.sessions[2].gym), targetFor({ ex:SM, sets:3, lo:8, hi:12 }, __G.ctx).w, exHistory(SM, null).pts.length], guIds.SM);
  await p.click('#gt-2'); guTag.pressed = await p.getAttribute(`#tag-gym-${await p.evaluate(() => state.gyms[0].id)}`, 'aria-pressed'); await p.click('#tag-gym-home');
  guTag.back = await p.evaluate(a => [JSON.stringify(state.sessions) === a.raw, targetFor({ ex:a.SM, sets:3, lo:8, hi:12 }, __G.ctx).w], guIds); guTag.home = await p.textContent('#gt-2');
  ok(guTag.hotel === 0 && /At another gym/.test(guTag.before) && /At Vegas/.test(guTag.after) && guTag.closed === 0 && guTag.moved.join() === 'Vegas,140,1' && guTag.pressed === 'true' && guTag.back[0] && guTag.back[1] === 160 && /At another gym/.test(guTag.home), 'gym screens: History moves a workout to a gym and back, updating the page', JSON.stringify(guTag));
  // the exercise page: a starting resistance per gym, and a note for what the chart leaves out
  const guEx = {}; await p.evaluate(() => { const { SM, mk, set } = __G, g = state.gyms[0].id; addGym('Reno'); set([mk('a', 3, SM, [[140,10]]), mk('b', 2, SM, [[145,10]]), mk('v', 1, SM, [[160,9]], { gym:g })]); state.base = {}; exPage = SM; render(); });
  const guFields = () => p.$$eval('input[data-base]', e => e.map(x => (x.dataset.gym ? gymName(x.dataset.gym) : 'Home') + '=' + x.value).join());
  guEx.f0 = await guFields(); await p.fill('#xp-base', '45'); await p.fill(`#xp-base-${await p.evaluate(() => state.gyms[0].id)}`, '0');
  guEx.saved = await p.evaluate(() => { const { SM } = __G; render(); return [baseOf(exById(SM), null), baseKnown(exById(SM), state.gyms[0].id), baseOf(exById(SM), state.gyms[0].id), baseKnown(exById(SM), state.gyms[1].id)]; });
  guEx.f1 = await guFields(); guEx.note = await p.textContent('#skipNote');
  await p.evaluate(() => { startSession(null, undefined, state.gyms[1].id); exPage = __G.SM; render(); }); guEx.there = await guFields(); guEx.head = await p.textContent('#xpGym');
  await p.evaluate(() => { state.active = null; exPage = __G.BB; render(); }); guEx.free = await guFields();
  ok(guEx.f0 === 'Home=,Vegas=' && guEx.f1 === 'Home=45,Vegas=0' && guEx.saved.join() === '45,true,0,false' && guEx.there === 'Home=45,Vegas=0,Reno=' && /Reno/.test(guEx.head) && guEx.free === 'Home=' && guEx.note === '1 workout at other gyms not shown.', 'gym screens: starting resistance per gym, only for machines done there', JSON.stringify(guEx));
  // finishing at another gym: the summary names it
  await guDay(); await p.click('#start-0'); await p.click('#rd-gym-new'); await p.fill('#rd-gym-name', 'Vegas'); await p.click('#rdStart');
  await p.evaluate(() => { state.active.items.forEach(it => it.sets.forEach(q => { q.w = '100'; q.r = '10'; q.done = true; })); finishSession(); });
  const guSum = await p.textContent('#sumGym'); await p.click('#closeSummary'); await p.click('#tab-history'); const guRow = await p.textContent('#gt-1');
  ok(/At Vegas/.test(guSum) && /At Vegas/.test(guRow), 'gym screens: the summary and History name the other gym', JSON.stringify([guSum, guRow]));
  // review fixes: a workout started by the coach or from a photo keeps the gym picked under "Where?"
  await guDay(); const guVia = await p.evaluate(() => { const { SM } = __G, g = addGym('Vegas'), out = {};
    emptyAt.gym = g; coach = { day:0, mode:'day', res:{ title:'', reply:'ok', changes:[], missing:[], items:[{ ex:SM, sets:3, lo:8, hi:12, rest:90 }] } }; coachApply(); out.coach = [state.active.gym === g, state.active.items[0].target.kind, emptyAt.gym]; state.active = null;
    emptyAt.gym = g; plog = { day:0, title:'', date:dkey(Date.now()), res:cleanPhoto({ done:false, exercises:[{ name:'Smith Machine Bench Press', sets:[{ reps:10 }] }] }) }; plogStart(); out.photo = [state.active.gym === g, state.active.items[0].target.kind]; state.active = null; plog = null;
    coach = { day:0, mode:'day', res:{ title:'', reply:'ok', changes:[], missing:[], items:[{ ex:SM, sets:3, lo:8, hi:12, rest:90 }] } }; coachApply(); out.home = ['gym' in state.active, state.active.items[0].target.w]; state.active = null; out.drew = !rescued; return out; });
  ok(guVia.coach.join() === 'true,new,' && guVia.photo.join() === 'true,new' && guVia.home.join() === 'false,140' && guVia.drew, 'gyms: a coach or photo start keeps the picked gym, and is home without one', JSON.stringify(guVia));
  // Claude's block review reads home numbers even during a workout at another gym; first time at home on a lift done elsewhere says so
  const guRev = await p.evaluate(() => { const { SM, mk, set, reset } = __G, out = {}; reset(); const g = addGym('Vegas'), pain = mk('a', 3, SM, [[140,10,2]]); pain.items[0].sets[0].rir = 2;
    set([pain, mk('b', 2, SM, [[145,10]]), mk('v', 1, SM, [[160,9]], { gym:g })]); state.block = { id:'k', n:1, start:Date.now() - 6*__G.W, weeks:6, intro:false, scheme:0 };
    const h = liftsText(analyzeBlock()); startSession(null, undefined, g); out.rev = liftsText(analyzeBlock()) === h && /2.0 reps in reserve/.test(h); state.active = null;
    set([mk('v', 1, SM, [[160,9]], { gym:g })]); state.days = [{ id:'d1', name:'Day', items:[{ ex:SM, sets:3, lo:8, hi:12 }] }]; startSession(state.days[0]); out.first = /First time on this one at your home gym/.test(sessionView()); state.active = null; return out; });
  ok(guRev.rev && guRev.first, 'gyms: the block review stays on home numbers mid-workout, and a first home machine says so', JSON.stringify(guRev));
  // renaming a gym keeps its id, numbers and workouts; a merge gives a nameless gym its real name
  await p.evaluate(() => { const { SM, mk, set, reset } = __G; reset(); const g = addGym('Las Vgas'); addGym('Reno'); setBase(SM, 20, g); set([mk('v', 1, SM, [[160,9]], { gym:g })]); state.tab = 'program'; render(); });
  const guRen = {}, guId = await p.evaluate(() => state.gyms[0].id), guAsk = async v => { p.once('dialog', d => v == null ? d.dismiss() : d.accept(v)); await p.$eval(`#gr-${guId}`, e => e.click()); return p.evaluate(() => state.gyms.map(q => q.name).join()); };
  guRen.set = await p.$$eval('#gymList .chip', e => e.length); guRen.cancel = await guAsk(null); guRen.blank = await guAsk('  '); guRen.taken = await guAsk('RENO'); guRen.ok = await guAsk('Las <b>Vegas');
  Object.assign(guRen, await p.evaluate(async () => { const { SM, mk, reset } = __G, id = state.gyms[0].id, o = { keep:gymOf(state.sessions[0]) === id && baseOf(exById(SM), id) === 20 && !!gymById(id) }, file = JSON.stringify({ data:{ ...state, timer:null } });
    reset(); state.sessions = [mk('z', 3, SM, [[150,9]], { gym:id })]; gymFix(state); o.was = state.gyms[0].name; await restoreFrom(file, 'history', true); o.merged = state.gyms.map(q => q.name).join(); return o; }));
  ok(guRen.set === 2 && guRen.cancel === 'Las Vgas,Reno' && guRen.blank === guRen.cancel && guRen.taken === guRen.cancel && guRen.ok === 'Las bVegas,Reno' && guRen.keep, 'gym screens: a gym can be renamed in Settings, never to a blank or taken name', JSON.stringify(guRen));
  ok(guRen.was === 'Other gym' && guRen.merged === 'Las bVegas,Reno', "gyms: a merge brings a nameless gym's real name", JSON.stringify(guRen));
  // starting resistance from a photo: the SDK is mocked, so the real request, the file box and every screen are used
  const bpPng = Buffer.from((await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 60; c.height = 80; c.getContext('2d').fillRect(5, 5, 20, 20); return c.toDataURL('image/png'); })).split(',')[1], 'base64');
  await p.evaluate(() => { window.__B = { reqs:[], replies:[], key:aiKey };
    class E extends Error {} const A = function(o){ __B.opts = o; this.beta = { messages:{ stream:(q, o) => (__B.sig = o && o.signal, { finalMessage:async () => { __B.reqs.push(JSON.parse(JSON.stringify(q))); const r = __B.replies.shift(); if (__B.hold) await __B.hold; if (r instanceof Error) throw r; return r; } }) } }; };
    ['AuthenticationError','PermissionDeniedError','RateLimitError','BadRequestError','APIConnectionTimeoutError','APIConnectionError','APIError'].forEach(n => { A[n] = class extends E {}; }); __B.A = A;
    __B.r = x => ({ source:'none', value:null, unit:'lb', measures:'starting', per_side:false, matches:true, sticker_text:'', brand:'', model:'', url:'', note:'', ...x });
    __B.msg = (x, urls) => ({ stop_reason:'end_turn', content:[{ type:'text', text:'Let me look {that} up.' }, ...(urls ? [{ type:'server_tool_use', id:'s1', name:'web_search', input:{} }, { type:'web_search_tool_result', tool_use_id:'s1', content:urls.map(url => ({ type:'web_search_result', url, title:'t', encrypted_content:'z' })) }] : []), { type:'text', text:JSON.stringify(__B.r(x)) }] });
    __B.reset = () => { __G.reset(); state.units = 'lb'; bfClose(); baseSrc = {}; __B.reqs = []; __B.replies = []; __B.hold = null; exPage = null; state.tab = 'train'; aiKey = 'k'; sdkP = Promise.resolve(A); }; });
  const bpShoot = async (sel, ...replies) => { await p.evaluate(L => { __B.replies = L.map(q => q.raw || __B.msg(q.r, q.urls)); }, replies); const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click(sel)]); await fc.setFiles({ name:'m.png', mimeType:'image/png', buffer:bpPng }); await p.waitForFunction(() => bfind && !bfind.busy); return bpNow(); };
  const bpNow = () => p.evaluate(() => { const g = state.gyms[0] && state.gyms[0].id, x = exById(__G.SM), q = i => baseKnown(x, i) ? baseOf(x, i) : '-'; return { home:q(null), gym:g ? q(g) : null, st:bfind && bfind.out && bfind.out.st, txt:bfind ? document.querySelector('.modal[aria-label="Find starting resistance"]').textContent : '', use:!!document.getElementById('bfUse'), link:(document.querySelector('#bfWhy a') || {}).href || '' }; });
  const bpPage = gym => p.evaluate(gym => { __B.reset(); if (gym){ const g = addGym('Vegas'); __G.set([__G.mk('v', 1, __G.SM, [[160,9]], { gym:g })]); } exPage = __G.SM; render(); }, gym);
  const bpStick = { source:'sticker', value:25, sticker_text:'Starting resistance 25 lb' }, bpUrl = 'https://www.lifefitness.com/smith', bpMaker = { source:'maker', value:30, brand:'Life Fitness', model:'Signature Smith', url:bpUrl };
  const bp = {}, bpGym = () => p.evaluate(() => state.gyms[0].id);
  // the workout's hint: the camera, for the gym you're at
  await p.evaluate(() => { __B.reset(); const g = addGym('Vegas'); state.days = [{ id:'d1', name:'Day', items:[{ ex:__G.SM, sets:3, lo:8, hi:12 }] }]; startSession(state.days[0], undefined, g); render(); document.querySelector('details.why').open = true; });
  bp.hint = await bpShoot('#bf-0', { r:bpStick }); bp.cam = await p.evaluate(() => document.getElementById('bfFile').getAttribute('capture'));
  bp.req = await p.evaluate(() => { const q = __B.reqs[0], c = q.messages[0].content; return { n:__B.reqs.length, img:c[0].type === 'image' && c[0].source.media_type === 'image/jpeg' && c[0].source.data.length > 50, name:c[1].text.includes('Smith Machine Bench Press'), tool:q.tools[0].type, fmt:q.output_config.format.type, gym:JSON.stringify(q).includes('Vegas') }; });
  await p.click('#bfClose'); bp.hintGone = await p.evaluate(() => !document.getElementById('bf-0'));
  ok(bp.hint.st === 'saved' && bp.hint.gym === 25 && bp.hint.home === '-' && bp.cam === 'environment' && /at Vegas/.test(bp.hint.txt) && bp.hintGone, 'base photo: the workout hint opens the camera and a sticker saves for the active gym only', JSON.stringify(bp));
  ok(bp.req.n === 1 && bp.req.img && bp.req.name && bp.req.tool === 'web_search_20250305' && bp.req.fmt === 'json_schema' && !bp.req.gym, 'base photo: the request has the photo, the exercise and web search, not the gym name', JSON.stringify(bp.req));
  // the exercise page: a button per field; Undo from the note under the field
  await bpPage(true); bp.ph = await p.evaluate(() => [...document.querySelectorAll('.baserow input')].every(i => { const c = document.createElement('canvas').getContext('2d'), s = getComputedStyle(i); c.font = s.font; return c.measureText(i.placeholder).width <= i.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight); }));
  ok(bp.ph, 'base photo: the gym fields show their whole example number', String(bp.ph));
  bp.gym = await bpShoot(`#xp-find-${await bpGym()}`, { r:bpStick }); bp.cam2 = await p.evaluate(() => document.getElementById('bfFile').getAttribute('capture'));
  await p.click('#bfClose'); bp.note = await p.textContent('.bfnote'); await p.click(`#bfundo-${await bpGym()}`); bp.undo = await bpNow();
  bp.homeOnly = await bpShoot('#xp-find', { r:bpStick }); await p.click('#bfUndo'); bp.undo2 = await bpNow(); bp.keys = await p.evaluate(() => ({ bad:'baseSrc' in state || 'bfind' in state, own:__G.SM in state.base }));
  ok(bp.gym.gym === 25 && bp.gym.home === '-' && bp.cam2 === null && /25 lb: from the sticker/.test(bp.note) && bp.undo.gym === '-' && bp.homeOnly.home === 25 && bp.homeOnly.gym === '-' && bp.undo2.home === '-' && !bp.keys.bad && !bp.keys.own, 'base photo: each field saves its own gym, and Undo clears it again', JSON.stringify(bp));
  // a maker's number needs a brand, a model and a page the search returned
  await bpPage(); bp.maker = await bpShoot('#xp-find', { r:bpMaker, urls:[bpUrl + '/'] });
  await bpPage(); bp.noUrl = await bpShoot('#xp-find', { r:bpMaker, urls:['https://other.com/'] });
  await bpPage(); bp.noModel = await bpShoot('#xp-find', { r:{ ...bpMaker, model:'' }, urls:[bpUrl] });
  await bpPage(); bp.http = await bpShoot('#xp-find', { r:{ ...bpMaker, url:'http://www.lifefitness.com/smith' }, urls:['http://www.lifefitness.com/smith'] });
  await bpPage(); bp.js = await bpShoot('#xp-find', { r:{ ...bpMaker, url:'javascript:alert(1)' }, urls:['javascript:alert(1)'] });
  ok(bp.maker.st === 'saved' && bp.maker.home === 30 && bp.maker.link === bpUrl, "base photo: a named model with the maker's page is saved with its link", JSON.stringify(bp.maker));
  ok([bp.noUrl, bp.noModel, bp.http, bp.js].every(q => q.st === 'suggest' && q.home === '-' && q.use) && !bp.noUrl.link && !bp.http.link && !bp.js.link, 'base photo: an unconfirmed page only suggests, and only https links show', JSON.stringify([bp.noUrl, bp.noModel, bp.http, bp.js]));
  // weak evidence: one tap to use it
  await bpPage(); bp.weak = await bpShoot('#xp-find', { r:{ source:'guess', value:20, note:'Typical for a <b>Smith</b><img src=x onerror=window.__xss=1>' } }); bp.inert = await p.evaluate(() => !document.querySelector('.modal[aria-label="Find starting resistance"] img:not(.plimg)') && !window.__xss); await p.click('#bfUse'); bp.used = await bpNow();
  for (const [k, x] of [['side', { per_side:true }], ['wrong', { matches:false }], ['misread', { sticker_text:'Max load 400 lb' }]]){ await bpPage(); bp[k] = await bpShoot('#xp-find', { r:{ ...bpStick, ...x } }); }
  ok(bp.weak.st === 'suggest' && bp.weak.home === '-' && bp.inert && bp.used.home === 20 && bp.used.st === 'saved', 'base photo: a guess only suggests, one tap uses it, and its text is escaped', JSON.stringify([bp.weak, bp.used, bp.inert]));
  ok([bp.side, bp.wrong, bp.misread].every(q => q.st === 'suggest' && q.home === '-') && /one side/.test(bp.side.txt), 'base photo: one side only, the wrong machine or a number not on the sticker is never saved by itself', JSON.stringify([bp.side, bp.wrong, bp.misread]));
  // a number that's already there (0 counts) is only replaced after asking
  const bpHave = async v => { await bpPage(); await p.evaluate(v => { setBase(__G.SM, v, null); render(); }, v); };
  await bpHave(45); bp.ask = await bpShoot('#xp-find', { r:bpStick }); await p.click('#bfKeep'); bp.kept = await bpNow(); await bpShoot('#xp-find', { r:bpStick }); await p.click('#bfUse'); bp.repl = await bpNow(); await p.click('#bfUndo'); bp.back = await bpNow();
  await bpHave(0); bp.zero = await bpShoot('#xp-find', { r:bpStick }); await bpHave(25); bp.same = await bpShoot('#xp-find', { r:bpStick });
  ok(bp.ask.st === 'ask' && bp.ask.home === 45 && /45 lb/.test(bp.ask.txt) && /25 lb/.test(bp.ask.txt) && bp.kept.home === 45 && bp.repl.home === 25 && bp.back.home === 45 && bp.zero.st === 'ask' && bp.zero.home === 0 && bp.same.st === 'same', 'base photo: an existing number asks first, and Undo brings it back', JSON.stringify([bp.ask, bp.kept, bp.repl, bp.back, bp.zero, bp.same]));
  // units, limits and answers without a number
  await bpPage(); bp.kg = await bpShoot('#xp-find', { r:{ source:'sticker', value:20, unit:'kg', sticker_text:'20 kg' } });
  await bpPage(); await p.evaluate(() => { state.units = 'kg'; render(); }); bp.toKg = await bpShoot('#xp-find', { r:{ ...bpStick, value:45, sticker_text:'45 LB' } });
  ok(bp.kg.st === 'saved' && bp.kg.home === 44 && /Listed as 20 kg/.test(bp.kg.txt) && bp.toKg.home === 20.5, 'base photo: kg and lb stickers are converted to your units', JSON.stringify([bp.kg, bp.toKg]));
  bp.out = await p.evaluate(() => { state.units = 'lb'; const c = x => cleanBase(__B.r({ source:'sticker', sticker_text:'500 -5 1000 25', ...x }), []); return [{ value:1000 }, { value:-5 }, { value:500, unit:'kg' }, { value:'25' }, { value:1e999 }, { value:NaN }, { value:25, unit:'stone' }, { value:null }, { value:25, source:'none' }].map(c).map(q => q.v); });
  await bpPage(); bp.big = await bpShoot('#xp-find', { r:{ ...bpStick, value:4000, sticker_text:'4000' } }); await bpPage(); bp.none = await bpShoot('#xp-find', { r:{ note:'No sticker in view.' } });
  ok(bp.out.every(v => v === null) && bp.big.st === 'none' && bp.big.home === '-' && !bp.big.use && bp.none.st === 'none' && bp.none.home === '-' && !bp.none.use && /No sticker in view/.test(bp.none.txt), "base photo: out-of-range numbers and can't tell save nothing", JSON.stringify([bp.out, bp.big, bp.none]));
  // a paused search is sent back unchanged and goes on; every error says what's wrong and saves nothing
  await bpPage(); bp.pause = await bpShoot('#xp-find', { raw:{ stop_reason:'pause_turn', content:[{ type:'server_tool_use', id:'s0', name:'web_search', input:{} }, { type:'web_search_tool_result', tool_use_id:'s0', content:[{ type:'web_search_result', url:bpUrl }] }] } }, { r:bpMaker });
  bp.pauseReq = await p.evaluate(() => [__B.reqs.length, __B.reqs[1].messages.map(m => m.role).join(), __B.reqs[1].messages[1].content[0].id]);
  ok(bp.pause.st === 'saved' && bp.pause.home === 30 && bp.pauseReq.join() === '2,user,assistant,s0', 'base photo: a paused search continues, and its results still count', JSON.stringify([bp.pause, bp.pauseReq]));
  const bpErr = async (...replies) => { await bpPage(); const q = await bpShoot('#xp-find', ...replies); return q.home === '-' && !q.use ? await p.textContent('#bfErr') : 'saved'; }, bpText = text => ({ raw:{ stop_reason:'end_turn', content:[{ type:'text', text }] } });
  bp.err = { refused:await bpErr({ raw:{ stop_reason:'refusal', content:[] } }), schema:await bpErr({ raw:{ stop_reason:'schema_enforcement_failed', content:bpText(JSON.stringify(bpStick)).raw.content } }), bad:await bpErr(bpText('sorry')), empty:await bpErr({ raw:{ stop_reason:'end_turn', content:[] } }), shape:await bpErr(bpText('{"value":25}')), long:await bpErr({ raw:{ stop_reason:'max_tokens', content:[] } }), paused:await bpErr(...Array(6).fill({ raw:{ stop_reason:'pause_turn', content:[] } })) };
  bp.pre = await p.evaluate(() => { const out = {}, go = () => { exPage = __G.SM; render(); document.getElementById('xp-find').click(); return document.getElementById('bfErr').textContent; }; __B.reset(); aiKey = ''; out.nokey = go(); out.setup = !!document.getElementById('bfSetup');
    __B.reset(); Object.defineProperty(navigator, 'onLine', { value:false, configurable:true }); out.offline = go(); delete navigator.onLine; out.sent = __B.reqs.length; __B.reset(); out.auth = aiFail(aiErr(new __B.A.AuthenticationError('x'), __B.A)); return out; });
  ok(/declined/.test(bp.err.refused) && ['schema', 'bad', 'empty', 'shape'].every(k => /unexpected shape/.test(bp.err[k])) && /ran out of room/.test(bp.err.long) && /too long/.test(bp.err.paused), 'base photo: refused, malformed and endless answers each say so', JSON.stringify(bp.err));
  ok(/Add your Claude API key/.test(bp.pre.nokey) && bp.pre.setup && /No connection/.test(bp.pre.offline) && bp.pre.sent === 0 && /key didn't work/.test(bp.pre.auth), 'base photo: no key and no connection say so before the camera opens', JSON.stringify(bp.pre));
  // one side only: double is one tap, also over a number that's there
  const bpSide = { r:{ ...bpStick, per_side:true, sticker_text:'25 lb per arm' } }, bpBtns = () => p.$$eval('#bfUse, #bfDbl, #bfKeep', L => L.map(b => b.textContent).join('|'));
  await bpPage(); await bpShoot('#xp-find', bpSide); bp.dBtns = await bpBtns(); await p.click('#bfDbl'); bp.dbl = await bpNow(); await p.click('#bfClose'); bp.dNote = await p.textContent('.bfnote'); await p.click('#bfundo-home'); bp.dUndo = await bpNow();
  await bpHave(45); await bpShoot('#xp-find', bpSide); bp.dAsk = await bpBtns(); await p.click('#bfDbl'); bp.dRepl = await bpNow(); await p.click('#bfUndo'); bp.dBack = await bpNow();
  await bpHave(25); await bpShoot('#xp-find', bpSide); bp.dHalf = await bpBtns(); await bpHave(50); bp.dSame = await bpShoot('#xp-find', bpSide);
  bp.dCalc = await p.evaluate(() => [{ value:600 }, { value:0 }, { value:20, unit:'kg' }, { value:25, per_side:false }].map(x => cleanBase(__B.r({ source:'guess', per_side:true, ...x }), []).dbl));
  ok(bp.dBtns === 'Use 25 lb|Use double (50 lb)' && bp.dbl.home === 50 && bp.dbl.st === 'saved' && /50 lb: double 25 lb/.test(bp.dNote) && bp.dUndo.home === '-' && bp.dAsk === 'Replace with 25 lb|Use double (50 lb)|Keep 45 lb' && bp.dRepl.home === 50 && bp.dBack.home === 45 && bp.dHalf === 'Use double (50 lb)|Keep 25 lb' && bp.dSame.st === 'same' && /double the 25 lb/.test(bp.dSame.txt) && JSON.stringify(bp.dCalc) === '[null,null,88.25,null]', 'base photo: a number for one side offers double, and Undo restores what was there', JSON.stringify(bp, (k, v) => k && !/^d/.test(k) && k in bp ? undefined : v));
  // a sticker number with the other unit after it, or one that isn't a starting resistance, only suggests
  bp.str = await p.evaluate(() => [['Start 20 kg / 45 lb', 20, 'lb'], ['Start 20 kg / 45 lb', 45, 'lb'], ['Start 20 kg / 45 lb', 20, 'kg'], ['Start weight 45', 45, 'lb'], ['Max 45 lb', 45, 'lb', 'other']].map(([sticker_text, value, unit, measures = 'starting']) => cleanBase(__B.r({ source:'sticker', sticker_text, value, unit, measures }), []).strong));
  ok(bp.str.join() === 'false,true,true,true,false', 'base photo: a mixed-up unit or some other number on the sticker is not strong evidence', JSON.stringify(bp.str));
  // a reply that stalls ends by itself; Cancel stops the request too
  await bpPage(); await p.evaluate(() => { bfWait = 150; __B.hold = new Promise(() => {}); }); bp.hung = await bpShoot('#xp-find', { r:bpStick }); bp.hungErr = await p.textContent('#bfErr'); bp.hungAb = await p.evaluate(() => { bfWait = 300000; return __B.sig.aborted; });
  ok(bp.hung.home === '-' && /took too long/.test(bp.hungErr) && bp.hungAb, 'base photo: a stalled reply times out and is stopped', JSON.stringify([bp.hung, bp.hungErr, bp.hungAb]));
  // closing while Claude is looking saves nothing; no button on hotel days or for free weights
  await bpPage(); await p.evaluate(x => { __B.hold = new Promise(r => { __B.go = r; }); __B.replies = [__B.msg(x)]; }, bpStick); { const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#xp-find')]); await fc.setFiles({ name:'m.png', mimeType:'image/png', buffer:bpPng }); }
  await p.waitForFunction(() => __B.reqs.length === 1); await p.click('#bfClose'); bp.cancel = await p.evaluate(() => __B.sig.aborted); await p.evaluate(async () => { __B.go(); await new Promise(r => setTimeout(r, 50)); }); bp.closed = await bpNow();
  bp.where = await p.evaluate(() => { const { SM, BB } = __G, has = id => { exPage = id; render(); return !!document.getElementById('xp-find'); }, out = [has(SM), has(BB)]; state.active = { id:'h', dayName:'Hotel', start:Date.now(), items:[], away:{ trip:'x', date:'2026-01-01' } }; out.push(has(SM)); state.active = null; aiKey = ''; state.aiHide = true; out.push(has(SM)); delete state.aiHide; aiKey = __B.key; sdkP = null; __B.reset = null; bfClose(); baseSrc = {}; return out; });
  ok(bp.cancel && bp.closed.home === '-' && !bp.closed.txt && bp.where.join() === 'true,false,false,false', 'base photo: closing early saves nothing; hidden on hotel days, for free weights and with Claude turned off', JSON.stringify([bp.closed, bp.where]));
  // calibration set: asks at a number from the set just done, skips after a set to failure, and can be undone
  const calT = await p.evaluate(() => { const out = {}, $ = id => document.getElementById(id), tap = id => $(id).click(), CE = lib().find(e => e.n === 'Wide-Grip Lat Pulldown').id;
    const start = (n = 4, w4 = '52.5') => { __G.reset(); state.askReady = false; state.tab = 'train'; const sets = Array.from({ length:n }, (_, k) => ({ w:k === n - 1 ? w4 : '52.5', r:'12', done:false }));
      const it = { ex:CE, sets, lo:8, hi:12, rest:90, targetSets:n, target:{ w:52.5, reps:sets.map(() => 12), kind:'same', why:'' }, cal:true }; calSync(it); state.active = { id:'c', dayId:null, dayName:'T', start:Date.now(), items:[it], lastDone:null }; render(); return it; };
    const go = (it, k, r, rir) => { it.sets[k].r = String(r); tap('ck-0-' + k); if (rir != null) tap(`rir-0-${k}-${rir}`); }, box = () => document.querySelector('.exc').textContent;
    let it = start(); out.first = it.sets[3].tag; out.wait = !$('cal-0-0') && /After set 3/.test(box());
    go(it, 0, 16, 1); go(it, 1, 14, 0); go(it, 2, 10); out.rirAsk = /RIR\) on set 3/.test(box()) && !$('cal-0-0');
    tap('rir-0-2-0'); out.zero = !it.sets[3].tag && !$('cal-0-0') && /set 3 already went to failure/.test(box()); go(it, 3, 8); out.zeroSaved = state.calib.length; out.zeroRir = it.sets[3].rir == null && !!$('rir-0-3-1');
    it = start(); go(it, 0, 14, 2); go(it, 1, 12, 2); go(it, 2, 10, 2); out.at = calState(it).at; out.text = /stopped at 9 reps/.test(box());
    tap('cal-0-1'); out.g1 = it.sets[3].guess; tap('cal-0-1'); out.g0 = it.sets[3].guess == null; tap('cal-0-1');
    tap('rir-0-2-4'); out.moved = it.sets[3].guess == null && calState(it).at; tap('rir-0-2-2'); tap('cal-0-1');
    go(it, 3, 11); out.saved = state.calib.map(c => [c.guess, c.actual]).join(); out.res = /guessed 1 left at 9, and you actually had 2/.test(box());
    const inp = $('r-0-3'); inp.value = '12'; inp.dispatchEvent(new Event('input', { bubbles:true })); out.fixed = state.calib[0].actual === 3 && it.sets[3].calRes.actual === 3;
    tap('ck-0-3'); out.undone = state.calib.length === 0 && !it.sets[3].calRes && it.sets[3].rir == null && it.sets[3].guess === 1; tap('ck-0-3'); out.again = state.calib.length;
    tap('addset-0'); out.added = it.sets.length === 5 && !it.sets[4].tag && !$('cal-0-0'); tap('rmset-0'); tap('rmset-0'); tap('rmset-0'); out.removed = it.sets.length === 3 && state.calib.length === 0;
    it = start(); go(it, 0, 14, 2); go(it, 1, 12, 2); tap('addset-0'); out.shift = [it.sets[3].tag, it.sets[4].tag].join();
    it = start(); go(it, 0, 14, 2); go(it, 1, 12, 2); go(it, 2, 10, 2); go(it, 3, 11); out.noGuess = state.calib.length;
    it = start(4, '42.5'); go(it, 0, 14, 2); go(it, 1, 12, 2); go(it, 2, 10, 2); out.lighter = calState(it).at; tap('cal-0-2'); it.sets[3].w = '52.5'; go(it, 3, 11); out.wMoved = state.calib.length;
    it = start(); go(it, 0, 14, 2); go(it, 1, 12, 2); go(it, 2, 10, 2); tap('cal-0-0'); go(it, 3, 7); out.under = state.calib.length === 1 && state.calib[0].actual === -2 && /not counted/.test(box());
    // a result saved by the older version comes back out when its set is unchecked
    it = start(); it.sets.forEach(q => { q.done = true; q.rir = 0; }); it.sets[3].guess = 0; it.sets[3].calRes = { guess:0, actual:-4 }; state.calib = [{ at:5, ex:CE, guess:1, actual:1 }, { at:9, ex:CE, guess:0, actual:-4 }]; render(); tap('ck-0-3'); out.old = state.calib.map(c => c.at).join();
    const bias = L => { state.calib = L.map(([guess, actual]) => ({ at:1, ex:CE, guess, actual })); return calBias(); };
    out.bias = [bias([[1,1],[0,-4]]), bias([[1,3],[0,-4],[1,3]]), bias([[3,1],[2,0]])].join();
    out.at2 = [[17,0],[12,1],[8,1],[5,1],[2,1]].map(([r, rir]) => { const s = calState({ cal:true, ex:CE, sets:[{ w:'50', r:String(r), rir, done:true }, { w:'50', r:'12' }] }); return s.at || s.st; }).join();
    state.tab = 'progress'; state.calib = [{ at:1, ex:CE, guess:0, actual:-4 }]; render(); __G.reset(); return out; });
  ok(calT.first === 'F' && calT.wait && calT.rirAsk && calT.zero && calT.zeroSaved === 0 && calT.zeroRir, 'calibration: skipped when the set before went to failure', JSON.stringify(calT));
  ok(calT.at === 9 && calT.text && calT.at2 === 'zero,9,6,3,off' && calT.lighter > 9, 'calibration: the stopping point comes from the set just done', JSON.stringify(calT));
  ok(calT.g1 === 1 && calT.g0 && calT.moved === 10 && calT.saved === '1,2' && calT.res && calT.fixed && calT.undone && calT.again === 1 && calT.removed && calT.old === '5', 'calibration: guesses and results can be taken back', JSON.stringify(calT));
  ok(calT.added && calT.shift === ',F' && calT.noGuess === 0 && calT.wMoved === 0, 'calibration: added sets, no guess and a changed weight record nothing wrong', JSON.stringify(calT));
  ok(calT.under && calT.bias === '0,2,-2', 'calibration: ending under the stopping point never counts, old results included', JSON.stringify(calT));
  // several cable machines at one gym: numbers stay apart, everything else counts together
  const mc = await p.evaluate(() => { const out = {}, { mk, W, S } = __G, $ = id => document.getElementById(id), tap = id => $(id).click(), CE = __G.F('Overhead Cable Extension').id, PD = __G.F('Lat Pulldown').id, DB = __G.F('Hammer Curl').id;
    const fresh = () => { __G.reset(); state.machs = []; delete state.machOff; machUI = null; xpMach = undefined; exPage = null; state.askReady = false; state.tab = 'train'; state.block = { id:'b', n:1, start:Date.now() - 2*W, weeks:6, intro:false, scheme:0 }; };
    const T = (ex, m) => { expoCache.key = ''; return (m === undefined ? f => f() : f => atMach(m, f))(() => targetFor({ ex, sets:3, lo:8, hi:12 }, __G.ctx)); }, tag = (s, m) => { s.items[0].mach = m; return s; };
    // labels
    fresh(); const LF = addMach('Life Fitness'), FM = addMach('freemotion'), HO = addMach('Hoist'), L = id => machById(id);
    out.dup = addMach('hoist') === HO && machList().length === 3;
    out.lab = [labelsOf(L(LF)).map(q => q[0]).slice(-1)[0], labelsOf(L(FM)).map(q => q[0]).slice(0, 6).join(), labelsOf(L(FM)).slice(-1)[0][0], stackStep(L(HO), 60), stackStep(L(HO), 120)].join('|');
    out.guess = [[22.5], [52.5, 47.5], [17], [40], [135], [22.5, 17], [0]].map(w => (id => id ? machName(id)[0] : '-')(machGuess(w))).join('');
    // apart: targets, last time, records; together: not a layoff
    state.sessions = [tag(mk('a', 4, CE, [[22.5,12],[22.5,11],[22.5,10]]), LF), tag(mk('b', 3, CE, [[17,10],[17,9],[17,8]]), FM), tag(mk('c', 1, CE, [[40,12],[40,11],[40,10]]), HO)];
    const lf = T(CE, LF), fm = T(CE, FM), ho = T(CE, HO); out.t = [lf.w, lf.kind, fm.w, fm.reps[0], ho.w, ho.kind].join('|'); out.last = T(CE).w === ho.w && lastPerf(CE).sets[0].w === '40'; out.word = fm.why;
    out.pr = [atMach(FM, () => prHistory(CE, null, false).n), sessionPRs([{ ex:CE, mach:FM, sets:[S(20, 10)] }], undefined, false, null).prs.length, sessionPRs([{ ex:CE, mach:HO, sets:[S(20, 10)] }], undefined, false, null).prs.length].join();
    out.vol = analyzeBlock({ start:Date.now() - 6*W, end:Date.now(), n:1, weeks:6 }).ex.find(r => r.id === CE).sets;
    const up = (w, m, ex = CE) => { state.sessions = [tag(mk('a', 1, ex, [[w,12],[w,12],[w,12]]), m)]; const t = T(ex, m); return t.kind + t.w; }; out.up = [up(40, FM), up(180, HO, PD), up(72.5, LF), up(97.5, LF)].join(); out.top = /top of the Life Fitness's stack/.test(T(CE, LF).why);
    // first time on a machine: a guess through the pulleys, lighter; none for fixed stations, unknown pulleys or old weights
    const g = (L, m, ex = CE) => { state.sessions = L; const t = T(ex, m); return t.kind + t.w; };
    out.est = [g([tag(mk('a', 1, CE, [[22.5,12]]), LF)], FM), g([tag(mk('a', 1, CE, [[22.5,12]]), LF)], HO), g([tag(mk('a', 1, CE, [[40,12]]), HO)], LF), g([tag(mk('a', 1, CE, [[17,12]]), FM)], LF), g([tag(mk('a', 1, PD, [[90,12]]), HO)], LF, PD), g([tag(mk('a', 9, CE, [[22.5,12]]), LF)], FM)].join();
    // nothing tagged: the same numbers as with no machines at all
    const plain = [mk('a', 3, CE, [[20,10],[20,9],[20,8]]), mk('b', 2, CE, [[20,11],[20,10],[20,9]])]; state.sessions = plain; const t1 = JSON.stringify(T(CE)); state.machs = []; out.same = t1 === JSON.stringify(T(CE)); 
    // in a workout, by tapping
    fresh(); state.sessions = [mk('a', 3, CE, [[22.5,14],[22.5,11]]), mk('b', 2, CE, [[17,11],[17,10]]), mk('c', 1, DB, [[30,10]])];
    state.days = [{ id:'d1', name:'Arms', items:[{ ex:CE, sets:3, lo:8, hi:15, rest:90 }, { ex:DB, sets:3, lo:8, hi:12, rest:90 }] }]; startSession(state.days[0], null); const it = () => state.active.items[0];
    out.ask = !!$('mach-set-0') && !$('mach-set-1'); tap('mach-set-0'); ['ma-LifeFitness','ma-FreeMotion','ma-Hoist'].forEach(tap);
    const sel = machGroups().map(g => g.ws[0] + ':' + machName(machSel(g))).join(); out.sel = sel; tap('machSave'); tap('machClose');
    out.tagged = state.sessions.slice(0, 2).map(s => machName(s.items[0].mach)).join(); out.auto = machName(it().mach) + it().sets[0].w; const ids = Object.fromEntries(machList().map(m => [m.name[0], m.id]));
    out.chips = [...document.querySelectorAll('.machrow .chip')].map(b => b.textContent.trim()).join('|');
    tap('mp-0-' + ids.L); out.sw = [it().sets[0].w, it().sets[0].r, it().target.kind].join(); const before = JSON.stringify(it().sets); tap('mp-0-' + ids.H); out.ho = [it().sets[0].w, it().target.kind, it().target.why].join('|'); tap('mp-0-' + ids.L); out.back = JSON.stringify(it().sets) === before;
    setPastMach(state.sessions[1].items[0], null); render(); out.nag = !!$('mach-sort-0'); tap('mach-sort-0'); tap('mg-0-x'); tap('machClose'); out.nag = out.nag && !$('mach-sort-0'); setPastMach(state.sessions[1].items[0], ids.F); save();
    tap('ck-0-0'); tap('mp-0-' + ids.F); out.mid = it().sets[0].w === '22.5' && it().sets[1].w === '17'; tap('mp-0-' + ids.L);
    out.card = /Last time on the Life Fitness/.test(document.querySelector('.exc').textContent); tap('xpm-0'); out.xp = document.querySelectorAll('.modal .chip[aria-pressed=true]').length === 1; tap('xm-' + ids.H); out.xpNone = /No workouts on the Hoist/.test(document.querySelector('.modal').textContent); tap('exPageClose');
    it().sets.forEach((q, k) => { if (!q.done) tap('ck-0-' + k); }); finishSession(); out.kept = machName(state.sessions[3].items[0].mach); summary = null; out.txt = /on the Life Fitness cable machine/.test(sessText(state.sessions[3]));
    // changing an earlier one, and back
    const s0 = state.sessions[0], j0 = JSON.stringify(s0); setPastMach(s0.items[0], ids.H); const moved = s0.items[0].mach0 !== undefined; setPastMach(s0.items[0], ids.L); out.undo = moved && JSON.stringify(s0) === j0;
    ['progress','history','program','train'].forEach(t => { state.tab = t; render(); }); out.live = !document.getElementById('rzSave');
    // cleaning: a missing machine comes back, a broken one is fixed
    const st = JSON.parse(JSON.stringify(state)); st.machs = [{ id:'a b!', name:'x' }, { id:'ok1', name:'<i>A"', step:'5', start:-1, k:7, plates:['a', 10, 20] }]; cleanState(st); out.clean = JSON.stringify(st.machs[0]) + st.machs.length + st.sessions.every(s => s.items.every(i => !i.mach || st.machs.some(m => m.id === i.mach)));
    state.machs = [{ id:'z', name:'Hoist' }]; const away = { away:{ trip:'t' }, items:[{ ex:CE, mach:'z' }] }; out.away = machOf(away, away.items[0]) === null && machOf({ gym:'g' }, away.items[0]) === null && ctxMach(exById(CE), 'g') === null;
    fresh(); state.machs = undefined; render(); return out; });
  ok(mc.dup && mc.lab === '97.5|3,7,10,13,17,20|80|10|15' && mc.guess === 'LLF-H--', 'cable machines: labels, steps and which machine a weight points to', JSON.stringify(mc));
  ok(mc.t === '22.5|same|17|11|40|same' && mc.up === 'up43,up195,up77.5,same97.5' && mc.top && mc.last && /last time on this machine/.test(mc.word) && mc.pr === '1,1,0' && mc.vol === 9, 'cable machines: targets, last time and records stay apart, sets count together', JSON.stringify(mc));
  ok(mc.est === 'new20,new40,new17.5,new12.5,new,new' && mc.same, 'cable machines: a first guess goes through the pulleys and stays light', JSON.stringify(mc));
  ok(mc.ask && mc.sel === '17:FreeMotion,22.5:Life Fitness' && mc.tagged === 'Life Fitness,FreeMotion' && mc.auto === 'FreeMotion17' && mc.sw.startsWith('22.5,15') && mc.ho.startsWith('30|new') && mc.chips === 'Life Fitness 22.5|FreeMotion 17|Hoist ~30' && mc.back && mc.mid && mc.nag, 'cable machines: set up, sort earlier workouts and switch mid-workout', JSON.stringify(mc));
  ok(mc.card && mc.xp && mc.xpNone && mc.kept === 'Life Fitness' && mc.txt && mc.undo && mc.live && mc.away, 'cable machines: shown everywhere, saved, and undone exactly', JSON.stringify(mc));
  ok(mc.clean === '{"id":"ok1","name":"iA","step":5,"plates":[10,20]}3true', 'cable machines: damaged data is repaired without mixing numbers', JSON.stringify(mc));
  await p.evaluate(() => { __G.reset(); ready = null; exPage = null; tagAt = null; state.tab = 'train'; render(); });
  ok(errs.length === 0, 'no page errors', errs.join('\n'));
  // damaged saved data: rescue screen, and the stored data is not overwritten
  for (const [name, raw] of [['unreadable', '{"v":1,"units":"lb","days":[],"sessions":[{"id":"a"'], ['wrong-typed', JSON.stringify({ v:1, units:'lb', days:[], sessions:[{ id:'s', dayId:'d', start:1, end:2, items:[] }], body:'oops', goals:5 })]]){
    const qc = await b.newContext(), q = await qc.newPage(); const qe = []; q.on('pageerror', e => qe.push(e.message));
    await q.addInitScript(r => { if (!localStorage.getItem('test-seeded')){ localStorage.setItem('test-seeded', '1'); localStorage.setItem('iron-log-v1', r); } }, raw);
    await q.goto('file://' + path.resolve(__dirname, '../index.html')); await q.waitForSelector('#rzSave, #tab-train', { timeout:8000 }); await q.waitForTimeout(400);
    const res = await q.evaluate(() => ({ rescue:!!document.getElementById('rzSave'), kept:localStorage.getItem('iron-log-v1'), n:typeof state !== 'undefined' ? state.sessions.length : -1, tabs:['train','body','program','history','progress'].every(t => { state.tab = t; render(); return !document.getElementById('rzSave'); }) }));
    if (name === 'unreadable'){ ok(res.rescue && res.kept === raw, `${name} save opens rescue and is kept`, JSON.stringify({ rescue:res.rescue, same:res.kept === raw, qe }));
      // storage is checked before the page reloads: headless Chromium on file:// drops some writes across a reload
      const fr = await q.evaluate(() => { const b = document.getElementById('rzFresh'); b.click(); b.click(); return { app:localStorage.getItem('iron-log-v1') === null, aside:localStorage.getItem('iron-log-v1-before-rescue') }; });
      ok(fr.app && fr.aside === raw, 'rescue can start over and keeps the damaged data aside', JSON.stringify({ app:fr.app, aside:fr.aside === raw })); }
    else ok(!res.rescue && res.n === 1 && res.tabs && !qe.length, `${name} save is repaired and every tab opens`, JSON.stringify({ res, qe }));
    await qc.close(); }
  console.log(`${passes} passed, ${fails} failed`); await b.close(); process.exit(fails ? 1 : 0);
})();
