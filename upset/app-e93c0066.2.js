/* older routines kept the kind per set in sx (or drop/dall) and one kg step per kind */
function legacyRnd(it, n) {
  const k = Array(n).fill('');
  if (Array.isArray(it.sx)) { for (let i = 0; i < n; i++) if (it.sx[i] === 'd' || it.sx[i] === 'a') k[i] = it.sx[i]; }
  else if (+it.drop > 0 && n) { if (it.dall) k.fill('d'); else k[n - 1] = 'd'; }
  const dn = Math.max(1, Math.min(DROP_MAX, Math.round(+it.drop || 1))), an = Math.max(1, Math.min(DROP_MAX, Math.round(+it.asn || 2)));
  const dk = +it.dkg > 0 ? +it.dkg : 0, ak = +it.akg > 0 ? +it.akg : jumpOf(stepOf(it));
  return k.map(kd => kd === 'd' ? { k: 'd', q: Array.from({ length: dn }, (_, i) => ({ o: dk ? -+(dk * (i + 1)).toFixed(2) : null, r: null })) }
    : kd === 'a' ? { k: 'a', q: Array.from({ length: an }, (_, i) => ({ o: +(ak * (i + 1)).toFixed(2), r: null })) } : null);
}
const okRnd = g => !!g && (g.k === 'd' || g.k === 'a') && Array.isArray(g.q) && g.q.length > 0;
function rndOf(it, n) {
  const src = Array.isArray(it.rnd) ? it.rnd : legacyRnd(it, n);
  return Array.from({ length: n }, (_, i) => okRnd(src[i]) ? { k: src[i].k, q: src[i].q.slice(0, DROP_MAX).map(q => ({ o: num(q && q.o), r: num(q && q.r) > 0 ? Math.round(num(q.r)) : null })) } : null);
}
const nWork = it => userSets(it).filter(s => s.t === 'N').length;
/* kg of each round worked out from the set's kg; null where it can't be known yet */
function roundWs(g, w, step, bw) {
  const out = []; let prev = w;
  for (const q of g.q) {
    let v = null;
    if (w != null) {
      v = q.o != null ? w + q.o : prev == null ? null : g.k === 'd' ? prev - autoDrop(w, step) : prev + jumpOf(step);
      if (v != null) { v = +v.toFixed(2); if (v < 0 || (v === 0 && !bw)) v = bw ? 0 : null; }
    }
    out.push(v); prev = v;
  }
  return out;
}
/* the kg difference for one more round: keeps the last step going (first one: 20% down, or two plates up).
   undefined when there is nothing lighter left to drop to */
function nextOff(g, w, step, bw) {
  const base = w == null && bw ? 0 : w;
  if (base == null) return null;
  const ws = roundWs(g, base, step, bw), n = ws.length, last = n ? ws[n - 1] : base, prev = n > 1 ? ws[n - 2] : base;
  if (last == null) return null;
  let d = n && prev != null ? last - prev : 0;
  if (g.k === 'd') { if (!(d < 0)) d = -autoDrop(base, step); } else if (!(d > 0)) d = jumpOf(step);
  let nw = +(last + d).toFixed(2);
  if (g.k === 'd') { if (bw) { if (last <= 0) return undefined; nw = Math.max(0, nw); } else if (nw <= 0) return undefined; }
  return +(nw - base).toFixed(2);
}
function withDrops(sets, it, step, off) {
  const idx = []; sets.forEach((s, i) => { if (s.t === 'N') idx.push(i); });
  const R = off ? [] : rndOf(it, idx.length), bw = !!it.bw;
  return sets.map((s, i) => {
    const o = { t: s.t, w: s.w, r: s.r }, g = R[idx.indexOf(i)], base = s.w == null && bw ? 0 : s.w;
    if (g && !(g.k === 'd' && bw && !(base > 0))) { o.d = roundWs(g, base, step, bw); o.do = g.q.map(q => q.o); o.dr = g.q.map(q => q.r); if (g.k === 'a') o.u = 1; }
    return o;
  });
}
const dropsOf = t => Array.isArray(t.d) ? t.d.map(q => ({ w: num(q.w) || 0, r: Math.round(num(q.r) || 0) })).filter(q => q.r > 0) : [];
const dropVol = t => sum((t.d || []).map(q => (num(q.w) || 0) * (num(q.r) || 0)));
const setLab = (it, s) => !s ? '' : `${s.w == null ? (it.bw ? '맨몸' : '무게 미정') : it.bw ? (s.w > 0 ? '+' + fmt(s.w) + 'kg' : '맨몸') : fmt(s.w) + 'kg'} × ${s.r}`;
function fxOf(it) { const R = rndOf(it, nWork(it)); return (R.some(g => g && g.k === 'd') ? 'd' : '') + (R.some(g => g && g.k === 'a') ? 'a' : ''); }
/* the per-set rows in the routine editor: kind switch, and the rounds under it when 드롭 or 어센딩 is picked */
function rndHtml(it, k, s, j, g) {
  const id = esc(it.id), lab = RKN[g.k], ws = s.d || [], wNull = s.w == null && !it.bw;
  if (!s.d) return `<p class="hint rnh">맨몸만으로는 더 내릴 무게가 없어요. 추가 무게를 넣으면 드롭할 수 있어요.</p>`;
  const rows = g.q.map((q, n) => `<div class="rn"><span class="rl">${g.k === 'd' ? I.fxd : I.fxu}${lab} ${n + 1}</span>
<label class="ri"><input id="rw-${id}-${j}-${n}" inputmode="decimal" autocomplete="off" data-f="prw" data-k="${k}" data-j="${j}" data-n="${n}" value="${ws[n] != null ? fmt(toU(it.e, ws[n])) : ''}" placeholder="${wNull ? '자동' : uOf(it.e)}"${wNull ? ' disabled' : ''} aria-label="${j + 1}세트 ${lab} ${n + 1} ${it.bw ? '추가 무게' : '무게'}"><i>${uOf(it.e)}</i></label>
<label class="ri"><input id="rr-${id}-${j}-${n}" inputmode="numeric" autocomplete="off" data-f="prr" data-k="${k}" data-j="${j}" data-n="${n}" value="${q.r != null ? q.r : ''}" placeholder="최대한" aria-label="${j + 1}세트 ${lab} ${n + 1} 횟수, 비우면 최대한"><i>회</i></label>
<button class="rx" data-a="pe-rdel" data-k="${k}" data-j="${j}" data-n="${n}" aria-label="${j + 1}세트 ${lab} ${n + 1} 빼기">${I.x}</button></div>`).join('');
  return `<div class="rnl">${rows}<button class="rad" data-a="pe-radd" data-k="${k}" data-j="${j}"${g.q.length >= DROP_MAX ? ' disabled' : ''}><span>＋ ${lab} 한 번 더</span><small>${g.q.length}/${DROP_MAX}</small></button>${wNull ? '<p class="hint">본세트 무게를 정하면 kg가 채워져요</p>' : ''}</div>`;
}
function tBody(t) {
  if (t.sep) { if (!t.sets.some(x => x.t === 'N')) return ''; return `왼 ${sideTxt(t, 0)}, 오 ${sideTxt(t, 1)}`; }
  if (t.timed) { const ns = t.sets.filter(x => x.t === 'N'), w = ns[0] ? ns[0].w : 0; return `${w > 0 ? wStrE(t.e, w) + ' · ' : ''}${ns.length}×${ns[0] ? ns[0].r : 0}초`; }
  const s = t.e && uOf(t.e) === 'lb' ? inU(t.e, tText0(Object.assign({}, t, { sets: t.sets.map(x => Object.assign({}, x, { w: x.w == null ? x.w : toU(t.e, x.w) })) }))) : tText0(t);
  return s;
}
const sideTxt = (t, k) => tBody(Object.assign({}, t, { sep: 0, fx: '', sets: t.sets.filter(x => x.t === 'N').map(x => ({ t: 'N', w: k ? x.w2 : x.w, r: k ? x.r2 : x.r })) }));
function tText(t) { const s = tBody(t); return t.fx ? `${s} + ${fxLab(t.fx)}` : s; }
function prevStr(p) {
  const f = u => p.all.filter(x => x.d && x.d.length && !!x.u === u).map(x => x.d.map(q => `${wStr(q.w)} × ${q.r}`).join(' → ')), d = f(false), a = f(true);
  return prevStr0(p) + (d.length ? ` · 드롭 ${d.join(' / ')}` : '') + (a.length ? ` · 어센딩 ${a.join(' / ')}` : '');
}
const restSec = (c, r, t) => t === 'W' ? 60 : r <= 6 ? 180 : c ? 120 : 90;
const wsets = it => it.mode === 'each' ? (it.list || []).filter(s => s.t !== 'W').length : Math.max(0, +it.sets || 0);

