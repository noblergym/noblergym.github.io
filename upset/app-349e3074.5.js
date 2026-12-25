async function bkFile() {
  const r = await giveFile(new File([bkText()], `upset-backup-${ymd()}.txt`, { type: 'text/plain' }));
  if (r === 'no') return; if (r === 'fail') { toast('여기서는 파일로 저장할 수 없어요. 글자로 복사해 주세요'); return; }
  bkDone(); toast(r === 'down' ? '백업 파일을 내려받았어요' : '백업 파일을 내보냈어요');
}
/* reading a backup back: what is in it, then how much of it to take */
async function bkRead(text) {
  let j = null; try { j = JSON.parse(String(text).replace(/^\uFEFF/, '').trim()); } catch (e) { /* not a backup */ }
  if (!j || !j.docs || typeof j.docs !== 'object') return toast('백업이 아니에요. 파일이나 복사한 글자를 다시 확인해 주세요');
  const L = rawSessions(j.docs).map(s => s.date).sort(), pl = j.docs.plan && Array.isArray(j.docs.plan.days) ? j.docs.plan : null, own = !!S.plan;
  if (!L.length && !pl) return toast('백업에 기록이 없어요');
  const r = await dialog({ title: '백업에서 가져오기', text: `${L.length ? `운동 ${L.length}개 (${L[0]} ~ ${L[L.length - 1]})` : '운동 기록은 없어요'}${pl ? `, 루틴 ‘${String(pl.name || '').trim() || `운동하는 날 ${pl.days.length}개`}’` : ''}이(가) 들어 있어요.${own && pl ? ' 루틴까지 가져오면 지금 루틴은 내 루틴 목록에 남아요.' : ''}`,
    acts: [...(pl ? [{ v: 'all', label: '기록과 루틴 모두' }] : []), ...(own || !pl ? [{ v: 'log', label: '기록만', cls: pl ? 'ghost' : '' }] : []), { v: 'no', label: '취소', cls: 'ghost' }] });
  if (r.v !== 'all' && r.v !== 'log') return;
  if (S.active && r.v === 'all' && own) return toast('운동 중에는 루틴을 바꿀 수 없어요. 운동을 마치고 다시 해 주세요');
  const n = mergeDocs(j.docs, r.v === 'all'); if (!OV.hidden) closeOv(); S.tab = 'home'; renderMain(); window.scrollTo(0, 0); toast(n ? `기록 ${n}개를 가져왔어요` : r.v === 'all' ? '루틴을 가져왔어요. 기록은 이미 다 있어요' : '새로 가져올 기록이 없어요');
}
function bkOpen() {
  const f = document.createElement('input'); f.type = 'file'; f.accept = '.txt,.json,text/plain,application/json'; f.style.display = 'none'; document.body.appendChild(f);
  f.addEventListener('change', async () => { const q = f.files && f.files[0]; f.remove(); if (!q) return; if (q.size > 30e6) return toast('파일이 너무 커요. 백업 파일이 맞는지 확인해 주세요'); try { bkRead(await q.text()); } catch (e) { toast('파일을 읽지 못했어요'); } });
  f.click();
}
/* on 홈 now and then: records that exist only here */
function bkCard() {
  if (store.mode !== 'local' || inClaude || INAPP || S.sessions.length < 6 || daysAgo('upset-bk') < 30 || daysAgo('upset-bkx') < 14) return '';
  const a = daysAgo('upset-bk');
  return `<section class="sec card ntc"><p class="lab vi">백업</p><p class="cfs">운동 ${S.sessions.length}개가 이 기기에만 있어요. ${a === Infinity ? '한 번도 백업하지 않았어요.' : `마지막 백업이 ${Math.floor(a)}일 전이에요.`}</p><div class="ntb"><button class="btn sm" data-a="bk-file">파일로 저장</button><button class="btn sub sm" data-a="bk-later">나중에</button></div></section>`;
}
/* A copy for the home-screen app: some iPhones let it see the browser's cache storage, though not its records. When a new
   home-screen app finds one, it offers to take it over; when it does not, copying by hand still works. */
let shT = 0;
function shareCopy() { if (inClaude || INAPP || SOLO || !IOS || !window.caches) return; clearTimeout(shT); shT = setTimeout(() => { if (!S.sessions.length && !S.plan) return; caches.open('upset-share').then(c => c.put('records', new Response(bkText()))).catch(() => {}); }, 4000); }
async function findCopy() {
  if (!SOLO || !IOS || S.plan || S.sessions.length || !window.caches) return;
  try { const c = await caches.open('upset-share'), r = await c.match('records'), t = r && await r.text(), n = t ? rawSessions(JSON.parse(t).docs).length : -1; if (n >= 0 && !S.plan) { S.found = { t, n }; renderMain(); } } catch (e) { /* nothing there */ }
}
const foundCard = () => S.found ? `<section class="sec card ntc"><p class="lab vi">쓰던 기록을 찾았어요</p><h2 class="h2">사파리에서 쓰던 운동 ${S.found.n}개와 루틴</h2><p class="hint mt">가져오면 여기서 그대로 이어서 써요.</p><div class="ntb"><button class="btn sm" data-a="found-use">가져오기</button></div></section>` : '';

