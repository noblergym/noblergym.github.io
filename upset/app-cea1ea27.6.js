/* rounds the user has not typed or finished follow the set above them */
function syncDrops(x, s) {
  const w = num(s.w), base = w == null && x.bw ? 0 : w, step = xStep(x), up = !!s.u; let prev = base, ch = false;
  for (const q of s.d || []) {
    if (q.done || q.m) { prev = num(q.w); continue; }
    let v = null;
    if (base != null) {
      v = q.o != null ? base + q.o : prev == null ? null : up ? prev + jumpOf(step) : prev - autoDrop(base, step);
      if (v != null) { v = +v.toFixed(2); if (v < 0 || (v === 0 && !x.bw)) v = x.bw ? 0 : null; }
    }
    const sv = v == null ? '' : fmt(v);
    if (q.w !== sv) { q.w = sv; ch = true; }
    prev = v;
  }
  return ch;
}
function fixDrops(x, j) {
  const s = x.sets[j]; if (!s || !s.d) return;
  syncDrops(x, s);
  s.d.forEach((q, k) => {
    const a = document.getElementById(`dw_${x.id}_${j}_${k}`), b = document.getElementById(`dr_${x.id}_${j}_${k}`);
    if (a && a !== document.activeElement && a.value !== q.w) a.value = q.w;
    if (b) b.placeholder = dropGoal(x, j, k);
  });
}
/* during a workout: lighter (드롭) or heavier (어센딩) rounds right after any set; today only.
   v: 'd'/'a' add a round of that kind (switching kind starts over), '-' takes the last round off, 'o' back to 기본 */
function applyKind(a, x, j, v) {
  const s = x && x.sets[j]; if (S.active !== a || !s || !a.ex.includes(x) || s.t === 'W') return;
  const was = S.rest && S.rest.drop && S.rest.drop.xid === x.id && S.rest.drop.j === j;
  if (v === 'd' || v === 'a') {
    if (s.d && s.d.length && !!s.u !== (v === 'a')) delete s.d;
    const d = s.d || [];
    if (d.length >= DROP_MAX) return toast(`한 세트에 ${DROP_MAX}번까지예요`);
    const g = { k: v, q: d.map(q => ({ o: q.done || q.m ? (num(q.w) != null && num(s.w) != null ? num(q.w) - num(s.w) : null) : q.o })) };
    const o = nextOff(g, num(s.w), xStep(x), !!x.bw);
    if (o === undefined) return toast(x.bw ? '맨몸보다 더 내릴 수 없어요' : '더 내릴 무게가 없어요');
    d.push({ w: '', r: '', o, tr: d.length ? d[d.length - 1].tr : null, done: false });
    s.d = d; if (v === 'a') s.u = 1; else delete s.u;
    syncDrops(x, s);
    const q = d[d.length - 1], gl = rndGoal(x, j, d.length - 1); q.r = gl != null ? String(gl) : '';
  } else if (v === '-') { if (!s.d || !s.d.length) return; s.d.pop(); if (!s.d.length) { delete s.d; delete s.u; } }
  else if (v === 'o') { delete s.d; delete s.u; }
  else return;
  saveActive(); rerenderWO();
  if (s.done) { if (dropsLeft(s)) dropPrompt(x, j); else if (was) startRest(x, j); }
}
/* superset in today's workout: lift i and the one under it. Groups hold up to three lifts; letters follow the list order */
function woTieState(a, i) {
  const x = a.ex[i], y = a.ex[i + 1], n = g => g ? a.ex.filter(z => z.sg === g).length : 1;
  if (!y) return { why: '이 운동 아래에 운동이 있어야 묶을 수 있어요' };
  if (x.sg && x.sg === y.sg) return { on: true, y };
  if (isT(x.e)) return { why: '시간으로 하는 운동은 슈퍼세트의 첫 운동이 될 수 없어요' };
  if (n(x.sg) + n(y.sg) > 3) return { why: '슈퍼세트는 세 운동까지 묶을 수 있어요' };
  return { y };
}
function woGroups(a) {
  const cnt = {}, map = {}, num = {}; let L = 65;
  a.ex.forEach(z => { if (z.sg) cnt[z.sg] = (cnt[z.sg] || 0) + 1; });
  a.ex.forEach(z => {
    if (!z.sg || cnt[z.sg] < 2) { delete z.sg; delete z.sn; return; }
    const g = map[z.sg] || (map[z.sg] = String.fromCharCode(L++));
    num[g] = (num[g] || 0) + 1; z.sg = g; z.sn = num[g];
  });
}
function woTie(i) {
  const a = S.active, x = a && a.ex[i], st = x && woTieState(a, i); if (!st || st.why) return;
  const y = st.y;
  if (st.on) {
    const M = a.ex.filter(z => z.sg === x.sg); M.slice(M.indexOf(y)).forEach(z => { z.sg = '~'; });   // the lifts from y down leave the group
    if (S.rest && S.rest.go) S.rest = null;
  } else if (x.sg && y.sg) { const g = y.sg; a.ex.forEach(z => { if (z.sg === g) z.sg = x.sg; }); }
  else if (x.sg) y.sg = x.sg;
  else if (y.sg) x.sg = y.sg;
  else x.sg = y.sg = '~';
  woGroups(a); saveActive(); rerenderWO();
  const m1 = muscleOf(exInfo(x.e)), m2 = muscleOf(exInfo(y.e));
  toast(st.on ? '슈퍼세트를 풀었어요' : m1 && m1 === m2 ? '같은 근육끼리 묶으면 운동량이 줄었어요. 가슴·등처럼 반대 근육을 묶는 게 좋아요' : '묶었어요. 번갈아 하고 둘 다 끝나면 쉬어요');
}
async function fxMenu(i) {
  const a = S.active, x = a && a.ex[i]; if (!x) return;
  let wn = 0;
  const KO = [['o', '기본', 'o'], ['a', '어센딩', 'a'], ['d', '드롭', 'd']];
  const fxOk = !(isAs(x.e) || isT(x.e) || x.sep), st = woTieState(a, i);
  const ssr = `<button class="ssr" data-a="dlg" data-v="ss" aria-pressed="${!!st.on}"${st.why ? ' disabled' : ''}><span><b>다음 운동과 슈퍼세트</b><small>${st.why || `${esc(st.y.name)}${eul(st.y.name) === '을' ? '과' : '와'} 쉬지 않고 번갈아 하고, 둘 다 끝나면 쉬어요`}</small></span><i class="sw" aria-hidden="true"></i></button>`;
  const rows = !fxOk ? '' : x.sets.map((s, j) => {
    if (s.t === 'W') return '';
    wn++;
    const n = s.d ? s.d.length : 0, kd = n ? (s.u ? 'a' : 'd') : 'o', w = num(s.w);
    const info = `${w != null ? inU(x.e, x.bw ? wLab(w, true) : fmt(w) + 'kg') : '무게 미정'} × ${esc(s.r || s.tr || '')}${n ? ` · ${RKN[kd]} ${n}번` : ''}`;
    return `<div class="fxr"><span class="n"><b>${wn}세트</b><small>${info}</small></span><div class="seg fxg" role="group" aria-label="${wn}세트 방식">${KO.map(([v, l, c]) => `<button class="${c}" data-a="dlg" data-v="${v}:${j}" aria-pressed="${kd === v}">${l}</button>`).join('')}</div></div>`;
  }).join('');
  const r = await dialog({ title: fxOk ? '드롭 · 어센딩 · 슈퍼세트' : '슈퍼세트', text: fxOk ? '세트를 마치고 쉬지 않고 무게를 올리거나(어센딩) 내려서(드롭) 바로 이어서 해요. 오늘 운동에만 적용돼요. 몇 번 할지는 세트 아래 −, +로 정해요.' : '오늘 운동에만 적용돼요.', body: `<div class="fxl">${ssr}${rows}</div>`, acts: [{ v: 'no', label: '닫기', cls: 'ghost' }] });
  if (r.v === 'ss') { if (S.active === a && a.ex[i] === x) woTie(i); return; }
  const m = /^([oad]):(\d+)$/.exec(r.v || ''); if (!m || a.ex[i] !== x) return;
  const s = x.sets[+m[2]], cur = s && s.d && s.d.length ? (s.u ? 'a' : 'd') : 'o';
  if (!s || cur === m[1]) return;
  applyKind(a, x, +m[2], m[1]);
}
function dropPrompt(x, j) { S.rest = { drop: { xid: x.id, j } }; unbeep(); ensureTick(); renderRest(true); }
/* ---- what number to write down, a first weight to try, and the plates that make it ---- */
const DBONE = new Set(['goblet', 'dbohext', 'dbrow', 'conccurl', 'sidebend', 'dbcalf', 'dbpullover', 'kickback']);          // one dumbbell at a time
function wNote(e) {
  const x = exInfo(e); if (!x || isT(e)) return '';
  if (isAs(e)) return '기구가 덜어 주는 무게(보조)를 적어요';
  if (x.eq === '맨몸') return '몸무게는 빼고 더한 무게만 적어요. 없으면 0이에요';
  if (/^smith/.test(e)) return '끼운 원판을 모두 더해서 적어요. 스미스 봉 무게는 기구마다 달라서, 넣을지 뺄지 하나로 정해 두면 돼요';
  if (PLATE_M.has(e)) return '끼운 원판을 모두 더해서 적어요';
  if (x.eq === '바벨') return '봉 무게까지 더해서 적어요. 긴 봉은 보통 20kg이고, 짧은 봉이나 이지바는 봉마다 달라요';
  if (x.eq === '덤벨') return DBONE.has(e) || oneSide(e) === 'arm' ? '손에 든 덤벨의 무게를 적어요' : '덤벨 한 개의 무게를 적어요. 두 개를 더하지 않아요';
  return '핀을 꽂은 칸의 숫자를 적어요';
}
/* a careful first weight for ten easy reps, as a share of body weight. No study behind it: practice and app rules. */
const SEED = { bench: .35, incbench: .3, decbench: .35, dbbench: .12, incdb: .1, decdb: .12, chestpress: .35, incpress: .3, smithbench: .25, smithinc: .2, pecdeck: .3, cablefly: .08, dbfly: .07, incfly: .06, dbpullover: .15,
  row: .35, latpull: .4, cablerow: .4, dbrow: .15, tbar: .25, mrow: .4, pullover: .2, yraise: .03, carow1: .18, latpull1: .2, hirow: .4, ohp: .25, dbpress: .1, arnold: .08, mpress: .25, lateral: .05, cablelat: .05, cablelat1: .05, mlateral: .15, frontraise: .05, reardelt: .2, dbrear: .05, cablerear: .05, facepull: .15, uprow: .25, shrug: .2, bbshrug: .5,
  squat: .45, frontsq: .35, legpress: .8, hack: .4, vsquat: .4, smithsq: .35, goblet: .18, dbsquat: .12, bulgarian: .07, lunge: .08, rlunge: .08, stepup: .08, legext: .35, deadlift: .6, sumo: .6, rdl: .45, dbrdl: .15, goodm: .3, hipthrust: .5, mthrust: .4, legcurl: .25, seatcurl: .3, standcurl: .12, abduct: .4, cableabd: .06, gkick: .08, adductm: .4, cableadd: .06,
  cgbench: .3, pushdown: .2, pushdown1: .08, ohext: .15, dbohext: .1, skull: .2, kickback: .05, mdips: .35, bbcurl: .22, ezcurl: .22, dbcurl: .08, hammer: .09, inccurl: .06, cablecurl: .18, cablehammer: .18, preacher: .15, mcurl: .2, spider: .18, conccurl: .07, revcurl: .06, wristcurl: .06, bbwrist: .2, calf: .5, seatcalf: .3, presscalf: .8, dbcalf: .15, cablecrunch: .3, abmachine: .3, woodchop: .12, sidebend: .15 };
