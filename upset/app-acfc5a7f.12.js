const VX = {   // how-to that differs for one lift
  pullup: [{ c: '어깨너비보다 조금 넓게, 손등이 앞을 보게 잡고 팔꿈치를 옆구리 쪽으로 내리며 올라가요.' }, { c: '넓게 잡고 가슴을 바 쪽으로 내밀며, 팔꿈치를 옆으로 벌린 채 올라가요.' }],
  dbrow: [{ k: '팔꿈치 벌리기', c: '팔꿈치를 옆으로 벌려 가슴 옆으로 당겨요.' }, { k: '팔꿈치 붙이기', c: '팔꿈치를 몸통에 붙여 골반 쪽으로 당겨요.' }],
  goblet: [{}, { c: '발을 어깨너비보다 넓게 두고 발끝을 바깥으로 벌려, 무릎이 발끝 방향으로 가게 앉아요.' }]
};
VX.apullup = VX.wpullup = VX.pullup; VX.carow1 = VX.dbrow;
const VAR = {};
for (const [f, ids] of [['vpull', 'latpull pullup apullup wpullup latpull1'], ['row', 'row cablerow dbrow tbar mrow carow1'], ['fly', 'cablefly'], ['dips', 'dips'], ['sq', 'squat smithsq goblet dbsquat airsq'], ['lp', 'legpress'], ['lunge', 'lunge bulgarian rlunge']])
  for (const id of ids.split(' ')) if (LIBM[id]) VAR[id] = VF[f].map((o, i) => Object.assign({}, o, (VX[id] || [])[i] || {}));
const tzOk = (e, z) => !!(z && VAR[e] && VAR[e][0].t !== z && VAR[e].some(o => o.t === z));   // another target this lift can aim at
const tzOf = x => x && tzOk(x.e, x.tz) ? x.tz : '';                  // '' = the lift's usual target
const tgOf = x => tzOf(x) || exT(x.e);                                // main target of a routine slot, a lift in a workout or a logged lift
const vOf = x => VAR[x.e] ? VAR[x.e].find(o => o.t === tgOf(x)) : null;
const tsOf = x => { const o = vOf(x); return o ? [o.t].concat(o.h ? o.h.split(' ') : []) : exTs(x.e); };
const mainsOf = e => VAR[e] ? VAR[e].map(o => o.t) : [exT(e)].filter(Boolean);
const tzLab = x => { const o = vOf(x), t = tgOf(x); return t ? tgLab(t) + (o ? ` · ${o.k}` : '') : ''; };
const tgLab = k => !TG[k] ? '' : TG[k].n + (TG[k].ev === 'w' ? ' (근거 약함)' : '');
const tgOpts = m => TGKEYS.filter(k => TG[k].m === m).map(k => `<option value="${k}"${k === TDEF[m] ? ' selected' : ''}>${TG[k].n}${TG[k].ev === 'w' ? ' (근거 약함)' : ''}</option>`).join('');
const evTag = ev => `<span class="ev${ev === 'w' ? ' w' : ''}" role="button" tabindex="0" data-a="ev">${EVL[ev]}</span>`;
/* setup that moves the work toward a target, shown with the form cues */
const ANG = {
  incbench: ['벤치 각도는 30도 정도로 해요. 45도보다 높이면 앞어깨가 더 일하고 가슴 쪽 수행은 떨어졌어요.', 'e'],
  legext: ['등받이를 뒤로 젖혀 엉덩이를 펴고 하면(약 40도) 대퇴직근이 더 자랐어요.', 'h'],
  legcurl: ['앉아서 하는 시티드 레그 컬이 라잉보다 햄스트링을 더 키웠어요.', 'h'],
  pushdown: ['팔을 머리 위로 올린 오버헤드 익스텐션이 삼두를 더 키웠어요.', 'h'],
  seatcalf: ['무릎을 편 스탠딩 카프 레이즈가 비복근을 훨씬 더 키웠어요. 시티드는 주로 가자미근이에요.', 'h']
};
ANG.incdb = ANG.smithinc = ANG.incbench;
const angHtml = e => ANG[e] ? `<p class="tgt"><b>타겟 팁</b> ${esc(ANG[e][0])} ${evTag(ANG[e][1])}</p>` : '';

/* sets per target: main target counts 1, helpers 0.5; drops and ascending rounds don't count as sets */
function tgCount(ss) {
  const o = {};
  for (const s of ss) for (const x of s.ex || []) {
    const n = (x.sets || []).filter(q => q.t !== 'W').length, ts = n ? tsOf(x) : [];
    ts.forEach((k, j) => { o[k] = (o[k] || 0) + (j ? n / 2 : n); });
  }
  return o;
}
const tgWeek = () => { const w = win7(); return tgCount(S.sessions.filter(s => inWin(s, w))); };
function tgLast(k) { for (const s of S.sessions) if ((s.ex || []).some(x => tgOf(x) === k && (x.sets || []).some(q => q.t !== 'W'))) return s.date; return null; }
const half = v => fmt(Math.round(v * 2) / 2);
const eul = s => { const c = String(s).charCodeAt(String(s).length - 1); return c >= 0xAC00 && c <= 0xD7A3 ? ((c - 0xAC00) % 28 ? '을' : '를') : '을(를)'; };

