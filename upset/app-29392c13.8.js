const FIELD = {
  w: t => {
    const i = +t.dataset.i, x = S.active && S.active.ex[i]; if (!x) return;
    const j = +t.dataset.j, old = x.sets[j].w; x.sets[j].w = t.value; fixDrops(x, j);
    for (let k = j + 1; k < x.sets.length; k++) {
      const s = x.sets[k]; if (s.done || s.t !== x.sets[j].t) continue;
      let v = null;
      if (s.w === '' || s.w === old) v = t.value;
      if (v != null) { s.w = v; const el = document.getElementById(`w_${x.id}_${k}`); if (el) el.value = v; fixDrops(x, k); }
    }
    updMeter(i); updPlate(i); saveActive();
  },
  r: t => { const i = +t.dataset.i, x = S.active && S.active.ex[i]; if (!x) return; x.sets[+t.dataset.j].r = t.value; updMeter(i); saveActive(); },
  r2: t => { const i = +t.dataset.i, x = S.active && S.active.ex[i]; if (!x) return; x.sets[+t.dataset.j].r2 = t.value; updMeter(i); saveActive(); },
  w2: t => {
    const i = +t.dataset.i, x = S.active && S.active.ex[i]; if (!x) return;
    const j = +t.dataset.j, old = x.sets[j].w2; x.sets[j].w2 = t.value;
    for (let k = j + 1; k < x.sets.length; k++) { const q = x.sets[k]; if (q.done || q.t === 'W' || !(q.w2 === '' || q.w2 === old)) continue; q.w2 = t.value; const el = document.getElementById(`w2_${x.id}_${k}`); if (el) el.value = t.value; }
    updMeter(i); saveActive();
  },
  dw: t => { const i = +t.dataset.i, j = +t.dataset.j, x = S.active && S.active.ex[i], s = x && x.sets[j], q = s && s.d && s.d[+t.dataset.k]; if (!q) return; q.w = t.value; q.m = true; fixDrops(x, j); updMeter(i); saveActive(); },
  dr: t => { const i = +t.dataset.i, x = S.active && S.active.ex[i], s = x && x.sets[+t.dataset.j], q = s && s.d && s.d[+t.dataset.k]; if (!q) return; q.r = t.value; updMeter(i); saveActive(); },
  hw: t => { const x = S.hed && S.hed.ex[+t.dataset.i], q = x && x.sets[+t.dataset.j]; if (!q) return; const v = String(t.value).trim(); q.w = v === '' ? null : wTake(x.e, v); },
  hr: t => { const x = S.hed && S.hed.ex[+t.dataset.i], q = x && x.sets[+t.dataset.j]; if (!q) return; const v = parseInt(t.value, 10); q.r = v > 0 ? Math.min(v, isT(x.e) ? 600 : 300) : null; },
  hl: t => { const x = S.hed && S.hed.ex[+t.dataset.i], q = x && x.sets[+t.dataset.j]; if (!q || !q.lr) return; const v = parseInt(t.value, 10); q.lr[0] = v > 0 ? Math.min(v, 300) : 0; q.r = q.lr[0] && q.lr[1] ? Math.min(q.lr[0], q.lr[1]) : null; },
  hrr: t => { const x = S.hed && S.hed.ex[+t.dataset.i], q = x && x.sets[+t.dataset.j]; if (!q || !q.lr) return; const v = parseInt(t.value, 10); q.lr[1] = v > 0 ? Math.min(v, 300) : 0; q.r = q.lr[0] && q.lr[1] ? Math.min(q.lr[0], q.lr[1]) : null; },
  hws: t => { const x = S.hed && S.hed.ex[+t.dataset.i], q = x && x.sets[+t.dataset.j]; if (!q || !q.ws) return; const v = String(t.value).trim(); q.ws[+t.dataset.k] = v === '' ? 0 : wTake(x.e, v) || 0; q.w = Math.min(+q.ws[0] || 0, +q.ws[1] || 0); },
  hdw: t => { const x = S.hed && S.hed.ex[+t.dataset.i], q = x && x.sets[+t.dataset.j] && (x.sets[+t.dataset.j].d || [])[+t.dataset.k]; if (!q) return; const v = String(t.value).trim(); q.w = v === '' ? null : wTake(x.e, v); },
  hdr: t => { const x = S.hed && S.hed.ex[+t.dataset.i], q = x && x.sets[+t.dataset.j] && (x.sets[+t.dataset.j].d || [])[+t.dataset.k]; if (!q) return; const v = parseInt(t.value, 10); q.r = v > 0 ? Math.min(v, 300) : null; },
  pname: t => { if (S.plan) { S.plan.name = t.value.slice(0, 24); savePlan(); } },
  dn: t => { const i = +t.dataset.d, d = S.plan && S.plan.days[i]; if (d) { d.name = t.value.trim() ? t.value.slice(0, 30) : `Day ${i + 1}`; savePlan(); } },
  sw: t => {
    const k = t.dataset.k, it = item(k), j = +t.dataset.j, v0 = wVal(t); if (!it || v0 === undefined) return;
    const dayId = dayIdOf(k), v = v0 === '' ? '' : (isAs(it.e) && v0 ? -1 : 1) * fromU(it.e, v0), tg = target(it, false, dayId);
    if (!tg.sets[j]) return;
    const cur = tg.sets.map((x, i) => num(effW(it, tg, i))), kind = tg.sets[j].t;
    const idx = tg.sets.map((x, i) => i).filter(i => i === j || (i > j && tg.sets[i].t === kind && cur[i] === cur[j]));
    beginW(it, dayId);
    if (kind === 'W') delete it.wu;
    if (it.mode !== 'each' && idx.length === tg.sets.length) it.w = v;
    else { toEach(it, dayId); idx.forEach(i => { if (it.list[i]) it.list[i].w = v; }); }
    markW(it); savePlan(); patchNx(k);
  },
  sw2: t => {
    const k = t.dataset.k, it = item(k), j = +t.dataset.j, v0 = wVal(t); if (!it || v0 === undefined) return;
    const dayId = dayIdOf(k), v = v0 === '' ? '' : fromU(it.e, v0), tg = target(it, false, dayId); if (!tg.sets[j] || !tg.sep) return;
    const cur = tg.sets.map((x, i) => num(effW2(it, tg, i))), idx = tg.sets.map((x, i) => i).filter(i => i === j || (i > j && tg.sets[i].t === 'N' && cur[i] === cur[j]));
    beginW(it, dayId);
    if (it.mode !== 'each' && idx.length === tg.sets.filter(x => x.t === 'N').length) it.w2 = v;
    else { toEach(it, dayId); idx.forEach(i => { if (it.list[i]) it.list[i].w2 = v; }); }
    markW(it); savePlan(); patchNx(k);
  },
  sr2: t => {
    const k = t.dataset.k, it = item(k), j = +t.dataset.j, v = parseInt(t.value, 10); if (!it || !(v > 0 && v <= 100)) return;
    const us = userSets(sideItem(it, 'R')); if (!us[j]) return;
    const old = us[j].r, idx = us.map((x, i) => i).filter(i => i === j || (i > j && us[i].t === us[j].t && us[i].r === old));
    if (it.mode !== 'each' && idx.length === us.length) it.reps2 = v;
    else { toEach(it, dayIdOf(k)); idx.forEach(i => { if (it.list[i]) it.list[i].r2 = v; }); }
    savePlan(); patchNx(k);
  },
  sr: t => {
    const k = t.dataset.k, it = item(k), j = +t.dataset.j, v = parseInt(t.value, 10); if (!it || !(v > 0 && v <= (isT(it.e) ? 600 : 100))) return;
    const us = userSets(it); if (!us[j]) return;
    const old = us[j].r, idx = us.map((x, i) => i).filter(i => i === j || (i > j && us[i].t === us[j].t && us[i].r === old));
    if (it.mode !== 'each' && idx.length === us.length) it.reps = v;
    else { toEach(it, dayIdOf(k)); idx.forEach(i => { if (it.list[i]) it.list[i].r = v; }); }
    savePlan(); patchNx(k);
  },
  prw: t => {
    const k = t.dataset.k, it = item(k), j = +t.dataset.j, n = +t.dataset.n; if (!it) return;
    const ns = target(it, false, dayIdOf(k)).sets.filter(s => s.t === 'N'), st = ns[j], R = rndOf(it, ns.length), g = R[j];
    if (!st || !g || !g.q[n]) return;
    const base = st.w == null && it.bw ? 0 : st.w, v = wVal(t); if (base == null || v === undefined) return;
    g.q[n].o = v === '' ? null : +(fromU(it.e, v) - base).toFixed(4); it.rnd = R; savePlan(); patchNx(k);
  },
  prr: t => {
    const k = t.dataset.k, it = item(k), j = +t.dataset.j, n = +t.dataset.n; if (!it) return;
    const R = rndOf(it, nWork(it)), g = R[j], raw = t.value.trim(), v = parseInt(raw, 10); if (!g || !g.q[n]) return;
    if (raw !== '' && !(v > 0 && v <= 100)) return;
    g.q[n].r = raw === '' ? null : v; it.rnd = R; savePlan();
  },
  pnote: t => { const it = item(t.dataset.k); if (it) { it.note = t.value.slice(0, 60); savePlan(); } },
  hdate: t => { const E = S.hed; if (E && t.value) E.date = t.value; }, htime: t => { if (S.hed && t.value) S.hed.time = t.value; }, hmin: t => { if (S.hed) S.hed.min = t.value.trim(); }, hmemo: t => { if (S.hed) S.hed.memo = t.value; },
  co: t => { const u = S.co; if (u && t.dataset.k in u && !(t.dataset.k === 'date' && !t.value)) u[t.dataset.k] = t.value; },
  womemo: t => { const a = S.active; if (a) { a.memo = t.value.slice(0, 300); saveActive(); } },
  pkq: t => { if (S.pk) { S.pk.q = t.value; renderPk(); } }
};
/* ====================== first-run setup, routine recommendation, coaching ====================== */
const PARTS = [['chest', '가슴'], ['back', '등'], ['shoulder', '어깨'], ['biceps', '이두'], ['triceps', '삼두'], ['legs', '하체'], ['abs', '복근']];
const PNAME = Object.fromEntries(PARTS), BIGP = new Set(['chest', 'back', 'shoulder', 'legs']);
/* The recommended routine. Each part a day trains starts with one lift; then sets are handed out one at a time to the muscle
   furthest from its week's aim (helpers count half) while the day has room: at most RDAY sets and RLIFT lifts a day, RSET sets
   a lift, 11 sets for a muscle in one session. Aims, limits and picks are app rules; ten sets a week and eleven a session come
   from the studies on the rules page. Beginners get machines and dumbbells, which are easier to learn. */
