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
<div class="card mt"><div class="st3 flat"><div><b>${mins}</b><span>분</span></div><div><b>${s.n}</b><span>본세트</span></div><div><b>${s.vol.toLocaleString('ko-KR')}</b><span>든 무게 kg</span></div></div></div>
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
  const big = s.deload ? ['가볍게 하는 주', '디로딩'] : cmp.length && ok ? ['지난번보다 늘어난 종목', `${ok}`, ` / ${cmp.length}`] : cmp.length ? ['오늘 한 본세트', `${s.n}`, '세트'] : ['첫 기록', `${s.n}`, '세트'];
  T(big[0], P + 56, 590, 38, 600, 'rgba(255,255,255,.9)'); T(big[1], P + 52, 762, big[1].length > 3 ? 120 : 168, 800); { g.font = `800 ${big[1].length > 3 ? 120 : 168}px ${F}`; const w = g.measureText(big[1]).width; if (big[2]) T(big[2], P + 62 + w, 758, 62, 700, 'rgba(255,255,255,.85)'); }
  const cells = [[String(durMin(s)), '분'], [String(s.n), '본세트'], hide ? [String(s.ex.length), '종목'] : [(+s.vol || 0).toLocaleString('ko-KR'), '든 무게 kg']], cw = (W - 2 * P - 40) / 3;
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