/* ---- muscle map: an original front and back figure, one shape per target ---- */
const binOf = v => v <= 0 ? 0 : v < 3 ? 1 : v < 6 ? 2 : v < 10 ? 3 : 4;
const BINC = ['#34171D', '#742234', '#AD2743', '#E8455E', '#FFB3BC'], BINL = ['0', '1–2', '3–5', '6–9', '10+'];
const PEC = 'M49.4 40.4L49.4 60.6C45 64.2 38 64.6 33.6 61.6C31.2 59.6 30.2 56.2 30.6 52C31.2 47 32.8 43.4 35.4 41.4C40 39.8 45 39.8 49.4 40.4Z';
const MAPC = [['', 'E', 50, 16.5, 9.5, 12], ['', 'M45 26L55 26L55.8 37.5L44.2 37.5Z']];
const MAPB0 = [
  ['', 'M50 36L33 38C29.5 40.5 29 45 30.5 49C30 57 31.5 64 33.5 70C32.8 80 33.2 91 33.8 100C32.8 106 33.2 112 34.8 117L50 121Z'],
  ['', 'M33.2 112C30.2 125 30.2 142 33.2 158L47 162C48.6 150 49.6 135 49.8 119Z'],
  ['', 'M17.5 50C15.5 60 15.5 72 17 84L26.5 85C28.5 74 29 64 28.5 56Z'],
  ['', 'E', 21.5, 85.5, 4.6, 2.8],
  ['f_fore', 'M17 87.5C15 95 14.6 104 15.6 113L21.6 113C23.6 105 25.6 96 26.2 87.5Z'],
  ['', 'E', 18.6, 119.5, 3.6, 6]
];
const MAPLEG = [['', 'E', 41, 165.4, 5.4, 4.4], ['', 'M37 211.4L44 211.4C45.6 216.4 46 220.4 45 224.4L36.2 224.4C35.6 220.4 36 215.4 37 211.4Z']];
const MAPF = MAPB0.concat([
  ['b_trap', 'M44.6 28.6C42.5 33 38.5 36.4 32.4 38.4L45.4 38.8Z'],
  ['sdelt', 'M32 38.6C24.5 38.6 19 43.2 17.8 50.2C17.2 54.5 17.6 58 18.6 61.4L22.4 55.4C22.6 49.4 25.6 44.4 30.8 41.6Z'],
  ['fdelt', 'M32.6 39.4C27.2 42 23.8 47.6 23.4 55.2L24.8 60.2C28.4 57.4 31.4 52.6 32.8 47.4L33.8 41.6Z'],
  ['PEC'],
  ['i_bi', 'M21 59.4C19.4 65.4 19.4 74 21 82.4L26.4 82.4C28 74.4 28.6 66.6 27.6 60C25.4 58.8 23 58.8 21 59.4Z'],
  ['i_brach', 'M17.9 68.5C17 73.5 17.2 78.5 18.6 83.2L21.1 83.2C19.8 78.2 19.6 73 20.3 67Z'],
  ['a_up', 'M42.6 64.8L49.3 64.8L49.3 82.2L42.4 82.2C42 76.4 42 70.4 42.6 64.8Z'],
  ['a_low', 'M42.4 83.6L49.3 83.6L49.3 104.2C47.2 106 44.2 105.6 43.2 102.6C42.6 96.4 42.4 90 42.4 83.6Z'],
  ['a_obl', 'M41.2 65.2C38.4 66.8 35.6 70 34.6 75.8C33.8 83 34.4 91 36.4 98C37.8 101 39.8 103 41.8 104.2C41.2 96 41 88 41 80Z'],
  ['l_quad', 'M34.4 114.4C31.4 126.4 31 141.4 33.6 156.4L38.6 160.4C38.1 146.4 38.6 130.4 40.2 116.6Z'],
  ['l_quad', 'M44.2 146.4C46.6 149.2 47.6 154.2 46.6 160.4L41.6 161.2C41.6 155.2 42.6 150.2 44.2 146.4Z'],
  ['l_rf', 'M40.6 116.4C39.1 130.4 38.6 146.4 39.6 159.4L42 160.2C43.6 148.2 44.6 132.2 45.6 118.2C44 117.4 42.2 116.8 40.6 116.4Z'],
  ['l_add', 'M46 119.6C45.6 128.6 45.1 137.6 44.1 145.6C46.6 140.6 48.6 132.6 49.4 122.4Z'],
  ['', 'M36.2 170.4C34.8 182.4 35.2 196.4 37.4 210.4L43.6 210.4C45.6 196.4 46.4 182.4 45.6 170.4Z']
], MAPLEG);
const MAPK = MAPB0.concat([
  ['b_trap', 'M49.4 27L44.8 28.6C42.6 33 38.6 36.2 32.2 38.4L36.6 42L49.4 42Z'],
  ['b_mid', 'M49.4 42L36.6 42L35.2 46.6C39 50.2 44 54.2 49.4 56.6Z'],
  ['b_ltrap', 'M49.4 56.6C45 54.4 40.6 51.4 38.2 48.8C40.2 57.2 44.4 66 49.4 75Z'],
  ['sdelt', 'M31.6 38.6C24 38.6 18.6 43.6 17.6 50.6C17.2 54.6 17.6 57.6 18.6 60.6L21.6 51.6C22.6 45 26 41 31 39.6Z'],
  ['rdelt', 'M32 39C26.6 40 22.6 44 21.6 50L27 52.6C28 47.6 31 43.6 35.6 41.6Z'],
  ['b_lat', 'M35.6 44C32.6 51 32.6 61 34.6 70C37 79 42 84.6 49.4 87.6L49.4 75.6C44.2 67.6 40.2 58.6 38 49.2Z'],
  ['a_obl', 'M34.6 72C34.2 82 35.2 92 37.6 100L43.6 104C42.6 98 42.6 92 43.8 86.4C40.2 84 37 79 34.6 72Z'],
  ['b_low', 'M49.4 88.4L44.2 86.8C43 92 43 99 44.2 105L49.4 107Z'],
  ['t_gen', 'M17.2 58C16 64 16 72 17.4 80L21.8 81C20.8 74 20.8 66 21.8 58.6Z'],
  ['t_long', 'M21.8 58.6C20.8 66 20.8 74 21.8 81L27.4 81C29 73 29.4 65 28 57.6C26 56.8 23.8 57.2 21.8 58.6Z'],
  ['l_gmed', 'M35.6 100C33.6 103.6 33.2 107.6 34 111.6C37 109.6 40.6 107.6 43 106C41.6 103.6 39 101.6 35.6 100Z'],
  ['l_glute', 'M49.4 107.6C44.6 106.6 39 108 36 112.6C33.6 117 34 123.6 38 127.6C42 130.6 46.6 131 49.4 130Z'],
  ['l_ham', 'M36.6 130.4C34 142 33.6 152 35.6 161L41.6 162C42 152 43.6 141 46.2 132.2C42.6 132.6 39.6 132.2 36.6 130.4Z'],
  ['l_add', 'M46.6 132.2C44.6 141 43.6 150 43 158C46 152 48.6 142 49.4 133.6Z'],
  ['k_gas', 'M36 169C33.6 176 33.8 185 37 192C39.6 194 43.6 194 45.6 191C47.6 184 47.6 176 45.6 169C42.6 167.6 39 167.6 36 169Z'],
  ['k_sol', 'M37.6 193C36.6 199 37 205 38.6 210.4L43.6 210.4C45 205 45.6 199 45.2 192.6C42.6 194.6 39.6 194.6 37.6 193Z']
], MAPLEG);
let mapN = 0;
/* a lift's targets on the body: main target bright, helpers dim (used where no drawing shows the lift) */
function bodyFig(L, fill, cid) {
  const one = r => r[0] === 'PEC' ? `<g clip-path="url(#${cid})">${[['c_up', 36, 11.6], ['c_mid', 47.6, 7.6], ['c_low', 55.2, 11]].map(([k, y, h]) => `<rect class="pc" x="28" y="${y}" width="23" height="${h}" fill="${fill(k)}"/>`).join('')}</g><path d="${PEC}" fill="none"/>`
    : r[1] === 'E' ? `<ellipse cx="${r[2]}" cy="${r[3]}" rx="${r[4]}" ry="${r[5]}" fill="${fill(r[0])}"/>` : `<path d="${r[1]}" fill="${fill(r[0])}"/>`;
  const s = L.map(one).join('');
  return MAPC.map(one).join('') + s + `<g transform="translate(100 0) scale(-1 1)">${s}</g>`;
}
const LOWT = new Set(['l_quad', 'l_rf', 'l_add', 'l_ham', 'l_glute', 'l_gmed', 'k_gas', 'k_sol']);
const onMap = (L, k) => L.some(r => r[0] === k) || (L === MAPF && /^c_/.test(k));
function bodyThumb(e, tz, cls) {
  const ts = tsOf({ e, tz }), m = ts[0]; if (!m || !TG[m]) return null;
  const hs = new Set(ts.slice(1)), nF = ts.filter(k => onMap(MAPF, k)).length, nK = ts.filter(k => onMap(MAPK, k)).length;
  const L = onMap(MAPF, m) && !onMap(MAPK, m) ? MAPF : onMap(MAPK, m) && !onMap(MAPF, m) ? MAPK : nF >= nK ? MAPF : MAPK;
  const fill = k => k === m ? '#E8455E' : hs.has(k) ? 'rgba(232,69,94,.38)' : 'none', id = 'bt' + (++mapN);
  return `<span class="${cls} body" aria-hidden="true"><svg viewBox="${LOWT.has(m) ? '0 98 100 114' : '0 6 100 100'}"><defs><clipPath id="${id}"><path d="${PEC}"/></clipPath></defs>${bodyFig(L, fill, id)}</svg></span>`;
}
function mapSvg(vals, pri) {
  const id = 'mp' + (++mapN), P = new Set(pri || []), v = k => vals[k] || 0;
  const att = k => k ? ` fill="${BINC[binOf(v(k))]}" data-a="map-t" data-v="${k}"${P.has(k) ? ' class="mp"' : ''}` : ' fill="#2B1319"';
  const ttl = k => k ? `<title>${TG[k].n} ${half(v(k))}세트</title>` : '';
  const one = r => r[0] === 'PEC' ? `<g clip-path="url(#${id}p)">${[['c_up', 36, 11.6], ['c_mid', 47.6, 7.6], ['c_low', 55.2, 11]].map(([k, y, h]) => `<rect x="28" y="${y}" width="23" height="${h}"${att(k)}>${ttl(k)}</rect>`).join('')}</g><path d="${PEC}" fill="none" pointer-events="none"/>`
    : r[1] === 'E' ? `<ellipse cx="${r[2]}" cy="${r[3]}" rx="${r[4]}" ry="${r[5]}"${att(r[0])}>${ttl(r[0])}</ellipse>` : `<path d="${r[1]}"${att(r[0])}>${ttl(r[0])}</path>`;
  const side = L => { const s = L.map(one).join(''); return s + `<g transform="translate(100 0) scale(-1 1)">${s}</g>`; };
  const fig = (L, x, lab) => `<g transform="translate(${x} 0)">${MAPC.map(one).join('')}${side(L)}<text x="50" y="240" text-anchor="middle">${lab}</text></g>`;
  return `<svg class="bmap" viewBox="0 0 220 244" role="img" aria-label="최근 7일 타겟별 세트를 색으로 칠한 몸 그림. 앞과 뒤"><defs><clipPath id="${id}p"><path d="${PEC}"/></clipPath></defs>${fig(MAPF, 0, '앞')}${fig(MAPK, 120, '뒤')}</svg>`;
}
function mapSecHtml() {
  const v = tgWeek(), pri = new Set(priList(S.plan)), tot = sum(Object.values(v));
  return `<section class="sec card inh"><div class="sech"><h3>근육 지도</h3><span>최근 7일 세트</span></div><div>${mapSvg(v, [...pri])}
<div class="mleg" aria-hidden="true">${BINL.map((l, i) => `<span><i style="background:${BINC[i]}"></i>${l}</span>`).join('')}</div>
${tot ? '' : '<p class="hint mt">최근 7일 기록이 없어요. 운동을 마치면 색이 채워져요.</p>'}
<button class="fold tgf" data-a="tg-more" aria-expanded="${!!S.tgOpen}"><span class="il">타겟별 세트 자세히</span>${I.down}</button>${!S.tgOpen ? '' : `<div class="tgl">${TGROUPS.map(([g, ks]) => `<div class="tgr"><span class="tgn">${g}</span><div class="tgc">${ks.map(k => `<button class="tgb${pri.has(k) ? ' pri' : ''}" data-a="map-t" data-v="${k}" aria-label="${TG[k].n} ${half(v[k] || 0)}세트"><i style="background:${BINC[binOf(v[k] || 0)]}"></i>${TG[k].s}<b>${half(v[k] || 0)}</b></button>`).join('')}</div></div>`).join('')}</div>`}
<p class="hint mt">그림이나 칸을 누르면 자세히 보여요. 주로 쓰는 타겟은 1세트, 보조로 쓰는 타겟은 0.5세트로 셌어요. 테두리가 밝은 곳은 우선 타겟이에요.</p></div></section>`;
}
async function openTg(k) {
  const g = TG[k]; if (!g) return;
  const p = S.plan, wk = tgWeek()[k] || 0, last = tgLast(k), its = p ? priItems(p, k) : [], on = priList(p).includes(k);
  const ago = last ? (n => n <= 0 ? '오늘' : `${n}일 전`)(Math.round((pday(ymd()) - pday(last)) / 864e5)) : '없음';
  const body = `<p>${evTag(g.ev)} ${esc(g.d)}</p>
<div class="kv2"><div><b>${half(wk)}</b><span>최근 7일 세트</span></div><div><b>${ago}</b><span>마지막으로 한 날</span></div></div>
${its.length ? `<p class="lab">루틴에서 이 타겟을 주로 쓰는 운동</p><ul class="tgx">${its.map(o => `<li><span>${esc(exName(o.it.e))}</span><small>Day ${o.d + 1} · ${wsets(o.it)}세트</small></li>`).join('')}</ul>` : '<p>루틴에 이 타겟을 주로 쓰는 운동이 없어요.</p>'}`;
  const r = await dialog({ title: g.n, body, acts: p ? [{ v: 'pri', label: on ? '우선 타겟에서 빼기' : '우선 타겟으로 정하기', cls: on ? 'ghost' : '' }, { v: 'no', label: '닫기', cls: 'ghost' }] : [{ v: 'no', label: '닫기', cls: 'ghost' }] });
  if (r.v === 'pri' && togglePri(k)) { renderMain(); if (!on) openPri(); }
}

