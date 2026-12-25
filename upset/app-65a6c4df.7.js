function cuForm(c) {
  const m = c ? muscleOf(c) : '';
  return `<label for="pk-n">이름<input id="pk-n" data-f="pkn" maxlength="30" value="${esc(c ? c.name : '')}" placeholder="예: 스미스 인클라인 프레스"></label>
<label for="pk-m">주로 쓰는 근육<select id="pk-m" data-f="pkm"><option value="">골라 주세요</option>${MORDER.map(k => `<option value="${k}"${k === m ? ' selected' : ''}>${MUS[k]}</option>`).join('')}</select></label>
<label for="pk-t">타겟<select id="pk-t"${m ? '' : ' disabled'}>${m ? tgOpts(m).replace(/ selected/, '').replace(`value="${(c && c.t) || TDEF[m]}"`, `value="${(c && c.t) || TDEF[m]}" selected`) : '<option value="">근육을 먼저 골라요</option>'}</select></label>
<label for="pk-c">종류<select id="pk-c"><option value="1">복합 운동 (프레스, 스쿼트, 로우 등)</option><option value="0"${c && !isComp(c) ? ' selected' : ''}>고립 운동 (컬, 레이즈 등)</option></select></label>
<label for="pk-eq">도구<select id="pk-eq" data-f="pkeq">${EQS.map(g => `<option${c && c.eq === g ? ' selected' : ''}>${g}</option>`).join('')}</select></label>
<label for="pk-inc">한 번에 올리는 무게 (kg)<input id="pk-inc" inputmode="decimal" value="${c ? fmt(c.inc) : '2.5'}"></label>`;
}
/* what the form says, or the reason it cannot be saved yet */
function cuRead() {
  const v = id => (document.getElementById(id) || {}).value || '', name = v('pk-n').trim().slice(0, 30), m = v('pk-m'), inc = num(v('pk-inc')), t = v('pk-t');
  if (!name) return { err: '운동 이름을 적어 주세요', at: 'pk-n' };
  if (!MUS[m]) return { err: '주로 쓰는 근육을 골라 주세요', at: 'pk-m' };
  if (inc == null || !(inc >= 0 && inc <= 50)) return { err: '한 번에 올리는 무게는 0~50kg이에요', at: 'pk-inc' };
  const o = { name, m, c: v('pk-c') === '1', eq: EQS.includes(v('pk-eq')) ? v('pk-eq') : '바벨', inc }; if (TG[t] && TG[t].m === m) o.t = t; return o;
}
const sameLift = (name, not) => { const q = nrm(name); return LIB.concat(customs()).find(x => x.id !== not && (srcOf(x).n === q || srcOf(x).a.includes(q))); };
function openCustom(id) {
  const c = customs().find(x => x.id === id); if (!c) return; const back = S.pk;
  S.cu = { id, back };
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="cu-x" aria-label="닫기">${I.back}</button><div class="ovt"><b>운동 고치기</b><span>직접 만든 운동</span></div></header>
<div class="wrap pkb"><div class="card pkn cuf">${cuForm(c)}<button class="btn mt" data-a="cu-save">저장</button><div class="row-c"><button class="lk danger" data-a="cu-del">이 운동 삭제</button></div></div><p class="hint">이름과 근육을 바꾸면 지난 기록에도 새 이름과 근육으로 보여요.</p></div>`;
  OV.hidden = false; OV.scrollTop = 0; syncLock();
}
/* back to the list the form was opened from */
function cuBack() { const b = S.cu && S.cu.back; S.cu = null; if (b) { openPicker(b.cb, b.title); Object.assign(S.pk, { q: b.q, g: b.g, t: b.t, st: b.st }); const el = document.getElementById('pk-q'); if (el) el.value = b.q; OV.querySelectorAll('[data-a="pk-g"]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === b.g))); renderPk(); } else closeOv(); }
function openPicker(cb, title, pre) {
  S.pk = { cb, title, q: '', g: (pre && pre.g) || '전체', t: (pre && pre.t) || '' };
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="pk-close" aria-label="닫기">${I.back}</button><div class="ovt"><b>${esc(title || '운동 선택')}</b></div></header>
<div class="wrap pkb"><input id="pk-q" class="search" type="search" placeholder="운동 이름 검색" data-f="pkq" autocomplete="off" aria-label="운동 검색">
<div class="chips mt" role="group" aria-label="부위">${GROUPS.map(g => `<button data-a="pk-g" data-v="${g}" aria-pressed="${g === S.pk.g}">${g}</button>`).join('')}</div>
<div id="pk-tg" class="chips sm" role="group" aria-label="타겟" hidden></div><p id="pk-th" class="hint" hidden></p>
<div id="pk-list" class="pkl"></div>
<details class="card pkn"><summary>목록에 없는 운동 추가</summary>
${cuForm()}
<button class="btn mt" data-a="pk-save">추가하고 선택</button></details></div>`;
  OV.hidden = false; OV.scrollTop = 0; syncLock(); renderPk();
}
const COQ = /유산소|러닝|런닝|달리기|조깅|트레드밀|걷기|사이클|자전거|천국의계단|스텝밀|로잉|일립티컬|줄넘기|수영|cardio|running|treadmill/;
function renderPk() {
  const el = document.getElementById('pk-list'); if (!el || !S.pk) return;
  const q = nrm(S.pk.q), g = S.pk.g;
  const grp = x => x.g && GROUPS.includes(x.g) ? x.g : ({ chest: '가슴', back: '등', fdelt: '어깨', sdelt: '어깨', rdelt: '어깨', triceps: '팔', biceps: '팔', forearm: '팔', quads: '하체', hams: '하체', adduct: '하체', calves: '종아리·복근', abs: '종아리·복근' }[muscleOf(x)]);
  const inG = LIB.concat(customs()).filter(x => g === '전체' || grp(x) === g);
  const own = (TGROUPS.find(([n]) => n === g) || [0, []])[1];
  const tks = g === '전체' ? [] : TGKEYS.filter(k => inG.some(x => exT(x.id) === k || (own.includes(k) && mainsOf(x.id).includes(k)))).sort((a, b) => (own.includes(b) - own.includes(a)) || TGKEYS.indexOf(a) - TGKEYS.indexOf(b));
  if (!tks.includes(S.pk.t)) S.pk.t = '';
  const tb = document.getElementById('pk-tg'), th = document.getElementById('pk-th'), tg = TG[S.pk.t];
  if (tb) { tb.hidden = tks.length < 2; tb.innerHTML = tks.length < 2 ? '' : [['', '전체']].concat(tks.map(k => [k, TG[k].s])).map(([k, l]) => `<button data-a="pk-t" data-v="${k}" aria-pressed="${S.pk.t === k}">${l}${k && TG[k].ev === 'w' ? ' <small>근거 약함</small>' : ''}</button>`).join(''); }
  if (th) { th.hidden = !tg; th.innerHTML = tg ? `${evTag(tg.ev)} ${esc(tg.d)}` : ''; }
  const fit = x => !S.pk.t || mainsOf(x.id).includes(S.pk.t); let list = inG.filter(fit), wide = false;
  if (q) {
    const rank = L => L.map((x, n) => ({ x, n, k: pkScore(x, q) })).filter(o => o.k).sort((a, b) => b.k - a.k || a.n - b.n).map(o => o.x);
    list = rank(list); if (!list.length && (g !== '전체' || S.pk.t)) { list = rank(LIB.concat(customs())); wide = list.length > 0; }          // not under this part: look everywhere
  }
  const cu = x => String(x.id).startsWith('c_');
  el.innerHTML = (wide ? '<p class="hint">이 부위에는 없어서 전체에서 찾았어요</p>' : '') + (list.length ? list.map(x => `${cu(x) ? '<div class="pkr">' : ''}<button class="pki" data-a="pk-pick" data-id="${esc(x.id)}">${thumb(x.id, 'sm')}<span class="pn"><b>${esc(x.name)}</b><span>${esc((S.pk.t && VAR[x.id] && mainsOf(x.id).includes(S.pk.t) ? tzLab({ e: x.id, tz: S.pk.t }) : (ms => ms.length ? tgLab(ms[0]) + (ms.length > 1 ? ` 외 ${ms.length - 1}개` : '') : '')(mainsOf(x.id))) || MUS[muscleOf(x)] || '')} · ${esc(x.eq || '')}${cu(x) ? ' · 직접 만듦' : ''}</span></span></button>${cu(x) ? `<button class="ib" data-a="cu-edit" data-id="${esc(x.id)}" aria-label="${esc(x.name)} 고치기">${I.edit}</button></div>` : ''}`).join('') : COQ.test(q) ? '<p class="empty-t">유산소는 세트 대신 시간으로 따로 적어요.</p><button class="btn sub" data-a="co-new">유산소 기록</button>' : '<p class="empty-t">찾는 운동이 없어요. 아래에서 직접 추가할 수 있어요.</p>');
  const pn = document.getElementById('pk-n'); if (pn && !pn.dataset.own) pn.value = list.length ? '' : S.pk.q.trim().slice(0, 30);
}