/* ---------- exercise pictures (Everkinetic, CC BY-SA 4.0, recoloured and cropped) ---------- */
const IMG = { bench: '0042', incbench: '0043', dbbench: '0055', incdb: '0061', chestpress: '0066', dips: '0054', pushup: '0077', pecdeck: '0056', cablefly: '0048', dbfly: '0056',
  row: '0026', pullup: '0087', chinup: '0090', latpull: '0093', cablerow: '0025', dbrow: '0024', tbar: '0029', mrow: '0025', pullover: '0092',
  ohp: '0004', dbpress: '0031', mpress: '0004', lateral: '0018', cablelat: '0018', mlateral: '0018', frontraise: '0033', reardelt: '0032', dbrear: '0032', cablerear: '0035', shrug: '0005',
  squat: '0122', frontsq: '0138', legpress: '0127', hack: '0123', smithsq: '0124', bulgarian: '0121', lunge: '0121', legext: '0142',
  deadlift: '0099', rdl: '0118', hipthrust: '0109', legcurl: '0117', seatcurl: '0119', abduct: '0156',
  cgbench: '0049', pushdown: '0205', ohext: '0177', skull: '0183', bbcurl: '0211', dbcurl: '0224', hammer: '0227', inccurl: '0214', cablecurl: '0212', preacher: '0236',
  calf: '0282', seatcalf: '0279', cablecrunch: '0288', legraise: '0021', crunch: '0291' };
const POSE_A = new Set(['0122', '0138', '0124', '0099', '0118', '0130', '0107', '0162', 'm15', 'm19', 'm28']);
const EQ_IC = {
  바벨: '<path d="M3 12h18M6 7v10M9 5v14M15 5v14M18 7v10"/>',
  덤벨: '<path d="M8 12h8M5 8v8M8 6v12M16 6v12M19 8v8"/>',
  케이블: '<circle cx="12" cy="5" r="2.5"/><path d="M12 7.5V17M8 17h8M10 20h4"/>',
  머신: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M9 11h6M9 15h6"/>',
  맨몸: '<circle cx="12" cy="5" r="2.2"/><path d="M12 8v7M8 10.5h8M12 15l-3 5M12 15l3 5"/>'
};
function thumb(e, size, tz) {
  const k = IMG[e], cls = `th${size ? ' ' + size : ''}`;
  if (!k) { const b = bodyThumb(e, tz, cls); if (b) return b; const x = exInfo(e) || {}; return `<span class="${cls} none" aria-hidden="true"><svg class="ic" viewBox="0 0 24 24">${EQ_IC[x.eq] || EQ_IC['바벨']}</svg></span>`; }
  if (size === 'lg') return `<span class="${cls}" aria-hidden="true"><img src="img/ek${k}a.svg" alt="" decoding="async"><img class="b" src="img/ek${k}b.svg" alt="" decoding="async"></span>`;
  return `<span class="${cls}" aria-hidden="true"><img src="img/ek${k}${POSE_A.has(k) ? 'a' : 'b'}.svg" alt="" loading="lazy" decoding="async"></span>`;
}

/* ---------- routine model ---------- */
function newItem(e) { const x = exInfo(e) || {}; return { id: uid(), e, mode: 'same', sets: 3, reps: S.plan && hypOf(S.plan) === 0 && isComp(x.id ? x : null) ? 5 : 10, w: '', list: [], bw: x.eq === '맨몸', note: '', wAt: 0, rnd: [] }; }
/* a slot with ss links to the next slot; a run of links is one superset (A1, A2, up to A3) */
function ssGroups(ex) {
  const out = ex.map(() => null); let g = 0, i = 0;
  while (i < ex.length) {
    if (ex[i].ss && i + 1 < ex.length) { const L = String.fromCharCode(65 + g++); let j = i, n = 1; out[j] = { g: L, n: n++ }; while (ex[j].ss && j + 1 < ex.length && n <= 3) { j++; out[j] = { g: L, n: n++ }; } out[j].last = true; i = j + 1; }
    else i++;
  }
  return out;
}
const ssFull = (ex, xi) => { const G = ssGroups(ex), g = G[xi]; return !!g && ex.filter((_, i) => G[i] && G[i].g === g.g).length >= 3 && !ex[xi].ss; };
function newDay(n) { return { id: uid(), name: `Day ${n}`, wd: [], ex: [] }; }
function newPlan() { return { v: 3, seen: BUILD, name: '', started: ymd(), deload: 0, reset: false, sound: true, custom: [], days: [newDay(1)] }; }
/* the old "점점 올리기" ladder becomes per-set kg and reps; old drop/ascending settings become round lists */
function fixItem(it) {
  if (!it || typeof it !== 'object') return;
  if (it.mode === 'asc') {
    const w = num(it.w), up = +it.up > 0 ? +it.up : jumpOf(stepOf(it)), dec = Math.max(0, Math.min(10, Math.round(it.dec == null ? 2 : +it.dec || 0)));
    const r = Math.max(1, Math.round(+it.reps) || 1), n = Math.max(2, Math.round(+it.sets) || 2);
    it.list = Array.from({ length: n }, (_, i) => ({ t: 'N', w: w == null ? '' : +(w + i * up).toFixed(2), r: Math.max(1, r - i * dec) }));
    it.mode = 'each';
  }
  if (!Array.isArray(it.rnd)) it.rnd = (Array.isArray(it.sx) || +it.drop > 0) ? legacyRnd(it, nWork(it)) : [];
  for (const f of ['sx', 'drop', 'dkg', 'dall', 'asn', 'akg', 'up', 'dec']) delete it[f];
}
function migrate(p) {
  if (!p || !Array.isArray(p.days)) return null;
  if (p.v === 3) {
    if (typeof p.name !== 'string') p.name = '';
    for (const d of p.days) for (const it of d.ex || []) {
      fixItem(it);
      if (it.step != null && it.step !== '') { const x = LIBM[it.e], v = num(it.step); if (x && v != null && v !== +x.inc && !(p.eqx && p.eqx[it.e])) { p.eqx = p.eqx || {}; p.eqx[it.e] = { u: 'kg', g: v }; } delete it.step; }
    }
    if (Array.isArray(p.alt)) { p.alt = p.alt.filter(r => r && Array.isArray(r.days)); p.alt.forEach(r => r.days.forEach(d => (d.ex || []).forEach(fixItem))); } else delete p.alt;
    return p;
  }
  const wdOk = Array.isArray(p.wd) && p.wd.length === p.days.length;
  return migrate({ v: 3, name: '', started: p.started || ymd(), deload: 0, reset: !!p.reset, sound: p.sound !== false, custom: p.custom || [],
    days: p.days.map((d, i) => ({ id: d.id || ('d' + i), name: d.name || `Day ${i + 1}`, wd: wdOk ? [p.wd[i]] : [],
      ex: (d.ex || []).map((it, j) => ({ id: it.id || ('x' + i + '_' + j), e: it.e, mode: 'same', sets: +it.sets || 3, reps: +it.min || 10, w: '', list: [], step: it.inc != null ? it.inc : ((exInfo(it.e) || {}).inc != null ? exInfo(it.e).inc : 2.5), bw: (exInfo(it.e) || {}).eq === '맨몸', note: '', wAt: 0 })) })) });
}

