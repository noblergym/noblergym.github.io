(function () {
'use strict';

var TIKTOK_ID = typeof window.TIKTOK_ID === 'string' ? window.TIKTOK_ID : '';

var SITE = (location.host && !/^(localhost|127\.|\[::1\])/.test(location.host)) ? location.host : 'noblergym.github.io';
var KR = '"Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", "Noto Sans CJK KR", "Malgun Gothic", sans-serif';
var NUM = 'Anton, Impact, "Arial Narrow", "Noto Sans CJK KR", sans-serif';
var RED = '#ff2b2b';

var STD = {
m: {
bw: [50,55,60,65,70,75,80,85,90,95,100,105,110,115,120,125,130,135,140],
sq: [[36,55,78,106,137],[43,63,88,118,150],[49,71,98,129,162],[56,79,107,139,174],[62,86,116,149,185],[69,94,124,159,196],[75,101,132,168,206],[81,108,140,177,216],[87,115,148,186,226],[93,121,156,194,235],[98,128,163,203,244],[104,134,170,211,253],[109,140,177,218,261],[115,147,184,226,270],[120,152,191,233,278],[125,158,197,240,285],[130,164,203,247,293],[135,169,209,254,300],[140,175,215,261,307]],
bp: [[27,41,58,78,101],[32,47,65,87,110],[37,53,72,95,119],[42,59,79,102,128],[47,64,85,110,136],[51,70,92,117,144],[56,75,98,124,151],[60,80,104,130,158],[65,85,109,137,165],[69,90,115,143,172],[73,95,120,149,179],[77,99,125,155,185],[81,104,131,160,191],[85,108,135,166,197],[89,113,140,171,203],[93,117,145,176,209],[97,121,150,181,214],[100,125,154,186,220],[104,129,158,191,225]],
dl: [[46,68,96,129,164],[54,77,107,141,178],[61,86,117,153,191],[68,95,127,164,204],[75,103,137,175,216],[82,111,146,186,228],[89,119,155,196,239],[96,127,164,205,250],[102,134,172,215,260],[108,141,180,224,270],[114,148,188,232,279],[120,155,195,241,289],[126,161,203,249,298],[132,168,210,257,306],[137,174,217,265,315],[143,180,224,272,323],[148,186,231,280,331],[153,192,237,287,339],[159,198,243,294,346]],
lo: 40, hi: 160
},
f: {
bw: [40,45,50,55,60,65,70,75,80,85,90,95,100,105,110,115,120],
sq: [[19,34,53,76,102],[23,38,58,82,110],[26,42,63,88,116],[29,46,68,94,123],[32,49,72,99,129],[35,53,76,104,134],[37,56,80,109,140],[40,59,84,113,145],[42,62,88,117,149],[45,65,91,121,154],[47,68,94,125,158],[49,71,98,129,162],[52,74,101,132,166],[54,76,104,136,170],[56,79,107,139,174],[58,81,109,142,177],[60,83,112,145,181]],
bp: [[10,19,33,49,68],[12,22,36,54,74],[14,25,40,58,79],[17,28,44,62,84],[19,31,47,66,88],[21,33,50,70,92],[22,36,53,74,96],[24,38,56,77,100],[26,40,59,80,104],[28,43,61,83,107],[30,45,64,86,111],[31,47,66,89,114],[33,49,69,92,117],[35,51,71,94,120],[36,53,73,97,123],[38,54,75,99,126],[39,56,77,102,128]],
dl: [[26,43,65,92,121],[30,48,71,99,129],[34,52,76,105,136],[37,56,81,111,143],[40,60,86,116,149],[43,64,90,121,155],[46,68,95,126,160],[49,71,99,131,166],[52,74,102,135,170],[54,77,106,139,175],[57,80,109,143,180],[59,83,113,147,184],[61,86,116,151,188],[64,89,119,154,192],[66,91,122,158,196],[68,94,125,161,200],[70,96,128,164,203]],
lo: 35, hi: 140
}
};
['m','f'].forEach(function (s) {
var S = STD[s];
S.tot = S.sq.map(function (r, i) { return r.map(function (v, k) { return v + S.bp[i][k] + S.dl[i][k]; }); });
});

var TIERS = [
{kr:'아이언',   en:'IRON',       c1:'#b5b5b5', c2:'#3b3b3b', line:'바벨이랑 친해지는 중'},
{kr:'브론즈',   en:'BRONZE',     c1:'#e6a670', c2:'#6b3a1c', line:'기본기 쌓는 중'},
{kr:'실버',     en:'SILVER',     c1:'#f1f3f6', c2:'#7b818a', line:'꾸준함이 보이기 시작'},
{kr:'골드',     en:'GOLD',       c1:'#ffe08a', c2:'#b07a12', line:'운동하는 사람 절반은 넘었다'},
{kr:'플래티넘', en:'PLATINUM',   c1:'#9ff5e6', c2:'#1f8a7c', line:'헬스장에서 눈에 띄는 급'},
{kr:'다이아',   en:'DIAMOND',    c1:'#a8dbff', c2:'#2563c9', line:'운동하는 사람 상위 20% 안'},
{kr:'마스터',   en:'MASTER',     c1:'#e0b3ff', c2:'#6a2bb8', line:'몇 년을 갈아 넣은 급'},
{kr:'챌린저',   en:'CHALLENGER', c1:'#ff7070', c2:'#8a0000', line:'상위 5%. 괴물.'}
];
var BOUNDS = [5, 20, 50, 65, 80, 87.5, 95];   // 이 백분위(%)부터 다음 등급
var ANCH = [0, 5, 20, 50, 80, 95];
var LIFT_NAME = {sq:'스쿼트', bp:'벤치프레스', dl:'데드리프트', etc:'기타 종목'};
var LIFT_SHORT = {sq:'스쿼트', bp:'벤치', dl:'데드'};

function thrAt(sex, key, bw) {
var S = STD[sex], xs = S.bw, rows = S[key];
var b = Math.min(S.hi, Math.max(S.lo, bw));
var i = 0;
while (i < xs.length - 2 && b > xs[i + 1]) i++;
var f = (b - xs[i]) / (xs[i + 1] - xs[i]);
return rows[i].map(function (v, k) { return Math.max(1, v + (rows[i + 1][k] - v) * f); });
}
function pctOf(t, th) {
if (t <= 0) return 0;
if (t >= th[4]) return 95 + 4.5 * (1 - Math.exp(-(t - th[4]) / (th[4] - th[3])));
var xs = [0].concat(th);
for (var i = 0; i < 5; i++) {
if (t < xs[i + 1]) return ANCH[i] + (ANCH[i + 1] - ANCH[i]) * (t - xs[i]) / (xs[i + 1] - xs[i]);
}
return 95;
}
function kgOf(p, th) {
var xs = [0].concat(th);
for (var i = 0; i < 5; i++) {
if (p <= ANCH[i + 1]) return xs[i] + (xs[i + 1] - xs[i]) * (p - ANCH[i]) / (ANCH[i + 1] - ANCH[i]);
}
return th[4] - (th[4] - th[3]) * Math.log(1 - (p - 95) / 4.5);
}
function tierOf(p) { var k = 0; while (k < BOUNDS.length && p >= BOUNDS[k]) k++; return k; }
function topTxt(p) { var top = 100 - p; return top < 1 ? '상위 1% 이내' : '상위 ' + Math.round(top) + '%'; }

// 1RM 추정: 7개 공식 평균 (Epley, Brzycki, Lander, Lombardi, Mayhew, O'Conner, Wathan)
function oneRM(w, r) {
if (r <= 1) return w;
var f = [w * (1 + r / 30), w * 36 / (37 - r), 100 * w / (101.3 - 2.67123 * r), w * Math.pow(r, 0.1),
100 * w / (52.2 + 41.9 * Math.exp(-0.055 * r)), w * (1 + 0.025 * r), 100 * w / (48.8 + 53.8 * Math.exp(-0.075 * r))];
return f.reduce(function (a, b) { return a + b; }, 0) / f.length;
}

// 몸 변화 모델 (계산 기준은 README 참고)
var BPROT = {p16: 1, p12: 0.92, p08: 0.82, p00: 0.7};
function musclePot(t, sex) {
var r = t < 12 ? 0.010 : t < 24 ? 0.005 : t < 48 ? 0.0025 : 0.0015;
return sex === 'f' ? r * 0.5 : r;
}
function simBulk(w0, tgt, t0, spd, sex, pf) {
var w = w0, m = 0, mus = 0, pts = [[0, 0]], mpts = [[0, 0]];
while (m < 240) {
var dw = w * spd, pot = w * musclePot(t0 + m, sex) * pf, last = w + dw >= tgt, f = last ? (tgt - w) / dw : 1;
mus += pot * (1 - Math.exp(-dw / pot)) * f;
w = last ? tgt : w + dw; m += f;
pts.push([m, w - w0]); mpts.push([m, mus]);
if (last) return {months: m, muscle: mus, pts: pts, mpts: mpts};
}
return {months: Infinity, muscle: mus, pts: pts, mpts: mpts};
}
var BLOSS = {p16: 0.6, p12: 0.8, p08: 1, p00: 1.2};
var CSPEED = {'0.5': 0.8, '0.75': 1, '1': 1.25};
function leanShare(o) {
var s = 0.25 * (o.gym ? 0.5 : 1) * BLOSS[o.prot] * CSPEED[o.spd];
if (o.bf !== null) {
if (o.bf < (o.sex === 'f' ? 20 : 12)) s *= 1.5;
else if (o.bf > (o.sex === 'f' ? 33 : 25)) s *= 0.7;
}
return Math.max(0.03, Math.min(0.45, s));
}
function simCut(w0, tgt, rate, share) {
var w = w0, k = 0, pts = [[0, 0]], fpts = [[0, 0]];
while (k < 1040) {
var nw = w - Math.min(w * rate, 1);
if (nw <= tgt) { var mo = (k + (w - tgt) / (w - nw)) / 4.345; pts.push([mo, w0 - tgt]); fpts.push([mo, (w0 - tgt) * (1 - share)]); return {months: mo, pts: pts, fpts: fpts}; }
w = nw; k++; pts.push([k / 4.345, w0 - w]); fpts.push([k / 4.345, (w0 - w) * (1 - share)]);
}
return {months: Infinity, pts: pts, fpts: fpts};
}

// David Laid 모델 (계산 기준은 README 참고)
var LAID = {ffmi: 22, bf: 10};
var LSC = {
n: {C: 23, k: 0.5, cap: [1.25, 0.75, 0.375], P: [0.7, 1.0]},
f: {C: 25, k: 0.7, cap: [1.5, 1.0, 0.5], P: [0.5, 0.8]}
};
var LF = {
lrir: {'0': 1, '2': 0.95, '4': 0.82, '6': 0.65},
lplace: {gym: 1, home: 0.93, bw: 0.82},
lcons: {'0': 1, '1': 0.92, '3': 0.78, '5': 0.62},
lprot: {p16: 1, p12: 0.92, p08: 0.82, p00: 0.7},
lsleep: {'4': 0.72, '5': 0.82, '6': 0.92, '7': 1, '8': 1},
lfood: {lot: 1, good: 1, little: 0.85, same: 0.7, low: 0.5}
};
var LFAT = {lot: 1.5, good: 1, little: 0.75, same: 0.5, low: 0.3};
var LKEYS = ['lfreq', 'ltime', 'lrir', 'lplace', 'lcons', 'lprot', 'lsleep', 'lfood'];
function lAgeMul(a) { return a < 16 ? 0.85 : a < 30 ? 1 : a < 40 ? 0.93 : a < 50 ? 0.85 : a < 60 ? 0.75 : 0.65; }
function lVolRaw(H) { return 0.25 + 0.75 * (1 - Math.exp(-H / 2)); }
function lVol(freq, hrs) { return Math.min(1, lVolRaw(freq * hrs) / lVolRaw(4.5)); }
function lMul(hab, age) {
var m = lAgeMul(age) * lVol(Number(hab.lfreq), Number(hab.ltime));
for (var k in LF) m *= LF[k][hab[k]];
if (age < 18 && hab.lsleep === '7') m *= 0.96;
return m;
}
function lBest(age) { return {lfreq: '5', ltime: '1.25', lrir: '0', lplace: 'gym', lcons: '0', lprot: 'p16', lsleep: age < 18 ? '8' : '7', lfood: 'good'}; }
function lCutRate(bf, age) {
var r = bf >= 0.25 ? 0.010 : bf >= 0.20 ? 0.008 : bf >= 0.15 ? 0.007 : bf >= 0.12 ? 0.006 : 0.005;
return age < 18 ? Math.min(r, 0.006) : r;
}
function laidLean(hcm) { var h = hcm / 100; return (LAID.ffmi - 6.1 * (1.8 - h)) * h * h; }
function ffmiOf(w, bf, hcm) { var h = hcm / 100; return w * (1 - bf / 100) / (h * h) + 6.1 * (1.8 - h); }
function simLaid(o, sc) {
var h = o.h / 100, LT = laidLean(o.h), LC = (sc.C - 6.1 * (1.8 - h)) * h * h;
var L = o.w * (1 - o.bf / 100), F = o.w * o.bf / 100, t = o.tm, wk = 0, ph = F / (L + F) > 0.18 ? 'cut' : 'bulk';
while (wk < 1560) {
var W = L + F, bf = F / W;
if (L >= LT - 1e-6) { if (bf <= 0.1 + 1e-6) return wk / 4.345; ph = 'fin'; }
else if (ph === 'bulk' && bf > 0.18) ph = 'cut';
else if (ph === 'cut' && bf <= 0.14) ph = 'bulk';
var cap = W * (t < 12 ? sc.cap[0] : t < 24 ? sc.cap[1] : sc.cap[2]) / 100 * 12 / 52;
var g = Math.min(cap, sc.k / 52 * Math.max(0, LC - L)) * o.mul;
if (ph === 'bulk') { g = Math.min(g, LT - L); L += g; F += g * (t < 12 ? sc.P[0] : sc.P[1]) * o.pm; }
else {
if (ph === 'cut') L += Math.min(g * (t < 12 ? 0.4 : t < 24 ? 0.2 : 0), Math.max(0, LT - L));
F = Math.max(F - Math.min(W * lCutRate(bf, o.age), 1), ph === 'fin' ? L / 9 : 0);
}
t += 12 / 52; wk++;
}
return Infinity;
}
function laidSync(ffmi, bf) {
var m = Math.max(0, Math.min(1, (ffmi - 16) / (LAID.ffmi - 16))), l = Math.max(0, Math.min(1, (25 - bf) / 15));
return Math.round(100 * m * (0.7 + 0.3 * l));
}
var SYNC_LV = [[100, '레이드 급 달성'], [90, '레이드 직전'], [75, '거의 다 왔어'], [50, '절반 넘었어'], [30, '틀 잡는 중'], [0, '이제 시작']];
function syncLv(s) { for (var i = 0; i < SYNC_LV.length; i++) if (s >= SYNC_LV[i][0]) return SYNC_LV[i][1]; return SYNC_LV[SYNC_LV.length - 1][1]; }

function $(s) { return document.querySelector(s); }
function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
function fmt(n) { var r = Math.round(n * 10) / 10; return (r % 1 === 0) ? String(r) : r.toFixed(1); }
function num(id) { var v = $('#' + id).value.trim().replace(',', '.'); return v === '' ? NaN : Number(v); }
function getSel(name) { var b = document.querySelector('[data-name="' + name + '"] [aria-checked="true"]'); return b ? b.dataset.v : null; }
function setSel(name, v) {
$$('[data-name="' + name + '"] button').forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.v === v)); });
if (name === 'mode') {
var cut = v === 'cut';
$('#b-bulk').hidden = cut;
$('#b-cut').hidden = !cut;
}
}
function durTxt(m) {
if (!isFinite(m)) return {n: '20', u: '년+', txt: '20년 이상'};
if (m < 24) { var n = Math.max(1, Math.round(m)); return {n: String(n), u: '개월', txt: n + '개월'}; }
var y = Math.floor(m / 12), mm = Math.round(m - y * 12);
if (mm === 12) { y++; mm = 0; }
return {n: (m / 12).toFixed(1).replace(/\.0$/, ''), u: '년', txt: y + '년' + (mm ? ' ' + mm + '개월' : '')};
}
function shortDur(m) { return m < 24 ? Math.round(m) + '개월' : (m / 12).toFixed(1).replace(/\.0$/, '') + '년'; }
function dateAfter(m) { var d = new Date(); d.setMonth(d.getMonth() + Math.round(m)); return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월쯤'; }
function fail(errEl, msg, focusId) {
errEl.textContent = msg;
if (focusId) { var el = $('#' + focusId); el.focus(); el.closest('.inp').classList.remove('flash'); void el.offsetWidth; el.closest('.inp').classList.add('flash'); }
return null;
}
var toastTimer;
function toast(msg) { var t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('on'); }, 1800); }
function countUp(el, to, dec) {
var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduce) { el.textContent = dec ? to.toFixed(dec) : fmt(to); return; }
var t0 = performance.now(), dur = 750;
(function step(now) {
var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
var v = to * e;
el.textContent = k < 1 ? (dec ? v.toFixed(dec) : String(Math.round(v))) : (dec ? to.toFixed(dec) : fmt(to));
if (k < 1) requestAnimationFrame(step);
})(t0);
}
function hiDPI(canvas, w, h) {
var dpr = Math.min(3, window.devicePixelRatio || 1);
canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
var ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return ctx;
}
function settle(res) {
if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
setTimeout(function () { res.scrollIntoView({behavior: 'smooth', block: 'start'}); }, 60);
}