/* a number box selects what is in it when it is tapped, so typing replaces the number instead of being added to its end */
document.addEventListener('focusin', e => {
  const t = e.target; if (!t || !t.matches || !t.matches('input[inputmode="decimal"],input[inputmode="numeric"]')) return;
  const all = () => { if (document.activeElement !== t) return; try { t.setSelectionRange(0, t.value.length); } catch (err) { try { t.select(); } catch (e2) { /* not a text box */ } } };
  all(); setTimeout(all, 0); setTimeout(all, 60);          // iPhone puts the cursor down after the tap
});
/* numbers that are probably a slip of the finger are asked about once; only the outer limits are refused. App rules. */
const WMAX = 1000, RMAX = 300, TMAX = 3600, ODD0 = { 바벨: 250, 덤벨: 60, 머신: 400, 케이블: 150, 맨몸: 80 };
function oddW(e, w, ref) {
  const a = Math.abs(w || 0), b = Math.abs(ref || 0);
  if (b > 0) return (a >= b * 1.5 && a - b >= 10) || (a > 0 && b >= 20 && a * 3 <= b);
  return a > (ODD0[(exInfo(e) || {}).eq] || 400);
}
const oddR = (e, r, tr) => isT(e) ? r > 600 : r > 50 || (tr > 0 && r > tr * 2 + 5);
const overMax = (e, w, r) => Math.abs(w || 0) > WMAX ? `무게는 ${inU(e, `${fmt(toU(e, WMAX))}kg`)}까지 적을 수 있어요` : r > (isT(e) ? TMAX : RMAX) ? (isT(e) ? '시간은 3,600초까지 적을 수 있어요' : `횟수는 ${RMAX}회까지 적을 수 있어요`) : '';
/* the set about to be checked, against last time's top weight (or the planned one) and today's confirmed ones */
function oddSet(x, s) {
  const e = x.e, w = wTake(e, s.w) || 0, w2 = x.sep && s.t !== 'W' ? wTake(e, s.w2) || 0 : w, r = num(s.r) || 0, r2 = x.uni && s.t !== 'W' ? num(s.r2) || 0 : r, hi = Math.max(w, w2), top = Math.max(r, r2);
  const out = overMax(e, isAs(e) ? w : hi, top); if (out) return { stop: out };
  if (s.t === 'W') return hi > 0 && x.pw > 0 && hi >= x.pw * 2 && hi - x.pw >= 20 ? { k: 'w', t: `웜업이 ${wStrE(e, hi)}인가요?`, s: `본세트 무게는 ${wStrE(e, x.pw)}예요.` } : null;
  const ref = x.ref ? x.ref.w : x.pw, base = Math.abs(x.okw || 0) > Math.abs(ref || 0) ? x.okw : ref;
  if (x.okw !== hi && !(x.cal && hi < (ref || 0) * 3) && oddW(e, hi, base)) return { k: 'w', w: hi, t: `${wStrE(e, hi)}, 맞나요?`, s: x.ref ? `지난번에는 ${wStrE(e, x.ref.w)}였어요.` : x.pw ? `정해 둔 무게는 ${wStrE(e, x.pw)}예요.` : '이 운동으로는 아주 무거운 무게예요.' };
  if (!(top <= (x.okr || 0)) && oddR(e, top, +s.tr || 0)) return { k: 'r', r: top, t: `${top}${ru(e)}, 맞나요?`, s: +s.tr ? `목표는 ${s.tr}${ru(e)}예요.` : '' };
  return null;
}
/* ---------- actions ---------- */
const item = k => { const [d, x] = String(k).split(':').map(Number); return S.plan && S.plan.days[d] ? S.plan.days[d].ex[x] : null; };
const notReady = () => store.mode === 'db' && !store.ready;
const editRender = () => { savePlan(); if (!ED.hidden) renderEd(); else renderMain(); };
const renum = () => S.plan.days.forEach((x, i) => { const n = String(x.name || '').trim(); if (!n || /^Day \d+$/.test(n)) x.name = `Day ${i + 1}`; });
function assignWd(k, di) {
  S.plan.days.forEach(x => { x.wd = (x.wd || []).filter(i => i !== k); });
  if (di >= 0 && S.plan.days[di]) { const d = S.plan.days[di]; d.wd = d.wd.concat([k]).sort((a, c) => a - c); }
}
const ACT = {
  tab: b => { S.tab = b.dataset.v; S.open = null; renderMain(); window.scrollTo(0, 0); },
  'plan-new': () => { if (notReady()) return toast('불러오는 중이에요. 잠시 후 다시 눌러 주세요'); S.plan = newPlan(); savePlan(true); S.tab = 'plan'; renderMain(); openEd(0); },
  start: async b => {
    if (notReady()) return toast('불러오는 중이에요. 잠시 후 다시 눌러 주세요');
    if (S.active) {
      const r = await dialog({ title: '진행 중인 운동이 있어요', text: S.active.day, acts: [{ v: 'go', label: '이어서 하기' }, { v: 'new', label: '버리고 새로 시작', cls: 'ghost danger' }, { v: 'no', label: '취소', cls: 'ghost' }] });
      if (r.v === 'go') return openWorkout();
      if (r.v !== 'new') return;
    }
    startWorkout(+b.dataset.d);
  },
  resume: () => openWorkout(),
  dsel: b => { S.sel = b.dataset.v; renderMain(); },
  golog: b => { S.tab = 'log'; S.open = b.dataset.id; renderMain(); window.scrollTo(0, 0); },
  hs: b => { S.open = S.open === b.dataset.id ? null : b.dataset.id; renderMain(); },
  'hs-edit': b => openHsEdit(b.dataset.id),
  'hed-x': async () => {
    const E = S.hed; if (E && hedKey(E) !== E.k0) { const r = await dialog({ title: '고친 내용을 버릴까요?', acts: [{ v: 'ok', label: '버리기', cls: 'danger' }, { v: 'no', label: '계속 고치기', cls: 'ghost' }] }); if (r.v !== 'ok' || S.hed !== E) return; }
    S.hed = null; closeOv();
  },
  'hed-add': () => { const E = S.hed; if (!E) return; const st = OV.scrollTop; openPicker((id, tz) => { if (S.hed !== E) return; const d = S.plan && S.plan.days.find(q => q.id === E.dayId), it = (d && d.ex.find(q => q.e === id && !E.ex.some(x => x.iid === q.id))) || newItem(id), x = pastEx(tz ? Object.assign({}, it, { tz }) : it, E.date, E.dayId); delete x.c; E.ex.push(x); renderHsEdit(); OV.scrollTop = OV.scrollHeight; }, '빠뜨린 운동 추가'); S.pk.st = st; },
  'hs-new': b => openHsNew(b.dataset.v),
  share: b => openShare(b.dataset.id),
  'shr-x': () => shrClose(),
  'shr-hide': () => { const q = S.shr; if (!q) return; const back = q.back; q.hide = !q.hide; openShare(q.id).then(() => { }); if (S.shr) S.shr.back = back; },
  'shr-go': async () => { const f = S.shr && S.shr.file; if (!f) return; const r = await giveFile(f); if (r === 'fail') toast('여기서는 바로 저장할 수 없어요. 이미지를 길게 눌러 저장해요'); else if (r === 'down') toast('이미지를 내려받았어요'); },
  'cal-m': b => { const M = S.calM || ymd().slice(0, 7), [y, m] = M.split('-').map(Number), d = new Date(y, m - 1 + +b.dataset.v, 1), k = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; if (k > ymd().slice(0, 7)) return; S.calM = k; S.calD = null; renderMain(); },
  'cal-d': b => { S.calD = S.calD === b.dataset.v ? null : b.dataset.v; S.open = null; renderMain(); },
  'co-new': b => openCo(null, b.dataset.v),
  'co-open': b => { const c = S.cardio.find(q => q.id === b.dataset.id); if (c) openCo(c); },
  'co-x': () => { S.co = null; closeOv(); },
  'co-t': b => { if (!S.co) return; S.co.t = b.dataset.v; OV.querySelectorAll('[data-a="co-t"]').forEach(q => q.setAttribute('aria-pressed', String(q === b))); },
  'co-save': () => saveCo(),
  'co-del': () => { const u = S.co, c = u && S.cardio.find(q => q.id === u.id); if (!c) return; const k = 'co-' + c.date.slice(0, 7), copy = clone(c); coPut(k, c.id, null); S.co = null; closeOv(); renderMain(); toast('유산소 기록을 지웠어요', () => coPut(k, copy.id, copy)); },
  'hed-save': () => saveHsEdit(),
  'hed-sdel': b => { const x = S.hed && S.hed.ex[+b.dataset.i]; if (!x) return; x.sets.splice(+b.dataset.j, 1); if (!x.sets.length) S.hed.ex.splice(+b.dataset.i, 1); renderHsEdit(); },
  'hed-ddel': b => { const x = S.hed && S.hed.ex[+b.dataset.i], t = x && x.sets[+b.dataset.j]; if (!t || !t.d) return; t.d.splice(+b.dataset.k, 1); if (!t.d.length) { delete t.d; delete t.u; } renderHsEdit(); },
  'hed-xdel': b => { if (!S.hed) return; S.hed.ex.splice(+b.dataset.i, 1); renderHsEdit(); },
  'hed-sadd': b => { const x = S.hed && S.hed.ex[+b.dataset.i]; if (!x) return; const l = [...x.sets].reverse().find(t => t.t !== 'W') || x.sets[x.sets.length - 1] || { w: 0, r: 10 }; x.sets.push(Object.assign({ t: 'N', w: l.w, r: l.r }, Array.isArray(l.lr) ? { lr: l.lr.slice() } : {}, Array.isArray(l.ws) ? { ws: l.ws.slice() } : {})); renderHsEdit(); },
  'hs-del': b => {
    const id = b.dataset.id, q = S.sessions.find(x => x.id === id), s = q && rawSess(id, q.date); if (!s) return;
    const key = 'log-' + s.date.slice(0, 7), copy = clone(s);
    put(key, cur => { const l = ((cur && cur.s) || []).filter(x => x.id !== id); return l.length ? { s: l } : null; });
    toast('기록을 삭제했어요', () => put(key, cur => ({ s: ((cur && cur.s) || []).filter(x => x.id !== id).concat([copy]) })));
  },
  pex: b => { S.pex = b.dataset.v; renderMain(); },
  pm: b => { S.pm = b.dataset.v === 'w' ? 'w' : 'e'; renderMain(); },
  pv: b => { S.pv = b.dataset.v === 'e' ? 'e' : 'b'; lsSet('nb-pv', S.pv); renderMain(); },
  'tg-more': () => { S.tgOpen = !S.tgOpen; renderMain(); },
  'tile-set': async b => {
    const k = +b.dataset.v, days = S.plan.days, cur = days.findIndex(d => (d.wd || []).includes(k));
    const acts = days.map((d, i) => ({ v: 'd' + i, label: `Day ${i + 1}${dName(d, i) ? ' · ' + dName(d, i) : exSummary(d) ? ' · ' + exSummary(d) : ''}`, cls: 'pick', on: i === cur }));
    acts.push({ v: 'rest', label: '휴식', cls: 'pick', on: cur < 0 });
    const r = await dialog({ title: `${WDN[k]}요일`, text: '이 요일에 할 운동을 고르세요.', acts });
    if (r.v === 'rest') assignWd(k, -1); else if (/^d\d+$/.test(r.v)) assignWd(k, +r.v.slice(1)); else return;
    editRender();
  },
  'day-add': () => { S.plan.days.push(newDay(S.plan.days.length + 1)); savePlan(); renderMain(); openEd(S.plan.days.length - 1); },
  'day-open': b => openEd(+b.dataset.d),
  'ed-close': () => closeEd(),
  'day-menu': async b => {
    const di = +b.dataset.d, days = S.plan.days, d = days[di]; if (!d) return;
    const acts = [];
    if (di > 0) acts.push({ v: 'up', label: '앞으로 옮기기', cls: 'ghost' });
    if (di < days.length - 1) acts.push({ v: 'down', label: '뒤로 옮기기', cls: 'ghost' });
    acts.push({ v: 'dup', label: '복제', cls: 'ghost' }, { v: 'del', label: '삭제', cls: 'ghost danger' }, { v: 'no', label: '닫기', cls: 'ghost' });
    const r = await dialog({ title: `Day ${di + 1}${dName(d, di) ? ' · ' + dName(d, di) : ''}`, acts });
    if (r.v === 'up' || r.v === 'down') {
      const j = r.v === 'up' ? di - 1 : di + 1; days[di] = days[j]; days[j] = d; renum(); S.peOpen = null;
      if (S.edDay === di) S.edDay = j;
      editRender();
    } else if (r.v === 'dup') {
      const c = clone(d); c.id = uid(); c.name = dName(d, di) ? d.name + ' 복사' : ''; c.wd = []; c.ex.forEach(x => { x.id = uid(); }); days.splice(di + 1, 0, c); renum(); savePlan();
      if (!ED.hidden) openEd(di + 1); else renderMain();
    } else if (r.v === 'del') {
      if (days.length < 2) return toast('운동하는 날은 하나 이상 있어야 해요');
      days.splice(di, 1); renum(); savePlan();
      if (!ED.hidden) closeEd(); else renderMain();
      toast(`Day ${di + 1}을 삭제했어요`, () => { S.plan.days.splice(di, 0, d); renum(); editRender(); });
    }
  },
  'pe-open': b => { S.peOpen = S.peOpen === b.dataset.k ? null : b.dataset.k; clearWEdit(); renderEd(); },
  'rt-open': () => openRoutines(),
  'rt-use': b => useRoutine(+b.dataset.v),
  'rt-copy': () => { const p = S.plan; if (!p) return; p.alt = (Array.isArray(p.alt) ? p.alt : []).concat([{ id: uid(), name: `${rName(p)} 복사`.slice(0, 24), days: clone(p.days), at: Date.now() }]); savePlan(); openRoutines(); toast('지금 루틴을 복사해 목록에 넣었어요'); },
  'rt-new': () => { const p = S.plan; if (!p) return; if (S.active) return toast('운동 중에는 루틴을 바꿀 수 없어요. 운동을 마치고 바꿔 주세요'); p.alt = (Array.isArray(p.alt) ? p.alt : []).concat([{ id: uid(), name: '새 루틴', days: [newDay(1)], at: Date.now() }]); useRoutine(p.alt.length - 1, true); closeOv(); S.tab = 'plan'; renderMain(); toast('빈 루틴을 만들었어요. 이름과 운동하는 날을 정해 주세요'); },
  'rt-del': async b => {
    const p = S.plan, i = +b.dataset.v, r = p && Array.isArray(p.alt) ? p.alt[i] : null; if (!r) return;
    const ok = await dialog({ title: `${r.name || '이 루틴'} 삭제`, text: '루틴만 지워요. 운동 기록은 남아요.', acts: [{ v: 'del', label: '삭제', cls: 'danger' }, { v: 'no', label: '취소', cls: 'ghost' }] });
    if (ok.v !== 'del') return openRoutines();
    p.alt.splice(i, 1); savePlan(); openRoutines();
    toast('루틴을 지웠어요', () => { p.alt.splice(i, 0, r); savePlan(); if (!OV.hidden && OV.querySelector('.rts')) openRoutines(); });
  },
  'pe-ss': b => {
    const k = b.dataset.k, it = item(k), [d, xi] = k.split(':').map(Number), day = S.plan && S.plan.days[d], nx = day && day.ex[xi + 1]; if (!it || !nx) return;
    if (it.ss) { delete it.ss; editRender(); return toast('슈퍼세트를 풀었어요'); }
    if (ssFull(day.ex, xi)) return toast('슈퍼세트는 세 운동까지 묶을 수 있어요');
    it.ss = 1; editRender();
    const m1 = muscleOf(exInfo(it.e)), m2 = muscleOf(exInfo(nx.e));
    toast(m1 && m1 === m2 ? '같은 근육끼리 묶으면 운동량이 줄었어요. 가슴·등처럼 반대 근육을 묶는 게 좋아요' : '묶었어요. 번갈아 하고 둘 다 끝나면 쉬어요');
  },
  'pe-uni': b => { const it = item(b.dataset.k); if (!it || !uniOk(it.e)) return; it.uni = uniOf(it) ? 0 : 1; if (!it.uni) unSep(it); clearWEdit(); editRender(); },
  'pe-sep': b => {
    const k = b.dataset.k, it = item(k), on = b.dataset.v === '1'; if (!it || !uniOf(it) || sepOf(it) === on) return;
    if (on) { it.sep = 1; toast('왼쪽·오른쪽 무게와 횟수를 따로 정해요. 쪽마다 자기 기록대로 늘어요'); }
    else { unSep(it); it.sep = 0; toast('양쪽을 같은 무게로 해요. 약한 쪽 횟수로 늘려요'); }
    clearWEdit(); editRender();
  },
  'pe-fold': b => { const it = item(b.dataset.k), v = b.dataset.v; if (!it || (v !== 'tz' && v !== 'inc')) return; S.peFold = S.peFold || new Set(); const key = it.id + ':' + v; if (S.peFold.has(key)) S.peFold.delete(key); else S.peFold.add(key); renderEd(); },
  'pe-tz': b => {
    const it = item(b.dataset.k), v = b.dataset.v; if (!it || !VAR[it.e] || !VAR[it.e].some(o => o.t === v)) return;
    const was = tzOf(it); if (tzOk(it.e, v)) it.tz = v; else delete it.tz; if (tzOf(it) === was) return;
    editRender(); toast(`${TG[v].n} 타겟으로 바꿨어요. 자세가 달라서 무게 기록은 타겟마다 따로 이어가요`);
  },
  'pe-step': b => {
    const k = b.dataset.k, it = item(k); if (!it) return;
    const u = uOf(it.e), O = GOPTS[u], t = target(it, false, dayIdOf(k)), nw = t.sets.find(x => x.t === 'N'), cur = gU(it.e, gOf(it.e, nw ? nw.w : null));
    const i = O.reduce((a, x, n) => Math.abs(x - cur) < Math.abs(O[a] - cur) ? n : a, 0), v = O[Math.max(0, Math.min(O.length - 1, i + +b.dataset.v))];
    setEqx(it.e, { u, g: v }); editRender();
  },
  'pe-gauto': b => { const it = item(b.dataset.k); if (!it) return; setEqx(it.e, { g: null }); editRender(); },
  'pe-unit': b => { const it = item(b.dataset.k); if (it) applyUnit(it.e, b.dataset.v); },
  'unit-ask': b => unitDlg(b.dataset.e),
  'unit-set': b => applyUnit(b.dataset.e, b.dataset.v),
  'pe-kind': b => {
    const k = b.dataset.k, it = item(k), j = +b.dataset.j, v = b.dataset.v; if (!it || !['', 'a', 'd'].includes(v)) return;
    const ns = target(it, false, dayIdOf(k)).sets.filter(s => s.t === 'N'), st = ns[j]; if (!st) return;
    const R = rndOf(it, ns.length), g = R[j]; if ((g ? g.k : '') === v) return;
    const prev = clone(R);
    if (!v) R[j] = null;
    else {   // a new kind starts over with as many rounds as before, its kg stepping the new way
      const ng = { k: v, q: [] }, n = g ? g.q.length : 1;
      for (let q = 0; q < n; q++) { const o = nextOff(ng, st.w, stepOf(it), !!it.bw); if (o === undefined) break; ng.q.push({ o, r: g && g.q[q] ? g.q[q].r : null }); }
      if (!ng.q.length) ng.q.push({ o: null, r: null });
      R[j] = ng;
    }
    it.rnd = R; editRender();
    if (!v) toast(`${j + 1}세트를 기본으로 바꿨어요`, () => { const z = item(k); if (z) { z.rnd = prev; editRender(); } });
  },
  'pe-radd': b => {
    const k = b.dataset.k, it = item(k), j = +b.dataset.j; if (!it) return;
    const ns = target(it, false, dayIdOf(k)).sets.filter(s => s.t === 'N'), R = rndOf(it, ns.length), g = R[j]; if (!g || !ns[j]) return;
    if (g.q.length >= DROP_MAX) return toast(`한 세트에 ${DROP_MAX}번까지예요`);
    const o = nextOff(g, ns[j].w, stepOf(it), !!it.bw); if (o === undefined) return toast(it.bw ? '맨몸보다 더 내릴 수 없어요' : '더 내릴 무게가 없어요');
    g.q.push({ o, r: g.q[g.q.length - 1].r }); it.rnd = R; editRender();
  },
  'pe-rdel': b => {
    const k = b.dataset.k, it = item(k), j = +b.dataset.j, n = +b.dataset.n; if (!it) return;
    const R = rndOf(it, nWork(it)), g = R[j]; if (!g || !g.q[n]) return;
    const prev = clone(R), lab = RKN[g.k];
    g.q.splice(n, 1); if (!g.q.length) R[j] = null;
    it.rnd = R; editRender();
    toast(R[j] ? `${lab} ${n + 1}${['', '을', '를', '을', '를'][n + 1]} 뺐어요` : `${j + 1}세트를 기본으로 바꿨어요`, () => { const z = item(k); if (z) { z.rnd = prev; editRender(); } });
  },
  'pe-sadd': b => {
    const k = b.dataset.k, it = item(k); if (!it) return;
    if (it.mode !== 'each' && b.dataset.v !== 'W') { it.sets = Math.min(20, (+it.sets || 0) + 1); clearWEdit(); editRender(); return; }
    toEach(it, dayIdOf(k));
    const l = it.list || (it.list = []), t = target(it, false, dayIdOf(k)), tn = t.sets.filter(x => x.t === 'N');
    const lastN = [...l].reverse().find(x => x.t !== 'W'), lastW = [...l].reverse().find(x => x.t === 'W'), wN = tn.length ? tn[tn.length - 1].w : null;
    if (b.dataset.v === 'W' && !lastW && !isAs(it.e)) {
      const comp = isComp(exInfo(it.e)), R = comp ? [[0.4, 6], [0.8, 6]] : [[0.5, 10]], f = tn[0] ? num(tn[0].w) : null;
      R.slice().reverse().forEach(([pc, r]) => l.unshift({ t: 'W', w: f > 0 ? wuW(it.e, f * pc) : f === 0 ? 0 : '', r }));
      it.wu = 1; clearWEdit(); editRender();
      return toast(comp ? '본세트 무게의 40%·80%로 웜업 2세트를 넣었어요. 본세트 무게가 바뀌면 같이 바뀌어요' : '본세트 무게의 50%로 웜업 1세트를 넣었어요');
    }
    if (b.dataset.v === 'W') {
      const f = tn[0] && num(tn[0].w), w = lastW ? lastW.w : f > 0 ? rnd(f * 0.5, stepOf(it) || 2.5) : '';
      l.push({ t: 'W', w, r: lastW ? +lastW.r || 10 : (lastN ? +lastN.r || 10 : 10) });
      l.sort((a, c) => (a.t === 'W' ? 0 : 1) - (c.t === 'W' ? 0 : 1));
      delete it.wu;
    } else { const r = lastN ? +lastN.r || 10 : +it.reps || 10; l.push(Object.assign({ t: 'N', w: wN == null ? '' : wN, r }, sepOf(it) ? { w2: lastN && lastN.w2 != null ? lastN.w2 : wN == null ? '' : wN, r2: lastN && lastN.r2 != null ? +lastN.r2 || r : r } : {})); }
    clearWEdit(); editRender();
  },
  'pe-sdel': b => {
    const it = item(b.dataset.k), j = +b.dataset.j; if (!it) return;
    if (it.mode !== 'each') { if ((+it.sets || 1) < 2) return; const R = rndOf(it, nWork(it)); R.splice(j, 1); it.rnd = R; it.sets--; clearWEdit(); editRender(); return; }
    if ((it.list || []).length < 2 || !it.list[j]) return;
    if (it.list[j].t !== 'W') { const R = rndOf(it, nWork(it)); R.splice(it.list.slice(0, j).filter(x => x.t !== 'W').length, 1); it.rnd = R; }
    it.list.splice(j, 1); editRender();
  },
  'pe-mv': b => { const [d, x] = b.dataset.k.split(':').map(Number), l = S.plan.days[d].ex, y = x + +b.dataset.v; if (y < 0 || y >= l.length) return; for (const z of [l[x - 1], l[x], l[y - 1], l[y]]) if (z) delete z.ss; const t = l[x]; l[x] = l[y]; l[y] = t; S.peOpen = d + ':' + y; editRender(); },
  'pe-del': b => {
    const [d, x] = b.dataset.k.split(':').map(Number), prv = S.plan.days[d].ex[x - 1], had = prv && prv.ss, it = S.plan.days[d].ex.splice(x, 1)[0]; if (prv) delete prv.ss;
    S.peOpen = null; editRender();
    toast(`${exName(it.e)}${eul(exName(it.e))} 뺐어요`, () => { S.plan.days[d].ex.splice(x, 0, it); if (prv && had) prv.ss = 1; editRender(); });
  },
  'pe-add': b => { const d = +b.dataset.d; openPicker((id, tz) => { const it = newItem(id); if (tz) it.tz = tz; S.plan.days[d].ex.push(it); S.peOpen = d + ':' + (S.plan.days[d].ex.length - 1); editRender(); sideNote(id); }, `Day ${d + 1}에 운동 추가`); },
  'opt-cycle': async () => {
    const p = S.plan, opts = [[0, '넣지 않음'], [4, '3주 운동 + 1주 가볍게'], [6, '5주 운동 + 1주 가볍게'], [8, '7주 운동 + 1주 가볍게']];
    const r = await dialog({ title: '가볍게 하는 주 (디로딩)', text: '디로딩은 피로를 풀려고 일부러 가볍게 하는 주예요. 그 주에는 무게는 그대로 두고 본세트를 절반만 해요. 근거가 적어서 기본은 꺼져 있어요.', acts: opts.map(([v, l]) => ({ v: 'c' + v, label: l, cls: 'pick', on: (+p.deload || 0) === v })) });
    if (!/^c\d+$/.test(r.v)) return;
    const v = +r.v.slice(1);
    if (v !== (+p.deload || 0)) { p.deload = v; p.cyc = ymd(mondayOf(new Date())); }
    editRender();
  },
  ptog: b => { const k = b.dataset.v, p = S.plan; if (k === 'sound') p.sound = p.sound === false; else p[k] = !p[k]; editRender(); },
  rules: () => openRules(),
  'opt-goal': () => openGoal(),
  'goal-all': b => {
    const p = S.plan, v = +b.dataset.v; if (!p || !HYPS.includes(v)) return;
    const before = clone(p.days), ph = p.hyp, pg = p.goal, n = applyHyp(p, v);
    if (!n && ph === v) return;
    savePlan(); openGoal(); renderMain();
    toast(`운동 목적: ${hypName(v)}${n ? ` · 운동 ${n}개 변경` : ''}`, () => { const q = S.plan; if (!q) return; q.days = before; if (ph != null) q.hyp = ph; else delete q.hyp; if (pg) q.goal = pg; savePlan(); if (!OV.hidden && OV.querySelector('.gbar,.grow')) openGoal(); renderMain(); });
  },
  data: () => openData(),
  'ov-close': () => closeOv(),
  'wo-min': () => closeWorkout(),
  'wo-pause': () => pauseWO(),
  'wo-resume': () => resumeWO(),
  'wo-finish': async () => {
    const a = S.active; if (!a) return;
    if (notReady()) return toast('기록을 불러오는 중이에요. 잠시 후 다시 눌러 주세요');
    const c = counts();
    if (!c.dn) {
      const r = await dialog({ title: '완료한 세트가 없어요', text: '세트 오른쪽 체크를 눌러야 기록돼요.', acts: [{ v: 'ok', label: '계속 운동하기' }, { v: 'del', label: '운동 버리기', cls: 'ghost danger' }] });
      if (r.v === 'del') discard();
      return;
    }
    const pd = sum(a.ex.map(x => sum(x.sets.filter(s => s.done).map(s => (s.d || []).filter(q => !q.done).length))));
    if (c.tot > c.dn || pd) {
      const r = await dialog({ title: c.tot > c.dn ? `체크 안 한 세트가 ${c.tot - c.dn}개 있어요` : `체크 안 한 드롭·어센딩이 ${pd}개 있어요`, text: c.tot > c.dn ? '체크한 세트만 저장하고 끝낼까요?' : '체크한 것만 저장하고 끝낼까요?', acts: [{ v: 'ok', label: '저장하고 끝내기' }, { v: 'no', label: '계속 운동하기', cls: 'ghost' }] });
      if (r.v !== 'ok') return;
    }
    finish();
  },
  'wo-discard': async () => {
    const r = await dialog({ title: '운동을 버릴까요?', text: '이번 운동에서 기록한 세트는 저장되지 않아요.', acts: [{ v: 'ok', label: '버리기', cls: 'danger' }, { v: 'no', label: '취소', cls: 'ghost' }] });
    if (r.v === 'ok') discard();
  },
  'set-chk': async b => {
    const i = +b.dataset.i, j = +b.dataset.j, a = S.active, x = a.ex[i], s = x.sets[j];
    if (!s.done) {
      if (num(s.w) == null) { toast(isAs(x.e) ? '보조 무게를 입력해 주세요 (보조 없으면 0)' : x.bw ? '추가 무게를 입력해 주세요 (없으면 0)' : '무게를 입력해 주세요 (맨몸이면 0)'); const el = document.getElementById(`w_${x.id}_${j}`); if (el) el.focus(); return; }
      if (!(num(s.r) > 0)) { toast(isT(x.e) ? '버틴 시간(초)을 입력해 주세요' : x.uni && s.t !== 'W' ? '왼쪽 횟수를 입력해 주세요' : '횟수를 입력해 주세요'); const el = document.getElementById(`r_${x.id}_${j}`); if (el) el.focus(); return; }
      if (x.sep && s.t !== 'W' && num(s.w2) == null) { toast('오른쪽 무게를 입력해 주세요'); const el = document.getElementById(`w2_${x.id}_${j}`); if (el) el.focus(); return; }
      if (x.uni && s.t !== 'W' && !(num(s.r2) > 0)) { toast('오른쪽 횟수를 입력해 주세요'); const el = document.getElementById(`r2_${x.id}_${j}`); if (el) el.focus(); return; }
      if (S.sw && S.sw.i === i && S.sw.j === j) swStop(true);
      const q = oddSet(x, s);
      if (q) {
        const fix = () => { const el = document.getElementById(`${q.k === 'r' ? 'r' : 'w'}_${x.id}_${j}`); if (el) el.focus(); };
        if (q.stop) { toast(q.stop); return fix(); }
        const r = await dialog({ title: q.t, text: q.s, acts: [{ v: 'ok', label: '맞아요' }, { v: 'no', label: '고칠게요', cls: 'ghost' }] });
        if (S.active !== a || a.ex[i] !== x || x.sets[j] !== s || s.done) return;
        if (r.v !== 'ok') return fix();
        if (q.k === 'w' && q.w != null) x.okw = q.w; if (q.k === 'r') x.okr = q.r;
        const again = oddSet(x, s); if (again && again.k !== q.k) return ACT['set-chk'](b);          // the reps may need a look too
      }
    }
    s.done = !s.done;
    const row = document.getElementById(`s_${i}_${j}`), btn = document.querySelector(`#wo [data-a="set-chk"][data-i="${i}"][data-j="${j}"]`); if (row) row.classList.toggle('done', s.done);
    if (btn) btn.setAttribute('aria-pressed', String(s.done));
    updCnt(); updMeter(i); saveActive(); S.nowI = i; markNow(); updPlate(i);
    rirAsk(i, j, isCoach() && s.done && s.t !== 'W' && !isT(x.e));
    if (s.done) { if (dropsLeft(s)) dropPrompt(x, j); else afterSet(x, j); seeAbove(); }
    else if (S.rest && S.rest.drop && S.rest.drop.xid === x.id && S.rest.drop.j === j) stopRest();
  },
  'drop-chk': b => {
    const i = +b.dataset.i, j = +b.dataset.j, k = +b.dataset.k, x = S.active.ex[i], s = x && x.sets[j], q = s && s.d && s.d[k]; if (!q) return;
    if (!q.done) {
      if (num(q.w) == null) { toast('무게를 입력해 주세요'); const el = document.getElementById(`dw_${x.id}_${j}_${k}`); if (el) el.focus(); return; }
      if (!(num(q.r) > 0)) { toast('이어서 한 횟수를 입력해 주세요'); const el = document.getElementById(`dr_${x.id}_${j}_${k}`); if (el) el.focus(); return; }
      { const o = overMax(x.e, wTake(x.e, q.w), num(q.r)); if (o) return toast(o); }
    }
    q.done = !q.done;
    const row = document.getElementById(`d_${i}_${j}_${k}`); if (row) row.classList.toggle('done', q.done);
    b.setAttribute('aria-pressed', String(q.done));
    updMeter(i); saveActive(); S.nowI = i; markNow();
    if (q.done && s.done) { if (dropsLeft(s)) dropPrompt(x, j); else afterSet(x, j, s.u ? 'a' : 'd'); seeAbove(); }
  },
  'rnd-inc': b => { const a = S.active, x = a && a.ex[+b.dataset.i], s = x && x.sets[+b.dataset.j]; if (s && s.d && s.d.length) applyKind(a, x, +b.dataset.j, s.u ? 'a' : 'd'); },
  'rnd-dec': b => { const a = S.active, x = a && a.ex[+b.dataset.i]; if (x) applyKind(a, x, +b.dataset.j, '-'); },
  'fx-menu': b => fxMenu(+b.dataset.i),
  'drop-skip': () => {
    const R = S.rest, a = S.active; if (!R || !R.drop || !a) return;
    const x = a.ex.find(z => z.id === R.drop.xid), j = R.drop.j, s = x && x.sets[j];
    S.rest = null;
    if (!s) { renderRest(); return; }
    s.d = (s.d || []).filter(q => q.done); if (!s.d.length) delete s.d;
    saveActive(); rerenderWO(); startRest(x, j);
  },
  rir: b => {
    const i = +b.dataset.i, j = +b.dataset.j, v = +b.dataset.v, x = S.active && S.active.ex[i], s = x && x.sets[j]; if (!s || !(v >= 0 && v <= 4)) return;
    s.rir = v; saveActive(); rirAsk(i, j, false);
    const c = document.querySelector(`#wo [data-a="set-chk"][data-i="${i}"][data-j="${j}"]`); if (c) { const o = c.querySelector('.rb'); if (o) o.remove(); c.insertAdjacentHTML('beforeend', `<i class="rb" aria-label="RIR ${v >= 4 ? '4 이상' : v}">${v >= 4 ? '4+' : v}</i>`); }
    const say = rirSay(S.active, x, j, v); if (say) { saveActive(); toast(say); }
    if (S.goNext) seeNext();
  },
  'sw-go': b => {
    const i = +b.dataset.i, j = +b.dataset.j, x = S.active && S.active.ex[i], s = x && x.sets[j]; if (!s || s.done) return;
    if (S.sw && S.sw.i === i && S.sw.j === j) return swStop(true);
    if (S.sw) swStop(false);
    stopRest();
    S.sw = { i, j, t0: Date.now(), h: setInterval(() => { const sw = S.sw; if (!sw) return; const el = document.querySelector(`[data-a="sw-go"][data-i="${sw.i}"][data-j="${sw.j}"]`); if (el) el.textContent = Math.floor((Date.now() - sw.t0) / 1000) + '초'; }, 250) };
    b.setAttribute('aria-pressed', 'true'); b.textContent = '0초';
  },
  'set-add': b => {
    const x = S.active.ex[+b.dataset.i], l = x.sets[x.sets.length - 1] || { t: 'N', w: '', r: '10', tr: 10 };
    x.sets.push(Object.assign({ t: 'N', w: l.w, r: l.r, tr: l.tr, done: false }, x.sep ? { w2: l.w2 != null ? l.w2 : l.w, r2: l.r2 != null ? l.r2 : l.r, tr2: l.tr2 } : x.uni ? { r2: l.r2 != null ? l.r2 : l.r } : {})); saveActive(); rerenderWO();
  },
  'set-del': b => {
    const x = S.active.ex[+b.dataset.i], j = x.sets.length - 1, s = x.sets[j], d = tailDrops(x), back = s && s.done && !d ? keepEx(S.active) : null;
    if (d) { d.pop(); if (!d.length) delete s.d; } else if (x.sets.length > 1) x.sets.pop(); else return;
    const was = d && S.rest && S.rest.drop && S.rest.drop.xid === x.id && S.rest.drop.j === j;
    saveActive(); rerenderWO(); if (back) toast('완료한 세트를 지웠어요', back);
    if (was && s.done && !dropsLeft(s)) startRest(x, j);
  },
  'ex-menu': async b => {
    const i = +b.dataset.i, a = S.active, x = a.ex[i];
    const acts = [{ v: 'sim', label: '비슷한 운동 추천', cls: 'ghost' }, { v: 'swap', label: '다른 운동으로 바꾸기', cls: 'ghost' }];
    if (uCan(x.e)) acts.push({ v: 'unit', label: `무게 단위 바꾸기 (지금 ${uOf(x.e)})`, cls: 'ghost' });
    if (i > 0) acts.push({ v: 'up', label: '위로 옮기기', cls: 'ghost' });
    if (i < a.ex.length - 1) acts.push({ v: 'down', label: '아래로 옮기기', cls: 'ghost' });
    if (!isT(x.e) || !x.pn) acts.push({ v: 'pain', label: x.pn ? '아파요 표시 바꾸기' : '아파요', cls: 'ghost' });
    acts.push({ v: 'del', label: '오늘 운동에서 빼기', cls: 'ghost danger' }, { v: 'no', label: '닫기', cls: 'ghost' });
    const r = await dialog({ title: x.name, text: '비슷한 운동 추천은 루틴도 바꿀지 물어봐요. 나머지는 오늘 운동에만 적용돼요.', acts });
    if (r.v === 'unit') return unitDlg(x.e);
    if (r.v === 'sim') return openSimilar({ i });
    if (r.v === 'swap') return openPicker((id, tz) => id === x.e && (tz || '') === (x.tz || '') ? toast('지금 하고 있는 운동이에요') : swapIn(a, x, () => workEx(id, x, tz)), '바꿀 운동');
    if (r.v === 'pain') return painDlg(a, x);
    if (r.v === 'up' || r.v === 'down') { const j = r.v === 'up' ? i - 1 : i + 1, t = a.ex[i]; a.ex[i] = a.ex[j]; a.ex[j] = t; saveActive(); return rerenderWO(); }
    if (r.v !== 'del') return;
    const n = x.sets.filter(s => s.done).length;
    if (n) { const q = await dialog({ title: `완료한 ${n}세트도 같이 빠져요`, text: `${x.name}${eul(x.name)} 빼면 오늘 한 ${n}세트가 기록에 남지 않아요.`, acts: [{ v: 'ok', label: '그래도 빼기', cls: 'danger' }, { v: 'no', label: '취소', cls: 'ghost' }] }); if (q.v !== 'ok') return; }
    if (S.active !== a || !a.ex.includes(x)) return;
    const back = keepEx(a); a.ex.splice(a.ex.indexOf(x), 1); woGroups(a);
    if (S.rest && ((S.rest.drop && S.rest.drop.xid === x.id) || (S.rest.go && S.rest.go.xid === x.id))) S.rest = null;
    saveActive(); rerenderWO(); toast(`${x.name}${eul(x.name)} 뺐어요`, back);
  },
  'wo-add': () => openPicker((id, tz) => { S.active.ex.push(workEx(id, null, tz)); sideNote(id); saveActive(); renderWorkout(); WO.scrollTop = WO.scrollHeight; }, '오늘 운동에 추가'),
  'rest-add': () => { if (!S.rest) return; S.rest.end += 30000; S.rest.dur += 30; beep(Math.max(0, (S.rest.end - Date.now()) / 1000)); renderRest(); },
  'rest-skip': () => { S.goNext = null; stopRest(); },
  'rest-go': () => { if (S.rest && S.rest.go) { S.goNext = S.rest.go.xid; seeNext(); } },
  'sum-close': () => { S.sumS = null; closeOv(); renderMain(); window.scrollTo(0, 0); },
  cond: b => {
    const o = S.sumS, v = b.dataset.v; if (!o || !['e', 'm', 'h'].includes(v)) return;
    const s = o.s, st = OV.scrollTop; s.cond = v;
    const z = S.sessions.find(x => x.id === s.id); if (z) z.cond = v;
    put('log-' + s.date.slice(0, 7), cur => ({ s: ((cur && cur.s) || []).map(x => x.id === s.id ? Object.assign({}, x, { cond: v }) : x) }));
    openSummary(s, o.prs, o.cut); OV.scrollTop = st;
  },
  'cond-dl': () => {
    const p = S.plan; if (!p) return; const was = p.dl1;
    p.dl1 = ymd(new Date(Date.now() + 6 * 864e5)); savePlan();
    if (S.sumS) { const st = OV.scrollTop; openSummary(S.sumS.s, S.sumS.prs, S.sumS.cut); OV.scrollTop = st; }
    toast('7일 동안 세트를 절반만 해요 (디로딩)', () => { const q = S.plan; if (!q) return; if (was) q.dl1 = was; else delete q.dl1; savePlan(); renderMain(); });
  },
  'ix-close': () => { const a = S.active; if (!a) return; a.ix = 1; saveActive(); rerenderWO(); },
  story: () => openStory(),
  'pk-close': () => { if (S.hed) { const st = S.pk && S.pk.st; S.pk = null; renderHsEdit(); OV.scrollTop = st || 0; } else closeOv(); },
  'pk-g': b => { if (!S.pk) return; S.pk.g = b.dataset.v; S.pk.t = ''; OV.querySelectorAll('[data-a="pk-g"]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); renderPk(); },
  'pk-pick': b => { const cb = S.pk && S.pk.cb, t = S.pk && S.pk.t, id = b.dataset.id; closeOv(); if (cb) cb(id, tzOk(id, t) ? t : ''); },
  'pk-save': async () => {
    const o = cuRead(); if (o.err) { toast(o.err); const el = document.getElementById(o.at); if (el) el.focus(); return; }
    if (!S.plan) return; const K = S.pk, same = sameLift(o.name);
    if (same) {
      const r = await dialog({ title: '이미 있는 운동이에요', text: `목록에 ‘${same.name}’${eul(same.name) === '을' ? '이' : '가'} 있어요. 그 운동을 쓰면 자세 안내와 그림도 같이 나와요.`, acts: [{ v: 'use', label: `${same.name} 쓰기` }, { v: 'new', label: '그래도 새로 만들기', cls: 'ghost' }, { v: 'no', label: '취소', cls: 'ghost' }] });
      if (S.pk !== K || !['use', 'new'].includes(r.v)) return;
      if (r.v === 'use') { const cb = K && K.cb; closeOv(); if (cb) cb(same.id, ''); return; }
    }
    const c = Object.assign({ id: 'c_' + uid(), s: [] }, o);
    S.plan.custom = (S.plan.custom || []).concat([c]); savePlan(true);
    const cb = K && K.cb; closeOv(); if (cb) cb(c.id, '');
  },
  'cu-edit': b => openCustom(b.dataset.id),
  'cu-x': () => cuBack(),
  'cu-save': () => {
    const o = cuRead(), id = S.cu && S.cu.id, p = S.plan; if (o.err) { toast(o.err); const el = document.getElementById(o.at); if (el) el.focus(); return; } if (!p || !id) return;
    p.custom = (p.custom || []).map(c => c.id === id ? Object.assign({}, c, o, { t: o.t }) : c); slots().forEach(({ it }) => { if (it.e === id) it.bw = o.eq === '맨몸'; });
    if (S.active) { S.active.ex.forEach(x => { if (x.e === id) x.name = o.name; }); saveActive(true); }
    savePlan(true); cuBack(); renderMain(); toast('운동을 고쳤어요');
  },
  'cu-del': async () => {
    const id = S.cu && S.cu.id, p = S.plan, c = p && (p.custom || []).find(x => x.id === id); if (!c) return;
    const all = p.days.concat((p.alt || []).flatMap(r => r.days || [])), n = sum(all.map(d => (d.ex || []).filter(it => it.e === id).length)), logged = (S.hist[id] || []).length;
    if (S.active && S.active.ex.some(x => x.e === id)) return toast('지금 하는 운동에 들어 있어요. 운동을 마치고 지워 주세요');
    const r = await dialog({ title: `${c.name}${eul(c.name)} 지울까요?`, text: [n ? `루틴 ${n}곳에서도 빠져요.` : '', logged ? `지난 기록 ${logged}개는 그대로 남아요.` : ''].filter(Boolean).join(' ') || '목록에서 없어져요.', acts: [{ v: 'ok', label: '삭제', cls: 'danger' }, { v: 'no', label: '취소', cls: 'ghost' }] });
    if (r.v !== 'ok' || S.plan !== p && !S.plan) return;
    const q = S.plan, was = clone({ custom: q.custom, days: q.days, alt: q.alt || null }), cut = d => { d.ex = (d.ex || []).filter((it, i, L) => { if (it.e !== id) return true; if (L[i - 1]) delete L[i - 1].ss; return false; }); };
    q.days.forEach(cut); (q.alt || []).forEach(v => (v.days || []).forEach(cut));
    q.custom = logged ? q.custom.map(x => x.id === id ? Object.assign({}, x, { hid: 1 }) : x) : q.custom.filter(x => x.id !== id);
    S.peOpen = null; clearWEdit(); savePlan(true); cuBack(); if (!ED.hidden) renderEd(); renderMain();
    toast(`${c.name}${eul(c.name)} 지웠어요`, () => { const z = S.plan; if (!z) return; z.custom = was.custom; z.days = was.days; if (was.alt) z.alt = was.alt; savePlan(true); if (!ED.hidden) renderEd(); renderMain(); if (S.pk) renderPk(); });
  },
  dlg: b => closeDlg(b.dataset.v),
  undo: () => { const u = S.undo; S.undo = null; TOAST.classList.remove('on', 'act'); if (u) u(); },
  'bk-copy': async () => {
    const data = bkText();
    try { await navigator.clipboard.writeText(data); bkDone(); toast('백업을 복사했어요. 메모장이나 나와의 채팅에 붙여 넣어 두세요'); }
    catch (e) { await dialog({ title: '백업 데이터', text: '아래 내용을 모두 선택해서 복사해 두세요.', body: `<textarea readonly id="bk-ta">${esc(data)}</textarea>`, acts: [{ v: 'ok', label: '닫기' }] }); bkDone(); }
  },
  'bk-file': () => bkFile(),
  'bk-open': () => { if (notReady()) return toast('불러오는 중이에요. 잠시 후 다시 눌러 주세요'); bkOpen(); },
  'bk-later': () => { lsSet('upset-bkx', String(Date.now())); renderMain(); },
  'bk-import': async () => {
    if (notReady()) return toast('불러오는 중이에요. 잠시 후 다시 눌러 주세요');
    const r = await dialog({ title: '글자로 가져오기', text: '복사해 둔 백업을 붙여 넣으세요.', body: '<textarea id="bk-in" placeholder="백업 내용 붙여 넣기"></textarea>', acts: [{ v: 'ok', label: '가져오기' }, { v: 'no', label: '취소', cls: 'ghost' }] });
    if (r.v === 'ok' && r.val) bkRead(r.val);
  },
  'found-use': () => { const f = S.found; if (!f) return; S.found = null; let j = null; try { j = JSON.parse(f.t); } catch (e) { /* unreadable */ } if (!j) return renderMain(); const g = together(() => mergeDocs(j.docs, true)); S.tab = 'home'; renderMain(); toast(g.ok ? `루틴과 기록 ${g.v}개를 가져왔어요` : '이 기기에 저장할 자리가 모자라서 가져오지 못했어요'); },
  'out-open': () => {
    const u = location.origin + location.pathname;          // never what someone put behind the address
    if (INAPP === '카카오톡') location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(u);
    else if (INAPP === '라인') location.href = u + (u.includes('?') ? '&' : '?') + 'openExternalBrowser=1';
    else location.href = `intent://${u.replace(/^https?:\/\//, '')}#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end`;
  },
  'out-copy': async () => { try { await navigator.clipboard.writeText(HOMEURL); toast(`주소를 복사했어요. ${DROID ? '크롬' : '사파리'} 주소창에 붙여 넣어요`); } catch (e) { dialog({ title: '주소', text: '길게 눌러서 복사해요.', body: `<textarea readonly class="url">${HOMEURL}</textarea>`, acts: [{ v: 'ok', label: '닫기' }] }); } },
  'ins-open': () => { if (insEv) return ACT['ins-go'](); openInstall(); },
  'ins-go': async () => { const e = insEv; if (!e) return openInstall(); insEv = null; try { e.prompt(); await e.userChoice; } catch (err) { /* asked already */ } if (!OV.hidden && OV.querySelector('.insw')) closeOv(); renderMain(); },
  'ins-later': () => { lsSet('upset-ins', String(Date.now())); renderMain(); },
  migrate: () => { const d = lsDocs(); if (!d) return; const n = mergeDocs(d, false); toast(`기록 ${n}개를 계정으로 옮겼어요`); renderMain(); if (!OV.hidden) openData(); }
};
function keepFocus(fn) {
  const a = document.activeElement, id = a && a.id, ss = a && a.selectionStart, se = a && a.selectionEnd;
  fn();
  const b = id && document.getElementById(id);
  if (b && b !== document.activeElement) { b.focus(); try { if (ss != null) b.setSelectionRange(ss, se); } catch (e) { /* not a text box */ } }
}
const patchNx = k => {
  const it = item(k), el = it && document.getElementById('nx-' + it.id), tg = el && target(it, false, dayIdOf(k));
  if (el) {
    /* rounds show up or go away when the kg changes (a bodyweight drop needs added kg): redraw, keeping the cursor */
    const pe = el.closest('.pe'), ns = tg.sets.filter(s => s.t === 'N');
    if (pe && !it.wu) pe.querySelectorAll('.sr2 .sl small').forEach(z => z.remove());
    if (pe && ns.map(s => !!s.d).join() !== [...pe.querySelectorAll('.fxw:not(.wu)')].map(w => !!w.querySelector('.rnl')).join()) { keepFocus(renderEd); return; }
    { const ib = pe && pe.querySelector('.incb'), n0 = ns[0], w0 = n0 ? n0.w : null, g0 = gOf(it.e, w0); if (ib && ib.dataset.ik !== `${w0 > 0}|${g0}|${incOf(it.e, w0, g0)}|${g0 > 0 && w0 > 0 && g0 / w0 > 0.10}`) { const [di, xi] = k.split(':').map(Number), dd = S.plan.days[di], tmp = document.createElement('div'); tmp.innerHTML = exEd(it, di, xi, dd.ex.length, dd.id); const nb = tmp.querySelector('.incb'); if (nb) ib.replaceWith(nb); } }
    el.innerHTML = nxText(tg);
    const us = userSets(it);
    tg.sets.forEach((s, j) => {
      const a = document.getElementById(`sw-${it.id}-${j}`), r = document.getElementById(`sr-${it.id}-${j}`);
      if (a && a !== document.activeElement) { const v = String(wShow(it.e, effW(it, tg, j))); if (a.value !== v) a.value = v; }
      if (r && r !== document.activeElement && us[j]) { const v = String(us[j].r); if (r.value !== v) r.value = v; }
      if (tg.sep && s.t === 'N') {
        const a2 = document.getElementById(`sw2-${it.id}-${j}`), r2 = document.getElementById(`sr2-${it.id}-${j}`), u2 = userSets(sideItem(it, 'R'));
        if (a2 && a2 !== document.activeElement) { const v = String(wShow(it.e, effW2(it, tg, j))); if (a2.value !== v) a2.value = v; }
        if (r2 && r2 !== document.activeElement && u2[j]) { const v = String(u2[j].r); if (r2.value !== v) r2.value = v; }
      }
    });
    ns.forEach((s, j) => {
      const off = s.w == null && !it.bw;
      (s.d || []).forEach((w, n) => {
        const r = document.getElementById(`rw-${it.id}-${j}-${n}`); if (!r) return;
        r.disabled = off; r.placeholder = off ? '자동' : uOf(it.e);
        if (r !== document.activeElement) { const v = w != null ? fmt(toU(it.e, w)) : ''; if (r.value !== v) r.value = v; }
      });
    });
  }
  const sm = el && el.closest('.pe') && el.closest('.pe').querySelector('.s'); if (sm) sm.textContent = sumText(it, dayIdOf(k));
};
const wEdit = {};
function clearWEdit() { for (const k of Object.keys(wEdit)) delete wEdit[k]; }
const wKey = it => it.mode === 'each' ? (it.list || []).filter(x => x.t !== 'W').map(x => num(x.w) + '/' + num(x.w2)).join(',') : String(num(it.w)) + '/' + String(num(it.w2));
function beginW(it, dayId) {
  if (it.id in wEdit) return;
  const t = target(it, false, dayId);
  if (!(t.sides ? t.sides.L.auto || t.sides.R.auto : t.auto)) { wEdit[it.id] = null; return; }
  if (t.sep) {
    const L = t.sides.L, R = t.sides.R;
    if (it.mode === 'each') t.sets.forEach((x, j) => { if (x.t === 'N' && it.list[j]) { if (L.auto) it.list[j].w = x.w; if (R.auto) it.list[j].w2 = x.w2; } });
    else { const n = t.sets.find(x => x.t === 'N'); if (n && L.auto) it.w = n.w; if (n && R.auto) it.w2 = n.w2; }
  } else if (it.mode === 'each') t.sets.forEach((x, j) => { if (x.t === 'N' && it.list[j]) it.list[j].w = x.w; });
  else { const n = t.sets.find(x => x.t === 'N'); it.w = n ? n.w : it.w; }
  wEdit[it.id] = { wAt: +it.wAt || 0, base: wKey(it) };
}
function markW(it) { const e = wEdit[it.id]; it.wAt = e && e.base === wKey(it) ? e.wAt : Date.now(); }
const wVal = t => { const v = num(t.value), blank = t.value.trim() === ''; return blank ? '' : v != null && v >= 0 && v <= 1000 ? v : undefined; };