/* ---------- history ---------- */
/* lifts that raise the whole body: the kg written down is only what was added (or what the machine takes off) */
const BWL = new Set(['pullup', 'chinup', 'wpullup', 'apullup', 'dips']);
let bwList = null;          // the body log's weights, oldest first
/* the body weight nearest to a day: the last one written on or before it, otherwise the first one after it */
function bwAt(date) {
  const p = S.plan;
  if (!bwList) bwList = (Array.isArray(p && p.body) ? p.body : []).filter(b => b && b.d && b.w > 0).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
  let w = 0; for (const b of bwList) { if (b.d <= date || !w) w = +b.w; if (b.d > date) break; }
  return w || (p && p.me && +p.me.w > 0 ? +p.me.w : 0);
}
const bwOf = s => +s.bw > 0 ? +s.bw : bwAt(s.date);
/* what a set really loads: null when it cannot be known (a weighted pull-up with no body weight on file) */
const loadOf = (e, w, bw) => BWL.has(e) ? (bw > 0 && bw + w > 0 ? bw + w : null) : w > 0 ? w : null;
const REPX = 15;            // past this many reps the estimate says too little to draw or to compare
const bestOf = (e, sets, bw, max) => Math.max(0, ...sets.filter(t => t.r > 0 && t.r <= max).map(t => { const l = loadOf(e, t.w, bw); return l ? e1(l, t.r) : 0; }));
/* best: from sets of 10 reps or fewer (records, starting weights). b15: up to 15 reps (the growth line, whether a heavier weight held) */
function perf(x, bw) {
  const ss = (x.sets || []).filter(t => t.t !== 'W').map(t => { const o = { w: num(t.w) || 0, r: num(t.r) || 0 }, d = dropsOf(t); if (d.length) { o.d = d; if (t.u) o.u = 1; } if (Array.isArray(t.lr)) o.lr = t.lr; if (Array.isArray(t.ws)) o.ws = t.ws; if (t.rir != null) o.rir = t.rir; if (t.c2 > 0 && t.rir === 0 && t.ce > 0 && t.ce < o.r) { o.rr = o.r; o.r = t.ce; } return o; }).filter(t => t.r > 0);
  if (!ss.length) return null;
  const w = Math.max(...ss.map(t => t.w)), T = isT(x.e);
  return { w, reps: ss.filter(t => t.w === w).map(t => t.r), all: ss, best: T ? 0 : bestOf(x.e, ss, bw, 10), b15: T ? 0 : bestOf(x.e, ss, bw, REPX), maxr: Math.max(...ss.map(t => t.r)), vol: T ? 0 : sum(ss.map(setVol)) };
}
const okSess = s => !!s && typeof s.id === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.date || '') && Array.isArray(s.ex);
let planTimer = 0, actTimer = 0;
/* Every result is worked out from the log itself, oldest first, each time the log changes. A finished workout, a corrected one
   and the ones after it always follow the same rule. What is stored beside a lift is used only for what the log cannot show
   (a comeback, the day after a weight was being found, pain, a first record of a slot that had none of its own). */
function readLog(raw, plan) {
  const asc = [...raw].sort((a, b) => (a.start || 0) - (b.start || 0)), days = plan ? plan.days : [];
  const inPlan = new Set(days.flatMap(d => d.ex.map(it => it.id))), span = {}, H = {}, M = {}, out = [];
  asc.forEach((s, n) => s.ex.forEach(x => { if (x.iid) { const k = x.e + '|' + x.iid, a = span[k]; if (a) a[1] = n; else span[k] = [n, n]; } }));
  const slotsOf = {}; for (const k of Object.keys(span)) { const i = k.indexOf('|'), e = k.slice(0, i); (slotsOf[e] || (slotsOf[e] = [])).push({ id: k.slice(i + 1), a: span[k] }); }
  asc.forEach((s, n) => {
    const bw = bwOf(s), dayId = s.dayId || (s.d != null && days[+s.d] ? days[+s.d].id : null), add = [], prs = [];
    const ex = s.ex.map(x => {
      const p = perf(x, bw); if (!p) return Object.assign({}, x, { res: 'warm' });
      const all = H[x.e] || [], live = id => { const o = (slotsOf[x.e] || []).find(z => z.id === id); return !!o && o.a[0] < n && (o.a[1] >= n || inPlan.has(id)); };
      let h = all;
      if (x.iid) {
        const own = all.filter(q => q.iid === x.iid);
        if (own.length) h = own;
        else if (x.res === 'first') h = [];
        else { const same = dayId ? all.filter(q => q.dayId === dayId && !(q.iid && live(q.iid))) : []; h = same.length ? same : (slotsOf[x.e] || []).some(z => z.id !== x.iid && live(z.id)) ? [] : all; }
      }
      const tz = tzOf(x); h = h.filter(q => !q.deload && !q.pn && tzOf({ e: x.e, tz: q.tz }) === tz).slice(-2).reverse();
      const ref = x.cb || !h.length ? null : refPerf(h), q = s.deload ? 'deload' : judge(p, ref);
      const res = q === 'deload' ? q : x.bk && q !== 'up' && q !== 'first' ? 'back' : x.pn && q === 'down' ? 'pain' : q, y = Object.assign({}, x, { res });
      if (res === 'down') y.dn = p.w < ref.w ? 'w' : (p.w > ref.w ? p.all.length * 2 < ref.all.length : p.reps.length < ref.reps.length) ? 'sets' : 'reps'; else delete y.dn;
      const t = prText(x, p, M[x.e]); if (t) prs.push({ name: x.name, txt: t });
      add.push([x.e, Object.assign({ ts: s.start || 0, date: s.date, deload: !!s.deload, pn: x.pn ? 1 : 0, res, name: x.name, iid: x.iid || null, dayId, tz: x.tz || null, tt: x.tt || null, dn: y.dn || null }, p)]);
      return y;
    });
    for (const [e, h] of add) { (H[e] || (H[e] = [])).push(h); const m = M[e]; if (!m) M[e] = { best: h.best, w: h.w, r: h.maxr }; else { m.best = Math.max(m.best, h.best); m.w = Math.max(m.w, h.w); m.r = Math.max(m.r, h.maxr); } }
    out.push(Object.assign({}, s, { ex, pr: prs.map(q => q.name), prx: prs }));
  });
  for (const e of Object.keys(H)) H[e].reverse();
  return { ss: out.reverse(), H };
}
/* a record: against everything done before with this lift (m: the bests so far) */
function prText(x, p, m) {
  if (!m) return '';
  const e = x.e;
  if (p.w > 0 && p.best > 0 && m.best > 0) return p.best > m.best + 0.01 ? inU(e, `추정 1RM ${fmt(Math.round(toU(e, p.best) * 10) / 10)}kg${BWL.has(e) ? '(몸무게 포함)' : ''}`) : '';
  if (p.w > 0 && p.w > m.w) return inU(e, `최고 무게 ${fmt(toU(e, p.w))}kg`);
  if (m.w < 0 && p.w > m.w) return p.w < 0 ? inU(e, `최소 보조 ${fmt(toU(e, -p.w))}kg`) : '보조 없이 성공';
  return p.w === 0 && m.w === 0 && p.maxr > m.r ? `${p.maxr}${ru(e)}` : '';
}
const rawSessions = d => { const seen = new Map(); for (const [k, v] of Object.entries(d)) if (k.startsWith('log-') && v && Array.isArray(v.s)) for (const s of v.s) if (okSess(s)) seen.set(s.id, s); return [...seen.values()]; };
/* the session as it is stored (S.sessions holds copies with the results worked out) */
const rawSess = (id, date) => { const v = store.docs['log-' + String(date).slice(0, 7)]; return (v && Array.isArray(v.s) && v.s.find(x => x && x.id === id)) || rawSessions(store.docs).find(x => x.id === id) || null; };
let logMemo = null;
function derive() {
  const d = store.docs;
  if (!planTimer) S.plan = d.plan && Array.isArray(d.plan.days) ? migrate(clone(d.plan)) : null;
  const p = S.plan, src = Object.keys(d).filter(k => k.startsWith('log-')).sort().map(k => d[k]);          // a save replaces the month it touches, so the same objects mean the same log
  const pk = p ? JSON.stringify([p.days.map(x => [x.id, x.ex.map(it => it.id + it.e)]), p.body || 0, (p.me && p.me.w) || 0]) : '';
  if (!logMemo || logMemo.pk !== pk || logMemo.src.length !== src.length || src.some((v, i) => v !== logMemo.src[i])) { bwList = null; const r = readLog(rawSessions(d), p); logMemo = { pk, src, ss: r.ss, H: r.H }; }
  S.sessions = logMemo.ss; S.hist = logMemo.H;
  deriveCo(d);
}
/* history that drives one routine slot: its own sessions first, then the same day's, then the exercise's
   (only when no other slot uses that exercise, so a heavy day and a light day progress separately) */
function itemHist0(it, dayId) {
  const all = S.hist[it.e] || [];
  if (!all.length) return all;
  const own = all.filter(h => h.iid && h.iid === it.id);
  if (own.length) return own;
  const items = S.plan ? S.plan.days.flatMap(d => d.ex) : [], live = new Set(items.map(x => x.id));
  if (!live.has(it.id)) return all;
  const same = dayId ? all.filter(h => h.dayId === dayId && !(h.iid && live.has(h.iid))) : [];
  if (same.length) return same;
  return items.some(x => x.e === it.e && x.id !== it.id) ? [] : all;
}