const RAIM = {
  n: { chest: 8, back: 8, quads: 8, hams: 7, fdelt: 5, sdelt: 5, rdelt: 3, biceps: 6, triceps: 6, calves: 5, abs: 5 },
  i: { chest: 11, back: 11, quads: 10, hams: 10, fdelt: 8, sdelt: 9, rdelt: 6, biceps: 10, triceps: 10, calves: 7, abs: 6 },
  a: { chest: 14, back: 14, quads: 13, hams: 13, fdelt: 10, sdelt: 12, rdelt: 9, biceps: 13, triceps: 13, calves: 9, abs: 8 }
};
const RDAY = { n: 18, i: 22, a: 26 }, RLIFT = { n: 7, i: 8, a: 9 }, RSET = { n: 3, i: 4, a: 4 };
const PMUS = { chest: ['chest'], back: ['back'], shoulder: ['fdelt', 'sdelt', 'rdelt'], biceps: ['biceps'], triceps: ['triceps'], legs: ['quads', 'hams', 'calves'], abs: ['abs'] };
/* lifts for a muscle, on its first day of the week and on its second */
const RPOOL = {
  n: { chest: [['chestpress', 'dbbench'], ['dbbench', 'pecdeck']], back: [['latpull', 'cablerow'], ['cablerow', 'latpull']], fdelt: [['mpress'], ['dbpress']], sdelt: [['lateral'], ['mlateral']], rdelt: [['reardelt'], ['reardelt']], biceps: [['dbcurl'], ['cablecurl']], triceps: [['pushdown'], ['dbohext']], quads: [['legpress', 'legext'], ['goblet', 'legext']], hams: [['legcurl', 'dbrdl'], ['dbrdl', 'seatcurl']], calves: [['calf'], ['seatcalf']], abs: [['crunch'], ['cablecrunch']] },
  i: { chest: [['bench', 'incdb', 'cablefly'], ['incdb', 'chestpress', 'pecdeck']], back: [['latpull', 'row', 'pullover'], ['cablerow', 'latpull', 'pullover']], fdelt: [['dbpress'], ['mpress']], sdelt: [['lateral', 'cablelat'], ['cablelat', 'lateral']], rdelt: [['reardelt', 'facepull'], ['facepull', 'reardelt']], biceps: [['bbcurl', 'hammer'], ['inccurl', 'hammer']], triceps: [['pushdown', 'ohext'], ['ohext', 'pushdown']], quads: [['squat', 'legext', 'legpress'], ['legpress', 'legext', 'bulgarian']], hams: [['rdl', 'legcurl', 'hipthrust'], ['hipthrust', 'seatcurl', 'rdl']], calves: [['calf', 'seatcalf'], ['seatcalf', 'calf']], abs: [['cablecrunch', 'legraise'], ['legraise', 'cablecrunch']] }
};
RPOOL.a = Object.assign({}, RPOOL.i, { chest: [['bench', 'incdb', 'cablefly', 'dips'], ['incbench', 'chestpress', 'pecdeck']], back: [['row', 'latpull', 'pullover', 'cablerow'], ['wpullup', 'cablerow', 'pullover']] });
const rLvl = e => RAIM[e] ? e : 'i';
/* parts for each training day: whole-body days on one or two days a week (three for a beginner), so that no muscle waits a week for a few sets */
function splitFor(n, exp) {
  const F = ['chest', 'back', 'shoulder', 'legs'], A = ['biceps', 'triceps'], nov = exp === 'n';
  if (n === 1) return { d: [F.concat(['abs'])], n: '전신' };
  if (n === 2) return { d: [0, 1].map(() => F.concat(nov ? [] : A, ['abs'])), n: '전신을 두 번' };
  if (n === 3) return nov ? { d: [F.concat(['abs']), F.concat(A), F.concat(['abs'])], n: '전신을 세 번' } : { d: [SP_PUSH, SP_PULL.concat(['abs']), ['legs']], n: SPLITN[3] };
  if (n === 5) return { d: [SP_PUSH, SP_PULL, SP_LEG, SP_UP, SP_LEG], n: '밀기 · 당기기 · 하체 · 상체 · 하체' };
  return SPLITS[n] ? { d: SPLITS[n], n: SPLITN[n] } : null;
}
const partKeys = a => PARTS.map(x => x[0]).filter(k => (a || []).includes(k));
/* a lift the gym can't do becomes the closest one it can (same movement on other equipment first) */
const eqOk = (id, eq) => { const x = exInfo(id); return !!x && (x.eq === '맨몸' || eq.includes(x.eq)); };
function eqSwap(id, eq, taken) { if (eqOk(id, eq)) return id; const o = similarTo(id, 30, new Set(taken)).find(c => eqOk(c.id, eq)); return o ? o.id : null; }
function recDays(parts, eq, exp) {
  const L = rLvl(exp), aim = RAIM[L], wk = {}, days = parts.map(ps => ({ mus: [...new Set(partKeys(ps).flatMap(k => PMUS[k]))], ps: partKeys(ps), ex: [], tot: 0, per: {} })), seen = {}; let sub = false;
  days.forEach(d => { d.occ = {}; d.mus.forEach(m => { d.occ[m] = seen[m] || 0; seen[m] = d.occ[m] + 1; }); });
  const cnt = (x, n) => [[muscleOf(x), n]].concat((x.s || []).map(k => [k, n / 2]));
  const room = (d, x, n) => d.tot + n <= RDAY[L] && cnt(x, n).every(([k, v]) => MINOR.has(k) || (d.per[k] || 0) + v <= CAP + 1e-9);
  const give = (d, o, n) => { o.n += n; d.tot += n; cnt(exInfo(o.id), n).forEach(([k, v]) => { d.per[k] = (d.per[k] || 0) + v; wk[k] = (wk[k] || 0) + v; }); };
  const more = (d, m) => {          // one more lift for m that day: the pool's next one the gym can do
    if (d.ex.length >= RLIFT[L] + (L !== 'n' && d.ps.length > 5 ? 1 : 0)) return false;
    const P = RPOOL[L][m][d.occ[m] % 2], taken = d.ex.map(o => o.id);
    for (const id of P) { const r = taken.includes(id) ? null : eqSwap(id, eq, taken.concat(P)), x = r && exInfo(r); if (!x || taken.includes(r) || muscleOf(x) !== m || !room(d, x, 2)) continue; if (r !== id) sub = true; const o = { id: r, n: 0, m }; d.ex.push(o); give(d, o, 2); return true; }
    return false;
  };
  const addTo = (d, m) => { const o = d.ex.find(q => q.m === m && q.n < RSET[L] && room(d, exInfo(q.id), 1)); if (!o) return false; give(d, o, 1); return true; };
  days.forEach(d => { d.ps.forEach(k => { if (k === 'legs') { more(d, 'quads'); more(d, 'hams'); } else if (k === 'shoulder') { const whole = d.ps.includes('legs') && d.ps.includes('chest'); if (whole) more(d, d.occ.sdelt % 2 ? 'sdelt' : 'fdelt'); else { more(d, 'fdelt'); more(d, 'sdelt'); } } else more(d, PMUS[k][0]); }); });
  const far = m => { const v = wk[m] || 0; return v < 5 ? v / 100 : 1 + v / aim[m]; };          // every muscle gets its first five sets before any gets more
  for (let g = 0; g < 400; g++) {
    const ms = [...new Set(days.flatMap(d => d.mus))].filter(m => (wk[m] || 0) < aim[m]).sort((p, q) => far(p) - far(q)); let did = false;
    for (const m of ms) {
      if (m === 'rdelt' && L === 'n') continue;          // rows already train it
      const ds = days.filter(d => d.mus.includes(m)).sort((p, q) => (p.per[m] || 0) - (q.per[m] || 0) || p.tot - q.tot);
      if (ds.some(d => addTo(d, m)) || ds.some(d => more(d, m))) { did = true; break; }
    }
    if (!did) break;
  }
  /* lifts over several joints first (legs, then the trunk), then the rest in the same order; calves and abs last */
  const ord = ['quads', 'hams', 'chest', 'back', 'fdelt', 'sdelt', 'rdelt', 'triceps', 'biceps', 'calves', 'abs'];
  days.forEach(d => d.ex.sort((p, q) => isComp(exInfo(q.id)) - isComp(exInfo(p.id)) || ord.indexOf(p.m) - ord.indexOf(q.m)));
  return { days: days.map(d => d.ex.map(o => ({ id: o.id, n: o.n }))), sub };
}
const suWds = u => [0, 1, 2, 3, 4, 5, 6].filter(w => u.days[w]);
function suMe(u) {
  const f = (k, lo, hi) => { const v = num(u.me[k]); return v != null && v >= lo && v <= hi ? v : null; };
  return { nick: String(u.me.nick || '').trim(), w: f('w', 20, 300), h: f('h', 100, 250), bf: f('bf', 3, 60), sex: u.me.sex === 'm' || u.me.sex === 'f' ? u.me.sex : '', ...(EXPN[u.me.exp] ? { exp: u.me.exp } : {}), ...(u.me.teen ? { teen: 1 } : {}) };
}
const suSteps = u => ['use', 'nick', 'body', ...(u.use === 'coach' ? ['exp'] : []), 'goal', 'days', 'parts', 'eq', 'pri', 'start'];
const SU_EQ = [['바벨', '바벨', '랙·벤치'], ['덤벨', '덤벨', ''], ['머신', '머신', '스미스 머신 포함'], ['케이블', '케이블', '']];
const SP_PUSH = ['chest', 'shoulder', 'triceps'], SP_PULL = ['back', 'biceps'], SP_LEG = ['legs', 'abs'], SP_UP = ['chest', 'back', 'shoulder', 'biceps', 'triceps'];
const SPLITS = { 4: [SP_UP, SP_LEG, SP_UP, SP_LEG], 6: [SP_PUSH, SP_PULL, SP_LEG, SP_PUSH, SP_PULL, SP_LEG], 7: [SP_PUSH, SP_PULL, SP_LEG, SP_PUSH, SP_PULL, SP_LEG, ['abs']] };
const SPLITN = { 3: '밀기 · 당기기 · 하체', 4: '상체 · 하체를 두 번', 6: '밀기 · 당기기 · 하체를 두 번', 7: '밀기 · 당기기 · 하체를 두 번, 복근 하루' };
const MPART = { chest: 'chest', back: 'back', fdelt: 'shoulder', sdelt: 'shoulder', rdelt: 'shoulder', triceps: 'triceps', biceps: 'biceps', forearm: 'biceps', quads: 'legs', hams: 'legs', adduct: 'legs', calves: 'legs', abs: 'abs' };
const suKey = u => suSteps(u)[u.step];
function suCheck(u, all) {
  const k = suKey(u);
  if (!u.only && (k === 'use' || all) && !u.use) return '기록만 쓸지 코칭도 받을지 골라 주세요';
  if (k === 'nick' || all || u.only) {
    const nk = String(u.me.nick || '').trim();
    if ((nk || !u.only) && !/^[가-힣a-zA-Z0-9_]{2,12}$/.test(nk)) return '닉네임은 한글, 영문, 숫자로 2~12자예요';
  }
  if (k === 'body' || all || u.only) {
    for (const [f, lo, hi, nm, un] of [['w', 20, 300, '몸무게', 'kg'], ['h', 100, 250, '키', 'cm'], ['bf', 3, 60, '체지방률', '%']]) {
      const raw = String(u.me[f] || '').trim(), v = num(raw);
      if (raw !== '' && (v == null || v < lo || v > hi)) return `${nm}${eul(nm)} 다시 확인해 주세요 (${lo}~${hi}${un}). 비워 둬도 돼요`;
    }
  }
  if (u.only) return '';
  if (k === 'days' || all) { if (!suWds(u).length) return '운동할 요일을 하나 이상 골라 주세요'; }
  if (k === 'parts' || all) { const e = suWds(u).find(w => !u.days[w].length); if (e != null) return `${WDN[e]}요일에 할 부위를 골라 주세요`; }
  return '';
}
function buildPlan(u, rec) {
  const p = newPlan(); p.days = [];
  const dayParts = [], R = rec ? recDays(suWds(u).map(w => u.days[w]), u.eq, u.me.exp) : null; if (R) u.sub = R.sub;
  suWds(u).forEach((w, i) => {
    const d = newDay(i + 1), ps = partKeys(u.days[w]);
    d.name = ps.map(k => PNAME[k]).join('·'); d.wd = [w];
    if (rec) d.ex = R.days[i].map(o => { const it = newItem(o.id); it.reps = 10; it.sets = o.n; return it; });
    p.days.push(d); dayParts.push(ps);
  });
  p.eq = u.eq.slice(); p.pri = u.pri.filter(k => TG[k]).slice(0, 2); p.gym = Object.assign({}, GYM0, u.gym || {});
  if (rec) {
    for (const k of p.pri.slice().reverse()) {   // priority targets (the first pick ends up first): make sure one lift trains it, put it first that day, then fill toward 10 sets a week
      if (!priItems(p, k).length) {
        const part = MPART[TG[k].m], c = LIB.filter(x => mainsOf(x.id).includes(k) && eqOk(x.id, u.eq)).sort((a, b) => (exT(b.id) === k) - (exT(a.id) === k) || isComp(b) - isComp(a))[0];
        const ds = p.days.filter((d, i) => dayParts[i].includes(part)), day = (ds.length ? ds : p.days).slice().sort((a, b) => a.ex.length - b.ex.length)[0];
        if (c && day) { const it = newItem(c.id); if (tzOk(c.id, k)) it.tz = k; it.reps = 10; day.ex.unshift(it); }
      }
      p.days.forEach(d => { const fi = d.ex.findIndex(it => tgOf(it) === k); if (fi > 0) d.ex.unshift(d.ex.splice(fi, 1)[0]); });
      /* toward 10 sets a week: one set at a time, at most 5 per lift and never past 11 for a muscle in a session;
         when one lift can't carry it, a second lift for the same target goes right after the first */
      const fill = () => { for (let g = 0; g < 12; g++) { const el = priSets(p, k).el.filter(o => wsets(o.it) < 5); if (!el.length) break; el.forEach(o => addSet(o.it)); } };
      fill();
      const first = priItems(p, k)[0];
      if (first && priSets(p, k).direct < REFSETS) {
        const m = TG[k].m, d = p.days[first.d], used = new Set(p.days.flatMap(z => z.ex.map(it => it.e)));
        const room = CAP - sum(d.ex.filter(it => muscleOf(exInfo(it.e)) === m).map(wsets));
        const c = LIB.filter(x => mainsOf(x.id).includes(k) && eqOk(x.id, u.eq) && !used.has(x.id)).sort((a, b) => (exT(b.id) === k) - (exT(a.id) === k) || isComp(b) - isComp(a))[0];
        if (c && room >= 2) { const it = newItem(c.id); if (tzOk(c.id, k)) it.tz = k; it.reps = 10; it.sets = Math.min(3, Math.floor(room)); d.ex.splice(first.x + 1, 0, it); fill(); }
      }
    }
  }
  p.me = suMe(u); applyHyp(p, u.hyp);
  return p;
}
const hypDesc = v => v === 100 ? '모든 운동을 목표 10회로 시작해요. 근비대는 무게와 상관없이 비슷하게 일어나요.' : v === 0 ? '복합 운동은 모두 목표 5회로 무겁게, 고립 운동은 10회로 해요.' : '그날 앞쪽 복합 운동부터 목표 5회로 무겁게 하고, 나머지는 10회로 해요.';
const HYPN = { 100: ['근비대 위주', '모든 운동 목표 10회'], 75: ['근비대 75 · 근력 25', '앞쪽 복합 운동 일부만 5회'], 50: ['반반', '복합 운동 절반을 5회'], 25: ['근력 75 · 근비대 25', '복합 운동 대부분을 5회'], 0: ['근력 위주', '복합 운동은 모두 5회, 고립 운동은 10회'] };
function meStats(me) {
  if (!me || !(me.w > 0)) return null;
  const o = { w: me.w };
  if (me.bf > 0) { o.lean = me.w * (1 - me.bf / 100); if (me.h > 0) o.ffmi = o.lean / Math.pow(me.h / 100, 2); }
  return o;
}
function bodyLog(p) { const w = p.me && p.me.w; if (!(w > 0)) return; const d = ymd(), list = Array.isArray(p.body) ? p.body : []; p.body = list.filter(b => b.d !== d).concat([Object.assign({}, list.find(b => b.d === d), { d, w, bf: p.me.bf > 0 ? p.me.bf : null })]).slice(-200); }
/* the gym's own increments: smallest plate, dumbbell rack spacing, stack pins (each can be pounds) */
const GYMQ = [['plate', '가장 작은 원판', '바벨은 양쪽에 한 장씩 더해요', [['2.5', '2.5kg'], ['1.25', '1.25kg'], ['1', '1kg'], ['lb', '파운드']]],
  ['db', '덤벨 간격', '', [['k1', '1kg씩'], ['k2', '2kg씩'], ['k25', '2.5kg씩'], ['lb', '파운드']]],
  ['pin', '머신·케이블 핀 간격', '', [['5', '5kg'], ['2.5', '2.5kg'], ['lb', '파운드']]]];
