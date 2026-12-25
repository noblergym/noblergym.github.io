function chartPtr(e) {
  const svg = e.currentTarget, c = S.cx; if (!c) return;
  const r = svg.getBoundingClientRect(), mx = (e.clientX - r.left) * (c.W / r.width);
  let bi = 0, bd = Infinity;
  c.pts.forEach((p, i) => { const dd = Math.abs(c.X(p.x) - mx); if (dd < bd) { bd = dd; bi = i; } });
  const p = c.pts[bi], x = c.X(p.x), ln = svg.querySelector('#cx'), tip = document.getElementById('tip');
  if (ln) { ln.setAttribute('x1', x); ln.setAttribute('x2', x); ln.setAttribute('opacity', 1); }
  if (!tip) return;
  tip.textContent = `${md(p.date)} · ${S.clabel} ${fmt(p.y)}${S.cunit} · ${p.set}`; tip.hidden = false;
  const px = x / c.W * r.width, tw = tip.offsetWidth;
  tip.style.left = Math.min(r.width - tw / 2, Math.max(tw / 2, px)) + 'px';
}

/* routine */
/* routines: the one in use lives in plan.days; the others wait in plan.alt with their own days */
const rtLine = r => { const n = sum(r.days.map(d => (d.ex || []).length)), w = r.days.filter(d => (d.wd || []).length).length; return `운동하는 날 ${r.days.length}개 · 운동 ${n}개${w ? ` · 주 ${sum(r.days.map(d => (d.wd || []).length))}회` : ''}`; };
function openRoutines() {
  const p = S.plan; if (!p) return;
  const alt = Array.isArray(p.alt) ? p.alt : [], top = OV.hidden ? 0 : OV.scrollTop, cur = { name: rName(p), days: p.days };
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="ov-close" aria-label="닫기">${I.back}</button><div class="ovt"><b>내 루틴</b></div></header>
<div class="wrap rts"><p class="qs">루틴을 여러 개 저장해 두고 바꿔 쓸 수 있어요. 무게 기록은 운동마다 그대로 이어져요.</p>
<div class="card list"><div class="rtr on"><span class="n">${esc(cur.name)}<small>${esc(rtLine(cur))}</small></span><span class="tag t-up">사용 중</span></div>
${alt.map((r, i) => `<div class="rtr"><span class="n">${esc(r.name || '이름 없는 루틴')}<small>${esc(rtLine(r))}</small></span><span class="rta"><button class="btn sub sm" data-a="rt-use" data-v="${i}">바꾸기</button><button class="ib" data-a="rt-del" data-v="${i}" aria-label="${esc(r.name || '루틴')} 삭제">${I.x}</button></span></div>`).join('')}</div>
<div class="g2 mt"><button class="btn sub" data-a="rt-copy">지금 루틴 복사</button><button class="btn sub" data-a="rt-new">빈 루틴 만들기</button></div>
<p class="hint mt">바꾸면 지금 루틴은 목록에 저장되고, 고른 루틴의 요일과 운동으로 바뀌어요.</p></div>`;
  OV.hidden = false; OV.scrollTop = top; syncLock();
}
/* the other routines plus the one that is about to be replaced (an empty one is not worth keeping) */
function keepOld(p) {
  const alt = Array.isArray(p.alt) ? p.alt.slice() : [];
  return p.days.some(d => (d.ex || []).length) ? alt.concat([{ id: p.rid || uid(), name: String(p.name || '').trim() || `${rName(p)} (${md(ymd())} 전)`, days: clone(p.days), at: Date.now() }]) : alt;
}
function useRoutine(i, quiet) {
  const p = S.plan, alt = p && Array.isArray(p.alt) ? p.alt : [], nx = alt[i]; if (!nx) return;
  if (S.active) return toast('운동 중에는 루틴을 바꿀 수 없어요. 운동을 마치고 바꿔 주세요');
  alt[i] = { id: p.rid || uid(), name: p.name || '', days: p.days, at: Date.now() };
  p.rid = nx.id; p.name = nx.name || ''; p.days = nx.days; p.alt = alt;
  S.peOpen = null; clearWEdit(); savePlan(); renderMain();
  if (!OV.hidden && OV.querySelector('.rts')) openRoutines();
  if (!quiet) toast(`${rName(p)}${eul(rName(p))} 쓰고 있어요`, () => useRoutine(i, true));
}
function planHtml() {
  const p = S.plan;
  if (!p) return introHtml();
  const alt = Array.isArray(p.alt) ? p.alt : [];
  return `<section class="hd"><label class="rn"><input class="rname-in" id="p-name" data-f="pname" value="${esc(p.name || '')}" placeholder="${esc(`주 ${weekCount(p)}회 루틴`)}" maxlength="24" aria-label="루틴 이름">${I.edit}</label></section>
<section class="sec"><button class="card linkrow" data-a="rt-open"><span>내 루틴 ${alt.length + 1}개<small>${alt.length ? esc('다른 루틴 · ' + alt.map(r => r.name || '이름 없는 루틴').join(', ')) : '루틴을 여러 개 저장해 두고 바꿔 쓸 수 있어요'}</small></span>${I.chev}</button></section>
${auditCard(p)}<section class="sec"><div class="sech"><h3>요일</h3><span>원을 눌러 운동하는 날 지정</span></div><div class="wk">${tilesHtml('plan')}</div></section>
<section class="sec"><div class="sech"><h3>운동하는 날</h3><span>${p.days.length}일</span></div>${p.days.map(dayRow).join('')}<button class="btn sub" data-a="day-add">운동하는 날 추가</button></section>`;
}
const gymLine = () => { const G = gymOf(), all = gymAll(G), f = (k, t) => G[k] === 'lb' ? '파운드' : t + (gBoth(G, k) ? '+파운드' : ''); if (all === 'lb') return '무게 단위 파운드(lb) · 원판 2.5lb · 덤벨 5lb · 핀 10lb'; return `무게 단위 ${all === 'kg' ? 'kg' : 'kg·파운드'} · 원판 ${f('plate', G.plate + 'kg')} · 덤벨 ${f('db', G.db === 'k1' ? '1kg씩' : G.db === 'k2' ? '2kg씩' : '2.5kg씩')} · 핀 ${f('pin', G.pin + 'kg')}`; };
function setHtml() {
  const p = S.plan;
  if (!p) return `<section class="sec"><p class="hint">처음 설정을 마치면 여기서 내 정보와 운동 설정을 바꿀 수 있어요.</p><button class="btn mt" data-a="su-open">처음 설정 시작하기</button><button class="card linkrow" data-a="data"><span>데이터 백업</span>${I.chev}</button><button class="card linkrow" data-a="fb"><span>의견 보내기</span>${I.chev}</button><p class="ver">UPSET ${BUILD} · 틱톡 크리에이터 베타</p></section>`;
  const me = p.me || {}, mv = (v, u) => v > 0 ? `${fmt(v)}<small>${u}</small>` : '–', anyB = me.w > 0 || me.h > 0 || me.bf > 0 || !!me.sex;
  return `<section class="sec"><div class="sech"><h3>내 정보</h3><button class="lk vi meb" data-a="me-open">수정</button></div>
<div class="card mei"><button class="men" data-a="me-open" data-v="nick" aria-label="닉네임 ${esc(me.nick || '정하지 않음')}, 수정"><span>닉네임</span><b>${esc(me.nick || '정하지 않음')}</b>${I.edit}</button>
<div class="meg">${[['w', '몸무게', mv(me.w, 'kg')], ['h', '키', mv(me.h, 'cm')], ['bf', '체지방률', mv(me.bf, '%')], ['sex', '성별', me.sex === 'm' ? '남' : me.sex === 'f' ? '여' : '–']].map(([k, l, v]) => `<button data-a="me-open" data-v="${k}" aria-label="${l} 수정"><span>${l}</span><b>${v}</b></button>`).join('')}</div>
<p class="hint">${anyB ? '누르면 바로 고칠 수 있어요. 몸무게는 고친 날짜와 함께 남아요.' : '몸 정보는 입력하지 않아도 돼요. 넣으면 체중 대비 근력과 제지방 지수(키에 비해 지방을 뺀 몸이 얼마나 나가는지)를 보여 줘요.'}</p></div></section>
${modeCard(p)}<section class="sec"><div class="sech"><h3>운동</h3></div><div class="g2">
<button class="card opt" data-a="opt-cycle"><span class="oi y">${I.cal}</span><b>가볍게 하는 주</b><span>${cycleText(p)}</span></button>
<button class="card opt" data-a="opt-goal"><span class="oi m">${I.target}</span><b>운동 목적</b><span>${hypName(hypOf(p))}</span></button>
<button class="card opt" data-a="ptog" data-v="reset" aria-pressed="${!!p.reset}"><span class="oi r">${I.stall}</span><b>정체되면 10% 낮추기</b><span>${p.reset ? '켜짐' : '꺼짐'}</span></button>
<button class="card opt" data-a="ptog" data-v="sound" aria-pressed="${p.sound !== false}"><span class="oi v">${I.bell}</span><b>휴식 알림음</b><span>${p.sound !== false ? '켜짐' : '꺼짐'}</span></button></div>
<button class="card linkrow" data-a="gym"><span>내 헬스장<small>${esc(gymLine())}</small></span>${I.chev}</button>
<button class="card linkrow" data-a="pri-open"><span>우선 타겟<small>${esc(priList(p).map(k => TG[k].n).join(', ') || '정하지 않음 · 키우고 싶은 타겟을 2개까지 골라요')}</small></span>${I.chev}</button>
${p.dl1 && ymd() <= p.dl1 ? `<button class="card linkrow" data-a="dl1-end"><span>가볍게 하는 주 (디로딩)<small>${p.dl1.slice(5).replace('-', '/')}까지 · 누르면 끝내요</small></span>${I.chev}</button>` : ''}</section>
<section class="sec"><div class="sech"><h3>앱</h3></div><button class="card linkrow" data-a="guide"><span>사용법</span>${I.chev}</button>
<button class="card linkrow" data-a="gloss"><span>용어 풀이<small>앱에 나오는 말을 쉬운 말로</small></span>${I.chev}</button>
<button class="card linkrow" data-a="rules"><span>규칙과 근거<small>앱이 목표와 휴식을 정하는 방식</small></span>${I.chev}</button>
<button class="card linkrow" data-a="facts"><span>헬스 상식 팩트체크</span>${I.chev}</button>
<button class="card linkrow" data-a="safe-open"><span>통증과 안전<small>${teen() ? '18세 미만 안내를 켰어요' : '언제 멈출지, 18세 미만 안내'}</small></span>${I.chev}</button></section>
<section class="sec"><div class="sech"><h3>기록과 앱</h3></div><button class="card linkrow" data-a="data"><span>데이터 백업<small>파일로 저장하고 불러오기</small></span>${I.chev}</button>
${canInstall() ? `<button class="card linkrow" data-a="ins-help"><span>홈 화면에 추가<small>${IOS ? '기록이 지워지지 않게 해요' : '앱처럼 열고, 인터넷 없이 써요'}</small></span>${I.chev}</button>` : ''}
<button class="card linkrow" data-a="news"><span>새로워진 점</span>${I.chev}</button>
<button class="card linkrow" data-a="fb"><span>의견 보내기<small>불편한 점, 틀린 말, 있었으면 하는 것</small></span>${I.chev}</button></section>
<section class="sec"><div class="sech"><h3>초기화</h3></div><button class="card linkrow" data-a="su-redo"><span>처음 설정 다시 하기<small>닉네임부터 루틴까지 다시 정해요. 지금 루틴은 내 루틴에, 운동 기록도 그대로 남아요.</small></span>${I.chev}</button>
<button class="card linkrow" data-a="wipe"><span class="dg">전체 초기화<small>루틴, 내 정보, 운동 기록을 모두 지우고 처음 화면으로 돌아가요.</small></span>${I.chev}</button><p class="ver">UPSET ${BUILD} · 틱톡 크리에이터 베타</p></section>`;
}
function dayRow(d, i) {
  const nm = dName(d, i), sets = sum(d.ex.map(wsets)), wd = (d.wd || []).map(k => WDN[k]).join(' ');
  const sub = [d.ex.length ? `${d.ex.length}개 운동 ${sets}세트` : '운동 없음', wd].filter(Boolean).join(' · ');
  return `<button class="card dayrow" data-a="day-open" data-d="${i}"><span class="no"><span>Day</span><b>${i + 1}</b></span><span class="t"><b>${esc(nm || exSummary(d) || '비어 있음')}</b><span>${esc(sub)}</span></span>${I.chev}</button>`;
}

/* day editor */
const dayIdOf = k => { const d = S.plan && S.plan.days[+String(k).split(':')[0]]; return d ? d.id : null; };
const effW2 = (it, t, j) => { const T = t.sides ? t.sides.R : t, q = it.mode === 'each' ? (it.list[j] || {}) : null; return T.auto && T.sets[j] && T.sets[j].t === 'N' ? T.sets[j].w : q ? (q.w2 != null && q.w2 !== '' ? q.w2 : q.w) : (it.w2 != null && it.w2 !== '' ? it.w2 : it.w); };
const effW = (it, t, j) => ((t.sides ? t.sides.L.auto : t.auto) && t.sets[j] && t.sets[j].t === 'N') || (it.wu && t.sets[j] && t.sets[j].t === 'W') ? t.sets[j].w : it.mode === 'each' ? (it.list[j] || {}).w : it.w;
function sumText(it, dayId) {
  const fx = fxLab(fxOf(it)), t = target(it, false, dayId), us = userSets(it);
  if (!t.sets.some(x => x.t === 'N')) return '세트 없음';
  if (sepOf(it)) return tText(Object.assign({}, t, { sets: t.sets.map((x, j) => x.t === 'N' ? Object.assign({}, x, { w: num(effW(it, t, j)), w2: num(effW2(it, t, j)) }) : x) }));
  const sets = t.sets.map((x, j) => x.t === 'N' ? Object.assign({}, x, { w: num(effW(it, t, j)), r: us[j] ? us[j].r : x.r }) : x);
  return `${tBody(Object.assign({}, t, { sets, fx: '', bw: !!it.bw }))}${fx ? ` + ${fx}` : ''}${uniOf(it) ? ' · 한쪽씩' : ''}`;
}
const nxText = t => `<b>다음 목표 ${esc(tText(t))}</b><span>${esc(t.why)}</span>`;
function openEd(i) {
  if (!S.plan || !S.plan.days[i]) return;
  if (S.edDay !== i) S.peOpen = null;
  S.edDay = i; clearWEdit(); ED.hidden = false; syncLock(); renderEd(); ED.scrollTop = 0;
}
function closeEd() { ED.hidden = true; ED.innerHTML = ''; S.edDay = null; S.peOpen = null; syncLock(); renderMain(); }
function renderEd() {
  const p = S.plan, i = S.edDay, d = p && p.days[i];
  if (!d) { if (!ED.hidden) closeEd(); return; }
  const st = ED.scrollTop;
  ED.innerHTML = `<header class="ovh"><button class="ib" data-a="ed-close" aria-label="루틴으로 돌아가기">${I.back}</button><div class="ovt"><b>Day ${i + 1}</b><span>${(d.wd || []).length ? d.wd.map(k => WDN[k] + '요일').join(', ') : '요일은 루틴 화면에서 지정'}</span></div><button class="ib" data-a="day-menu" data-d="${i}" aria-label="Day ${i + 1} 메뉴">${I.more}</button></header>
<div class="wrap edb"><input class="dn-in" id="dn-${esc(d.id)}" data-f="dn" data-d="${i}" value="${esc(dName(d, i))}" placeholder="이름 (예: 가슴·삼두)" maxlength="30" aria-label="Day ${i + 1} 이름">
${calOn(p) ? '<p class="ban cab">첫 주에는 운동과 세트만 정하면 돼요. 무게는 비워 두고, 운동하면서 찾아요.</p>' : ''}${d.ex.length ? tipHtml('e', '운동을 누르면 세트, 횟수, 무게, 드롭·어센딩을 정할 수 있어요. 헬스장에 없는 종목은 대체 운동으로 바꿔요.') : ''}${d.ex.length ? `<div class="card pel">${d.ex.map((it, xi) => exEd(it, i, xi, d.ex.length, d.id) + ssLink(d.ex, i, xi)).join('')}</div>` : '<p class="empty-t">아래 버튼으로 운동을 추가해 주세요</p>'}
<button class="btn sub" data-a="pe-add" data-d="${i}">운동 추가</button></div>`;
  ED.scrollTop = st;
}
/* steps the app moves the weight by when targets are met (0 = reps only) */
const GOPTS = { kg: [0, 0.5, 1, 1.25, 2, 2.5, 5, 10], lb: [0, 2.5, 5, 10, 15, 20] };
/* a routine slot keeps one kg and reps for all sets until one set differs; then each set keeps its own */
function toEach(it, dayId) {
  if (it.mode === 'each') return;
  const t = target(it, false, dayId);
  it.list = t.sets.filter(x => x.t === 'N').map(x => Object.assign({ t: 'N', w: x.w == null ? '' : x.w, r: Math.max(1, Math.round(+it.reps) || 10) }, t.sep ? { w2: x.w2 == null ? '' : x.w2, r2: Math.max(1, Math.round(+(it.reps2 != null ? it.reps2 : it.reps)) || 10) } : {}));
  it.mode = 'each';
}
function tzBox(it, k) {
  const v = VAR[it.e], ts = tsOf(it), hs = ts.slice(1).filter(x => TG[x]).map(x => TG[x].n);
  if (!v) return ts.length && hs.length ? `<p class="tzl"><b>타겟</b> ${esc(tgLab(ts[0]))}<span>같이 쓰는 곳 · ${esc(hs.join(' · '))}</span></p>` : '';
  const o = vOf(it), op = !!(S.peFold && S.peFold.has(it.id + ':tz'));
  return `<section class="bx tzb"><button class="fold" data-a="pe-fold" data-k="${k}" data-v="tz" aria-expanded="${op}"><span class="il">타겟</span><span class="fv"><b>${esc(tzLab(it))}</b><small>${op ? '자세에 따라 주로 쓰이는 곳이 달라요' : `다른 타겟 ${v.length - 1}개 더 고를 수 있어요`}</small></span>${I.down}</button>
${op ? `<div class="tzs" role="group" aria-label="타겟 고르기">${v.map(q => `<button data-a="pe-tz" data-k="${k}" data-v="${q.t}" aria-pressed="${q === o}"><b>${esc(TG[q.t].n)}</b><small>${esc(q.k)}</small></button>`).join('')}</div>
<p class="tzc">${esc(o.c)}</p><p class="tze">${evTag(o.ev)} ${esc(o.d)}</p>${hs.length ? `<p class="tzh">같이 쓰는 곳 · ${esc(hs.join(' · '))}</p>` : ''}` : ''}</section>`;
}
/* superset: tying a lift to the one under it is done in the day's list, between the two (up to three lifts; a timed lift cannot start one) */
I.link = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 14.5l5-5"/><path d="M11 6.6l1.3-1.3a4.4 4.4 0 0 1 6.2 6.2l-1.3 1.3"/><path d="M13 17.4l-1.3 1.3a4.4 4.4 0 0 1-6.2-6.2l1.3-1.3"/></svg>';
const ssOn = (ex, xi) => { const G = ssGroups(ex); return !!(G[xi] && G[xi + 1] && G[xi].g === G[xi + 1].g); };
const ssCan = (ex, xi) => { if (!ex[xi + 1] || isT(ex[xi].e)) return false; let p = xi, q = xi + 1; while (p > 0 && ex[p - 1].ss) p--; while (ex[q].ss && q + 1 < ex.length) q++; return q - p + 1 <= 3; };
function ssLink(ex, di, xi) {
  if (!ssOn(ex, xi)) return '';
  const g = ssGroups(ex)[xi].g, a = esc(exName(ex[xi].e)), b = esc(exName(ex[xi + 1].e));
  return `<div class="ssx on"><button class="ssk" data-a="pe-ss" data-k="${di}:${xi}" aria-pressed="true" aria-label="${a}, ${b}: 슈퍼세트 ${g} 풀기">${I.link}<span>슈퍼세트 ${g}</span>${I.x}</button></div>`;
}
function exEd(it, di, xi, n, dayId) {
  const k = di + ':' + xi, open = S.peOpen === k, info = exInfo(it.e) || {}, id = esc(it.id);
  const SG = ssGroups(S.plan.days[di].ex)[xi], ssB = SG ? `<span class="ssb">${SG.g}${SG.n}</span>` : '';
  const head = `<button class="peh" data-a="pe-open" data-k="${k}" aria-expanded="${open}">${thumb(it.e, 'sm', it.tz)}<span><b>${ssB}${esc(info.name || '운동')}</b>${(l => l ? `<small class="tgs">${esc(l)}</small>` : '')(tzLab(it))}${it.note ? `<small>${esc(it.note)}</small>` : ''}</span><span class="s">${esc(sumText(it, dayId))}</span>${I.down}</button>`;
  const pc0 = `pe${SG ? ' ssg' + (SG.last ? ' ssl' : '') : ''}${ssOn(S.plan.days[di].ex, xi) ? ' tie' : ''}`;
  if (!open) return `<div class="${pc0}">${head}</div>`;
  const t = target(it, false, dayId), as = isAs(it.e), us = userSets(it), nW = t.sets.filter(x => x.t === 'N').length;
  const R = rndOf(it, nW), KO = [['', '기본', 'o'], ['a', '어센딩', 'a'], ['d', '드롭', 'd']], kgl = as ? '보조 무게' : it.bw ? '추가 무게' : '무게';
  let wn = 0;
  const rows = t.sets.map((st, j) => {
    const W = st.t === 'W', wi = W ? -1 : wn++, g = W || as ? null : R[wi], kd = g ? g.k : '', nm = W ? '웜업' : `${wi + 1}세트`;
    if (!W && t.sep) {
      const u2 = userSets(sideItem(it, 'R')), ln = (sd, f1, f2, wv, rv) => `<div class="sr2 sd"><span class="sl sdl">${sd}</span><label class="ri"><input id="${f1}-${id}-${j}" inputmode="decimal" autocomplete="off" data-f="${f1}" data-k="${k}" data-j="${j}" value="${esc(wShow(it.e, wv))}" placeholder="–" aria-label="${nm} ${sd} 무게"><i>${uOf(it.e)}</i></label><label class="ri"><input id="${f2}-${id}-${j}" inputmode="numeric" autocomplete="off" data-f="${f2}" data-k="${k}" data-j="${j}" value="${rv}" aria-label="${nm} ${sd} 목표 횟수"><i>회</i></label></div>`;
      return `<div class="fxw sdw"><div class="sdh"><b>${nm}</b><button class="rx" data-a="pe-sdel" data-k="${k}" data-j="${j}" aria-label="${nm} 빼기"${t.sets.length > 1 ? '' : ' disabled'}>${I.x}</button></div>${ln('왼쪽', 'sw', 'sr', effW(it, t, j), us[j] ? us[j].r : st.r)}${ln('오른쪽', 'sw2', 'sr2', effW2(it, t, j), u2[j] ? u2[j].r : st.r2)}</div>`;
    }
    const line = `<div class="sr2"><span class="sl${W ? ' w' : ''}">${nm}${W && it.wu ? '<small>자동</small>' : ''}</span>
<label class="ri"><input id="sw-${id}-${j}" inputmode="decimal" autocomplete="off" data-f="sw" data-k="${k}" data-j="${j}" value="${esc(wShow(it.e, effW(it, t, j)))}" placeholder="${it.bw || as ? '0' : '–'}" aria-label="${nm} ${kgl}">${uin(it.e)}</label>
<label class="ri"><input id="sr-${id}-${j}" inputmode="numeric" autocomplete="off" data-f="sr" data-k="${k}" data-j="${j}" value="${us[j] ? us[j].r : st.r}" aria-label="${nm} 목표 ${isT(it.e) ? '시간' : '횟수'}"><i>${ru(it.e)}</i></label>
<button class="rx" data-a="pe-sdel" data-k="${k}" data-j="${j}" aria-label="${nm} 빼기"${t.sets.length > 1 ? '' : ' disabled'}>${I.x}</button></div>`;
    if (W || as || isT(it.e)) return `<div class="fxw${W ? ' wu' : ''}">${line}</div>`;
    return `<div class="fxw${g ? ' on ' + kd : ''}">${line}<div class="seg fxg" role="group" aria-label="${nm} 방식">${KO.map(([v, l, c]) => `<button class="${c}" data-a="pe-kind" data-k="${k}" data-j="${wi}" data-v="${v}" aria-pressed="${kd === v}">${l}</button>`).join('')}</div>${g ? rndHtml(it, k, st, wi, g) : ''}</div>`;
  }).join('');
  const nw = t.sets.find(x => x.t === 'N'), wNow = nw ? nw.w : null, u = uOf(it.e), g = gOf(it.e, wNow), inc = incOf(it.e, wNow, g), ovr = eqx(it.e).g != null;
  const big = g > 0 && wNow > 0 && g / wNow > 0.10, pc = Math.round(pctOf(it.e) * 1000) / 10, GO = GOPTS[u], gv = gU(it.e, g), gi = GO.reduce((a, x, n) => Math.abs(x - gv) < Math.abs(GO[a] - gv) ? n : a, 0);
  const incOp = !!(S.peFold && S.peFold.has(it.id + ':inc')), incSum = isT(it.e) ? '+5초씩' : !(g > 0) ? '횟수로 늘려요' : as ? `보조 −${fmt(gU(it.e, g))}${u}` : wNow > 0 ? `+${fmt(toU(it.e, inc))}${u}${big ? ' · 횟수 먼저' : ''}` : '무게를 정하면 계산해요';
  const incLine = isT(it.e) ? '모든 세트에서 목표 시간을 버티면 다음엔 5초 더 버텨요.' : !(g > 0) ? '무게는 그대로, 매번 1회씩 늘려요.' : as ? `보조를 ${fmt(gU(it.e, g))}${u}씩 줄여요. 보조가 0이 되면 횟수를 늘려요.`
    : !(wNow > 0) ? `무게를 정하면 한 번에 몇 ${u}씩 올릴지 계산해요.`
    : `<b>다음 증량 +${fmt(toU(it.e, inc))}${u}</b> · 지금 무게의 ${Math.round(inc / wNow * 100)}%<br>${lowerOf(it.e) ? '하체' : '상체'} ${isComp(info) ? '복합' : '고립'} 운동은 ${pc}%(약 ${fmt(Math.round(toU(it.e, pctOf(it.e) * wNow) * 10) / 10)}${u})씩이 알맞아요.${inc > pctOf(it.e) * wNow * 1.5 ? ` ${gWhy(it.e, wNow)} +${fmt(toU(it.e, inc))}${u}${u === 'kg' ? '이' : '가'} 가장 작은 증량이에요.${gKind(it.e) === 'plate' && u === 'kg' && !ovr && +gymOf().plate >= 2.5 ? ' 1.25kg 원판이 있으면 내 헬스장에서 바꿔 주세요.' : gKind(it.e) === 'stack' && !ovr ? ' 핀에 끼우는 작은 추가 원판이 있으면 위의 기구 간격을 줄여 주세요.' : ''}` : ''}${big ? ' 한 칸이 무게의 10%를 넘어서, 올리기 전에 목표보다 4회 더 채워요.' : ''}`;

  const swr = (a, on, b1, b2) => `<button class="ssr" data-a="${a}" data-k="${k}" aria-pressed="${on}"><span><b>${b1}</b><small>${b2}</small></span><i class="sw" aria-hidden="true"></i></button>`;
  const sws = (uniOk(it.e) ? swr('pe-uni', uniOf(it), '한쪽씩 기록', sepOf(it) ? '왼쪽·오른쪽 무게와 횟수를 따로 정하고, 쪽마다 기록대로 늘려요' : '왼쪽·오른쪽 횟수를 따로 적고, 약한 쪽 기준으로 늘려요')
      + (uniOf(it) ? `<div class="sdm"><span>무게·횟수</span><div class="seg sm" role="group" aria-label="왼쪽·오른쪽 무게와 횟수">${[['0', '양쪽 같게'], ['1', '왼쪽·오른쪽 따로']].map(([v, l]) => `<button data-a="pe-sep" data-k="${k}" data-v="${v}" aria-pressed="${sepOf(it) === (v === '1')}">${l}</button>`).join('')}</div></div>` : '') : '');
  const EX = S.plan.days[di].ex, nxt = EX[xi + 1], prv = EX[xi - 1], ssD = ssOn(EX, xi), wa = nm => eul(nm) === '을' ? '과' : '와';
  const ssRow = (kk, on, b1, b2, off) => `<button class="ssr" data-a="pe-ss" data-k="${kk}" aria-pressed="${on}"${off ? ' disabled' : ''}><span><b>${b1}</b><small>${b2}</small></span><i class="sw" aria-hidden="true"></i></button>`;
  const ssBox = `<div class="sws ssw">${xi > 0 && ssOn(EX, xi - 1) ? ssRow(`${di}:${xi - 1}`, true, '위 운동과 슈퍼세트', `${esc(exName(prv.e))}${wa(exName(prv.e))} 묶여 있어요. 끄면 풀려요`) : ''}${ssD || ssCan(EX, xi)
    ? ssRow(k, ssD, '다음 운동과 슈퍼세트', `${esc(exName(nxt.e))}${wa(exName(nxt.e))} 쉬지 않고 번갈아 하고, 둘 다 끝나면 쉬어요`)
    : ssRow(k, false, '다음 운동과 슈퍼세트', !nxt ? '이 운동 아래에 운동이 있어야 묶을 수 있어요' : isT(it.e) ? '시간으로 하는 운동은 슈퍼세트의 첫 운동이 될 수 없어요' : '슈퍼세트는 세 운동까지 묶을 수 있어요', true)}</div>`;
  return `<div class="${pc0} on">${head}<div class="ped">
${tzBox(it, k)}<section class="bx sets2"><div class="bxh"><span class="bxl"><b>세트</b>${uCan(it.e) ? ubtn(it.e, '단위 ') : ''}</span><span class="bxs">${t.sep ? '왼쪽·오른쪽 따로' : `${kgl} · 목표 ${isT(it.e) ? '시간' : uniOf(it) ? '횟수(한쪽)' : '횟수'}`}</span></div>
<p class="hint">앞 세트를 바꾸면 같은 값이던 뒤 세트도 같이 바뀌어요.${as || t.sep ? '' : ' 어센딩은 무게를 올려서, 드롭은 내려서 쉬지 않고 바로 이어서 해요.'}</p>
${uaskRow(it.e)}${ssBox}<div class="fxl">${rows}</div>
<div class="adds2"><button class="rad" data-a="pe-sadd" data-k="${k}" data-v="N"><span>＋ 세트 추가</span></button>${isT(it.e) ? '' : `<button class="rad" data-a="pe-sadd" data-k="${k}" data-v="W"><span>${us.some(q => q.t === 'W') || as ? '＋ 웜업 추가' : '＋ 웜업 추천'}</span></button>`}</div>
<div class="incb" data-ik="${wNow > 0}|${g}|${inc}|${big}"><button class="fold" data-a="pe-fold" data-k="${k}" data-v="inc" aria-expanded="${incOp}"><span class="il">다음 증량</span><span class="fv"><b>${incSum}</b><small>${esc(gSrc(it.e, wNow))}</small></span>${I.down}</button>${!incOp ? '' : `${+info.inc === 0 && !ovr ? '' : `<div class="incr"><span class="il">무게 단위</span><div class="seg sm" role="group" aria-label="무게 단위">${['kg', 'lb'].map(v => `<button data-a="pe-unit" data-k="${k}" data-v="${v}" aria-pressed="${u === v}">${v}</button>`).join('')}</div></div>`}
<div class="incr"><span class="il">${as ? '보조 간격' : '기구 간격'}<small>${gSrc(it.e, wNow)}${ovr ? ` · <button class="lk vi" data-a="pe-gauto" data-k="${k}">자동으로</button>` : ''}</small></span><div class="stp"><button data-a="pe-step" data-k="${k}" data-v="-1" aria-label="간격 줄이기"${gi > 0 ? '' : ' disabled'}>−</button><b>${g > 0 ? `${fmt(gU(it.e, g))}<small>${u}</small>` : '횟수만'}</b><button data-a="pe-step" data-k="${k}" data-v="1" aria-label="간격 늘리기"${gi < GO.length - 1 ? '' : ' disabled'}>+</button></div></div>
<p class="incn">${incLine}</p><button class="btn sub gymb" data-a="gym">내 헬스장 설정</button>`}</div></section>
${as ? '<p class="hint">보조 무게예요. 숫자가 작을수록 어려워요. 보조를 줄여 가는 게 과부하예요.</p>' : wNote(it.e) ? `<p class="hint">무게 적는 법: ${esc(inU(it.e, wNote(it.e)))}.</p>` : ''}${t.auto ? `<p class="hint">${as ? '보조 무게' : '무게'}는 앱이 정한 지금 값이에요. 바꾸면 그 무게부터 다시 시작해요.</p>` : ''}
<input id="pn-${id}" class="memo" data-f="pnote" data-k="${k}" value="${esc(it.note)}" maxlength="60" placeholder="메모 (예: 의자 4번, 그립 넓게)" aria-label="메모">
${angHtml(it.e)}<p class="nx" id="nx-${id}">${nxText(t)}</p>${sws ? `<div class="sws">${sws}</div>` : ''}${+it.rx ? `
<p class="hint">정체 코칭으로 이 운동 휴식이 +${+it.rx}초예요. <button class="lk vi" data-a="pe-rx0" data-k="${k}">되돌리기</button></p>` : ''}
<div class="pea"><button class="lk vi" data-a="pe-sim" data-k="${k}">대체 운동</button><button class="lk" data-a="pe-mv" data-k="${k}" data-v="-1"${xi ? '' : ' disabled'}>위로</button><button class="lk" data-a="pe-mv" data-k="${k}" data-v="1"${xi < n - 1 ? '' : ' disabled'}>아래로</button><button class="lk danger" data-a="pe-del" data-k="${k}">삭제</button></div></div></div>`;
}

/* sheets */
function refsHtml() {
  return `<ul class="refs">${REFS.map(([k, lv, t, s]) => `<li><b>${k}<span class="lv" role="button" tabindex="0" data-a="ev">${lv}</span></b><p>${t}</p>${s.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</li>`).join('')}</ul>`;
}
function openRules0() {
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="ov-close" aria-label="닫기">${I.back}</button><div class="ovt"><b>규칙과 근거</b></div></header>
<div class="wrap rules"><h3>점진적 과부하</h3><ul>
<li>순서는 횟수 올리기 → 무게 올리기 · 횟수 내리기예요.</li>
<li>횟수 올리기: 매번 지난번보다 세트마다 1회씩 더 하는 목표를 잡아요.</li>
<li>무게 올리기: 모든 본세트에서 목표 횟수보다 2회 더 하면 무게를 올려요.</li>
<li>횟수 내리기: 무게를 올린 날은 횟수를 다시 목표 횟수로 내려서 시작해요. 목표가 10회면 10 → 11 → 12회로 올리고, 그다음엔 무게를 올려서 다시 10회예요.</li>
<li>한 번에 올리는 무게는 지금 무게의 2~10% 안에서 정해요. 상체 고립 운동은 2%, 상체 복합과 하체 고립 운동은 2.5%, 하체 복합 운동은 5%에 가장 가까운, 기구로 실제로 올릴 수 있는 무게예요. 이 비율은 지침 범위 안에서 정한 앱 규칙이에요.</li>
<li>기구로 올릴 수 있는 무게는 내 헬스장 설정으로 계산해요. 바벨은 양쪽에 원판을 한 장씩 더해서 2.5kg 원판이면 5kg씩, 덤벨은 다음 덤벨까지, 머신은 핀 한 칸만큼이에요.</li>
<li>덤벨은 20kg까지 1kg씩, 그보다 무거우면 2kg씩 놓여 있다고 보고 시작해요. 헬스장마다 달라서 내 헬스장에서 몇 kg까지 1kg 간격인지, 그 위는 2kg인지 2.5kg인지 정할 수 있어요.</li>
<li>파운드 기구로 하는 운동은 lb로 보여 주고 lb로 입력해요. 1lb는 0.45359237kg이고, 기록은 kg로 저장해요. kg 기구와 파운드 기구가 같이 있는 헬스장은 운동마다 단위를 골라요.</li>
<li>한 칸이 무게의 10%를 넘으면 무게를 올리기 전에 4회 더 채워요.</li>
<li>기준은 같은 무게로 한 최근 두 번 중 더 잘한 기록이에요.</li>
<li>과부하 달성: 같은 무게면 횟수를 모두 더해 지난번보다 많을 때예요. 무게를 올렸을 때는 힘도 따라와야 해요. 추정 1RM이 지난번의 96% 이상이고 세트도 절반 이상 했으면 달성, 90~96%면 유지, 그보다 낮으면 감소예요. 같은 사람이 1RM을 다시 재도 4% 안팎 달라서 정한 앱 규칙이에요.</li>
<li>무게를 올렸다가 목표 횟수를 한 세트도 못 채우고 결과도 감소면, 다음 목표는 올리기 전 무게로 돌아가요. 앱 규칙이에요.</li>
<li>모든 결과는 기록에서 다시 계산해요. 지난 기록을 고치거나 새로 넣으면 그 뒤 운동의 결과도 같이 바뀌어요.</li>
<li>같은 운동이 여러 날에 있으면 날마다 따로 진행해요.</li>
<li>무게를 직접 바꾸면 그 무게부터 다시 시작해요.</li>
<li>어시스트 풀업은 보조 무게를 줄이는 게 과부하예요. 보조가 0이 되면 횟수를 늘려요.</li>
<li>일반 풀업 같은 맨몸 운동은 매번 1회씩 늘려요. 무게를 더하려면 중량 풀업으로 바꿔요.</li></ul>
<h3>RIR · 웜업</h3><ul><li>세트는 RIR 1~2, 곧 1~2개 더 할 수 있을 때 멈추는 게 목표예요. 목표 횟수는 최소치라서, 채우고도 3개 이상 더 할 수 있으면 더 해요. 그래서 운동 화면에는 ‘목표 11회 이상’과 ‘멈출 때 RIR 1~2 · 1~2개 더 할 수 있을 때’가 나란히 나와요. 더 한 횟수는 다음 목표에 그대로 반영돼요. 고립 운동의 마지막 세트는 끝까지 가도 돼요(현장 방법).</li>
<li>세트를 마치면 몇 개 더 할 수 있었는지(RIR) 눌러요. 지난번 모든 세트가 4개 이상 남았다면 다음엔 무게를 바로 올리고, 무게를 못 올리는 운동은 1회를 더 늘려요.</li>
<li>근육은 더는 못 드는 지점(실패 지점)에 가깝게 한 세트일수록 더 컸고, 1~2개 남기는 것과 끝까지 가는 것은 비슷했어요. RIR은 그 지점에 가까울수록 정확하게 맞혀요.</li>
<li>사람들은 RIR을 실제보다 평균 1개쯤 적게 어림했어요. 그래서 앱은 RIR 답만 보지 않고 실제 횟수와 같이 봐요.</li>
<li>웜업 추천을 누르면 복합 운동은 본세트 무게의 40%·80%로 6회씩 2세트, 고립 운동은 50%로 1세트를 넣어요. 본세트 무게가 바뀌면 웜업 무게도 따라 바뀌고, 직접 고치면 그 무게로 고정돼요.</li></ul>
<h3>RIR 점검 · 보정</h3><ul><li>코칭을 켜면 가끔 운동 하나에 점검 세트가 나와요. 그 운동의 마지막 세트를 더 못 할 때까지 하고, ‘2개 더 할 수 있겠다’고 느낀 순간이 몇 회째였는지 적어요. 실제로 한 횟수와의 차이만큼 보정해요.</li>
<li>끝까지 가도 안전한 운동에서만 해요. 머신과 케이블 운동(레그 프레스, 핵 스쿼트, 스미스 머신 스쿼트, T바 로우는 빼요), 덤벨 레이즈·컬·슈러그, 바벨 컬이에요. 그날 맞는 운동 가운데 한 관절 운동, 목표 12회 이하인 운동, 순서가 뒤인 운동을 먼저 골라요.</li>
<li>운동 기록이 3번 쌓인 뒤 시작해요. 처음 두 번은 이어서(하루에 한 번), 그 뒤로는 14일에 한 번이에요. 첫 주, 디로딩 주, 3주 이상 쉬고 온 운동, 무게를 찾는 운동, 슈퍼세트, 한쪽씩 하는 운동, 마지막 세트가 드롭·어센딩인 운동에서는 하지 않아요. 건너뛰면 7일 뒤에 다시 나와요.</li>
<li>보정은 최근 3번 점검의 가운데 값이에요(2번일 때는 평균이고 소수점은 버려요). 2번 점검한 뒤부터 쓰고, 최대 2개까지만 보정해요.</li>
<li>보정한 값으로 읽는 것은 운동 화면의 ‘멈출 때’ 문구, RIR을 누른 뒤의 한마디, 세트 강도, 정체·하락의 이유, 코치 메모예요. 끝까지 간 세트(0)는 사실이라 보정하지 않아요. 세트 옆 숫자와 기록에는 누른 값이 그대로 남아요.</li>
<li>무게를 자동으로 올리는 규칙에는 보정을 쓰지 않아요. 다만 느낌보다 덜 남아 있던 사람은 모든 세트가 4개 이상 남았다고 답해도 무게를 바로 올리지 않고, 무게 찾기에서도 덜 남은 쪽으로만 반영해요.</li>
<li>점검 세트에서 실제로 한 횟수는 기록에 그대로 남아요. 다만 다음 목표와 성장·정체 판정에는, 지난번 그 세트에서 답한 RIR과 같은 지점까지만 한 것으로 쳐서 계산해요(지난번 답이 없으면 1개 남긴 지점). 끝까지 간 한 세트 때문에 그날은 크게 늘고 다음 운동은 줄어든 것처럼 보이지 않게 하려는 거예요.</li>
<li>느낌보다 더 남아 있던 사람에게는 느낌으로 RIR 0~1(‘하나 더 될까 말까 싶을 때’)까지 가라고 안내해요. 복합 운동과, 점검 세트를 하지 않는 운동(끝까지 가기에 안전하다고 보지 않은 운동)에서는 느낌으로 RIR 1(‘1개 더 할 수 있겠다 싶을 때’)까지만 안내해요.</li>
<li>RIR 어림에 오차가 있다는 것은 연구 결과예요. 점검 세트로 재서 보정하는 방법과 횟수·주기는 현장 방법과 앱 규칙이에요. 점검으로 보정하면 운동 결과가 더 좋아진다는 연구는 확인하지 못했고, 머신·고립 운동에서 잰 차이가 다른 운동에서도 같다는 보장도 없어요.</li></ul>
<h3>슈퍼세트 · 한쪽씩 · 시간 운동</h3><ul><li>슈퍼세트로 묶은 운동은 쉬지 않고 번갈아 하고, 묶음이 끝나면 그중 가장 긴 휴식만큼 쉬어요.</li>
<li>가슴·등, 이두·삼두처럼 반대 근육을 묶는 걸 추천해요. 같은 근육끼리 묶으면 운동량이 줄었어요.</li>
<li>원암 운동(원암 덤벨 로우, 원암 케이블 운동처럼 이름에 원암·한 팔·싱글 암이 들어간 운동)을 넣으면 한쪽씩 기록이 켜지고, 왼쪽·오른쪽 무게와 횟수를 따로 정해요. 쪽마다 자기 기록대로 무게와 횟수가 늘어요.</li>
<li>한 다리 운동(불가리안 스플릿 스쿼트처럼 원레그·한 다리가 들어간 운동)은 무게는 양쪽 같게, 횟수는 따로 적어요. 따로 정하기로 바꿀 수 있어요.</li>
<li>양쪽 같게 할 때는 약한 쪽 횟수로 과부하를 판단해요. 든 무게는 양쪽을 더해요. 왼쪽·오른쪽을 따로 정할 때는 드롭·어센딩을 넣지 않아요.</li>
<li>플랭크·데드행 같은 시간 운동은 모든 세트에서 목표 시간을 버티면 다음엔 5초 더 버텨요(앱 규칙). 스톱워치로 잴 수 있어요.</li></ul>
<h3>휴식</h3><ul><li>목표 6회 이하 세트 3분, 복합 운동 2분, 고립 운동 90초, 웜업 1분이에요.</li><li>목표보다 2회 이상 못 채우면 그 운동의 다음 휴식이 30초 늘어요. 추가는 최대 2분, 전체 5분까지예요.</li></ul>
<h3>드롭 · 어센딩 세트</h3><ul><li>세트마다 기본, 어센딩, 드롭 중에 골라요. 어센딩은 쉬지 않고 무게를 올려서, 드롭은 내려서 바로 이어서 해요.</li>
<li>고르면 그 세트 아래에 이어서 할 무게와 횟수 줄이 생기고, ＋로 몇 번 할지 정해요(세트당 4번까지). 횟수를 비우면 최대한이에요.</li>
<li>드롭은 처음 넣을 때 연구에서 흔히 쓴 20%에 가까운 kg로 맞춰 두고, 어센딩은 원판 두 칸(원판이 무거우면 한 칸)씩 올려요. 무게는 직접 바꿀 수 있어요.</li>
<li>이어서 하는 무게는 본세트와의 kg 차이로 기억해요. 본세트 무게가 오르면 같이 올라가고, 같은 무게면 지난번보다 1회 더가 목표예요.</li>
<li>휴식은 마지막 것까지 끝낸 뒤에 시작돼요. 증량은 본세트 기록으로만 정하고, 이어서 한 것은 세트 수 대신 든 무게에 더해요. 디로딩 주에는 빼요.</li></ul>
<h3>운동 목적</h3><ul><li>목표 6회 이하 본세트를 근력, 나머지를 근비대로 센 비율이에요. 근비대는 무게와 상관없이 비슷하게 일어나요.</li><li>근비대 비율은 루틴 전체에 한 번에 적용돼요. 비율을 낮추면 그날 앞쪽 복합 운동부터 5회로 바꾸고, 고립 운동은 10회로 두고, 기록이 있으면 추정 1RM(Epley)을 써서 1개 남기고 할 수 있는 무게로 시작해요. 이 계산은 앱 규칙이에요.</li></ul>
<h3>사용 방식 · 운동 경력</h3><ul><li>기록만: 운동 기록, 다음 목표(점진적 과부하), 휴식 시간만 써요. 코칭 카드, 운동별 상태, 멈출 때 안내, RIR 질문, 코치 메모, 컨디션 질문, 루틴 점검은 나오지 않아요.</li>
<li>코칭: 전부 써요. 설정 탭의 사용 방식에서 언제든 바꿀 수 있어요.</li>
<li>이전 버전에서 설정을 마쳐서 아직 고르지 않았다면 전부 보여 주고, 홈에서 고르라고 안내해요.</li>
<li>운동 경력은 입문(처음이거나 몇 년 쉼), 중급(약 6개월 꾸준히), 상급(몇 년 꾸준히)으로 나눠요. 이 구분과 권장 빈도(주 2~3회, 3~4회, 4~5회), 근비대 권장 횟수(입문·중급 8~12회, 상급 1~12회를 섞되 대부분 6~12회)는 2009년 지침이에요. 추천 루틴의 하루 세트 수도 경력에 맞춰요. 이미 쓰는 루틴은 바꾸지 않아요.</li>
<li>경력이 중급·상급이면 루틴 점검에서 주 5~9세트인 부위를 경력자가 늘려 볼 곳으로 알려요. 운동 경력자 연구에서 세트가 많은 쪽이 더 컸기 때문이에요.</li>
<li>정체 안내의 경력별 문구(입문은 보통 더 빨리 늘어요, 경력이 길수록 한 무게에 머무는 일이 흔해요)는 지침의 '같은 속도로 계속 늘 수는 없다'는 내용과 현장 방법을 따랐어요. 정체로 보는 횟수(3번)는 경력과 상관없이 같아요.</li></ul>
<h3>첫 주 · 무게 찾기</h3><ul><li>코칭으로 처음 루틴을 만들면 7일 동안은 첫 주예요. 운동과 세트만 정하고, 무게는 운동하면서 찾아요. 무게를 미리 정해도 돼요.</li>
<li>기록도 정한 무게도 없는 운동은 첫 주가 지나도 무게 찾기로 시작해요. 목표 횟수부터 2회 더한 범위(예: 10~12회)를 하고도 1~2개 더 할 수 있는 무게가 목표예요.</li>
<li>세트를 마치고 RIR을 누르면, 한 횟수에 RIR을 더해 그 무게로 끝까지 할 수 있는 횟수를 어림해요(4개 이상은 5개로 세요). 다른 무게에서는 몇 회가 될지는 추정 1RM 공식(Epley)으로 계산해요.</li>
<li>가벼운 경우: 그 횟수가 범위 맨 위보다 3회 이상 많을 때예요. 헬스장 무게 간격으로 한 칸씩 올려, 예상 횟수가 범위 맨 위 + 2회 이하로 들어오는 첫 무게를 남은 세트에 넣어요. 한 칸 올리면 예상 횟수가 범위 맨 아래 이하로 떨어지는 기구(간격이 큰 기구)에서는 올리지 않고 횟수를 더 하라고 안내해요. 4개 이상 남았다고 답했으면 적어도 한 칸은 올려요. 그날 무겁다고 본 무게로는 다시 올리지 않아요.</li>
<li>무거운 경우: 피로를 감안해요. 앞에서 한 본세트 하나에 1회씩 더한 값이 범위 맨 아래 이하일 때예요. 예상 횟수가 범위 맨 아래 + 1회 이상이 될 때까지 한 칸씩 내려요. 4개 이상 남았다고 답한 세트는 무겁다고 보지 않아요.</li>
<li>1회를 감안하는 건, 운동 경력자가 1회 남기고 6세트를 한 실험에서 첫 세트부터 마지막 세트까지 약 5회가 줄었기 때문이에요. 공식은 횟수가 많을수록 덜 정확해서 세트마다 답으로 다시 맞춰요. 이 기준 숫자들은 앱 규칙이에요.</li>
<li>마지막에 찾은 무게는 루틴에 그 운동의 무게로 들어가요. 다음 운동은 그 무게에서 목표 횟수로 시작해요. RIR을 한 번도 누르지 않은 운동은 무게를 찾지 못한 것으로 보고, 그날 기록에서 1회씩 더해요.</li>
<li>찾은 무게가 그날 든 가장 무거운 무게보다 가벼우면, 다음 운동은 지난번과 비교하지 않고 첫 기록으로 남겨요.</li>
<li>무게와 횟수를 직접 정한 운동, 맨몸·어시스트·시간 운동, 왼쪽·오른쪽 무게를 따로 정한 운동, 드롭·어센딩이 있는 운동은 무게 찾기를 하지 않아요.</li></ul>
<h3>코칭</h3><ul><li>운동별 상태: 운동마다 성장·유지·정체·하락을 기록으로 판정해요. 한 번의 기록으로는 판정하지 않아요.</li>
<li>하락: 같은 무게에서 2번 연속 횟수가 줄면 알려요. 무게를 낮춘 날과 3주 이상 쉬고 온 날은 하락으로 세지 않아요.</li>
<li>정체: 같은 무게에서 3번 연속 횟수가 늘지 않으면 알려 주고 선택지를 보여 줘요. 무엇을 할지는 직접 골라요.</li>
<li>이유 찾기: 세트를 평균 3개 이상 남기고 끝냈는지, 모든 세트를 끝까지 갔는지, 마지막 세트가 첫 세트의 70% 이하로 줄었는지, 순서가 두 칸 이상 뒤로 갔는지, 그날 종목의 절반 이상이 같이 떨어졌는지를 기록에서 찾아요. 안 보이면 모른다고 해요. 기준 숫자는 앱 규칙이에요.</li>
<li>전체 하락: 종목의 절반 이상이 떨어진 운동이 2번 이어지면 7일 디로딩을 제안해요.</li>
<li>복귀: 3주 이상 쉰 운동은 같은 무게로, 횟수는 목표부터(쉬기 전에 목표에 못 미쳤다면 그 횟수부터) 다시 시작해요. 8주 이상 쉬면 10% 낮춰요. 그날 기록은 하락으로 세지 않고, 쉬기 전 기록은 기준으로 남아요.</li>
<li>운동 중: 운동마다 언제 멈출지 보여 주고, RIR을 누르면 바로 한마디 해요. 첫 본세트가 목표보다 3회 이상 모자라고 RIR도 1 이하였다면 그날은 다음 세트 무게를 한 칸 낮춰도 된다고 알려요(현장 방법). 무게는 직접 바꿔요.</li>
<li>세트 강도: 최근 14일 동안 RIR을 누른 세트가 어떻게 끝났는지 보여 줘요. 3개 이상 남긴 세트가 40% 이상이거나 복합 운동 세트의 60% 이상을 끝까지 가면 알려요. 한 운동의 모든 세트가 3개 이상 남았을 때도 알려요.</li>
<li>루틴 점검: 주 5세트 미만인 부위, 한 번에 11세트를 넘긴 부위, 루틴에 없는 부위를 손볼 곳으로 알려요. 주 5~9세트인 부위는 더 늘릴 수 있는 부위로만 보여 줘요. 분할·순서·기구·횟수 범위는 연구에서 차이가 없거나 엇갈려서 지적하지 않아요. 5세트 기준은 앱 규칙이에요.</li>
<li>주간 리포트: 최근 7일 기록으로 계산해요. 오늘 운동을 마치기 전에는 어제까지의 7일로 봐서, 아직 안 한 오늘 운동을 빠진 것으로 세지 않아요. 보조로 쓰인 근육은 0.5세트로 세요. 든 무게 변화는 앞뒤 7일을 모두 평소처럼 운동했을 때만 보여 줘요(디로딩이 있으면 빼요).</li>
<li>컨디션: 운동을 마치면 쉬움·적당·힘듦을 고를 수 있어요. 힘듦이 3번 연속이면 7일 디로딩을 제안해요. 3번 기준은 앱 규칙이에요.</li>
<li>추천 루틴: 하루 세트 수는 입문 18, 중급 22, 상급 26세트까지예요. 모자란 부위부터 한 세트씩 나눠 주고, 한 부위가 한 번에 11세트를 넘지 않게 해요. 복합 운동을 먼저 두고, 입문은 머신과 덤벨 위주예요. 세트 수와 종목은 앱 규칙이에요.</li>
<li>잠: 여러 관절을 쓰는 운동이 정체되거나 떨어졌을 때만 요즘 일주일의 잠을 물어요. 부족했다고 답하면 이유 후보에 넣고, 답은 14일 동안 써요. 한 관절 운동에는 넣지 않아요(연구에서 힘이 줄지 않았어요). ‘잠부터 채우고 2주 뒤 다시 보기’를 고르면 그 운동의 알림을 14일 쉬어요. 권장 수면 시간(성인 7시간 이상, 13~18세 8~10시간)은 건강을 기준으로 한 전문가 합의예요. 14일은 앱 규칙이에요.</li>
<li>이유를 보는 순서: RIR(힘이 남았는데 멈췄는지) → 잠 → 기록에 보이는 것(뒤 세트 감소, 증량 폭, 모든 세트를 끝까지 감) → 주간 세트 → 그날 전체 하락·컨디션·순서예요. 순서는 앱 규칙이에요.</li></ul>
<h3>유산소 · 운동 시간</h3><ul><li>유산소는 따로 기록하고 운동 횟수, 세트, 든 무게에 넣지 않아요.</li>
<li>완료를 누르지 않고 45분 넘게 지나면, 마지막으로 기록한 때까지를 운동 시간으로 저장해요. 기록 고치기에서 날짜, 시작 시각, 운동 시간을 바꿀 수 있어요.</li>
<li>휴식이 끝나면 얼마나 더 쉬었는지 10분까지 세요. 휴식 시간과 운동 화면은 새로고침해도 이어져요.</li></ul>
<h3>몸 기록</h3><ul><li>성장 탭의 몸 기록에 몸무게와 둘레(팔, 가슴, 허리, 허벅지)를 남길 수 있어요. 한 달에 한 번쯤이면 되고, 안 해도 돼요.</li>
<li>앱은 이 숫자로 판정하지 않고 처음과 지금의 변화만 보여 줘요. 둘레에는 근육뿐 아니라 지방과 수분도 들어가요. 확인한 연구 없이 넣은 기능이에요(현장 방법).</li>
<li>둘레를 한 번이라도 남겼다면, 마지막 기록에서 30일이 지났을 때 홈에 한 줄로 알려요.</li></ul>
<h3>기록 보관</h3><ul><li>기록은 이 브라우저(로그인해서 쓰는 곳에서는 계정)에 저장돼요. 앱이 새 버전으로 바뀌어도 기록은 그대로예요.</li>
<li>아이폰 브라우저는 7일 동안 안 연 사이트의 기록을 지울 수 있어요. 홈 화면에 추가한 앱은 여기서 빠져요. 홈 화면 앱과 브라우저는 기록을 따로 저장해요. 틱톡·카카오톡 안에서 연 화면도 따로 저장해요.</li>
<li>탭을 여러 개 열어도 서로의 기록을 지우지 않아요. 저장하기 전에 다른 탭이 저장한 것을 먼저 읽어요.</li>
<li>새 버전이 처음 열릴 때, 아무것도 바꾸기 전에 그때까지의 기록을 이 브라우저에 한 벌 따로 남겨요. 저장된 기록을 읽을 수 없으면 그 사본으로 되돌리고, 설정의 데이터 백업에서 빠진 기록을 되찾을 수 있어요.</li>
<li>브라우저 데이터를 지우거나 기기를 바꾸면 사본도 같이 없어져요. 그럴 때를 위해 데이터 백업에서 파일로 저장하거나 글자로 복사해 두세요.</li></ul>
<h3>처음 설정</h3><ul><li>헬스장에 없는 기구로 하는 운동은 같은 동작을 다른 기구로 하는 운동으로 바꿔서 추천해요.</li>
<li>우선 타겟을 고르면 그 운동을 그날 맨 앞에 두고, 주 10세트가 될 때까지 세트를 더해요. 한 운동은 5세트까지, 한 근육은 한 번에 11세트까지예요. 모자라면 같은 타겟 운동을 하나 더 넣어요.</li>
<li>요일 수에 맞는 추천 분할은 앱 규칙이에요. 주 1~2회(입문은 3회까지)는 온몸을 나눠 하고, 그보다 많으면 부위를 나눠요. 고른 뒤에 부위를 직접 바꿀 수 있어요.</li>
<li>처음 설정을 다시 하면 쓰던 루틴은 내 루틴 목록에 남아요.</li></ul>
<h3>숫자 확인 · 통증</h3><ul><li>지난번의 1.5배가 넘거나 3분의 1보다 가벼운 무게, 목표의 두 배가 훨씬 넘는 횟수는 저장하기 전에 한 번 물어봐요. 맞다고 하면 그대로 저장해요.</li>
<li>‘아파요’를 누른 운동은 그날 줄었어도 감소로 세지 않고, 다음 목표를 정할 때 빼요. 다음에 그 운동을 할 때 아팠던 날을 알려 줘요.</li>
<li>시작 무게 예시는 몸무게와 성별로 아주 가볍게 잡은 값이에요. 연구로 검증한 값이 아니에요(현장 방법 · 앱 규칙).</li>
<li>18세 미만 안내를 켜면 멈출 때를 RIR 2~3으로 알려 주고 점검 세트를 하지 않아요.</li></ul>
<h3>타겟</h3><ul><li>종목마다 주로 쓰는 타겟을 표시해요. 운동 고르기에서 부위를 누르면 타겟으로 더 거를 수 있어요.</li>
<li>그립·발 위치·상체 각도에 따라 타겟이 바뀌는 운동은 루틴에서 타겟을 고를 수 있어요(예: 로우를 넓게 잡으면 등 중상부, 좁게 잡으면 광배). 고른 타겟이 근육 지도, 우선 타겟, 타겟별 성장에 들어가요.</li>
<li>자세가 바뀌면 들 수 있는 무게도 달라져서, 무게 기록과 증량은 타겟마다 따로 이어가요. 성장 그래프도 타겟마다 따로 그려요.</li>
<li>근거가 약한 타겟(가슴 하부, 상복부, 하복부)에는 근거 약함을 붙였어요.</li>
<li>근육 지도와 타겟별 성장은 주로 쓰는 타겟을 1세트, 보조 타겟을 0.5세트로 세요.</li>
<li>우선 타겟은 2개까지 골라요. 그 타겟 운동을 그날 맨 앞으로 옮기고, 주 10세트가 될 때까지 1세트씩 더하자고 제안해요. 한 근육이 한 번에 11세트를 넘으면 더하지 않아요. 바꾸는 건 직접 눌러야 해요.</li></ul>
<h3>근거</h3>${refsHtml()}</div>`;
  OV.hidden = false; OV.scrollTop = 0; syncLock();
}
function goalRow(it, dayId) {
  const us = userSets(it).filter(s => s.t === 'N'), str = us.length > 0 && us.every(s => s.r <= 6), hyp = us.length > 0 && us.every(s => s.r > 6);
  return `<div class="grow">${thumb(it.e, 'sm')}<span class="n">${esc(exName(it.e))}<small>${esc(tText(target(it, false, dayId)))}</small></span><span class="tag${str ? ' t-up' : ''}">${str ? '근력' : hyp ? '근비대' : '섞임'}</span></div>`;
}
function openGoal() {
  const p = S.plan; if (!p) return;
  const r = ratio(p), g = hypOf(p), st = OV.hidden ? 0 : OV.scrollTop;
  const days = p.days.map((d, di) => d.ex.length ? `<div class="sech" style="margin-top:22px"><h3>Day ${di + 1}${dName(d, di) ? ' · ' + esc(dName(d, di)) : ''}</h3></div><div class="card list">${d.ex.map(it => goalRow(it, d.id)).join('')}</div>` : '').join('');
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="ov-close" aria-label="닫기">${I.back}</button><div class="ovt"><b>운동 목적</b></div></header>
<div class="wrap pkb"><p class="lab">근비대 비율</p><div class="seg big" role="group" aria-label="루틴 전체 근비대 비율">${HYPS.map(v => `<button data-a="goal-all" data-v="${v}" aria-pressed="${g === v}">${v}%</button>`).join('')}</div>
<p class="hint mt">${hypDesc(g)} 고르면 루틴 전체에 한 번에 적용돼요.</p>
<div class="card mt"><p class="lab">지금 루틴</p>${r ? `<div class="gl"><b>근력 ${r.s}</b><b>근비대 ${r.h}</b></div><div class="gbar"><i style="width:${r.s}%"></i></div>` : '<p class="empty-t">운동을 넣으면 계산돼요</p>'}<p class="hint mt">목표 6회 이하 본세트는 근력, 7회 이상은 근비대로 세요.</p></div>
${days}
<p class="hint sec">기록이 있는 운동은 추정 1RM(한 번에 들 수 있는 최대 무게를 어림한 값)을 써서, 1개 남기고 할 수 있는 무게로 시작 무게도 다시 잡아요. 세트마다 무게가 다른 운동과 맨몸 운동은 횟수만 바뀌어요. 운동 하나만 다르게 하려면 루틴에서 목표 횟수를 직접 바꾸면 돼요.</p></div>`;
  OV.hidden = false; OV.scrollTop = st; syncLock();
}
/* ---- backup: a file, or text to copy ---- */
const bkText = () => JSON.stringify({ app: 'nobler-log', v: 1, build: BUILD, at: Date.now(), docs: Object.fromEntries(Object.entries(store.docs).filter(([k]) => k !== 'active')) });
const bkDone = () => { lsSet('upset-bk', String(Date.now())); if (!OV.hidden && OV.querySelector('.bkw')) openData(OV.scrollTop); if (S.tab === 'home') scheduleRender(); };
function openData(top) {
  const where = store.mode === 'db' ? '계정에 저장돼요. 다른 기기에서도 같은 기록이 보여요.' : inClaude ? '지금은 이 기기 브라우저에만 저장돼요.' : SOLO ? '이 홈 화면 앱에 저장돼요. 앱을 지우거나 기기를 바꾸면 없어지니 가끔 백업해 두세요.' : '이 브라우저에 저장돼요. 브라우저 기록을 지우거나 기기를 바꾸면 없어지니 가끔 백업해 두세요.';
  const n = store.mode === 'db' ? localOnlyCount() : 0, has = S.plan || S.sessions.length, ago = daysAgo('upset-bk');
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="ov-close" aria-label="닫기">${I.back}</button><div class="ovt"><b>데이터 백업</b></div></header>
<div class="wrap pkb bkw"><p class="mute">${where}</p>${n ? `<div class="card mt mig"><span>이 브라우저에만 있는 기록 ${n}개</span><button class="btn sm" data-a="migrate">계정으로 옮기기</button></div>` : ''}
${has ? `<div class="card mt"><p class="lab">내보내기</p><p class="hint mt">운동 ${S.sessions.length}개와 루틴, 내 정보를 한 파일에 담아요. ${ago === Infinity ? '아직 백업한 적이 없어요.' : `마지막 백업은 ${ago < 1 ? '오늘' : `${Math.floor(ago)}일 전`}이에요.`}</p><div class="g2 mt"><button class="btn" data-a="bk-file">파일로 저장</button><button class="btn sub" data-a="bk-copy">글자로 복사</button></div></div>` : ''}
<div class="card mt"><p class="lab">가져오기</p><p class="hint mt">저장한 파일을 고르거나 복사한 글자를 붙여 넣어요. 지금 기록은 지우지 않고 합쳐요.</p><div class="g2 mt"><button class="btn sub" data-a="bk-open">파일 고르기</button><button class="btn sub" data-a="bk-import">글자 붙여 넣기</button></div></div>
${has ? copyLine() : ''}</div>`;
  OV.hidden = false; OV.scrollTop = top || 0; syncLock();
}
/* hand the file to the phone's share sheet where there is one (그곳에 파일에 저장이 있어요), otherwise download it */
async function giveFile(file) {
  if ((IOS || DROID) && navigator.canShare && navigator.share) { try { if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return 'share'; } } catch (e) { if (e && e.name === 'AbortError') return 'no'; } }
  if (INAPP) return 'fail';
  try { const u = URL.createObjectURL(file), a = document.createElement('a'); a.href = u; a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); return 'down'; } catch (e) { return 'fail'; }
}
