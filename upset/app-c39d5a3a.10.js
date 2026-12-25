/* a logbook's week: the numbers, no coaching line */
function logCard() {
  if (!S.sessions.length) return '';
  const r = weekReport(), dv = r.dv;
  return `<section class="sec card coach logc"><p class="lab vi">최근 7일</p>
<div class="st3"><div><b>${r.n}${r.plan ? `<small>/${r.plan}</small>` : ''}</b><span>운동</span></div><div><b>${r.cmp ? `${r.ok}<small>/${r.cmp}</small>` : '–'}</b><span>과부하 달성</span></div><div><b>${dv == null ? '–' : `${dv > 0 ? '+' : ''}${dv}<small>%</small>`}</b><span>든 무게 변화</span></div></div>${coLine()}
<div class="row-c"><button class="lk vi" data-a="report">리포트 자세히</button></div></section>`;
}
/* the weekly report's one line: in the first week there is nothing to steer yet */
const weekFocus = r => calOn(S.plan) ? '첫 주는 무게를 찾는 주예요. 다음 주부터 집중할 한 가지를 알려 드려요.' : focusLine(r).t;
function coachHtml(p) {
  if (!isCoach()) return logCard();
  if (calOn(p)) return calCard(p);
  return (p.mode === 'coach' && p.cal && !p.calSeen ? calDoneCard(p) : '') + coachHtml1(p);
}
const ntOpen = () => !OV.hidden && !!OV.querySelector('.ntw');
Object.assign(ACT, {
  notice: () => openNotice(),
  'nt-use': b => {
    const v = b.dataset.v; if (!setMode(v)) return;
    if (v === 'coach' && !expOf()) openNotice('exp'); else if (ntOpen()) closeOv();
    renderMain(); toast(v === 'coach' ? '코칭을 켰어요. 설정에서 언제든 바꿀 수 있어요' : '기록만 쓰기로 했어요. 설정에서 언제든 바꿀 수 있어요');
  },
  'nt-exp': b => { const p = S.plan, v = b.dataset.v; if (!p) return; if (EXPN[v]) { p.me = p.me || {}; p.me.exp = v; savePlan(); } if (ntOpen()) closeOv(); renderMain(); },
  'nt-later': () => { const p = S.plan; if (!p) return; p.modeLater = ymd(); savePlan(); if (ntOpen()) closeOv(); renderMain(); },
  'mode-set': b => { const v = b.dataset.v; if (S.plan && S.plan.mode === v) return; if (!setMode(v)) return; renderMain(); toast(v === 'coach' ? '코칭을 켰어요' : '기록만 쓰기로 했어요'); },
  'exp-set': b => { const p = S.plan, v = b.dataset.v; if (!p || !EXPN[v]) return; p.me = p.me || {}; if (p.me.exp === v) delete p.me.exp; else p.me.exp = v; savePlan(); renderMain(); },
  'cal-seen': () => { const p = S.plan; if (!p) return; p.calSeen = 1; savePlan(); renderMain(); },
  'su-use': b => { const u = S.su, v = b.dataset.v; if (!u || (v !== 'coach' && v !== 'log')) return; u.use = v; if (u.quick) return renderSetup(); u.step = 1; renderSetup(); OV.scrollTop = 0; },
  'su-exp': b => { const u = S.su, v = b.dataset.v; if (!u || !EXPN[v]) return; if (u.only || u.quick) { u.me.exp = u.me.exp === v ? '' : v; renderSetup(); return; } u.me.exp = v; u.step++; renderSetup(); OV.scrollTop = 0; }
});

/* ================= the target is a floor · reps left checked on a real set · sleep at a stall · the body log (v14x) =================
   1. The workout shows the reps as a floor ("11회 이상") beside the effort the set should end at.
   2. Check set: now and then the last set of a lift that is safe to take to the end (a machine, a cable, a light
      isolation lift) is taken there, after the user noted the rep at which two felt left. The gap between that feeling
      and what happened is how reps-left answers are read from then on: the middle of the last three checks, from two
      checks on, never more than two either way. An automatic weight change only ever gets more careful with it.
   3. Sleep is asked only where a lift fell or stalled, and only for lifts over more than one joint (what the review found).
   4. Body weight and tape measures, about once a month. They are shown, never judged.
   Fields: plan.rchk { off, snz } · plan.slp { v, d } · plan.body[] { d, w, bf, arm, chest, waist, thigh }
           active exercise x.chk (1 picked for today's check, 2 done) · logged set c2 (the rep at which two felt left; its rir is 0) */
const CHKOK = new Set(['mcurl', 'cablehammer', 'incpress', 'pecdeck', 'mlateral', 'reardelt', 'legext', 'legcurl', 'seatcurl', 'abduct', 'preacher', 'calf', 'seatcalf', 'cablefly', 'pullover', 'cablelat', 'cablerear', 'facepull', 'pushdown', 'ohext', 'cablecurl', 'cablecrunch', 'latpull', 'cablerow', 'chestpress', 'mrow', 'mpress', 'lateral', 'frontraise', 'dbrear', 'dbcurl', 'hammer', 'inccurl', 'shrug', 'bbcurl']);
const CHK_GAP = 14, CHK_SNZ = 7, CHK_MAX = 2, CHK_FIRST = 2, CHK_AFTER = 3;          // app rules
const lastWork = x => { let k = -1; ((x && x.sets) || []).forEach((s, j) => { if (s.t !== 'W') k = j; }); return k; };
const chkOn = p => !!p && p.mode === 'coach' && !(p.rchk && p.rchk.off) && !(p.me && p.me.teen);
let chkMemo = null;
/* every check on record, newest first */
function chkTests() {
  if (chkMemo && chkMemo.src === S.sessions) return chkMemo.v;
  const v = [];
  for (const s of S.sessions) for (const x of s.ex || []) for (const q of x.sets || []) {
    if (q.t === 'W' || !(q.c2 > 0) || q.rir !== 0 || !(q.r >= q.c2)) continue;
    v.push({ ts: s.start || 0, date: s.date, e: x.e, name: x.name, r: q.r, n: q.c2, err: q.r - q.c2 - 2 });
  }
  chkMemo = { src: S.sessions, v }; return v;
}
/* how many more reps there really were than it felt like (negative: fewer) */
function chkK() {
  if (!chkOn(S.plan)) return 0;
  const T = chkTests().slice(0, 3); if (T.length < CHK_FIRST) return 0;
  const e = T.map(t => t.err).sort((a, b) => a - b), m = T.length === 3 ? e[1] : (e[0] + e[1]) / 2;
  return Math.max(-CHK_MAX, Math.min(CHK_MAX, Math.trunc(m))) || 0;
}
/* an answer as the coach reads it. A set taken to the end is a fact and stays 0; "4 or more" stays open-ended. */
const rirRead = v => { if (v == null || v === 0) return v; if (teen()) return v === 3 ? 2 : v; const k = chkK(); return !k ? v : v >= 4 ? (k < 0 ? 4 + k : 4) : Math.max(0, Math.min(4, v + k)); };
const kStr = k => `${k > 0 ? '+' : ''}${k}`;
const kNote = () => { const k = chkK(); return k ? ` (점검 보정 ${kStr(k)} 반영)` : ''; };
function chkFit(x) {
  if (!CHKOK.has(x.e) || x.cal || x.sg || x.uni || x.sep || x.bw || x.tag === 'back' || isT(x.e) || isAs(x.e)) return false;
  const j = lastWork(x), s = j >= 0 ? x.sets[j] : null;
  return !!s && !(s.d && s.d.length);
}
function chkDue(p) {
  if (!chkOn(p) || calOn(p) || isDeloadWeek()) return false;
  const c = p.rchk || {}; if (c.snz && Date.now() - c.snz < CHK_SNZ * 864e5) return false;
  const T = chkTests(); if (!T.length) return S.sessions.length >= CHK_AFTER;
  const gap = dDays(T[0].date, ymd());
  return T.length < CHK_FIRST ? gap >= 1 : gap >= CHK_GAP;
}
/* when a workout starts and a check is due: the last lift in the day that fits, a single-joint lift at 12 reps or fewer first */
function chkPick(a) {
  if (!a || a.deload || !chkDue(S.plan)) return;
  let best = null, bs = -1;
  for (const x of a.ex) {
    if (!chkFit(x)) continue;
    const s = x.sets[lastWork(x)], r = +s.tr || num(s.r) || 0, sc = (r > 0 && r <= 12 ? 2 : 0) + (x.c ? 0 : 1);
    if (sc >= bs) { bs = sc; best = x; }
  }
  if (best) best.chk = 1;
}
/* A set taken to the end has more reps than the same set on an ordinary day, so set beside other days it would read as a jump
   now and a fall next time. For targets and for growth/stall it counts as the reps it would have had at the effort the user
   reported for that set last time: two felt left at rep n, so the same answer v was at rep n + 2 - v (no answer last time:
   one left, the top of the 1~2 aim). The log keeps the reps really done. App rule. */