var store = {
get: function () { try { return JSON.parse(localStorage.getItem('nobler-calc') || '{}'); } catch (e) { return {}; } },
set: function (o) { try { localStorage.setItem('nobler-calc', JSON.stringify(o)); } catch (e) {} }
};
function persist() {
var o = {};
$$('[data-keep]').forEach(function (el) { o[el.id] = el.value; });
$$('[data-name]').forEach(function (g) { o['g-' + g.dataset.name] = getSel(g.dataset.name); });
store.set(o);
}
function restore() {
var o = store.get();
$$('[data-keep]').forEach(function (el) { if (o[el.id]) el.value = o[el.id]; });
$$('[data-name]').forEach(function (g) { var v = o['g-' + g.dataset.name]; if (v) setSel(g.dataset.name, v); });
}

function hexPath(ctx, cx, cy, r) {
ctx.beginPath();
for (var k = 0; k < 6; k++) {
var a = Math.PI / 180 * (60 * k - 90), x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
}
ctx.closePath();
}
function drawBadge(ctx, cx, cy, R, ti) {
var T = TIERS[ti];
ctx.save();
if (ti >= 5) { // 날개
[-1, 1].forEach(function (s) {
ctx.beginPath();
ctx.moveTo(cx + s * R * 0.70, cy - R * 0.42);
ctx.lineTo(cx + s * R * 1.58, cy - R * 0.80);
ctx.lineTo(cx + s * R * 1.28, cy - R * 0.12);
ctx.lineTo(cx + s * R * 1.52, cy + R * 0.02);
ctx.lineTo(cx + s * R * 0.80, cy + R * 0.48);
ctx.closePath();
var g = ctx.createLinearGradient(cx, cy - R, cx + s * R * 1.5, cy + R * 0.5);
g.addColorStop(0, T.c1); g.addColorStop(1, T.c2);
ctx.globalAlpha = 0.9; ctx.fillStyle = g; ctx.fill(); ctx.globalAlpha = 1;
});
}
if (ti === 7) { // 왕관
ctx.beginPath();
ctx.moveTo(cx - R * 0.46, cy - R * 0.98); ctx.lineTo(cx - R * 0.50, cy - R * 1.36); ctx.lineTo(cx - R * 0.22, cy - R * 1.16);
ctx.lineTo(cx, cy - R * 1.46); ctx.lineTo(cx + R * 0.22, cy - R * 1.16); ctx.lineTo(cx + R * 0.50, cy - R * 1.36);
ctx.lineTo(cx + R * 0.46, cy - R * 0.98); ctx.closePath();
var cg = ctx.createLinearGradient(cx, cy - R * 1.46, cx, cy - R);
cg.addColorStop(0, '#fff2b8'); cg.addColorStop(1, '#d99a12');
ctx.fillStyle = cg; ctx.fill();
}
ctx.shadowColor = T.c1; ctx.shadowBlur = R * 0.35;
hexPath(ctx, cx, cy, R);
var g2 = ctx.createLinearGradient(cx, cy - R, cx, cy + R);
g2.addColorStop(0, T.c1); g2.addColorStop(1, T.c2);
ctx.fillStyle = g2; ctx.fill();
ctx.shadowBlur = 0;
hexPath(ctx, cx, cy, R * 0.80); ctx.fillStyle = '#0d0d0d'; ctx.fill();
hexPath(ctx, cx, cy, R * 0.71); ctx.lineWidth = Math.max(1, R * 0.025); ctx.strokeStyle = T.c1; ctx.globalAlpha = 0.35; ctx.stroke(); ctx.globalAlpha = 1;
ctx.font = Math.round(R * 0.92) + 'px ' + NUM; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
var lg = ctx.createLinearGradient(cx, cy - R * 0.5, cx, cy + R * 0.5);
lg.addColorStop(0, T.c1); lg.addColorStop(1, T.c2);
ctx.fillStyle = lg; ctx.fillText(T.en[0], cx, cy + R * 0.04);
ctx.restore();
}
function drawChart(ctx, X, Y, W, H, o) {
var all = [];
o.series.forEach(function (s) { all = all.concat(s.pts); });
var tMax = Math.max.apply(null, all.map(function (p) { return p[0]; })) || 1;
var lo = Math.min.apply(null, all.map(function (p) { return p[1]; }));
var hi = Math.max.apply(null, all.map(function (p) { return p[1]; }));
var pad = Math.max(1, (hi - lo) * 0.15); lo -= pad; hi += pad; if (o.floor !== undefined) lo = Math.max(lo, o.floor);
var fs = o.fs, L = X + fs * 2.6, R = X + W - fs * 0.6, T = Y + fs * 0.6, B = Y + H - fs * 1.7;
function sx(t) { return L + (R - L) * t / tMax; }
function sy(w) { return B - (B - T) * (w - lo) / (hi - lo); }
ctx.save();
ctx.font = '600 ' + fs + 'px ' + KR; ctx.fillStyle = '#6d6d6d';
ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = Math.max(1, fs / 14);
for (var i = 0; i <= 3; i++) {
var w = lo + (hi - lo) * i / 3, y = sy(w);
ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(R, y); ctx.stroke();
ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(Math.round(w), L - fs * 0.45, y);
}
ctx.textBaseline = 'top';
ctx.textAlign = 'left'; ctx.fillText('지금', L, B + fs * 0.5);
ctx.textAlign = 'center'; ctx.fillText(shortDur(tMax / 2), (L + R) / 2, B + fs * 0.5);
ctx.textAlign = 'right'; ctx.fillText(shortDur(tMax), R, B + fs * 0.5);
o.series.forEach(function (s) {
ctx.beginPath();
s.pts.forEach(function (p, j) { var x = sx(p[0]), y = sy(p[1]); if (j) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
ctx.setLineDash(s.dash || []); ctx.strokeStyle = s.color; ctx.lineWidth = s.width; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
if (s.glow) { ctx.shadowColor = s.color; ctx.shadowBlur = s.width * 3; }
ctx.stroke(); ctx.shadowBlur = 0; ctx.setLineDash([]);
var e = s.pts[s.pts.length - 1];
ctx.beginPath(); ctx.arc(sx(e[0]), sy(e[1]), s.width * 1.7, 0, Math.PI * 2); ctx.fillStyle = s.color; ctx.fill();
});
var s0 = o.series[0].pts[0];
ctx.beginPath(); ctx.arc(sx(s0[0]), sy(s0[1]), o.series[0].width * 1.5, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
ctx.restore();
}

var lastTotal = null;
var TEEN = {14:1.23, 15:1.18, 16:1.13, 17:1.08, 18:1.06, 19:1.04, 20:1.03, 21:1.02, 22:1.01};
var MAST = [1, 1.01, 1.02, 1.031, 1.043, 1.055, 1.068, 1.082, 1.097, 1.113, 1.13, 1.147, 1.165, 1.184, 1.204, 1.225, 1.246, 1.268, 1.291, 1.315,
1.34, 1.366, 1.393, 1.421, 1.45, 1.48, 1.511, 1.543, 1.576, 1.61, 1.645, 1.681, 1.718, 1.756, 1.795, 1.835, 1.876, 1.918, 1.961, 2.005, 2.05];
function ageCoef(a) {
if (!(a > 0)) return 1;
a = Math.round(a);
if (a < 14) return Math.min(1.4, 1.23 + 0.05 * (14 - a));
if (TEEN[a]) return TEEN[a];
if (a <= 40) return 1;
return MAST[Math.min(80, a) - 40];
}
function expPct(m) { return 5 + 85 * (1 - Math.exp(-m / 30)); } // 평범하게 m개월 운동한 사람의 예상 백분위
var SQ_DEPTH = {full: 1, par: 1, half: 0.86}; // 하프 스쿼트는 패러렐보다 약 14% 더 들림
function optCount() {
var n = 0;
['t-age', 't-h', 't-bf'].forEach(function (id) { if ($('#' + id).value.trim() !== '') n++; });
if (getSel('texp')) n++;
if (getSel('sqd')) n++;
return n;
}
function updAcc() {
var n = optCount(), L = ['기본', '조금 정확', '정확', '꽤 정확', '매우 정확', '최대'];
$('#t-acc').innerHTML = '정확도 <i>' + '●'.repeat(n + 1) + '<span style="color:#333">' + '●'.repeat(5 - n) + '</span></i> ' + L[n];
}

function calcTotal() {
var err = $('#t-err'); err.textContent = '';
var sex = getSel('sex'), bw = num('t-bw'), sq = num('t-sq'), bp = num('t-bp'), dl = num('t-dl');
if (!(bw >= 30 && bw <= 200)) return fail(err, '체중을 30~200kg 사이로 적어줘.', 't-bw');
var chk = [[sq, 't-sq', '스쿼트'], [bp, 't-bp', '벤치'], [dl, 't-dl', '데드']];
for (var i = 0; i < 3; i++) if (!(chk[i][0] > 0 && chk[i][0] <= 500)) return fail(err, chk[i][2] + ' 무게를 적어줘. (1~500kg)', chk[i][1]);
var rchk = [['t-sqr', '스쿼트'], ['t-bpr', '벤치'], ['t-dlr', '데드']], rp = [], anyR = false;
for (i = 0; i < 3; i++) {
var rv = num(rchk[i][0]); if (isNaN(rv)) rv = 1;
if (!(Number.isInteger(rv) && rv >= 1 && rv <= 15)) return fail(err, rchk[i][1] + ' 횟수는 1~15회로 적어줘. 비우면 1회(1RM)로 계산해.', rchk[i][0]);
rp.push(rv); if (rv > 1) anyR = true;
}
var sqd = getSel('sqd');
sq = Math.round(oneRM(sq, rp[0]) * (SQ_DEPTH[sqd] || 1) * 2) / 2; bp = Math.round(oneRM(bp, rp[1]) * 2) / 2; dl = Math.round(oneRM(dl, rp[2]) * 2) / 2;
var age = num('t-age'), ht = num('t-h'), bf = num('t-bf'), exp = getSel('texp');
if (!isNaN(age) && !(age >= 10 && age <= 90)) return fail(err, '나이는 10~90세 사이로 적어줘. 모르면 비워도 돼.', 't-age');
if (!isNaN(ht) && !(ht >= 120 && ht <= 230)) return fail(err, '키는 120~230cm 사이로 적어줘. 모르면 비워도 돼.', 't-h');
if (!isNaN(bf) && !(bf >= 3 && bf <= 60)) return fail(err, '체지방률은 3~60% 사이로 적어줘. 모르면 비워도 돼.', 't-bf');
var ac = ageCoef(age), ref = sex === 'm' ? 15 : 25, useBf = null, bfEst = false;
if (!isNaN(bf)) useBf = bf;
else if (!isNaN(ht)) {
var bmi = bw / Math.pow(ht / 100, 2), a2 = isNaN(age) ? 25 : Math.max(18, age);
var est = 1.2 * bmi + 0.23 * a2 - (sex === 'm' ? 10.8 : 0) - 5.4;
useBf = (Math.max(5, Math.min(50, est)) + ref) / 2; bfEst = true;
}
var effBw = bw;
if (useBf !== null) effBw = Math.max(bw * 0.8, Math.min(bw * 1.12, bw * (1 - useBf / 100) / (1 - ref / 100)));
var total = sq + bp + dl, th = thrAt(sex, 'tot', effBw), p = pctOf(total * ac, th), ti = tierOf(p);
var rawP = pctOf(total, thrAt(sex, 'tot', bw));
var lifts = [['sq', sq], ['bp', bp], ['dl', dl]].map(function (a) {
var pp = pctOf(a[1] * ac, thrAt(sex, a[0], effBw)); return {k: a[0], v: a[1], p: pp, ti: tierOf(pp)};
});
var adj = [];
if (ac !== 1) adj.push(Math.round(age) + '세 기준 (×' + ac.toFixed(2) + ')');
if (!isNaN(bf)) adj.push('체지방 ' + fmt(bf) + '% 반영');
else if (bfEst) adj.push('키로 체지방 추정 반영');
if (anyR) adj.push('횟수로 1RM 추정');
if (sqd === 'half') adj.push('하프 스쿼트 보정 ×0.86');
var ffmi = null;
if (!isNaN(ht) && !isNaN(bf)) { var hm = ht / 100; ffmi = bw * (1 - bf / 100) / (hm * hm) + 6.1 * (1.8 - hm); }
var expV = null;
if (exp) { var dlt = p - expPct(Number(exp)); expV = {name: document.querySelector('[data-name="texp"] [aria-checked="true"]').textContent, txt: dlt >= 12 ? '빠른 편' : dlt <= -12 ? '느린 편' : '평균'}; }
var ps = lifts.map(function (l) { return l.p; }), weak = null;
if (Math.max.apply(null, ps) - Math.min.apply(null, ps) >= 8) weak = lifts.reduce(function (a, b) { return b.p < a.p ? b : a; }).k;
var next = null;
if (ti < TIERS.length - 1) {
var lo = ti === 0 ? 0 : kgOf(BOUNDS[ti - 1], th) / ac, hi = kgOf(BOUNDS[ti], th) / ac;
next = {ti: ti + 1, need: Math.max(1, Math.ceil(hi - total)), frac: Math.max(0, Math.min(1, (total - lo) / (hi - lo)))};
}
var step = sex === 'm' ? 100 : 50, start = sex === 'm' ? 300 : 150;
var mile = Math.max(start, Math.floor(total / step) * step + step);
var club = sex === 'm' ? (total >= 500 ? 500 : 0) : (total >= 300 ? 300 : 0);
lastTotal = {sex: sex, bw: bw, total: total, p: p, ti: ti, lifts: lifts, weak: weak, next: next, mile: mile, club: club, ratio: total / bw,
adj: adj, rawP: rawP, ffmi: ffmi, expV: expV, nOpt: optCount()};
renderTotal(lastTotal); persist();
}
function adjHtml(d) {
var chips = d.adj.slice();
if (d.ffmi !== null) chips.push('근육량 지수 FFMI ' + d.ffmi.toFixed(1) + ' / 25');
if (d.expV) chips.push('경력(' + d.expV.name + ') 대비 ' + d.expV.txt);
var h = chips.length ? '<div class="adj">' + chips.map(function (c) { return '<span>' + c + '</span>'; }).join('') + '</div>' : '';
if (d.adj.length && Math.round(100 - d.rawP) !== Math.round(100 - d.p)) h += '<p class="adjn">보정 전에는 <b>' + topTxt(d.rawP) + '</b> · ' + TIERS[tierOf(d.rawP)].kr + '</p>';
if (d.nOpt < 5) h += '<p class="adjn">나이·키·체지방률·경력·스쿼트 깊이를 적으면 더 정확하게 나와. <a href="#total" data-opt-go>적으러 가기</a></p>';
return h;
}
function renderTotal(d) {
var T = TIERS[d.ti], res = $('#t-res');
res.style.setProperty('--tc', T.c1);
var liftHtml = d.lifts.map(function (l) {
var t = TIERS[l.ti];
return '<div class="lift' + (d.weak === l.k ? ' weak' : '') + '">' + (d.weak === l.k ? '<span class="wk">약점</span>' : '') +
'<div class="l">' + LIFT_SHORT[l.k] + '</div><div class="v">' + fmt(l.v) + '</div><div class="t" style="color:' + t.c1 + '">' + t.kr + '</div></div>';
}).join('');
var nextHtml = d.next
? '<div class="row"><span>다음 등급 <b>' + TIERS[d.next.ti].kr + '</b>까지</span><span class="r">+' + d.next.need + 'kg</span></div><div class="bar"><i data-w="' + (d.next.frac * 100).toFixed(1) + '"></i></div>'
: '<div class="row"><span><b>최고 등급</b> 달성</span><span class="r">MAX</span></div><div class="bar"><i data-w="100"></i></div>';
res.innerHTML =
'<div class="rhead"><canvas id="t-badge" aria-hidden="true"></canvas><div>' +
'<div class="ten">' + T.en + '</div><div class="tkr">' + T.kr + '</div>' +
'<span class="pill">' + topTxt(d.p) + '</span>' + (d.club ? '<span class="club">3대 ' + d.club + ' 클럽</span>' : '') +
'<div class="dim" style="font-size:11px;font-weight:700;margin-top:4px">' + (d.adj.length ? '운동하는 사람 기준 · 보정 반영' : '운동하는 사람 기준') + '</div>' +
'</div></div>' +
'<div class="big"><span class="n" id="t-num">0</span><span class="u">KG</span></div>' +
'<div class="cap">3대 합계 · 체중 ' + fmt(d.bw) + 'kg의 ' + d.ratio.toFixed(1) + '배</div>' +
adjHtml(d) +
'<div class="lifts">' + liftHtml + '</div>' +
'<div class="next">' + nextHtml + '</div>' +
'<div class="mile"><span>3대 ' + d.mile + '까지</span><b>' + fmt(d.mile - d.total) + 'KG</b></div>' +
'<p class="quote">“' + T.line + '”</p>' +
'<div class="actions"><button type="button" class="btn save" data-card="total">결과 카드 저장</button><button type="button" class="btn ghost" data-copy>링크 복사</button></div>';
res.hidden = false;
res.style.animation = 'none'; void res.offsetWidth; res.style.animation = '';
var bctx = hiDPI($('#t-badge'), 108, 108);
drawBadge(bctx, 54, d.ti >= 5 ? 58 : 54, d.ti >= 5 ? 31 : d.ti === 7 ? 31 : 42, d.ti);
countUp($('#t-num'), d.total, 0);
requestAnimationFrame(function () { requestAnimationFrame(function () { $$('#t-res .bar i').forEach(function (i) { i.style.width = i.dataset.w + '%'; }); }); });
settle(res);
}

var lastOne = null;
var PCT_ROWS = [[95, '약 2회', '근력'], [90, '약 4회', '근력'], [85, '약 6회', '근력'], [80, '약 8회', '근비대'], [75, '약 10회', '근비대'], [70, '약 11~12회', '근비대'], [65, '약 15회', '근지구력']];
function calcOne() {
var err = $('#o-err'); err.textContent = '';
var w = num('o-w'), r = num('o-r'), lift = getSel('lift');
if (!(w > 0 && w <= 500)) return fail(err, '든 무게를 적어줘. (1~500kg)', 'o-w');
if (!(Number.isInteger(r) && r >= 1 && r <= 15)) return fail(err, '횟수는 1~15회 사이로 적어줘. 그 이상은 계산이 부정확해져.', 'o-r');
var rir = Number(getSel('rir') || 0), rm = oneRM(w, r + rir), rmR = Math.round(rm);
var rows = PCT_ROWS.map(function (a) { return {pc: a[0], kg: Math.round(rm * a[0] / 100 / 2.5) * 2.5, reps: a[1], goal: a[2]}; });
lastOne = {lift: lift, w: w, r: r, rir: rir, rm: rmR, rows: rows};
renderOne(lastOne); persist();
}
function renderOne(d) {
var res = $('#o-res');
res.style.setProperty('--tc', RED);
var rowsHtml = d.rows.map(function (x) {
return '<div class="pr"><span class="pp">' + x.pc + '%</span><span class="pk">' + fmt(x.kg) + '<small>KG</small></span><span class="pd">' + x.reps + ' · ' + x.goal + '</span></div>';
}).join('');
var canFill = d.lift !== 'etc';
res.innerHTML =
'<div class="ten" style="color:var(--red)">ONE REP MAX</div><div class="tkr">' + LIFT_NAME[d.lift] + '</div>' +
'<div class="big"><span class="n" id="o-num">0</span><span class="u">KG</span></div>' +
'<div class="cap">' + fmt(d.w) + 'kg × ' + d.r + '회' + (d.rir ? ' · ' + (d.rir >= 4 ? '4개 이상' : d.rir + '개') + ' 남김으로' : '로') + ' 계산한 최대 1회 무게</div>' +
'<div class="ptable">' + rowsHtml + '</div>' +
(d.r + d.rir > 10 ? '<p class="note">횟수가 10회를 넘으면 오차가 커져. 조금 더 무겁게 10회 이하로 재면 더 정확해.</p>' : '') +
(d.lift === 'dl' ? '<p class="note">데드리프트는 공식이 실제 1RM보다 조금 낮게 나오는 편이야.</p>' : '') +
'<p class="note">최대 무게는 직접 들지 말고 여기서 계산해. 진짜 도전은 보조자 있을 때만.</p>' +
'<div class="actions"><button type="button" class="btn save" data-card="one">결과 카드 저장</button>' +
(canFill ? '<button type="button" class="btn ghost" data-fill>3대에 넣기</button>' : '<button type="button" class="btn ghost" data-copy>링크 복사</button>') + '</div>';
res.hidden = false;
res.style.animation = 'none'; void res.offsetWidth; res.style.animation = '';
countUp($('#o-num'), d.rm, d.rm % 1 ? 1 : 0);
settle(res);
}
function fillTotal() {
if (!lastOne || lastOne.lift === 'etc') return;
var id = {sq: 't-sq', bp: 't-bp', dl: 't-dl'}[lastOne.lift];
$('#' + id).value = fmt(lastOne.rm); $('#' + id + 'r').value = ''; persist();
$('#t-res').hidden = true;
showTab('total', true);
var box = $('#' + id).closest('.inp'); box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash');
window.scrollTo({top: 0, behavior: 'smooth'});
toast(LIFT_SHORT[lastOne.lift] + '에 ' + fmt(lastOne.rm) + 'kg 넣었어');
}

var lastBody = null;
function calcBody() {
var err = $('#b-err'); err.textContent = '';
var mode = getSel('mode'), sex = getSel('bsex') || 'm', cur = num('b-cur'), tgt = num('b-tgt'), h = num('b-h'), bf = num('b-bf'), prot = getSel('bprot') || 'p12', d;
if (!(cur >= 30 && cur <= 200)) return fail(err, '지금 체중을 30~200kg 사이로 적어줘.', 'b-cur');
if (!(tgt >= 30 && tgt <= 200)) return fail(err, '목표 체중을 30~200kg 사이로 적어줘.', 'b-tgt');
if (!isNaN(h) && !(h >= 120 && h <= 220)) return fail(err, '키를 120~220cm 사이로 적어줘.', 'b-h');
if (!isNaN(bf) && !(bf >= 3 && bf <= 60)) return fail(err, '체지방률은 3~60% 사이로 적어줘. 모르면 비워도 돼.', 'b-bf');
if (mode === 'bulk') {
if (tgt <= cur) return fail(err, '근육 키우기는 목표 체중이 지금보다 높아야 해. 빼는 거면 ‘체지방 줄이기’를 골라줘.', 'b-tgt');
var t0 = Number(getSel('exp') || 0), r = simBulk(cur, tgt, t0, Number(getSel('bspd') || 1) / 100, sex, BPROT[prot]);
var gain = tgt - cur, mus = Math.min(r.muscle, gain);
d = {mode: mode, cur: cur, tgt: tgt, months: r.months, a: r.pts, b: r.mpts, leg: ['늘어난 체중', '그중 근육'], muscle: mus, fat: gain - mus,
perMonth: isFinite(r.months) ? gain / r.months : 0, rec: t0 < 24 ? '1~2%' : t0 < 48 ? '1% 안팎' : '0.5% 안팎'};
} else {
if (isNaN(h)) return fail(err, '체지방 줄이기는 키가 꼭 필요해. 120~220cm 사이로 적어줘.', 'b-h');
if (tgt >= cur) return fail(err, '체지방 줄이기는 목표 체중이 지금보다 낮아야 해.', 'b-tgt');
var minW = Math.ceil(18.5 * Math.pow(h / 100, 2) * 10) / 10;
if (cur <= minW) return fail(err, '키 ' + fmt(h) + 'cm에 ' + fmt(cur) + 'kg면 이미 마른 편이야. 빼는 것보다 ‘근육 키우기’를 추천해.', 'b-cur');
if (tgt < minW) return fail(err, '키 ' + fmt(h) + 'cm면 목표는 ' + fmt(minW) + 'kg 이상으로 잡아줘. 그 아래는 건강한 범위를 벗어나.', 'b-tgt');
var cs = getSel('cspd') || '0.75', share = leanShare({gym: getSel('cgym') !== 'n', prot: prot, spd: cs, bf: isNaN(bf) ? null : bf, sex: sex});
var loss = cur - tgt, fatL = loss * (1 - share);
if (!isNaN(bf)) {
var bfEnd = (cur * bf / 100 - fatL) / tgt * 100, floor = sex === 'f' ? 16 : 8;
if (bfEnd < floor) return fail(err, '이 목표면 체지방이 ' + fmt(Math.max(0, bfEnd)) + '%까지 내려가. 체지방 ' + (sex === 'f' ? '16%' : '8%') + ' 아래는 몸에 무리라 목표 체중을 올려줘.', 'b-tgt');
}
var rr = simCut(cur, tgt, Number(cs) / 100, share);
d = {mode: mode, cur: cur, tgt: tgt, months: rr.months, a: rr.pts, b: rr.fpts, leg: ['빠진 체중', '그중 지방'], fat: fatL, muscle: loss - fatL,
perWeek: isFinite(rr.months) ? loss / (rr.months * 4.345) : 0};
}
if (!isNaN(bf)) { d.bf0 = bf; d.bf1 = (cur * bf / 100 + (mode === 'bulk' ? d.fat : -d.fat)) / tgt * 100; }
lastBody = d; renderBody(d); persist();
}
function renderBody(d) {
var res = $('#b-res'), D = durTxt(d.months), bulk = d.mode === 'bulk', diff = d.tgt - d.cur;
res.style.setProperty('--tc', RED);
res.innerHTML =
'<span class="mtag">' + (bulk ? '근육 키우기' : '체지방 줄이기') + '</span>' +
'<div class="cap" style="margin-top:14px">목표까지</div>' +
'<div class="big" style="margin-top:2px"><span class="n" id="b-num">' + D.n + '</span><span class="uk">' + D.u + '</span></div>' +
'<div class="cap">' + fmt(d.cur) + 'kg → ' + fmt(d.tgt) + 'kg (' + (diff > 0 ? '+' : '') + fmt(diff) + 'kg)' + (isFinite(d.months) ? ' · ' + dateAfter(d.months) : '') + '</div>' +
(bulk
? '<div class="mile"><span>그중 근육</span><b>+' + fmt(d.muscle) + 'KG</b></div><div class="mile" style="margin-top:8px"><span>그중 지방</span><b>+' + fmt(d.fat) + 'KG</b></div>'
: '<div class="mile"><span>빠지는 지방</span><b>-' + fmt(d.fat) + 'KG</b></div><div class="mile" style="margin-top:8px"><span>근육 등 <span class="dim" style="font-size:12px">수분 포함</span></span><b>-' + fmt(d.muscle) + 'KG</b></div>') +
(d.bf0 !== undefined ? '<div class="mile" style="margin-top:8px"><span>체지방률</span><b class="kr">' + fmt(d.bf0) + '% → ' + fmt(d.bf1) + '%</b></div>' : '') +
'<div class="mile" style="margin-top:8px"><span>' + (bulk ? '한 달 평균' : '한 주 평균') + '</span><b>' + (bulk ? '+' + fmt(d.perMonth) : '-' + fmt(d.perWeek)) + 'KG</b></div>' +
'<div class="chartbox"><canvas id="b-chart" aria-label="몸 변화 예측 그래프"></canvas>' +
'<div class="legend"><span><i></i>' + d.leg[0] + '</span><span><i class="d"></i>' + d.leg[1] + '</span></div></div>' +
'<p class="note">' + (bulk
? '근육은 경력에 따라 한 달에 붙을 수 있는 양이 정해져 있어서, 빨리 찌울수록 지방 비율이 커져. 네 경력이면 한 달에 체중의 ' + d.rec + ' 정도로 찌우는 게 근육 비율이 좋아.'
: '천천히 빼고, 근력운동하고, 단백질을 챙길수록 근육이 덜 빠져. 처음 1~2주는 수분이 빠져서 더 많이 빠지는 게 정상이야.') + '</p>' +
'<div class="actions"><button type="button" class="btn save" data-card="body">결과 카드 저장</button><button type="button" class="btn ghost" data-copy>링크 복사</button></div>';
res.hidden = false;
res.style.animation = 'none'; void res.offsetWidth; res.style.animation = '';
var cv = $('#b-chart'), w = cv.clientWidth || 320, ctx = hiDPI(cv, w, 190);
drawChart(ctx, 0, 0, w, 190, {fs: 11, floor: 0, series: [
{pts: d.b, color: 'rgba(230,230,230,.75)', width: 2, dash: [5, 5]},
{pts: d.a, color: RED, width: 3, glow: true}
]});
settle(res);
}

var lastLaid = null;
var LPICK = [['lexp', '제대로 운동한 기간을 골라줘.'], ['lfreq', '주당 운동 횟수를 골라줘.'], ['ltime', '한 번 운동하는 시간을 골라줘.'], ['lrir', '세트 강도를 골라줘.'], ['lplace', '운동 장소를 골라줘.'],
['lcons', '1년 중 쉬는 기간을 골라줘.'], ['lprot', '하루 단백질 양을 골라줘.'], ['lsleep', '수면 시간을 골라줘.'], ['lfood', '요즘 체중 변화를 골라줘.']];
function failPick(errEl, msg, name) {
errEl.textContent = msg;
var g = document.querySelector('[data-name="' + name + '"]');
g.classList.remove('flash'); void g.offsetWidth; g.classList.add('flash');
g.scrollIntoView({behavior: 'smooth', block: 'center'});
return null;
}
function cp(o) { var r = {}; for (var k in o) r[k] = o[k]; return r; }
function saveParts(cur, imp) {
var inf = !isFinite(cur), s = inf ? imp : cur - imp;
return {pre: inf ? '→ ' : '-', n: s < 24 ? String(Math.max(1, Math.round(s))) : (s / 12).toFixed(1).replace(/\.0$/, ''), u: s < 24 ? '개월' : '년'};
}
function saveTxt(cur, imp) { var p = saveParts(cur, imp); return p.pre + p.n + p.u; }
function saveHtml(cur, imp) { var p = saveParts(cur, imp); return p.pre === '-' ? '<i>-' + p.n + '</i>' + p.u : '→ <i>' + p.n + '</i>' + p.u; }
function tipLabel(k, d) {
return {
lfreq: '주 5회로 늘리기', ltime: '한 번에 1시간 이상 하기', lrir: '세트를 한계 직전까지 하기', lplace: '헬스장에서 무게 늘려가기',
lcons: '쉬는 기간 줄이기 (바빠도 주 2회)', lprot: '단백질 하루 ' + d.prot + 'g 이상 (체중×1.6g)', lsleep: d.age < 18 ? '8시간 이상 자기' : '7시간 이상 자기',
lfood: d.food === 'lot' ? '조금 덜 먹기 (한 달 0.5~1kg 증가로)' : '더 먹기 (한 달 0.5~1kg 증가로)'
}[k];
}
function calcLaid() {
var err = $('#l-err'); err.textContent = '';
var h = num('l-h'), w = num('l-w'), bf = num('l-bf'), age = num('l-age');
if (!(h >= 140 && h <= 210)) return fail(err, '키를 140~210cm 사이로 적어줘.', 'l-h');
if (!(w >= 35 && w <= 150)) return fail(err, '체중을 35~150kg 사이로 적어줘.', 'l-w');
if (isNaN(bf)) return fail(err, '체지방률을 적어줘. 모르면 인바디로 먼저 재고 와.', 'l-bf');
if (!(bf >= 4 && bf <= 50)) return fail(err, '체지방률은 4~50% 사이로 적어줘.', 'l-bf');
if (!(age >= 13 && age <= 70)) return fail(err, '나이를 13~70세 사이로 적어줘.', 'l-age');
for (var i = 0; i < LPICK.length; i++) if (!getSel(LPICK[i][0])) return failPick(err, LPICK[i][1], LPICK[i][0]);
var ffmi = ffmiOf(w, bf, h);
if (ffmi > 27) return fail(err, '이 수치면 근육량이 세계 최상급이야. 체중이랑 체지방률을 다시 확인해줘.', 'l-bf');
var hab = {}, best = lBest(age), tm = Number(getSel('lexp'));
LKEYS.forEach(function (k) { hab[k] = getSel(k); });
function mk(hb) { return {h: h, w: w, bf: bf, age: age, tm: tm, mul: lMul(hb, age), pm: LFAT[hb.lfood]}; }
var months = simLaid(mk(hab), LSC.n), fast = simLaid(mk(hab), LSC.f), tips = [], allM = null, allHab = cp(hab);
if (months > 0) {
LKEYS.forEach(function (k) {
if (hab[k] === best[k]) return;
var h2 = cp(hab); h2[k] = best[k];
var m2 = simLaid(mk(h2), LSC.n);
if (isFinite(m2) && (!isFinite(months) || months - m2 >= 0.5)) { tips.push({k: k, m: m2}); allHab[k] = best[k]; }
});
tips.sort(function (a, b) { return a.m - b.m; });
if (tips.length > 1) allM = simLaid(mk(allHab), LSC.n);
}
var LT = laidLean(h);
lastLaid = {h: h, w: w, bf: bf, age: age, ffmi: ffmi, months: months, fast: fast, wt: LT / 0.9, gain: Math.max(0, LT - w * (1 - bf / 100)),
sync: months === 0 ? 100 : Math.min(99, laidSync(ffmi, bf)), tips: tips, allM: allM, food: hab.lfood,
allBest: hab.lfood === 'good' && lMul(hab, age) >= lMul(best, age) - 1e-9, prot: Math.round(w * 1.6 / 5) * 5};
renderLaid(lastLaid); persist();
}
function renderLaid(d) {
var res = $('#l-res'), done = d.months === 0, D = durTxt(d.months), F = durTxt(d.fast);
res.style.setProperty('--tc', RED);
var top = done
? '<div class="big" style="margin-top:12px"><span class="n" style="font:900 60px var(--kr);letter-spacing:-.04em">달성</span></div><div class="cap">이미 레이드 급이야. 이제 유지만 하면 돼.</div>'
: '<div class="cap" style="margin-top:14px">레이드 급 몸까지</div>' +
'<div class="big" style="margin-top:2px"><span class="n">' + D.n + '</span><span class="uk">' + D.u + '</span></div>' +
'<div class="cap">' + (isFinite(d.months) ? (d.months >= 24 ? D.txt + ' · ' : '') + dateAfter(d.months) + ' 완성 예상' : '지금 습관이면 20년 넘게 걸려') + '</div>' +
'<div class="mile"><span>빠르면 <span class="dim" style="font-size:12px">근육 잘 붙는 체질</span></span><b class="kr">' + F.txt + '</b></div>';
var tips = '';
if (!done) {
tips = '<div class="tips"><h3>기간 줄이는 법</h3>' + (d.tips.length
? d.tips.slice(0, 4).map(function (t) { return '<div class="tip"><span>' + tipLabel(t.k, d) + '</span><b>' + saveHtml(d.months, t.m) + '</b></div>'; }).join('') +
(d.allM !== null ? '<div class="tip all"><span>전부 고치면</span><b>' + durTxt(d.allM).txt + '</b></div>' : '')
: '<div class="tip all"><span>' + (d.allBest ? '습관은 이미 만점이야. 남은 건 꾸준히 버티는 것뿐.' : '지금은 습관을 바꿔도 기간 차이가 거의 없어.') + '</span></div>') + '</div>';
}
var fChip = 'FFMI ' + d.ffmi.toFixed(1) + (d.ffmi >= LAID.ffmi ? ' · 목표 달성' : ' → ' + LAID.ffmi);
var bChip = '체지방 ' + fmt(d.bf) + '%' + (d.bf <= LAID.bf ? ' · 목표 달성' : ' → ' + LAID.bf + '%');
res.innerHTML =
'<span class="mtag">DAVID LAID</span>' + top +
'<div class="mile" style="margin-top:8px"><span>' + fmt(d.h) + 'cm 기준 레이드 급</span><b class="kr">' + fmt(d.wt) + 'kg · 체지방 10%</b></div>' +
(done ? '' : '<div class="mile" style="margin-top:8px"><span>근육 더 붙일 양</span><b>' + (d.gain >= 0.1 ? '+' + fmt(d.gain) : '0') + 'KG</b></div>') +
'<div class="sync"><div class="sh"><span>레이드 싱크로율</span><b>' + syncLv(d.sync) + '</b></div>' +
'<div class="sn"><span id="l-num">0</span><small>%</small></div><div class="bar"><i data-w="' + d.sync + '"></i></div>' +
'<div class="adj"><span>' + fChip + '</span><span>' + bChip + '</span></div></div>' +
tips +
(done ? '<p class="note">약물 없이 근육이 붙는 속도 기준으로 이미 레이드 급이야. 지금처럼 운동·단백질·수면만 챙기면 유지돼.</p>'
: '<p class="note">약물 없이 근육이 붙는 속도로 계산했어. 근육은 처음에 빨리 붙고 갈수록 느려지고, 많이 먹을수록 살도 같이 쪄서 체지방 정리하는 기간이 늘어나. ‘빠르면’은 근육이 잘 붙는 체질일 때야.</p>') +
(d.age < 18 ? '<p class="note">10대는 키가 크면 목표 체중도 같이 올라가. 성장이 끝나면 다시 계산해봐.</p>' : '') +
'<div class="actions"><button type="button" class="btn save" data-card="laid">결과 카드 저장</button><button type="button" class="btn ghost" data-copy>링크 복사</button></div>';
res.hidden = false;
res.style.animation = 'none'; void res.offsetWidth; res.style.animation = '';
countUp($('#l-num'), d.sync, 0);
requestAnimationFrame(function () { requestAnimationFrame(function () { $$('#l-res .bar i').forEach(function (i) { i.style.width = i.dataset.w + '%'; }); }); });
settle(res);
}

function ensureFonts(sample) {
if (!document.fonts || !document.fonts.load) return Promise.resolve();
var p = Promise.all([
document.fonts.load('900 64px "Pretendard Variable"', sample),
document.fonts.load('700 64px "Pretendard Variable"', sample),
document.fonts.load('64px Anton', '0123456789.+-%KGNOBLERIRONZESVDAMTPLCHIWYX')
]).catch(function () {});
return Promise.race([p, new Promise(function (r) { setTimeout(r, 2500); })]);
}
function sText(x, str, px, py, sp, align) {
var chars = Array.from(str), ws = chars.map(function (c) { return x.measureText(c).width; });
var total = ws.reduce(function (a, b) { return a + b; }, 0) + sp * (chars.length - 1);
var sx = align === 'center' ? px - total / 2 : align === 'right' ? px - total : px;
var old = x.textAlign; x.textAlign = 'left';
chars.forEach(function (c, i) { x.fillText(c, sx, py); sx += ws[i] + sp; });
x.textAlign = old;
}
function fitFont(x, str, weight, size, fam, maxW) {
var s = size;
do { x.font = (weight ? weight + ' ' : '') + s + 'px ' + fam; s -= 4; } while (x.measureText(str).width > maxW && s > 20);
}
function rrect(x, a, b, w, h, r) {
x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r);
x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath();
}
function bigNumber(x, n, unit, cx, y, size, usize, unitKr) {
x.font = size + 'px ' + NUM; var nw = x.measureText(n).width;
x.font = unitKr ? '900 ' + usize + 'px ' + KR : usize + 'px ' + NUM; var uw = x.measureText(unit).width;
var gap = size * 0.06, sx = cx - (nw + gap + uw) / 2;
x.textAlign = 'left'; x.textBaseline = 'alphabetic';
x.font = size + 'px ' + NUM; x.fillStyle = '#fff'; x.fillText(n, sx, y);
x.font = unitKr ? '900 ' + usize + 'px ' + KR : usize + 'px ' + NUM; x.fillStyle = '#9a9a9a'; x.fillText(unit, sx + nw + gap, y);
}
function cardBase(title) {
var W = 1080, H = 1920, c = document.createElement('canvas');
c.width = W; c.height = H;
var x = c.getContext('2d');
x.fillStyle = '#0a0a0a'; x.fillRect(0, 0, W, H);
var g = x.createRadialGradient(W / 2, -120, 40, W / 2, -120, 1150);
g.addColorStop(0, 'rgba(255,40,40,.50)'); g.addColorStop(1, 'rgba(255,40,40,0)');
x.fillStyle = g; x.fillRect(0, 0, W, H);
var g2 = x.createRadialGradient(W + 100, H + 150, 40, W + 100, H + 150, 900);
g2.addColorStop(0, 'rgba(255,40,40,.22)'); g2.addColorStop(1, 'rgba(255,40,40,0)');
x.fillStyle = g2; x.fillRect(0, 0, W, H);
x.save(); x.strokeStyle = 'rgba(255,255,255,.028)'; x.lineWidth = 3;
for (var i = -H; i < W + H; i += 40) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i - H * 0.47, H); x.stroke(); }
x.restore();
x.textBaseline = 'alphabetic';
x.fillStyle = '#fff'; x.font = '60px ' + NUM; sText(x, 'NOBLER', 80, 148, 12, 'left');
x.textAlign = 'right'; x.font = '800 34px ' + KR; x.fillStyle = '#8d8d8d'; x.fillText('헬스 계산기', W - 80, 144);
x.save(); x.translate(92, 238); x.transform(1, 0, -0.25, 1, 0, 0); x.fillStyle = RED;
x.shadowColor = 'rgba(255,43,43,.7)'; x.shadowBlur = 24; x.fillRect(0, 0, 16, 58); x.restore();
x.textAlign = 'left'; x.font = '900 58px ' + KR; x.fillStyle = '#fff'; x.fillText(title, 130, 290);
return {c: c, x: x, W: W, H: H};
}
function cardFooter(x, W, H) {
x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(80, H - 112, W - 160, 2);
x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.fillStyle = '#fff';
if (TIKTOK_ID) { fitFont(x, '@' + TIKTOK_ID, 900, 40, KR, 440); x.fillText('@' + TIKTOK_ID, 80, H - 48); }
else { x.font = '42px ' + NUM; sText(x, 'NOBLER', 80, H - 48, 10, 'left'); }
x.textAlign = 'right'; x.font = '700 24px ' + KR; x.fillStyle = '#6f6f6f'; x.fillText('나도 계산해보기', W - 80, H - 82);
fitFont(x, SITE, 700, 30, KR, 470); x.fillStyle = '#a3a3a3'; x.fillText(SITE, W - 80, H - 46);
}
function cardTotal(d) {
var sample = '3대 등급합계스쿼트벤치데드체중의배다음까지운동하는사람중상위이내최고달성헬스계산기나도해보기약점보정반영' + TIERS.map(function (t) { return t.kr; }).join('');
return ensureFonts(sample).then(function () {
var B = cardBase('3대 등급'), x = B.x, W = B.W, T = TIERS[d.ti];
drawBadge(x, 540, d.ti >= 5 ? 590 : 575, d.ti >= 5 ? 165 : 200, d.ti);
x.textAlign = 'center'; x.textBaseline = 'alphabetic';
x.fillStyle = '#fff'; fitFont(x, T.kr, 900, 130, KR, 900); x.fillText(T.kr, 540, 935);
x.font = '50px ' + NUM; x.fillStyle = T.c1; sText(x, T.en, 540, 1003, 14, 'center');
var pt = '운동하는 사람 중 ' + topTxt(d.p);
x.font = '900 44px ' + KR; var pw = x.measureText(pt).width + 64;
rrect(x, 540 - pw / 2, 1040, pw, 84, 18); x.fillStyle = RED; x.fill();
x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText(pt, 540, 1098);
x.font = '800 36px ' + KR; x.fillStyle = '#9a9a9a';
x.fillText('3대 합계 · 체중 ' + fmt(d.bw) + 'kg의 ' + d.ratio.toFixed(1) + '배' + (d.adj && d.adj.length ? ' · 보정 반영' : ''), 540, 1190);
bigNumber(x, fmt(d.total), 'KG', 540, 1440, 250, 90);
var cols = [230, 540, 850];
d.lifts.forEach(function (l, i) {
var cx = cols[i], lt = TIERS[l.ti];
x.textAlign = 'center';
if (d.weak === l.k) {
rrect(x, cx - 150, 1478, 300, 222, 22); x.strokeStyle = 'rgba(255,43,43,.85)'; x.lineWidth = 3; x.stroke();
x.font = '900 24px ' + KR; var tw = x.measureText('약점').width + 24;
rrect(x, cx - tw / 2, 1462, tw, 36, 10); x.fillStyle = RED; x.fill();
x.fillStyle = '#fff'; x.fillText('약점', cx, 1489);
}
x.font = '800 32px ' + KR; x.fillStyle = '#9a9a9a'; x.fillText(LIFT_SHORT[l.k], cx, 1540);
x.font = '86px ' + NUM; x.fillStyle = '#fff'; x.fillText(fmt(l.v), cx, 1632);
x.font = '800 28px ' + KR; x.fillStyle = lt.c1; x.fillText(lt.kr, cx, 1676);
});
x.textAlign = 'left'; x.font = '800 32px ' + KR; x.fillStyle = '#d0d0d0';
var left = d.next ? '다음 등급 ' + TIERS[d.next.ti].kr + '까지 +' + d.next.need + 'kg' : '최고 등급 달성';
x.fillText(left, 80, 1752);
x.textAlign = 'right'; x.fillStyle = '#fff'; x.fillText('3대 ' + d.mile + '까지 ' + fmt(d.mile - d.total) + 'kg', W - 80, 1752);
rrect(x, 80, 1770, W - 160, 14, 7); x.fillStyle = '#222'; x.fill();
var fr = d.next ? d.next.frac : 1;
if (fr > 0.01) { rrect(x, 80, 1770, Math.max(14, (W - 160) * fr), 14, 7); var bg = x.createLinearGradient(80, 0, W - 80, 0); bg.addColorStop(0, '#c40000'); bg.addColorStop(1, RED); x.fillStyle = bg; x.fill(); }
cardFooter(x, W, B.H);
return B.c;
});
}
function cardOne(d) {
return ensureFonts('1RM 계산스쿼트벤치프레스데드리프트기타종목회로한최대무게약근력비대지구력자세보조자있을때만헬스계산기나도해보기남김개이상').then(function () {
var B = cardBase('1RM 계산'), x = B.x, W = B.W;
x.textAlign = 'center'; x.textBaseline = 'alphabetic';
x.font = '46px ' + NUM; x.fillStyle = RED; sText(x, 'ONE REP MAX', 540, 470, 16, 'center');
x.fillStyle = '#fff'; fitFont(x, LIFT_NAME[d.lift], 900, 104, KR, 900); x.fillText(LIFT_NAME[d.lift], 540, 590);
bigNumber(x, fmt(d.rm), 'KG', 540, 900, 300, 100);
x.font = '800 40px ' + KR; x.fillStyle = '#9a9a9a'; x.textAlign = 'center';
x.fillText(fmt(d.w) + 'kg × ' + d.r + '회' + (d.rir ? ' · ' + (d.rir >= 4 ? '4개 이상' : d.rir + '개') + ' 남김' : '') + ' 기준', 540, 990);
var y0 = 1040, rh = 90;
d.rows.forEach(function (r, i) {
var y = y0 + i * rh;
x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(80, y, W - 160, 2);
x.textAlign = 'left'; x.font = '52px ' + NUM; x.fillStyle = RED; x.fillText(r.pc + '%', 96, y + 68);
x.font = '64px ' + NUM; x.fillStyle = '#fff'; var kt = fmt(r.kg); x.fillText(kt, 290, y + 70);
var kw = x.measureText(kt).width; x.font = '30px ' + NUM; x.fillStyle = '#8d8d8d'; x.fillText('KG', 290 + kw + 10, y + 70);
x.textAlign = 'right'; x.font = '800 30px ' + KR; x.fillStyle = '#cfcfcf'; x.fillText(r.reps + ' · ' + r.goal, W - 96, y + 64);
});
x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(80, y0 + d.rows.length * rh, W - 160, 2);
x.textAlign = 'center'; x.font = '700 30px ' + KR; x.fillStyle = '#8d8d8d';
x.fillText('최대 무게 도전은 보조자 있을 때만', 540, 1740);
cardFooter(x, W, B.H);
return B.c;
});
}
function cardBody(d) {
return ensureFonts('몸 변화 예측근육키우기체지방줄이기목표까지개월년쯤완성늘어난체중그중빠진지방등한달주평균률헬스계산기나도해보기0123456789').then(function () {
var B = cardBase('몸 변화 예측'), x = B.x, W = B.W, D = durTxt(d.months);
var bulk = d.mode === 'bulk', tag = bulk ? '근육 키우기' : '체지방 줄이기';
x.textAlign = 'center'; x.textBaseline = 'alphabetic';
x.font = '900 40px ' + KR; var tw = x.measureText(tag).width + 60;
rrect(x, 540 - tw / 2, 380, tw, 72, 36); x.fillStyle = '#1e1e1e'; x.fill(); x.strokeStyle = '#3a3a3a'; x.lineWidth = 2; x.stroke();
x.fillStyle = '#fff'; x.fillText(tag, 540, 430);
var a = fmt(d.cur), b = fmt(d.tgt) + 'KG';
x.font = '120px ' + NUM; var aw = x.measureText(a).width, bw = x.measureText(b).width, ar = 110, total = aw + ar + bw, sx = 540 - total / 2;
x.textAlign = 'left'; x.fillStyle = '#bdbdbd'; x.fillText(a, sx, 640);
x.save(); x.strokeStyle = RED; x.lineWidth = 10; x.lineCap = 'round'; x.lineJoin = 'round';
var ax = sx + aw + 22, ay = 598; x.beginPath(); x.moveTo(ax, ay); x.lineTo(ax + ar - 44, ay); x.moveTo(ax + ar - 66, ay - 24); x.lineTo(ax + ar - 44, ay); x.lineTo(ax + ar - 66, ay + 24); x.stroke(); x.restore();
x.fillStyle = '#fff'; x.fillText(b, sx + aw + ar, 640);
x.textAlign = 'center'; x.font = '800 40px ' + KR; x.fillStyle = '#9a9a9a'; x.fillText('목표까지', 540, 735);
bigNumber(x, D.n, D.u, 540, 1035, 280, 96, true);
var sub = (isFinite(d.months) ? dateAfter(d.months) + ' 완성  ·  ' : '') + (bulk ? '근육 +' + fmt(d.muscle) + 'kg · 지방 +' + fmt(d.fat) + 'kg' : '지방 -' + fmt(d.fat) + 'kg · 근육 등 -' + fmt(d.muscle) + 'kg');
x.textAlign = 'center'; x.fillStyle = '#d6d6d6'; fitFont(x, sub, 800, 40, KR, 920); x.fillText(sub, 540, 1118);
rrect(x, 80, 1170, W - 160, 510, 28); x.fillStyle = 'rgba(255,255,255,.035)'; x.fill(); x.strokeStyle = 'rgba(255,255,255,.08)'; x.lineWidth = 2; x.stroke();
drawChart(x, 100, 1198, W - 200, 425, {fs: 26, floor: 0, series: [
{pts: d.b, color: 'rgba(230,230,230,.7)', width: 4, dash: [14, 12]},
{pts: d.a, color: RED, width: 8, glow: true}
]});
x.textAlign = 'left'; x.font = '800 26px ' + KR; x.fillStyle = '#9a9a9a';
var l1 = d.leg[0], l2 = d.leg[1], lx = W - 110 - x.measureText(l2).width - 60 - 40 - x.measureText(l1).width - 60;
x.save(); x.lineCap = 'round';
x.strokeStyle = RED; x.lineWidth = 6; x.beginPath(); x.moveTo(lx, 1653); x.lineTo(lx + 44, 1653); x.stroke();
x.fillText(l1, lx + 56, 1662);
var lx2 = lx + 56 + x.measureText(l1).width + 40;
x.strokeStyle = 'rgba(230,230,230,.75)'; x.lineWidth = 4; x.setLineDash([10, 8]); x.beginPath(); x.moveTo(lx2, 1653); x.lineTo(lx2 + 44, 1653); x.stroke();
x.restore(); x.fillStyle = '#9a9a9a'; x.fillText(l2, lx2 + 56, 1662);
x.textAlign = 'center'; x.font = '700 30px ' + KR; x.fillStyle = '#8d8d8d';
x.fillText((bulk ? '한 달 평균 +' + fmt(d.perMonth) + 'kg' : '한 주 평균 -' + fmt(d.perWeek) + 'kg') + (d.bf0 !== undefined ? ' · 체지방률 ' + fmt(d.bf0) + '% → ' + fmt(d.bf1) + '%' : ''), 540, 1746);
cardFooter(x, W, B.H);
return B.c;
});
}

