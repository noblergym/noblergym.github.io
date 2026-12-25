function openHub() {
  const p = S.plan; if (!p) return;
  const r = weekReport(), F0 = coachFindings(r), f = focusOf(F0, r), L = liftStates(p).sort((a, b) => CORD.indexOf(a.st) - CORD.indexOf(b.st)), ef = effortStats(14), es = effortSay(ef), AU = auditPlan(p), wk = attend4(), plan = r.plan || 0, mx = Math.max(1, plan, ...wk);
  const cnt = CORD.map(k => [k, L.filter(o => o.st === k).length]).filter(q => q[1]);
  const row = o => { const a = o.H[0]; return `<button class="lr static hubr" data-a="coach" data-d="${o.di}" data-x="${o.xi}" data-h="1">${thumb(o.it.e, 'sm', tzOf(o.it))}<span class="n">${esc(exName(o.it.e))}<small>${a ? `${esc(prevStrE(a, o.it.e))} · ${agoStr(o.gap)}` : '아직 기록이 없어요'}</small>${trailHtml(o)}</span>${stTag(o)}</button>`; };
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="ov-close" aria-label="닫기">${I.back}</button><div class="ovt"><b>코치</b><span>기록으로 본 지금 상태</span></div></header>
<div class="wrap su hubw"><div class="card"><p class="lab vi">지금 가장 중요한 것</p><p class="cf">${esc(f.t)}</p>${f.s ? `<p class="cfs">${esc(f.s)}${f.ev ? ' ' + evs(f.ev) : ''}</p>` : ''}${f.d != null ? `<button class="btn sub mt" data-a="coach" data-d="${f.d}" data-x="${f.x}" data-h="1">방법 보기</button>` : f.id === 'sys' ? '<button class="btn sub mt" data-a="coach-deload" data-k="">7일 가볍게 하기 (디로딩)</button>' : ''}</div>
${F0.some(x => x.id === 'sys') ? slpCard('', false) : ''}<div class="card"><p class="lab">운동별 상태</p>${cnt.length ? `<p class="hint">${cnt.map(([k, n]) => `${CST[k]} ${n}`).join(' · ')}</p>` : ''}<div class="hubl">${hubList(L, row)}</div>
<p class="hint mt">하락은 2번 연속 줄었을 때, 정체는 같은 무게에서 3번 늘지 않았을 때만 표시해요. 한 번의 기록으로는 판정하지 않아요. ${evs('앱 규칙')}</p></div>
<div class="card"><p class="lab">세트 강도 · 최근 14일</p>${effHtml(ef)}${es ? `<div class="cz mt"><b>${esc(es.t)}</b>${es.s ? `<p>${esc(es.s)}</p>` : ''}${evs(es.ev)}</div>` : ''}</div>
${chkHub(p)}<div class="card"><p class="lab">출석 · 최근 4주</p><div class="at4" role="img" aria-label="주별 운동 횟수: ${wk.map((n, i) => `${i === 3 ? '최근 7일' : `${3 - i}주 전`} ${n}회`).join(', ')}">${wk.map((n, i) => `<div><span class="ab"><i style="height:${Math.round(n / mx * 100)}%"></i></span><b>${n}</b><small>${i === 3 ? '최근 7일' : `${3 - i}주 전`}</small></div>`).join('')}</div>
${(h => h.some(q => q[1]) ? `<p class="hint mt hit4">주별 과부하 달성: ${h.map(q => q[1] ? `${q[0]}/${q[1]}` : '–').join(' → ')}</p>` : '')(hit4())}
<p class="hint mt">${plan ? `계획은 주 ${plan}회예요. ` : ''}바쁜 주에는 횟수가 줄어도 무게를 지키면 근력과 근육은 꽤 오래 유지됐어요. ${evs('리뷰')}</p></div>
<div class="card"><p class="lab">루틴</p><p class="cfs">${auditSay(AU)}</p><button class="btn sub mt" data-a="audit" data-h="1">루틴 점검 열기</button></div>
${fold(`<span class="lab">코칭 기준${expOf() ? ` · ${EXPN[expOf()]}` : ''}</span>`, `<ul>${coachBasis().map(t => `<li>${t}</li>`).join('')}</ul><p class="hint mt">${evs('2009년 지침 · 무작위 대조 · 앱 규칙')} 경력은 설정 탭의 사용 방식에서 바꿔요.</p>`, 'card prn')}
${fold('<span class="lab">코칭 원칙</span>', `<ul><li>한 번의 기록으로 판정하지 않아요.</li><li>기록에 보이는 이유만 말하고, 안 보이면 모른다고 해요.</li><li>루틴은 직접 정해요. 앱은 제안만 하고, 바꾸는 건 직접 눌러야 해요.</li><li>같은 자세, 같은 가동 범위로 한 기록끼리만 비교가 돼요. 반동이 늘거나 범위가 줄어서 오른 숫자는 과부하가 아니에요(현장 방법).</li><li>모든 코칭에 근거 수준을 붙여요. 연구가 없는 방법은 현장 방법이라고 적어요.</li></ul><div class="row-c"><button class="lk vi" data-a="rules">규칙과 근거 보기</button></div>`, 'card prn')}
<button class="card linkrow" data-a="facts" data-h="1"><span>헬스 상식 팩트체크<small>자주 듣는 말 ${FACTS.length}가지를 연구와 나란히</small></span>${I.chev}</button></div>`;
  OV.hidden = false; OV.scrollTop = 0; syncLock();
}

/* ---- coach: common gym claims against the evidence this app already cites (every source is an entry in REFS) ---- */
const FV = { n: '근거와 달라요', h: '반만 맞아요', m: '근거가 엇갈려요' };
const FACTS = [
  ['유산소를 하면 근육이 빠진다', 'n', '근력 운동에 유산소를 더한 그룹과 근력 운동만 한 그룹은 근육 크기와 최대 근력이 비슷하게 늘었어요. 다만 빠르게 힘을 내는 능력은 덜 늘 수 있었어요. 폭발력이 중요하면 다른 시간에 나눠서 하는 게 나아요.', '메타분석', [['유산소와 같이 하기', 'Schumann 2022']]],
  ['단백질은 많이 먹을수록 근육이 커진다', 'h', '단백질을 더 챙기면 근력 운동으로 느는 근육이 조금 더 늘었어요. 하지만 하루에 체중 1kg당 1.6g쯤을 넘기면 더 늘지 않았어요. 성인을 본 연구예요.', '메타분석', [['단백질', 'Morton 2018']]],
  ['실패까지 가야 근육이 큰다', 'h', '세트를 실패 지점(더는 못 드는 순간)에 가깝게 끝낼수록 근육이 더 큰 건 맞아요. 하지만 끝까지 간 것과 1~2개 남긴 것은 비슷하게 컸고, 끝까지 가면 피로가 더 컸어요.', '메타회귀 · 무작위 대조', [['RIR', 'Robinson 2024'], ['RIR', 'Refalo 2024'], ['끝까지 가기와 피로', 'Refalo 2023']]],
  ['점진적 과부하는 성장의 결과일 뿐이다', 'h', '근육이 커지고 강해져야 무게와 횟수가 느는 건 맞아요. 하지만 같은 무게와 횟수는 점점 쉬워져서, 올리지 않으면 세트가 한계에서 멀어져요. 무게를 올린 그룹과 횟수를 올린 그룹은 둘 다 컸고 근비대는 비슷했어요.', '무작위 대조 · 공식 지침', [['횟수 늘리기', 'Plotkin 2022'], ['점진적 과부하', 'ACSM 2009']]],
  ['분할이 근성장을 좌우한다', 'm', '주간 세트를 같게 맞추면 주 2회가 1회보다 나았다는 메타분석과, 1회와 2~3회가 비슷했다는 리뷰가 있어요. 그래서 앱은 분할보다 주간 세트를 먼저 봐요. 주간 세트는 많을수록 근육이 더 컸어요.', '메타분석 · 리뷰', [['운동 빈도', 'Schoenfeld 2016'], ['운동 빈도', 'Grgic 2019'], ['근육별 주간 세트', 'Schoenfeld 2017']]],
  ['무거운 무게로 해야 근육이 큰다', 'n', '근비대는 무거운 무게(적은 횟수)와 가벼운 무게(많은 횟수)에서 비슷했어요. 1RM 근력은 무거운 무게에서 더 늘었어요.', '메타분석', [['운동 목적 · 반복 범위', 'Schoenfeld 2017'], ['운동 목적 · 반복 범위', 'Lopez 2021']]],
  ['프리웨이트가 머신보다 근육을 더 키운다', 'n', '직접 비교한 연구를 모으면 근비대에 차이가 없었어요. 근력은 연습한 방식에서 더 늘었어요.', '메타분석', [['대체 운동 추천', 'Haugen 2023']]],
  ['며칠만 쉬어도 근손실이 온다', 'n', '3주를 쉰 연구들에서는 근력과 근육 크기가 줄지 않았어요. 10주를 쉰 사람들도 다시 시작한 지 5주 만에 쉬기 전 수준으로 돌아왔어요. 오래 쉴수록 근력이 더 주는 건 맞아요.', '무작위 대조 · 메타분석', [['쉬었다 돌아올 때', 'Ogasawara 2011'], ['쉬었다 돌아올 때', 'Halonen 2024'], ['쉬었다 돌아올 때', 'Bosquet 2013']]],
  ['세트 사이는 짧게 쉬어야 근육이 큰다', 'n', '60초보다 길게 쉬는 쪽이 근비대에 조금 유리했고, 90초를 넘으면 차이가 거의 없었어요.', '메타분석', [['휴식 시간', 'Singer 2024']]],
  ['큰 운동을 먼저 해야 근육이 큰다', 'h', '근비대는 순서와 상관없었어요. 근력은 세션 앞쪽에 한 운동에서 더 늘었어요. 그래서 근력을 늘리고 싶은 운동만 앞에 두면 돼요.', '메타분석', [['우선 타겟', 'Nunes 2021']]],
  ['드롭세트가 일반 세트보다 근육을 더 키운다', 'n', '드롭세트와 일반 세트의 근비대와 근력 증가는 비슷했어요. 대신 시간이 덜 걸렸어요.', '메타분석', [['드롭세트', 'Sødal 2023']]],
  ['세트는 많이 할수록 좋다', 'h', '주간 세트가 많을수록 근육이 더 컸지만 늘어나는 폭은 점점 줄었어요. 한 근육을 한 번에 약 11세트 넘게 하면 추가 효과가 뚜렷하지 않았어요.', '메타분석', [['근육별 주간 세트', 'Schoenfeld 2017'], ['근육별 주간 세트', 'Pelland 2026'], ['근육별 주간 세트', 'Remmert 2026']]],
  ['기록이 한 번 떨어지면 뭔가 잘못된 거다', 'n', '같은 사람이 1RM을 다시 재도 결과가 4% 안팎 달랐어요. 그래서 앱은 2번 연속 줄었을 때만 알려요.', '체계적 문헌고찰 · 앱 규칙', [['코칭 판정 기준', 'Grgic 2020']]],
  ['RIR은 스스로 정확히 안다', 'n', '사람들은 RIR(실패까지 남은 횟수)을 실제보다 평균 1회쯤 적게 어림했어요. 실패에 가까울수록 조금 더 정확했어요. 그래서 코칭에서는 가끔 점검 세트로 느낌과 실제의 차이를 재서, RIR을 보정해서 읽어요(현장 방법 · 앱 규칙).', '탐색적 메타분석', [['RIR 어림', 'Halperin 2022']]]
];
const refA = (k, n) => { const r = REFS.find(q => q[0] === k), u = r && r[3].find(q => q[0] === n); return u ? `<a href="${u[1]}" target="_blank" rel="noopener">${u[0]}</a>` : ''; };
function openFacts(hub) {
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="${hub ? 'hub' : 'ov-close'}" aria-label="${hub ? '코치로 돌아가기' : '닫기'}">${I.back}</button><div class="ovt"><b>헬스 상식 팩트체크</b><span>앱이 쓰는 연구로 확인한 ${FACTS.length}가지</span></div></header>
<div class="wrap su fcw"${hub ? ' data-hub="1"' : ''}><p class="hint">헬스장에서 자주 듣는 말을 연구 결과와 나란히 놓았어요. 연구는 평균을 말하고, 사람마다 다를 수 있어요.</p>
${FACTS.map(([c, v, t, lv, src]) => `<div class="card fct"><span class="tag ${v === 'n' ? 't-dn' : v === 'h' ? 't-st' : ''}">${FV[v]}</span><h2 class="h2">“${c}”</h2><p class="hint mt">${t}</p><div class="fsrc">${evs(lv)}${src.map(q => refA(q[0], q[1])).join('')}</div></div>`).join('')}
<div class="row-c"><button class="lk vi" data-a="rules">규칙과 근거 전체 보기</button></div></div>`;
  OV.hidden = false; OV.scrollTop = 0; syncLock();
}

