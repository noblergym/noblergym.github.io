function inappCard() {
  if (!INAPP || inClaude) return ''; const n = S.sessions.length;
  return `<section class="sec card ntc iap"><p class="lab vi">${esc(INAPP)} 안에서 열려 있어요</p><h2 class="h2">${DROID ? '크롬' : '사파리'}에서 열어 주세요</h2><p class="hint mt">여기서 쓴 기록은 ${esc(INAPP)} 안에만 따로 저장돼서, ${DROID ? '크롬' : '사파리'}에서 열면 보이지 않아요.${n ? ` 지금까지 쓴 운동 ${n}개는 백업을 복사해서 옮길 수 있어요.` : ''}</p>
${DROID || /카카오톡|라인/.test(INAPP) ? '' : `<p class="hint mt">화면 오른쪽 위 <b>⋯</b>(또는 공유) → <b>브라우저에서 열기</b>를 눌러요. 안 보이면 주소를 복사해서 사파리에 붙여 넣어요.</p>`}
<div class="ntb">${DROID || /카카오톡|라인/.test(INAPP) ? `<button class="btn sm" data-a="out-open">${DROID ? '브라우저로 열기' : '사파리로 열기'}</button>` : ''}<button class="btn sub sm" data-a="out-copy">주소 복사</button>${n ? '<button class="btn sub sm" data-a="bk-copy">백업 복사</button>' : ''}</div></section>`;
}
function insCard() {
  if (!canInstall() || !S.plan || daysAgo('upset-ins') < 7) return '';
  return `<section class="sec card ntc ins"><p class="lab vi">홈 화면에 추가</p><h2 class="h2">${IOS ? '기록이 지워지지 않게 해 두세요' : '앱처럼 바로 열 수 있어요'}</h2><p class="hint mt">${IOS ? '아이폰 브라우저는 7일 동안 안 연 사이트의 기록을 지울 수 있어요. 홈 화면에 추가한 앱은 괜찮아요.' : '홈 화면에 추가하면 주소를 찾지 않아도 되고, 인터넷이 끊겨도 열려요.'}</p>
<div class="ntb"><button class="btn sm" data-a="ins-open">${insEv ? '추가하기' : '방법 보기'}</button><button class="btn sub sm" data-a="ins-later">나중에</button></div></section>`;
}
function openInstall() {
  const n = S.sessions.length, step = (i, t, x) => `<li><b>${i}</b><span>${t}${x || ''}</span></li>`;
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="ov-close" aria-label="닫기">${I.back}</button><div class="ovt"><b>홈 화면에 추가</b></div></header>
<div class="wrap su insw"><div class="card"><p class="cf">${IOS ? '홈 화면 앱은 기록이 7일 뒤에 지워지지 않아요' : '앱처럼 열리고, 인터넷이 없어도 써요'}</p><ol class="stp3">${IOS ? [
    n || S.plan ? step(1, '지금 기록을 먼저 복사해 두세요. 홈 화면 앱은 기록을 따로 저장해요.', '<button class="btn sub sm" data-a="bk-copy">기록 복사</button>') : step(1, '사파리에서 이 화면을 열어요.'),
    step(2, '주소창 옆 <b class="k">⋯</b>를 누르고 <b class="k">공유</b>를 눌러요. ⋯가 없으면 네모에서 화살표가 위로 나온 공유 버튼을 바로 눌러요.'), step(3, '<b class="k">홈 화면에 추가</b>를 누르고 <b class="k">추가</b>를 눌러요. ‘웹 앱으로 열기’가 보이면 켠 채로 둬요.'),
    step(4, n || S.plan ? '홈 화면의 UPSET을 열고 <b class="k">전에 쓰던 기록 가져오기</b>에 붙여 넣어요. 다음부터는 홈 화면 앱으로만 열어요.' : '다음부터는 홈 화면의 UPSET으로 열어요.')].join('')
    : [step(1, insEv ? '아래 버튼을 눌러요.' : '브라우저 오른쪽 위 메뉴(⋮)를 눌러요.', insEv ? '<button class="btn sm" data-a="ins-go">홈 화면에 추가</button>' : ''), insEv ? '' : step(2, '<b class="k">홈 화면에 추가</b> 또는 <b class="k">앱 설치</b>를 눌러요.'), step(insEv ? 2 : 3, '홈 화면의 UPSET으로 열어요. 기록은 그대로 이어져요.')].join('')}</ol></div>
${IOS ? `<div class="card prn"><p class="lab">알아 두세요</p><ul><li>메뉴에 ‘홈 화면에 추가’가 안 보이면 공유 화면을 아래로 내리거나, 사파리로 열어 보세요.</li><li>사파리에 남은 기록과 홈 화면 앱의 기록은 서로 합쳐지지 않아요. 한쪽에서만 쓰세요.</li><li>아이폰을 바꾸거나 앱을 지우면 기록도 없어져요. 가끔 백업을 파일로 저장해 두세요.</li></ul></div>` : ''}</div>`;
  OV.hidden = false; OV.scrollTop = 0; syncLock();
}
function banner() {
  const m = S.slow ? '기록을 불러오는 데 시간이 걸리고 있어요. 연결되면 바로 보여요.'
    : S.dberr && store.mode === 'db' ? '저장소 연결이 끊겼어요. 페이지를 다시 열어 주세요.'
    : S.lsFail ? '이 브라우저에서는 저장이 막혀 있어요. 설정 탭의 데이터 백업에서 복사해 두세요.'
    : S.localNote && S.tab === 'home' ? '지금은 이 기기 브라우저에만 저장돼요.' : '';
  return m ? `<p class="ban">${esc(m)}</p>` : '';
}

/* home */
/* which week of the cycle this is and how many of this week's workouts are done: shown beside the name at the top */
function weekPill() {
  const p = S.plan; if (!p || !p.days.some(d => d.ex.length)) return '';
  const c = cycle(p), ws = weekStats();
  return `${c.N && c.c === c.N ? '디로딩 주' : `${c.c}주차`} · 이번 주 ${ws.done}/${ws.plan}회`;
}
const TABT = { log: '기록', prog: '성장', plan: '루틴', set: '설정' };
/* an iPhone or iPad (an iPad says it is a Mac, but has a touch screen): no back button of its own */
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let brandWas = '';
function brandHtml() {
  const t = S.loaded && (S.plan || S.tab !== 'plan') ? TABT[S.tab] : '';
  if (t) return `${IOS ? `<button class="ib nvb" data-a="nav-back" aria-label="뒤로, 홈으로">${I.back}</button>` : ''}<h1 class="pgt">${t}</h1><span class="bm">UPSET</span>`;
  const w = S.loaded && S.tab === 'home' ? weekPill() : '';
  return `<b>UPSET</b>${w ? `<span id="hpill" class="hpill">${w}</span>` : ''}`;
}
function introHtml() {
  const demo = [1, 0, 2, 0, 3, 0, 0].map(n => `<div class="tile${n ? ' on' : ''}">${n ? `<b>D${n}</b>` : '<i class="rz" aria-hidden="true"></i>'}</div>`).join('');
  return `${inappCard()}${foundCard()}<section class="intro"><h1>루틴만 넣으면<br>다음 목표는 앱이 정해요</h1>
<p>운동, 세트, 횟수, 무게는 직접 정해요. 앱은 매번 지난번보다 조금 더 하도록 목표를 잡고 세트 사이 휴식 시간을 재요.</p>
<div class="wk"><div class="tlabs" aria-hidden="true">${[...WDN].map(c => `<span>${c}</span>`).join('')}</div><div class="tiles" aria-hidden="true">${demo}</div></div>
<ul class="ivp"><li>매번 지난번보다 조금 더 하도록 목표를 잡아요</li><li>코칭마다 연구 근거를 함께 보여 줘요</li><li>내 헬스장 기구에 맞춰 루틴을 추천해요</li></ul>
<button class="btn" data-a="su-quick0">빠른 시작</button><button class="btn sub mt" data-a="su-open">하나씩 정하기</button><p class="hint mt ctr">빠른 시작은 세 가지만, 하나씩 정하기는 목적·기구·부위까지 골라요.</p>${inClaude ? '' : '<div class="row-c"><button class="lk vi" data-a="data">전에 쓰던 기록 가져오기</button></div>'}</section>`;
}
function headHtml(p) {
  const r = ratio(p), chips = (r ? `<span class="chip">목적 · ${hypName(hypOf(p))}</span>` : '') + (+p.deload ? `<span class="chip">${cycleText(p)}</span>` : '');
  return `<section class="hd hh">${p.me && p.me.nick ? `<p class="lab">${esc(p.me.nick)}님</p>` : ''}<button class="rname" data-a="tab" data-v="plan" aria-label="루틴 수정: ${esc(rName(p))}"><h1>${esc(rName(p))}</h1>${I.edit}</button>${chips ? `<div class="meta">${chips}</div>` : ''}</section>`;
}
function homeHtml() {
  const p = S.plan;
  if (!p) return introHtml();
  if (!p.days.some(d => d.ex.length)) return inappCard() + headHtml(p) + `<section class="sec card"><p class="lab vi">시작하기</p><h2 class="h2">운동하는 날에 운동을 넣어 주세요</h2><p class="hint mt">운동, 세트, 횟수, 무게를 정하면 여기에 오늘 할 운동이 보여요.</p><button class="btn mt" data-a="day-open" data-d="0">Day 1 채우기</button></section>`;
  const ws = weekStats();
  const T = S.active ? null : todayParts(p);
  return inappCard() + headHtml(p) + noticeCard(p) + (T ? T.hero : activeCard()) + weekSec(p, ws) + (T ? T.list : '') + newsCard(p) + priHome(p) + tipHtml('h', '운동 시작을 누르면 기록이 시작돼요. 종목과 무게는 루틴 탭에서, 목적과 초기화는 설정 탭에서 바꿔요.') + coachHtml(p) + bodyNudge(p) + (insCard() || bkCard()) + recentHtml();
}
function todayParts(p) {
  const nd = selIdx(), day = p.days[nd.i], dl = isDeloadWeek(), nm = dName(day, nd.i);
  const ts = day.ex.map(it => ({ it, t: target(it, dl, day.id) }));
  const nSets = sum(ts.map(o => o.t.sets.length));
  const sec = sum(ts.map(({ it, t }) => sum(t.sets.map(s => restSec(isComp(exInfo(it.e)), s.r, s.t) + 40 + (s.d ? s.d.length * 25 : 0)))));
  const lab = dl ? '가볍게 하는 주 (디로딩)' : nd.why === 'sel' ? '선택한 운동' : nd.why === 'today' ? `오늘 운동 · ${WDN[todayWd()]}요일` : nd.why === 'rest' ? '오늘은 휴식 · 다음 운동' : '다음 운동';
  const hero = `<section class="sec card today"><p class="lab ${dl ? 'amb' : 'vi'}">${lab}</p>
<h2><b>Day ${nd.i + 1}</b>${nm ? `<span>${esc(nm)}</span>` : ''}</h2>
<div class="st3"><div><b>${day.ex.length}</b><span>운동</span></div><div><b>${nSets}</b><span>세트</span></div><div><b>${day.ex.length ? Math.max(5, Math.round(sec / 300) * 5) : 0}</b><span>분</span></div></div>
${day.ex.length ? `<button class="btn" data-a="start" data-d="${nd.i}">${dl ? '디로딩 운동 시작' : '운동 시작'}</button>` : `<p class="empty-t">이 날은 운동이 비어 있어요</p><button class="btn sub" data-a="day-open" data-d="${nd.i}">운동 넣기</button>`}</section>`;
  const plan = t => t.sep ? `<small class="xp">왼 ${esc(sideTxt(t, 0))}</small><small class="xp">오 ${esc(sideTxt(t, 1))}</small>` : `<small class="xp">${esc(tBody(t))}${t.fx ? ' · ' + fxLab(t.fx) : ''}</small>`;
  const list = day.ex.length ? `<section class="sec card tdl" aria-label="Day ${nd.i + 1} 운동"><ul class="xl">${ts.map(({ it, t }) => `<li>${thumb(it.e)}<span class="xn">${esc(exName(it.e))}${plan(t)}${it.note ? `<small>${esc(it.note)}</small>` : ''}</span><span class="xr">${tagHtml(t)}${stMini(it, day.id)}</span></li>`).join('')}</ul></section>` : '';
  return { hero, list };
}
function todayCard(p) { return todayParts(p).hero; }
function activeCard() {
  const a = S.active, c = counts(), n = (+a.d || 0) + 1;
  return `<section class="sec card today"><p class="lab vi">${a.pAt ? '일시정지' : '운동 중'} <span id="act-time">${elapsed(vStart(a))}</span></p>
<h2><b>Day ${n}</b>${a.day && a.day !== `Day ${n}` ? `<span>${esc(a.day)}</span>` : ''}</h2>
<div class="bar mt"><i style="width:${c.tot ? c.dn / c.tot * 100 : 0}%"></i></div><p class="sub mt">${c.dn}/${c.tot}세트 완료</p>
<button class="btn mt" data-a="resume">이어서 하기</button><div class="row-c"><button class="lk danger" data-a="wo-discard">운동 버리기</button></div></section>`;
}
function tileBtn(o) {
  const cls = `tile${o.day ? ' on' : ''}${o.sel ? ' sel' : ''}${o.done ? ' dn' : ''}`;
  const inner = o.done ? I.check : o.day ? `<b>D${o.i + 1}</b>` : '<i class="rz" aria-hidden="true"></i>';
  if (!o.act) return `<div class="${cls}" role="img" aria-label="${esc(o.label)}">${inner}</div>`;
  return `<button class="${cls}" data-a="${o.act}" data-v="${esc(o.v)}" aria-label="${esc(o.label)}"${o.sel ? ' aria-pressed="true"' : ''}>${inner}</button>`;
}
const lblFirst = h => { const i = h.indexOf('<div class="tlabs'); return i < 0 ? h : h.slice(i) + h.slice(0, i).trimEnd(); };
function tilesHtml(mode, ws) {
  const p = S.plan, td = todayWd(), anyWd = p.days.some(d => (d.wd || []).length), home = mode === 'home';
  const selI = home ? selIdx().i : -1;
  if (home && !anyWd) {
    const nx = nextDay().i, n = Math.min(7, p.days.length);
    return lblFirst(`<div class="tiles rot" style="--n:${n}">${p.days.map((d, i) => tileBtn({ day: d, i, act: 'dsel', v: d.id, sel: i === selI, done: ws.dayDone.has(d.id), label: `Day ${i + 1}${dName(d, i) ? ' ' + dName(d, i) : ''}${ws.dayDone.has(d.id) ? ', 이번 주 완료' : ''}${i === nx ? ', 다음 운동' : ''}` })).join('')}</div>
<div class="tlabs rot" style="--n:${n}">${p.days.map((d, i) => `<span class="${i === nx ? 'now' : ''}">${i === nx ? '다음' : ''}</span>`).join('')}</div>`);
  }
  let t = '', l = '', ringK = -1;
  if (home && selI >= 0) for (let s = 0; s < 7; s++) { const k = (td + s) % 7; if ((p.days[selI].wd || []).includes(k)) { ringK = k; break; } }
  for (let k = 0; k < 7; k++) {
    const di = p.days.findIndex(d => (d.wd || []).includes(k)), d = di >= 0 ? p.days[di] : null, done = home && ws.wdDone.has(k);
    const label = `${WDN[k]}요일 ${d ? `Day ${di + 1}${dName(d, di) ? ' ' + dName(d, di) : ''}` : '휴식'}${done ? ', 운동함' : ''}${k === td ? ', 오늘' : ''}`;
    t += tileBtn({ day: d, i: di, act: home ? (d ? 'dsel' : '') : 'tile-set', v: home ? (d ? d.id : '') : k, sel: home && d && k === ringK, done, label });
    l += `<span class="${k === td ? 'now' : ''}">${WDN[k]}</span>`;
  }
  return `<div class="tlabs">${l}</div><div class="tiles">${t}</div>`;
}
function weekSec(p, ws) {
  const c = cycle(p), dl = c.N && c.c === c.N;
  return `<section class="sec wk" aria-label="${dl ? '디로딩 주' : `${c.c}주차`}, 이번 주 ${ws.done}/${ws.plan}회">${tilesHtml('home', ws)}</section>`;
}
function statsHtml(ws) {
  const pct = ws.plan ? Math.min(100, Math.round(ws.done / ws.plan * 100)) : 0, r4 = rate4(), rp = r4.n ? Math.round(r4.ok / r4.n * 100) : 0, left = ws.plan - ws.done;
  return `<section class="sec g2">
<div class="card kc"><p class="lab">루틴 완료율</p><b>${pct}<small>%</small></b><div class="bar"><i style="width:${pct}%"></i></div><p class="sub">${left > 0 ? `이번 주 ${left}회 남음` : '이번 주 완료'}</p></div>
<div class="card kc"><p class="lab">과부하 달성</p><b>${r4.n ? `${rp}<small>%</small>` : '–'}</b><div class="bar mint"><i style="width:${rp}%"></i></div><p class="sub">${r4.n ? `최근 4주 ${r4.ok}/${r4.n}종목` : '두 번째 운동부터 계산'}</p></div></section>`;
}
function recentHtml() {
  const ss = S.sessions.slice(0, 3);
  return ss.length ? `<section class="sec"><div class="sech"><h3>최근 운동</h3><button class="lk" data-a="tab" data-v="log">전체 보기</button></div><div class="card list">${ss.map(s => sessRow(s, false)).join('')}</div></section>` : '';
}
function sessRow(s, full, pre) {
  const cmp = s.ex.filter(x => ['up', 'same', 'down'].includes(x.res)), ok = cmp.filter(x => x.res === 'up').length, d = pday(s.date);
  const mins = s.end && s.start ? durMin(s) : null;
  const right = s.deload ? '<span class="tag t-deload">디로딩</span>' : cmp.length ? `<span class="tag${ok ? ' t-up' : ''}">과부하 ${ok}/${cmp.length}</span>` : '<span class="tag">첫 기록</span>';
  const open = full && S.open === (pre || '') + s.id;
  return `<button class="lr" data-a="${full ? 'hs' : 'golog'}" data-id="${esc((pre || '') + s.id)}" aria-expanded="${open}"><span class="d">${d.getMonth() + 1}/${d.getDate()}<small>${WK[d.getDay()]}요일</small></span><span class="n">${esc(s.day || '운동')}<small>${+s.n || 0}세트 · 총 ${(+s.vol || 0).toLocaleString('ko-KR')}kg${mins ? ` · ${mins}분` : ''}</small></span>${right}</button>${open ? sessDetail(s) : ''}`;
}
/* fixing a finished session, or writing down one that was not logged: a working copy, checked when it is saved.
   The results of it and of every workout after it follow from the log (see readLog). */
const hm = t => { const d = new Date(t); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const tsAt = (date, time) => { const d = pday(date), [h, m] = String(time || '').split(':').map(Number); d.setHours(h >= 0 && h < 24 ? h : 12, m >= 0 && m < 60 ? m : 0, 0, 0); return d.getTime(); };
const hedKey = E => JSON.stringify([E.date, E.time, E.min, E.memo, E.ex]);
function openHsEdit(id) {
  const s = S.sessions.find(x => x.id === id), r = s && rawSess(id, s.date); if (!r) return;
  const ex = clone(r.ex).map(x => Object.assign(x, { sets: (x.sets || []).map(t => Object.assign({}, t, { w: t.w, d: t.d ? t.d.map(q => Object.assign({}, q)) : undefined })) }));
  S.hed = { id, date: r.date, time: hm(r.start || tsAt(r.date, '12:00')), min: String(r.end && r.start ? durMin(r) : 60), memo: r.memo || '', day: r.day || '', dayId: r.dayId || null, ex };
  S.hed.was = { date: S.hed.date, time: S.hed.time, min: S.hed.min }; S.hed.k0 = hedKey(S.hed);
  renderHsEdit(true);
}
/* a lift for a workout written down later: the sets of the last time before that day, else what the routine plans */
function pastEx(it, date, dayId) {
  const x = exInfo(it.e), h = itemHist(it, dayId).find(q => !q.deload && q.date <= date) || (S.hist[it.e] || []).find(q => q.date <= date && !q.deload), U = uniOf(it), SP = sepOf(it), us = userSets(it).filter(q => q.t !== 'W');
  const base = h ? h.all.slice(0, Math.max(1, us.length || h.all.length)) : us, bw = !!it.bw;
  const sets = base.map(q => { const o = { t: 'N', w: q.w == null ? (bw ? 0 : null) : q.w, r: q.r }; if (U) { o.lr = Array.isArray(q.lr) ? q.lr.slice() : [q.r, q.r]; if (SP) o.ws = Array.isArray(q.ws) ? q.ws.slice() : [q.w || 0, q.w || 0]; } return o; });
  return { id: uid(), e: it.e, iid: slots().some(o => o.it.id === it.id) ? it.id : null, tz: tzOf(it) || undefined, uni: U ? 1 : undefined, name: exName(it.e), sets: sets.length ? sets : [{ t: 'N', w: bw ? 0 : null, r: 10 }], c: isComp(x) };
}
async function openHsNew(date) {
  const p = S.plan; if (!p) return;
  const acts = p.days.map((d, i) => d.ex.length ? { v: 'd' + i, label: `Day ${i + 1}${dName(d, i) ? ' · ' + dName(d, i) : ' · ' + exSummary(d)}`, cls: 'pick' } : null).filter(Boolean).concat([{ v: 'e', label: '빈 기록에서 시작', cls: 'pick' }, { v: 'no', label: '취소', cls: 'ghost' }]);
  const r = await dialog({ title: date ? `${fdate(date)}에 한 운동` : '지난 운동 추가', text: '어떤 날의 운동이었나요? 무게와 횟수는 다음 화면에서 고쳐요.', acts });
  if (r.v !== 'e' && !/^d\d+$/.test(r.v)) return;
  const i = r.v === 'e' ? -1 : +r.v.slice(1), d = p.days[i], D = date || dayStr(-1);
  S.hed = { nw: 1, id: uid(), date: D, time: '18:00', min: '60', memo: '', dayId: d ? d.id : null, d: d ? i : undefined, day: d ? dName(d, i) || `Day ${i + 1}` : '', ex: d ? d.ex.map(it => { const x = pastEx(it, D, d.id); delete x.c; return x; }) : [] };
  S.hed.was = {}; S.hed.k0 = hedKey(S.hed); renderHsEdit(true);
}
function hedEx(x, i) {
  const u = uOf(x.e), as = isAs(x.e); let wn = 0;
  const cell = (f, j, k, v, unit, lab, mode) => `<label class="ri"><input inputmode="${mode}" autocomplete="off" data-f="${f}" data-i="${i}" data-j="${j}"${k != null ? ` data-k="${k}"` : ''} value="${esc(v)}" aria-label="${lab}"><i>${unit}</i></label>`;
  return `<section class="card hx2"><div class="hxh">${thumb(x.e, 'sm', x.tz)}<b>${esc(exName(x.e, x.name))}${VAR[x.e] ? `<small>${esc(tzLab(x))}</small>` : ''}</b><button class="lk danger" data-a="hed-xdel" data-i="${i}">운동 빼기</button></div>
<div class="hrows">${x.sets.map((t, j) => { const W = t.t === 'W', lab = W ? '웜업' : `${++wn}세트`;
    const L = Array.isArray(t.lr);
    if (L && Array.isArray(t.ws)) return `<div class="hr sdx"><span class="sl">${wn}</span><span class="sdl">왼쪽</span>${cell('hws', j, 0, wShow(x.e, t.ws[0]), u, `${lab} 왼쪽 무게`, 'decimal')}${cell('hl', j, null, t.lr[0], '회', `${lab} 왼쪽 횟수`, 'numeric')}<button class="rx" data-a="hed-sdel" data-i="${i}" data-j="${j}" aria-label="${lab} 빼기">${I.x}</button></div><div class="hr sdx b"><span class="sl"></span><span class="sdl">오른쪽</span>${cell('hws', j, 1, wShow(x.e, t.ws[1]), u, `${lab} 오른쪽 무게`, 'decimal')}${cell('hrr', j, null, t.lr[1], '회', `${lab} 오른쪽 횟수`, 'numeric')}<span></span></div>`;
    return `<div class="hr${W ? ' wu' : ''}${L ? ' lr' : ''}"><span class="sl${W ? ' w' : ''}">${W ? 'W' : wn}</span>${cell('hw', j, null, t.w == null ? '' : wShow(x.e, t.w), u, `${lab} ${as ? '보조 ' : ''}무게`, 'decimal')}${L ? cell('hl', j, null, t.lr[0], '왼', `${lab} 왼쪽 횟수`, 'numeric') + cell('hrr', j, null, t.lr[1], '오', `${lab} 오른쪽 횟수`, 'numeric') : cell('hr', j, null, t.r == null ? '' : t.r, ru(x.e), `${lab} ${isT(x.e) ? '시간' : '횟수'}`, 'numeric')}<button class="rx" data-a="hed-sdel" data-i="${i}" data-j="${j}" aria-label="${lab} 빼기">${I.x}</button></div>`
      + (t.d || []).map((q, k) => `<div class="hr rd"><span class="sl">${t.u ? '↑' : '↓'}</span>${cell('hdw', j, k, q.w == null ? '' : wShow(x.e, q.w), u, `${lab} ${t.u ? '어센딩' : '드롭'} ${k + 1} 무게`, 'decimal')}${cell('hdr', j, k, q.r == null ? '' : q.r, '회', `${lab} ${t.u ? '어센딩' : '드롭'} ${k + 1} 횟수`, 'numeric')}<button class="rx" data-a="hed-ddel" data-i="${i}" data-j="${j}" data-k="${k}" aria-label="${lab} 라운드 ${k + 1} 빼기">${I.x}</button></div>`).join(''); }).join('')}</div>
<button class="rad" data-a="hed-sadd" data-i="${i}"><span>＋ 세트 추가</span></button></section>`;
}
function renderHsEdit(top) {
  const E = S.hed; if (!E) return closeOv();
  const st = OV.hidden || top ? 0 : OV.scrollTop;
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="hed-x" aria-label="닫기">${I.back}</button><div class="ovt"><b>${E.nw ? '지난 운동 추가' : '기록 고치기'}</b><small>${esc(fdate(E.date))}${E.day ? ' · ' + esc(E.day) : ''}</small></div></header>
<div class="wrap hed"><div class="card hdt"><label><span>날짜</span><input type="date" data-f="hdate" value="${esc(E.date)}" max="${ymd()}" aria-label="날짜"></label><label><span>시작 시각</span><input type="time" data-f="htime" value="${esc(E.time)}" aria-label="시작 시각"></label><label><span>운동 시간</span><span class="ri"><input inputmode="numeric" autocomplete="off" data-f="hmin" value="${esc(E.min)}" aria-label="운동 시간, 분"><i>분</i></span></label></div>
<p class="hint">${E.nw ? '지난번 기록으로 채워 뒀어요. 실제로 한 무게와 횟수로 고쳐 주세요.' : '고치면 이 기록과 그 뒤 운동의 결과, 다음 목표를 다시 계산해요.'} 횟수를 비운 세트는 빠져요.</p>
${E.ex.map(hedEx).join('') || `<p class="empty-t">${E.nw ? '아래에서 운동을 넣어 주세요.' : '남은 운동이 없어요. 기록을 지우려면 돌아가서 이 기록 삭제를 눌러요.'}</p>`}
<button class="btn sub" data-a="hed-add">운동 추가</button>
<label class="card mt wmem"><span class="lab">메모</span><textarea data-f="hmemo" rows="2" maxlength="300" placeholder="선택">${esc(E.memo)}</textarea></label>
<div class="g2 mt"><button class="btn sub" data-a="hed-x">취소</button><button class="btn" data-a="hed-save"${E.ex.length ? '' : ' disabled'}>저장</button></div></div>`;
  OV.hidden = false; OV.scrollTop = st; syncLock();
}
const cleanEx = ex => ex.map(x => Object.assign({}, x, { sets: x.sets.filter(t => num(t.r) > 0).map(t => {
  const o = Object.assign({}, t, { t: t.t === 'W' ? 'W' : 'N', w: num(t.w) || 0, r: Math.round(num(t.r)) }); delete o.d; delete o.u;
  if (Array.isArray(o.lr)) { o.lr = o.lr.map(v => Math.round(+v) || 0); o.r = Math.min(...o.lr); } if (Array.isArray(o.ws)) { o.ws = o.ws.map(v => +v || 0); o.w = Math.min(...o.ws); }
  if (o.c2 > 0 && !(o.r >= o.c2)) { delete o.c2; delete o.ce; }
  const d = t.t === 'W' ? [] : (t.d || []).filter(q => num(q.r) > 0).map(q => ({ w: num(q.w) || 0, r: Math.round(num(q.r)) }));
  if (d.length) { o.d = d; if (t.u) o.u = 1; } return o; }) })).filter(x => x.sets.length);