/* ---------- progressive overload engine ---------- */
const inc2 = (w, step) => w > 0 ? +(Math.max(1, Math.ceil(0.02 * w / step - 1e-9)) * step).toFixed(2) : step;
const refPerf = H => (H[1] && H[1].w === H[0].w && sum(H[1].reps) > sum(H[0].reps)) ? H[1] : H[0];
const stalled = H => H.length >= 3 && H[1].w === H[0].w && H[2].w === H[0].w && sum(H[0].reps) <= sum(H[1].reps) && sum(H[1].reps) <= sum(H[2].reps);
function userSets(it) {
  if (it.mode === 'each') return (it.list || []).map(s => ({ t: s.t === 'W' ? 'W' : 'N', w: num(s.w), r: Math.max(1, Math.round(+s.r) || 1) }));
  return Array.from({ length: Math.max(1, Math.round(+it.sets) || 1) }, () => ({ t: 'N', w: num(it.w), r: Math.max(1, Math.round(+it.reps) || 1) }));
}
function target0(it, dl, dayId) {
  const H = itemHist(it, dayId).filter(h => !h.deload && !h.pn), step = stepOf(it, H[0] ? H[0].w : undefined), last = H[0] || null, us = userSets(it);
  const cmp = last ? refPerf(H) : null;
  const out = (sets, tag, why, ref, add, gain) => { const ds = withDrops(sets, it, step, dl || tag === 'deload'); return { sets: ds, tag, why, ref: ref || null, cmp, auto: !!ref, add: add || 0, gain: gain || 0, step, bw: !!it.bw, fx: (ds.some(s => s.d && !s.u) ? 'd' : '') + (ds.some(s => s.u) ? 'a' : '') }; };
  const hasW = us.some(s => s.t === 'N' && s.w != null);
  if (!last || (hasW && (+it.wAt || 0) > last.ts)) {
    if (!last && !hasW) return out(us, 'first', '0~2개 남는 무게로 시작', null);
    return out(us, 'set', last ? '새로 정한 무게로 시작' : '정한 무게로 시작', null);
  }
  const ref = refPerf(H), up1 = (l, thr) => step > 0 ? (l < thr ? l + 1 : l) : l + 1;
  if (it.mode !== 'each') {
    const n = us.length, r = us[0].r, w = ref.w, step = stepOf(it, w), big = step > 0 && (w <= 0 || step / w > 0.10), thr = r + (big ? 4 : 2);
    if (dl) return out(Array.from({ length: Math.max(1, Math.ceil(n / 2)) }, () => ({ t: 'N', w, r })), 'deload', '디로딩 · 무게 유지, 세트 절반', ref);
    const top = ref.reps.slice(0, n);
    if (step > 0 && top.length >= n && Math.min(...top) >= thr) {
      const a = incOf(it.e, w, step);
      return out(Array.from({ length: n }, () => ({ t: 'N', w: +(w + a).toFixed(2), r })), 'up', `${thr}회씩 달성 → +${fmt(a)}kg${w > 0 ? ` (${Math.round(a / w * 100)}%)` : ''} · 횟수는 다시 ${r}회`, ref, a);
    }
    if (S.plan && S.plan.reset && stalled(H) && Math.min(...ref.reps) < r && w > 0) return out(Array.from({ length: n }, () => ({ t: 'N', w: rnd(w * 0.9, step), r })), 'reset', '3번 연속 정체 → 10% 낮춤', ref);
    const reps = Array.from({ length: n }, (_, i) => up1(ref.reps[i] != null ? ref.reps[i] : ref.reps[ref.reps.length - 1], thr));
    return out(reps.map(x => ({ t: 'N', w, r: x })), 'rep', step > 0 ? `${thr}회씩 채우면 +${fmt(incOf(it.e, w, step))}kg · 다시 ${r}회부터` : '매번 1회씩 추가', ref, 0, sum(reps) - sum(top));
  }
  const nW = us.filter(s => s.t === 'N').length, keep = dl ? Math.max(1, Math.ceil(nW / 2)) : nW, sets = [];
  let wi = 0, ups = 0, add = 0, nb = 0, nn = 0, gain = 0;
  for (const s of us) {
    if (s.t === 'W') { sets.push({ t: 'W', w: s.w, r: s.r }); continue; }
    if (wi >= keep) { wi++; continue; }
    const lp = ref.all[wi] || ref.all[ref.all.length - 1]; wi++;
    const w = lp.w, step = stepOf(it, w), big = step > 0 && (w <= 0 || step / w > 0.10), thr = s.r + (big ? 4 : 2);
    nn++; if (big) nb++;
    if (dl) sets.push({ t: 'N', w, r: s.r });
    else if (step > 0 && lp.r >= thr) { const a = incOf(it.e, w, step); sets.push({ t: 'N', w: +(w + a).toFixed(2), r: s.r }); ups++; add = Math.max(add, a); }
    else { const r = up1(lp.r, thr); sets.push({ t: 'N', w, r }); gain += r - lp.r; }
  }
  if (dl) return out(sets, 'deload', '디로딩 · 무게 유지, 본세트 절반', ref);
  const plus = nn && nb === nn ? 4 : 2;
  const why = ups ? `${ups}개 세트 달성 → +${fmt(add)}kg · 횟수는 다시 목표로` : step > 0 ? `세트마다 목표+${plus}회 채우면 증량${nb && nb < nn ? ' (일부 +4회)' : ''} · 다시 목표 횟수부터` : '매번 1회씩 추가';
  return out(sets, ups ? 'up' : 'rep', why, ref, add, gain);
}
function prevStr0(p) {
  const ws = [...new Set(p.all.map(s => s.w))];
  return ws.length === 1 ? `${wStr(ws[0])} × ${p.all.map(s => s.r).join('·')}` : p.all.map(s => `${wStr(s.w)} × ${s.r}`).join(', ');
}
const wLab = (w, bw) => w == null ? '무게 미정' : w < 0 ? wStr(w) : bw ? (w > 0 ? `맨몸+${fmt(w)}kg` : '맨몸') : wStr(w);
function tText0(t) {
  const n = t.sets.filter(s => s.t === 'N'), wu = t.sets.length - n.length;
  if (!n.length) return '세트 없음';
  if (n.some(s => s.w == null)) return `무게 미정 · ${n.length}×${n[0].r}${wu ? ` (+웜업 ${wu})` : ''}`;
  const ws = [...new Set(n.map(s => s.w))], rs = n.map(s => s.r), same = rs.every(x => x === rs[0]);
  const body = ws.length === 1 ? `${wLab(ws[0], t.bw)} · ${same ? `${n.length}×${rs[0]}` : `${rs.join('/')}회`}` : `${ws.some(w => w < 0) ? `보조 ${fmt(Math.min(...ws.map(w => -w)))}~${fmt(Math.max(...ws.map(w => -w)))}kg` : `${fmt(Math.min(...ws))}~${fmt(Math.max(...ws))}kg`} · ${same ? `${n.length}×${rs[0]}` : `${rs.join('/')}회`}`;
  return wu ? `${body} (+웜업 ${wu})` : body;
}
const topSet = x => { const sc = t => t.w ? e1(t.w, t.r) + 1 : t.r * 1e-6; const t = x.all.reduce((a, b) => sc(b) > sc(a) ? b : a, x.all[0]); return `${wStr(t.w)} × ${t.r}`; };
/* p against q. The same top weight: more reps in all. A heavier one counts only when the strength came along: the estimated 1RM
   within 4% of last time's (a retest of the same person moves about that much) and at least half the sets; 4~10% under is a hold.
   App rules. */