var LTIPS = {lfreq: '주 5회로 늘리면', ltime: '1시간 이상 하면', lrir: '한계 직전까지 하면', lplace: '헬스장 다니면', lcons: '안 쉬고 하면', lprot: '단백질 챙기면', lsleep: '잠 늘리면', lfood: '먹는 양 맞추면'};
function cardLaid(d) {
return ensureFonts('데이비드 레이드 몸까지급완성예상빠르면싱크로율지금목표기준체지방근육더붙일양습관다고치면단축이미달성유지만하면돼약물없이자연으로계산한예측헬스계산기나도해보기이제시작틀잡는중절반넘었어거의왔어직전년개월쯤월늘리면챙기면시간이상자면충분히먹으면남은건버티는뿐만점된몸').then(function () {
var B = cardBase('데이비드 레이드 몸까지'), x = B.x, W = B.W, done = d.months === 0, D = durTxt(d.months), F = durTxt(d.fast);
x.textAlign = 'center'; x.textBaseline = 'alphabetic';
x.font = '46px ' + NUM; x.fillStyle = RED; sText(x, 'DAVID LAID', 540, 440, 16, 'center');
if (done) {
x.font = '900 220px ' + KR; x.fillStyle = '#fff'; x.fillText('달성', 540, 800);
x.font = '800 40px ' + KR; x.fillStyle = '#d6d6d6'; x.fillText('이미 레이드 급 · 이제 유지만 하면 돼', 540, 900);
} else {
x.font = '800 40px ' + KR; x.fillStyle = '#9a9a9a'; x.fillText(fmt(d.h) + 'cm 기준 레이드 급까지', 540, 540);
bigNumber(x, D.n, D.u, 540, 810, 280, 96, true);
var sub = (isFinite(d.months) ? dateAfter(d.months) + ' 완성' : '지금 습관이면 20년+') + '  ·  빠르면 ' + F.txt;
x.textAlign = 'center'; x.fillStyle = '#d6d6d6'; fitFont(x, sub, 800, 40, KR, 920); x.fillText(sub, 540, 900);
}
rrect(x, 80, 970, W - 160, 340, 28); x.fillStyle = 'rgba(255,255,255,.035)'; x.fill(); x.strokeStyle = 'rgba(255,255,255,.08)'; x.lineWidth = 2; x.stroke();
x.textAlign = 'left'; x.font = '800 38px ' + KR; x.fillStyle = '#bdbdbd'; x.fillText('레이드 싱크로율', 130, 1046);
x.textAlign = 'right'; x.font = '900 36px ' + KR; x.fillStyle = RED; x.fillText(syncLv(d.sync), W - 130, 1046);
var st = String(d.sync);
x.textAlign = 'left'; x.font = '180px ' + NUM; x.fillStyle = '#fff'; x.fillText(st, 126, 1232);
var sw = x.measureText(st).width; x.font = '84px ' + NUM; x.fillStyle = '#9a9a9a'; x.fillText('%', 126 + sw + 14, 1232);
rrect(x, 130, 1262, W - 260, 20, 10); x.fillStyle = '#222'; x.fill();
if (d.sync > 0) {
rrect(x, 130, 1262, Math.max(20, (W - 260) * d.sync / 100), 20, 10);
var bg = x.createLinearGradient(130, 0, W - 130, 0); bg.addColorStop(0, '#c40000'); bg.addColorStop(1, RED); x.fillStyle = bg; x.fill();
}
var rows = [['지금', fmt(d.w) + 'kg · 체지방 ' + fmt(d.bf) + '%'], [fmt(d.h) + 'cm 기준 목표', fmt(d.wt) + 'kg · 체지방 10%'], ['근육 더 붙일 양', (d.gain >= 0.1 ? '+' + fmt(d.gain) : '0') + 'kg']];
rows.forEach(function (r, i) {
var y = 1400 + i * 96;
x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(80, y - 62, W - 160, 2);
x.textAlign = 'left'; x.font = '800 34px ' + KR; x.fillStyle = '#9a9a9a'; x.fillText(r[0], 96, y);
x.textAlign = 'right'; x.font = '900 40px ' + KR; x.fillStyle = '#fff'; x.fillText(r[1], W - 96, y);
});
x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(80, 1626, W - 160, 2);
var tip = done ? '자연 기준으로 이미 완성된 몸' : d.allM !== null ? '습관 다 고치면 ' + durTxt(d.allM).txt + '까지 단축'
: d.tips.length ? LTIPS[d.tips[0].k] + ' ' + saveTxt(d.months, d.tips[0].m) : d.allBest ? '습관은 만점 · 남은 건 버티는 시간뿐' : '지금 습관으로도 기간 차이 거의 없어';
x.textAlign = 'center'; x.fillStyle = '#d6d6d6'; fitFont(x, tip, 800, 38, KR, 920); x.fillText(tip, 540, 1712);
x.font = '700 26px ' + KR; x.fillStyle = '#6f6f6f'; x.fillText('약물 없이 자연 기준으로 계산한 예측', 540, 1762);
cardFooter(x, W, B.H);
return B.c;
});
}