function chkEq(x, s, r, n) {
  const W = x.sets.filter(q => q.t !== 'W'), ra = (x.ref && x.ref.all) || [], q = ra[W.indexOf(s)] || ra[ra.length - 1], v = q && q.rir != null ? Math.min(4, q.rir) : 1;
  return Math.max(1, Math.min(r, n + 2 - v));
}
/* the day as it happened, for the record of that day and the summary right after it */
const realP = p => p && (p.all || []).some(q => q.rr > 0) ? (all => Object.assign({}, p, { all, reps: all.filter(q => q.w === p.w).map(q => q.r), maxr: Math.max(...all.map(q => q.r)) }))(p.all.map(q => q.rr > 0 ? Object.assign({}, q, { r: q.rr }) : q)) : p;
const ckNote = p => { const q = ((p && p.all) || []).find(z => z.rr > 0); return q ? ` · 점검 세트 ${q.rr}회는 비교할 때 ${q.r}회로 쳐요` : ''; };
const chkAt = (x, j) => !!x && x.chk === 1 && j === lastWork(x) && !(x.sets[j].d && x.sets[j].d.length);
const chkSay = (err, n) => (err === 0 ? '정확해요. 2개 남았다는 느낌이 실제와 같았어요.' : err > 0 ? `느낌보다 ${err}개 더 할 수 있었어요.` : `느낌보다 ${-err}개 덜 남아 있었어요.`) + (n == null ? '' : n < CHK_FIRST ? ' 한 번 더 점검하면 보정을 시작해요' : ' RIR을 이 결과로 보정해서 읽어요');
const chkLine = (x, i) => x.chk === 2 ? (s => s && s.c2 > 0 ? `<p class="exs ckl"><b>점검 완료</b><span>${num(s.r)}회 중 ${s.c2}회째에 2개 남았다고 느꼈어요. ${chkSay(Math.round(num(s.r)) - s.c2 - 2)}</span></p>` : '')(x.sets[lastWork(x)])
  : `<div class="exs ckl"><b>점검 세트 · 오늘만</b><span>이 운동의 마지막 세트만 더 못 할 때까지 해요. 하다가 ‘2개 더 할 수 있겠다’ 싶은 순간이 몇 회째인지 기억해 두세요.</span><div class="ckb"><button class="btn sub sm" data-a="chk-what">왜 하나요?</button><button class="btn sub sm" data-a="chk-skip" data-i="${i}">오늘은 건너뛰기</button></div></div>`;