const GYM_LB = { plate: '파운드 원판은 2.5lb 기준', db: '파운드 덤벨은 5lb 간격', pin: '파운드 핀은 10lb 간격' }, GYM_ONE = 'kg와 파운드 중 하나는 있어야 해요';
const gymAll = G => { const st = GYMQ.map(q => G[q[0]] === 'lb' ? 'lb' : gBoth(G, q[0]) ? 'both' : 'kg'); return st.every(x => x === st[0]) ? st[0] : ''; };
const GYM_U = [['kg', 'kg'], ['lb', '파운드'], ['both', '둘 다']];
const gymUnit = (G, a) => { const all = gymAll(G);
  return `<div class="gq gu"><p class="ql">무게 단위 <small>기구에 적힌 단위</small></p><div class="seg" role="group" aria-label="무게 단위">${GYM_U.map(([v, l]) => `<button data-a="${a}" data-k="unit" data-v="${v}" aria-pressed="${all === v}">${l}</button>`).join('')}</div><p class="gqn">${all === 'kg' ? '모든 운동을 kg로 적어요. 한 운동만 파운드면 그 운동의 무게 옆 kg를 눌러요.' : all === 'lb' ? '<b>모든 운동을 파운드(lb)로 적어요.</b> 기록은 kg로도 계산해 둬요.' : all === 'both' ? '<b>kg와 파운드 둘 다</b> · 운동마다 어느 쪽인지 한 번씩 물어봐요.' : '<b>기구 종류마다 다르게</b> 정했어요. 아래에서 볼 수 있어요.'}</p></div>`; };