const HOLD = 0.96, HOLD2 = 0.9;
function judge(p, q) {
  if (!q) return 'first';
  if (p.w > q.w) {
    if (p.all.length * 2 < q.all.length) return 'down';
    if (p.b15 > 0 && q.b15 > 0) { const k = p.b15 / q.b15; return k >= HOLD ? 'up' : k >= HOLD2 ? 'same' : 'down'; }
    return p.maxr * 2 >= q.maxr ? 'up' : 'down';
  }
  if (p.w === q.w) { const a = sum(p.reps), b = sum(q.reps); return a > b ? 'up' : a === b ? (p.vol > q.vol ? 'up' : 'same') : 'down'; }
  return p.b15 > 0 && q.b15 > 0 && p.b15 > q.b15 ? 'up' : 'down';
}
function itemHist(it, dayId) {
  let H = itemHist0(it, dayId); if (H.some(h => h.pn)) H = H.filter(h => !h.pn);
  if (VAR[it.e]) { const z = tzOf(it); H = H.filter(h => tzOf({ e: it.e, tz: h.tz }) === z); }
  if (it._side) H = H.map(h => sideHist(h, it._side)).filter(Boolean);
  return H;
}
function timedTarget(it, dl, dayId) {
  const H = itemHist(it, dayId).filter(h => !h.deload), us = userSets(it).filter(x => x.t === 'N'), last = H[0] || null;
  const n = us.length || 1, w = us.length && us[0].w != null ? us[0].w : 0, T0 = Math.max(5, Math.min(600, +(us[0] || {}).r || 30));
  const out = (T, tag, why, k) => ({ sets: Array.from({ length: k || n }, () => ({ t: 'N', w, r: T })), tag, why, ref: last, cmp: last, auto: false, add: 0, gain: 0, step: 0, bw: true, timed: 1, addT: tag === 'up' ? 5 : 0, e: it.e, fx: '' });
  if (!last || (+it.wAt || 0) > last.ts) return out(T0, last ? 'set' : 'first', last ? '새로 정한 시간으로 시작' : '목표 시간을 버텨 보세요');
  const T = +last.tt > 0 ? +last.tt : T0, got = Math.min(...(last.all || [{ r: 0 }]).map(x => x.r));
  if (dl) return out(T, 'deload', '디로딩 · 시간 유지, 세트 절반', Math.max(1, Math.ceil(n / 2)));
  if (got >= T) return out(Math.min(600, T + 5), 'up', `모든 세트 ${T}초 달성 → +5초`);
  return out(T, 'rep', `모든 세트 ${T}초를 채우면 +5초`);
}
/* a heavier try that fell far short of the planned reps: back to the weight before it. App rule. */
function tooHeavy(t, it, dayId, dl) {
  if (dl || t.tag !== 'rep' || !t.ref || it.mode === 'each' || isAs(it.e)) return t;
  const H = itemHist(it, dayId).filter(h => !h.deload && !h.pn), a = H[0], b = H[1], us = userSets(it).filter(q => q.t === 'N'); if (!a || !b || !us.length || !(a.w > b.w) || !(b.w > 0) || Math.max(...a.reps) >= us[0].r || judge(a, b) !== 'down') return t;
  const step = stepOf(it, b.w), thr = us[0].r + (step > 0 && step / b.w <= 0.10 ? 2 : 4), top = step > 0 ? thr : 999;
  const sets = us.map((u, i) => { const p = b.reps[i] != null ? b.reps[i] : b.reps[b.reps.length - 1]; return { t: 'N', w: b.w, r: Math.max(p, Math.min(p + 1, top)) }; });
  t.sets = withDrops(sets, it, step, false);
  return Object.assign(t, { tag: 'redo', add: 0, gain: 0, step, why: `지난번 ${fmt(a.w)}kg은 아직 무거웠어요 → 다시 ${fmt(b.w)}kg` });
}
/* every working set last time ended with 4 or more reps left: the load was too light, so move on faster */
function rirBoost(t, it, dayId, dl) {
  if (dl || t.tag !== 'rep' || !t.ref || isAs(it.e) || chkK() < 0) return t;
  const H = itemHist(it, dayId).filter(h => !h.deload), last = H[0]; if (!last || !Array.isArray(last.all) || !last.all.length) return t;
  const rs = last.all.map(q => q.rir); if (rs.some(v => v == null) || !rs.every(v => v >= 4)) return t;
  const ns = t.sets.filter(q => q.t === 'N'), w = ns.length ? Math.max(...ns.map(q => q.w || 0)) : 0, step = stepOf(it, w), us = userSets(it).filter(q => q.t === 'N');
  if (step > 0 && w > 0 && !t.sets.some(q => q.d)) {
    const a = incOf(it.e, w, step); let k = 0;
    t.sets = t.sets.map(q => q.t === 'N' ? Object.assign({}, q, { w: +((q.w || 0) + a).toFixed(4), r: (us[k++] || us[0] || { r: q.r }).r }) : q);
    return Object.assign(t, { tag: 'up', add: a, gain: 0, why: `지난번 세트마다 4개 이상 남았어요 → +${fmt(a)}kg` });
  }
  t.sets = t.sets.map(q => q.t === 'N' ? Object.assign({}, q, { r: q.r + 1 }) : q);
  return Object.assign(t, { gain: (t.gain || 0) + ns.length, why: '지난번 세트마다 4개 이상 남았어요 → 1회 더' });
}
/* recommended warm-ups follow the working weight: 40% and 80% for two sets, 50% for one, 40/60/80% for three */
const wuW = (e, w) => { const x = exInfo(e) || {}, v = snapW(e, w); return x.eq === '바벨' && v < 20 && w >= 20 * 0.4 ? 20 : v; };
function wuAuto(t, it) {
  if (!it.wu || it.mode !== 'each') return t;
  const n0 = t.sets.find(q => q.t === 'N'), w = n0 ? n0.w : null, nW = t.sets.filter(q => q.t === 'W').length; if (!nW) return t;
  const P = nW === 1 ? [0.5] : nW === 2 ? [0.4, 0.8] : [0.4, 0.6, 0.8]; let k = 0;
  t.sets = t.sets.map(q => q.t !== 'W' ? q : Object.assign({}, q, { w: w == null ? null : w > 0 ? wuW(it.e, w * (P[k++] != null ? P[k - 1] : 0.8)) : 0 }));
  return t;
}
const noRounds = q => { const o = Object.assign({}, q); delete o.d; delete o.do; delete o.dr; delete o.u; return o; };
function sideTarget(it, dl, dayId) {
  const run = v => wuAuto(rirBoost(backEase(tooHeavy(target1(v, dl, dayId), v, dayId, dl), v, dayId, dl), v, dayId, dl), v), tL = run(sideItem(it, 'L')), tR = run(sideItem(it, 'R'));
  const sets = tL.sets.map((q, j) => { const o = noRounds(q); if (q.t !== 'W') { const r = tR.sets[j] || q; o.w2 = r.w; o.r2 = r.r; } return o; });
  const lab = t => t.tag === 'up' ? `+${fmt(t.add)}kg` : t.tag === 'rep' ? `+${Math.max(1, t.gain)}회` : { deload: '디로딩', reset: '−10%', redo: '무게 낮춤', set: '정한 무게로', first: '첫 기록', back: '복귀' }[t.tag] || '';
  const tag = tL.tag === 'up' || tR.tag === 'up' ? 'up' : tL.tag === tR.tag ? tL.tag : tL.tag === 'rep' || tR.tag === 'rep' ? 'rep' : tL.tag;
  const why = tL.tag === tR.tag && tL.tag !== 'up' && tL.tag !== 'rep' ? tL.why : `왼쪽 ${lab(tL)} · 오른쪽 ${lab(tR)}`;
  return Object.assign({}, tL, { sets, tag, why, add: Math.max(tL.add || 0, tR.add || 0), gain: (tL.gain || 0) + (tR.gain || 0), sep: 1, sides: { L: tL, R: tR }, fx: '' });
}
function target(it, dl, dayId) {
  if (isT(it.e)) return timedTarget(it, dl, dayId);
  const t = sepOf(it) ? sideTarget(it, dl, dayId) : wuAuto(rirBoost(backEase(tooHeavy(target1(it, dl, dayId), it, dayId, dl), it, dayId, dl), it, dayId, dl), it); t.e = it.e;
  if (t.tag === 'set' && it.cw && it.cw === it.wAt) { t.why = '첫 기록에서 찾은 무게로 시작'; t.cf = 1; }
  else if (t.tag === 'first' && calT(t)) t.why = '하고도 1~2개 더 할 수 있는 무게를 찾아요';
  if (uOf(it.e) === 'lb') t.why = t.why.replace(/(\d+(?:\.\d+)?)kg/g, (m, n) => `${fmt(toU(it.e, +n))}lb`);
  return t;
}
function target1(it, dl, dayId) {
  if (!isAs(it.e)) return target0(it, dl, dayId);
  const H = itemHist(it, dayId).filter(h => !h.deload), off = H.length > 0 && H[0].w >= 0;
  const t = target0(off ? Object.assign({}, it, { step: 0 }) : it, dl, dayId);
  t.as = 1;
  for (const s of t.sets) if (s.w > 0) s.w = 0;
  if (t.tag === 'up') { const n = t.sets.filter(s => s.t === 'N').map(s => s.w); t.add = +(Math.max(...n) - (t.ref ? t.ref.w : 0)).toFixed(2); }
  t.why = off ? '보조 없이 하고 있어요 · 매번 1회씩 추가' : t.why.replace(/\+([\d.]+)kg(?: \(\d+%\))?/, (m, a) => `보조 ${t.tag === 'up' ? fmt(t.add) : a}kg 줄이기`);
  return t;
}
function tagText(t) {
  if (t.sep) return t.tag === 'up' ? (t.sides.L.tag === 'up' && t.sides.R.tag === 'up' ? '양쪽 증량' : t.sides.L.tag === 'up' ? '왼쪽 증량' : '오른쪽 증량') : t.tag === 'rep' ? `+${Math.max(1, t.gain)}회` : { deload: '디로딩', reset: '−10%', redo: '무게 낮춤', first: '첫 기록', set: '직접 설정', back: '복귀' }[t.tag] || '';
  if (t.timed) return t.tag === 'up' ? `+${t.addT}초` : { deload: '디로딩', first: '첫 기록', set: '직접 설정' }[t.tag] || '';
  if (t.tag === 'up') return inU(t.e, t.as ? `보조 −${fmt(toU(t.e, t.add))}kg` : `+${fmt(toU(t.e, t.add))}kg`);
  if (t.tag === 'rep') return `+${Math.max(1, t.gain)}회`;
  if (t.tag === 'first' && calT(t)) return '무게 찾기';
  if (t.tag === 'set' && t.cf) return '찾은 무게';
  return { deload: '디로딩', reset: '−10%', redo: '무게 낮춤', first: '첫 기록', set: t.cmp ? '직접 설정' : '첫 기록', back: '복귀' }[t.tag] || '';
}
const tagHtml = t => { const s = tagText(t), l = tagLab(t.tag, s); return `<span class="tag t-${t.tag}">${l !== s ? `<span class="tagl">${l}</span><span class="tagv">${s}</span>` : s}</span>`; };
const DNW = { w: '무게', sets: '세트 수', reps: '횟수' };
const resTag = (res, dl, dn) => dl ? '<span class="tag t-deload">디로딩</span>' : ({ up: '<span class="tag t-up">과부하 달성</span>', same: '<span class="tag">유지</span>', down: `<span class="tag t-down">${DNW[dn] ? `${DNW[dn]} 줄어 감소` : '감소'}</span>`, first: '<span class="tag">첫 기록</span>', back: '<span class="tag">복귀</span>', pain: '<span class="tag">아팠던 날</span>' }[res] || '');