/* the effort a set should end at, in the words the user's own feeling needs */
const feltGoal = (x, k) => k > 0 ? (x.c || !CHKOK.has(x.e) ? '느낌으로 RIR 1 · ‘1개 더 할 수 있겠다’ 싶을 때' : '느낌으로 RIR 0~1 · ‘하나 더 될까 말까’ 싶을 때') : `느낌으로 RIR ${1 - k}~${2 - k} · ‘${1 - k}~${2 - k}개 더 할 수 있겠다’ 싶을 때`;          // to zero only on lifts that are safe to take to the end
function effLine(x, i) {
  if (!isCoach() || isT(x.e) || (S.active && S.active.deload)) return '';
  if (x.cal && !teen()) return effLine0(x);
  const tr = x.sets.filter(s => s.t !== 'W').map(s => +s.tr || 0), k = chkK();
  const n = x.cal || !tr.length ? '' : !tr.every(v => v > 0) ? (tr.some(v => v > 0) ? '적힌 횟수 이상' : '') : tr.every(v => v === tr[0]) ? `${tr[0]}회 이상` : tr.length <= 5 ? `${tr.join('·')}회 이상` : '적힌 횟수 이상';
  const how = teen() ? 'RIR 2~3 · 자세가 흔들리기 전에, 2~3개 더 할 수 있을 때' : k ? feltGoal(x, k) : x.c ? 'RIR 1~2 · 1~2개 더 할 수 있을 때' : 'RIR 1~2 · 1~2개 더 할 수 있을 때 · 마지막 세트는 끝까지 가도 돼요';
  return `${n ? `<p class="exs eff"><b>목표</b><span>${n}</span></p>` : ''}<p class="exs eff stw"><b>멈출 때</b><span>${how}${k ? ` <i class="kb">보정 ${kStr(k)}</i>` : ''}</span></p>${x.chk ? chkLine(x, i) : ''}`;
}
const chkRow = (i, j, s) => {
  const r = Math.round(num(s.r)) || 0, c = S.chkN && S.chkN.i === i && S.chkN.j === j ? S.chkN : null, n = Math.max(1, Math.min(r, c ? c.n : r - 2));
  S.chkN = { i, j, n };
  return `<div class="rir chkq" role="group" aria-label="점검 세트"><span>점검 세트 · ‘2개 더 할 수 있겠다’ 싶었던 건 몇 회째였나요?</span>
<div class="ckr"><button data-a="chk-step" data-v="-1" aria-label="한 회 앞으로"${n <= 1 ? ' disabled' : ''}>−</button><b id="chk-n" aria-live="polite">${n}<small>회째</small></b><button data-a="chk-step" data-v="1" aria-label="한 회 뒤로"${n >= r ? ' disabled' : ''}>+</button><button class="btn sm" data-a="chk-save" data-i="${i}" data-j="${j}">저장</button></div>
<p class="ckh">${r}회까지 했어요. 더 못 할 때까지 한 세트만 저장해요.</p><div class="row-c"><button class="lk" data-a="chk-no" data-i="${i}" data-j="${j}">끝까지 안 갔어요 · 잘 모르겠어요</button></div></div>`;
};
const rirRow = (i, j, s) => chkAt(S.active && S.active.ex[i], j) ? chkRow(i, j, s) : rirRow0(i, j, s);
/* the word after a reps-left tap, when the correction changes how the answer reads */
function rirSay(a, x, j, v) {
  const k = chkK(), c = rirRead(v);
  if (x.cal || !k || c === v) return rirSay0(a, x, j, v);
  const work = x.sets.filter(s => s.t !== 'W'), last = work[work.length - 1] === x.sets[j], pre = `점검 보정 ${kStr(k)}: `;
  if (c === 0) return `${pre}실제로는 거의 끝까지 간 세트예요.${x.c && !last ? ' 남은 세트는 조금 더 남겨도 돼요' : ''}`;
  if (c >= 4) return `${pre}실제로는 4개 이상 남았어요. ${last ? '다음엔' : '다음 세트는'} 두세 개 더 가 봐요`;
  if (c === 3) return `${pre}실제로는 3개쯤 남았어요. ${last ? '다음엔' : '다음 세트는'} 한 개만 더 가 봐요`;
  if (!a.rk) { a.rk = 1; return `${pre}실제로는 ${c}개쯤 남았어요. 딱 좋아요`; }
  return '';
}
function chkStatus(p) {
  if (!p || p.mode !== 'coach') return '';
  if (p.rchk && p.rchk.off) return '꺼짐';
  const T = chkTests(), k = chkK();
  return T.length < CHK_FIRST ? `점검 ${T.length}/${CHK_FIRST}번 · 아직 보정 전이에요` : k ? `보정 ${kStr(k)} · 느낌보다 ${Math.abs(k)}개 ${k > 0 ? '더' : '덜'} 남아 있었어요` : '보정 없음 · 느낌이 실제와 비슷했어요';
}
function chkNext(p) {
  if (!chkOn(p)) return '';
  if (calOn(p)) return '첫 주가 끝나면 시작해요.';
  const c = p.rchk || {}, T = chkTests();
  if (c.snz && Date.now() - c.snz < CHK_SNZ * 864e5) return `건너뛰어서 ${md(ymd(new Date(c.snz + CHK_SNZ * 864e5)))}부터 다시 나와요.`;
  if (!T.length) return S.sessions.length >= CHK_AFTER ? '다음 운동에서 해요. 맞는 운동이 있는 날에만 나와요.' : `운동 기록이 ${CHK_AFTER}번 쌓이면 시작해요.`;
  const at = pday(T[0].date); at.setDate(at.getDate() + (T.length < CHK_FIRST ? 1 : CHK_GAP));
  return ymd(at) <= ymd() ? '다음 운동에서 해요. 맞는 운동이 있는 날에만 나와요.' : `다음 점검은 ${md(ymd(at))} 이후예요.`;
}
const chkSetRow = p => p.mode === 'coach' ? `<button class="card linkrow" data-a="chk-open"><span>RIR 점검<small>${esc(chkStatus(p))}</small></span>${I.chev}</button>` : '';
const chkHub = p => p.mode === 'coach' ? `<div class="card"><p class="lab">RIR 점검</p><p class="cfs">${esc(chkStatus(p))}</p><p class="hint mt">가끔 안전한 운동의 마지막 세트를 끝까지 가서, RIR 느낌이 실제와 얼마나 다른지 재요. ${evs('탐색적 메타분석 · 현장 방법 · 앱 규칙')}</p><button class="btn sub mt" data-a="chk-open" data-h="1">점검 보기</button></div>` : '';
function openChk(hub, top) {
  const p = S.plan; if (!p) return;
  const T = chkTests(), on = chkOn(p), h = hub ? ' data-h="1"' : '';
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="${hub ? 'hub' : 'ov-close'}" aria-label="${hub ? '코치로 돌아가기' : '닫기'}">${I.back}</button><div class="ovt"><b>RIR 점검</b><span>느낌과 실제의 차이</span></div></header>
<div class="wrap su ckw"${hub ? ' data-hub="1"' : ''}><div class="card"><p class="lab vi">지금 보정</p><p class="cf">${esc(chkStatus(p) || '코칭을 켜면 써요.')}</p><p class="hint mt">${esc(chkNext(p))}</p>
<div class="seg mt" role="group" aria-label="RIR 점검"><button data-a="chk-set" data-v="1"${h} aria-pressed="${on}">켜기</button><button data-a="chk-set" data-v="0"${h} aria-pressed="${!on}">끄기</button></div>
<p class="hint mt">끄면 점검 세트도, 보정도 쓰지 않아요. 점검 기록은 남아요.</p></div>
${T.length ? `<div class="card rcs"><p class="lab">점검 기록</p>${T.slice(0, 6).map(t => `<div class="rc"><span>${esc(fdate(t.date))}</span><b>${esc(exName(t.e, t.name))}</b><small>${t.n}회째에 2개 남았다고 느낌 → ${t.r}회까지 · ${t.err === 0 ? '정확' : `${Math.abs(t.err)}개 ${t.err > 0 ? '더' : '덜'}`}</small></div>`).join('')}<p class="hint mt">최근 3번의 가운데 값을 써요. 2번 점검한 뒤부터 보정하고, 최대 2개까지만 보정해요.</p></div>` : ''}
${fold('<span class="lab">어떻게 하나요</span>', '<ul><li>점검하는 날에는 운동 하나에 점검 세트 표시가 나와요. 머신, 케이블, 가벼운 고립 운동처럼 끝까지 가도 안전한 운동에서만 해요.</li><li>그 운동의 앞 세트는 평소대로 하고, 마지막 세트만 더 못 할 때까지 해요. 하다가 ‘2개 더 할 수 있겠다’ 싶은 순간이 몇 회째였는지 기억해요.</li><li>세트를 체크하면 그 횟수를 물어요. 실제로 한 횟수와 비교해서 차이를 재요.</li><li>처음 두 번은 이어서, 그 뒤로는 2주에 한 번이에요.</li><li>세트 뒤에 RIR을 누를 때는 평소처럼 느낌대로 답하면 돼요. 앱이 보정해서 읽어요.</li></ul>', 'card prn')}
${fold('<span class="lab">어디에 쓰나요</span>', `<ul><li>운동 화면의 ‘멈출 때’ 문구, 세트 강도, 정체 이유, 코치 메모를 보정한 값으로 읽어요.</li><li>무게를 자동으로 올리는 규칙에는 쓰지 않아요. 느낌보다 덜 남아 있던 사람은 4개 이상 남았다고 답해도 무게를 바로 올리지 않아요.</li><li>머신·고립 운동에서 잰 차이가 다른 운동에서도 같다는 보장은 없어요. 점검으로 보정하면 운동 결과가 더 좋아진다는 연구도 확인하지 못했어요.</li></ul><p class="hint mt">${evs('탐색적 메타분석 · 현장 방법 · 앱 규칙')}</p><div class="row-c"><button class="lk vi" data-a="rules">규칙과 근거 보기</button></div>`, 'card prn')}</div>`;
  OV.hidden = false; OV.scrollTop = top || 0; syncLock();
}
/* today's check in the coach's note after the workout */
function sessMemo(s) {
  const M = sessMemo0(s), q = s.deload ? null : (s.ex || []).flatMap(x => (x.sets || []).filter(z => z.t !== 'W' && z.c2 > 0 && z.rir === 0 && z.r >= z.c2).map(z => ({ x, z })))[0];
  if (!q || !isCoach()) return M;
  const n = chkTests().filter(t => t.ts !== (s.start || 0)).length + 1;
  return [{ t: `점검: ${exName(q.x.e, q.x.name)} ${q.z.r}회 중 ${q.z.c2}회째에 2개 남았다고 느꼈어요.`, s: chkSay(q.z.r - q.z.c2 - 2, n), ev: '현장 방법 · 앱 규칙' }, ...M].slice(0, 3);
}

/* ---- sleep: asked where a multi-joint lift fell or stalled; the answer stands for two weeks ---- */
const SLP_DAYS = 14, SLPQ = [['ok', '충분'], ['low', '조금 부족'], ['bad', '많이 부족']];
const SLPH = '권고는 성인 7시간 이상, 13~18세 8~10시간이에요(건강 기준).';
const slpNow = () => { const a = S.plan && S.plan.slp; return a && a.d && SLPQ.some(q => q[0] === a.v) && dDays(a.d, ymd()) < SLP_DAYS ? a : null; };
const slpLow = () => { const a = slpNow(); return !!a && a.v !== 'ok'; };
function slpCard(k, hub) {
  const a = slpNow();
  return `<div class="card slp"><p class="lab">기록에 없는 것 · 잠</p><h2 class="h2">요즘 일주일, 잠은 충분했나요?</h2>
<div class="seg mt" role="group" aria-label="요즘 일주일 잠">${SLPQ.map(([v, l]) => `<button data-a="slp-set" data-v="${v}" data-k="${k}"${hub ? ' data-h="1"' : ''} aria-pressed="${!!a && a.v === v}">${l}</button>`).join('')}</div>
<p class="hint mt">${a ? `${md(a.d)}에 답했어요. 2주 동안 이 답으로 봐요. ` : '정체나 하락이 보일 때만 물어요. 답은 2주 동안 써요. '}${SLPH} ${evs('전문가 합의')}</p></div>`;
}

/* ---- the body log ---- */
const BODYF = [['w', '몸무게', 'kg', 20, 300], ['arm', '팔', 'cm', 10, 80], ['chest', '가슴', 'cm', 40, 200], ['waist', '허리', 'cm', 30, 200], ['thigh', '허벅지', 'cm', 20, 120]];
const bodyAll = p => (Array.isArray(p && p.body) ? p.body : []).filter(b => b && b.d && BODYF.some(([k]) => b[k] > 0)).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
const bodyStr = b => BODYF.filter(([k]) => b[k] > 0).map(([k, l, u]) => `${l} ${fmt(b[k])}${u}`).join(' · ');
function bodyRow() {
  const p = S.plan; if (!p) return '';
  const L = bodyAll(p), b = L[L.length - 1], gap = b ? dDays(b.d, ymd()) : 0;
  return `<button class="card linkrow body-in" data-a="body"><span>몸 기록<small>${b ? `${esc(bodyStr(b))} · ${md(b.d)}${gap >= 30 ? ' · 한 달이 지났어요' : ''}` : '몸무게와 둘레를 한 달에 한 번쯤 남겨요 (선택)'}</small></span>${I.chev}</button>`;
}
/* on 홈, only for someone who has taken a tape measure before: a month has passed */
function bodyNudge(p) {
  if (!isCoach()) return '';
  const L = bodyAll(p); if (!L.some(b => BODYF.slice(1).some(([k]) => b[k] > 0))) return '';
  const gap = dDays(L[L.length - 1].d, ymd());
  return gap >= 30 ? `<section class="sec"><button class="card linkrow" data-a="body"><span>몸 기록<small>마지막 기록에서 ${gap}일이 지났어요. 같은 조건으로 다시 재 볼까요?</small></span>${I.chev}</button></section>` : '';
}
/* a small line of values by date: L = [{ d, y }], oldest first */
function lineSvg(L, unit, label) {
  const W = 320, H = 150, l = 40, r = 12, t = 16, b = 24, ys = L.map(q => q.y); let lo = Math.min(...ys), hi = Math.max(...ys); if (hi - lo < 1) { lo -= .5; hi += .5; } const pad0 = (hi - lo) * .15; lo -= pad0; hi += pad0;
  const x0 = +pday(L[0].d), x1 = Math.max(x0 + 864e5, +pday(L[L.length - 1].d)), X = d => l + (+pday(d) - x0) / (x1 - x0) * (W - l - r), Y = v => t + (1 - (v - lo) / (hi - lo)) * (H - t - b), st = niceStep((hi - lo) / 3); let g = '';
  for (let v = Math.ceil(lo / st) * st; v <= hi; v += st) g += `<line x1="${l}" x2="${W - r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="var(--line)"/><text x="${l - 6}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${fmt(v)}</text>`;
  g += `<path d="${L.map((q, i) => `${i ? 'L' : 'M'}${X(q.d).toFixed(1)},${Y(q.y).toFixed(1)}`).join('')}" fill="none" stroke="var(--vi2)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>` + (L.length <= 40 ? L : [L[0], L[L.length - 1]]).map(q => `<circle cx="${X(q.d).toFixed(1)}" cy="${Y(q.y).toFixed(1)}" r="3.5" fill="var(--vi2)"/>`).join('');
  g += `<text x="${l}" y="${H - 6}">${md(L[0].d)}</text><text x="${W - r}" y="${H - 6}" text-anchor="end">${md(L[L.length - 1].d)}</text>`;
  return `<svg class="lsv" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}: ${fmt(L[0].y)}${unit}에서 ${fmt(L[L.length - 1].y)}${unit}">${g}</svg>`;
}
function protCard(p) {
  const w = p.me && +p.me.w > 0 ? +p.me.w : 0;
  if (teen()) return `<div class="card"><p class="lab">단백질</p><p class="hint mt">18세 미만은 성인 연구의 숫자를 그대로 쓰지 않아요. 끼니마다 밥과 함께 고기, 생선, 달걀, 콩, 우유 중 하나를 챙기고, 보충제는 보호자나 의사와 먼저 상의해요.</p></div>`;
  return `<div class="card"><p class="lab">단백질</p>${w ? `<p class="cf">하루 약 ${Math.round(w * 1.6 / 5) * 5}g</p><p class="hint mt">몸무게 ${fmt(w)}kg × 1.6g이에요. ` : '<p class="hint mt">몸무게를 넣으면 하루에 먹을 양을 계산해요. '}근력 운동을 하는 성인 연구 49개를 모았을 때, 하루에 체중 1kg당 1.6g쯤을 넘기면 근육이 더 늘지 않았어요. 신장 질환이 있거나 임신 중이면 의사와 먼저 상의해요. ${evs('메타분석')} ${refA('단백질', 'Morton 2018')}</p></div>`;
}
function openBody() {
  const p = S.plan; if (!p) return;
  const L = bodyAll(p), today = L.find(b => b.d === ymd()), last = L[L.length - 1], me = p.me || {};
  if (!S.bd) S.bd = Object.fromEntries(BODYF.map(([k]) => [k, today && today[k] > 0 ? fmt(today[k]) : k === 'w' && me.w > 0 ? fmt(me.w) : '']));
  const u = S.bd, old = k => { const b = L.slice().reverse().find(q => q[k] > 0); return b ? fmt(b[k]) : '–'; };
  const fld = ([k, l, un]) => `<label class="qf" for="bd-${k}"><span>${l}</span><div><input id="bd-${k}" inputmode="decimal" autocomplete="off" data-f="bd" data-k="${k}" value="${esc(u[k])}" placeholder="${old(k)}"><em>${un}</em></div></label>`;
  const chg = BODYF.map(([k, l, un]) => { const a = L.find(b => b[k] > 0), z = L.slice().reverse().find(b => b[k] > 0); if (!a || !z || a === z) return ''; const d = +(z[k] - a[k]).toFixed(1); return `<div class="rc"><span>${l} · ${md(a.d)} → ${md(z.d)}</span><b>${fmt(a[k])} → ${fmt(z[k])}${un}<i class="bdd">${d > 0 ? '+' : ''}${fmt(d)}</i></b></div>`; }).filter(Boolean).join('');
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="ov-close" aria-label="닫기">${I.back}</button><div class="ovt"><b>몸 기록</b><span>한 달에 한 번쯤 · 선택</span></div></header>
<div class="wrap su bdw"><div class="card"><p class="lab vi">오늘 기록</p><div class="qg mt">${BODYF.map(fld).join('')}</div><p class="hint mt">잰 것만 넣어요. 빈칸은 저장하지 않아요. 몸무게를 넣으면 내 정보의 몸무게도 같이 바뀌어요.</p><button class="btn mt" data-a="body-save">저장</button></div>
${(W => W.length > 1 ? `<div class="card"><p class="lab">몸무게 변화</p>${lineSvg(W, 'kg', '몸무게 변화')}</div>` : '')(L.filter(b => b.w > 0).map(b => ({ d: b.d, y: +b.w })))}${protCard(p)}
${chg ? `<div class="card rcs"><p class="lab">처음과 지금</p>${chg}</div>` : ''}
${L.length ? `<div class="card rcs"><p class="lab">기록</p>${L.slice().reverse().slice(0, 12).map(b => `<div class="rc"><span>${esc(fdate(b.d))}</span><b>${esc(bodyStr(b))}</b></div>`).join('')}<div class="row-c"><button class="lk" data-a="body-undo">마지막 기록 지우기</button></div></div>` : ''}
<div class="card prn"><p class="lab">재는 요령</p><ul><li>같은 시간대(예: 아침 공복), 같은 자리, 힘을 뺀 상태로 재요. 조건이 다르면 숫자도 달라져요.</li><li>둘레에는 근육뿐 아니라 지방과 수분도 들어가요. 그래서 앱은 이 숫자로 판정하지 않고 변화만 보여 줘요.</li><li>무게와 횟수는 그대로인데 둘레가 늘 수도 있고, 그 반대일 수도 있어요. 운동 기록과 나란히 보면 돼요.</li></ul><p class="hint mt">${evs('현장 방법')} 확인한 연구 없이 넣은 기능이에요.</p></div></div>`;
  OV.hidden = false; syncLock();
}

/* ---- the copy of what was saved, taken before a new build first runs (see keepCopy) ---- */
function copyLine() {
  if (store.mode !== 'local') return '';
  const d = docsOf(lsGet(BKK));
  if (!d) return '<p class="hint mt">앱이 새 버전으로 바뀔 때는, 바뀌기 직전의 기록을 이 브라우저에 한 벌 따로 남겨 둬요.</p>';
  const n = Object.entries(d).filter(([k, v]) => k.startsWith('log-') && v && Array.isArray(v.s)).reduce((a, q) => a + q[1].s.length, 0);
  return `<div class="card mt mig cpy"><span>업데이트 직전 사본 · 운동 ${n}개<small>새 버전으로 바뀌기 직전의 기록을 이 브라우저에 한 벌 남겨 뒀어요. 기록이 빠졌다면 여기서 되찾아요.</small></span><button class="btn sm" data-a="bk-auto">되찾기</button></div>`;
}

Object.assign(FIELD, { bd: t => { const u = S.bd; if (u && t.dataset.k in u) u[t.dataset.k] = t.value; } });
Object.assign(ACT, {
  'chk-open': b => openChk(!!b && b.dataset.h === '1'),
  'chk-set': b => { const p = S.plan; if (!p) return; const off = b.dataset.v === '0'; p.rchk = Object.assign({}, p.rchk); if (off) p.rchk.off = 1; else { delete p.rchk.off; delete p.rchk.snz; } savePlan(true); openChk(b.dataset.h === '1', OV.scrollTop); renderMain(); },
  'chk-what': async () => { await dialog({ title: '점검 세트가 뭔가요?', text: 'RIR(몇 개 더 할 수 있었는지)은 느낌이라서 어긋날 수 있어요. 연구에서는 평균 1개쯤 적게 어림했어요. 그래서 가끔 끝까지 가도 안전한 운동의 마지막 세트를 더 못 할 때까지 해서, ‘2개 더 할 수 있겠다’는 느낌이 실제와 얼마나 다른지 재요. 앱은 그 차이만큼 RIR을 보정해서 읽어요. 처음 두 번은 이어서, 그 뒤로는 2주에 한 번이에요. 설정 탭의 RIR 점검에서 끌 수 있어요.', acts: [{ v: 'ok', label: '알겠어요' }] }); },
  'chk-skip': b => {
    const p = S.plan, x = S.active && S.active.ex[+b.dataset.i]; if (!p || !x) return;
    x.chk = 0; S.chkN = null; p.rchk = Object.assign({}, p.rchk, { snz: Date.now() }); savePlan(true); saveActive(true); rerenderWO();
    toast('오늘 점검은 건너뛰어요. 일주일 뒤에 다시 나와요');
  },
  'chk-step': b => {
    const c = S.chkN, x = c && S.active && S.active.ex[c.i], s = x && x.sets[c.j]; if (!s) return;
    const r = Math.round(num(s.r)) || 0; c.n = Math.max(1, Math.min(r, c.n + (+b.dataset.v || 0)));
    const el = document.getElementById('chk-n'); if (el) el.innerHTML = `${c.n}<small>회째</small>`;
    document.querySelectorAll('#wo .chkq [data-a="chk-step"]').forEach(q => { q.disabled = +q.dataset.v < 0 ? c.n <= 1 : c.n >= r; });
  },
  'chk-save': b => {
    const i = +b.dataset.i, j = +b.dataset.j, x = S.active && S.active.ex[i], s = x && x.sets[j]; if (!s || !chkAt(x, j) || !s.done) return;
    const r = Math.round(num(s.r)) || 0, c = S.chkN && S.chkN.i === i && S.chkN.j === j ? S.chkN.n : r - 2, n = Math.max(1, Math.min(r, c));
    s.rir = 0; s.c2 = n; s.ce = chkEq(x, s, r, n); x.chk = 2; S.chkN = null; S.rirAsk = null; saveActive(true); updMeter(i); rerenderWO();
    toast(chkSay(r - n - 2, chkTests().length + 1));
  },
  'chk-no': b => {
    const i = +b.dataset.i, j = +b.dataset.j, x = S.active && S.active.ex[i]; if (!x) return;
    x.chk = 0; S.chkN = null; S.rirAsk = { i, j }; saveActive(true); rerenderWO();
  },
  'slp-set': b => {
    const p = S.plan, v = b.dataset.v, k = b.dataset.k; if (!p || !SLPQ.some(q => q[0] === v)) return;
    p.slp = { v, d: ymd() }; savePlan(true);
    const st = OV.scrollTop; if (k) { const [d, x] = k.split(':').map(Number); openCoach(d, x, b.dataset.h === '1'); } else openHub();
    OV.scrollTop = st; renderMain();
  },
  'coach-sleep': b => {
    const k = b.dataset.k, it = item(k); if (!it) return; const at = it.stAt, id = it.id;
    it.stAt = Date.now() + SLP_DAYS * 864e5; savePlan(); closeOv(); renderMain();
    toast('2주 동안 잠부터 챙겨요. 그동안 이 운동 알림은 쉬어요', () => { const q = item(k); if (!q || q.id !== id) return; if (at == null) delete q.stAt; else q.stAt = at; savePlan(); renderMain(); });          // the routine in memory is a new copy after each save: look the lift up again
  },
  body: () => { S.bd = null; openBody(); OV.scrollTop = 0; },
  'body-save': () => {
    const p = S.plan, u = S.bd; if (!p || !u) return;
    const v = {};
    for (const [k, l, , lo, hi] of BODYF) { const n = num(u[k]); if (n == null) continue; if (!(n >= lo && n <= hi)) return toast(`${l} 값을 확인해 주세요 (${lo}~${hi})`); v[k] = +n.toFixed(1); }
    if (!Object.keys(v).length) return toast('잰 값을 하나 이상 넣어 주세요');
    const d = ymd(), list = Array.isArray(p.body) ? p.body : [], e = Object.assign({}, list.find(b => b.d === d), v, { d });
    if (v.w > 0) { p.me = p.me || {}; p.me.w = v.w; }
    if (e.w > 0) e.bf = p.me && p.me.bf > 0 ? p.me.bf : null;
    p.body = list.filter(b => b.d !== d).concat([e]).slice(-200);
    savePlan(); S.bd = null; openBody(); OV.scrollTop = 0; renderMain(); toast('몸 기록을 저장했어요');
  },
  'body-undo': async () => {
    const p = S.plan; if (!p) return; const L = bodyAll(p), b = L[L.length - 1]; if (!b) return;
    const r = await dialog({ title: '마지막 기록을 지울까요?', text: `${fdate(b.d)} · ${bodyStr(b)}`, acts: [{ v: 'ok', label: '지우기', cls: 'danger' }, { v: 'no', label: '취소', cls: 'ghost' }] });
    if (r.v !== 'ok') return;
    p.body = (p.body || []).filter(q => q !== b); savePlan(); S.bd = null; openBody(); renderMain(); toast('지웠어요');
  },
  'bk-auto': () => {
    if (notReady()) return toast('불러오는 중이에요. 잠시 후 다시 눌러 주세요');
    const d = docsOf(lsGet(BKK)); if (!d) return toast('남겨 둔 사본이 없어요');
    const n = mergeDocs(d, false); toast(n ? `빠져 있던 기록 ${n}개를 되찾았어요` : '빠진 기록이 없어요. 지금 기록에 사본의 기록이 모두 들어 있어요'); renderMain(); if (!OV.hidden) openData();
  }
});
/* ================= plain words · a glossary · reference text folded away (v14y) =================
   Nothing is removed in this version. What changes is how things are said and how much shows at once:
   1. One name for one thing: "RIR" (how many more reps there were) and "보정" (what a check set found, applied to the RIR).
      The user chose these two over the plainer wordings tried first, after seeing them (see terms_rir.py).
   2. A term that stays is explained where it is met: a glossary page, and every evidence chip opens what its label means.
   3. Long reference text (how-to, rules, coaching basis, the other options on a lift's page) is folded under its title.
   The definitions below describe what the words mean in this app; they claim nothing that the rules page does not. */
const EVX = [
  ['메타분석', '같은 주제의 연구 여러 개를 모아 한꺼번에 계산한 분석이에요. 보통 연구 하나보다 믿을 만하다고 봐요.'],
  ['메타회귀', '여러 연구를 모아, 조건이 달라질 때 결과가 어떻게 달라지는지 본 분석이에요.'],
  ['탐색적 메타분석', '여러 연구를 모아 분석했지만, 가설을 확인하기보다 경향을 살펴본 분석이라 조심해서 봐야 해요.'],
  ['체계적 문헌고찰', '정해 둔 기준으로 관련 연구를 빠짐없이 찾아 정리한 연구예요.'],
  ['주제범위 문헌고찰', '한 주제에 어떤 연구들이 있는지 넓게 훑어 정리한 연구예요.'],
  ['리뷰', '연구자가 관련 연구들을 읽고 정리한 글이에요. 연구를 고르는 기준이 엄격하게 정해져 있지는 않아요.'],
  ['무작위 대조', '사람들을 무작위로 나눠 방법만 다르게 하고 결과를 비교한 실험이에요. 원인과 결과를 가리기 좋은 방법이에요.'],
  ['무작위 교차', '같은 사람들이 여러 방법을 무작위 순서로 번갈아 해 본 실험이에요.'],
  ['비교 연구', '두 방법을 나란히 놓고 비교한 연구예요.'],
  ['급성 연구', '한 번의 운동 직후 반응만 본 연구예요. 몇 주 뒤에 근육이 실제로 컸는지는 알려 주지 않아요.'],
  ['근활성 연구', '운동 중에 근육이 얼마나 활성화되는지 잰 연구예요. 많이 활성화된다고 꼭 더 크는 건 아니에요.'],
  ['근전도 연구', '운동 중에 근육이 얼마나 활성화되는지 전극으로 잰 연구예요. 많이 활성화된다고 꼭 더 크는 건 아니에요.'],
  ['근비대 연구', '몇 주 운동한 뒤 근육 크기가 실제로 얼마나 늘었는지 잰 연구예요.'],
  ['검증 연구', '공식이나 측정 방법이 실제 값과 얼마나 맞는지 확인한 연구예요.'],
  ['설문', '사람들에게 물어서 모은 자료예요.'],
  ['해부학 기준', '근육이 붙어 있는 자리와 움직이는 방향으로 판단한 거예요. 실험으로 확인한 건 아니에요.'],
  ['전문가 합의', '연구가 충분하지 않은 주제에서 여러 전문가가 의견을 모은 거예요.'],
  ['공식 지침', '학회 같은 전문 단체가 연구를 바탕으로 낸 권고예요.'],
  ['2009년 지침', '미국스포츠의학회(ACSM)가 2009년에 낸 권고예요. 2026년에 개정판이 나왔고, 증량 폭(2~10%)과 경력별 빈도·횟수는 2009년 판의 숫자예요.'],
  ['코칭 지침', '운동 지도에서 공통으로 쓰는 내용을 정리한 거예요. 연구로 하나하나 검증한 건 아니에요.'],
  ['계산식', '정해진 공식으로 계산한 값이에요.'],
  ['정의', '단위나 용어의 뜻을 정해 둔 거예요.'],
  ['현장 방법', '연구로 확인한 건 아니고, 코치와 운동하는 사람들이 실제로 써 온 방법이에요.'],
  ['앱 규칙', '연구에 정해진 숫자가 없어서 이 앱이 정한 기준이에요.'],
  ['근거 없음', '이 방법을 검증한 연구를 찾지 못했어요.'],
  ['근거 약함', '연구가 있지만 수가 적거나 결과가 엇갈려요.'],
  ['근거 적음', '연구가 적어서 확실하게 말하기 어려워요.'],
  ['휴식 근거 참고', '이 방법을 직접 본 연구는 없고, 휴식 시간 연구에서 미루어 본 거예요.']
];
const GLOSS = [
  ['운동 기록', [
    ['세트 · 회', '한 번 들었다 내리는 게 1회, 쉬지 않고 이어서 한 묶음이 1세트예요. 3×10은 10회씩 3세트라는 뜻이에요.'],
    ['웜업', '본세트 전에 가볍게 몸을 푸는 세트예요. 세트 수와 기록 비교에는 넣지 않아요.'],
    ['본세트', '웜업을 뺀, 기록으로 세는 세트예요.'],
    ['든 무게', '무게 × 횟수를 본세트마다 계산해서 모두 더한 값이에요(웜업은 빼요). 60kg으로 10회씩 3세트면 1,800kg이에요. 볼륨이라고도 해요. 덤벨은 한 개 무게로, 풀업·딥스는 더한 무게만 계산해요.'],
    ['무게 적는 법', '바벨은 봉까지 더한 무게, 덤벨은 한 개의 무게, 머신과 케이블은 핀을 꽂은 칸의 숫자예요. 원판을 끼우는 머신은 원판을 모두 더해요.'],
    ['추정 1RM', '딱 한 번 들 수 있는 가장 무거운 무게(1RM)를, 실제로 한 무게와 횟수로 어림한 값이에요. 직접 재지 않아도 힘이 늘었는지 볼 수 있어요. 풀업·딥스는 몸무게까지 더해서 계산해요.']]],
  ['다음 목표', [
    ['점진적 과부하', '지난번보다 조금 더 하도록 횟수나 무게를 올려 가는 것을 말해요. 이 앱이 다음 목표를 잡는 방식이에요.'],
    ['과부하 달성', '그 운동을 지난번보다 더 했다는 뜻이에요. 같은 무게에서 횟수가 늘었거나, 무게를 올리고 횟수도 크게 줄지 않았을 때예요. ‘과부하 1/3’은 비교할 수 있는 3종목 중 1종목이 늘었다는 뜻이에요.'],
    ['지난번 +3회', '오늘 목표가 지난번보다 모든 세트를 합쳐 3회 많다는 뜻이에요.'],
    ['증량', '무게를 올리는 거예요. 정한 횟수를 다 채우면 다음 무게로 올라가요.'],
    ['디로딩 (가볍게 하는 주)', '피로를 풀려고 일부러 가볍게 하는 주예요. 무게는 그대로 두고 세트를 절반만 해요. 앱에서는 두 이름을 같이 써요.'],
    ['첫 기록 · 복귀', '첫 기록은 비교할 지난 기록이 없는 날, 복귀는 3주 이상 쉬었다 돌아온 날이에요. 둘 다 늘었는지 줄었는지 따지지 않아요.']]],
  ['세트를 어디까지 하나', [
    ['RIR', '세트를 멈춘 순간에 몇 개 더 할 수 있었는지예요(Reps In Reserve). RIR\u00a02는 2개 더 할 수 있었다는 뜻이고, RIR\u00a00은 끝까지 간 거예요.'],
    ['끝까지', '자세를 지키면서는 한 개도 더 못 하는 순간까지 한 거예요. RIR\u00a00이고, 실패 지점이라고도 해요.'],
    ['점검 세트', 'RIR 느낌이 실제와 맞는지 재 보는 세트예요. 끝까지 가도 안전한 운동의 마지막 세트만 더 못 할 때까지 해요.'],
    ['보정', '점검 세트에서 잰 느낌과 실제의 차이만큼, 앱이 RIR을 고쳐서 읽는 거예요. 보정 +1이면 느낌보다 1개 더 할 수 있었다는 뜻이에요.']]],
  ['세트 방식', [
    ['드롭', '세트를 마치고 쉬지 않고 무게를 낮춰서 바로 이어서 하는 방식이에요.'],
    ['어센딩', '드롭의 반대로, 쉬지 않고 무게를 올려서 바로 이어서 하는 방식이에요.'],
    ['슈퍼세트', '두 운동을 쉬지 않고 번갈아 하고, 둘 다 끝나면 쉬는 방식이에요.'],
    ['한쪽씩', '한 팔이나 한 다리씩 따로 하는 운동이에요. 왼쪽과 오른쪽을 따로 적어요.']]],
  ['루틴', [
    ['분할', '요일마다 운동할 부위를 나누는 방식이에요. 3분할은 부위를 사흘로 나눈다는 뜻이에요.'],
    ['타겟', '그 운동이 주로 쓰는 근육 부위예요. 예: 가슴 상부, 광배.'],
    ['복합 운동', '스쿼트, 벤치프레스처럼 여러 관절을 같이 쓰는 운동이에요.'],
    ['고립 운동', '컬, 레이즈처럼 한 관절만 쓰는 운동이에요.'],
    ['주간 세트', '한 근육이 일주일 동안 한 본세트 수예요. 다른 운동에서 보조로 쓰인 건 0.5세트로 세요.'],
    ['근비대 · 근력', '근비대는 근육을 키우는 것, 근력은 더 무거운 무게를 드는 힘이에요.']]],
  ['코칭 상태', [
    ['성장 · 유지', '성장은 지난번보다 늘었을 때, 유지는 지난번과 비슷했을 때예요.'],
    ['정체', '같은 무게에서 3번 연속 횟수가 늘지 않았을 때예요.'],
    ['하락', '2번 연속 횟수가 줄었을 때예요. 한 번 줄어든 건 하락으로 보지 않아요.'],
    ['기록 쌓는 중', '아직 기록이 적어서 판정하지 않는 운동이에요.']]],
  ['몸', [
    ['체지방률', '몸무게에서 지방이 차지하는 비율이에요.'],
    ['제지방량', '몸무게에서 지방을 뺀 무게예요.'],
    ['제지방 지수(FFMI)', '제지방량(kg)을 키(m)의 제곱으로 나눈 값이에요. 키에 비해 지방을 뺀 몸이 얼마나 나가는지 보는 숫자예요.']]]
];
const fold = (sum, body, cls, open) => `<details class="acc${cls ? ' ' + cls : ''}"${open ? ' open' : ''}><summary>${sum}${I.chev}</summary>${body}</details>`;
const gxRow = ([k, v]) => `<div class="gx"><b>${k}</b><p>${v}</p></div>`;
/* ---- what changed (shown once to someone who used the app before), and a way to answer back ---- */
const NEWS = [
  ['기록이 안 사라져요', '탭을 두 개 열어도, 운동 중에 종목을 바꾸거나 새로고침해도 한 세트가 남아요. 백업을 파일로 저장하고, 홈 화면에 앱으로 추가할 수 있어요.'],
  ['판정이 정확해졌어요', '무게만 올리고 횟수가 많이 줄면 달성으로 세지 않아요. 지난 기록의 결과도 같은 규칙으로 다시 계산해서 달라진 게 있을 수 있어요.'],
  ['1RM 그래프가 촘촘해졌어요', '15회까지의 세트로 그리고, 중량 풀업·딥스는 몸무게까지 더해서 계산해요.'],
  ['추천 루틴이 경력마다 달라요', '입문·중급·상급에 맞춰 하루 세트 수가 달라지고, 종아리도 들어가요. 지금 루틴은 그대로예요. 설정의 처음 설정 다시 하기로 새로 받을 수 있어요.'],
  ['새로 생긴 것', '달력, 지난 운동 추가, 유산소 기록, 운동 메모, 원판 계산, 시작 무게 예시, 기록 이미지, 아파요 버튼, 별명으로 운동 찾기(사레레, 턱걸이 …), 새 운동 35가지, 모든 운동의 동작 그림.'],
  ['백업 가져오기가 안전해졌어요', '백업 파일에 나쁜 코드가 숨어 있어도 앱에서 실행되지 않아요. 잘못 가져왔으면 바로 되돌릴 수 있어요. 그래도 모르는 사람이 준 파일은 가져오지 마세요.']
];
const newsCard = p => p.seen === NEWSV || !S.sessions.length ? '' : `<section class="sec card ntc"><p class="lab vi">새로워진 점</p><p class="cfs">${NEWS.slice(0, 2).map(q => q[0]).join(' · ')} 등 ${NEWS.length}가지</p><div class="ntb"><button class="btn sm" data-a="news">자세히</button><button class="btn sub sm" data-a="news-ok">확인</button></div></section>`;
function openNews() {
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="ov-close" aria-label="닫기">${I.back}</button><div class="ovt"><b>새로워진 점</b><span>UPSET ${BUILD}</span></div></header>
<div class="wrap su">${NEWS.map(([t, x]) => `<div class="card"><h2 class="h2">${t}</h2><p class="hint mt">${x}</p></div>`).join('')}</div>`;
  OV.hidden = false; OV.scrollTop = 0; syncLock();
}
const FBURL = '';          // a form or chat address for feedback: when set, one button opens it
const devLine = () => `UPSET ${BUILD} · ${IOS ? '아이폰·아이패드' : DROID ? '안드로이드' : 'PC'} · ${SOLO ? '홈 화면 앱' : INAPP ? INAPP + ' 안' : '브라우저'} · 운동 ${S.sessions.length}개`;
function openFb() {
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="ov-close" aria-label="닫기">${I.back}</button><div class="ovt"><b>의견 보내기</b></div></header>
<div class="wrap su fbw"><div class="card"><label class="wmem"><span class="lab">어떤 점이 불편했나요? 있었으면 하는 것도 좋아요</span><textarea id="fb-t" rows="6" maxlength="1000" placeholder="예: 스쿼트 화면에서 무게가 안 바뀌어요">${esc(S.fbT || '')}</textarea></label>
<p class="hint mt">같이 보내는 정보: ${esc(devLine())}. 운동 기록 내용은 보내지 않아요.</p>
<button class="btn mt" data-a="fb-send">${FBURL ? '의견 보내러 가기' : '보내기'}</button><p class="hint mt">${FBURL ? '적은 내용을 복사한 뒤 의견 받는 곳을 열어요.' : '보내기를 누르면 적은 내용을 복사하거나 공유할 수 있어요. 틱톡 메시지나 댓글로 보내 주세요.'}</p></div></div>`;
  OV.hidden = false; OV.scrollTop = 0; syncLock();
}
async function fbSend() {
  const t = ((document.getElementById('fb-t') || {}).value || '').trim(); if (!t) return toast('내용을 적어 주세요'); S.fbT = t;
  const text = `[UPSET 의견]\n${t}\n\n${devLine()}`;
  if (!FBURL && (IOS || DROID) && navigator.share) { try { await navigator.share({ text }); S.fbT = ''; closeOv(); return toast('고마워요'); } catch (e) { if (e && e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); } catch (e) { await dialog({ title: '복사해 주세요', text: '아래 내용을 모두 선택해서 복사해요.', body: `<textarea readonly>${esc(text)}</textarea>`, acts: [{ v: 'ok', label: '닫기' }] }); }
  if (FBURL) window.open(FBURL, '_blank', 'noopener,noreferrer'); S.fbT = ''; toast('복사했어요. 틱톡 메시지나 댓글에 붙여 넣어 주세요');
}
/* what the labels on an evidence chip mean */
function evWhat(t) {
  const rows = String(t || '').split('·').map(s => s.trim()).map(n => EVX.find(e => e[0] === n)).filter(Boolean);
  if (!rows.length) return;
  dialog({ title: '근거 표시 읽는 법', text: '이 안내가 무엇에 바탕을 두는지 알려 주는 표시예요. 다른 말은 설정 탭의 용어 풀이에 있어요.', body: `<div class="gxl">${rows.map(gxRow).join('')}</div>`, acts: [{ v: 'ok', label: '알겠어요' }] });
}
function openGloss() {
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="ov-close" aria-label="닫기">${I.back}</button><div class="ovt"><b>용어 풀이</b><span>앱에 나오는 말을 쉬운 말로</span></div></header>
<div class="wrap su glw"><p class="hint">묶음을 누르면 뜻이 펼쳐져요.</p><div class="accl">${GLOSS.map(([g, L], i) => fold(`<span class="ofs"><b>${g}</b><small>${L.map(q => q[0]).join(', ')}</small></span>`, L.map(gxRow).join(''), 'card gls', !i)).join('')}
${fold(`<span class="ofs"><b>근거 표시 ${EVX.length}가지</b><small>메타분석, 무작위 대조, 현장 방법, 앱 규칙 …</small></span>`, `<p class="hint">안내 옆의 표시는 그 내용이 무엇에 바탕을 두는지 알려 줘요. 표시를 누르면 그 자리에서도 뜻이 나와요.</p>${EVX.map(gxRow).join('')}`, 'card gls')}</div></div>`;
  OV.hidden = false; OV.scrollTop = 0; syncLock();
}
/* the how-to, grouped and folded: 24 titles to scan instead of 24 paragraphs to scroll past */
const GUIDE_G = [['처음 시작', ['빠른 시작', '운동하기', '무게 적는 법', '다음 목표', '사용 방식', '첫 주 · 무게 찾기']], ['운동하는 중', ['RIR', '점검 세트', '드롭·어센딩', '슈퍼세트 · 한쪽씩', '시간 운동', '일시정지', '대체 운동', '원판 계산', '아파요 버튼', 'kg와 파운드']],
  ['루틴', ['루틴 바꾸기', '웜업 추천', '루틴 여러 개', '루틴 점검', '타겟과 근육 지도']], ['코칭', ['코칭', '팩트체크']], ['기록과 설정', ['달력 · 지난 운동 추가', '기록 고치기', '유산소', '기록 이미지', '몸 기록', '내가 만든 운동', '내 정보', '데이터 백업', '홈 화면에 추가', '설정', '뒤로 가기']]];