const gymSegs = (G, a) => gymUnit(G, a) + GYMQ.map(([k, n, sub, o]) => { const lbOnly = G[k] === 'lb', both = gBoth(G, k);
  return `<div class="gq"><p class="ql">${n}${sub ? ` <small>${sub}</small>` : ''}</p><div class="gqr"><div class="seg" role="group" aria-label="${n} kg">${o.filter(x => x[0] !== 'lb').map(([v, l]) => `<button data-a="${a}" data-k="${k}" data-v="${v}" aria-pressed="${!lbOnly && String(G[k]) === v}">${l}</button>`).join('')}</div><button class="lbt" data-a="${a}" data-k="${k}" data-v="lb" aria-pressed="${lbOnly || both}">${I.check}<span>파운드</span></button></div>${k === 'db' && G.db === 'k1' ? `<div class="gq2"><p class="gq2l">1kg 간격은 몇 kg 덤벨까지 있나요?</p><div class="seg sm" role="group" aria-label="1kg 간격이 있는 가장 무거운 덤벨">${[['10', '10kg'], ['20', '20kg'], ['30', '30kg'], ['all', '전부']].map(([v, l]) => `<button data-a="${a}" data-k="db1" data-v="${v}" aria-pressed="${(dbLim(G) === Infinity ? 'all' : String(dbLim(G))) === v}">${l}</button>`).join('')}</div>${dbLim(G) === Infinity ? '' : `<div class="gq3"><span>${dbLim(G)}kg보다 무거운 덤벨은</span><div class="seg sm" role="group" aria-label="${dbLim(G)}kg보다 무거운 덤벨 간격">${[['2', '2kg씩'], ['2.5', '2.5kg씩']].map(([v, l]) => `<button data-a="${a}" data-k="dbHi" data-v="${v}" aria-pressed="${String(dbHi(G)) === v}">${l}</button>`).join('')}</div></div>`}</div>` : ''}${lbOnly || both ? `<p class="gqn"><b>${both ? 'kg와 파운드 둘 다' : '파운드만'}</b>${both ? ' · 운동마다 단위를 골라요' : ''} · ${GYM_LB[k]}${both ? ' · 파운드만 있으면 켜진 kg 간격을 눌러 꺼요' : ''}</p>` : ''}</div>`; }).join('');