/* ---------- schedule ---------- */
function isDeloadWeek() {
  const p = S.plan; if (!p) return false;
  if (p.dl1 && ymd() <= p.dl1) return true;
  if (!(+p.deload > 0)) return false;
  const wk = Math.floor((mondayOf(new Date()) - mondayOf(pday(p.cyc || p.started || ymd()))) / (7 * 864e5)) + 1;
  return wk > 0 && wk % +p.deload === 0;
}
function nextDay() {
  const p = S.plan, n = p.days.length, t = ymd(), td = todayWd();
  const doneToday = new Set(S.sessions.filter(s => s.date === t).map(s => s.dayId));
  const w = p.days.findIndex(d => (d.wd || []).includes(td) && !doneToday.has(d.id));
  if (w >= 0) return { i: w, why: 'today' };
  let li = -1;
  for (const s of S.sessions) { li = p.days.findIndex(d => d.id === s.dayId); if (li < 0 && s.dayId == null && s.d != null && +s.d < n) li = +s.d; if (li >= 0) break; }
  const anyWd = p.days.some(d => (d.wd || []).length);
  return { i: li < 0 ? 0 : (li + 1) % n, why: anyWd ? 'rest' : 'next' };
}
function weekStats() {
  const p = S.plan, mon = ymd(mondayOf(new Date()));
  const ss = S.sessions.filter(s => s.date >= mon);
  const wdCount = new Set(p.days.flatMap(d => d.wd || [])).size;
  const cmp = ss.flatMap(s => s.deload ? [] : s.ex.filter(x => ['up', 'same', 'down'].includes(x.res)));
  return { done: ss.length, plan: wdCount || p.days.length, ok: cmp.filter(x => x.res === 'up').length, cmp: cmp.length, dayDone: new Set(ss.map(s => s.dayId)), wdDone: new Set(ss.map(s => (pday(s.date).getDay() + 6) % 7)) };
}
function volume(p) {
  const wk = {}, fq = {}, per = [];
  p.days.forEach((d, di) => {
    const m = {};
    d.ex.forEach(it => {
      const x = exInfo(it.e), n = wsets(it); if (!x || !n) return;
      const pm = muscleOf(x); m[pm] = (m[pm] || 0) + n; (fq[pm] || (fq[pm] = new Set())).add(di);
      (x.s || []).forEach(s => { m[s] = (m[s] || 0) + n / 2; });
    });
    per.push(m);
    for (const k of Object.keys(m)) wk[k] = (wk[k] || 0) + m[k];
  });
  return { wk, per, fq: Object.fromEntries(Object.entries(fq).map(([k, v]) => [k, v.size])) };
}
/* ---------- storage ---------- */
const Q = {};
function put(id, v) {
  (Q[id] || (Q[id] = { busy: false, jobs: [] })).jobs.push(v);
  if (!store.ready) return;
  if (store.mode === 'local') flushLocal(id); else pump(id);
}
function apply(id, v) {
  const cur = store.docs[id];
  const body = typeof v === 'function' ? v(cur ? clone(cur) : null) : v;
  if (body == null) delete store.docs[id]; else store.docs[id] = body;
  return body;
}
/* Everything is saved as one text. Another tab (or the home-screen app) may have saved since this one read it, so it is read
   again before anything is written, and only what this tab changed is put on top. */
let lsRaw = null;          // the text this tab last read or wrote
function pullLocal() {
  if (store.mode !== 'local') return false;
  const raw = lsGet(LSK); if (raw === lsRaw) return false;
  const d = docsOf(raw); if (!d) return false;          // gone or unreadable: this tab's copy is the better one
  lsRaw = raw; store.docs = d; return true;
}
function flushLocal(id) {
  pullLocal();
  const q = Q[id]; while (q.jobs.length) apply(id, q.jobs.shift());
  const body = JSON.stringify({ v: 1, docs: store.docs });
  let ok = lsSet(LSK, body);
  if (!ok) { lsDel(BKK); lsDel(LSK + '.bad'); ok = lsSet(LSK, body); }
  if (ok) { lsRaw = body; S.lsFail = false; } else S.lsFail = true;
  derive(); scheduleRender(); shareCopy();
}
/* a workout finished or thrown away in another tab does not come back from this one */
const doneElse = a => { const v = store.docs['log-' + String(a.date).slice(0, 7)]; return !!(v && Array.isArray(v.s) && v.s.some(x => x && x.id === a.id)); };
function syncTabs() {
  if (store.mode !== 'local' || !store.ready || !pullLocal()) return;
  derive();
  const now = store.docs.active && Array.isArray(store.docs.active.ex) ? store.docs.active : null, was = S.active;
  if (was && doneElse(was)) { clearTimeout(actTimer); actTimer = 0; setActive(now && now.id !== was.id ? now : null); toast('다른 탭에서 마친 운동이에요. 기록 탭에 있어요'); }
  else if (!actTimer && JSON.stringify(was) !== JSON.stringify(now)) setActive(now);
  if (!ED.hidden && !isField(document.activeElement)) renderEd();
  scheduleRender();
}
function setActive(a) {
  S.active = a ? clone(a) : null; S.rirAsk = null; S.chkN = null; S.nowI = null; S.rest = null; unbeep(); restBack();
  if (!WO.hidden) { if (S.active) rerenderWO(); else closeWorkout(); }
}
addEventListener('storage', e => { if (e.key === LSK || e.key === null) syncTabs(); });
/* what is still waiting to be saved goes out before the page does; coming back, the storage and the calendar are looked at again */
let dayNow = ymd();
function dayCheck() { const d = ymd(); if (d === dayNow) return; dayNow = d; S.sel = null; if (S.loaded) scheduleRender(); }
const onHide = () => { if (planTimer) savePlan(true); if (actTimer) saveActive(true); };
const onShow = () => { syncTabs(); dayCheck(); };
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') onHide(); else onShow(); });
addEventListener('pagehide', onHide); addEventListener('pageshow', onShow); addEventListener('focus', onShow);
setInterval(dayCheck, 30000);
async function pump(id) {
  const q = Q[id]; if (q.busy) return; q.busy = true;
  while (q.jobs.length) {
    let body; while (q.jobs.length) body = apply(id, q.jobs.shift());
    derive(); scheduleRender();
    const ref = store.col.doc(id), write = () => body == null ? ref.delete() : ref.set(body);
    try { await write(); }
    catch (e) {
      if (e && e.code === 'unavailable') { await sleep(500 + Math.random() * 1000); try { await write(); } catch (e2) { saveErr(e2); } }
      else saveErr(e);
    }
  }
  q.busy = false;
}
function saveErr(e) {
  const c = e && e.code;
  toast(c === 'quota_exceeded' ? '저장 공간이 가득 찼어요. 오래된 기록을 지워주세요.' : c === 'invalid_argument' ? '이 내용은 저장할 수 없어요.' : (c === 'revoked' || c === 'not_granted') ? '저장 권한이 없어요. 페이지를 다시 열어주세요.' : '저장하지 못했어요. 연결을 확인해주세요.');
}
function savePlan(now) {
  clearTimeout(planTimer);
  const go = () => { planTimer = 0; put('plan', clone(S.plan)); };
  if (now) go(); else planTimer = setTimeout(go, 500);
}
function saveActive(now) {
  clearTimeout(actTimer); if (S.active) S.active.at = Date.now();
  const go = () => {
    actTimer = 0; const a = S.active;
    if (a && store.mode === 'local' && pullLocal() && doneElse(a)) { derive(); setActive(null); scheduleRender(); return toast('다른 탭에서 마친 운동이에요. 기록 탭에 있어요'); }
    if (a) keepRest(a);
    put('active', a ? clone(a) : null);
  };
  if (now) go(); else actTimer = setTimeout(go, 700);
}
async function initStore() {
  if (inClaude) {
    const tmo = p => Promise.race([Promise.resolve(p).catch(() => null), sleep(15000).then(() => null)]);
    try {
      const [db, user] = await Promise.all([tmo(window.claude.use('db')), tmo(window.claude.use('user'))]);
      const id = user ? await tmo(user.id()) : null;
      if (db && id) return startDb(db, id);
    } catch (e) { /* fall through */ }
    return startLocal(true);
  }
  startLocal(false);
}
/* A new build never changes what was saved before it has put one untouched copy of it aside (this browser's storage only).
   If the saved data cannot be read while that copy can, the copy goes back (the unreadable text is kept beside it).
   The copy gives way when storage is full, and a full reset removes it. */