var modal = $('#modal'), lastUrl = null;
function openCard(kind, btn) {
var make = kind === 'total' ? cardTotal(lastTotal) : kind === 'one' ? cardOne(lastOne) : kind === 'laid' ? cardLaid(lastLaid) : cardBody(lastBody);
var label = btn ? btn.textContent : '';
if (btn) { btn.disabled = true; btn.textContent = '만드는 중…'; }
make.then(function (c) {
var url = c.toDataURL('image/png'), name = 'nobler-' + kind + '-' + Date.now() + '.png';
$('#m-img').src = url;
var dl = $('#m-dl'); dl.href = url; dl.setAttribute('download', name);
var share = $('#m-share'); share.hidden = true; share.onclick = null;
if (c.toBlob && navigator.canShare) {
c.toBlob(function (blob) {
if (!blob) return;
try {
var file = new File([blob], name, {type: 'image/png'});
if (navigator.canShare({files: [file]})) {
share.hidden = false;
share.onclick = function () { navigator.share({files: [file], title: 'NOBLER 헬스 계산기'}).catch(function () {}); };
}
} catch (e) {}
}, 'image/png');
}
modal.hidden = false; document.body.style.overflow = 'hidden';
}).catch(function () { toast('카드를 만들지 못했어. 다시 눌러줘.'); })
.then(function () { if (btn) { btn.disabled = false; btn.textContent = label; } });
}
function closeModal() { modal.hidden = true; document.body.style.overflow = ''; }