/* ---- priority targets: move their lifts to the front and add a set at a time ---- */
const priList = p => p && Array.isArray(p.pri) ? p.pri.filter(k => TG[k]).slice(0, 2) : [];
const priItems = (p, k) => p.days.flatMap((d, di) => d.ex.map((it, xi) => ({ d: di, x: xi, it }))).filter(o => tgOf(o.it) === k);
function priEligible(p, k) {
  const per = volume(p).per, add = {}, out = [];
  for (const o of priItems(p, k)) {
    if (wsets(o.it) >= 20) continue;
    const m = muscleOf(exInfo(o.it.e)), key = o.d + ':' + m, cur = ((per[o.d] || {})[m] || 0) + (add[key] || 0);
    if (cur + 1 > CAP + 1e-9) continue;
    add[key] = (add[key] || 0) + 1; out.push(o);
  }
  return out;
}
function priSets(p, k) { const direct = sum(priItems(p, k).map(o => wsets(o.it))); return { direct, el: direct < REFSETS ? priEligible(p, k).slice(0, REFSETS - direct) : [] }; }
function priSug(p, k) {
  const items = priItems(p, k), P = new Set(priList(p)), out = [];
  if (!items.length) return [{ v: 'add', t: '루틴에 이 타겟을 주로 쓰는 운동이 없어요.', b: '운동 추가' }];
  p.days.forEach((d, di) => {
    const fi = d.ex.findIndex(it => tgOf(it) === k);
    if (fi > 0 && d.ex.slice(0, fi).some(it => !P.has(tgOf(it)))) out.push({ v: `first:${di}:${fi}`, t: `Day ${di + 1}: ${exName(d.ex[fi].e)}${eul(exName(d.ex[fi].e))} 맨 앞으로`, b: '옮기기' });
  });
  const s = priSets(p, k);
  if (s.el.length) out.push({ v: 'sets', t: `세트를 1개씩 더하면 주 ${s.direct} → ${s.direct + s.el.length}세트`, b: '세트 +1' });
  else if (s.direct < REFSETS) out.push({ v: '', t: `한 번에 ${CAP}세트를 넘는 날이라 세트는 더하지 않았어요. 다른 날에 이 타겟 운동을 넣으면 늘릴 수 있어요.`, b: '' });
  return out;
}
function togglePri(k) {
  const p = S.plan; if (!p || !TG[k]) return false;
  const l = priList(p);
  if (l.includes(k)) p.pri = l.filter(x => x !== k);
  else { if (l.length >= 2) { toast('우선 타겟은 2개까지예요. 하나를 먼저 빼 주세요'); return false; } p.pri = l.concat([k]); }
  savePlan(); return true;
}
function addSet(it) {
  if (it.mode === 'each') { const l = it.list || (it.list = []), w = l.filter(s => s.t !== 'W'), z = w[w.length - 1]; l.push(z ? clone(z) : { t: 'N', w: '', r: +it.reps || 10 }); }
  else it.sets = Math.min(20, (+it.sets || 0) + 1);
}
function priCard(p, k) {
  const g = TG[k], s = priSets(p, k), wk = tgWeek()[k] || 0, sg = priSug(p, k);
  return `<div class="card pric"><div class="bxh"><b>${esc(g.n)}</b><button class="lk" data-a="pri-t" data-v="${k}">빼기</button></div>
<p class="sub">루틴 주 ${s.direct}세트 · 최근 7일 ${half(wk)}세트${g.ev === 'w' ? ' · 근거 약함' : ''}</p>
${sg.length ? `<ul class="sug">${sg.map(o => `<li${o.v ? '' : ' class="info"'}><span>${esc(o.t)}</span>${o.v ? `<button class="btn sm" data-a="pri-do" data-k="${k}" data-v="${esc(o.v)}">${o.b}</button>` : ''}</li>`).join('')}</ul>` : '<p class="hint">지금은 제안할 게 없어요. 이대로 하면 돼요.</p>'}</div>`;
}
function openPri() {
  const p = S.plan; if (!p) return;
  const l = priList(p), st = OV.hidden || !OV.querySelector('.pri-s') ? 0 : OV.scrollTop;
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="ov-close" aria-label="닫기">${I.back}</button><div class="ovt"><b>우선 타겟</b><span>2개까지</span></div></header>
<div class="wrap su pri-s"><p class="hint">키우고 싶은 타겟을 고르면 그 타겟 운동을 그날 맨 앞으로 옮기고, 세트를 1개씩 늘리자고 제안해요. 바꾸는 건 직접 눌러야 해요.</p>
${l.map(k => priCard(p, k)).join('')}
<div class="card"><p class="lab vi">타겟 고르기</p>${TGROUPS.map(([g, ks]) => `<p class="lab mt">${g}</p><div class="chips wr" role="group" aria-label="${g} 타겟">${ks.map(k => `<button data-a="pri-t" data-v="${k}" aria-pressed="${l.includes(k)}">${TG[k].s}${TG[k].ev === 'w' ? ' <small>근거 약함</small>' : ''}</button>`).join('')}</div>`).join('')}</div>
<p class="hint">근력은 먼저 한 운동에서 더 늘었고, 근비대는 순서와 상관없이 주간 세트가 많을수록 컸어요. 주 10세트까지, 한 근육이 한 번에 11세트를 넘지 않게 늘리는 건 앱 규칙이에요.</p></div>`;
  OV.hidden = false; OV.scrollTop = st; syncLock();
}
function priAdd(k) {
  if (!S.plan || !TG[k]) return;
  const gp = GROUPS.find(g => g !== '전체' && LIB.some(x => x.g === g && mainsOf(x.id).includes(k))) || '전체';
  openPicker(async (id, tz) => {
    let di = 0;
    if (S.plan && S.plan.days.length > 1) {
      const r = await dialog({ title: '어느 날에 넣을까요?', text: '우선 타겟이라 그날 맨 앞에 넣어요.', acts: S.plan.days.map((d, i) => ({ v: 'd' + i, label: `Day ${i + 1}${dName(d, i) ? ' · ' + dName(d, i) : ''}`, cls: 'pick' })).concat([{ v: 'no', label: '취소', cls: 'ghost' }]) });
      if (!/^d\d+$/.test(r.v)) return openPri();
      di = +r.v.slice(1);
    }
    const day = S.plan && S.plan.days[di]; if (!day) return;
    const it = newItem(id), did = day.id; if (tz) it.tz = tz; day.ex.unshift(it); S.peOpen = null; clearWEdit(); savePlan(); openPri(); renderMain();
    toast(`Day ${di + 1} 맨 앞에 넣었어요`, () => { const d = S.plan && S.plan.days.find(x => x.id === did), j = d ? d.ex.findIndex(x => x.id === it.id) : -1; if (j >= 0) { d.ex.splice(j, 1); savePlan(); } if (!OV.hidden && OV.querySelector('.pri-s')) openPri(); renderMain(); });
  }, `${TG[k].n} 운동 추가`, { g: gp, t: k });
}
function applyPri(k, v) {
  const p = S.plan; if (!p || !TG[k] || !v) return;
  if (v === 'add') return priAdd(k);
  const snap = clone(p.days);
  if (v.startsWith('first:')) {
    const [, d, x] = v.split(':').map(Number), day = p.days[d];
    if (!day || !day.ex[x] || tgOf(day.ex[x]) !== k) return;
    day.ex.unshift(day.ex.splice(x, 1)[0]);
  } else if (v === 'sets') {
    const el = priSets(p, k).el; if (!el.length) return;
    el.forEach(o => addSet(o.it));
  } else return;
  S.peOpen = null; clearWEdit(); savePlan(); openPri(); renderMain();
  toast(v === 'sets' ? '세트를 1개씩 늘렸어요' : '맨 앞으로 옮겼어요', () => { if (!S.plan) return; S.plan.days = clone(snap); clearWEdit(); savePlan(); if (!OV.hidden && OV.querySelector('.pri-s')) openPri(); renderMain(); });
}
function priHome(p) {
  const l = priList(p); if (!l.length) return '';
  const n = sum(l.map(k => priSug(p, k).filter(o => o.v).length)); if (!n) return '';
  return `<button class="card linkrow" data-a="pri-open"><span>우선 타겟 제안 ${n}개<small>${esc(l.map(k => TG[k].n).join(', '))}</small></span>${I.chev}</button>`;
}

/* ---- growth by target: weekly sets for 8 weeks and how its lifts moved ---- */
function tgGrowthHtml() {
  const W = 8, now = pday(ymd()), w0 = new Date(now); w0.setDate(now.getDate() - (now.getDay() + 6) % 7 - 7 * (W - 1));
  const wk = Array.from({ length: W }, (_, i) => { const d = new Date(w0); d.setDate(w0.getDate() + 7 * i); return ymd(d); });
  const wOf = ds => { const d = pday(ds); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return wk.indexOf(ymd(d)); };
  const acc = {};
  for (const s of S.sessions) {
    if (s.date < wk[0]) continue; const wi = wOf(s.date); if (wi < 0) continue;
    for (const x of s.ex || []) { const n = (x.sets || []).filter(q => q.t !== 'W').length; if (!n) continue; tsOf(x).forEach((k, j) => { (acc[k] || (acc[k] = Array(W).fill(0)))[wi] += j ? n / 2 : n; }); }
  }
  const head = '<div class="sech"><h3>타겟별 성장</h3><span>최근 8주</span></div>';
  const ks = TGKEYS.filter(k => acc[k]).sort((a, b) => sum(acc[b]) - sum(acc[a]));
  if (!ks.length) return `<section class="sec">${head}<div class="card"><p class="empty-t">운동을 기록하면 타겟마다 주간 세트와 무게 변화가 보여요.</p></div></section>`;
  const pri = priList(S.plan), sel = ks.includes(S.ptg) ? S.ptg : (pri.find(k => ks.includes(k)) || ks[0]); /* S.ptg only holds a target the user picked */
  const v = acc[sel].map(x => Math.round(x * 2) / 2), top = Math.max(...v), hi = Math.max(10, Math.ceil(top / 5) * 5), peak = v.indexOf(top);
  const VW = 300, VH = 150, pl = 24, pr = 4, pt = 16, pb = 20, cw = (VW - pl - pr) / W, bw = Math.min(22, cw - 8), Y = y => pt + (1 - y / hi) * (VH - pt - pb);
  let g = '';
  for (const q of [0, hi / 2, hi]) g += `<line x1="${pl}" x2="${VW - pr}" y1="${Y(q)}" y2="${Y(q)}" stroke="var(--line)"/><text x="${pl - 5}" y="${Y(q) + 3}" text-anchor="end">${fmt(q)}</text>`;
  v.forEach((y, i) => {
    const x = pl + i * cw + (cw - bw) / 2, cur = i === W - 1, lab = `${md(wk[i])} 주 · ${fmt(y)}세트${cur ? ' (이번 주, 진행 중)' : ''}`, h = Y(0) - Y(y), r = Math.min(4, h, bw / 2);
    g += `<g data-a="tgw" data-t="${esc(lab)}"><rect x="${pl + i * cw}" y="${pt}" width="${cw}" height="${VH - pt - pb}" fill="transparent"/>${y > 0 ? `<path d="M${x} ${Y(0)}V${Y(y) + r}Q${x} ${Y(y)} ${x + r} ${Y(y)}H${x + bw - r}Q${x + bw} ${Y(y)} ${x + bw} ${Y(y) + r}V${Y(0)}Z" fill="var(--vi)"${cur ? ' fill-opacity=".45"' : ''}/>` : ''}<title>${esc(lab)}</title></g>`;
    if (y > 0 && (cur || i === peak)) g += `<text class="vl" x="${x + bw / 2}" y="${Y(y) - 4}" text-anchor="middle">${fmt(y)}</text>`;
    g += `<text x="${x + bw / 2}" y="${VH - 6}" text-anchor="middle">${md(wk[i])}</text>`;
  });
  const rows = Object.keys(S.hist).map(e => {
    const H = S.hist[e].filter(h => !h.deload && h.date >= wk[0] && tgOf({ e, tz: h.tz }) === sel); if (!H.length) return null;
    const a = H[H.length - 1], b = H[0], m = a.w < 0 || b.w < 0 ? 'a' : (a.w || b.w) && a.b15 > 0 && b.b15 > 0 ? 'e' : a.w > 0 && b.w > 0 ? 'w' : 'r';
    const val = h => Math.round((m === 'a' ? toU(e, Math.max(0, -h.w)) : m === 'e' ? toU(e, h.b15) : m === 'w' ? toU(e, h.w) : h.maxr) * 10) / 10, u = m === 'r' ? ru(e) : uOf(e), lb = m === 'a' ? '보조 무게' : m === 'e' ? '추정 1RM' : m === 'w' ? '최고 무게' : isT(e) ? '최대 시간' : '최대 반복';
    const pc = H.length > 1 && m !== 'a' && val(a) > 0 ? Math.round((val(b) - val(a)) / val(a) * 100) : null;
    return { e, n: exName(e, b.name), t: H.length > 1 ? `${lb} ${fmt(val(a))} → ${fmt(val(b))}${u}` : `${lb} ${fmt(val(b))}${u} · 기록 1번`, pc };
  }).filter(Boolean);
  return `<section class="sec">${head}<div class="chips" role="group" aria-label="타겟 선택">${ks.map(k => `<button data-a="ptg" data-v="${k}" aria-pressed="${k === sel}">${TG[k].n}</button>`).join('')}</div>
<div class="card mt"><div class="ch"><h2>${esc(TG[sel].n)}</h2><span class="sub">주간 세트</span></div>
<svg class="tgch" viewBox="0 0 ${VW} ${VH}" role="img" aria-label="${esc(TG[sel].n)} 최근 8주 주간 세트: ${v.map((y, i) => `${md(wk[i])} ${fmt(y)}`).join(', ')}">${g}</svg>
<p class="hint" id="tgw-cap" aria-live="polite">막대를 누르면 그 주 세트가 보여요.</p>
${rows.length ? `<ul class="gl">${rows.map(o => `<li>${thumb(o.e, 'sm')}<span class="n">${esc(o.n)}<small>${esc(o.t)}</small></span>${o.pc == null ? '' : `<span class="tag${o.pc > 0 ? ' t-up' : ''}">${o.pc > 0 ? '+' : ''}${o.pc}%</span>`}</li>`).join('')}</ul>` : ''}
<p class="hint mt">주로 쓰는 운동은 1세트, 보조는 0.5세트로 셌어요. 이번 주 막대는 아직 진행 중이라 흐리게 보여요.</p></div></section>`;
}

Object.assign(ACT, {
  'map-t': b => openTg(b.dataset.v),
  'pri-open': () => openPri(),
  'pri-t': b => { if (togglePri(b.dataset.v)) { openPri(); renderMain(); } },
  'pri-do': b => applyPri(b.dataset.k, b.dataset.v),
  ptg: b => { S.ptg = b.dataset.v; renderMain(); },
  tgw: b => { const c = document.getElementById('tgw-cap'); if (c) c.textContent = b.dataset.t; },
  'pk-t': b => { if (!S.pk) return; S.pk.t = b.dataset.v; renderPk(); }
});
Object.assign(FIELD, {
  pkm: el => { const s = document.getElementById('pk-t'); if (s) { s.disabled = !el.value; s.innerHTML = el.value ? tgOpts(el.value) : '<option value="">근육을 먼저 골라요</option>'; } },
  pkn: el => { el.dataset.own = el.value ? '1' : ''; },
  pkeq: el => { const s = document.getElementById('pk-inc'); if (s && el.value in CUEQ) s.value = fmt(CUEQ[el.value]); }
});
const tipHtml = (k, text) => { const p = S.plan; return !p || (p.tips && p.tips[k]) ? '' : `<div class="hlp"><p>${text}</p><button class="lk vi" data-a="tip" data-v="${k}">알겠어요</button></div>`; };
function openGuide() {
  const g = [['빠른 시작', '처음 화면에서 빠른 시작을 누르고 경력, 요일, 사용 방식만 고르면 루틴이 만들어져요. 하나씩 정하기를 누르면 목적, 부위, 기구까지 정할 수 있어요. 나중에 전부 바꿀 수 있어요.'],
    ['무게 적는 법', '바벨은 봉까지 더한 무게, 덤벨은 한 개의 무게, 머신과 케이블은 핀을 꽂은 칸의 숫자를 적어요. 풀업·딥스는 몸무게를 빼고 더한 무게만 적어요. 처음 하는 운동에는 시작 무게 예시가 나와요. 운동 화면의 자세 포인트에서도 볼 수 있어요.'],
    ['원판 계산', '바벨 운동에는 한쪽에 끼울 원판이 무게 아래에 나와요. 누르면 세트마다 볼 수 있고 봉 무게도 바꿀 수 있어요.'],
    ['아파요 버튼', '운동 이름 옆 ⋯ 메뉴에서 아파요를 누르면 그만하기, 다른 운동으로 바꾸기, 무게 낮추기를 고를 수 있어요. 그날 기록은 감소로 세지 않아요. 설정 탭의 통증과 안전에서 18세 미만 안내도 볼 수 있어요.'],
    ['달력 · 지난 운동 추가', '기록 탭의 달력에서 날짜를 누르면 그날 한 운동이 보여요. 기록을 깜빡했다면 지난 운동 추가로 날짜와 시각을 정해서 넣을 수 있어요.'],
    ['유산소', '기록 탭이나 운동 화면 아래의 유산소 기록에서 종류, 시간, 거리를 남겨요. 근력 운동 횟수와 세트에는 넣지 않아요.'],
    ['기록 이미지', '운동을 마친 화면이나 기록 탭에서 이미지 만들기를 누르면 틱톡·인스타 스토리에 맞는 세로 이미지가 만들어져요. 무게는 숨길 수 있어요.'],
    ['내가 만든 운동', '운동 고르기 맨 아래에서 목록에 없는 운동을 추가해요. 목록에서 연필 버튼을 누르면 이름과 근육을 고치거나 지울 수 있어요. 사레레, 턱걸이, 렛풀다운처럼 흔히 쓰는 말로도 찾아져요.'],
    ['홈 화면에 추가', '설정 탭의 홈 화면에 추가를 따라 하면 앱처럼 열려요. 아이폰은 이렇게 해야 7일 동안 안 열어도 기록이 지워지지 않아요. 한 번 연 뒤에는 인터넷이 없어도 열려요.'],
    ['데이터 백업', '설정 탭의 데이터 백업에서 기록과 루틴을 파일로 저장하거나 글자로 복사해요. 다른 기기에서는 같은 화면의 가져오기로 불러와요. 기록은 합쳐지고, 지금 루틴은 내 루틴 목록에 남아요.'],
    ['운동하기', '홈에서 운동 시작을 누르고, 세트를 마칠 때마다 오른쪽 체크 버튼을 눌러요. 쉬는 시간은 앱이 재고, 다 하면 완료를 눌러요.'],
    ['다음 목표', '지난번보다 조금 더 하는 것(점진적 과부하)이 다음 목표예요. 먼저 횟수를 올려요. 매번 세트마다 1회씩 더 하는 목표가 나오고, 모든 세트가 목표보다 2회 많아지면 무게를 올리면서 횟수는 다시 목표 횟수로 내려요. 목표가 10회면 10 → 11 → 12회, 그다음 무게를 올리고 다시 10회예요.'],
    ['루틴 바꾸기', '루틴 탭에서 날을 누르고 운동을 펼치면 세트마다 무게와 횟수를 바로 바꿀 수 있어요. 앞 세트를 바꾸면 같은 값이던 뒤 세트도 같이 바뀌어요.'],
    ['드롭·어센딩', '루틴에서 운동을 펼치고 세트마다 기본, 어센딩, 드롭 중에 골라요. 고르면 그 세트 아래에 무게와 횟수 줄이 생기고 ＋로 몇 번 할지 정해요. 운동 중에는 운동 아래 드롭·어센딩 버튼으로 오늘만 바꿀 수 있어요.'],
    ['대체 운동', '헬스장에 없는 종목은 루틴에서 운동을 펼치고 대체 운동을 눌러요. 비슷한 운동을 골라 바꿀 수 있어요. 운동 중에는 운동 이름 옆 메뉴에 있어요.'],
    ['타겟과 근육 지도', '운동 고르기에서 부위를 누르면 상부·중부·하부 같은 타겟으로 더 거를 수 있어요. 성장 탭의 부위 보기에서 최근 7일 동안 어디를 얼마나 했는지 근육 지도로 보고, 근육별 주간 세트로 루틴 계획과 비교해요. 타겟을 눌러 우선 타겟으로 정할 수 있어요.'],
    ['일시정지', '운동 화면 위쪽의 일시정지 버튼을 눌러요. 멈춘 시간은 운동 시간에서 빠져요.'],
    ['코칭', '홈의 코칭 카드가 지금 가장 중요한 한 가지를 알려 줘요. 코치 보기를 누르면 운동마다 성장·유지·정체(제자리)·하락과 그 이유, 세트 강도, 출석을 볼 수 있어요. 한 번의 기록으로는 판정하지 않아요.'],
    ['팩트체크', '코치 화면 맨 아래와 설정 탭에 헬스 상식 팩트체크가 있어요. 헬스장에서 자주 듣는 말을 앱이 쓰는 연구와 나란히 놓고, 근거 수준과 출처를 같이 보여 줘요.'],
    ['사용 방식', '설정 탭의 사용 방식에서 기록만 쓸지 코칭도 받을지 바꿔요. 기록만이면 기록, 다음 목표, 휴식 시간만 나오고, 코칭이면 운동별 상태와 안내가 같이 나와요. 운동 경력도 여기서 정해요.'],
    ['첫 주 · 무게 찾기', '코칭으로 시작하면 첫 7일은 운동만 정해요. 운동할 때 무게를 적고 세트를 마친 뒤 몇 개 더 할 수 있었는지 누르면, 남은 세트 무게를 올리거나 내려서 맞춰 줘요. 나중에 새로 넣은 운동도 같은 방식으로 시작해요.'],
    ['점검 세트', '코칭을 켜면 가끔 운동 하나에 점검 세트가 나와요. 그 운동의 마지막 세트를 더 못 할 때까지 하고, ‘2개 더 할 수 있겠다’고 느낀 게 몇 회째였는지 적어요. 앱이 그 차이만큼 RIR을 보정해서 읽어요. 설정 탭의 RIR 점검에서 끌 수 있어요.'],
    ['몸 기록', '성장 탭의 몸 기록에 몸무게와 팔·가슴·허리·허벅지 둘레를 남겨요. 한 달에 한 번쯤이면 되고, 처음과 지금의 변화를 보여 줘요. 안 해도 돼요.'],
    ['루틴 점검', '루틴 탭의 루틴 점검이 내가 짠 루틴을 읽고, 주간 세트가 모자란 부위와 한 번에 몰린 부위를 알려 줘요. 세트 +1을 누르면 바로 적용돼요. 분할이나 순서처럼 연구에서 차이가 없던 것은 지적하지 않아요.'],
    ['RIR', '세트를 마치고 체크하면 몇 개 더 할 수 있었는지(RIR) 물어봐요. 목표는 RIR 1~2예요. 눌러 두면 너무 쉬웠던 운동은 다음에 더 빨리 올리고, 기록이 막혔을 때 이유를 찾는 데 써요.'],
    ['슈퍼세트 · 한쪽씩', '루틴에서 운동을 펼치면 세트 칸 맨 위, 기본·어센딩·드롭을 고르는 곳에 다음 운동과 슈퍼세트 스위치가 있어요. 운동 중에는 드롭·어센딩·슈퍼세트 버튼에서 오늘만 묶을 수 있어요. 번갈아 하고 묶음이 끝나면 쉬어요. 한쪽씩 기록도 운동을 펼쳐서 켜요.'],
    ['시간 운동', '플랭크·데드행은 초로 기록해요. 운동 중에 ▶를 누르면 시간을 재고, 다시 누르면 멈춰서 초가 채워져요.'],
    ['웜업 추천', '루틴에서 운동을 펼치고 웜업 추천을 누르면 본세트 무게에 맞춘 웜업이 들어가요.'],
    ['기록 고치기', '기록 탭에서 지난 운동을 펼치고 기록 고치기를 누르면 무게, 횟수, 날짜, 운동 시간, 메모를 고치고 빠뜨린 운동을 넣을 수 있어요. 그 뒤 운동의 결과도 다시 계산해요.'],
    ['루틴 여러 개', '루틴 탭의 내 루틴에서 루틴을 복사하거나 새로 만들고 바꿔 쓸 수 있어요.'],
    ['kg와 파운드', '전부 파운드로 적으려면 설정의 내 헬스장에서 무게 단위를 파운드로 바꿔요. 한 운동만 바꾸려면 루틴이나 운동 화면에서 무게 옆의 kg(또는 lb)를 눌러요. kg 기구와 파운드 기구가 섞여 있으면 둘 다를 고르고, 운동마다 어느 쪽인지 한 번씩 답해요.'],
    ['내 정보', '설정 탭 맨 위에 닉네임, 몸무게, 키, 체지방률, 성별이 있어요. 누르면 바로 고칠 수 있고, 몸무게는 고친 날짜와 함께 남아서 성장 스토리에 보여요.'],
    ['뒤로 가기', '핸드폰의 뒤로 버튼을 누르면 열려 있는 창이 닫히거나 이전 화면으로 돌아가요. 운동 화면에서 누르면 운동은 끝나지 않고 홈으로 나가요. 홈에서 한 번 더 누르면 앱에서 나가요. 아이폰은 뒤로 버튼이 없어서 화면 왼쪽 위의 화살표를 눌러요.'],
    ['설정', '내 정보, 운동 목적, 내 헬스장, 용어 풀이, 통증과 안전, 데이터 백업, 의견 보내기, 초기화는 설정 탭에 있어요.']];
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="ov-close" aria-label="닫기">${I.back}</button><div class="ovt"><b>사용법</b></div></header>
<div class="wrap su gdw">${guideHtml(g)}</div>`;
  OV.hidden = false; OV.scrollTop = 0; syncLock();
}
const cueHtml = x => { const c = CUE[x.e], o = vOf(x), on = !!(S.cue && S.cue.has(x.e)); if (!c && !ANG[x.e] && !o) return ''; return `<div class="cuer"><button class="lk vi" data-a="cue" data-e="${esc(x.e)}" aria-expanded="${on}">자세 포인트</button>${on ? `${o ? `<p class="tgt"><b>${esc(TG[o.t].n)}</b> ${esc(o.c)} ${evTag(o.ev)}</p>` : ''}${c ? `<ul class="cues"><li>${c[0]}</li><li>${c[1]}</li><li class="x">흔한 실수: ${c[2]}</li></ul>` : ''}${wNote(x.e) ? `<p class="tgt"><b>무게 적는 법</b> ${esc(inU(x.e, wNote(x.e)))}</p>` : ''}${angHtml(x.e)}` : ''}</div>`; };