/* the numbers in a record that look like slips, against the same lift on other days */
function oddEx(ex, id) {
  const out = [];
  for (const x of ex) {
    const H = (S.hist[x.e] || []).filter(h => { const s = sessAt(h.ts); return !s || s.id !== id; }), ref = H.length ? H[0].w : null, tr = H.length ? H[0].maxr : 0;
    for (const t of x.sets) {
      const W = Array.isArray(t.ws) ? Math.max(...t.ws) : t.w, R = Array.isArray(t.lr) ? Math.max(...t.lr) : t.r, m = overMax(x.e, isAs(x.e) ? t.w : W, R); if (m) return { stop: `${x.name}: ${m}` };
      if (t.t === 'W') continue;
      if (oddW(x.e, W, ref) || oddR(x.e, R, tr)) { out.push(`${x.name} ${wStrE(x.e, W)} × ${R}${ru(x.e)}`); break; }
    }
  }
  return { list: out };
}
async function saveHsEdit() {
  const E = S.hed; if (!E) return;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(E.date) || E.date > ymd() || E.date < '2000-01-01') return toast('날짜를 확인해 주세요. 오늘까지 고를 수 있어요');
  const min = Math.round(num(E.min) || 0); if (!(min >= 1 && min <= 600)) return toast('운동 시간을 확인해 주세요 (1~600분)');
  { const x = E.ex.find(q => !isT(q.e) && (exInfo(q.e) || {}).eq !== '맨몸' && !isAs(q.e) && q.sets.some(t => num(t.r) > 0 && t.w == null)); if (x) return toast(`${x.name} 무게를 적어 주세요`); }
  const ex = cleanEx(E.ex); if (!ex.length) return toast(E.nw ? '횟수를 적은 세트가 하나는 있어야 해요' : '세트가 하나는 있어야 해요. 기록을 지우려면 이 기록 삭제를 눌러요');
  if (!E.ok) {
    const q = oddEx(ex, E.id); if (q.stop) return toast(q.stop);
    if (q.list.length) { const r = await dialog({ title: '숫자를 한 번 더 확인해 주세요', text: `다른 날 기록과 많이 달라요: ${q.list.slice(0, 4).join(', ')}`, acts: [{ v: 'ok', label: '맞아요, 저장하기' }, { v: 'no', label: '고칠게요', cls: 'ghost' }] }); if (r.v !== 'ok' || S.hed !== E) return; }
  }
  const old = E.nw ? null : rawSess(E.id, E.was.date); if (!E.nw && !old) { S.hed = null; closeOv(); return toast('이 기록을 찾지 못했어요'); }
  const was = clone(old), n = Object.assign(old ? clone(old) : { id: E.id, dayId: E.dayId, d: E.d, day: E.day || '운동', deload: false }, { ex, date: E.date });
  if (E.nw || E.date !== E.was.date || E.time !== E.was.time || E.min !== E.was.min) {
    let t = tsAt(E.date, E.time); while (S.sessions.some(q => q.id !== n.id && q.start === t)) t += 1000;          // each workout keeps a start time of its own
    n.start = t; n.end = t + min * 60000; delete n.pz; if (old && E.date !== E.was.date) delete n.bw;
  }
  const memo = String(E.memo || '').trim().slice(0, 300); if (memo) n.memo = memo; else delete n.memo;
  n.n = ex.flatMap(x => x.sets.filter(t => t.t !== 'W')).length; n.vol = sessVol(ex); delete n.prx;
  const J = readLog(rawSessions(store.docs).filter(q => q.id !== n.id).concat([n]), S.plan).ss.find(q => q.id === n.id); n.ex = J.ex; n.pr = J.pr;
  const k0 = old ? 'log-' + old.date.slice(0, 7) : '', k1 = 'log-' + n.date.slice(0, 7);
  const drop = (k, id) => put(k, cur => { const l = ((cur && cur.s) || []).filter(q => q.id !== id); return l.length ? { s: l } : null; }), add = (k, v) => put(k, cur => ({ s: ((cur && cur.s) || []).filter(q => q.id !== v.id).concat([v]) }));
  if (k0 && k0 !== k1) drop(k0, n.id); add(k1, n);
  S.hed = null; S.open = n.id; closeOv(); renderMain();
  toast(E.nw ? '지난 운동을 넣었어요. 그 뒤 결과와 다음 목표도 다시 계산했어요' : '기록을 고쳤어요. 그 뒤 결과와 다음 목표도 다시 계산했어요', () => { if (k1 !== k0) drop(k1, n.id); if (was) add(k0, was); });
}
function sessDetail(s) {
  return `<div class="sdet">${s.ex.map(x => { const p = perf(x), wu = (x.sets || []).filter(t => t.t === 'W').length; return `<div class="hx"><span>${esc(x.name)}<small>${p ? esc(prevStrE(realP(p), x.e) + ckNote(p)) : '웜업만'}${wu ? ` · 웜업 ${wu}` : ''}</small></span>${s.deload ? '' : resTag(x.res, false, x.dn)}</div>`; }).join('')}
${Array.isArray(s.pr) && s.pr.length ? `<p class="prl">신기록 ${s.pr.map(esc).join(', ')}</p>` : ''}${s.memo ? `<p class="smemo">${esc(s.memo)}</p>` : ''}
<div class="row-c"><button class="lk vi" data-a="hs-edit" data-id="${esc(s.id)}">기록 고치기</button><button class="lk vi" data-a="share" data-id="${esc(s.id)}">이미지 만들기</button><button class="lk danger" data-a="hs-del" data-id="${esc(s.id)}">이 기록 삭제</button></div></div>`;
}