/* ---- coach: the routine itself (what the plan says, against the evidence; nothing here is judged on taste) ---- */
function auditFix(p, k, v) {
  let best = null;
  p.days.forEach((d, di) => d.ex.forEach((it, xi) => {
    const x = exInfo(it.e), n = wsets(it); if (!x || muscleOf(x) !== k || !n || n >= 6 || ((v.per[di] || {})[k] || 0) + 1 > CAP + 1e-9) return;
    if (!best || n < best.n) best = { d: di, x: xi, n };
  }));
  return best;
}
function auditPlan(p) {
  const A = { few: [], low: [], zero: [], side: [], cap: [], skip: [], pri: 0 };
  if (!p || !p.days.some(d => d.ex.length)) return A;
  const v = volume(p), skip = new Set(Array.isArray(p.audZ) ? p.audZ : []);
  const direct = new Set(p.days.flatMap(d => d.ex.map(it => { const x = exInfo(it.e); return x && wsets(it) ? muscleOf(x) : null; }).filter(Boolean)));
  for (const k of MORDER) {
    const n = v.wk[k] || 0;
    if (MINOR.has(k) && !direct.has(k)) continue;                    // adductors and forearms are only checked when trained directly
    if (!n) { if (k !== 'fdelt' && k !== 'rdelt') (skip.has(k) ? A.skip : A.zero).push(k); continue; }
    if (!direct.has(k)) { if (n < REFSETS) A.side.push([k, n]); continue; }
    if (n < REFSETS) (n < 5 ? A.few : A.low).push({ k, n, fix: auditFix(p, k, v) });
  }
  A.few.sort((a, b) => a.n - b.n); A.low.sort((a, b) => a.n - b.n);
  v.per.forEach((m, di) => Object.entries(m).forEach(([k, n]) => { if (n > CAP + 0.01) A.cap.push({ d: di, k, n }); }));
  A.pri = sum(priList(p).map(k => priSug(p, k).filter(q => q.v).length));
  return A;
}
const auditCount = A => A.few.length + A.cap.length + (A.zero.length ? 1 : 0) + (A.pri ? 1 : 0);
const auditSay = A => { const n = auditCount(A); return n ? `근거 기준으로 손볼 곳이 ${n}가지 있어요.` : A.low.length ? (seasoned() ? `크게 손볼 곳은 없어요. 경력자가 세트를 늘려 볼 부위가 ${A.low.length}곳 있어요.` : '크게 손볼 곳은 없어요. 세트를 더 늘릴 수 있는 부위가 있어요.') : '근거 기준으로 손볼 곳이 없어요.'; };
function auditCard(p) {
  if (!isCoach() || !p.days.some(d => d.ex.length)) return '';
  const A = auditPlan(p);
  return `<section class="sec"><button class="card linkrow" data-a="audit"><span>루틴 점검<small>${esc(auditSay(A).replace(/\.$/, ''))}</small></span>${I.chev}</button></section>`;
}
function openAudit(hub, top) {
  const p = S.plan; if (!p) return;
  const A = auditPlan(p), v = volume(p), n = auditCount(A), exN = sum(p.days.map(d => d.ex.length)), tot = sum(p.days.flatMap(d => d.ex.map(wsets))), h = hub ? ' data-h="1"' : '';
  const bars = MORDER.filter(k => (v.wk[k] || 0) > 0).map(k => `<div class="mb"><span>${MUS[k]}</span><div class="mbar"><i${v.wk[k] < REFSETS ? ' class="low"' : ''} style="width:${Math.min(100, v.wk[k] / 20 * 100)}%"></i></div><b>${half(v.wk[k])}</b></div>`).join('');
  const lowRow = q => { const it = q.fix && p.days[q.fix.d].ex[q.fix.x]; return `<div class="aur"><span class="n">${MUS[q.k]} <b>주 ${half(q.n)}세트</b><small>${it ? `${esc(exName(it.e))} ${q.fix.n} → ${q.fix.n + 1}세트` : '한 번에 11세트를 넘지 않게, 다른 날에 운동을 넣어야 늘릴 수 있어요'}</small></span>${it ? `<button class="btn sub sm" data-a="aud-add" data-k="${q.k}"${h} aria-label="${esc(exName(it.e))} 세트 하나 더하기">세트 +1</button>` : ''}</div>`; };
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="${hub ? 'hub' : 'ov-close'}" aria-label="${hub ? '코치로 돌아가기' : '닫기'}">${I.back}</button><div class="ovt"><b>루틴 점검</b><span>${esc(p.name || `주 ${weekCount(p)}회 루틴`)}</span></div></header>
<div class="wrap su audw"${hub ? ' data-hub="1"' : ''}><div class="card"><p class="lab vi">점검 결과</p><p class="cf">${auditSay(A)}</p><p class="hint mt">주 ${weekCount(p)}회 · 운동 ${exN}개 · 본세트 ${tot}개예요. 루틴은 직접 정하고, 앱은 연구와 다른 점만 알려요. 바꾸는 건 직접 눌러야 해요.</p></div>
${A.few.length ? `<div class="card"><p class="lab">세트가 적은 부위 · 주 5세트 미만</p>${A.few.map(lowRow).join('')}<p class="hint mt">세트가 많을수록 근육이 더 컸어요. 5세트라는 기준은 앱 규칙이에요. ${evs('메타분석 · 앱 규칙')}</p></div>` : ''}
${A.low.length ? `<div class="card"><p class="lab">더 늘릴 수 있는 부위 · 주 5~9세트</p>${A.low.map(lowRow).join('')}<p class="hint mt">10세트보다 적어도 근육은 커요. 다만 주 10세트 이상에서 더 컸고, 늘어나는 폭은 점점 줄었어요. 꼭 늘려야 하는 건 아니에요. ${evs('메타분석')}${seasoned() ? ` 운동 경력자 34명을 8주 동안 본 연구에서도 세트가 많은 쪽이 팔 앞쪽과 허벅지가 더 컸어요. 삼두는 차이가 뚜렷하지 않았어요. ${evs('무작위 대조')}` : ''}</p></div>` : ''}
${A.cap.length ? `<div class="card"><p class="lab">한 번에 몰린 부위</p>${A.cap.map(q => `<div class="aur"><span class="n">Day ${q.d + 1} · ${MUS[q.k]} <b>${half(q.n)}세트</b></span></div>`).join('')}<p class="hint mt">한 근육을 한 번에 약 ${CAP}세트 넘게 하면 추가 효과가 뚜렷하지 않았어요. 넘는 세트는 다른 날로 옮길 수 있어요. ${evs('메타분석')}</p></div>` : ''}
${A.zero.length ? `<div class="card"><p class="lab">루틴에 없는 부위</p><p class="cfs">${A.zero.map(k => MUS[k]).join(', ')}</p><p class="hint mt">이 부위를 쓰는 운동이 루틴에 하나도 없어요. 일부러 뺐다면 그대로 두면 돼요.</p><button class="btn sub mt" data-a="aud-skip"${h}>일부러 뺐어요</button></div>` : ''}
${A.pri ? `<div class="card"><p class="lab">우선 타겟</p><p class="cfs">우선 타겟에 적용할 수 있는 제안이 ${A.pri}개 있어요.</p><button class="btn sub mt" data-a="pri-open">우선 타겟 열기</button></div>` : ''}
${A.side.length ? `<div class="card"><p class="lab">보조로만 쓰이는 부위</p><p class="cfs">${A.side.map(([k, x]) => `${MUS[k]} ${half(x)}`).join(' · ')}</p><p class="hint mt">직접 하는 운동은 없고 다른 운동에서 같이 쓰여서 0.5세트씩 센 값이에요. 더 키우고 싶은 부위라면 직접 하는 운동을 넣어요. ${evs('앱 규칙')}</p></div>` : ''}
<div class="card"><p class="lab">부위별 주간 세트 · 루틴 계획</p>${bars || '<p class="empty-t">운동을 넣으면 보여요</p>'}<p class="hint mt">세로선이 주 10세트예요. 보조로 쓰인 근육은 0.5세트로 셌어요.${A.skip.length ? ` 일부러 뺀 부위: ${A.skip.map(k => MUS[k]).join(', ')}. <button class="lk vi inl" data-a="aud-back"${h}>다시 점검하기</button>` : ''}</p></div>
<div class="card prn"><p class="lab">일부러 지적하지 않는 것</p><ul><li>분할과 부위별 주당 횟수: 주 2회가 더 낫다는 분석과 1회와 비슷하다는 리뷰가 엇갈려요. 그래서 분할보다 주간 세트를 먼저 봐요. ${evs('메타분석 · 리뷰')}</li><li>운동 순서: 근비대는 순서와 상관없었어요. 근력을 늘리고 싶은 운동만 앞에 두면 돼요. ${evs('메타분석')}</li><li>기구 종류: 프리웨이트와 머신의 근비대는 차이가 없었어요. ${evs('메타분석')}</li><li>횟수 범위: 근비대는 무거운 무게(적은 횟수)와 가벼운 무게(많은 횟수)에서 비슷했어요. ${evs('메타분석')}</li></ul></div></div>`;
  OV.hidden = false; OV.scrollTop = top || 0; syncLock();
}

/* ---- coach: after a workout (what today's log shows, three lines at most) ---- */
function sessMemo0(s) {
  if (s.deload) return [];
  const M = [], W = s.ex.filter(x => !isT(x.e)).flatMap(x => (x.sets || []).filter(q => q.t !== 'W').map(q => ({ rir: rirRead(q.rir), raw: q.rir, c: isComp(exInfo(x.e)) }))), R = W.filter(q => q.rir != null);
  const C = s.ex.filter(x => x.cw > 0);
  if (C.length) M.push({ t: `시작 무게를 찾았어요: ${C.slice(0, 3).map(x => `${x.name} ${wStrE(x.e, x.cw)}`).join(', ')}${C.length > 3 ? ` 외 ${C.length - 3}개` : ''}`, s: '루틴에 이 무게를 넣었어요. 다음 운동은 여기서 목표 횟수로 시작해요.', ev: '메타분석 · 앱 규칙' });
  if (wholeDown(s)) {
    const n = 1 + sysDown(s.id);          // this session, then the ones before it (it may not be in the list yet)
    M.push(n >= 2 ? { t: `${n}번 연속으로 여러 종목이 같이 떨어졌어요.`, s: '회복이 밀렸다는 신호일 수 있어요. 무게는 그대로 두고 세트를 절반으로 줄이는 디로딩을 해 볼 만해요.', ev: '전문가 합의 · 근거 적음', dl: !isDeloadWeek() }
      : { t: '오늘은 여러 종목이 같이 떨어졌어요.', s: '하루 컨디션일 수 있어요. 같은 사람이 1RM을 다시 재도 결과가 4% 안팎 달랐어요. 다음에도 이어지면 알려 드릴게요.', ev: '체계적 문헌고찰' });
  }
  if (R.length >= 4) {
    const easy = R.filter(q => q.rir >= 3).length, c = R.filter(q => q.c), c0 = c.filter(q => q.raw === 0).length, ok = R.filter(q => q.rir <= 2).length;
    if (easy * 2 >= R.length) M.push({ t: `3개 이상 남기고 끝낸 세트가 ${R.length}개 중 ${easy}개였어요${kNote()}.`, s: '다음엔 1~2개만 남을 때까지 가 보세요. 목표 횟수를 넘겨도 돼요.', ev: '메타회귀 · 무작위 대조' });
    else if (c.length >= 4 && c0 * 10 >= c.length * 6) M.push({ t: `복합 운동 ${c.length}세트 중 ${c0}세트를 끝까지 갔어요.`, s: '1~2개 남겨도 근육은 비슷하게 컸고, 뒤 세트 횟수는 덜 줄었어요.', ev: '무작위 대조 · 무작위 교차' });
    else if (ok * 10 >= R.length * 7) M.push({ t: `세트 ${R.length}개 중 ${ok}개를 0~2개 남기고 끝냈어요${kNote()}. 강도가 좋았어요.`, s: '', ev: '메타회귀 · 무작위 대조' });
  } else if (W.length >= 6 && !R.length) M.push({ t: '세트 뒤에 RIR을 누르면 코칭이 더 정확해져요.', s: '세트를 체크한 뒤 몇 개 더 할 수 있었는지 숫자 하나만 눌러요.', ev: '앱 규칙' });
  for (const x of s.ex) {
    if (isT(x.e)) continue; const d = dropOf(perf(x));
    if (d) { M.push({ t: `${x.name}: 첫 세트 ${d.a}회에서 마지막 세트 ${d.z}회로 줄었어요.`, s: '끝까지 가면 뒤 세트가 줄어드는 건 자연스러워요. 횟수를 지키고 싶으면 휴식을 늘리거나 앞 세트를 1~2개 남겨요.', ev: '무작위 교차' }); break; }
  }
  return M.slice(0, 3);
}
function memoHtml(s) {
  if (!isCoach()) return '';
  const M = sessMemo(s); if (!M.length) return '';
  return `<section class="card mt memo2"><h2 class="h2">코치 메모</h2>${M.map(m => `<div class="cz"><b>${esc(m.t)}</b>${m.s ? `<p>${esc(m.s)}</p>` : ''}<div class="intf">${evs(m.ev)}${m.dl ? '<button class="btn sm" data-a="cond-dl">7일 가볍게 하기 (디로딩)</button>' : ''}</div></div>`).join('')}</section>`;
}

/* ---- coach: in the workout (the effort each set should end at, a word on the lift, an answer to the effort tap) ---- */
function coachNote(it, dayId) {
  if (!isCoach()) return '';
  const o = liftState(it, dayId); if (o.snz) return '';
  if (o.st === 'down' || o.st === 'stall') {
    const c = mainCause(o);
    return c === 'sleep' ? '요즘 잠이 부족했다고 했어요. 오늘 기록이 그대로여도 잠부터 봐요' : c === 'effort' ? (chkK() ? '지난번엔 힘이 남았는데 멈췄어요. 오늘은 조금 더 가 봐요' : '지난번엔 힘이 남았는데 멈췄어요. 오늘은 1~2개만 남을 때까지 가 봐요') : c === 'fail' ? '지난번엔 모든 세트를 끝까지 갔어요. 오늘 앞 세트는 1~2개 남겨 봐요'
      : c === 'drop' ? '지난번엔 뒤 세트가 많이 줄었어요. 세트 사이를 충분히 쉬어요' : o.st === 'down' ? '2번 연속 줄었어요. 오늘도 줄면 끝나고 방법을 같이 봐요' : '같은 무게에서 3번째 제자리예요. 한 세트에서 1회만 더 해도 풀려요';
  }
  return o.easy ? (chkK() ? `지난번엔 모든 세트에서 3개 이상 남았어요${kNote()}. 오늘은 조금 더 가 봐요` : '지난번엔 모든 세트에서 3개 이상 남았어요. 오늘은 1~2개만 남을 때까지') : '';
}
const effLine0 = x => !isCoach() || isT(x.e) || (S.active && S.active.deload) ? ''
  : `<p class="exs eff stw"><b>멈출 때</b><span>${x.c ? 'RIR 1~2 · 1~2개 더 할 수 있을 때' : 'RIR 1~2 · 1~2개 더 할 수 있을 때 · 마지막 세트는 끝까지 가도 돼요'}</span></p>`;
function rirSay0(a, x, j, v) {
  if (teen() && !x.cal) return v === 0 ? '끝까지 갔어요. 다음 세트부터는 2~3개 남기고 멈춰요' : v === 1 ? '조금만 더 남겨요. 2~3개 남기는 게 목표예요' : v >= 4 ? '자세가 그대로면 2~3개 남을 때까지 해도 돼요' : a.rk ? '' : (a.rk = 1, '딱 좋아요. 이 정도가 목표예요');
  if (x.cal) { const m = calSay(a, x, j, v); if (m) return m; }
  const work = x.sets.filter(s => s.t !== 'W'), last = work[work.length - 1] === x.sets[j], q = x.sets[j], tr = +q.tr || 0, r = num(q.r) || 0;
  if (work[0] === q && !last && v <= 1 && tr >= 5 && r > 0 && r <= tr - 3 && (wTake(x.e, q.w) || 0) > 0) return `목표보다 ${tr - r}회 적었어요. 오늘은 다음 세트 무게를 한 칸 낮춰도 돼요`;
  if (v >= 4) return last ? '4개 이상 남았어요. 모든 세트가 그랬다면 다음엔 무게를 바로 올려요' : '4개 이상 남으면 자극이 약해요. 다음 세트는 1~2개만 남을 때까지 해 보세요';
  if (v === 3) return last ? '3개 남았어요. 다음엔 1~2개만 남을 때까지 가 봐요' : '3개 남았어요. 다음 세트는 1~2개만 남을 때까지 가 봐요';
  if (v === 0 && x.c && !last) return '끝까지 갔어요. 남은 세트는 1~2개 남겨도 비슷하게 커요';
  if (v >= 1 && v <= 2 && !a.rk) { a.rk = 1; return '딱 좋아요. 이 강도가 목표예요'; }
  return '';
}
/* back after three weeks or more: the same weight at the planned reps instead of last time's reps plus one;
   after eight weeks or more, 10% lighter (drop and ascending rounds follow the new weight). The session that follows is a comeback, not a fall. */
function backEase(t, it, dayId, dl) {
  if (dl || !t.ref || !['rep', 'up', 'reset'].includes(t.tag)) return t;
  const H = itemHist(it, dayId).filter(h => !h.deload), last = H[0]; if (!last) return t;
  const gap = dDays(last.date, ymd()); if (gap < BACK1) return t;
  const ref = t.ref, us = userSets(it).filter(q => q.t === 'N'), low = gap >= BACK2 && !isAs(it.e);
  let k = 0, under = false;
  const plain = t.sets.map(q => {
    if (q.t !== 'N') return noRounds(q);
    const lp = it.mode === 'each' ? (ref.all[k] || ref.all[ref.all.length - 1] || { w: ref.w }) : { w: ref.w, r: ref.reps[k] != null ? ref.reps[k] : ref.reps[ref.reps.length - 1] }, u = us[k] || us[us.length - 1] || { r: q.r }; k++;
    const r = !low && lp.r > 0 && lp.r < u.r ? lp.r : u.r; if (r < u.r) under = true;          // never more than was done before the break
    return { t: 'N', w: low && lp.w > 0 ? rnd(lp.w * 0.9, stepOf(it, lp.w)) : lp.w, r };
  });
  t.sets = withDrops(plain, it, t.step, false);
  return Object.assign(t, { tag: 'back', add: 0, gain: 0, why: low ? `${Math.floor(gap / 7)}주 만이에요 → 10% 낮춰 다시 시작` : `${gap}일 만이에요 → 같은 무게, ${under ? '지난번 횟수부터' : '횟수는 목표부터'}` });
}
Object.assign(ACT, {
  hub: () => openHub(),
  facts: b => openFacts(b.dataset.h === '1'),
  audit: b => openAudit(b.dataset.h === '1'),
  'coach-addset': b => {
    const k = b.dataset.k, it = item(k); if (!it || !canAddSet(it, k)) return; const before = clone(it), [d, x] = k.split(':').map(Number);
    addSet(it); it.stAt = Date.now(); clearWEdit(); savePlan(); closeOv(); renderMain();
    toast(`${exName(it.e)} ${wsets(before)} → ${wsets(it)}세트`, () => { const q = S.plan; if (q && q.days[d] && q.days[d].ex[x] && q.days[d].ex[x].id === before.id) { q.days[d].ex[x] = before; clearWEdit(); savePlan(); renderMain(); } });
  },
  'coach-swap': b => { const k = b.dataset.k; if (item(k)) openSimilar({ k }); },
  'aud-add': b => {
    const p = S.plan, k = b.dataset.k, hub = b.dataset.h === '1'; if (!p || !MUS[k]) return;
    const f = auditFix(p, k, volume(p)), it = f && p.days[f.d].ex[f.x]; if (!it) return; const before = clone(it), st = OV.scrollTop;
    addSet(it); clearWEdit(); savePlan(); openAudit(hub, st); renderMain();
    toast(`${exName(it.e)} ${wsets(before)} → ${wsets(it)}세트`, () => { const q = S.plan; if (q && q.days[f.d] && q.days[f.d].ex[f.x] && q.days[f.d].ex[f.x].id === before.id) { q.days[f.d].ex[f.x] = before; clearWEdit(); savePlan(); if (!OV.hidden && OV.querySelector('.audw')) openAudit(hub, OV.scrollTop); renderMain(); } });
  },
  'aud-skip': b => { const p = S.plan; if (!p) return; p.audZ = [...new Set([...(Array.isArray(p.audZ) ? p.audZ : []), ...auditPlan(p).zero])]; savePlan(); openAudit(b.dataset.h === '1', OV.scrollTop); renderMain(); },
  'aud-back': b => { const p = S.plan; if (!p) return; delete p.audZ; savePlan(); openAudit(b.dataset.h === '1', OV.scrollTop); renderMain(); }
});

/* ================= how the app is used, experience, the first week (v14w) =================
   log:   a logbook — logging, next targets (progressive overload) and rest. Nothing of the coach is shown.
   coach: everything. No choice yet (set up before this existed): everything stays as it was, and a card on 홈 asks.
   In the first seven days of a coached routine the user sets exercises only; each lift's weight is found in the workout
   from the reps-left answers. After that the coach also goes by the stated experience. */
const EXPN = { n: '입문', i: '중급', a: '상급' };
const EXPQ = [['n', '입문', '처음이거나 몇 년 쉬었어요'], ['i', '중급', '6개월 이상 꾸준히 했어요'], ['a', '상급', '몇 년째 꾸준히 하고 있어요']];
const EXPF = { n: '주 2~3회', i: '주 3~4회', a: '주 4~5회' };
const EXPR = { n: '8~12회', i: '8~12회', a: '1~12회를 섞되 대부분 6~12회' };
const isCoach = () => !S.plan || S.plan.mode !== 'log';
const modeSet = () => !!S.plan && (S.plan.mode === 'log' || S.plan.mode === 'coach');
const expOf = () => { const e = S.plan && S.plan.me && S.plan.me.exp; return EXPN[e] ? e : ''; };
const seasoned = () => { const e = expOf(); return e === 'i' || e === 'a'; };
const MODED = { log: '기록, 지난번보다 조금 더 하는 다음 목표(점진적 과부하), 휴식 시간만 써요. 코칭 화면과 안내는 나오지 않아요.', coach: '기록을 읽어 운동마다 늘고 있는지, 제자리인지, 떨어지는지 알려 주고 이유와 방법을 보여 줘요. 세트 강도와 루틴도 점검해요.' };
const MODEQ = { log: '기록, 지난번보다 조금 더 하는 다음 목표(점진적 과부하), 휴식 시간만 써요. 코칭 안내는 나오지 않아요.', coach: '기록을 읽고 운동마다 상태와 방법을 알려 줘요.' };
const calOn = p => !!p && p.mode === 'coach' && !!p.cal && dDays(p.cal, ymd()) < 7;
function setMode(v) {
  const p = S.plan; if (!p || (v !== 'coach' && v !== 'log')) return false;
  p.mode = v; delete p.modeLater;
  if (v === 'coach' && !p.cal && !S.sessions.length) p.cal = ymd();          // nothing logged yet: the first week starts now
  savePlan(); return true;
}
/* someone who finished setup before the choice existed: a card on 홈 until they choose */
function noticeCard(p) {
  if (modeSet()) return '';
  if (p.modeLater && dDays(p.modeLater, ymd()) < 3) return `<section class="sec"><button class="card linkrow" data-a="notice"><span>사용 방식 고르기<small>기록만 쓸지 코칭도 받을지 아직 고르지 않았어요</small></span>${I.chev}</button></section>`;
  return `<section class="sec card ntc"><p class="lab vi">안내</p><h2 class="h2">기록만 쓸까요, 코칭도 받을까요?</h2><p class="hint mt">코칭은 기록을 읽고 운동마다 상태와 방법을 알려 줘요. 기록만 고르면 기록, 다음 목표, 휴식 시간만 나와요. 설정에서 언제든 바꿀 수 있고, 고르기 전에는 전부 보여요.</p>
<div class="ntb"><button class="btn sm" data-a="nt-use" data-v="coach">코칭도 받을게요</button><button class="btn sub sm" data-a="nt-use" data-v="log">기록만 할게요</button></div><div class="row-c"><button class="lk" data-a="nt-later">나중에 고를게요</button></div></section>`;
}
const expTip = () => suTip('경력 구분과 권장 빈도는 운동 지침을 따랐어요. 입문 주 2~3회, 중급 3~4회, 상급 4~5회예요.', '2009년 지침');
function openNotice(step) {
  if (!S.plan) return;
  OV.innerHTML = step === 'exp' ? `<header class="ovh"><button class="ib" data-a="ov-close" aria-label="닫기">${I.x}</button><div class="ovt"><b>코칭</b></div></header>
<div class="wrap su2 ntw"><h1 class="qt">운동 경력이<br>어느 정도인가요?</h1><p class="qs">코칭 기준을 경력에 맞추는 데만 써요. 설정에서 바꿀 수 있어요.</p>
<div class="qb">${EXPQ.map(([v, t, s]) => suOpt('nt-exp', v, expOf() === v, t, s)).join('')}</div>${expTip()}
<div class="row-c"><button class="lk" data-a="nt-exp" data-v="">건너뛰기</button></div></div>`
    : `<header class="ovh"><button class="ib" data-a="ov-close" aria-label="닫기">${I.x}</button><div class="ovt"><b>안내</b></div></header>
<div class="wrap su2 ntw"><h1 class="qt">UPSET을<br>어떻게 쓸까요?</h1><p class="qs">설정에서 언제든 바꿀 수 있어요. 고르기 전에는 전부 보여요.</p>
<div class="qb">${suOpt('nt-use', 'coach', false, '코칭도 받을게요', MODEQ.coach)}${suOpt('nt-use', 'log', false, '기록만 할게요', MODEQ.log)}</div>
<div class="row-c"><button class="lk" data-a="nt-later">나중에 고를게요</button></div></div>`;
  OV.hidden = false; OV.scrollTop = 0; syncLock();
}
/* settings: the way the app is used and, with the coach, the experience it coaches for */
function modeCard(p) {
  const m = modeSet() ? p.mode : '', e = expOf();
  return `<section class="sec"><div class="sech"><h3>사용 방식</h3></div><div class="card mdc"><div class="seg" role="group" aria-label="사용 방식"><button data-a="mode-set" data-v="log" aria-pressed="${m === 'log'}">기록만</button><button data-a="mode-set" data-v="coach" aria-pressed="${m === 'coach'}">코칭</button></div>
<p class="hint mt">${m ? MODED[m] : '아직 고르지 않았어요. 고르기 전에는 전부 보여요.'}</p>
${m !== 'log' ? `<p class="mdl">운동 경력 <small>코칭 기준에 써요</small></p><div class="seg" role="group" aria-label="운동 경력">${EXPQ.map(([v, t]) => `<button data-a="exp-set" data-v="${v}" aria-pressed="${e === v}">${t}</button>`).join('')}</div>
<p class="hint mt">${e ? `${EXPQ.find(q => q[0] === e)[2]}. 권장 빈도는 ${EXPF[e]}, 근비대 횟수는 ${EXPR[e]}예요. ${evs('2009년 지침')}` : '고르지 않아도 돼요. 고르면 권장 빈도와 횟수, 루틴 점검과 정체 안내가 경력에 맞춰져요.'}</p>` : ''}</div>${chkSetRow(p)}</section>`;
}

/* ---- finding a weight: reps plus reps left is how many the weight allows ---- */
const planIt = x => (x.iid && S.plan ? S.plan.days.flatMap(d => d.ex).find(q => q.id === x.iid) : null) || null;
/* a lift with no record and no weight set, loaded with something that has a spacing: its weight is found in the workout */
const calT = t => isCoach() && !t.sep && !t.timed && !t.as && !t.bw && uCan(t.e) && !t.sets.some(s => s.d);
function mkEx0(it, dl, dayId, adhoc) {
  const x = mkEx00(it, dl, dayId, adhoc), n0 = x.sets.find(s => s.t !== 'W');
  if (x.tag === 'first' && x.tg === '무게 찾기') {
    const r = +(n0 || {}).tr || 10;
    x.cal = 1; x.why = `${r}~${r + 2}회를 하고도 1~2개 더 할 수 있는 무게를 찾아요`;
    x.cn = '가볍게 시작해요. 세트를 마치고 몇 개 더 할 수 있었는지 누르면 다음 세트 무게를 맞춰 드려요';
  } else if (x.tag === 'set' && x.tg === '찾은 무게' && x.ref && n0 && (wTake(x.e, n0.w) || 0) < x.ref.w) { x.ref = null; x.cb = 1; }   // lighter than the heaviest set of the day the weight was found: that day is not a record to beat
  return x;
}
/* after a reps-left answer on a lift whose weight is being found.
   The aim is the lift's reps (its target to two more) with one or two left, so a weight that allows from one to four reps
   over the target when taken to the end. Reps done plus reps left is what this weight allows; the estimated-1RM formula
   (Epley) says what the next weights on the gym's spacing would allow.
   Too light (more than two over the top of the range, read off the set as it is): up a step at a time to the first weight
   that comes inside the range, never to one that would fall under it and never back to a weight found heavy today;
   an answer of four or more left moves at least one step. Too heavy (at or under the bottom of the range, after allowing
   one rep for each working set already done): down a step at a time until the weight comes inside the range. */
function calSay(a, x, j, v) {
  const s = x.sets[j], w = wTake(x.e, s.w) || 0, r0 = num(s.r) || 0, r2 = x.uni ? num(s.r2) || 0 : 0, r = r2 > 0 ? Math.min(r0, r2) : r0;
  if (!(w > 0) || !(r > 0)) return '';
  const it = planIt(x) || { e: x.e }, lo = +s.tr || 10, hi = lo + 2, can = r + Math.max(0, (v >= 4 ? 5 : v) + Math.min(0, chkK()));
  const k = x.sets.filter((q, n) => n < j && q.t !== 'W' && q.done && num(q.r) > 0).length;
  const pred = (f, c) => (30 + f) * w / c - 30;
  const up1 = c => { const g = stepOf(it, c); return g > 0 ? +(c + g).toFixed(4) : c; }, dn1 = c => { const g = stepOf(it, c - 1e-6); return g > 0 && c - g > 0.001 ? +(c - g).toFixed(4) : c; };
  const hot = c => x.ch > 0 && c >= x.ch - 0.01;
  let nw = w, how = 'keep', why = '';
  if (can > hi + 2) {
    how = 'up';
    for (let n = 0; n < 30 && pred(can, nw) > hi + 2; n++) { const c = up1(nw); if (c === nw) { why = 'end'; break; } if (hot(c)) { why = 'hot'; break; } if (pred(can, c) < lo + 1) { why = 'far'; break; } nw = c; }
    if (nw === w && v >= 4 && why === 'far') nw = up1(w);
  } else if (v < 4 && can + k < lo + 1) {
    how = 'down'; x.ch = x.ch > 0 ? Math.min(x.ch, w) : w;
    for (let n = 0; n < 30 && pred(can + k, nw) < lo + 1; n++) { const c = dn1(nw); if (c === nw) break; nw = c; }
  } else if (v < 4 && can < lo + 1) how = 'tired';
  nw = +nw.toFixed(2);
  const rest = x.sets.map((q, n) => n).filter(n => n > j && x.sets[n].t !== 'W' && !x.sets[n].done), W = wStrE(x.e, nw);
  x.cw = nw;
  if (Math.abs(nw - w) > 0.001) for (const n of rest) { const q = x.sets[n]; q.w = wShow(x.e, nw); const el = document.getElementById(`w_${x.id}_${n}`); if (el) el.value = q.w; fixDrops(x, n); }
  saveActive();
  const next = `다음엔 ${W}에서 시작해요`;
  if (nw > w + 0.001) return rest.length ? `가벼워요 → 다음 세트 ${W}` : `가벼웠어요 → ${next}`;
  if (nw < w - 0.001) return rest.length ? `무거워요 → 다음 세트 ${W}` : `무거웠어요 → ${next}`;
  if (how === 'up') return why === 'hot' ? `가벼워요. 그래도 ${wStrE(x.e, x.ch)}에서는 무거웠어요. 이 무게로 횟수를 더 해요` : why === 'far' ? '조금 가벼워요. 한 칸 올리면 너무 무거워져서, 이 무게로 횟수를 더 해요' : '가벼워요. 더 무거운 무게가 있으면 올려 보세요';
  if (how === 'down') return '무거워요. 더 가벼운 무게가 있으면 낮춰 보세요';
  if (how === 'tired') return rest.length ? '앞 세트의 피로를 감안하면 이 무게가 맞아요. 그대로 가요' : `앞 세트의 피로를 감안하면 이 무게가 맞아요. ${next}`;
  if (v >= 3) return rest.length ? '' : `무게는 맞아요. ${next}`;                 // the weight fits; the word on effort follows
  if (!rest.length) return `이 무게가 맞아요. ${next}`;
  if (x.ck) return '';
  x.ck = 1; return `이 무게가 맞아요. ${lo}~${hi}회를 하고 1~2개 남겨요`;
}
/* when the workout ends, the weight found for a lift goes into the routine: next time starts there with the planned reps */
function calApply(a) {
  const p = S.plan; if (!p || !isCoach()) return;
  let n = 0;
  for (const x of a.ex) {
    if (!x.cal || !(x.cw > 0)) continue;
    if (!x.sets.some(s => s.t !== 'W' && s.done && num(s.r) > 0)) { delete x.cw; continue; }
    const it = planIt(x); if (!it) continue;
    if (it.mode === 'each') (it.list || []).forEach(s => { if (s.t !== 'W') s.w = x.cw; }); else it.w = x.cw;
    it.wAt = Date.now() + 1; it.cw = it.wAt; n++;
  }
  if (n) { clearWEdit(); savePlan(); }
}
const calItems = p => p.days.flatMap(d => d.ex.map(it => ({ it, d }))).filter(o => !isT(o.it.e) && !isAs(o.it.e) && !o.it.bw && uCan(o.it.e) && !sepOf(o.it));
const calHas = o => itemHist(o.it, o.d.id).length > 0 || userSets(o.it).some(s => s.t === 'N' && s.w != null);
function calStat(p) { const L = calItems(p); return { m: L.length, n: L.filter(calHas).length, w: S.sessions.filter(s => s.date >= p.cal).length }; }
/* what the coach goes by for this user, in words (the coach page and the first week's result show it) */
function coachBasis() {
  const p = S.plan, e = expOf(), L = [];
  if (e) L.push(`빈도: ${EXPN[e]} 단계 권장은 ${EXPF[e]}예요.${p ? ` 지금 루틴은 주 ${weekCount(p)}회예요.` : ''}`, `횟수: 근비대 권장은 ${EXPR[e]}예요.`);
  else L.push('운동 경력을 정하면 권장 빈도와 횟수를 같이 보여 드려요.');
  L.push(`세트: 직접 하는 부위가 주 5세트 미만이면 알려요.${seasoned() ? ' 5~9세트인 부위는 경력자가 늘려 볼 곳으로 알려요.' : ''}`);
  L.push(`정체: 같은 무게에서 3번 늘지 않으면 알려요.${e === 'a' ? ' 같은 속도로 계속 늘 수는 없어서, 경력이 길수록 한 무게에 머무는 일이 흔해요.' : e === 'n' ? ' 입문 단계에는 보통 더 빨리 늘어서, 이유부터 확인해요.' : ''}`);
  L.push('새 운동: 기록이 없으면 첫 운동에서, 세트 뒤에 답한 RIR로 무게를 찾아요.');
  return L;
}
function calCard(p) {
  const c = calStat(p), day = Math.min(7, dDays(p.cal, ymd()) + 1), e = expOf();
  return `<section class="sec card coach calc"><p class="lab vi">코칭 · 첫 주</p><p class="cf">첫 주는 무게를 찾는 주예요.</p><p class="cfs">운동만 정해 두면 돼요. 세트를 마치고 몇 개 더 할 수 있었는지 누르면 다음 세트 무게를 맞춰 드려요. ${evs('메타분석 · 앱 규칙')}</p>
<div class="st3"><div><b>${c.n}<small>/${c.m}</small></b><span>무게 찾은 운동</span></div><div><b>${c.w}<small>회</small></b><span>운동</span></div><div><b>${day}<small>/7</small></b><span>일째</span></div></div>
<p class="hint">다음 주부터는 찾은 무게와 기록${e ? `, 경력(${EXPN[e]})` : ''}에 맞춰 운동마다 상태와 방법을 알려 드려요.</p>${S.sessions.length ? '<div class="row-c cbt"><button class="lk vi" data-a="report">리포트 자세히</button></div>' : ''}</section>`;
}
function calDoneCard(p) {
  const c = calStat(p), e = expOf(), F = calItems(p).filter(o => itemHist(o.it, o.d.id).length > 0).map(o => { const q = target(o.it, false, o.d.id).sets.find(s => s.t === 'N'); return q && q.w > 0 ? `${exName(o.it.e)} ${wStrE(o.it.e, q.w)} × ${q.r}회` : ''; }).filter(Boolean);
  return `<section class="sec card coach cald"><p class="lab vi">코칭 · 첫 주 결과</p><p class="cf">${c.n ? `시작 무게를 찾은 운동이 ${c.n}/${c.m}개예요.` : '첫 주에는 기록이 없었어요. 첫 운동에서 무게를 찾으면 돼요.'}</p><p class="cfs">이제부터 찾은 무게와 기록${e ? `, 경력(${EXPN[e]})` : ''}에 맞춰 코칭해요.</p>
${F.length ? `<p class="lab mt">다음 목표</p><ul class="cfl">${F.slice(0, 5).map(t => `<li>${esc(t)}</li>`).join('')}${F.length > 5 ? `<li>외 ${F.length - 5}개</li>` : ''}</ul>` : ''}
<p class="lab mt">코칭 기준</p><ul class="cfl">${coachBasis().map(t => `<li>${t}</li>`).join('')}</ul><p class="hint mt">${evs('2009년 지침 · 무작위 대조 · 앱 규칙')}</p><button class="btn sub mt" data-a="cal-seen">확인</button></section>`;
}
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