function seedKg(e) {
  const k = SEED[e], x = exInfo(e), me = (S.plan && S.plan.me) || {}; if (!k || !x || !uCan(e) || isAs(e) || x.eq === '맨몸') return 0;
  const f = me.sex === 'f', bw = +me.w > 0 ? Math.min(110, +me.w) : f ? 55 : 62, w = bw * k * (f ? (lowerOf(e) ? .75 : .55) : me.sex === 'm' ? 1 : .8) * (teen() ? .8 : 1);
  const v = snapW(e, w), g = gOf(e, w) || 1; return x.eq === '바벨' ? Math.max(uOf(e) === 'lb' ? 45 * LB : 20, v) : Math.max(g, v);
}
/* plates for one side of a bar (or of a plate-loaded machine), the heaviest first; numbers are in the lift's own unit */
const BARS = { kg: [20, 15, 10, 7, 0], lb: [45, 35, 25, 15, 0] };
const plOk = e => gKind(e) === 'plate' && e !== 'tbar';
const barOf = e => { const o = eqx(e), x = exInfo(e); return o.bar != null && +o.bar >= 0 ? +o.bar : x && x.eq === '바벨' ? (uOf(e) === 'lb' ? 45 : 20) : 0; };
function platesFor(e, v) {
  const lb = uOf(e) === 'lb', bar = barOf(e), pl = +gymOf().plate, P = lb ? [45, 35, 25, 10, 5, 2.5] : [20, 15, 10, 5, 2.5].concat(pl > 0 && pl < 2.5 ? [pl] : []);
  let left = (v - bar) / 2; if (!(v > 0) || left < -1e-6) return { bar, under: true, list: [] };
  const list = []; for (const p of P) while (left >= p - 1e-6 && list.length < 24) { list.push(p); left = +(left - p).toFixed(4); }
  return { bar, list, left: left > 0.01 ? left : 0 };
}
const plTxt = r => { if (r.under) return `봉(${fmt(r.bar)})보다 가벼워요`; if (!r.list.length) return r.left ? '맞는 원판이 없어요' : '빈 봉'; const by = []; for (const p of r.list) { const l = by[by.length - 1]; if (l && l[0] === p) l[1]++; else by.push([p, 1]); } return `한쪽에 ${by.map(([p, n]) => fmt(p) + (n > 1 ? `×${n}` : '')).join(' + ')}${r.left ? ' (조금 모자라요)' : ''}`; };
function plLine(x) {
  if (!plOk(x.e)) return ''; const q = x.sets.find(z => !z.done && num(z.w) > 0) || x.sets.find(z => num(z.w) > 0); if (!q) return '';
  const v = num(q.w), r = platesFor(x.e, v); return `<b>${fmt(v)}${uOf(x.e)}</b><span>${plTxt(r)}</span>`;
}
function updPlate(i) { const x = S.active && S.active.ex[i], el = document.getElementById('plb-' + i); if (!x || !el) return; const h = plLine(x); el.hidden = !h; const t = el.querySelector('.plt'); if (t) t.innerHTML = h; }
async function platesDlg(i) {
  const x = S.active && S.active.ex[i]; if (!x) return; const e = x.e, u = uOf(e), bar = barOf(e), seen = new Set(), rows = [];
  x.sets.forEach(q => { const v = num(q.w); if (!(v > 0) || seen.has(v)) return; seen.add(v); const r = platesFor(e, v);
    rows.push(`<li><b>${fmt(v)}<small>${u}</small></b><span class="pls" aria-hidden="true">${r.list.map(p => `<i style="--p:${Math.round(34 + Math.min(1, p / (u === 'lb' ? 45 : 20)) * 34)}%">${fmt(p)}</i>`).join('')}</span><span class="plx">${plTxt(r)}</span></li>`); });
  const r = await dialog({ title: `${x.name} 원판`, text: bar > 0 ? `봉 ${fmt(bar)}${u}를 뺀 무게를 양쪽에 똑같이 나눈 거예요.` : '원판을 양쪽에 똑같이 나눈 거예요. 봉 무게는 빼고 계산해요.',
    body: `<ul class="plu">${rows.join('') || '<li><span class="plx">무게를 적으면 보여요</span></li>'}</ul><p class="ql">봉 무게</p><div class="seg" role="group" aria-label="봉 무게">${BARS[u].map(b => `<button data-a="dlg" data-v="bar:${b}" aria-pressed="${b === bar}">${b ? b + u : '없음'}</button>`).join('')}</div>`, acts: [{ v: 'no', label: '닫기', cls: 'ghost' }] });
  const m = /^bar:(\d+)$/.exec(r.v || ''); if (!m) return;
  setEqx(e, { bar: +m[1] }); savePlan(); updPlate(i); platesDlg(i);
}
/* under a lift's head: how to write its weight the first time, a first weight to try, the plates, pain last time */
function wLines(x, i) {
  const first = x.tag === 'first', note = first ? wNote(x.e) : '', q = first && !x.pn ? x.sets.find(z => z.t !== 'W' && !z.done && String(z.w).trim() === '') : null, ex = expOf(), kg = q && ex !== 'i' && ex !== 'a' ? seedKg(x.e) : 0;
  const hurt = x.pn ? '' : painLast(x.e), pl = plLine(x);
  return `${x.pn ? '<p class="exs hurt"><b>아파요</b><span>오늘 기록은 비교와 다음 목표에서 빼요. 계속 아프면 멈춰요</span></p>' : hurt ? `<p class="exs hurt"><b>주의</b><span>${esc(md(hurt))}에 아팠던 운동이에요. 가볍게 시작하고, 또 아프면 멈춰요</span></p>` : ''}
${note ? `<p class="exs wtn"><b>적는 법</b><span>${inU(x.e, note)}</span></p>` : ''}${kg ? `<div class="exs seed"><b>시작 예시</b><span>${esc(wStrE(x.e, kg))}${exInfo(x.e).eq === '바벨' && kg <= 20.5 ? ' (빈 봉). 무거우면 더 가벼운 봉이나 덤벨로 해요' : '. 가벼우면 다음 세트에 올려요'}</span><button class="btn sub sm" data-a="seed" data-i="${i}">넣기</button></div>` : ''}
${plOk(x.e) ? `<button class="plb" id="plb-${i}" data-a="plates" data-i="${i}" aria-label="원판 계산"${pl ? '' : ' hidden'}><span class="plt">${pl}</span>${I.chev}</button>` : ''}`;
}
function exCard(x, i) {
  const m = meter(x), tg = x.tg || ({ up: '증량', rep: '+1회', first: '첫 기록', set: '직접 설정', deload: '디로딩', reset: '−10%', redo: '무게 낮춤' }[x.tag] || '');
  let wn = 0;
  const ssL = x.sg ? `<span class="ssb">슈퍼세트 ${esc(x.sg)}${+x.sn || ''}</span>` : '', cols = x.sep ? ' sep' : x.uni ? ' uni' : isT(x.e) ? ' tm' : '';
  return `<article class="card ex${x.sg ? ' ssc' : ''}"><div class="exc"><div class="exh">${thumb(x.e, 'lg', x.tz)}<div class="ext"><h3>${ssL}${esc(x.name)}</h3>${(l => l ? `<p class="xtg">${esc(l)}</p>` : '')(tzLab(x))}
<p class="exs">${tg ? `<span class="tag t-${esc(x.tag)}">${esc(tagLab(x.tag, tg))}</span>` : ''}${x.why ? `<span>${esc(x.why)}</span>` : ''}</p></div><button class="ib" data-a="ex-menu" data-i="${i}" aria-label="${esc(x.name)} 메뉴">${I.more}</button></div>
${x.prev ? `<p class="exs"><span class="pl">지난번</span><b>${esc(x.prev)}</b></p>` : ''}${effLine(x, i)}${x.cn ? `<p class="exs cn"><b>코치</b><span>${esc(x.cn)}</span></p>` : ''}${x.memo ? `<p class="exm">${esc(x.memo)}</p>` : ''}${wLines(x, i)}${cueHtml(x)}
<div class="ovm ${m.c}" id="ovm-${i}"${m.t ? '' : ' hidden'}>${ovmHtml(m)}</div></div>
${uaskRow(x.e)}<div class="sets"><div class="sh${cols}"><span>세트</span>${x.sep ? '<span></span>' : ''}<span>${uCan(x.e) ? ubtn(x.e, isAs(x.e) ? '보조 ' : x.bw ? '추가 ' : '') : isAs(x.e) ? '보조 ' + uOf(x.e) : x.bw ? '추가 ' + uOf(x.e) : uOf(x.e)}</span>${x.sep ? '<span>회</span>' : x.uni ? '<span>왼쪽</span><span>오른쪽</span>' : `<span>${ru(x.e)}</span>`}${isT(x.e) ? '<span></span>' : ''}<span></span></div>${x.sets.map((s, j) => { const lab = s.t === 'W' ? 'W' : String(++wn), nm = s.t === 'W' ? '웜업' : lab + '세트'; const g = s.t !== 'W' && s.d && s.d.length; return `${g ? `<div class="sg${s.u ? ' up' : ''}">` : ''}<div class="set${s.done ? ' done' : ''}${s.t !== 'W' ? cols : x.sep ? ' wsep' : ''}" id="s_${i}_${j}">${s.t === 'W' ? `<span class="sn w">${lab}</span>` : `<span class="sn">${lab}</span>`}
<input id="w_${esc(x.id)}_${j}" inputmode="decimal" autocomplete="off" data-f="w" data-i="${i}" data-j="${j}" value="${esc(s.w)}" placeholder="${uOf(x.e)}" aria-label="${nm} 무게">
<input id="r_${esc(x.id)}_${j}" inputmode="numeric" autocomplete="off" data-f="r" data-i="${i}" data-j="${j}" value="${esc(s.r)}" placeholder="${x.uni && !x.sep && s.t !== 'W' ? '왼' : ru(x.e)}" aria-label="${nm} ${x.uni && s.t !== 'W' ? '왼쪽 횟수' : isT(x.e) ? '버틴 시간(초)' : '횟수'}">${x.sep && s.t !== 'W' ? `<span class="sdl a">왼쪽</span><span class="sdl b">오른쪽</span><input id="w2_${esc(x.id)}_${j}" inputmode="decimal" autocomplete="off" data-f="w2" data-i="${i}" data-j="${j}" value="${esc(s.w2 != null ? s.w2 : '')}" placeholder="${uOf(x.e)}" aria-label="${nm} 오른쪽 무게"><input id="r2_${esc(x.id)}_${j}" inputmode="numeric" autocomplete="off" data-f="r2" data-i="${i}" data-j="${j}" value="${esc(s.r2 != null ? s.r2 : '')}" placeholder="회" aria-label="${nm} 오른쪽 횟수">` : x.uni && s.t !== 'W' ? `<input id="r2_${esc(x.id)}_${j}" inputmode="numeric" autocomplete="off" data-f="r2" data-i="${i}" data-j="${j}" value="${esc(s.r2 != null ? s.r2 : '')}" placeholder="오" aria-label="${nm} 오른쪽 횟수">` : ''}${isT(x.e) && s.t !== 'W' ? `<button class="swb" data-a="sw-go" data-i="${i}" data-j="${j}" aria-pressed="${!!(S.sw && S.sw.i === i && S.sw.j === j)}" aria-label="${nm} 스톱워치">${S.sw && S.sw.i === i && S.sw.j === j ? Math.floor((Date.now() - S.sw.t0) / 1000) + '초' : I.play}</button>` : ''}
<button class="chk" data-a="set-chk" data-i="${i}" data-j="${j}" aria-label="${nm} 완료" aria-pressed="${!!s.done}">${I.check}${s.done && s.rir != null && s.t !== 'W' ? `<i class="rb" aria-label="RIR ${s.rir >= 4 ? '4 이상' : +s.rir || 0}">${s.rir >= 4 ? '4+' : +s.rir || 0}</i>` : ''}</button></div>${S.rirAsk && S.rirAsk.i === i && S.rirAsk.j === j && s.done && !g ? rirRow(i, j, s) : ''}${g ? `<div class="sgc">${s.u ? I.fxu : I.fxd}<span><b>${s.u ? '어센딩' : '드롭'} ${s.d.length}번</b> · 쉬지 않고 바로</span><span class="sgs"><button data-a="rnd-dec" data-i="${i}" data-j="${j}" aria-label="${nm} ${s.u ? '어센딩' : '드롭'} 한 번 빼기">−</button><button data-a="rnd-inc" data-i="${i}" data-j="${j}" aria-label="${nm} ${s.u ? '어센딩' : '드롭'} 한 번 더"${s.d.length >= DROP_MAX ? ' disabled' : ''}>+</button></span></div>${s.d.map((q, k) => dropRow(x, i, j, k, nm)).join('')}</div>${S.rirAsk && S.rirAsk.i === i && S.rirAsk.j === j && s.done ? rirRow(i, j, s) : ''}` : ''}`; }).join('')}</div>
<div class="exf"><button class="lk" data-a="set-add" data-i="${i}">세트 추가</button>${isT(x.e) ? '' : `<button class="lk vi fxb" data-a="fx-menu" data-i="${i}"${x.sets.some(s => s.t !== 'W') ? '' : ' disabled'}>${isAs(x.e) || x.sep ? '슈퍼세트' : '드롭·어센딩<br>슈퍼세트'}</button>`}<button class="lk" data-a="set-del" data-i="${i}"${x.sets.length > 1 || tailDrops(x) ? '' : ' disabled'}>마지막 줄 삭제</button></div></article>`;
}
const RIRQ = [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4+']];
/* the question sits under the set just finished (or its drop group), without redrawing the workout */
function rirAsk(i, j, on) {
  document.querySelectorAll('#wo .rir').forEach(z => z.remove()); S.rirAsk = null;
  if (!on) { if (j != null) { const c = document.querySelector(`#wo [data-a="set-chk"][data-i="${i}"][data-j="${j}"] .rb`); const x = S.active && S.active.ex[i]; if (c && x && !x.sets[j].done) c.remove(); } return; }
  const x = S.active && S.active.ex[i], s = x && x.sets[j], row = document.getElementById(`s_${i}_${j}`); if (!s || !row) return;
  S.rirAsk = { i, j }; const at = row.parentElement && row.parentElement.classList.contains('sg') ? row.parentElement : row;
  at.insertAdjacentHTML('afterend', rirRow(i, j, s));
}
/* nothing the person has to answer stays hidden under the rest bar */
function seeAbove() {
  const el = document.querySelector('#wo .rir'); if (!el || WO.hidden) return;
  const bar = document.querySelector('#rest .rest'), over = el.getBoundingClientRect().bottom - ((bar ? bar.getBoundingClientRect().top : window.innerHeight) - 14);
  if (over > 0) WO.scrollBy({ top: over, behavior: 'smooth' });
}
const rirRow0 = (i, j, s) => `<div class="rir" role="group" aria-label="이 세트의 RIR, 몇 개 더 할 수 있었나요?"><span>RIR · 몇 개 더 할 수 있었나요?</span><div class="rirb">${RIRQ.map(([v, l]) => `<button data-a="rir" data-i="${i}" data-j="${j}" data-v="${v}" aria-pressed="${s.rir === v}">${l}<small>${rirLab(v)}</small></button>`).join('')}</div></div>`;
function updCnt() {
  const c = counts(), a = document.getElementById('wo-cnt'), b = document.getElementById('wo-pg');
  if (a) a.textContent = `${c.dn}/${c.tot}세트`;
  if (b) b.style.width = (c.tot ? c.dn / c.tot * 100 : 0) + '%';
}
function ovmHtml(m) {
  const bar = p => p == null ? '' : `<span class="ovb"><i style="width:${Math.round(Math.max(0.03, Math.min(1, p)) * 100)}%"></i></span>`;
  const one = (l, r, p) => `<span class="ovr"><span>${esc(l)}</span>${r ? `<b>${esc(r)}</b>` : ''}</span>${bar(p)}`;
  return m.rows ? m.rows.map(r => one(r.l, r.s, r.p)).join('') : m.t ? one(m.t, m.s, m.p) : '';
}
function updMeter(i) { const x = S.active && S.active.ex[i], el = document.getElementById('ovm-' + i); if (!x || !el) return; const m = meter(x); el.className = 'ovm ' + m.c; el.innerHTML = ovmHtml(m); el.hidden = !m.t; }
function rerenderWO() { const st = WO.scrollTop; renderWorkout(); WO.scrollTop = st; }
function discard() {
  S.active = null; clearTimeout(actTimer); actTimer = 0; put('active', null); stopRest(); lsDel(WOK);
  if (!WO.hidden) closeWorkout(); else renderMain();
}
/* left open after the last set (the 완료 button forgotten): the workout ended with that set, not when the app was opened again */
const IDLE = 45 * 60000;
function endOf(a) {
  const now = Date.now(), at = +a.at || 0; if (a.pAt) return now;
  if (at) return now - at > IDLE ? Math.max(a.start + 60000, at + 60000) : now;
  const n = sum(a.ex.map(x => x.sets.filter(s => s.done).length));          // begun before the last set's time was kept
  return now - a.start > 5 * 36e5 ? a.start + Math.max(10, n * 3) * 60000 : now;
}
function finish() {
  const a = S.active, end = endOf(a), cut = Date.now() - end > IDLE;
  if (a.pAt) { a.pz = (+a.pz || 0) + (end - a.pAt); a.pAt = 0; }
  calApply(a);
  const ex = a.ex.map(x => ({ id: x.id, e: x.e, iid: x.iid || null, tz: x.tz || undefined, tt: x.tt || undefined, uni: x.uni || undefined, name: x.name, bk: x.tag === 'back' ? 1 : undefined, cw: x.cal && x.cw > 0 ? x.cw : undefined, cb: x.cb ? 1 : undefined, pn: x.pn ? 1 : undefined, sets: x.sets.filter(s => s.done && num(s.r) > 0).map(s => { const o = { t: s.t === 'W' ? 'W' : 'N', w: wTake(x.e, s.w) || 0, r: Math.round(num(s.r)) }, d = s.t === 'W' ? [] : (s.d || []).filter(q => q.done && num(q.r) > 0).map(q => ({ w: wTake(x.e, q.w) || 0, r: Math.round(num(q.r)) })); if (d.length) { o.d = d; if (s.u) o.u = 1; } if (x.uni && s.t !== 'W') uniSet(x, s, o); if (s.rir != null && s.t !== 'W') { o.rir = s.rir; if (s.rir === 0 && s.c2 > 0) { o.c2 = Math.round(s.c2); if (s.ce > 0) o.ce = Math.round(s.ce); } } return o; }) })).filter(x => x.sets.length);
  const sess = { id: a.id, date: a.date, start: a.start, end, dayId: a.dayId, d: a.d, day: a.day, deload: !!a.deload, ex, n: ex.flatMap(x => x.sets.filter(s => s.t !== 'W')).length, vol: sessVol(ex) };
  if (a.pz > 0) sess.pz = Math.round(a.pz);
  const memo = String(a.memo || '').trim(), bw = bwAt(a.date); if (memo) sess.memo = memo.slice(0, 300); if (bw > 0) sess.bw = bw;
  const J = readLog(rawSessions(store.docs).filter(q => q.id !== sess.id).concat([sess]), S.plan).ss.find(q => q.id === sess.id), prs = J.prx;
  sess.ex = J.ex; sess.pr = J.pr;
  put('log-' + a.date.slice(0, 7), cur => ({ s: ((cur && cur.s) || []).filter(q => q.id !== sess.id).concat([sess]) }));
  S.active = null; clearTimeout(actTimer); actTimer = 0; put('active', null); stopRest(); S.sel = null; clearWEdit(); lsDel(WOK);
  WO.hidden = true; WO.innerHTML = ''; syncLock();
  openSummary(sess, prs, cut); renderMain();
}
/* NOBLER lines: plain-spoken push (도전형) and the climb from where you started (성장 스토리형), picked by how the day went */
const NOB = {
  pr: ['어제의 기록이 오늘의 바닥이 됐어요.', '한계라고 생각한 숫자, 방금 넘었어요.', '처음 들었던 무게를 기억해요? 오늘 또 한 칸 넘었어요.'],
  up: ['지난번의 나를 이겼어요. 다음 상대는 오늘의 나예요.', '조금 더. 그게 쌓이면 몸이 바뀌어요.', '출발선은 달라도, 오늘 한 칸 올라섰어요.'],
  down: ['오늘 못 채운 1회가 다음 목표예요.', '평평한 날도 오르막의 일부예요. 멈추지만 않으면 돼요.', '버틴 날이 쌓여서 결국 바뀌어요.'],
  first: ['오늘이 기준점이에요. 여기서부터 올라가요.', '첫 기록. 지금의 몸이 출발선이에요.'],
  dl: ['쉬는 것도 훈련이에요. 다음 주엔 더 무겁게.', '한 발 물러선 만큼 더 멀리 가요.'],
  back: ['돌아온 것만으로 절반은 했어요. 몸은 기억하고 있어요.', '멈췄던 자리에서 다시 시작해요. 오늘이 다시 첫 칸이에요.']
};
function nobLine(s, prs, cmp, ok) {
  const L = NOB[s.deload ? 'dl' : prs.length ? 'pr' : !cmp.length ? (s.ex.some(x => x.res === 'back') ? 'back' : 'first') : ok * 2 >= cmp.length ? 'up' : 'down'];
  return L[[...String(s.id)].reduce((a, c) => a + c.charCodeAt(0), 0) % L.length];
}
const CONDS = [['e', '쉬웠어요'], ['m', '적당했어요'], ['h', '힘들었어요']];
function hardRun() { let n = 0; for (const x of S.sessions) { if (x.cond === 'h') n++; else break; } return n; }
function condHtml(s) {
  if (!isCoach()) return '';
  const c = s.cond, dl = isDeloadWeek(), n = c === 'h' ? hardRun() : 0;
  const msg = c === 'e' ? '힘이 남았다면 다음엔 마지막 1~2회가 버거울 만큼 해 봐요.' : c === 'm' ? '좋아요. 이 강도를 이어 가요.'
    : c === 'h' ? (n >= 3 && !dl ? `${n}번 연속 힘들었어요. 무게는 그대로 두고 세트를 절반으로 줄이는 디로딩으로 회복해 볼까요?` : '힘든 날이 이어지면 가볍게 하는 주(디로딩)를 제안할게요.') : '';
  return `<section class="card mt cond"><h2 class="h2">오늘 컨디션은 어땠나요?</h2><div class="seg" role="group" aria-label="오늘 컨디션">${CONDS.map(([v, l]) => `<button data-a="cond" data-v="${v}" aria-pressed="${c === v}">${l}</button>`).join('')}</div>
${msg ? `<p class="hint mt">${msg}</p>` : ''}${c === 'h' && n >= 3 && !dl ? '<div class="intf mt"><span class="ev" role="button" tabindex="0" data-a="ev">전문가 합의 · 근거 적음</span><button class="btn sm" data-a="cond-dl">7일 가볍게 하기 (디로딩)</button></div>' : ''}</section>`;
}
function openSummary(s, prs, cut) {
  S.sumS = { s, prs, cut };
  const cmp = s.ex.filter(x => ['up', 'same', 'down'].includes(x.res)), ok = cmp.filter(x => x.res === 'up').length;
  const mins = durMin(s), day = S.plan && S.plan.days.find(d => d.id === s.dayId);
  const nexts = s.ex.map(x => { const it = day && (day.ex.find(y => y.id === x.iid) || day.ex.find(y => y.e === x.e)); return it ? tText(target(it, false, day.id)) : ''; });
  const head = s.deload ? '<p class="ban amb">가볍게 하는 주(디로딩) 운동이에요.</p>'
    : cmp.length && !ok && (i0 => i0 >= 0 && nexts[i0])(s.ex.indexOf(cmp[0])) ? (i0 => `<div class="card sumk zero"><p class="lab">다음 목표</p><b class="nxn">${esc(cmp[0].name)}</b><p class="nxv">${esc(nexts[i0])}</p><p class="sub">이 목표를 채우면 과부하 달성이에요(지난번보다 더 한 것). 오늘은 ${cmp.length}종목 중 0종목이 늘었어요.</p></div>`)(s.ex.indexOf(cmp[0]))
    : cmp.length ? `<div class="card sumk"><p class="lab">과부하 달성</p><b>${ok}<small> / ${cmp.length}종목</small></b><div class="bar mint"><i style="width:${ok / cmp.length * 100}%"></i></div><p class="sub">과부하는 지난번보다 횟수나 무게를 더 한 거예요.</p></div>`
    : s.ex.some(x => x.res === 'back') ? '<p class="ban">오랜만에 돌아온 날이에요. 오늘 기록은 하락으로 세지 않고, 쉬기 전 기록에서 다시 이어 가요.</p>'
    : '<p class="ban">첫 기록이에요. 다음 운동부터 앱이 목표를 잡아요.</p>';
  OV.innerHTML = `<div class="wrap sum"><p class="lab">${esc(s.day)} · ${esc(fdate(s.date))}</p><h1>${S.plan && S.plan.me && S.plan.me.nick ? `${esc(S.plan.me.nick)}님, ` : ''}운동 완료</h1>
<figure class="nob"><blockquote>${esc(nobLine(s, prs, cmp, ok))}</blockquote><figcaption>Be nobler than yesterday.</figcaption></figure>${head}
<div class="card mt"><div class="st3 flat"><div><b>${mins}</b><span>분</span></div><div><b>${+s.n || 0}</b><span>본세트</span></div><div><b>${(+s.vol || 0).toLocaleString('ko-KR')}</b><span>든 무게 kg</span></div></div></div>
${prs.length ? `<div class="prs">${prs.map(p => `<span>신기록 ${esc(p.name)} ${esc(p.txt)}</span>`).join('')}</div>` : ''}
${cut ? `<p class="ban">완료를 누르지 않아서 마지막 세트까지의 시간으로 저장했어요. 기록 탭에서 고칠 수 있어요.</p>` : ''}${s.memo ? `<p class="smemo">${esc(s.memo)}</p>` : ''}${memoHtml(s)}${condHtml(s)}
<div class="card list mt">${s.ex.map((x, i) => { const p = perf(x, bwOf(s)); return `<div class="lr static">${thumb(x.e, 'sm')}<span class="n">${esc(x.name)}<small>${p ? esc(topSetE(realP(p), x.e)) : '웜업만'}${nexts[i] ? ` · 다음 ${esc(nexts[i])}` : ''}</small></span>${resTag(x.res, s.deload, x.dn)}</div>`; }).join('')}</div>
<button class="btn sub mt" data-a="share" data-id="${esc(s.id)}">기록 이미지 만들기</button><button class="btn mt" data-a="sum-close">확인</button></div>`;
  OV.hidden = false; OV.scrollTop = 0; syncLock();
}

/* ---- a finished workout as a tall picture (1080 × 1920), drawn here; nothing is sent anywhere ---- */
async function drawShare(s, hide) {
  const W = 1080, H = 1920, c = document.createElement('canvas'), g = c.getContext('2d'), F = "'Pretendard Variable',Pretendard,-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Noto Sans KR',sans-serif"; c.width = W; c.height = H;
  try { await Promise.race([Promise.all([500, 700, 800].map(w => document.fonts.load(`${w} 40px 'Pretendard Variable'`, `${s.day}운동과부하달성신기록0123456789${s.ex.map(x => x.name).join('')}`))), sleep(2500)]); } catch (e) { /* the phone's own font will do */ }
  const T = (t, x, y, px, w, col, al) => { g.font = `${w} ${px}px ${F}`; g.fillStyle = col || '#fff'; g.textAlign = al || 'left'; g.fillText(t, x, y); };
  const cut = (t, px, w, max) => { g.font = `${w} ${px}px ${F}`; if (g.measureText(t).width <= max) return t; while (t.length > 1 && g.measureText(t + '…').width > max) t = t.slice(0, -1); return t + '…'; };
  const box = (x, y, w, h, r, fill, line) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = 2; g.stroke(); } };
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#2A0A12'); bg.addColorStop(1, '#150709'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const gl = g.createRadialGradient(W / 2, -160, 60, W / 2, -160, 1150); gl.addColorStop(0, 'rgba(150,34,62,.85)'); gl.addColorStop(1, 'rgba(94,21,38,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
  const P = 84, cmp = cmpOf(s), ok = cmp.filter(x => x.res === 'up').length, nick = S.plan && S.plan.me && S.plan.me.nick, prs = s.prx && s.prx.length ? s.prx : (s.pr || []).map(n => ({ name: n, txt: '' }));
  T('UPSET', P, 190, 46, 800, '#fff'); T(fdate(s.date), W - P, 188, 36, 600, '#D9C3C6', 'right');
  T(cut(`${nick ? nick + '님 · ' : ''}${s.day || '운동'}`, 40, 600, W - 2 * P), P, 330, 40, 600, '#FF9AA8'); T('운동 완료', P, 432, 92, 800);
  const hero = g.createLinearGradient(P, 500, W - P, 860); hero.addColorStop(0, '#C8213F'); hero.addColorStop(.55, '#98142C'); hero.addColorStop(1, '#5F0C1C'); box(P, 500, W - 2 * P, 330, 56, hero, 'rgba(255,255,255,.16)');
  const big = s.deload ? ['가볍게 하는 주', '디로딩'] : cmp.length && ok ? ['지난번보다 늘어난 종목', `${ok}`, ` / ${cmp.length}`] : cmp.length ? ['오늘 한 본세트', `${+s.n || 0}`, '세트'] : ['첫 기록', `${+s.n || 0}`, '세트'];
  T(big[0], P + 56, 590, 38, 600, 'rgba(255,255,255,.9)'); T(big[1], P + 52, 762, big[1].length > 3 ? 120 : 168, 800); { g.font = `800 ${big[1].length > 3 ? 120 : 168}px ${F}`; const w = g.measureText(big[1]).width; if (big[2]) T(big[2], P + 62 + w, 758, 62, 700, 'rgba(255,255,255,.85)'); }
  const cells = [[String(durMin(s)), '분'], [String(+s.n || 0), '본세트'], hide ? [String(s.ex.length), '종목'] : [(+s.vol || 0).toLocaleString('ko-KR'), '든 무게 kg']], cw = (W - 2 * P - 40) / 3;
  cells.forEach(([v, l], i) => { const x = P + i * (cw + 20); box(x, 862, cw, 176, 36, 'rgba(255,255,255,.07)', 'rgba(255,255,255,.1)'); T(v, x + cw / 2, 958, v.length > 6 ? 52 : 64, 800, '#fff', 'center'); T(l, x + cw / 2, 1006, 30, 600, '#D9C3C6', 'center'); });
  const L = s.ex.filter(x => perf(x)), room = prs.length ? 6 : 7, show = L.slice(0, L.length > room ? room - 1 : room), rows = show.length + (L.length > show.length ? 1 : 0), rh = Math.min(112, Math.floor(((prs.length ? 1600 : 1720) - 1066) / Math.max(1, rows))); let y = 1066 + rh * .66;
  for (const x of show) {
    const p = realP(perf(x)), up = x.res === 'up' && !s.deload, sets = p.all.length, tx = hide || !(p.w > 0) ? `${sets}세트 · 최고 ${p.maxr}${ru(x.e)}` : topSetE(p, x.e);
    T(cut(x.name, 40, 700, 520), P, y, 40, 700); T(cut(tx, 36, 600, 330), W - P - (up ? 58 : 0), y, 36, 600, up ? '#FFC0C8' : '#D9C3C6', 'right');
    if (up) { g.strokeStyle = '#FF7F90'; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(W - P - 30, y + 2); g.lineTo(W - P - 30, y - 30); g.moveTo(W - P - 43, y - 17); g.lineTo(W - P - 30, y - 30); g.lineTo(W - P - 17, y - 17); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(P, y + rh * .34, W - 2 * P, 2); y += rh;
  }
  if (L.length > show.length) { T(`외 ${L.length - show.length}종목`, P, y, 34, 600, '#B8A1A5'); y += rh; }
  if (prs.length) { const t = cut(`신기록 ${prs.map(q => q.name + (q.txt && !hide ? ' ' + q.txt : '')).join(', ')}`, 36, 700, W - 2 * P - 80); const py = Math.min(1640, y - rh * .66 + 34); box(P, py, W - 2 * P, 84, 42, 'rgba(255,122,140,.18)', 'rgba(255,122,140,.4)'); T(t, W / 2, py + 55, 36, 700, '#FFC0C8', 'center'); }
  T('Be nobler than yesterday.', W / 2, 1812, 36, 600, '#D9C3C6', 'center');
  return c;
}
async function openShare(id) {
  const s = S.sessions.find(x => x.id === id); if (!s) return; const back = !OV.hidden && !!OV.querySelector('.sum');
  S.shr = { id, back, hide: !!(S.shr && S.shr.hide) }; const mine = S.shr;
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="shr-x" aria-label="닫기">${I.back}</button><div class="ovt"><b>기록 이미지</b></div></header>
<div class="wrap su shw"><div class="shp"><div class="load"><p class="mute">그리는 중…</p><div class="ld"><i></i></div></div></div>
<div class="g2"><button class="btn" data-a="shr-go" disabled>공유·저장</button><button class="btn sub" data-a="shr-hide" aria-pressed="${mine.hide}">${mine.hide ? '무게 보이기' : '무게 숨기기'}</button></div><p class="hint">이미지를 길게 눌러도 저장할 수 있어요. 이미지는 이 기기에서만 만들고 어디에도 올리지 않아요.</p></div>`;
  OV.hidden = false; OV.scrollTop = 0; syncLock();
  try {
    const c = await drawShare(s, mine.hide), blob = await new Promise(r => c.toBlob(r, 'image/png')); if (S.shr !== mine) return; mine.file = new File([blob], `upset-${s.date}.png`, { type: 'image/png' });
    const im = new Image(); im.alt = `${fdate(s.date)} ${s.day} 기록 이미지`; im.src = INAPP ? c.toDataURL('image/png') : URL.createObjectURL(blob); const box = OV.querySelector('.shp'), b = OV.querySelector('[data-a="shr-go"]'); if (box) box.replaceChildren(im); if (b) b.disabled = false;
  } catch (e) { const box = OV.querySelector('.shp'); if (box) box.innerHTML = '<p class="empty-t">이미지를 만들지 못했어요. 다시 눌러 주세요.</p>'; }
}
function shrClose() { const q = S.shr; S.shr = null; if (q && q.back && S.sumS) { openSummary(S.sumS.s, S.sumS.prs, S.sumS.cut); } else closeOv(); }

/* rest timer (app-controlled) */
function startRest(x, j, drop, floor) {
  const s = x.sets[j], target = +s.tr || num(s.r) || 10, got = sR(x, s);
  let why = '';
  if (s.t !== 'W' && !isT(x.e) && got <= target - 2) { x.extra = Math.min(120, (+x.extra || 0) + 30); why = `${target - got}회 부족 · +30초`; }
  const base = restSec(x.c, isT(x.e) ? 30 : target, s.t), dur = s.t === 'W' ? base : Math.max(Math.min(300, base + (+x.rx || 0) + (+x.extra || 0)), floor || 0);
  if (!why && floor && floor > base) why = '슈퍼세트 끝';
  if (!why && s.t !== 'W' && x.extra) why = `추가 휴식 +${x.extra}초`;
  if (!why && drop) why = drop === 'a' ? '어센딩 뒤' : '드롭세트 뒤';
  if (!why && s.t !== 'W' && x.rx) why = `정체 코칭 +${x.rx}초`;
  if (!why) why = s.t === 'W' ? '웜업' : target <= 6 ? '무거운 세트' : x.c ? '복합 운동' : '고립 운동';
  S.rest = { end: Date.now() + dur * 1000, dur, why }; beep(dur); ensureTick(); renderRest(true);
}
/* stopwatch for holds: tap to start, tap again (or ✓) to stop and fill the seconds */
function swStop(keep) {
  const sw = S.sw; if (!sw) return; clearInterval(sw.h); S.sw = null;
  const a = S.active, x = a && a.ex[sw.i], s = x && x.sets[sw.j];
  const el = document.querySelector(`[data-a="sw-go"][data-i="${sw.i}"][data-j="${sw.j}"]`); if (el) { el.setAttribute('aria-pressed', 'false'); el.innerHTML = I.play; }
  if (!keep || !s) return;
  s.r = String(Math.max(1, Math.round((Date.now() - sw.t0) / 1000)));
  const inp = document.getElementById(`r_${x.id}_${sw.j}`); if (inp) inp.value = s.r;
  updMeter(sw.i); saveActive();
}
/* scroll to the next set of the lift a superset goes on with */
function seeNext() {
  const a = S.active, id = S.goNext, nx = a && a.ex.find(z => z.id === id); S.goNext = null; if (!nx) return;
  const k = nx.sets.findIndex(q => !q.done && q.t !== 'W'), el = document.getElementById(`s_${a.ex.indexOf(nx)}_${k}`);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
function afterSet(x, j, drop) {
  const a = S.active, s = x.sets[j];
  if (!a || !x.sg || s.t === 'W') return startRest(x, j, drop);
  const M = a.ex.filter(z => z.sg === x.sg), nx = M[M.indexOf(x) + 1];
  if (nx && nx.sets.some(q => !q.done && q.t !== 'W')) {
    S.rest = { go: { xid: nx.id, at: Date.now() } }; unbeep(); renderRest(true);
    S.goNext = nx.id; if (!S.rirAsk) seeNext();
    return;
  }
  startRest(x, j, drop, Math.max(...M.map(z => restSec(z.c, isT(z.e) ? 30 : +((z.sets.find(q => q.t !== 'W') || {}).tr) || 10, 'N'))));
}
/* time left as a ring; each digit in a cell of its own so the numbers don't shift */
const RING = 2 * Math.PI * 24;
const ringDash = pct => `${(Math.max(0, 100 - pct) / 100 * RING).toFixed(1)} ${RING.toFixed(1)}`;
const ringSvg = pct => `<svg class="ring" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="24"/><circle class="rg" cx="28" cy="28" r="24" stroke-dasharray="${ringDash(pct)}" transform="rotate(-90 28 28)"/></svg>`;
const tn = t => String(t).replace(/\d/g, d => `<i>${d}</i>`);
function stopRest() { S.rest = null; unbeep(); const a = S.active; if (a && a.rst) { delete a.rst; saveActive(); } renderRest(); }
/* the timer is saved with the workout, so a reload in the middle of a rest does not lose it */
const OVER = 10 * 60000, OVMINI = 6;          // counts on for ten minutes after the end; after six seconds as a small pill
function keepRest(a) { const R = S.rest; if (R && R.end > 0 && !R.drop && !R.go) a.rst = { end: R.end, dur: R.dur, why: R.why, left: R.left != null ? R.left : undefined }; else delete a.rst; }
function restBack() {
  const a = S.active, R = a && a.rst; if (!R || !(R.end > 0) || (R.left == null && Date.now() - R.end > OVER)) return;
  S.rest = Object.assign({}, R); ensureTick();
}
/* a page that was reloaded may only make sound after a touch: the first one arms the bell again */
document.addEventListener('pointerdown', () => { const R = S.rest; if (R && R.end > Date.now() && R.left == null && !beepNode) beep((R.end - Date.now()) / 1000); }, { capture: true, passive: true });
function renderRest(force) {
  const el = document.getElementById('rest'); if (!el) return;
  const R = S.rest; if (!R) { el.innerHTML = ''; return; }
  if (R.go) {
    const a = S.active, x = a && a.ex.find(z => z.id === R.go.xid);
    if (!x || Date.now() - R.go.at > 90000) { S.rest = null; el.innerHTML = ''; return; }
    if (!force && el.querySelector('.rest.go')) return;
    el.innerHTML = `<div class="rest go" role="status"><div class="t"><span class="lb">슈퍼세트 ${esc(x.sg || '')} · 쉬지 말고 바로</span><b>${esc(x.name)}</b></div><button data-a="rest-go">가기</button><button data-a="rest-skip">닫기</button></div>`;
    return;
  }
  if (R.drop) {
    const x = S.active && S.active.ex.find(z => z.id === R.drop.xid), s = x && x.sets[R.drop.j], q = s && s.done ? (s.d || []).find(z => !z.done) : null;
    if (!q) { S.rest = null; el.innerHTML = ''; return; }
    const w = num(q.w), sig = [R.drop.xid, R.drop.j, s.d.indexOf(q), q.w].join('|');
    if (!force && el.dataset.sig === sig && el.querySelector('.rest.dp')) return;
    el.dataset.sig = sig;
    el.innerHTML = `<div class="rest dp" role="status"><div class="t"><span class="lb">${s.u ? '어센딩' : '드롭세트'} · 쉬지 말고 바로</span><b>${w != null ? esc(inU(x.e, x.bw ? wLab(w, true) : wStr(w))) : s.u ? '무게 올리기' : '무게 내리기'}</b></div><button data-a="drop-skip">건너뛰기</button></div>`;
    return;
  }
  const ms = R.end - Date.now(), left = Math.ceil(ms / 1000);
  if (-ms > OVER) { stopRest(); return; }
  if (left <= 0) {          // over: the bar says so, then shrinks to a pill that keeps counting how much longer the rest got
    const ov = Math.floor(-ms / 1000), box = el.querySelector('.rest.end'), mini = ov >= OVMINI, tx = `+${Math.floor(ov / 60)}:${pad(ov % 60)}`;
    if (box && !force && box.classList.contains('mini') === mini) { const b = box.querySelector('.ovt2'); if (b && b.textContent !== tx) b.textContent = tx; return; }
    if (!box && ov < 2) { try { if (navigator.vibrate) navigator.vibrate([180, 80, 180]); } catch (e) { /* ignore */ } }
    el.innerHTML = mini ? `<div class="rest end mini" role="status"><span class="lb">휴식 끝</span><b class="ovt2" aria-label="더 쉰 시간">${tx}</b><button data-a="rest-skip" aria-label="휴식 시간 닫기">${I.x}</button></div>`
      : `<div class="rest end" role="status"><div class="t"><b>휴식 끝</b><span class="lb">다음 세트를 시작하세요 · <span class="ovt2">${tx}</span></span></div><button data-a="rest-skip">닫기</button></div>`;
    return;
  }
  const txt = `${Math.floor(left / 60)}:${pad(left % 60)}`, pct = Math.max(0, Math.min(100, (1 - ms / (R.dur * 1000)) * 100));
  const t = el.querySelector('.rest:not(.end) .t b');
  if (t && !force) { t.innerHTML = tn(txt); const g = el.querySelector('.rg'); if (g) g.setAttribute('stroke-dasharray', ringDash(pct)); return; }
  el.innerHTML = `<div class="rest" role="timer" aria-label="휴식 타이머">${ringSvg(pct)}<div class="t"><span class="lb">휴식 · ${esc(R.why)}</span><b class="tn">${tn(txt)}</b></div><button data-a="rest-add">+30초</button><button data-a="rest-skip">건너뛰기</button></div>`;
}
let tick = 0, actx = null, beepNode = null;
function ensureTick() { if (!tick) tick = setInterval(onTick, 250); }
function onTick() {
  if (!S.active && !S.rest) { clearInterval(tick); tick = 0; return; }
  if (S.active) { const t = elapsed(vStart(S.active)); for (const id of ['wo-time', 'act-time']) { const el = document.getElementById(id); if (el) el.textContent = t; } }
  if (S.rest) renderRest();
}
function beep(sec) {
  unbeep(); if (!S.plan || S.plan.sound === false) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const t = actx.currentTime + sec, o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine'; o.frequency.value = 880;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.65); beepNode = o;
  } catch (e) { /* audio not available */ }
}
function unbeep() { try { if (beepNode) beepNode.stop(); } catch (e) { /* ignore */ } beepNode = null; }

/* dialog, toast, picker */
let dlgRes = null;
function dialog({ title, text = '', body = '', acts }) {
  return new Promise(res => {
    if (dlgRes) dlgRes({ v: 'cancel' });
    dlgRes = res;
    DLG.innerHTML = `<div class="box" role="dialog" aria-modal="true" aria-labelledby="dlg-t"><h3 id="dlg-t">${esc(title)}</h3>${text ? `<p>${esc(text)}</p>` : ''}${body}<div class="acts">${acts.map(a => `<button class="btn ${a.cls || ''}" data-a="dlg" data-v="${esc(a.v)}"${a.on != null ? ` aria-pressed="${!!a.on}"` : ''}><span>${esc(a.label)}</span>${a.on ? I.check : ''}</button>`).join('')}</div></div>`;
    DLG.hidden = false;
    const f = DLG.querySelector('textarea:not([readonly])') || DLG.querySelector('[aria-pressed=true]') || DLG.querySelector('button'); if (f) f.focus();
  });
}
function closeDlg(v) {
  const ta = DLG.querySelector('textarea'), val = ta ? ta.value : null;
  DLG.hidden = true; DLG.innerHTML = '';
  const r = dlgRes; dlgRes = null; if (r) r({ v, val });
}
function toast(msg, undo) {
  TOAST.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button data-a="undo">되돌리기</button>' : ''}`;
  TOAST.classList.add('on'); TOAST.classList.toggle('act', !!undo); S.undo = undo || null;
  clearTimeout(TOAST._h); TOAST._h = setTimeout(() => { TOAST.classList.remove('on', 'act'); S.undo = null; }, undo ? 5000 : 2600);
}
function closeOv() { OV.hidden = true; OV.innerHTML = ''; S.pk = null; S.cu = null; S.shr = null; syncLock(); }
/* spelling that varies (렛/랫, 푸쉬/푸시 …) is brought to one form, and each lift also answers to its nicknames */
const NRM = [[/[\s·\-_/().]+/g, ''], [/렛/g, '랫'], [/푸쉬/g, '푸시'], [/프레쓰/g, '프레스'], [/쓰러스트|트러스트/g, '스러스트'], [/레터럴|래터랄|레터랄|레테랄/g, '래터럴'], [/티바/g, 't바'], [/이지바/g, 'ez바'], [/로오/g, '로우'], [/덤밸/g, '덤벨'], [/데드리프드/g, '데드리프트'], [/스쿼드|스퀏|스콰트/g, '스쿼트'], [/케이불/g, '케이블'], [/크런키/g, '크런치'], [/익스텐숀/g, '익스텐션'], [/카프래이즈|카프레이즈/g, '카프레이즈'], [/래이즈/g, '레이즈'], [/팩덱|팩댁|펙댁/g, '펙덱'], [/불가리언/g, '불가리안'], [/쓰/g, '스']];
const nrm = t => NRM.reduce((a, [r, v]) => a.replace(r, v), String(t || '').toLowerCase().normalize('NFC'));
const ALIAS = {
  bench: '벤치 플랫벤치 가슴프레스 bench press', incbench: '인클벤치 인클라인벤치 인클 incline bench', dbbench: '덤벨프레스 덤벤 dumbbell press', incdb: '인클덤벨 인클라인덤벨 incline dumbbell', chestpress: '체프 체스트프레스 가슴머신 chest press', dips: '딥 가슴딥스 dip', pushup: '팔굽혀펴기 푸시업 팔굽 push up', pecdeck: '펙덱 버터플라이 머신플라이 체스트플라이 pec deck butterfly fly', cablefly: '케이블플라이 크로스오버 cable fly crossover', dbfly: '덤벨플라이 dumbbell fly', smithbench: '스미스벤치 smith bench', smithinc: '스미스인클 smith incline',
  row: '바벨로우 벤트오버로우 벤트오버 펜들레이 barbell row', pullup: '턱걸이 풀업 pull up', chinup: '친업 언더그립턱걸이 chin up', wpullup: '중량턱걸이 중풀 weighted pull up', apullup: '어시스트턱걸이 보조턱걸이 어시풀업 assisted pull up', latpull: '랫풀 렛풀 광배 와이드랫풀다운 v바랫풀다운 언더그립랫풀다운 lat pulldown', cablerow: '롱풀 시티드로우 케이블로우 시로우 seated row long pull', dbrow: '덤벨로우 원암로우 원암덤벨로우 dumbbell row', tbar: '티바로우 t바로우 t bar row', mrow: '머신로우 시티드로우머신 machine row', pullover: '암풀다운 암풀 케이블풀오버 스트레이트암 straight arm pulldown', backext: '로만체어 하이퍼익스텐션 백익스 back extension hyperextension', yraise: 'y레이즈 y raise', carow1: '원암케이블로우 원암롱풀', latpull1: '원암랫풀',
  ohp: '밀리터리프레스 바벨숄더프레스 밀프 오헤프 오버헤드프레스 overhead press military press', dbpress: '덤벨숄더 숄프 덤숄프 shoulder press', mpress: '숄더프레스머신 어깨프레스 machine shoulder press', lateral: '사레레 사레 사이드레이즈 옆어깨 side lateral raise', cablelat: '케이블사레레 케이블사이드', cablelat1: '원암케이블사레레', mlateral: '머신사레레 사레레머신', frontraise: '프레 전면레이즈 front raise', reardelt: '리버스펙덱 리버스플라이 후면머신 reverse pec deck rear delt', dbrear: '벤트오버래터럴 후면레이즈 리어레이즈 벤오레 rear raise', cablerear: '케이블후면 케이블리버스플라이', facepull: '페이스풀 face pull', shrug: '으쓱 승모 shrug', bbshrug: '승모',
  squat: '스쿼트 백스쿼트 스쾃 squat', frontsq: '프스 front squat', legpress: '레프 leg press', hack: '핵스 핵스쿼트 hack squat', smithsq: '스미스스쿼트 smith squat', goblet: '고블렛 고블릿 goblet squat', bulgarian: '불스 불스스 스플릿스쿼트 bulgarian split squat', lunge: '런지 덤벨런지 lunge', legext: '레익 레그익스 leg extension', deadlift: '데드 컨벤셔널 데드리프트 deadlift', rdl: '스티프 스티프레그데드리프트 루데 rdl romanian', dbrdl: '덤벨스티프 덤벨루데', hipthrust: '힙쓰 힙스러스트 hip thrust', mthrust: '글루트머신 글루트드라이브 힙스러스트머신', legcurl: '레컬 라잉레그컬 leg curl', seatcurl: '시티드레컬 seated leg curl', abduct: '아웃타이 이너아웃타이 힙어브덕션 엉덩이벌리기 outer thigh abduction', adductm: '이너타이 이너싸이 모으기 inner thigh adduction', cableabd: '케이블아웃타이', cableadd: '케이블이너타이',
  cgbench: '클벤 클로즈그립 내로우벤치 close grip bench', pushdown: '푸시다운 케푸다 트라이셉스푸시다운 삼두케이블 로프푸시다운 pushdown', pushdown1: '원암푸시다운', ohext: '오버헤드익스텐션 케이블오버헤드 overhead extension', dbohext: '덤벨오버헤드 덤벨트라이셉스 프렌치프레스', skull: '스컬크러셔 라트익 라잉익스텐션 skull crusher', bbcurl: '바벨컬 이두컬 암컬 barbell curl', dbcurl: '덤벨컬 이두컬 암컬 dumbbell curl', hammer: '해머 해머컬 hammer curl', inccurl: '인클라인컬 인클컬', cablecurl: '케이블컬 cable curl', preacher: '프리처 프리쳐컬 preacher curl', conccurl: '컨센컬 concentration curl', wristcurl: '손목 전완 wrist curl', bbwrist: '손목 전완', deadhang: '매달리기 악력 dead hang',
  calf: '종아리 스카레 카프 calf raise', seatcalf: '종아리 시카레 seated calf', presscalf: '종아리 레프카프', dbcalf: '종아리 덤벨카프', cablecrunch: '복근 케이블복근 cable crunch', abmachine: '복근머신 복근 크런치머신', crunch: '윗몸 복근 crunch', legraise: '행레레 행잉레그 복근 hanging leg raise', lyingraise: '레그레이즈 복근 leg raise', woodchop: '우드챱 옆구리 woodchop', sidebend: '옆구리 side bend', plank: '코어 plank', sideplank: '옆플랭크 side plank',
  decbench: '디클 디클라인벤치 아랫가슴 decline bench', decdb: '디클라인덤벨 아랫가슴', incpress: '인클라인체스트프레스 인클머신 윗가슴머신 incline chest press', incfly: '인클라인플라이 윗가슴', dbpullover: '풀오버 pullover', invrow: '인버티드로우 바디로우 inverted row', hirow: '하이로우 high row', arnold: '아놀드 아놀드프레스 arnold press', uprow: '업라이트 업라이트로우 upright row',
  sumo: '스모 스모데드 sumo deadlift', gbridge: '브릿지 글루트브릿지 힙브릿지 glute bridge', gkick: '킥백 글루트킥백 케이블킥백 글루트 엉덩이 glute kickback', rlunge: '리버스런지 백런지 reverse lunge', stepup: '스텝업 step up', goodm: '굿모닝 good morning', standcurl: '스탠딩레컬 스탠딩레그컬', dbsquat: '덤벨스쿼트', vsquat: '브이스쿼트 v스쿼트 v squat', sissy: '시시스쿼트 sissy squat',
  benchdip: '벤치딥스 삼두딥스 bench dip', kickback: '킥백 덤벨킥백 삼두킥백 kickback', mdips: '딥스머신 시티드딥 dip machine', ezcurl: 'ez바컬 이지바컬 ez curl', spider: '스파이더 spider curl', revcurl: '리버스 리버스컬 전완 reverse curl', cablehammer: '로프해머 로프컬 케이블해머컬', mcurl: '암컬머신 이두머신 머신컬 machine curl',
  situp: '윗몸일으키기 싯업 디클라인싯업 sit up', rollout: 'ab슬라이드 ab휠 롤아웃 휠 ab wheel rollout', bicycle: '바이시클 자전거크런치 bicycle crunch', revcrunch: '리버스크런치 reverse crunch', twist: '러시안트위스트 옆구리 russian twist', superman: '슈퍼맨 superman'
};
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', choOf = t => [...t].map(c => { const k = c.charCodeAt(0) - 0xAC00; return k >= 0 && k <= 11171 ? CHO[Math.floor(k / 588)] : c; }).join('');
const srcMemo = new Map();          // lift -> its searchable names
function srcOf(x) { const k = x.id + x.name; let v = srcMemo.get(k); if (!v) { const n = nrm(x.name); v = { n, a: (ALIAS[x.id] || '').split(' ').map(nrm).filter(Boolean), j: nrm(ALIAS[x.id] || ''), c: choOf(n) }; srcMemo.set(k, v); } return v; }
/* 0 no match; the name first, then a nickname, then the muscle, then the initial consonants (ㅂㅊ → 벤치) */
function pkScore(x, q) {
  const v = srcOf(x); if (v.n === q || v.a.includes(q)) return 6; if (v.n.startsWith(q)) return 5; if (v.n.includes(q)) return 4; if (v.a.some(a => a.startsWith(q))) return 3.5; if (v.a.some(a => a.includes(q)) || v.j.includes(q)) return 3;
  if (/^[ㄱ-ㅎ]{2,}$/.test(q)) return v.c.includes(q) ? 2 : 0;
  const m = nrm(MUS[muscleOf(x)] || '') + nrm(mainsOf(x.id).map(k => TG[k] ? TG[k].n : '').join('')); return q.length > 1 && m.includes(q) ? 1 : 0;
}
/* lifts the person made (a removed one stays on file, hidden, while the log still names it) */
const customs = () => ((S.plan && S.plan.custom) || []).filter(c => !c.hid);
const CUEQ = { 바벨: 2.5, 덤벨: 1, 머신: 5, 케이블: 2.5, 맨몸: 0 };