/* workout */
/* today's list as it was, to put back */
const keepEx = a => { const was = clone(a.ex), id = a.id; return () => { const q = S.active; if (!q || q.id !== id) return; q.ex = was; S.rirAsk = null; saveActive(); if (!WO.hidden) rerenderWO(); }; };
/* another lift takes over from x. Sets already done stay on record under x; the new lift gets the sets that were left. */
function swapIn(a, x, make) {
  const i = a.ex.indexOf(x); if (S.active !== a || i < 0) return;
  const back = keepEx(a), y = make(), dn = x.sets.filter(s => s.done).length, left = x.sets.filter(s => !s.done && s.t !== 'W').length;
  if (x.sg) { y.sg = x.sg; y.sn = x.sn; }
  if (!dn) a.ex[i] = y;
  else {
    x.sets = x.sets.filter(s => s.done); x.sets.forEach(s => { if (s.d) { s.d = s.d.filter(q => q.done); if (!s.d.length) { delete s.d; delete s.u; } } }); delete x.sg; delete x.sn;
    if (left) { let n = y.sets.filter(s => s.t !== 'W').length; while (n > left) { y.sets.pop(); n--; } }
    a.ex.splice(i + 1, 0, y);
  }
  if (S.rest && (S.rest.drop || S.rest.go)) S.rest = null;
  S.rirAsk = null; S.chkN = null; woGroups(a); saveActive(); rerenderWO(); sideNote(y.e);
  toast(dn ? `${x.name}에서 한 ${dn}세트는 남기고 ${y.name}${eul(y.name)} 넣었어요` : `${y.name}${eul(y.name) === '을' ? '으로' : '로'} 바꿨어요`, back);
}
/* pain: stop, go lighter or do something else. The lift is marked, and that day is left out of the comparison and of the next target. */
async function painDlg(a, x) {
  const n = x.sets.filter(s => s.done).length;
  const r = await dialog({ title: `${x.name}, 아픈가요?`, text: '찌르는 통증, 저림, 힘 빠짐이 있으면 이 운동은 오늘 멈춰요. 근육이 뻐근하거나 타는 느낌은 보통 괜찮아요.', body: `<p class="pnn">${PAINSOS}</p>`,
    acts: [{ v: 'stop', label: '오늘 이 운동은 그만할게요' }, { v: 'sim', label: '안 아픈 다른 운동으로 바꾸기', cls: 'ghost' }, { v: 'low', label: '무게를 낮춰서 해 볼게요', cls: 'ghost' }, ...(x.pn ? [{ v: 'off', label: '표시 지우기', cls: 'ghost' }] : []), { v: 'no', label: '닫기', cls: 'ghost' }] });
  if (S.active !== a || !a.ex.includes(x) || !['stop', 'sim', 'low', 'off'].includes(r.v)) return;
  if (r.v === 'off') { delete x.pn; saveActive(); rerenderWO(); return; }
  const back = keepEx(a); x.pn = 1;
  if (r.v === 'sim') { saveActive(); rerenderWO(); return openSimilar({ i: a.ex.indexOf(x) }); }
  if (r.v === 'stop') {
    if (n) { x.sets = x.sets.filter(s => s.done); delete x.sg; delete x.sn; woGroups(a); if (S.rest) stopRest(); }
    else { a.ex.splice(a.ex.indexOf(x), 1); woGroups(a); painMark(x.e); }
    saveActive(); rerenderWO(); return toast(n ? `${x.name}${eul(x.name) === '을' ? '은' : '는'} 여기까지 기록해요. 다음 운동 때 다시 물어볼게요` : `${x.name}${eul(x.name)} 뺐어요. 다음에 할 때 다시 알려 드려요`, back);
  }
  x.sets.forEach(s => { if (!s.done && s.t !== 'W') { const w = wTake(x.e, s.w); if (w > 0) s.w = wShow(x.e, snapW(x.e, w * 0.7)); } });
  saveActive(); rerenderWO(); toast('남은 세트를 30%쯤 가볍게 바꿨어요. 그래도 아프면 멈춰요', back);
}
const PAINSOS = '가슴 통증, 어지러움, 숨이 심하게 차면 바로 멈추고 119에 연락해요. 부었거나 며칠 지나도 아프면 병원에 가요.';
/* the last time a lift hurt: from the log, or marked when it was dropped before its first set */
const painMark = e => { const p = S.plan; if (!p) return; p.pain = Object.assign({}, p.pain, { [e]: ymd() }); savePlan(); };
function painLast(e) { const h = (S.hist[e] || [])[0], d = S.plan && S.plan.pain && S.plan.pain[e]; return h && h.pn && !(d > h.date) ? h.date : d && !(h && h.date > d) ? d : ''; }
/* pause: time spent paused is kept out of the workout's duration, and survives closing the app */
const actMs = a => (a.pAt || Date.now()) - a.start - (+a.pz || 0);
const vStart = a => Date.now() - Math.max(0, actMs(a));
const durMin = s => Math.max(1, Math.round((s.end - s.start - (+s.pz || 0)) / 60000));
function pauseWO() {
  const a = S.active; if (!a || a.pAt) return;
  a.pAt = Date.now(); S.woTop = WO.scrollTop;
  if (S.rest && !S.rest.drop && !S.rest.go) { S.rest.left = S.rest.end - Date.now(); unbeep(); }
  saveActive(true); renderWorkout(); WO.scrollTop = 0;
}
function resumeWO() {
  const a = S.active; if (!a || !a.pAt) return;
  a.pz = (+a.pz || 0) + (Date.now() - a.pAt); a.pAt = 0;
  const R = S.rest;
  if (R && !R.drop && !R.go && R.left != null) { if (R.left > 0) { R.end = Date.now() + R.left; delete R.left; beep((R.end - Date.now()) / 1000); } else S.rest = null; }
  saveActive(true); renderWorkout(); WO.scrollTop = S.woTop || 0;
}
function startWorkout(di) {
  S.nowI = null;
  const p = S.plan, day = p.days[di], dl = isDeloadWeek(), G = ssGroups(day.ex);
  S.active = { id: uid(), start: Date.now(), date: ymd(), dayId: day.id, d: di, day: dName(day, di) || `Day ${di + 1}`, deload: dl, ex: day.ex.map((it, i) => Object.assign(mkEx(it, dl, day.id), G[i] ? { sg: G[i].g, sn: G[i].n } : {})) };
  chkPick(S.active);
  saveActive(true); openWorkout();
}
function mkEx(it, dl, dayId, adhoc) {
  const x = mkEx0(it, dl, dayId, adhoc);
  x.sets.forEach((s, j) => (s.d || []).forEach((q, k) => { const g = rndGoal(x, j, k); q.r = g != null ? String(g) : ''; }));
  return x;
}
function mkEx00(it, dl, dayId, adhoc) {
  const t = target(it, dl, dayId), x = exInfo(it.e), c = t.cmp;
  return { id: uid(), e: it.e, tz: tzOf(it) || undefined, uni: uniOf(it) ? 1 : undefined, sep: t.sep ? 1 : undefined, refL: t.sides && t.sides.L.cmp ? { w: t.sides.L.cmp.w, reps: t.sides.L.cmp.reps, b15: t.sides.L.cmp.b15 } : undefined, refR: t.sides && t.sides.R.cmp ? { w: t.sides.R.cmp.w, reps: t.sides.R.cmp.reps, b15: t.sides.R.cmp.b15 } : undefined, tt: t.timed ? (t.sets.find(z => z.t === 'N') || {}).r : undefined, name: exName(it.e), c: isComp(x), mode: it.mode, bw: !!it.bw, memo: it.note || '', tag: t.tag, tg: tagText(t), why: t.why, extra: 0, step: gU(it.e, t.step), rx: +it.rx || 0, cn: adhoc ? undefined : coachNote(it, dayId) || undefined,
    iid: adhoc ? null : it.id, ref: c ? { w: c.w, reps: c.reps, all: c.all, best: c.best, b15: c.b15, maxr: c.maxr, vol: c.vol } : null, pw: (n => n && n.w != null ? n.w : undefined)(t.sets.find(z => z.t === 'N')), prev: t.sep ? (h => h ? prevStrE(h, it.e) : '')(itemHist(it, dayId).filter(h => !h.deload)[0]) : c ? prevStrE(c, it.e) + ckNote(c) : '',
    sets: t.sets.map(s => { const o = { t: s.t, w: s.w == null && it.bw && s.t !== 'W' ? '0' : wShow(it.e, s.w), r: String(s.r), tr: s.r, done: false }; if (t.sep && s.t !== 'W') { o.w2 = wShow(it.e, s.w2); o.r2 = String(s.r2); o.tr2 = s.r2; } else if (uniOf(it) && s.t !== 'W') o.r2 = String(s.r); if (s.d) { o.d = s.d.map((w, k) => ({ w: w == null ? '' : wShow(it.e, w), r: '', o: s.do && s.do[k] != null ? gU(it.e, s.do[k]) : null, tr: s.dr ? s.dr[k] : null, done: false })); if (s.u) o.u = 1; } return o; }) };
}
function workEx(id, base, tz) {
  const it = newItem(id), bt = tz || (base ? tgOf(base) : '');
  if (tzOk(id, bt)) it.tz = bt;
  if (base) { const n = base.sets.filter(s => s.t !== 'W').length || 3; it.sets = S.active.deload ? n * 2 : n; it.reps = +((base.sets.find(s => s.t !== 'W') || {}).tr) || 10; }
  return mkEx(it, S.active.deload, S.active.dayId, true);
}
const WOK = 'upset-wo';          // set while the workout is on screen: the id of the workout
function openWorkout() { if (!S.active) return; WO.hidden = false; lsSet(WOK, S.active.id); syncLock(); renderWorkout(); ensureTick(); }
/* the first set still to do, in the middle of the screen */
function seeNow() { const r = WO.querySelector('.set.now'); if (r && counts().dn) r.scrollIntoView({ block: 'center' }); }
function closeWorkout() { WO.hidden = true; WO.innerHTML = ''; lsDel(WOK); syncLock(); renderMain(); }
const counts = () => { const a = S.active; return { tot: sum(a.ex.map(x => x.sets.length)), dn: sum(a.ex.map(x => x.sets.filter(s => s.done).length)) }; };
/* last time's numbers for a lift in progress (a workout begun before an update may lack the newer ones) */
const refFull = x => { const r = x.ref; return r.b15 != null && r.maxr != null ? r : Object.assign({}, r, { b15: bestOf(x.e, r.all || [], bwAt(ymd()), REPX), maxr: Math.max(1, ...(r.all || []).map(q => q.r)) }); };
/* reps in one set that keep the estimated 1RM within 4% of last time's at a heavier weight; 0 when it cannot be said */
function repsNeed(e, w, bw, b) { const l = loadOf(e, w, bw); if (!l || !(b > 0)) return 0; for (let r = 1; r <= REPX; r++) if (e1(l, r) >= HOLD * b) return r; return 0; }
function meter(x) {
  if (x.sep) {
    const side = k => { const R = k ? x.refR : x.refL, d = x.sets.filter(q => q.done && q.t !== 'W').map(q => ({ w: wTake(x.e, k ? q.w2 : q.w) || 0, r: num(k ? q.r2 : q.r) || 0 })).filter(q => q.r > 0); if (!R || !d.length) return null; const cw = Math.max(...d.map(q => q.w)), cr = sum(d.filter(q => q.w === cw).map(q => q.r)), rr = sum(R.reps || []), held = !(R.b15 > 0) || Math.max(0, ...d.filter(q => q.r <= REPX).map(q => e1(q.w, q.r))) >= HOLD * R.b15; return { v: (cw > R.w && held) || (cw === R.w && cr > rr) ? 0 : cw === R.w ? rr - cr + 1 : -1, cr, rr, up: cw > R.w }; };
    const a = side(0), b = side(1);
    if (!a && !b) return { c: '', t: '' };
    if (a && b && a.v === 0 && b.v === 0) return { c: 'ok', t: '과부하 달성 · 양쪽 다', p: 1 };
    const row = (n, o) => !o ? null : o.v === 0 ? { l: `${n} · ${o.up ? '무게를 올렸어요' : `지난번 총 ${o.rr}회 · 지금 ${o.cr}회`}`, s: '넘었어요', p: 1 } : o.v > 0 ? { l: `${n} · 지난번 총 ${o.rr}회 · 지금 ${o.cr}회`, s: `${o.v}회 더`, p: o.cr / (o.rr + 1) } : { l: `${n} · ${o.up ? '무게는 올랐는데 횟수가 많이 줄었어요' : '지난번보다 가벼워요'}`, s: '', p: null };
    return { c: (a && a.v === 0) || (b && b.v === 0) ? 'ok' : 'go', t: ' ', rows: [row('왼쪽', a), row('오른쪽', b)].filter(Boolean) };
  }
  if (isT(x.e)) {
    const d = x.sets.filter(s => s.done && s.t !== 'W').map(s => num(s.r) || 0).filter(v => v > 0); if (!d.length) return { c: '', t: '' };
    const mn = Math.min(...d), tot = sum(d), rt = x.ref ? sum(x.ref.reps || []) : 0;
    if (x.tt && mn >= x.tt) return { c: 'ok', t: `목표 ${x.tt}초 달성`, p: 1 };
    if (x.ref && tot > rt) return { c: 'ok', t: `과부하 달성 · +${tot - rt}초`, p: 1 };
    return { c: 'go', t: x.tt ? `가장 짧게 버틴 세트 ${mn}초` : '', s: x.tt ? `${x.tt}초까지 ${x.tt - mn}초 더` : '', p: x.tt ? mn / x.tt : null };
  }
  if (!x.ref) return { c: '', t: '' };
  const done = x.sets.filter(s => s.done && s.t !== 'W').map(s => ({ w: wTake(x.e, s.w) || 0, r: sR(x, s) })).filter(s => s.r > 0), as = isAs(x.e);
  if (!done.length) return { c: '', t: '' };
  const cw = Math.max(...done.map(s => s.w)), cr = sum(done.filter(s => s.w === cw).map(s => s.r)), rr = sum(x.ref.reps);
  const bw = bwAt(ymd()), ref = refFull(x), now = { w: cw, reps: done.filter(s => s.w === cw).map(s => s.r), all: done, b15: bestOf(x.e, done, bw, REPX), maxr: Math.max(...done.map(s => s.r)), vol: 0 };
  if (cw > x.ref.w) {
    const lab = inU(x.e, as ? `보조 ${fmt(toU(x.e, cw - x.ref.w))}kg 줄임` : `무게 +${fmt(toU(x.e, cw - x.ref.w))}kg`);
    if (judge(now, ref) === 'up') return { c: 'ok', t: `과부하 달성 · ${lab}`, p: 1 };
    const held = judge(Object.assign({}, now, { all: ref.all }), ref) === 'up', need = Math.ceil(ref.all.length / 2);
    if (held) return { c: 'go', t: `${lab} · ${done.length}세트`, s: `${need - done.length}세트 더 하면 달성`, p: done.length / need };
    const top = Math.max(...now.reps), nr = repsNeed(x.e, cw, bw, ref.b15);
    return { c: 'go', t: `${lab} · 지금 ${top}회`, s: nr ? `한 세트에 ${nr}회면 달성` : '', p: nr ? top / nr : null };
  }
  if (cw === x.ref.w) {
    if (cr > rr) return { c: 'ok', t: `과부하 달성 · 지난번 총 ${rr}회 → 지금 ${cr}회`, p: 1 };
    if (cr === rr && liveVol(x) > (+x.ref.vol || 0) + 0.01) return { c: 'ok', t: x.sets.some(s => s.done && (s.d || []).some(q => q.done)) ? '과부하 달성 · 이어서 한 것까지 든 무게 증가' : '과부하 달성 · 든 무게 증가', p: 1 };
    return { c: 'go', t: `지난번 총 ${rr}회 · 지금 ${cr}회`, s: `${rr - cr + 1}회 더 하면 넘어요`, p: cr / (rr + 1) };
  }
  if (ref.b15 > 0 && now.b15 > ref.b15) return { c: 'ok', t: '과부하 달성 · 추정 1RM 상승', p: 1 };
  if (x.mode !== 'same' && x.sets.some(s => !s.done && s.t !== 'W')) return { c: '', t: '가장 무거운 세트까지 하면 지난번과 비교해요' };
  return { c: '', t: inU(x.e, as ? `지난번보다 보조가 ${fmt(toU(x.e, x.ref.w - cw))}kg 많아요` : `지난번보다 ${fmt(toU(x.e, x.ref.w - cw))}kg 가벼워요`) };
}
/* before the first workout: when to stop. Shown until it is read. */
function safeCard() {
  const p = S.plan; if (!p || p.safe) return '';
  return `<section class="ints safe" role="note"><h2>아프면 멈춰요</h2><p>찌르는 통증이나 저림이 느껴지면 그 운동은 바로 멈추고, 운동 이름 옆 ⋯ 메뉴에서 ‘아파요’를 눌러요. ${PAINSOS}</p><div class="intf"><button class="lk" data-a="safe-open">자세히</button><button class="lk vi" data-a="safe-ok">알겠어요</button></div></section>`;
}
const teen = () => !!(S.plan && S.plan.me && S.plan.me.teen);
function openSafe() {
  const p = S.plan || {}, t = teen(), li = a => `<ul>${a.map(q => `<li>${q}</li>`).join('')}</ul>`;
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="ov-close" aria-label="닫기">${I.back}</button><div class="ovt"><b>통증과 안전</b></div></header>
<div class="wrap su sfw"><div class="card prn"><p class="lab vi">바로 멈춰요</p>${li(['가슴 통증, 심한 숨참, 어지러움이 있으면 운동을 모두 멈추고 119에 연락해요.', '관절을 찌르는 통증, 저림, 힘 빠짐이 있으면 그 운동을 멈춰요.', '부었거나 며칠 지나도 아프면 병원에 가요.'])}</div>
<div class="card prn"><p class="lab">아파요 버튼</p>${li(['운동 화면에서 운동 이름 옆 ⋯ 메뉴의 ‘아파요’를 눌러요.', '그만하기, 안 아픈 운동으로 바꾸기, 무게 낮추기 중에 골라요.', '아팠던 날의 기록은 감소로 세지 않고, 다음 목표를 정할 때도 빼요. 다음에 그 운동을 할 때 다시 알려 줘요.'])}<p class="hint mt">앱은 다친 곳을 진단할 수 없어요. ${evs('현장 방법')}</p></div>
<div class="card prn"><p class="lab">시작하기 전에 의사와 상의해요</p>${li(['심장·혈압·신장 질환이 있거나 약을 먹고 있을 때', '임신 중이거나 출산한 지 얼마 안 됐을 때', '최근에 다치거나 수술했을 때'])}</div>
<div class="card prn"><p class="lab">18세 미만이라면</p>${li(['청소년도 자세를 배우고 지도를 받으면 근력 운동으로 힘과 체력을 키울 수 있어요.', '무게보다 자세가 먼저예요. 선생님이나 트레이너, 보호자가 봐 주는 곳에서 해요.', '최대 무게에 도전하거나 끝까지 가는 세트는 혼자 하지 않아요.', '이 앱의 숫자 기준은 대부분 18세 이상을 본 연구에서 왔어요.'])}
<button class="ssr mt" data-a="teen" aria-pressed="${t}"><span><b>18세 미만이에요</b><small>켜면 세트마다 2~3개 남기고 멈추게 안내하고, 끝까지 가는 점검 세트를 쓰지 않아요</small></span><i class="sw" aria-hidden="true"></i></button>
<p class="hint mt">${evs('전문가 합의')} ${refA('청소년 근력 운동', 'AAP 2020')} ${refA('청소년 근력 운동', '국제 합의문 2014')}</p></div></div>`;
  OV.hidden = false; OV.scrollTop = 0; syncLock();
}
/* every workout opens with what decides growth: sets taken close to failure (until closed) */
const INTENS = ['강도 있게 하지 않으면 근육은 크기 어려워요', '편하게 끝난 세트는 근육을 덜 키워요', '마지막 두 개가 버거울수록 근육이 더 커요'];
function intensHtml(a) {
  if (a.ix || a.deload || !isCoach() || teen()) return '';
  const h = INTENS[(parseInt(String(a.id).slice(-4), 36) || 0) % INTENS.length];
  return `<section class="ints" role="note"><h2>${h}</h2><p>세트마다 1~2개만 더 할 수 있을 때까지 해요. 한계에 가깝게 한 세트일수록 근육이 더 컸고, 끝까지 가는 것과 1~2개 남기는 것은 비슷했어요.</p><div class="intf">${evs('메타회귀 · 무작위 대조')}<button class="lk vi" data-a="ix-close">알겠어요</button></div></section>`;
}
function renderWorkout() {
  const a = S.active; syncWake(); if (!a) return;
  const c = counts();
  if (a.pAt) {
    WO.innerHTML = `<header class="ovh"><button class="ib" data-a="wo-min" aria-label="홈으로">${I.back}</button><div class="ovt"><b>${esc(a.day)}</b><span>${c.dn}/${c.tot}세트 완료</span></div></header>
<div class="wrap pzv"><p class="lab">일시정지</p><b class="pzt" id="wo-time">${elapsed(vStart(a))}</b><p class="hint">멈춘 시간은 운동 시간에 넣지 않아요. 앱을 닫았다 열어도 그대로예요.</p>
<button class="btn" data-a="wo-resume">계속하기</button><button class="btn sub" data-a="wo-finish">저장하고 끝내기</button>
<div class="row-c"><button class="lk danger" data-a="wo-discard">운동 취소</button></div></div>`;
    return;
  }
  WO.innerHTML = `<header class="ovh woh"><button class="ib" data-a="wo-min" aria-label="홈으로 (운동은 계속돼요)">${I.back}</button>
<div class="ovt"><b>${esc(a.day)}</b><span><span id="wo-time">${elapsed(vStart(a))}</span> · <span id="wo-cnt">${c.dn}/${c.tot}세트</span></span></div>
<button class="ib" data-a="wo-pause" aria-label="일시정지">${I.pause}</button><button class="btn sm" data-a="wo-finish">완료</button>
<div class="bar wpg" style="--n:${Math.max(1, c.tot)};--g:${c.tot > 36 ? 2 : 4}px"><i id="wo-pg" style="width:${c.tot ? c.dn / c.tot * 100 : 0}%"></i></div></header>
<div class="wrap wob">${a.deload ? '<p class="ban amb">가볍게 하는 주(디로딩)예요. 무게는 그대로, 본세트는 절반이에요.</p>' : ''}${safeCard() || intensHtml(a) + tipHtml('w', '세트를 마치면 오른쪽 체크 버튼을 눌러요. 쉬는 시간은 앱이 재요. 드롭·어센딩은 운동 아래 버튼으로 넣고, 위쪽 일시정지 버튼으로 잠깐 멈출 수 있어요.')}
${a.ex.map(exCard).join('')}
<div class="sec g2"><button class="btn sub" data-a="wo-add">운동 추가</button><button class="btn sub" data-a="co-new">유산소 기록</button></div>
<label class="card mt wmem"><span class="lab">오늘 운동 메모</span><textarea id="wo-memo" data-f="womemo" rows="2" maxlength="300" placeholder="예: 잠을 못 잤어요, 벤치 자리 2번이 좋았어요">${esc(a.memo || '')}</textarea></label>
<div class="row-c"><button class="lk danger" data-a="wo-discard">운동 취소</button></div></div><div id="rest"></div>`;
  renderRest(); markNow();
}
function markNow() {
  const rows = [...WO.querySelectorAll('.set')], open = rows.filter(r => !r.classList.contains('done')), ix = r => +r.id.split('_')[1], k = S.nowI;
  const pick = open.length ? (k != null && (open.find(r => ix(r) === k) || open.find(r => ix(r) > k))) || open[0] : null;
  rows.forEach(r => r.classList.toggle('now', r === pick));
}
/* drop rows */
const xStep = x => x.step != null ? +x.step : stepOf({ e: x.e });
const dropsLeft = s => s.t !== 'W' && (s.d || []).some(q => !q.done);
const tailDrops = x => { const s = x.sets[x.sets.length - 1]; return s && s.d && s.d.length ? s.d : null; };
const sR = (x, s) => x.uni && s.t !== 'W' ? Math.min(num(s.r) || 0, num(s.r2) || num(s.r) || 0) : s.ce > 0 && s.c2 > 0 && s.rir === 0 ? Math.min(s.ce, num(s.r) || 0) : num(s.r) || 0;
const liveVol = x => sum(x.sets.filter(s => s.done && s.t !== 'W' && num(s.r) > 0).map(s => Math.max(0, wTake(x.e, s.w) || 0) * (x.uni ? (num(s.r) || 0) + (num(s.r2) || num(s.r) || 0) : num(s.r)) + sum((s.d || []).filter(q => q.done && num(q.r) > 0).map(q => (wTake(x.e, q.w) || 0) * num(q.r)))));
function refDrop(x, j, k) {
  const ra = x.ref && x.ref.all; if (!ra || !ra.length) return null;
  let wi = -1, last = -1;
  x.sets.forEach((s, n) => { if (s.t !== 'W') { last = n; if (n <= j) wi++; } });
  const u = !!x.sets[j].u, fit = z => !!z && !!z.d && !!z.u === u;
  const own = fit(ra[wi]) ? ra[wi] : j === last ? ra.slice().reverse().find(fit) : null;
  return own && own.d[k] ? own.d[k] : null;
}
/* reps to aim for in a round: one more than last time at the same kg, or the number set in the routine */
function rndGoal(x, j, k) {
  const q = x.sets[j].d[k], pd = refDrop(x, j, k), w = wTake(x.e, q.w), tr = q.tr > 0 ? +q.tr : null, h = pd && w != null && Math.abs(pd.w - w) < 0.01 ? pd.r + 1 : null;
  return h != null && tr != null ? Math.max(h, tr) : h != null ? h : tr;
}
function dropGoal(x, j, k) { const g = rndGoal(x, j, k); return g != null ? `${g}회 목표` : '최대한'; }
function dropRow(x, i, j, k, nm) {
  const s = x.sets[j], q = s.d[k], kn = s.u ? '어센딩' : '드롭', lb = `${nm} ${kn} ${k + 1}`;
  return `<div class="set drop${q.done ? ' done' : ''}" id="d_${i}_${j}_${k}"><span class="sn dr${s.u ? ' up' : ''}">${s.u ? I.fxu : I.fxd}<span class="sr">${kn}</span></span>
<input id="dw_${x.id}_${j}_${k}" inputmode="decimal" autocomplete="off" data-f="dw" data-i="${i}" data-j="${j}" data-k="${k}" value="${esc(q.w)}" placeholder="${uOf(x.e)}" aria-label="${lb} 무게">
<input id="dr_${x.id}_${j}_${k}" inputmode="numeric" autocomplete="off" data-f="dr" data-i="${i}" data-j="${j}" data-k="${k}" value="${esc(q.r)}" placeholder="${esc(dropGoal(x, j, k))}" aria-label="${lb} 횟수">
<button class="chk" data-a="drop-chk" data-i="${i}" data-j="${j}" data-k="${k}" aria-label="${lb} 완료" aria-pressed="${!!q.done}">${I.check}</button></div>`;
}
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
  const ssL = x.sg ? `<span class="ssb">슈퍼세트 ${esc(x.sg)}${x.sn || ''}</span>` : '', cols = x.sep ? ' sep' : x.uni ? ' uni' : isT(x.e) ? ' tm' : '';
  return `<article class="card ex${x.sg ? ' ssc' : ''}"><div class="exc"><div class="exh">${thumb(x.e, 'lg', x.tz)}<div class="ext"><h3>${ssL}${esc(x.name)}</h3>${(l => l ? `<p class="xtg">${esc(l)}</p>` : '')(tzLab(x))}
<p class="exs">${tg ? `<span class="tag t-${esc(x.tag)}">${esc(tagLab(x.tag, tg))}</span>` : ''}${x.why ? `<span>${esc(x.why)}</span>` : ''}</p></div><button class="ib" data-a="ex-menu" data-i="${i}" aria-label="${esc(x.name)} 메뉴">${I.more}</button></div>
${x.prev ? `<p class="exs"><span class="pl">지난번</span><b>${esc(x.prev)}</b></p>` : ''}${effLine(x, i)}${x.cn ? `<p class="exs cn"><b>코치</b><span>${esc(x.cn)}</span></p>` : ''}${x.memo ? `<p class="exm">${esc(x.memo)}</p>` : ''}${wLines(x, i)}${cueHtml(x)}
<div class="ovm ${m.c}" id="ovm-${i}"${m.t ? '' : ' hidden'}>${ovmHtml(m)}</div></div>
${uaskRow(x.e)}<div class="sets"><div class="sh${cols}"><span>세트</span>${x.sep ? '<span></span>' : ''}<span>${uCan(x.e) ? ubtn(x.e, isAs(x.e) ? '보조 ' : x.bw ? '추가 ' : '') : isAs(x.e) ? '보조 ' + uOf(x.e) : x.bw ? '추가 ' + uOf(x.e) : uOf(x.e)}</span>${x.sep ? '<span>회</span>' : x.uni ? '<span>왼쪽</span><span>오른쪽</span>' : `<span>${ru(x.e)}</span>`}${isT(x.e) ? '<span></span>' : ''}<span></span></div>${x.sets.map((s, j) => { const lab = s.t === 'W' ? 'W' : String(++wn), nm = s.t === 'W' ? '웜업' : lab + '세트'; const g = s.t !== 'W' && s.d && s.d.length; return `${g ? `<div class="sg${s.u ? ' up' : ''}">` : ''}<div class="set${s.done ? ' done' : ''}${s.t !== 'W' ? cols : x.sep ? ' wsep' : ''}" id="s_${i}_${j}">${s.t === 'W' ? `<span class="sn w">${lab}</span>` : `<span class="sn">${lab}</span>`}
<input id="w_${x.id}_${j}" inputmode="decimal" autocomplete="off" data-f="w" data-i="${i}" data-j="${j}" value="${esc(s.w)}" placeholder="${uOf(x.e)}" aria-label="${nm} 무게">
<input id="r_${x.id}_${j}" inputmode="numeric" autocomplete="off" data-f="r" data-i="${i}" data-j="${j}" value="${esc(s.r)}" placeholder="${x.uni && !x.sep && s.t !== 'W' ? '왼' : ru(x.e)}" aria-label="${nm} ${x.uni && s.t !== 'W' ? '왼쪽 횟수' : isT(x.e) ? '버틴 시간(초)' : '횟수'}">${x.sep && s.t !== 'W' ? `<span class="sdl a">왼쪽</span><span class="sdl b">오른쪽</span><input id="w2_${x.id}_${j}" inputmode="decimal" autocomplete="off" data-f="w2" data-i="${i}" data-j="${j}" value="${esc(s.w2 != null ? s.w2 : '')}" placeholder="${uOf(x.e)}" aria-label="${nm} 오른쪽 무게"><input id="r2_${x.id}_${j}" inputmode="numeric" autocomplete="off" data-f="r2" data-i="${i}" data-j="${j}" value="${esc(s.r2 != null ? s.r2 : '')}" placeholder="회" aria-label="${nm} 오른쪽 횟수">` : x.uni && s.t !== 'W' ? `<input id="r2_${x.id}_${j}" inputmode="numeric" autocomplete="off" data-f="r2" data-i="${i}" data-j="${j}" value="${esc(s.r2 != null ? s.r2 : '')}" placeholder="오" aria-label="${nm} 오른쪽 횟수">` : ''}${isT(x.e) && s.t !== 'W' ? `<button class="swb" data-a="sw-go" data-i="${i}" data-j="${j}" aria-pressed="${!!(S.sw && S.sw.i === i && S.sw.j === j)}" aria-label="${nm} 스톱워치">${S.sw && S.sw.i === i && S.sw.j === j ? Math.floor((Date.now() - S.sw.t0) / 1000) + '초' : I.play}</button>` : ''}
<button class="chk" data-a="set-chk" data-i="${i}" data-j="${j}" aria-label="${nm} 완료" aria-pressed="${!!s.done}">${I.check}${s.done && s.rir != null && s.t !== 'W' ? `<i class="rb" aria-label="RIR ${s.rir >= 4 ? '4 이상' : s.rir}">${s.rir >= 4 ? '4+' : s.rir}</i>` : ''}</button></div>${S.rirAsk && S.rirAsk.i === i && S.rirAsk.j === j && s.done && !g ? rirRow(i, j, s) : ''}${g ? `<div class="sgc">${s.u ? I.fxu : I.fxd}<span><b>${s.u ? '어센딩' : '드롭'} ${s.d.length}번</b> · 쉬지 않고 바로</span><span class="sgs"><button data-a="rnd-dec" data-i="${i}" data-j="${j}" aria-label="${nm} ${s.u ? '어센딩' : '드롭'} 한 번 빼기">−</button><button data-a="rnd-inc" data-i="${i}" data-j="${j}" aria-label="${nm} ${s.u ? '어센딩' : '드롭'} 한 번 더"${s.d.length >= DROP_MAX ? ' disabled' : ''}>+</button></span></div>${s.d.map((q, k) => dropRow(x, i, j, k, nm)).join('')}</div>${S.rirAsk && S.rirAsk.i === i && S.rirAsk.j === j && s.done ? rirRow(i, j, s) : ''}` : ''}`; }).join('')}</div>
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