function guideHtml(g) {
  const used = new Set(), by = Object.fromEntries(g);
  const one = (h, open) => { used.add(h); return `<details class="card acc gd"${open ? ' open' : ''}><summary><h2 class="h2">${h}</h2>${I.chev}</summary><p class="hint">${by[h]}</p></details>`; };
  const G = GUIDE_G.map(([t, L], i) => `<p class="lab ggl">${t}</p><div class="accl">${L.filter(h => h in by).map((h, j) => one(h, !i && !j)).join('')}</div>`).join('');
  const rest = g.filter(q => !used.has(q[0])).map(q => one(q[0])).join('');
  return `<button class="card linkrow" data-a="gloss"><span>용어 풀이<small>모르는 말이 나오면 여기서 찾아봐요</small></span>${I.chev}</button>${G}${rest ? `<div class="accl">${rest}</div>` : ''}`;
}
/* the rules page: a short summary first, then each section folded under its title */
function openRules() {
  openRules0();
  const w = OV.querySelector('.rules'); if (!w) return;
  const out = []; let cur = null;
  for (const el of [...w.children]) {
    if (el.tagName === 'H3') {
      cur = document.createElement('details'); cur.className = 'acc rsec';
      const sm = document.createElement('summary'); sm.appendChild(el); sm.insertAdjacentHTML('beforeend', I.chev); cur.appendChild(sm); out.push(cur);
    } else if (cur) cur.appendChild(el); else out.push(el);
  }
  w.replaceChildren(...out);
  w.insertAdjacentHTML('afterbegin', `<div class="card rsum"><p class="lab vi">한눈에 보기</p><ul><li>매번 지난번보다 세트마다 1회씩 더 하는 목표를 잡아요. 모든 세트에서 목표보다 2회(무게 한 칸이 크면 4회) 더 하면 무게를 올리고, 횟수는 처음 목표로 돌아가요.</li><li>코칭을 켜면 세트마다 언제 멈출지 알려 줘요. 목표는 RIR 1~2, 곧 1~2개 더 할 수 있을 때예요.</li><li>세트 사이 휴식은 목표 6회 이하 세트 3분, 복합 운동 2분, 고립 운동 90초예요.</li><li>하락은 2번 연속 줄었을 때, 정체는 같은 무게에서 3번 늘지 않았을 때만 알려요.</li><li>루틴은 직접 정해요. 앱은 제안만 하고, 바꾸는 건 직접 눌러야 해요.</li><li>안내마다 근거 표시가 붙어요. 표시를 누르면 뜻이 나와요.</li></ul><div class="row-c"><button class="lk vi" data-a="gloss">용어 풀이 보기</button></div></div><p class="hint rsh">아래 제목을 누르면 자세한 규칙이 펼쳐져요.</p>`);
}
/* a lift's page: the option that answers what the log shows stays open; the others fold under their titles */
const optFold = (q, k) => `<details class="card acc optf"><summary><span class="ofs"><b>${q.title}</b><span class="ofe">${evs(q.lv)}</span></span>${I.chev}</summary><p class="hint">${q.text}</p><button class="btn sub mt" data-a="${q.act}" data-k="${k}">${q.btn}</button></details>`;
function optsHtml(O, k, opt) {
  if (!O.length) return '';
  if (!O[0].fit) return `<div class="accl">${O.map(q => optFold(q, k)).join('')}</div>`;
  return `${opt(O[0])}${O.length > 1 ? `<p class="lab opl opm">다른 방법 ${O.length - 1}가지 · 눌러서 펼쳐요</p><div class="accl">${O.slice(1).map(q => optFold(q, k)).join('')}</div>` : ''}`;
}
/* the coach page's list of lifts: the ones with something to say first, the ones still gathering records folded */
function hubList(L, row) {
  if (!L.length) return '<p class="empty-t">루틴에 운동을 넣으면 보여요</p>';
  const A = L.filter(o => o.st !== 'new'), N = L.filter(o => o.st === 'new');
  if (!A.length || N.length < 4) return L.map(row).join('');
  return `${A.map(row).join('')}${fold(`<span class="hfs">기록 쌓는 중 ${N.length}개 보기</span>`, N.map(row).join(''), 'hubf')}`;
}
/* reps-left buttons: each says how the coach reads that answer */
function rirLab(v) { const c = rirRead(v); return c === 0 ? (v === 0 ? '끝까지' : '거의 끝') : c <= 2 ? '딱 좋음' : c === 3 ? '남음' : '쉬움'; }
/* a target tag that says what it is counted from */
function tagLab(tag, s) { return (tag === 'rep' || tag === 'up') && /^\+/.test(String(s)) ? '지난번 ' + s : s; }