const BKK = LSK + '.bak', BLDK = 'upset-build', BUILD = 'v15';
const lsDel = k => { try { localStorage.removeItem(k); } catch (e) { /* empty */ } };
const docsOf = raw => { try { const j = JSON.parse(raw || 'null'); return j && j.docs && typeof j.docs === 'object' ? j.docs : null; } catch (e) { return null; } };
function keepCopy() {
  const raw = lsGet(LSK), d = docsOf(raw), bak = lsGet(BKK);
  if (!d) {
    if (raw) lsSet(LSK + '.bad', raw);
    if (docsOf(bak) && lsSet(LSK, bak)) S.restored = true;
    if (!raw) lsSet(BLDK, BUILD);
    return;
  }
  if (lsGet(BLDK) === BUILD) return;
  if (Object.keys(d).length) lsSet(BKK, raw);
  lsSet(BLDK, BUILD);
}
function startLocal(note) {
  store.mode = 'local'; S.localNote = note;
  keepCopy();
  pullLocal();
  store.ready = true; S.loaded = true; onReady();
  if (S.restored) { S.restored = false; setTimeout(() => toast('저장된 기록을 읽지 못해서, 업데이트 직전에 남겨 둔 사본으로 되돌렸어요'), 400); }
}
function startDb(db, id) {
  store.mode = 'db';
  try { store.col = db.collection('data/users/' + id); } catch (e) { return startLocal(true); }
  store.timer = setTimeout(() => { if (!store.ready) { S.slow = true; renderMain(); } }, 10000);
  store.col.onSnapshot(snap => {
    const docs = {};
    for (const d of snap.docs) if (d.exists) docs[d.id] = d.data();
    store.docs = docs;
    if (!snap.metadata.fromCache && !store.ready) { store.ready = true; clearTimeout(store.timer); S.slow = false; S.loaded = true; onReady(); return; }
    derive(); scheduleRender();
  }, err => {
    clearTimeout(store.timer); S.dberr = (err && err.code) || 'unavailable';
    if (!store.ready) { store.docs = {}; startLocal(true); } else scheduleRender();
  });
}
/* a workout left open for hours: ask what to do with it, once each time the app opens */
async function staleAsk() {
  const a = S.active; if (!a || a.pAt || Date.now() - (+a.at || a.start) < 3 * 36e5) return;
  const c = counts(), end = endOf(a), m = Math.max(1, Math.round((end - a.start - (+a.pz || 0)) / 60000));
  const r = await dialog({ title: '마치지 않은 운동이 있어요', text: `${fdate(a.date)} · ${a.day} · ${c.dn}/${c.tot}세트를 했어요.${c.dn ? ` 저장하면 마지막 세트까지인 ${m}분으로 남아요.` : ''}`, acts: [...(c.dn ? [{ v: 'end', label: '저장하고 끝내기' }] : []), { v: 'go', label: '이어서 하기', cls: c.dn ? 'ghost' : '' }, { v: 'del', label: '버리기', cls: 'ghost danger' }] });
  if (S.active !== a) return;
  if (r.v === 'end') finish(); else if (r.v === 'go') openWorkout(); else if (r.v === 'del') discard();
}
function onReady() {
  derive();
  if (!S.active && store.docs.active && Array.isArray(store.docs.active.ex)) S.active = clone(store.docs.active);
  for (const id of Object.keys(Q)) if (Q[id].jobs.length) { if (store.mode === 'local') flushLocal(id); else pump(id); }
  restBack();
  renderMain();
  if (S.active && WO.hidden && (S.woWanted || (lsGet(WOK) === S.active.id && Date.now() - (+S.active.at || S.active.start || 0) < 3 * 36e5))) { openWorkout(); seeNow(); }
  else if (S.active) staleAsk();
  else if (S.edWanted != null && S.plan && S.plan.days[S.edWanted] && ED.hidden) openEd(S.edWanted);
  S.edWanted = null; findCopy();
}
function lsDocs() { try { const j = JSON.parse(lsGet(LSK) || 'null'); return j && j.docs && typeof j.docs === 'object' ? j.docs : null; } catch (e) { return null; } }
function localOnlyCount() {
  const d = lsDocs(); if (!d) return 0;
  const have = new Set(S.sessions.map(s => s.id)); let n = 0;
  for (const [k, v] of Object.entries(d)) if (k.startsWith('log-') && v && Array.isArray(v.s)) for (const s of v.s) if (okSess(s) && !have.has(s.id)) n++;
  return n;
}
function mergeDocs(src, replacePlan) {
  let n = 0;
  for (const [k, v] of Object.entries(src || {})) {
    if (!/^(log|co)-\d{4}-\d{2}$/.test(k) || !v || !Array.isArray(v.s)) continue;
    const have = new Set(((store.docs[k] && store.docs[k].s) || []).map(s => s.id)), log = k[0] === 'l';
    const add = v.s.filter(s => (log ? okSess(s) : !!(s && s.id && s.m > 0 && /^\d{4}-\d{2}-\d{2}$/.test(s.date || ''))) && !have.has(s.id)).map(clone);
    if (!add.length) continue;
    if (log) n += add.length;
    put(k, cur => { const l = (cur && cur.s) || [], ids = new Set(l.map(s => s.id)); return { s: l.concat(add.filter(s => !ids.has(s.id))) }; });
  }
  const p = src && src.plan, old = S.plan, ok = p && Array.isArray(p.days) && p.days.every(d => d && Array.isArray(d.ex));
  if (!ok) return n;
  const uni = (a, b, key) => { const L = (Array.isArray(a) ? a : []).slice(), ids = new Set(L.map(q => q[key])); (Array.isArray(b) ? b : []).forEach(q => { if (q && !ids.has(q[key])) L.push(clone(q)); }); return L; };
  if (replacePlan || !old) {
    const q = migrate(clone(p));
    if (old) { const same = JSON.stringify(old.days) === JSON.stringify(q.days); q.alt = uni(q.alt, same ? old.alt : keepOld(old), 'id'); if (!q.alt.length) delete q.alt; q.custom = uni(q.custom, old.custom, 'id'); q.body = uni(q.body, old.body, 'd'); if (!q.body.length) delete q.body; q.eqx = Object.assign({}, old.eqx, q.eqx); }
    S.plan = q; S.sel = null; savePlan(true);
  } else {          // records only: the lifts they name and the body log come along
    const c = uni(old.custom, p.custom, 'id'), b = uni(old.body, p.body, 'd');
    if (c.length !== (old.custom || []).length || b.length !== (old.body || []).length) { old.custom = c; if (b.length) old.body = b; savePlan(true); }
  }
  return n;
}