Object.assign(ACT, {
  'su-open': () => { if (notReady()) return toast('불러오는 중이에요. 잠시 후 다시 눌러 주세요'); openSetup(); },
  'su-quick0': () => { if (notReady()) return toast('불러오는 중이에요. 잠시 후 다시 눌러 주세요'); openQuick(); },
  'su-full': () => { const u = S.su; if (!u) return; u.quick = 0; u.step = 0; renderSetup(); OV.scrollTop = 0; },
  'su-quick': b => { const u = S.su, ws = u ? suWds(u) : [], sp = u && splitFor(ws.length, u.me.exp); if (!sp) return; ws.forEach((w, i) => { u.days[w] = sp.d[i].slice(); }); ACT['su-finish']({ dataset: { v: 'rec' } }); },
  'su-redo': async () => {
    if (S.active) return toast('운동 중에는 루틴을 바꿀 수 없어요. 운동을 마치고 다시 눌러 주세요');
    const r = await dialog({ title: '처음 설정을 다시 할까요?', text: '새 루틴을 만들어요. 지금 루틴은 ‘내 루틴’ 목록에 남고, 운동 기록도 그대로예요.', acts: [{ v: 'ok', label: '다시 설정하기' }, { v: 'no', label: '취소', cls: 'ghost' }] });
    if (r.v === 'ok') openSetup();
  },
  'me-open': b => { openSetup(true); const f = b && b.dataset.v; if (f && f !== 'sex') { const el = document.getElementById('su-' + f); if (el) { el.focus(); if (el.select) el.select(); } } },
  guide: () => openGuide(),
  'pe-sim': b => openSimilar({ k: b.dataset.k }),
  'sim-pick': b => simApply(b.dataset.id),
  'sim-all': () => { if (S.sim) openPicker(id => simApply(id), '바꿀 운동'); },
  tip: b => { const p = S.plan; if (!p) return; (p.tips = p.tips || {})[b.dataset.v] = 1; savePlan(); const el = b.closest('.hlp'); if (el) el.remove(); },
  wipe: async () => {
    if (notReady()) return toast('불러오는 중이에요. 잠시 후 다시 눌러 주세요');
    if (S.active) return toast('진행 중인 운동을 먼저 끝내거나 취소해 주세요');
    const r = await dialog({ title: '전체 초기화할까요?', text: '루틴, 내 정보, 운동 기록이 모두 지워지고 되돌릴 수 없어요. 남기고 싶으면 먼저 데이터 백업을 해 두세요.', acts: [{ v: 'ok', label: '모두 지우기', cls: 'danger' }, { v: 'no', label: '취소', cls: 'ghost' }] });
    if (r.v !== 'ok') return;
    clearTimeout(planTimer); planTimer = 0; clearTimeout(actTimer); actTimer = 0;
    for (const k of Object.keys(store.docs)) if (k === 'plan' || k === 'active' || /^(log|co)-/.test(k)) put(k, null);
    lsDel(BKK); lsDel(LSK + '.bad'); for (const k of [WOK, 'upset-bk', 'upset-bkx', 'upset-ins', 'nb-tab', 'nb-pv']) lsDel(k);
    clearTimeout(shT); S.found = null; if (window.caches) caches.delete('upset-share').catch(() => {});          // the copy kept for the home-screen app goes too
    S.plan = null; S.active = null; S.sessions = []; S.hist = {}; S.sel = null; S.peOpen = null; S.cue = null; stopRest(); clearWEdit();
    S.tab = 'home'; renderMain(); window.scrollTo(0, 0); toast('처음 상태로 돌아갔어요');
  },
  'su-prev': () => { if (S.su && S.su.step > 0) { S.su.step--; renderSetup(); OV.scrollTop = 0; } },
  'su-next': () => { const u = S.su; if (!u) return; const e = suCheck(u); if (e) return toast(e); if (u.step < suSteps(u).length - 1) u.step++; renderSetup(); OV.scrollTop = 0; },
  'su-save': () => { const u = S.su, p = S.plan; if (!u || !p) return; const e = suCheck(u); if (e) return toast(e); p.me = suMe(u); bodyLog(p); savePlan(); S.su = null; closeOv(); renderMain(); toast('내 정보를 저장했어요'); },
  'su-sex': b => { const u = S.su; if (!u) return; u.me.sex = u.me.sex === b.dataset.v ? '' : b.dataset.v; renderSetup(); },
  'su-hyp': b => { if (S.su) { S.su.hyp = +b.dataset.v; renderSetup(); } },
  'su-wd': b => { const u = S.su, w = +b.dataset.v; if (!u) return; if (u.days[w]) delete u.days[w]; else u.days[w] = []; renderSetup(); },
  'su-part': b => { const u = S.su, a = u && u.days[+b.dataset.w]; if (!a) return; const k = b.dataset.v, i = a.indexOf(k); if (i >= 0) a.splice(i, 1); else a.push(k); renderSetup(); },
  'su-split': () => { const u = S.su; if (!u) return; const ws = suWds(u), sp = splitFor(ws.length, u.me.exp); if (!sp) return; ws.forEach((w, i) => { u.days[w] = sp.d[i].slice(); }); renderSetup(); toast('추천 분할로 채웠어요. 눌러서 바꿀 수 있어요'); },
  'su-gym': b => { const u = S.su; if (!u) return; if (!gymPick(u.gym, b.dataset.k, b.dataset.v)) return toast(GYM_ONE); renderSetup(); },
  gym: () => openGym(),
  'gym-set': b => { const p = S.plan; if (!p) return; const G = Object.assign({}, GYM0, p.gym || {}); if (!gymPick(G, b.dataset.k, b.dataset.v)) return toast(GYM_ONE); unitShift(() => { p.gym = G; }); clearWEdit(); savePlan(); openGym(); renderMain(); if (!ED.hidden) renderEd(); if (S.active && !WO.hidden) rerenderWO(); },
  'gym-eq': b => { const p = S.plan, k = b.dataset.v; if (!p) return; const a = Array.isArray(p.eq) ? p.eq.slice() : SU_EQ.map(e => e[0]), i = a.indexOf(k); if (i >= 0) a.splice(i, 1); else a.push(k); p.eq = a; savePlan(); openGym(); },
  'su-eq': b => { const u = S.su; if (!u) return; const k = b.dataset.v, i = u.eq.indexOf(k); if (i >= 0) u.eq.splice(i, 1); else u.eq.push(k); renderSetup(); },
  'su-pri': b => { const u = S.su, k = b.dataset.v; if (!u || !TG[k]) return; const i = u.pri.indexOf(k); if (i >= 0) u.pri.splice(i, 1); else { if (u.pri.length >= 2) return toast('2개까지 고를 수 있어요. 하나를 먼저 빼 주세요'); u.pri.push(k); } renderSetup(); },
  'su-finish': b => {
    const u = S.su; if (!u) return;
    const e = u.quick ? '' : suCheck(u, true); if (e) return toast(e);
    const old = S.plan, rec = b.dataset.v === 'rec', p = buildPlan(u, rec);
    p.mode = u.use;
    if (u.use === 'coach') { if (old && old.cal) { p.cal = old.cal; if (old.calSeen) p.calSeen = old.calSeen; } else if (!S.sessions.length) p.cal = ymd(); }          // nothing logged yet: the first week starts now
    if (old) { const alt = keepOld(old); if (alt.length) p.alt = alt; p.custom = old.custom || []; for (const k of ['safe', 'pain', 'rchk', 'slp']) if (old[k] != null) p[k] = old[k]; p.sound = old.sound; p.reset = old.reset; p.deload = old.deload; if (old.cyc) p.cyc = old.cyc; if (old.tips) p.tips = old.tips; if (old.body) p.body = old.body; if (old.eqx) p.eqx = old.eqx; }
    bodyLog(p);
    S.plan = p; savePlan(true); S.su = null; S.sel = null; S.peOpen = null; closeOv();
    if (rec) { S.tab = 'home'; renderMain(); window.scrollTo(0, 0); toast(old && (p.alt || []).length ? '새 루틴을 만들었어요. 전에 쓰던 루틴은 내 루틴에 있어요' : '추천 루틴을 만들었어요. 루틴 탭에서 바꿀 수 있어요'); }
    else { S.tab = 'plan'; renderMain(); openEd(0); }
  },
  coach: b => openCoach(+b.dataset.d, +b.dataset.x, b.dataset.h === '1'),
  report: () => openReport(),
  'coach-rest': b => {
    const k = b.dataset.k, it = item(k); if (!it) return; const was = +it.rx || 0, at = it.stAt, id = it.id;
    it.rx = Math.min(120, was + 30); it.stAt = Date.now(); savePlan(); closeOv(); renderMain();
    toast(`${exName(it.e)} 휴식 +${it.rx}초`, () => { const q = item(k); if (!q || q.id !== id) return; q.rx = was; if (at == null) delete q.stAt; else q.stAt = at; savePlan(); renderMain(); });
  },
  'coach-reset': b => {
    const k = b.dataset.k, it = item(k); if (!it) return; const before = clone(it), [d, x] = k.split(':').map(Number), step = stepOf(it);
    clearWEdit(); beginW(it, dayIdOf(k));
    if (it.mode === 'each') (it.list || []).forEach(s => { if (s.t !== 'W' && num(s.w) > 0) s.w = rnd(num(s.w) * 0.9, step); });
    else if (num(it.w) > 0) it.w = rnd(num(it.w) * 0.9, step);
    it.wAt = Date.now(); it.stAt = Date.now(); clearWEdit(); savePlan(); closeOv(); renderMain();
    toast(`${exName(it.e)} 무게를 10% 낮췄어요`, () => { const q = S.plan; if (q && q.days[d] && q.days[d].ex[x] && q.days[d].ex[x].id === before.id) { q.days[d].ex[x] = before; savePlan(); renderMain(); } });
  },
  'coach-deload': b => {
    const p = S.plan, k = b.dataset.k, it = item(k); if (!p) return; const was = p.dl1, at = it && it.stAt, id = it && it.id;
    p.dl1 = ymd(new Date(Date.now() + 6 * 864e5)); if (it) it.stAt = Date.now(); savePlan(); closeOv(); renderMain();
    toast('7일 동안 세트를 절반만 해요 (디로딩)', () => { const q = S.plan; if (!q) return; if (was) q.dl1 = was; else delete q.dl1; const z = id ? item(k) : null; if (z && z.id === id) { if (at == null) delete z.stAt; else z.stAt = at; } savePlan(); renderMain(); });
  },
  'coach-skip': b => { const it = item(b.dataset.k); if (it) { it.stAt = Date.now(); savePlan(); } closeOv(); renderMain(); },
  'dl1-end': () => { const p = S.plan; if (p && p.dl1) { delete p.dl1; savePlan(); renderMain(); toast('가볍게 하는 주를 끝냈어요'); } },
  'pe-rx0': b => { const it = item(b.dataset.k); if (it) { it.rx = 0; editRender(); } },
  cue: b => { const e = b.dataset.e; S.cue = S.cue || new Set(); if (S.cue.has(e)) S.cue.delete(e); else S.cue.add(e); rerenderWO(); }
});
Object.assign(FIELD, {
  su: t => { const u = S.su; if (u && t.dataset.k in u.me) u.me[t.dataset.k] = t.value; }
});