Object.assign(ACT, {
  news: () => { const p = S.plan; if (p && p.seen !== NEWSV) { p.seen = NEWSV; savePlan(); renderMain(); } openNews(); },
  'news-ok': () => { const p = S.plan; if (!p) return; p.seen = NEWSV; savePlan(); renderMain(); },
  'ins-help': () => openInstall(),
  fb: () => openFb(),
  'fb-send': () => fbSend(),
  seed: b => {
    const i = +b.dataset.i, x = S.active && S.active.ex[i], kg = x && seedKg(x.e); if (!kg) return;
    x.sets.forEach(z => { if (z.t !== 'W' && !z.done && String(z.w).trim() === '') { z.w = wShow(x.e, kg); if (x.sep) z.w2 = z.w; syncDrops(x, z); } }); saveActive(); rerenderWO();
  },
  plates: b => platesDlg(+b.dataset.i),
  'safe-ok': () => { const p = S.plan; if (!p) return; p.safe = 1; savePlan(); if (!WO.hidden) rerenderWO(); },
  'safe-open': () => { const p = S.plan; if (p && !p.safe) { p.safe = 1; savePlan(); } openSafe(); if (!WO.hidden) rerenderWO(); },
  teen: () => { const p = S.plan; if (!p) return; p.me = p.me || {}; if (p.me.teen) delete p.me.teen; else p.me.teen = 1; savePlan(); const st = OV.scrollTop; openSafe(); OV.scrollTop = st; renderMain(); if (!WO.hidden) rerenderWO(); toast(p.me.teen ? '세트마다 2~3개 남기고 멈추게 안내할게요' : '18세 미만 안내를 껐어요'); },
  ev: b => evWhat(b.textContent),
  gloss: () => openGloss()
});
document.addEventListener('keydown', e => {
  const t = e.target;
  if ((e.key === 'Enter' || e.key === ' ') && t && t.matches && t.matches('[data-a="ev"]')) { e.preventDefault(); t.click(); }
});