/* ---------- view helpers ---------- */
const I = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/></svg>',
  pause: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>',
  edit: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
  chev: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  down: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  back: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  more: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="fill:currentColor;stroke:none"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>',
  check: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  cal: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/></svg>',
  target: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/></svg>',
  stall: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7l6 6 4-4 6 6"/><path d="M20 10v5h-5"/></svg>',
  bell: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20.5h4"/></svg>',
  fxd: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
  fxu: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  x: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
};
const dName = (d, i) => { const n = String(d.name || '').trim(); return n === `Day ${i + 1}` ? '' : n; };
const weekCount = p => new Set(p.days.flatMap(d => d.wd || [])).size || p.days.length;
const rName = p => String(p.name || '').trim() || `주 ${weekCount(p)}회 루틴`;
function ratio(p) {
  let s = 0, n = 0;
  for (const d of p.days) for (const it of d.ex) for (const x of userSets(it)) if (x.t === 'N') { n++; if (x.r <= 6) s++; }
  if (!n) return null;
  const a = Math.round(s / n * 100);
  return { s: a, h: 100 - a };
}
const ratioText = r => r ? `근력 ${r.s} : 근비대 ${r.h}` : '운동을 넣으면 계산돼요';
const HYPS = [100, 75, 50, 25, 0];
const hypOf = p => p.hyp != null && HYPS.includes(+p.hyp) ? +p.hyp : p.goal === 's' ? 0 : p.goal === 'h' ? 100 : (() => { const r = ratio(p); return r ? HYPS.reduce((a, b) => Math.abs(b - r.h) < Math.abs(a - r.h) ? b : a, 100) : 100; })();
const hypName = v => v === 100 ? '근비대' : v === 0 ? '근력' : `근비대 ${v} : 근력 ${100 - v}`;
function setItemGoal(it, toS, dayId) {
  const R = toS ? 5 : 10, inCat = r => toS ? r <= 6 : r > 6; let ch = false;
  if (it.mode === 'each') (it.list || []).forEach(s => { if (s.t !== 'W' && !inCat(+s.r)) { s.r = R; ch = true; } });
  else if (!inCat(+it.reps)) { it.reps = R; ch = true; }
  if (!ch) return false;
  if (it.mode === 'same' && !it.bw) {
    const H = BWL.has(it.e) ? [] : itemHist(it, dayId).filter(h => !h.deload && !h.pn && h.best > 0), step = stepOf(it);
    if (H.length && step > 0) { const w = Math.floor(H[0].best / (1 + (R + 1) / 30) / step + 1e-9) * step; if (w > 0) { it.w = +w.toFixed(2); it.wAt = Date.now(); } }
  }
  return true;
}
/* the strength share goes to each day's compound lifts, first lifts first; isolation work stays in the hypertrophy range */
function applyHyp(p, pct) {
  let n = 0;
  for (const d of p.days) {
    const want = (100 - pct) / 100 * sum(d.ex.map(wsets)); let cum = 0;
    for (const it of d.ex) {
      const k = wsets(it), str = isComp(exInfo(it.e)) && k > 0 && cum + k / 2 < want - 1e-9;
      if (str) cum += k;
      if (setItemGoal(it, str, d.id)) n++;
    }
  }
  p.hyp = pct; delete p.goal;
  return n;
}
const weeksSince = s => Math.max(1, Math.floor((mondayOf(new Date()) - mondayOf(pday(s || ymd()))) / (7 * 864e5)) + 1);
function cycle(p) { const N = +p.deload || 0; return N ? { N, c: (weeksSince(p.cyc || p.started) - 1) % N + 1 } : { N: 0, c: weeksSince(p.started) }; }
const cycleText = p => +p.deload ? `${p.deload - 1}주 운동 + 1주 가볍게` : '넣지 않음';
const exSummary = d => d.ex.length ? d.ex.slice(0, 2).map(it => exName(it.e)).join(', ') + (d.ex.length > 2 ? ` 외 ${d.ex.length - 2}개` : '') : '';
function rate4() {
  const since = ymd(new Date(Date.now() - 27 * 864e5));
  const c = S.sessions.filter(s => s.date >= since && !s.deload).flatMap(s => s.ex.filter(x => ['up', 'same', 'down'].includes(x.res)));
  return { ok: c.filter(x => x.res === 'up').length, n: c.length };
}
function selIdx() {
  const p = S.plan, s = S.sel ? p.days.findIndex(d => d.id === S.sel) : -1;
  return s >= 0 ? { i: s, why: 'sel' } : nextDay();
}
function syncLock() { document.body.classList.toggle('lock', !WO.hidden || !ED.hidden || !OV.hidden); }

/* ---------- rendering ---------- */
let rq = 0;
function scheduleRender() {
  if (rq) return;
  rq = requestAnimationFrame(() => {
    rq = 0;
    const ae = document.activeElement;
    if (!WO.hidden || (isField(ae) && MAIN.contains(ae))) { S.dirty = true; return; }
    renderMain();
  });
}
document.addEventListener('focusout', () => setTimeout(() => {
  const ae = document.activeElement;
  if (S.dirty && WO.hidden && !(isField(ae) && MAIN.contains(ae))) renderMain();
}, 0));
let wakeL = null, wakeP = false;
async function wakeOn() {
  if (wakeL || wakeP || !('wakeLock' in navigator) || document.visibilityState !== 'visible') return;
  wakeP = true;
  try { wakeL = await navigator.wakeLock.request('screen'); wakeL.addEventListener('release', () => { wakeL = null; }); } catch (e) { wakeL = null; }
  wakeP = false;
  if (!(S.active && !S.active.pAt)) wakeOff();
}
function wakeOff() { const l = wakeL; wakeL = null; try { if (l) l.release(); } catch (e) { /* ignore */ } }
const syncWake = () => S.active && !S.active.pAt ? wakeOn() : wakeOff();
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncWake(); });
function renderMain() {
  S.dirty = false;
  syncWake();
  document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.v === S.tab ? 'page' : 'false'));
  const br = document.getElementById('brand'), bh = brandHtml(); if (br && bh !== brandWas) { br.innerHTML = bh; brandWas = bh; }
  let h = banner();
  if (!S.loaded) h += '<section class="sec card load"><p class="mute">기록 불러오는 중…</p><div class="ld"><i></i></div></section>';
  else if (S.tab === 'home') h += homeHtml();
  else if (S.tab === 'log') h += logHtml();
  else if (S.tab === 'prog') h += progHtml();
  else if (S.tab === 'set') h += setHtml();
  else h += planHtml();
  MAIN.innerHTML = h;
  if (S.tab === 'prog') mountChart();
  lsSet('nb-tab', S.tab);
}
/* ---- where the page is open: a home-screen app, a browser, or a browser inside another app ----
   iPhone's Safari removes what a site saved when the site is not opened for seven days; a home-screen app is exempt and keeps
   records of its own. A browser inside another app (TikTok, KakaoTalk …) also keeps records of its own. */
const UA = navigator.userAgent || '', DROID = /Android/i.test(UA);
const INAPP = /musical_ly|Bytedance|TikTok|trill/i.test(UA) ? '틱톡' : /Instagram/i.test(UA) ? '인스타그램' : /KAKAOTALK/i.test(UA) ? '카카오톡' : /NAVER/.test(UA) ? '네이버 앱' : /FBAN|FBAV|FB_IAB/.test(UA) ? '페이스북' : /\bLine\//.test(UA) ? '라인' : /; wv\)/.test(UA) ? '다른 앱' : '';
const SOLO = (() => { try { return navigator.standalone === true || matchMedia('(display-mode: standalone)').matches; } catch (e) { return false; } })();
const HOMEURL = 'https://noblergym.github.io/upset/';
const daysAgo = k => { const t = +lsGet(k); return t > 0 ? (Date.now() - t) / 864e5 : Infinity; };
let insEv = null;