/* ---------- the phone's back button ----------
   Every open layer has one history entry of its own (same address, state { upset: level }), pushed when the layer opens.
   Back (the phone's button, the browser's, an edge swipe) pops one entry and the top layer closes; closing a layer on
   screen takes its entry back out. Levels: a tab other than 홈, the workout, the day editor, a sheet (each question of
   the first setup counts), a dialog. An entry is only pushed once the person has touched the page, because browsers skip
   entries a page adds by itself. If history cannot be used here, the app works as before. */
const NAV = { wait: false, busy: false, ok: true, t: 0, q: 0 };
const navLevel = () => { try { return Math.max(0, (history.state && +history.state.upset) || 0); } catch (e) { NAV.ok = false; return 0; } };   // how many of our entries are under the current one
const suLive = () => !!(S.su && !S.su.only && !OV.hidden && OV.querySelector('.suh'));
const navDepth = () => (S.tab !== 'home' ? 1 : 0) + (WO.hidden ? 0 : 1) + (ED.hidden ? 0 : 1) + (OV.hidden ? 0 : 1 + (suLive() ? S.su.step : 0) + (OV.querySelector('[data-hub="1"]') ? 1 : 0) + ((S.pk || S.cu) && S.hed ? 1 : 0) + (S.cu ? 1 : 0) + (S.shr && S.shr.back ? 1 : 0)) + (DLG.hidden ? 0 : 1);
ACT['nav-back'] = () => { navBack(); };          // the arrow on screen does what the phone's button does
function navBack() {          // close exactly one level; false when the app is already on its first screen
  if (!DLG.hidden) { closeDlg('cancel'); return true; }
  if (!OV.hidden) {
    if (suLive() && S.su.step > 0) ACT['su-prev']();
    else if (OV.querySelector('.sum')) ACT['sum-close']();
    else if (OV.querySelector('[data-hub="1"]')) openHub();
    else if (S.shr) shrClose();
    else if (S.cu) cuBack();
    else if (S.hed) ACT[S.pk ? 'pk-close' : 'hed-x']();
    else closeOv();
    return true;
  }
  if (!ED.hidden) { closeEd(); return true; }
  if (!WO.hidden) { closeWorkout(); return true; }          // the workout keeps running, as with its own back arrow
  if (S.tab !== 'home') { S.tab = 'home'; S.open = null; renderMain(); window.scrollTo(0, 0); return true; }
  return false;
}
/* make the entries match what is open. The level is read from the current entry, never counted, and while one of our own
   steps back is on its way nothing else is asked of history: a step back is carried out from where the browser was when it
   was asked, so anything pushed meanwhile would be lost count of. */