/* one tap on the gym's question: a kg spacing and 파운드 are separate switches, and at least one stays on */
function gymPick(G, k, v) {
  if (k === 'unit') {          // all three kinds of gear at once
    if (!GYM_U.some(u => u[0] === v) || gymAll(G) === v) return v === gymAll(G) ? true : false;
    for (const [c] of GYMQ) {
      if (v === 'lb') { if (G[c] !== 'lb') (G.kg0 = G.kg0 || {})[c] = G[c]; G[c] = 'lb'; delete G[c + 'Lb']; }
      else { if (G[c] === 'lb') G[c] = (G.kg0 && G.kg0[c]) || GYM0[c]; if (v === 'both') G[c + 'Lb'] = true; else delete G[c + 'Lb']; }
    }
    return true;
  }
  if (k === 'db1') { if (!DB1.includes(v)) return false; G.db1 = v; return true; }
  if (k === 'dbHi') { if (v !== '2' && v !== '2.5') return false; G.dbHi = v; return true; }
  const q = GYMQ.find(x => x[0] === k); if (!q || !q[3].some(o => o[0] === v)) return false;
  const lbOnly = G[k] === 'lb', both = gBoth(G, k);
  if (v === 'lb') { if (lbOnly) G[k] = (G.kg0 && G.kg0[k]) || GYM0[k]; else if (both) delete G[k + 'Lb']; else G[k + 'Lb'] = true; }
  else if (lbOnly) { G[k] = v; G[k + 'Lb'] = true; }
  else if (String(G[k]) === v) { if (!both) return false; (G.kg0 = G.kg0 || {})[k] = G[k]; G[k] = 'lb'; delete G[k + 'Lb']; }
  else G[k] = v;
  if (G[k] === 'lb') delete G[k + 'Lb'];
  return true;
}
function incRow(it, dayId) {
  const t = target(it, false, dayId), nw = t.sets.find(x => x.t === 'N'), w = nw ? nw.w : null, g = gOf(it.e, w), u = uOf(it.e), inc = incOf(it.e, w, g), big = g > 0 && w > 0 && g / w > 0.10;
  const tag = !(g > 0) ? '+1회씩' : isAs(it.e) ? `보조 −${fmt(gU(it.e, g))}${u}` : w > 0 ? `+${fmt(toU(it.e, inc))}${u}${big ? ' · 횟수 먼저' : ` · ${Math.round(inc / w * 100)}%`}` : '무게 미정';
  const mix = uCan(it.e) && gMix(it.e);
  return `<div class="lr static${mix ? ' mix' : ''}">${thumb(it.e, 'sm')}<span class="n">${esc(exName(it.e))}<small>${w != null && w !== 0 ? esc(wStrE(it.e, w)) + ' · ' : ''}${esc(gSrc(it.e, w))}</small>${mix ? `<span class="seg sm useg" role="group" aria-label="${esc(exName(it.e))} 무게 단위">${['kg', 'lb'].map(v => `<button data-a="unit-set" data-e="${esc(it.e)}" data-v="${v}" aria-pressed="${u === v}">${v}</button>`).join('')}</span>` : ''}</span><span class="tag${g > 0 && !big ? ' t-up' : ''}">${esc(tag)}</span></div>`;
}
function openGym() {
  const p = S.plan; if (!p) return;
  const G = gymOf(), eqs = Array.isArray(p.eq) ? p.eq : SU_EQ.map(e => e[0]), seen = new Set(), rows = [], top = OV.hidden ? 0 : OV.scrollTop;
  for (const d of p.days) for (const it of d.ex || []) { if (seen.has(it.e)) continue; seen.add(it.e); rows.push(incRow(it, d.id)); }
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="ov-close" aria-label="닫기">${I.back}</button><div class="ovt"><b>내 헬스장</b></div></header>
<div class="wrap su2 gymv"><p class="qs">기구에 적힌 단위와 간격에 맞춰, 운동마다 한 번에 올릴 무게를 계산해요. 파운드 기구만 쓰면 파운드를, kg와 파운드가 섞여 있으면 둘 다를 눌러요.</p>
<div class="qb">${gymSegs(G, 'gym-set')}</div>
${rows.length ? `<h2 class="sth">${GYMQ.some(q => gBoth(G, q[0])) ? '운동별 단위와 다음 증량' : '운동별 다음 증량'}</h2><div class="card list">${rows.join('')}</div>` : ''}
${suTip('목표보다 1~2회 더 하게 되면 무게를 2~10% 올리라고 권해요. 상체는 작게, 하체는 크게 올리는 지침도 있어요. 앱은 그 범위에서 기구로 실제로 올릴 수 있는 가장 가까운 무게를 골라요.', '2009년 지침')}
<h2 class="sth">있는 기구</h2><div class="qb qeq">${SU_EQ.map(([k, n, sub]) => suOpt('gym-eq', k, eqs.includes(k), n, sub, `<span class="qic"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${EQ_IC[k]}</svg></span>`)).join('')}</div><p class="hint mt">추천 루틴을 다시 만들 때 이 기구로 할 수 있는 운동만 넣어요.</p></div>`;
  OV.hidden = false; OV.scrollTop = top; syncLock();
}
function openSetup(only) {
  const p = S.plan, me = (p && p.me) || {}, s = v => v != null && v !== '' ? String(v) : '';
  S.su = { step: 0, only: !!only, use: p && (p.mode === 'log' || p.mode === 'coach') ? p.mode : '', me: { nick: me.nick || '', w: s(me.w), h: s(me.h), bf: s(me.bf), sex: me.sex || '', exp: me.exp || '', teen: me.teen ? 1 : 0 }, hyp: p ? hypOf(p) : 100, days: {},
    eq: p && Array.isArray(p.eq) ? p.eq.slice() : SU_EQ.map(e => e[0]), pri: p ? priList(p).slice() : [], gym: Object.assign({}, GYM0, (p && p.gym) || {}) };
  renderSetup(); OV.hidden = false; OV.scrollTop = 0; syncLock();
}
/* the short way in: experience, days, coaching or not. Everything else keeps its default and can be changed later. */
function openQuick() {
  openSetup(); Object.assign(S.su, { quick: 1, use: S.su.use || 'coach' }); renderSetup();
}
function quickHtml(u) {
  const sel = suWds(u), sp = splitFor(sel.length, u.me.exp);
  return `<header class="ovh"><button class="ib" data-a="ov-close" aria-label="닫기">${I.x}</button><div class="ovt"><b>빠른 시작</b></div></header>
<div class="wrap su2 qk"><h1 class="qt">세 가지만 고르면<br>루틴이 만들어져요</h1>
<h2 class="sth">운동 경력</h2><div class="qb">${EXPQ.map(([v, t, sub]) => suOpt('su-exp', v, u.me.exp === v, t, sub)).join('')}</div>
<h2 class="sth">운동하는 요일</h2><div class="qb"><div class="qwd" role="group" aria-label="운동 요일">${[...WDN].map((c, w) => `<button data-a="su-wd" data-v="${w}" aria-pressed="${!!u.days[w]}">${c}</button>`).join('')}</div>
<p class="qcount"><b>${sel.length}</b><span>${sel.length ? `주 ${sel.length}회 · ${esc(sp.n)}` : '요일을 눌러 골라요'}</span></p></div>
<h2 class="sth">사용 방식</h2><div class="seg" role="group" aria-label="사용 방식">${[['coach', '코칭도 받기'], ['log', '기록만 하기']].map(([v, l]) => `<button data-a="su-use" data-v="${v}" aria-pressed="${u.use === v}">${l}</button>`).join('')}</div>
<p class="hint mt">${u.use === 'log' ? MODEQ.log : MODEQ.coach + ' 무게는 비워 두고, 첫 주에 운동하면서 찾아요.'}</p>
<p class="hint mt">근육 키우기 위주로, 바벨·덤벨·머신·케이블이 다 있는 헬스장에 맞춰 만들어요. 종목, 세트, 요일, 기구는 시작한 뒤에 전부 바꿀 수 있어요.</p>
<div class="row-c"><button class="lk vi" data-a="su-full">하나씩 자세히 정할게요</button></div></div>
<div class="sufoot"><div class="one"><button class="btn" data-a="su-quick"${sel.length && u.me.exp ? '' : ' disabled'}>${sel.length && u.me.exp ? '루틴 만들고 시작하기' : u.me.exp ? '요일을 골라 주세요' : '경력을 골라 주세요'}</button></div></div>`;
}
const suTip = (t, ev) => `<aside class="qtip"><p>${t}</p>${ev ? evs(ev) : ''}</aside>`;
const suOpt = (a, v, on, title, sub, extra) => `<button class="qo" data-a="${a}" data-v="${v}" aria-pressed="${on}">${extra || ''}<span><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span><i class="ck" aria-hidden="true">${I.check}</i></button>`;
function suBody(u) {
  const ms = meStats(suMe(u));
  const fld = (k, lab, un, ph) => `<label class="qf" for="su-${k}"><span>${lab}</span><div><input id="su-${k}" inputmode="decimal" autocomplete="off" data-f="su" data-k="${k}" value="${esc(u.me[k])}" placeholder="${ph}"><em>${un}</em></div></label>`;
  return `<div class="qg">${fld('w', '몸무게', 'kg', '–')}${fld('h', '키', 'cm', '–')}${fld('bf', '체지방률', '%', '–')}<div class="qf"><span>성별</span><div class="seg sm" role="group" aria-label="성별"><button data-a="su-sex" data-v="m" aria-pressed="${u.me.sex === 'm'}">남</button><button data-a="su-sex" data-v="f" aria-pressed="${u.me.sex === 'f'}">여</button></div></div></div>
${ms && ms.lean ? `<p class="qms">제지방량 ${fmt(Math.round(ms.lean * 10) / 10)}kg${ms.ffmi ? ` · 제지방 지수(FFMI) ${ms.ffmi.toFixed(1)}` : ''}</p>` : ''}`;
}
function renderSetup() {
  const u = S.su; if (!u) return;
  const top = OV.scrollTop;
  if (u.quick) { OV.innerHTML = quickHtml(u); OV.scrollTop = top; return; }
  if (u.only) {
    OV.innerHTML = `<header class="ovh"><button class="ib" data-a="ov-close" aria-label="닫기">${I.back}</button><div class="ovt"><b>내 정보</b></div></header>
<div class="wrap su2"><label class="ql" for="su-nick">닉네임</label><input id="su-nick" class="qin" autocomplete="off" maxlength="12" data-f="su" data-k="nick" value="${esc(u.me.nick)}" placeholder="한글, 영문, 숫자 2~12자">
<p class="ql">몸 정보 <small>입력하지 않아도 돼요</small></p>${suBody(u)}${isCoach() ? `<p class="ql">운동 경력 <small>코칭 기준에 써요</small></p><div class="seg" role="group" aria-label="운동 경력">${EXPQ.map(([v, t]) => `<button data-a="su-exp" data-v="${v}" aria-pressed="${u.me.exp === v}">${t}</button>`).join('')}</div>` : ''}
${suTip('체중 대비 근력과 제지방 지수를 보여 줄 때만 써요.')}</div>
<div class="sufoot"><div class="one"><button class="btn" data-a="su-save">저장</button></div></div>`;
    OV.scrollTop = top; return;
  }
  const SS = suSteps(u), st = u.step, key = SS[st], N = SS.length, sel = suWds(u);
  const head = `<header class="ovh suh">${st > 0 ? `<button class="ib" data-a="su-prev" aria-label="이전 질문">${I.back}</button>` : `<button class="ib" data-a="ov-close" aria-label="닫기">${I.x}</button>`}
<div class="sup" role="progressbar" aria-label="처음 설정" aria-valuemin="1" aria-valuemax="${N}" aria-valuenow="${st + 1}">${SS.map((_, i) => `<i class="${i < st ? 'd' : i === st ? 'c' : ''}"></i>`).join('')}</div><span class="suc">${st + 1} / ${N}</span></header>`;
  let q = '', next = '다음';
  if (key === 'use') { q = `<h1 class="qt">UPSET을<br>어떻게 쓸까요?</h1><p class="qs">설정에서 언제든 바꿀 수 있어요.</p>
<div class="qb">${suOpt('su-use', 'coach', u.use === 'coach', '코칭도 받을게요', MODEQ.coach + ' 첫 주에는 운동만 정하고, 무게는 운동하면서 찾아요.')}${suOpt('su-use', 'log', u.use === 'log', '기록만 할게요', MODEQ.log)}</div>`; next = u.use ? '다음' : ''; }
  else if (key === 'exp') { q = `<h1 class="qt">운동 경력이<br>어느 정도인가요?</h1><p class="qs">코칭 기준을 경력에 맞추는 데만 써요. 나중에 바꿀 수 있어요.</p>
<div class="qb">${EXPQ.map(([v, t, sub]) => suOpt('su-exp', v, u.me.exp === v, t, sub)).join('')}</div>${expTip()}`; next = u.me.exp ? '다음' : '건너뛰기'; }
  else if (key === 'nick') q = `<h1 class="qt">UPSET에서 쓸<br>이름을 정해요</h1><p class="qs">운동을 마친 화면과 기록에 이 이름이 나와요.</p>
<div class="qb"><input id="su-nick" class="qin" autocomplete="off" maxlength="12" data-f="su" data-k="nick" value="${esc(u.me.nick)}" placeholder="닉네임" aria-label="닉네임, 한글 영문 숫자 2~12자"><p class="ql sm">한글, 영문, 숫자 2~12자 · 설정에서 바꿀 수 있어요</p></div>`;
  else if (key === 'body') { q = `<h1 class="qt">몸 정보를 알려 주세요</h1><p class="qs">입력하지 않아도 돼요. 비워 두고 다음으로 넘어가도 괜찮아요.</p><div class="qb">${suBody(u)}</div>${suTip('체중 대비 근력과 제지방 지수(FFMI: 키에 비해 지방을 뺀 몸이 얼마나 나가는지 보는 숫자)를 보여 줄 때만 써요. 루틴이나 무게 계산에는 쓰지 않아요.', '계산식')}`; next = u.me.w || u.me.h || u.me.bf || u.me.sex ? '다음' : '건너뛰기'; }
  else if (key === 'goal') q = `<h1 class="qt">어떤 쪽에<br>더 집중할까요?</h1><p class="qs">근비대는 근육을 키우는 것, 근력은 더 무겁게 드는 것이에요. 나중에 바꿀 수 있어요.</p>
<div class="qb">${HYPS.map(v => suOpt('su-hyp', v, u.hyp === v, HYPN[v][0], HYPN[v][1])).join('')}<p class="hint qgl">복합 운동은 스쿼트·벤치프레스처럼 여러 관절을 같이 쓰는 운동, 고립 운동은 컬·레이즈처럼 한 관절만 쓰는 운동이에요.</p></div>
${suTip('근비대는 무거운 무게와 가벼운 무게에서 비슷하게 일어났고, 한 번에 드는 최대 근력(1RM)은 무거운 무게에서 더 늘었어요. 그래서 근력 쪽을 고를수록 앞쪽 복합 운동을 5회로 무겁게 해요.', '메타분석')}${u.use === 'coach' && (u.me.exp === 'n' || u.me.exp === 'i') ? suTip(`${EXPN[u.me.exp]} 단계의 근비대 권장 횟수는 8~12회예요. 근비대 100%를 고르면 모든 운동이 10회로 시작해요.`, '2009년 지침') : ''}`;
  else if (key === 'days') q = `<h1 class="qt">무슨 요일에<br>운동하나요?</h1><p class="qs">요일마다 Day가 하나씩 생겨요.</p>
<div class="qb"><div class="qwd" role="group" aria-label="운동 요일">${[...WDN].map((c, w) => `<button data-a="su-wd" data-v="${w}" aria-pressed="${!!u.days[w]}">${c}</button>`).join('')}</div>
<p class="qcount"><b>${sel.length}</b><span>${sel.length ? `주 ${sel.length}회 · 추천 분할 ${splitFor(sel.length, u.me.exp).n}` : '요일을 눌러 골라요'}</span></p></div>
${suTip('세트 수가 같으면 같은 부위를 주 1회 하든 2~3회로 나누든 근비대 차이는 작았어요. 주 2회가 1회보다 나았다는 분석도 있어요. 그래서 분할보다 부위마다 주 10세트를 채우는 걸 더 중요하게 봐요.', '메타분석 · 리뷰')}${u.use === 'coach' && EXPN[u.me.exp] ? suTip(`${EXPN[u.me.exp]} 단계 권장 빈도는 ${EXPF[u.me.exp]}예요.`, '2009년 지침') : ''}`;
  else if (key === 'parts') {
    const sp = splitFor(sel.length, u.me.exp);
    q = `<h1 class="qt">요일마다 할 부위를<br>골라요</h1><p class="qs">여러 개를 골라도 돼요.</p>
<div class="qb">${sp ? `<button class="qpre" data-a="su-split"><span><b>추천 분할(요일별 부위 나누기)로 채우기</b><small>${esc(sp.n)}</small></span>${I.chev}</button>` : ''}
${sel.map(w => `<div class="qday"><b>${WDN[w]}요일</b><div class="pcs" role="group" aria-label="${WDN[w]}요일 부위">${PARTS.map(([k, n]) => `<button data-a="su-part" data-w="${w}" data-v="${k}" aria-pressed="${u.days[w].includes(k)}">${n}</button>`).join('')}</div></div>`).join('')}</div>`;
  } else if (key === 'eq') q = `<h1 class="qt">헬스장에 있는 기구를<br>골라요</h1><p class="qs">추천 루틴이 이 기구로 할 수 있는 운동만 넣어요. 맨몸 운동은 언제나 넣을 수 있어요.</p>
<div class="qb qeq">${SU_EQ.map(([k, n, sub]) => suOpt('su-eq', k, u.eq.includes(k), n, sub, `<span class="qic"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${EQ_IC[k]}</svg></span>`)).join('')}</div>
<h2 class="sth">무게 단위와 간격</h2><p class="qs">기구에 적힌 단위를 고르면 운동마다 한 번에 올릴 무게를 그 간격으로 계산해요. 바벨은 양쪽에 한 장씩이라, 2.5kg 원판이면 5kg씩 올라가요. 모르면 그대로 두세요.</p><div class="qb">${gymSegs(u.gym, 'su-gym')}</div>
${suTip('없는 기구로 하는 운동은 같은 동작을 다른 기구로 하는 운동으로 바꿔요. 프리웨이트와 머신은 근비대 차이가 없었어요.', '메타분석')}`;
  else if (key === 'pri') {
    q = `<h1 class="qt">더 키우고 싶은 곳이<br>있나요?</h1><p class="qs">2개까지 골라요. 없으면 건너뛰어도 돼요.</p>
<div class="qb">${TGROUPS.map(([g, ks]) => `<div class="qday"><b>${g}</b><div class="chips wr" role="group" aria-label="${g} 타겟">${ks.map(k => `<button data-a="su-pri" data-v="${k}" aria-pressed="${u.pri.includes(k)}">${esc(TG[k].n)}${TG[k].ev === 'w' ? ' <small>근거 약함</small>' : ''}</button>`).join('')}</div></div>`).join('')}</div>
${suTip('고른 타겟 운동을 그날 맨 앞에 두고, 주 10세트가 될 때까지 세트를 더해요. 근력은 먼저 한 운동에서 더 늘었고, 근비대는 주간 세트가 많을수록 컸어요.', '메타분석 · 앱 규칙')}`;
    next = u.pri.length ? `다음 · ${u.pri.length}개 골랐어요` : '건너뛰기';
  } else {
    const pv = buildPlan(u, true), subs = u.sub;
    const preview = pv.days.map(d => `<li><b>${WDN[d.wd[0]]} · ${esc(d.name)}</b><span>${d.ex.map(it => esc(exName(it.e)) + ` ${wsets(it)}세트`).join(', ') || '넣을 수 있는 운동이 없어요'}</span></li>`).join('');
    q = `<h1 class="qt">루틴을 어떻게<br>시작할까요?</h1><p class="qs">어느 쪽이든 종목, 세트, 횟수, 무게를 나중에 전부 바꿀 수 있어요.${u.use === 'coach' ? ' 첫 주에는 운동만 정하면 돼요. 무게는 운동하면서, 세트 뒤에 몇 개 더 할 수 있었는지 답하면 앱이 찾아 줘요.' : ''}</p>
<div class="qb"><div class="qrec"><p class="lab vi">추천</p><h2 class="h2">추천 종목으로 시작</h2><ul class="rcl">${preview}</ul>${subs ? '<p class="hint mt">없는 기구로 하는 운동은 비슷한 운동으로 바꿨어요.</p>' : ''}${u.pri.length ? `<p class="hint mt">우선 타겟 ${esc(u.pri.map(k => TG[k].n).join(', '))} 운동을 그날 맨 앞에 뒀어요.</p>` : ''}<button class="btn mt" data-a="su-finish" data-v="rec">추천 루틴으로 시작</button></div>
<div class="qrec self"><h2 class="h2">직접 짤게요</h2><p class="hint mt">요일과 부위 이름만 만들어 두고 종목은 내가 넣어요.</p><button class="btn sub mt" data-a="su-finish" data-v="self">직접 설정하기</button></div></div>
${suTip(`${u.me.exp ? EXPN[u.me.exp] + ' 기준으로 ' : ''}하루 ${RDAY[rLvl(u.me.exp)]}세트까지, 한 부위는 한 번에 11세트까지만 넣어요. 부위마다 주 10세트에 가까워지게 나누고, 여러 관절을 쓰는 운동을 먼저 둬요. 하루 세트 수와 종목은 앱 규칙이에요.`, '메타분석 · 앱 규칙')}`;
    next = '';
  }
  const foot = next ? `<div class="sufoot"><div${st > 0 ? '' : ' class="one"'}>${st > 0 ? '<button class="btn ghost" data-a="su-prev">이전</button>' : ''}<button class="btn" data-a="su-next">${next}</button></div></div>` : '';
  OV.innerHTML = head + `<div class="wrap su2" data-step="${key}">${q}</div>` + foot;
  OV.scrollTop = top;
}

/* ================= coach (v14v) =================
   A coach with a logbook: watch every lift, say what changed, look in the log for the reason, offer one change at a time.
   Nothing here edits the routine by itself; every change is a button the user presses.
   A lift is judged on a run of sessions, never on one: two falls in a row, or three sessions without progress (app rules). */
const BACK1 = 21, BACK2 = 56;            // days away: back at the planned reps; back 10% lighter (app rules)
const CST = { down: '하락', stall: '정체', hold: '유지', up: '성장', back: '복귀', new: '기록 쌓는 중' };
const CORD = ['down', 'stall', 'hold', 'up', 'back', 'new'];
const TRN = { up: '상승', same: '유지', down: '하락', back: '쉬었다 옴', set: '무게 바꿈' };
const evs = t => `<span class="ev" role="button" tabindex="0" data-a="ev">${t}</span>`;
const sessAt = ts => S.sessions.find(s => (s.start || 0) === ts) || null;
const ratedOf = h => ((h && h.all) || []).map(q => q.rir).filter(v => v != null);
const agoStr = n => n == null ? '' : n <= 0 ? '오늘' : n === 1 ? '어제' : `${n}일 전`;
const cmpOf = s => (s.ex || []).filter(q => ['up', 'same', 'down'].includes(q.res));
const wholeDown = s => { const c = cmpOf(s); return c.length >= 2 && c.filter(q => q.res === 'down').length * 2 >= c.length; };
const posIn = (h, e) => { const s = sessAt(h.ts); return s ? s.ex.findIndex(q => q.e === e && (!h.iid || q.iid === h.iid)) : -1; };
/* one session against the one before it, like for like: the same top weight, the sets both sessions have.
   A lighter weight is a restart (chosen, or the 10% step back), not a fall; three weeks away is a comeback, not a fall. */
function pairRes(a, b) {
  if (!b) return null;
  if (a.res === 'back' || dDays(b.date, a.date) >= BACK1) return 'back';
  if (a.w < b.w) return 'set';
  if (a.w > b.w) return judge(a, b) === 'up' ? 'up' : 'set';
  const k = Math.min(a.reps.length, b.reps.length), x = sum(a.reps.slice(0, k)), y = sum(b.reps.slice(0, k));
  return x > y ? 'up' : x < y ? 'down' : 'same';
}
/* the last set at the top weight held 70% or less of the first (three sets or more) */
const dropOf = h => { const r = (h && h.reps) || []; return r.length >= 3 && r[0] >= 5 && r[r.length - 1] <= r[0] * 0.7 ? { a: r[0], z: r[r.length - 1] } : null; };
function liftState(it, dayId) {
  const H = itemHist(it, dayId).filter(h => !h.deload && !h.pn), a = H[0];
  const o = { st: 'new', H, trail: [], cause: [], easy: false, rir: null, gap: a ? dDays(a.date, ymd()) : null, snz: false };
  if (!a) return o;
  o.trail = [0, 1, 2].map(i => pairRes(H[i], H[i + 1])).filter(Boolean);            // newest first
  const rs0 = ratedOf(a), rs = rs0.map(rirRead); o.rir = rs.length ? sum(rs) / rs.length : null;
  o.easy = !isT(it.e) && rs.length > 0 && rs.length === (a.all || []).length && rs.every(v => v >= 3);
  o.boost = chkK() >= 0 && !isT(it.e) && rs0.length > 0 && rs0.length === (a.all || []).length && rs0.every(v => v >= 4);
  if (o.gap >= BACK1) { o.st = 'back'; return o; }
  if (H.length < 2) return o;
  const t0 = o.trail[0], t1 = o.trail[1];
  o.st = t0 === 'down' && t1 === 'down' ? 'down' : stalled(H) && ![t0, t1].some(q => q === 'back' || q === 'up') ? 'stall' : t0 === 'up' ? 'up' : 'hold';
  if (o.st === 'down' || o.st === 'stall') { o.snz = (+it.stAt || 0) >= a.ts; o.cause = liftCauses(it, o); }
  return o;
}
/* what the log itself shows about why (codes; causeInfo turns them into sentences) */
function liftCauses(it, o) {
  const H = o.H, a = H[0], b = H[1], x = exInfo(it.e) || {}, c = [], ra = ratedOf(a), rb = ratedOf(b), sa = sessAt(a.ts);
  if (sa && wholeDown(sa)) c.push('whole');
  if (sa && sa.cond === 'h') c.push('cond');
  if (slpLow() && isComp(x)) c.push('sleep');
  const pa = posIn(a, it.e), pc = H[2] ? posIn(H[2], it.e) : -1; if (pa >= 0 && pc >= 0 && pa - pc >= 2) c.push('order');
  if (isT(it.e)) return c;
  if (!ra.length) c.push('norir');
  else if (sum(ra.map(rirRead)) / ra.length >= 3) c.push('effort');
  else if (isComp(x) && ra.length >= 2 && ra.every(v => v === 0) && (!rb.length || rb.every(v => v === 0))) c.push('fail');
  if (dropOf(a)) c.push('drop');
  if (o.st === 'stall') {
    const w = a.w, step = stepOf(it, w); if (step > 0 && w > 0 && step / w > 0.10) c.push('bigstep');
    if (S.plan && (volume(S.plan).wk[muscleOf(x)] || 0) < REFSETS) c.push('lowvol');
  }
  return c;
}
const CPRI = { down: ['effort', 'sleep', 'whole', 'cond', 'order', 'fail', 'drop'], stall: ['effort', 'sleep', 'drop', 'bigstep', 'fail', 'lowvol', 'whole', 'cond', 'order'] };
const mainCause = o => (CPRI[o.st] || []).find(c => o.cause.includes(c)) || '';
function causeInfo(c, it, o) {
  const H = o.H, a = H[0], x = exInfo(it.e) || {};
  if (c === 'effort') return { t: '힘이 남았는데 멈췄어요', s: `지난번 세트를 평균 ${fmt(Math.round(o.rir * 10) / 10)}개 남기고 끝냈어요${kNote()}. 힘이 모자라서가 아니라 더 가지 않아서 그대로일 수 있어요.`, ev: '메타회귀 · 앱 규칙' };
  if (c === 'sleep') return { t: `요즘 잠이 ${(slpNow() || {}).v === 'bad' ? '많이' : '조금'} 부족했다고 했어요`, s: '며칠 이어서 잠을 줄이면 여러 관절을 쓰는 운동의 힘이 줄 수 있었어요. 무게나 세트를 바꾸기 전에 잠부터 채워 볼 만해요.', ev: '체계적 문헌고찰' };
  if (c === 'whole') return { t: '그날 여러 종목이 같이 떨어졌어요', s: '이 운동만의 문제가 아니라 그날 컨디션(잠, 식사, 피로)일 수 있어요.', ev: '앱 규칙' };
  if (c === 'cond') return { t: '힘들었다고 기록한 날이에요', s: '컨디션이 낮은 날의 기록은 실력보다 그날 상태를 보여 줘요.', ev: '앱 규칙' };
  if (c === 'order') return { t: '순서가 뒤로 갔어요', s: `전에는 ${posIn(H[2], it.e) + 1}번째였는데 지난번엔 ${posIn(a, it.e) + 1}번째로 했어요. 근력은 세션 앞쪽에 한 운동에서 더 늘었어요.`, ev: '메타분석' };
  if (c === 'fail') return { t: '모든 세트를 끝까지 갔어요', s: '끝까지 가면 피로가 더 크고 뒤 세트 횟수가 더 많이 줄었어요. 앞 세트를 1~2개 남겨도 근육은 비슷하게 컸어요.', ev: '무작위 교차 · 무작위 대조' };
  if (c === 'drop') { const d = dropOf(a); return { t: '뒤 세트에서 횟수가 많이 줄어요', s: `첫 세트 ${d.a}회에서 마지막 세트 ${d.z}회로 줄었어요. 세트 사이 휴식이 짧거나 첫 세트에 힘을 다 썼을 때 보이는 모양이에요.`, ev: '앱 규칙 · 휴식 근거 참고' }; }
  if (c === 'bigstep') return { t: '한 번에 올리는 폭이 커요', s: `다음 무게까지 ${Math.round(stepOf(it, a.w) / a.w * 100)}%예요. 폭이 크면 횟수를 더 오래 쌓아야 해서 제자리처럼 보여요. 이 경우엔 정상이에요.`, ev: '앱 규칙' };
  if (c === 'lowvol') { const m = muscleOf(x); return { t: `${MUS[m]} 세트가 주 ${half(volume(S.plan).wk[m] || 0)}세트예요`, s: '주 10세트 이상에서 근육이 더 컸어요. 세트를 하나 더해 볼 수 있어요.', ev: '메타분석' }; }
  if (c === 'norir') return { t: 'RIR을 누른 기록이 없어요', s: '세트 뒤에 몇 개 더 할 수 있었는지 눌러 두면, 힘이 모자랐는지 덜 밀었는지 구분할 수 있어요.', ev: '앱 규칙' };
  return { t: '기록에는 이유가 안 보여요', s: '며칠 이어서 잠이 부족하면 여러 관절을 쓰는 운동의 힘이 줄 수 있었어요. 식사나 스트레스처럼 기록 밖의 이유도 있어요.', ev: '체계적 문헌고찰' };
}
const causeLine = o => { const c = mainCause(o); return c ? `${c === 'sleep' ? '직접 답한 이유' : '기록에 보이는 이유'}: ${causeInfo(c, o.it, o).t}` : ''; };
function canAddSet(it, k) {
  const p = S.plan, x = exInfo(it.e); if (!p || !x || wsets(it) >= 6) return false;
  return ((volume(p).per[+String(k).split(':')[0]] || {})[muscleOf(x)] || 0) + 1 <= CAP + 1e-9;
}
/* the choices for a lift that fell or stalled; the one that answers what the log shows goes first */
function coachOpts(it, o, k) {
  const a = o.H[0], c = mainCause(o), x = exInfo(it.e) || {}, m = muscleOf(x), n = wsets(it), wk = S.plan ? volume(S.plan).wk[m] || 0 : 0, O = [];
  const add = (key, act, lv, title, text, btn) => O.push({ key, act, lv, title, text, btn });
  if (o.cause.includes('effort')) add('effort', 'coach-skip', '메타회귀 · 무작위 대조', '1~2개 남을 때까지 가기', '무게는 그대로 두고, 세트마다 한두 개만 더 할 수 있을 때 멈춰요. 목표 횟수를 넘겨도 돼요.', '이렇게 해 볼게요');
  if (o.cause.includes('fail')) add('fail', 'coach-skip', '무작위 교차 · 무작위 대조', '앞 세트는 1~2개 남기기', '마지막 세트만 끝까지 가고 앞 세트는 한두 개 남겨요. 뒤 세트 횟수가 덜 줄어요.', '이렇게 해 볼게요');
  if (o.cause.includes('sleep')) add('sleep', 'coach-sleep', '체계적 문헌고찰 · 앱 규칙', '잠부터 채우고 2주 뒤 다시 보기', `운동은 그대로 두고 2주 동안 잠을 먼저 챙겨요. ${SLPH} 그동안 이 운동의 알림은 쉬어요.`, '이렇게 해 볼게요');
  add('drop', 'coach-rest', '앱 규칙 · 휴식 근거 참고', '휴식 30초 늘리기', `뒤 세트에서 횟수가 떨어진다면 먼저 해 볼 방법이에요. 이 운동의 세트 사이 휴식을 30초 늘려요.${+it.rx ? ` 지금 +${+it.rx}초 적용 중이에요.` : ''}`, '휴식 늘리기');
  if (o.cause.includes('lowvol') && canAddSet(it, k)) add('lowvol', 'coach-addset', '메타분석', '세트 하나 더하기', `${exName(it.e)} ${n} → ${n + 1}세트. ${MUS[m]} 세트가 주 ${half(wk)} → ${half(wk + 1)}세트가 돼요. 주간 세트가 많을수록 근육이 더 컸어요.`, '세트 +1');
  if (o.st === 'stall' && a.w > 0) add('', 'coach-reset', '근거 없음 · 현장 방법', '10% 낮춰 다시 올라가기', '무게를 10% 낮추고 횟수를 다시 쌓아 올라가요. 검증한 연구는 찾지 못했어요.', '10% 낮추기');
  if (o.st === 'stall') add('', 'coach-swap', '체계적 문헌고찰 · 근거 약함', '비슷한 운동으로 바꾸기', '같은 부위를 쓰는 다른 운동으로 바꿔요. 계획적으로 바꾸는 건 도움이 될 수 있지만, 정체를 푸는 방법으로 검증된 건 아니에요. 자주 바꾸면 오히려 방해될 수 있었어요.', '대체 운동 보기');
  add('whole', 'coach-deload', '전문가 합의 · 근거 적음', '7일 가볍게 하기 (디로딩)', '피로를 풀려고 일부러 가볍게 하는 주예요. 오늘부터 7일 동안 모든 운동을 무게는 그대로, 세트는 절반만 해요.', '디로딩 시작');
  const i = c ? O.findIndex(q => q.key === (c === 'cond' ? 'whole' : c)) : -1;
  if (i > 0) O.unshift(O.splice(i, 1)[0]);
  if (i >= 0) O[0].fit = 1;
  return O;
}
const recRow = (h, e) => { const rs = (h.all || []).map(q => q.rir); return `<div class="rc"><span>${esc(fdate(h.date))}</span><b>${esc(prevStrE(h, e))}</b>${ckNote(h) ? `<small>${ckNote(h).slice(3)}</small>` : ''}${rs.some(v => v != null) ? `<small>RIR ${rs.map(v => v == null ? '–' : v >= 4 ? '4+' : +v || 0).join('·')}</small>` : ''}</div>`; };
const trailHtml = o => o.trail.length ? `<span class="trl" role="img" aria-label="최근 변화: ${o.trail.slice().reverse().map(t => TRN[t]).join(', ')}">${o.trail.slice().reverse().map(t => `<i class="${t}"></i>`).join('')}</span>` : '';
const stTag = o => `<span class="tag ${o.st === 'up' ? 't-up' : o.st === 'down' ? 't-dn' : o.st === 'stall' ? 't-st' : ''}">${CST[o.st]}</span>`;
/* in the day's list on 홈: a lift that fell or stalled carries its state beside its target */
const stMini = (it, dayId) => { if (!isCoach()) return ''; const o = liftState(it, dayId); return (o.st === 'down' || o.st === 'stall') && !o.snz ? stTag(o) : ''; };