/* ---- coaching: stalls ---- */
const stallList = p => p.days.flatMap((d, di) => d.ex.map((it, xi) => ({ it, di, xi, st: stallInfo(it, d.id) })).filter(o => o.st));

/* ---- coaching: last 7 days ---- */
function weekReport() {
  const p = S.plan, w0 = win7(), w1 = win7(1), d0 = w0[0];
  const cur = S.sessions.filter(s => inWin(s, w0)), prev = S.sessions.filter(s => inWin(s, w1)), mus = {};
  for (const s of cur) for (const x of s.ex) {
    const e = exInfo(x.e), n = (x.sets || []).filter(t => t.t !== 'W').length; if (!e || !n) continue;
    const pm = muscleOf(e); mus[pm] = (mus[pm] || 0) + n; (e.s || []).forEach(k => { mus[k] = (mus[k] || 0) + n / 2; });
  }
  const planned = new Set(p.days.flatMap(d => d.ex.map(it => { const e = exInfo(it.e); return e ? muscleOf(e) : null; }).filter(Boolean)));
  const cmp = cur.flatMap(s => s.deload ? [] : s.ex.filter(x => ['up', 'same', 'down'].includes(x.res)));
  const first = S.sessions.length ? S.sessions[S.sessions.length - 1].date : null, vol = sum(cur.map(s => +s.vol || 0)), pvol = sum(prev.map(s => +s.vol || 0));
  /* two weeks are set side by side only when both were trained as usual: neither empty, neither light on purpose, the first one not cut off by the first workout */
  const dv = vol && pvol && first <= w1[0] && !cur.concat(prev).some(s => s.deload) ? Math.round((vol - pvol) / pvol * 100) : null;
  return { n: cur.length, plan: new Set(p.days.flatMap(d => d.wd || [])).size || p.days.filter(d => d.ex.length).length, full: !!first && first <= d0,
    sets: sum(cur.map(s => +s.n || 0)), vol, dv, ok: cmp.filter(x => x.res === 'up').length, cmp: cmp.length, mus, planned, st: stallList(p) };
}