function navNow() {
  NAV.q = 0;
  if (!NAV.ok || NAV.busy || NAV.wait) return;
  const d = navDepth(), n = navLevel();
  try {
    if (n < d) {
      if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
      for (let i = n + 1; i <= d; i++) history.pushState({ upset: i }, '');
    } else if (n > d) { NAV.wait = true; clearTimeout(NAV.t); NAV.t = setTimeout(() => { NAV.wait = false; navNow(); }, 700); history.go(d - n); }
  } catch (e) { NAV.ok = false; }
}
/* checked once the tap has run its course: a dialog that closes as the next sheet opens is no change at all */
function navSync() { if (NAV.ok && !NAV.q) NAV.q = setTimeout(navNow, 0); }
addEventListener('popstate', () => {
  if (NAV.wait) { NAV.wait = false; clearTimeout(NAV.t); navSync(); return; }          // our own step back has landed
  const L = navLevel();
  NAV.busy = true;
  try { let g = 16; while (navDepth() > L && g-- > 0) if (!navBack()) break; } finally { NAV.busy = false; }
  navSync();
});
if (window.MutationObserver) { const mo = new MutationObserver(() => navSync()); for (const el of [DLG, OV, ED, WO]) mo.observe(el, { attributes: true, attributeFilter: ['hidden'] }); }
{ const draw = renderMain; renderMain = function () { const r = draw.apply(this, arguments); navSync(); return r; }; }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const f = ACT[b.dataset.a]; if (f) { e.preventDefault(); f(b, e); navSync(); }
});
document.addEventListener('input', e => { const t = e.target; if (!t.dataset) return; const f = FIELD[t.dataset.f]; if (f) f(t); });
DLG.addEventListener('click', e => { if (e.target === DLG) closeDlg('cancel'); });
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target && e.target.id === 'su-nick' && S.su) { e.preventDefault(); ACT[S.su.only ? 'su-save' : 'su-next'](); navSync(); return; }
  if (e.key !== 'Escape') return;
  if (!DLG.hidden) closeDlg('cancel');
  else if (!OV.hidden && S.shr) shrClose();
  else if (!OV.hidden && S.cu) cuBack();
  else if (!OV.hidden && S.hed) ACT[S.pk ? 'pk-close' : 'hed-x']();
  else if (!OV.hidden && S.pk) closeOv();
  else if (!OV.hidden && !OV.querySelector('.sum')) closeOv();
  else if (!ED.hidden) closeEd();
});
addEventListener('claude:export', e => {
  if (!document.getElementById('hist')) return;
  e.detail.setRows('#hist', S.sessions.map(s => ({ '날짜': s.date, '운동': s.day || '', '내용': s.ex.map(x => `${x.name} ${(x.sets || []).map(t => `${t.t === 'W' ? '웜업 ' : ''}${wStrE(x.e, num(t.w) || 0)} × ${num(t.r) || 0}${dropsOf(t).length ? ` (드롭 ${dropsOf(t).map(q => `${wStr(q.w)} × ${q.r}`).join(' → ')})` : ''}`).join(', ')}`).join(' / '), '든 무게(kg)': String(+s.vol || 0) })));
});

