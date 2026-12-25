function progHtml() {
  const ss = S.sessions, mon = ymd().slice(0, 7), r4 = rate4();
  let h = `<section class="sec kpis"><div class="card"><b>${ss.length}</b><span>총 운동</span></div><div class="card"><b>${ss.filter(s => s.date.startsWith(mon)).length}</b><span>이번 달</span></div><div class="card"><b>${r4.n ? Math.round(r4.ok / r4.n * 100) + '%' : '–'}</b><span>과부하 달성</span></div></section>`;
  const pv = S.pv === 'e' ? 'e' : 'b';
  h += storyRow() + bodyRow() + `<div class="seg pvs" role="group" aria-label="성장 보기">${[['b', '부위'], ['e', '운동']].map(([v, l]) => `<button data-a="pv" data-v="${v}" aria-pressed="${pv === v}">${l}</button>`).join('')}</div>`;
  if (pv === 'b') { S.cd = null; return h + mapSecHtml() + musSecHtml() + tgGrowthHtml(); }
  const keys = histKeys(), ids = keys.map(o => o.k);
  if (!ids.length) { S.cd = null; h += '<section class="sec card"><p class="lab">운동별 성장</p><p class="empty-t">같은 운동을 두 번 하면 무게 변화가 선으로 그려져요.</p></section>'; }
  else {
    if (!S.pex || !ids.includes(S.pex)) S.pex = ids[0];
    const K = keys.find(o => o.k === S.pex), E = K.e, H = K.H, as = H.some(x => x.w < 0), bw = !as && H.every(x => !x.w), noE = H.every(x => !x.b15), noBW = BWL.has(E) && !as && !bw && H.some(x => !x.b15);
    const m = as ? 'a' : bw ? 'r' : (S.pm === 'e' && noE) ? 'w' : S.pm;
    const label = m === 'a' ? '보조 무게' : m === 'r' ? (isT(E) ? '최대 시간' : '최대 반복') : m === 'w' ? '최고 무게' : '추정 1RM', unit = m === 'r' ? ru(E) : uOf(E);
    const val = x => m === 'a' ? toU(E, Math.max(0, -x.w)) : m === 'r' ? x.maxr : m === 'w' ? toU(E, x.w) : +toU(E, x.b15).toFixed(1);
    const src = m === 'e' ? H.filter(x => x.b15 > 0) : H, rough = x => m === 'e' && x.b15 > x.best + 0.01;
    S.cd = src.slice().reverse().map(x => ({ x: x.ts, y: val(x), date: x.date, set: topSetE(x, E), far: rough(x) }));
    S.clabel = label; S.cunit = unit;
    const first = S.cd[0].y, last = S.cd[S.cd.length - 1].y, best = m === 'a' ? Math.min(...S.cd.map(q => q.y)) : Math.max(...S.cd.map(q => q.y)), diff = +(last - first).toFixed(1), good = m === 'a' ? diff < 0 : diff > 0;
    const nm = hkName(K);
    h += `<section class="sec"><div class="sech"><h3>운동별 성장</h3></div><div class="chips" role="group" aria-label="운동 선택">${keys.map(o => `<button data-a="pex" data-v="${esc(o.k)}" aria-pressed="${o.k === S.pex}">${esc(hkName(o))}</button>`).join('')}</div></section>
<section class="card mt"><div class="ch"><h2>${esc(nm)}</h2>${bw || as ? '' : `<div class="seg sm" role="group" aria-label="지표"><button data-a="pm" data-v="e" aria-pressed="${S.pm === 'e'}">추정 1RM</button><button data-a="pm" data-v="w" aria-pressed="${S.pm === 'w'}">최고 무게</button></div>`}</div>
<div class="kv"><div><b>${fmt(last)}</b><span>최근${m === 'a' ? ' 보조' : ''} ${unit}</span></div><div><b>${fmt(best)}</b><span>${m === 'a' ? '최소 보조' : '최고'} ${unit}</span></div><div><b class="${good ? 'g' : ''}">${diff > 0 ? '+' : diff < 0 ? '−' : ''}${fmt(Math.abs(diff))}</b><span>첫 기록 대비</span></div></div>
<div class="cw">${S.cd.length > 1 ? `<svg id="chart" role="img" aria-label="${esc(nm)} ${label} 변화"></svg><div id="tip" class="tip" hidden></div>` : '<p class="one">한 번 더 하면 그래프가 그려져요</p>'}</div>
<p class="hint">${m === 'a' ? '보조 무게예요. 줄수록 좋아요' : m === 'r' ? (isT(E) ? '가장 오래 버틴 시간으로 보여요' : '맨몸 운동은 최대 반복으로 보여요') : m === 'w' && S.pm === 'e' ? (BWL.has(E) ? '몸무게를 넣으면 몸무게까지 더해서 추정 1RM을 계산해요. 지금은 더한 무게만 보여요' : `${REPX}회 이하 세트가 없어 최고 무게로 보여요`) : m === 'e' ? `추정 1RM은 한 번에 들 수 있는 최대 무게를 어림한 값이에요. ${REPX}회 이하 본세트로 계산해요.${BWL.has(E) ? ' 이 운동은 그때 몸무게까지 더했어요.' : ''}${S.cd.some(q => q.far) ? ' 속이 빈 점은 11~15회 세트로 계산해서 덜 정확해요.' : ''}` : '세트 중 가장 무거운 무게예요'}</p>${noBW ? '<button class="btn sub mt" data-a="me-open" data-v="w">몸무게 넣기</button>' : ''}</section>
<section class="sec card tbl"><table><thead><tr><th>날짜</th><th>최고 세트</th><th>${label}</th><th>결과</th></tr></thead><tbody>${H.slice(0, 12).map(x => `<tr><td>${md(x.date)}</td><td>${esc(topSetE(x, E))}</td><td>${m === 'e' && !x.b15 ? '–' : fmt(val(x))}</td><td>${resTag(x.res, x.deload, x.dn)}</td></tr>`).join('')}</tbody></table></section>`;
  }
  return h;
}
/* sets per muscle: done in the last 7 days (bar) against what the routine plans for a week (number) */
function musWeek() {
  const W = win7(), m = {};
  for (const s of S.sessions) {
    if (!inWin(s, W) || s.deload) continue;
    for (const x of s.ex || []) { const i = exInfo(x.e), n = (x.sets || []).filter(q => q.t !== 'W').length; if (!i || !n) continue; const pm = muscleOf(i); m[pm] = (m[pm] || 0) + n; (i.s || []).forEach(k => { m[k] = (m[k] || 0) + n / 2; }); }
  }
  return m;
}
function musSecHtml() {
  const v = S.plan ? volume(S.plan) : { wk: {}, per: [] }, a = musWeek(), rows = MORDER.filter(k => (v.wk[k] || 0) > 0 || (a[k] || 0) > 0);
  const head = '<div class="sech"><h3>근육별 주간 세트</h3><span>최근 7일 / 루틴</span></div>';
  if (!rows.length) return `<section class="sec card inh">${head}<div><p class="empty-t">운동을 넣으면 근육별 주간 세트가 보여요.</p></div></section>`;
  const max = Math.max(REFSETS * 2, ...rows.map(k => Math.max(v.wk[k] || 0, a[k] || 0))), warn = [];
  v.per.forEach((m, di) => Object.entries(m).forEach(([k, n]) => { if (n > CAP + 0.01) warn.push(`Day ${di + 1} ${MUS[k]} ${fmt(n)}세트: 한 번에 약 ${CAP}세트를 넘으면 추가 효과가 뚜렷하지 않아요`); }));
  const hv = n => fmt(Math.round((n || 0) * 2) / 2);
  return `<section class="sec card inh">${head}<div><div class="vol">${rows.map(k => `<div class="vr"><span class="vn">${MUS[k]}</span><span class="vb"><i style="width:${((a[k] || 0) / max * 100).toFixed(1)}%"></i>${v.wk[k] ? `<u style="left:${(v.wk[k] / max * 100).toFixed(1)}%"></u>` : ''}<b style="left:${(REFSETS / max * 100).toFixed(1)}%"></b></span><span class="vv">${hv(a[k])}<small> / ${hv(v.wk[k])}</small></span></div>`).join('')}</div>
<p class="vlg"><span><i class="a"></i>최근 7일 한 세트</span><span><i class="p"></i>루틴 한 주 계획</span><span><i class="r"></i>주 ${REFSETS}세트</span></p>
<p class="hint mt">보조로 쓰인 세트는 0.5로 셌어요. 예: 벤치프레스는 전면 어깨, 숄더 프레스는 측면 어깨, 로우는 후면 어깨.</p>${warn.length ? `<ul class="warn">${warn.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}</div></section>`;
}
function volHtml(p) {
  const v = volume(p), rows = MORDER.filter(k => (v.wk[k] || 0) > 0);
  if (!rows.length) return '<p class="empty-t">운동을 넣으면 근육별 주간 세트가 보여요.</p>';
  const max = Math.max(REFSETS * 2, ...rows.map(k => v.wk[k])), warn = [];
  v.per.forEach((m, di) => Object.entries(m).forEach(([k, s]) => { if (s > CAP + 0.01) warn.push(`Day ${di + 1} ${MUS[k]} ${fmt(s)}세트: 한 번에 약 ${CAP}세트를 넘으면 추가 효과가 뚜렷하지 않아요`); }));
  return `<div class="vol">${rows.map(k => `<div class="vr"><span class="vn">${MUS[k]}</span><span class="vb"><i style="width:${(v.wk[k] / max * 100).toFixed(1)}%"></i><b style="left:${(REFSETS / max * 100).toFixed(1)}%"></b></span><span class="vv">${fmt(Math.round(v.wk[k] * 2) / 2)}</span></div>`).join('')}</div>
<p class="hint mt">흰 선은 주 ${REFSETS}세트예요. 보조로 쓰인 세트는 0.5로 셌어요. 예: 벤치프레스는 전면 어깨, 숄더 프레스는 측면 어깨, 로우는 후면 어깨.</p>${warn.length ? `<ul class="warn">${warn.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}`;
}
const chartRO = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => drawChart()) : null;
function mountChart() {
  if (chartRO) chartRO.disconnect();
  const svg = document.getElementById('chart'); if (!svg) return;
  if (chartRO) chartRO.observe(svg);
  svg.addEventListener('pointermove', chartPtr);
  svg.addEventListener('pointerdown', chartPtr);
  svg.addEventListener('pointerleave', () => { const t = document.getElementById('tip'); if (t) t.hidden = true; const l = svg.querySelector('#cx'); if (l) l.setAttribute('opacity', 0); });
  drawChart();
}
const niceStep = raw => { const p = 10 ** Math.floor(Math.log10(raw || 1)), m = raw / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; };
function drawChart() {
  const svg = document.getElementById('chart'), pts = S.cd; if (!svg || !pts || pts.length < 2) return;
  const W = Math.max(260, svg.clientWidth || 320), H = 220, pl = 46, pr = 14, pt = 40, pb = 30;
  let lo = Math.min(...pts.map(p => p.y)), hi = Math.max(...pts.map(p => p.y));
  if (hi - lo < 2) { lo -= 2; hi += 2; }
  const padY = (hi - lo) * 0.12; lo = Math.max(0, lo - padY); hi += padY;
  const step = niceStep((hi - lo) / 3); lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
  const x0 = pts[0].x, x1 = pts[pts.length - 1].x, span = Math.max(1, x1 - x0);
  const X = x => pl + (x - x0) / span * (W - pl - pr), Y = y => pt + (1 - (y - lo) / (hi - lo)) * (H - pt - pb);
  let g = '';
  for (let v = lo; v <= hi + 1e-9; v += step) g += `<line x1="${pl}" x2="${W - pr}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="var(--line)"/><text x="${pl - 8}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end" font-size="13" fill="var(--mute)">${fmt(v)}</text>`;
  g += `<path d="${pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join('')}" fill="none" stroke="var(--vi2)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  g += pts.map(p => `<circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="4.5"${p.far ? ' class="far"' : ''} fill="var(--vi2)" stroke="var(--s1)" stroke-width="2"/>`).join('');
  g += `<text x="${pl}" y="${H - 8}" font-size="13" fill="var(--mute)">${md(pts[0].date)}</text><text x="${W - pr}" y="${H - 8}" font-size="13" fill="var(--mute)" text-anchor="end">${md(pts[pts.length - 1].date)}</text>`;
  g += `<line id="cx" x1="0" x2="0" y1="${pt}" y2="${H - pb}" stroke="var(--mute)" stroke-dasharray="3 3" opacity="0"/>`;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H); svg.innerHTML = g;
  S.cx = { X, W, pts };
}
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
  return `<ul class="refs">${REFS.map(([k, lv, t, s]) => `<li><b>${k}<span class="lv" role="button" tabindex="0" data-a="ev">${lv}</span></b><p>${t}</p>${s.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${n}</a>`).join('')}</li>`).join('')}</ul>`;
}