/* log */
/* one month to tap through: a day shows what was done on it, or offers to write it down */
function calHtml() {
  const td = ymd(), M = /^\d{4}-\d{2}$/.test(S.calM || '') ? S.calM : td.slice(0, 7), [y, m] = M.split('-').map(Number), n = new Date(y, m, 0).getDate(), off = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  const W = new Map(), C = new Set(); for (const s of S.sessions) if (s.date.startsWith(M)) W.set(s.date, (W.get(s.date) || 0) + 1); for (const c of S.cardio) if (c.date.startsWith(M)) C.add(c.date);
  const sel = S.calD && S.calD.startsWith(M) ? S.calD : '', cells = Array(off).fill('<span></span>');
  for (let d = 1; d <= n; d++) { const k = `${M}-${pad(d)}`, on = W.has(k), co = C.has(k), fut = k > td; cells.push(`<button data-a="cal-d" data-v="${k}" class="${on ? 'on' : ''}${co ? ' co' : ''}${k === td ? ' td' : ''}" aria-pressed="${k === sel}"${fut ? ' disabled' : ''} aria-label="${m}월 ${d}일${on ? ', 운동함' : ''}${co ? ', 유산소' : ''}${k === td ? ', 오늘' : ''}">${d}</button>`); }
  const L = sel ? S.sessions.filter(s => s.date === sel).map(s => sessRow(s, true, 'c:')).concat(S.cardio.filter(c => c.date === sel).map(coRow)) : [];
  return `<section class="sec card calx"><div class="cah"><button class="ib" data-a="cal-m" data-v="-1" aria-label="이전 달">${I.back}</button><b>${y}년 ${m}월</b><button class="ib" data-a="cal-m" data-v="1" aria-label="다음 달"${M >= td.slice(0, 7) ? ' disabled' : ''}>${I.chev}</button></div>
<div class="cag cawd" aria-hidden="true">${[...WDN].map(c => `<span>${c}</span>`).join('')}</div><div class="cag">${cells.join('')}</div>
${sel ? `<div class="cad"><p class="lab">${esc(fdate(sel))}</p>${L.length ? `<div class="list inl">${L.join('')}</div>` : '<p class="hint">기록이 없는 날이에요.</p>'}<div class="row-c"><button class="lk vi" data-a="hs-new" data-v="${sel}">이날 운동 추가</button><button class="lk vi" data-a="co-new" data-v="${sel}">유산소 추가</button></div></div>` : `<p class="hint mt">${W.size ? `이달에 ${W.size}일 운동했어요. ` : ''}날짜를 누르면 그날 기록이 보여요.</p>`}</section>`;
}
function logHtml() {
  let h = calHtml() + `<div class="g2 mt"><button class="btn sub" data-a="hs-new"${S.plan ? '' : ' disabled'}>지난 운동 추가</button><button class="btn sub" data-a="co-new">유산소 기록</button></div>`;
  if (!S.sessions.length && !S.cardio.length) return h + '<section class="sec card"><p class="lab">아직 기록이 없어요</p><p class="empty-t">첫 운동을 마치면 날짜별로 쌓여요.</p></section>';
  h += heatHtml();
  const by = {}, A = S.sessions.map(s => ({ d: s.date, t: s.start || 0, s })).concat(S.cardio.map(c => ({ d: c.date, t: c.ts || 0, c }))).sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : b.t - a.t);
  for (const o of A) { const m = o.d.slice(0, 7); (by[m] || (by[m] = [])).push(o); }
  return h + '<div id="hist">' + Object.entries(by).map(([m, l]) => { const n = l.filter(o => o.s).length, c = l.length - n; return `<section class="sec"><div class="sech"><h3>${+m.slice(0, 4)}년 ${+m.slice(5)}월</h3><span>${[n ? `${n}회` : '', c ? `유산소 ${c}회` : ''].filter(Boolean).join(' · ')}</span></div><div class="card list">${l.map(o => o.s ? sessRow(o.s, true) : coRow(o.c)).join('')}</div></section>`; }).join('') + '</div>';
}
/* ---- cardio: kept apart from the lifting log (documents of its own, co-YYYY-MM), so it never counts as a workout, a set or kg lifted ---- */
const COT = [['run', '러닝'], ['walk', '걷기'], ['bike', '사이클'], ['stair', '천국의 계단'], ['row', '로잉'], ['ell', '일립티컬'], ['rope', '줄넘기'], ['swim', '수영'], ['etc', '기타']];
const coName = c => (COT.find(q => q[0] === c.t) || [0, '유산소'])[1];
S.cardio = [];
function deriveCo(d) { S.cardio = Object.keys(d).filter(k => /^co-\d{4}-\d{2}$/.test(k)).flatMap(k => d[k] && Array.isArray(d[k].s) ? d[k].s : []).filter(c => c && c.id && /^\d{4}-\d{2}-\d{2}$/.test(c.date || '') && c.m > 0).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : (b.ts || 0) - (a.ts || 0)); }
const coWeek = () => { const w = win7(), t = ymd(); return sum(S.cardio.filter(c => c.date >= w[0] && c.date <= t).map(c => c.m)); };
const coLine = () => { const m = coWeek(); return m ? `<p class="hint mt coln">최근 7일 유산소 ${Math.round(m)}분</p>` : ''; };
function coRow(c) { const d = pday(c.date); return `<button class="lr" data-a="co-open" data-id="${esc(c.id)}"><span class="d">${d.getMonth() + 1}/${d.getDate()}<small>${WK[d.getDay()]}요일</small></span><span class="n">${esc(coName(c))}<small>${fmt(c.m)}분${c.km > 0 ? ` · ${fmt(c.km)}km` : ''}${c.memo ? ` · ${esc(c.memo)}` : ''}</small></span><span class="tag">유산소</span></button>`; }
function openCo(c, date) {
  S.co = c ? { id: c.id, t: c.t, m: fmt(c.m), km: c.km > 0 ? fmt(c.km) : '', memo: c.memo || '', date: c.date, was: c.date, ts: c.ts } : { id: uid(), t: (S.cardio[0] || {}).t || 'run', m: '', km: '', memo: '', date: date || ymd(), was: '' };
  renderCo(); OV.scrollTop = 0;
}
function renderCo() {
  const u = S.co; if (!u) return;
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="co-x" aria-label="닫기">${I.back}</button><div class="ovt"><b>유산소 기록</b></div></header>
<div class="wrap su cow"><div class="card"><p class="lab">종류</p><div class="chips wr mt" role="group" aria-label="유산소 종류">${COT.map(([k, n]) => `<button data-a="co-t" data-v="${k}" aria-pressed="${u.t === k}">${n}</button>`).join('')}</div>
<div class="qg mt"><label class="qf" for="co-m"><span>시간</span><div><input id="co-m" inputmode="numeric" autocomplete="off" data-f="co" data-k="m" value="${esc(u.m)}" placeholder="30"><em>분</em></div></label><label class="qf" for="co-km"><span>거리 (선택)</span><div><input id="co-km" inputmode="decimal" autocomplete="off" data-f="co" data-k="km" value="${esc(u.km)}" placeholder="–"><em>km</em></div></label></div>
<div class="hdt mt"><label><span>날짜</span><input type="date" data-f="co" data-k="date" value="${esc(u.date)}" max="${ymd()}"></label></div>
<label class="wmem mt"><span class="lab">메모</span><textarea data-f="co" data-k="memo" rows="2" maxlength="120" placeholder="예: 경사 5, 속도 6">${esc(u.memo)}</textarea></label>
<button class="btn mt" data-a="co-save">저장</button>${u.was ? '<div class="row-c"><button class="lk danger" data-a="co-del">이 기록 삭제</button></div>' : ''}</div>
<p class="hint">유산소는 운동 횟수, 세트, 든 무게에 넣지 않고 따로 세요. 근력 운동과 유산소를 같이 해도 근육과 최대 근력이 느는 정도는 비슷했어요. 다만 빠르게 힘을 내는 능력은 덜 늘 수 있었어요. ${evs('메타분석')} ${refA('유산소와 같이 하기', 'Schumann 2022')}</p></div>`;
  OV.hidden = false; syncLock();
}
function saveCo() {
  const u = S.co; if (!u) return; const m = num(u.m), km = num(u.km);
  if (!(m > 0 && m <= 1000)) return toast('시간을 분으로 적어 주세요 (1~1000)');
  if (km != null && !(km >= 0 && km <= 500)) return toast('거리를 확인해 주세요');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(u.date) || u.date > ymd()) return toast('날짜를 확인해 주세요. 오늘까지 고를 수 있어요');
  const c = { id: u.id, date: u.date, ts: u.ts || Date.now(), t: u.t, m: +m.toFixed(1) }; if (km > 0) c.km = +km.toFixed(2); if (u.memo.trim()) c.memo = u.memo.trim().slice(0, 120);
  const k1 = 'co-' + c.date.slice(0, 7); if (u.was && u.was.slice(0, 7) !== c.date.slice(0, 7)) coPut('co-' + u.was.slice(0, 7), c.id, null); coPut(k1, c.id, c);
  S.co = null; closeOv(); renderMain(); toast('유산소를 기록했어요');
}
const coPut = (k, id, c) => put(k, cur => { const l = ((cur && cur.s) || []).filter(q => q && q.id !== id); if (c) l.push(c); return l.length ? { s: l } : null; });
function heatHtml() {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const start = new Date(today); start.setDate(today.getDate() - (today.getDay() + 6) % 7 - 77);
  const days = new Set(S.sessions.map(s => s.date)), cos = new Set(S.cardio.map(c => c.date));
  let cells = '', n = 0;
  const td = ymd(today);
  for (let i = 0; i < 84; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const on = days.has(ymd(d)) && d <= today; if (on) n++;
    cells += `<i class="${d > today ? 'fut' : on ? 'on' : cos.has(ymd(d)) ? 'co' : ''}${ymd(d) === td ? ' td' : ''}"></i>`;
  }
  /* a month is named over the week it ends in; the first column only when no label follows right after */
  const sun = c => { const d = new Date(start); d.setDate(start.getDate() + 7 * c + 6); return d; };
  const lab = Array.from({ length: 12 }, (_, c) => c && sun(c).getMonth() === sun(c - 1).getMonth() ? '' : `${sun(c).getMonth() + 1}월`);
  if (lab[1] || lab[2]) lab[0] = '';
  return `<section class="sec card"><div class="hk"><p class="lab">최근 12주</p><p><b>${n}</b><span class="sub"> 일 운동</span></p></div>
<div class="hw" role="img" aria-label="최근 12주 동안 ${n}일 운동. 오늘은 테두리로 표시"><span></span><div class="hmo" aria-hidden="true">${lab.map(l => `<span>${l}</span>`).join('')}</div><div class="hwd" aria-hidden="true">${['월', '', '수', '', '금', '', ''].map(l => `<span>${l}</span>`).join('')}</div><div class="heat">${cells}</div></div>
<p class="hkl"><span><i class="on"></i>운동한 날</span>${cos.size ? '<span><i class="co"></i>유산소만</span>' : ''}<span><i class="td"></i>오늘</span></p></section>`;
}

/* progress */
/* growth story: from the first workout to today — the big lifts then and now, the milestones on the way */
function storyRow() { return S.sessions.length ? `<button class="card linkrow story-in" data-a="story"><span>성장 스토리<small>첫 운동부터 지금까지 한 화면에</small></span>${I.chev}</button>` : ''; }
const dDays = (a, b) => Math.round((pday(b) - pday(a)) / 864e5);
/* one line per lift and target: another grip is another weight */
function histKeys() {
  const out = [];
  for (const e of Object.keys(S.hist)) {
    const H = S.hist[e];
    if (!VAR[e]) { out.push({ k: e, e, t: '', H }); continue; }
    const by = {}; for (const h of H) { const t = tgOf({ e, tz: h.tz }); (by[t] || (by[t] = [])).push(h); }
    const ts = Object.keys(by);
    if (ts.length === 1 && ts[0] === exT(e)) out.push({ k: e, e, t: '', H });
    else for (const t of ts) out.push({ k: e + '|' + t, e, t, H: by[t] });
  }
  return out.sort((a, b) => b.H.length - a.H.length || b.H[0].ts - a.H[0].ts);
}
const hkName = o => exName(o.e, o.H[0].name) + (o.t && TG[o.t] ? ` · ${TG[o.t].s}` : '');
function liftStory(o) {
  const e = o.e, H = o.H.filter(h => !h.deload); if (H.length < 2) return null;
  const a = H[H.length - 1], as = H.some(h => h.w < 0), e1 = H.some(h => h.w) && H.every(h => h.b15 > 0);
  const m = as ? 'a' : e1 ? 'e' : H.every(h => h.w > 0) ? 'w' : 'r';
  const val = h => m === 'a' ? -h.w : m === 'e' ? h.b15 : m === 'w' ? h.w : h.maxr;
  const b = H.reduce((x, y) => (m === 'a' ? val(y) < val(x) : val(y) > val(x)) ? y : x, H[0]);
  const d = val(b) - val(a), pc = m !== 'a' && val(a) > 0 ? Math.round(d / val(a) * 100) : null;
  return { e, tz: o.t, n: hkName(o), from: topSetE(a, e), to: topSetE(b, e), lb: m === 'a' ? '보조 무게' : m === 'e' ? '추정 1RM' : m === 'w' ? '최고 무게' : isT(e) ? '최대 시간' : '최대 반복',
    t: inU(e, m === 'a' ? `보조 ${fmt(Math.round(toU(e, -d) * 2) / 2)}kg 줄임` : m === 'r' ? `+${Math.round(d)}${ru(e)}` : `+${fmt(Math.round(toU(e, d) * 2) / 2)}kg`), pc, up: m === 'a' ? d < 0 : d > 0, k: H.length };
}
function openStory() {
  const ss = S.sessions.slice().sort((a, b) => (a.start || 0) - (b.start || 0)), p = S.plan, me = (p && p.me) || {};
  const head = `<header class="ovh"><button class="ib" data-a="ov-close" aria-label="닫기">${I.back}</button><div class="ovt"><b>성장 스토리</b></div></header>`;
  if (ss.length < 2) {
    OV.innerHTML = head + `<div class="wrap story"><h1 class="qt">이야기는 이제 시작이에요</h1><p class="qs">운동을 두 번 이상 기록하면 첫 운동부터 지금까지의 변화가 여기 쌓여요.</p></div>`;
  } else {
    const f = ss[0], days = dDays(f.date, ymd()) + 1, sets = sum(ss.map(x => x.n || 0)), vol = sum(ss.map(x => x.vol || 0));
    const lifts = histKeys().map(liftStory).filter(Boolean).sort((a, b) => (b.up - a.up) || b.k - a.k).slice(0, 3);
    const ms = [{ d: f.date, t: '첫 운동', x: f.day || '' }];
    const fp = ss.find(x => (x.pr || []).length); if (fp) ms.push({ d: fp.date, t: '첫 신기록', x: (fp.pr || []).slice(0, 2).join(', ') });
    for (const n of [10, 30, 50, 100, 200, 300]) if (ss[n - 1]) ms.push({ d: ss[n - 1].date, t: `${n}번째 운동`, x: '' });
    const big = ss.reduce((a, b) => (b.vol || 0) > (a.vol || 0) ? b : a, ss[0]); if (big !== f) ms.push({ d: big.date, t: '가장 많이 든 날', x: `든 무게 ${(big.vol || 0).toLocaleString('ko-KR')}kg` });
    ms.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
    const bl = Array.isArray(p && p.body) ? p.body.filter(b => b.w > 0) : [], b0 = bl[0], b1 = bl[bl.length - 1], ms2 = meStats(me);
    const mon = {}; for (const x of ss) mon[x.date.slice(0, 7)] = (mon[x.date.slice(0, 7)] || 0) + (x.n || 0);
    const mk = Object.keys(mon).sort().slice(-6), mx = Math.max(1, ...mk.map(k => mon[k])), x0 = (6 - mk.length) * 26;
    OV.innerHTML = head + `<div class="wrap story">
<p class="lab vi">${esc(me.nick ? me.nick + '님의 기록' : '나의 기록')}</p><h1 class="qt">${days > 1 ? `${days - 1}일 전,<br>첫 운동을 했어요` : '오늘,<br>첫 운동을 했어요'}</h1>
<div class="card mt"><div class="st3 flat"><div><b>${ss.length}</b><span>운동</span></div><div><b>${sets.toLocaleString('ko-KR')}</b><span>본세트</span></div><div><b>${Math.round(vol / 1000).toLocaleString('ko-KR')}<small>톤</small></b><span>총 든 무게</span></div></div></div>
${lifts.length ? `<h2 class="sth">그때와 지금</h2><div class="card list">${lifts.map(l => `<div class="lr static">${thumb(l.e, 'sm', l.tz)}<span class="n">${esc(l.n)}<small>${esc(l.from)} → ${esc(l.to)}<span class="nw">${l.lb} 기준</span></small></span><span class="tag${l.up ? ' t-up' : ''}">${esc(l.t)}${l.pc ? ` · ${l.pc > 0 ? '+' : ''}${l.pc}%` : ''}</span></div>`).join('')}</div>` : ''}
${b0 ? `<h2 class="sth">몸</h2><div class="card"><div class="kv"><div><b>${fmt(b0.w)}</b><span>처음 kg · ${esc(md(b0.d))}</span></div><div><b>${fmt(b1.w)}</b><span>지금 kg · ${esc(md(b1.d))}</span></div><div><b>${ms2 && ms2.ffmi ? ms2.ffmi.toFixed(1) : '–'}</b><span>제지방 지수</span></div></div><p class="hint mt">내 정보에서 몸무게를 바꿀 때마다 여기에 쌓여요.</p><button class="btn sub mt" data-a="me-open" data-v="w">몸무게 고치기</button></div>` : `<h2 class="sth">몸</h2><div class="card"><p class="hint">몸무게를 넣으면 그날부터 몸 변화도 여기에 쌓여요.</p><button class="btn sub mt" data-a="me-open" data-v="w">몸무게 넣기</button></div>`}
<h2 class="sth">월별 본세트</h2><div class="card"><svg class="smon" viewBox="0 0 312 120" role="img" aria-label="월별 본세트: ${mk.map(k => `${+k.slice(5)}월 ${mon[k]}세트`).join(', ')}">${mk.map((k, i) => { const h = Math.max(3, mon[k] / mx * 84); return `<rect x="${x0 + i * 52 + 10}" y="${96 - h}" width="32" height="${h}" rx="3"></rect><text x="${x0 + i * 52 + 26}" y="${92 - h}" class="vl">${mon[k]}</text><text x="${x0 + i * 52 + 26}" y="114">${+k.slice(5)}월</text>`; }).join('')}</svg></div>
<h2 class="sth">지나온 길</h2><ol class="tl">${ms.map(m => `<li><span>${esc(fdate(m.d))}</span><b>${esc(m.t)}</b>${m.x ? `<small>${esc(m.x)}</small>` : ''}</li>`).join('')}<li class="now"><span>오늘</span><b>다음 장은 오늘 운동이 써요</b></li></ol>
<figure class="nob end"><blockquote>출발선은 다 달라요. 중요한 건 어제보다 한 칸 위에 있는 거예요.</blockquote><figcaption>Be nobler than yesterday.</figcaption></figure></div>`;
  }
  OV.hidden = false; OV.scrollTop = 0; syncLock();
}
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