/* ---------- boot ---------- */
function start(d) {
  if (window.upFramed) return;          // shown inside another site's page: boot.js has said so already
  d = d || {};
  const tabs = ['home', 'log', 'prog', 'plan'];
  S.tab = tabs.includes(d.tab) ? d.tab : (tabs.includes(lsGet('nb-tab')) ? lsGet('nb-tab') : 'home');
  S.pv = lsGet('nb-pv') === 'e' ? 'e' : 'b';
  if (d.active && Array.isArray(d.active.ex)) S.active = d.active;
  S.sel = typeof d.sel === 'string' ? d.sel : null; S.pex = typeof d.pex === 'string' ? d.pex : null; S.pm = d.pm === 'w' ? 'w' : 'e'; S.woWanted = !!d.wo;
  S.peOpen = typeof d.peOpen === 'string' ? d.peOpen : null; S.edWanted = typeof d.edDay === 'number' ? d.edDay : null;
  renderMain();
  if (S.active && S.woWanted) openWorkout();
  initStore();
}
if (!inClaude && !window.upFramed && 'serviceWorker' in navigator && document.querySelector('link[rel="manifest"]') && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) {
  addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => setTimeout(() => {
      const net = navigator.connection; if (!r.active || (net && net.saveData)) return;
      const l = new Set(); ((S.plan && S.plan.days) || []).forEach(d => d.ex.forEach(x => { const k = IMG[x.e]; if (k) l.add(`ek${k}a.svg`).add(`ek${k}b.svg`); }));
      r.active.postMessage({ t: 'pics', all: SOLO, l: [...l] });
    }, 3000)).catch(() => {});
  });
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* ignore */ }
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ tab: S.tab, active: S.active, sel: S.sel, pex: S.pex, pm: S.pm, wo: !WO.hidden, peOpen: S.peOpen, edDay: ED.hidden ? null : S.edDay }));
if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