function copyLink() {
var tab = (document.querySelector('.tabs [aria-selected="true"]') || {}).dataset;
var u = location.protocol.indexOf('http') === 0 ? location.origin + location.pathname : 'https://' + SITE + '/';
if (tab && tab.tab && tab.tab !== 'total') u += '#' + tab.tab;
function fallback() {
var t = document.createElement('textarea'); t.value = u; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
document.body.appendChild(t); t.select();
try { document.execCommand('copy'); toast('링크 복사됨'); } catch (e) { toast(u); }
t.remove();
}
if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(function () { toast('링크 복사됨'); }, fallback);
else fallback();
}

function showTab(id, replace) {
$$('.tabs button').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.tab === id)); });
$$('.panel').forEach(function (p) { p.hidden = p.id !== 'p-' + id; });
if (replace && history.replaceState) history.replaceState(null, '', id === 'total' ? location.pathname + location.search : '#' + id);
}
$$('.tabs button').forEach(function (b) { b.addEventListener('click', function () { showTab(b.dataset.tab, true); }); });
$$('[data-goto]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); showTab(a.dataset.goto, true); window.scrollTo({top: 0, behavior: 'smooth'}); }); });
$$('[data-name]').forEach(function (g) {
g.addEventListener('click', function (e) {
var b = e.target.closest('button[data-v]'); if (!b) return;
if (g.hasAttribute('data-toggle') && b.getAttribute('aria-checked') === 'true') b.setAttribute('aria-checked', 'false');
else setSel(g.dataset.name, b.dataset.v);
persist(); if (g.dataset.name === 'texp' || g.dataset.name === 'sqd') updAcc();
});
});
$('#f-total').addEventListener('submit', function (e) { e.preventDefault(); calcTotal(); });
$('#f-onerm').addEventListener('submit', function (e) { e.preventDefault(); calcOne(); });
$('#f-body').addEventListener('submit', function (e) { e.preventDefault(); calcBody(); });
$('#f-laid').addEventListener('submit', function (e) { e.preventDefault(); calcLaid(); });
$$('form').forEach(function (f) {
f.addEventListener('keydown', function (e) {
if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
var ins = $$('#' + f.id + ' input').filter(function (i) { return !i.closest('[hidden]') && !i.hasAttribute('data-opt'); });
var idx = ins.indexOf(e.target);
if (idx > -1 && idx < ins.length - 1 && ins[idx + 1].value === '') { e.preventDefault(); ins[idx + 1].focus(); }
});
});
document.addEventListener('click', function (e) {
var c = e.target.closest('[data-card]'); if (c) { openCard(c.dataset.card, c); return; }
if (e.target.closest('[data-copy]')) { copyLink(); return; }
if (e.target.closest('[data-fill]')) { fillTotal(); return; }
if (e.target.closest('[data-opt-go]')) { e.preventDefault(); var o = $('#t-opt'); o.scrollIntoView({behavior: 'smooth', block: 'center'}); setTimeout(function () { var f = ['t-age', 't-h', 't-bf'].map(function (id) { return $('#' + id); }).filter(function (i) { return !i.value; })[0]; if (f) f.focus({preventScroll: true}); }, 400); return; }
});
$('#m-close').addEventListener('click', closeModal);
modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) closeModal(); });
$$('[data-keep]').forEach(function (el) { el.addEventListener('change', persist); });

if (TIKTOK_ID) {
var tt = $('#ttBtn'); tt.href = 'https://www.tiktok.com/@' + encodeURIComponent(TIKTOK_ID);
tt.querySelector('span').textContent = '틱톡 @' + TIKTOK_ID; tt.hidden = false;
}
restore();
['t-age', 't-h', 't-bf'].forEach(function (id) { $('#' + id).addEventListener('input', updAcc); });
updAcc();
var h = (location.hash || '').replace('#', '');
showTab(['total', 'onerm', 'body', 'laid'].indexOf(h) > -1 ? h : 'total', false);

window.__calc = {ageCoef: ageCoef, thrAt: thrAt, pctOf: pctOf, kgOf: kgOf, tierOf: tierOf, oneRM: oneRM, simBulk: simBulk, simCut: simCut,
cardTotal: function () { return cardTotal(lastTotal); }, cardOne: function () { return cardOne(lastOne); }, cardBody: function () { return cardBody(lastBody); },
simLaid: simLaid, laidSync: laidSync, laidLean: laidLean, cardLaid: function () { return cardLaid(lastLaid); }};
})();
