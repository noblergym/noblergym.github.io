/* ---------- utils ---------- */
const $ = (s, r = document) => r.querySelector(s);
const MAIN = $('#main'), WO = $('#wo'), ED = $('#ed'), OV = $('#ov'), DLG = $('#dlg'), TOAST = $('#toast');
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => o == null ? o : JSON.parse(JSON.stringify(o));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-5);
const pad = n => String(n).padStart(2, '0');
const ymd = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const pday = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const WK = '일월화수목금토', WDN = '월화수목금토일';
const fdate = s => { const d = pday(s); return `${d.getMonth() + 1}월 ${d.getDate()}일 (${WK[d.getDay()]})`; };
const md = s => { const d = pday(s); return `${d.getMonth() + 1}/${d.getDate()}`; };
const num = v => { if (v === '' || v == null) return null; const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? n : null; };
const fmt = n => String(+(+n || 0).toFixed(2));
const wStr = w => w < 0 ? `보조 ${fmt(-w)}kg` : w ? `${fmt(w)}kg` : '맨몸';
const sum = a => a.reduce((x, y) => x + (+y || 0), 0);
const rnd = (x, step) => { const s = step > 0 ? step : 0.5; return +(Math.round(x / s) * s).toFixed(2); };
const e1 = (w, r) => !w || !r ? 0 : r === 1 ? w : w * (1 + r / 30);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
const elapsed = st => { const s = Math.max(0, Math.floor((Date.now() - st) / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h ? `${h}:${pad(m)}:${pad(x)}` : `${m}:${pad(x)}`; };
const isField = el => !!el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
const mondayOf = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };
const todayWd = () => (new Date().getDay() + 6) % 7;
/* the date n days from today, by the calendar (a day is not always 24 hours) */
const dayStr = n => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
/* the seven days a week is judged on: they end today once today has a workout, otherwise yesterday, so that a workout still to
   come this evening is not counted as a missed one. k = 1 is the seven days before those. */
const win7 = (k = 0) => { const e = (S.sessions.length && S.sessions[0].date >= ymd() ? 0 : -1) - 7 * k; return [dayStr(e - 6), dayStr(e)]; };
const inWin = (s, w) => s.date >= w[0] && s.date <= w[1];
/* ---------- exercises ---------- */
const MUS = { quads: '앞벅지', hams: '뒷벅지·엉덩이', chest: '가슴', back: '등', fdelt: '전면 어깨', sdelt: '측면 어깨', rdelt: '후면 어깨', triceps: '삼두', biceps: '이두', calves: '종아리', abs: '복근' };
const MORDER = ['quads', 'hams', 'chest', 'back', 'fdelt', 'sdelt', 'rdelt', 'triceps', 'biceps', 'calves', 'abs'];
const CAP = 11, REFSETS = 10;
/* id, name, picker group, equipment, compound, plate step kg, primary muscle, secondary muscles (counted 0.5) */
const LIB = [
  ['bench', '바벨 벤치프레스', '가슴', '바벨', 1, 2.5, 'chest', 'triceps fdelt'], ['incbench', '인클라인 벤치프레스', '가슴', '바벨', 1, 2.5, 'chest', 'triceps fdelt'], ['dbbench', '덤벨 벤치프레스', '가슴', '덤벨', 1, 2, 'chest', 'triceps fdelt'], ['incdb', '인클라인 덤벨 프레스', '가슴', '덤벨', 1, 2, 'chest', 'triceps fdelt'], ['chestpress', '체스트 프레스 머신', '가슴', '머신', 1, 5, 'chest', 'triceps fdelt'], ['dips', '딥스', '가슴', '맨몸', 1, 2.5, 'chest', 'triceps fdelt'], ['pushup', '푸시업', '가슴', '맨몸', 1, 0, 'chest', 'triceps fdelt'], ['pecdeck', '펙덱 플라이', '가슴', '머신', 0, 2.5, 'chest', ''], ['cablefly', '케이블 크로스오버', '가슴', '케이블', 0, 2.5, 'chest', ''], ['dbfly', '덤벨 플라이', '가슴', '덤벨', 0, 2, 'chest', ''],
  ['row', '바벨 로우', '등', '바벨', 1, 2.5, 'back', 'biceps rdelt'], ['pullup', '풀업', '등', '맨몸', 1, 2.5, 'back', 'biceps'], ['chinup', '친업', '등', '맨몸', 1, 2.5, 'back', 'biceps'], ['latpull', '랫풀다운', '등', '케이블', 1, 5, 'back', 'biceps'], ['cablerow', '시티드 케이블 로우', '등', '케이블', 1, 5, 'back', 'biceps rdelt'], ['dbrow', '원암 덤벨 로우', '등', '덤벨', 1, 2, 'back', 'biceps rdelt'], ['tbar', 'T바 로우', '등', '머신', 1, 5, 'back', 'biceps rdelt'], ['mrow', '머신 로우', '등', '머신', 1, 5, 'back', 'biceps rdelt'], ['pullover', '스트레이트 암 풀다운', '등', '케이블', 0, 2.5, 'back', ''],
  ['ohp', '오버헤드 프레스', '어깨', '바벨', 1, 2.5, 'fdelt', 'triceps sdelt'], ['dbpress', '덤벨 숄더 프레스', '어깨', '덤벨', 1, 2, 'fdelt', 'triceps sdelt'], ['mpress', '머신 숄더 프레스', '어깨', '머신', 1, 5, 'fdelt', 'triceps sdelt'], ['lateral', '사이드 레터럴 레이즈', '어깨', '덤벨', 0, 1, 'sdelt', ''], ['cablelat', '케이블 레터럴 레이즈', '어깨', '케이블', 0, 2.5, 'sdelt', ''], ['mlateral', '머신 레터럴 레이즈', '어깨', '머신', 0, 2.5, 'sdelt', ''], ['frontraise', '프론트 레이즈', '어깨', '덤벨', 0, 1, 'fdelt', ''], ['reardelt', '리어 델트 플라이', '어깨', '머신', 0, 2.5, 'rdelt', ''], ['dbrear', '덤벨 리어 델트 레이즈', '어깨', '덤벨', 0, 1, 'rdelt', ''], ['cablerear', '케이블 리어 델트 플라이', '어깨', '케이블', 0, 2.5, 'rdelt', ''], ['facepull', '페이스 풀', '어깨', '케이블', 0, 2.5, 'rdelt', ''], ['shrug', '덤벨 슈러그', '어깨', '덤벨', 0, 2, 'back', ''],
  ['squat', '바벨 백 스쿼트', '하체', '바벨', 1, 5, 'quads', 'hams'], ['frontsq', '프론트 스쿼트', '하체', '바벨', 1, 2.5, 'quads', 'hams'], ['legpress', '레그 프레스', '하체', '머신', 1, 10, 'quads', 'hams'], ['hack', '핵 스쿼트', '하체', '머신', 1, 5, 'quads', 'hams'], ['smithsq', '스미스 머신 스쿼트', '하체', '머신', 1, 5, 'quads', 'hams'], ['bulgarian', '불가리안 스플릿 스쿼트', '하체', '덤벨', 1, 2, 'quads', 'hams'], ['lunge', '워킹 런지', '하체', '덤벨', 1, 2, 'quads', 'hams'], ['legext', '레그 익스텐션', '하체', '머신', 0, 2.5, 'quads', ''],
  ['deadlift', '데드리프트', '하체', '바벨', 1, 5, 'hams', 'back quads'], ['rdl', '루마니안 데드리프트', '하체', '바벨', 1, 5, 'hams', ''], ['hipthrust', '힙 쓰러스트', '하체', '바벨', 1, 5, 'hams', ''], ['legcurl', '라잉 레그 컬', '하체', '머신', 0, 2.5, 'hams', ''], ['seatcurl', '시티드 레그 컬', '하체', '머신', 0, 2.5, 'hams', ''], ['abduct', '힙 어브덕션', '하체', '머신', 0, 5, 'hams', ''],
  ['cgbench', '클로즈그립 벤치프레스', '팔', '바벨', 1, 2.5, 'triceps', 'chest'], ['pushdown', '케이블 푸시다운', '팔', '케이블', 0, 2.5, 'triceps', ''], ['ohext', '오버헤드 트라이셉스 익스텐션', '팔', '케이블', 0, 2.5, 'triceps', ''], ['skull', '라잉 트라이셉스 익스텐션', '팔', '바벨', 0, 2.5, 'triceps', ''],
  ['bbcurl', '바벨 컬', '팔', '바벨', 0, 2.5, 'biceps', ''], ['dbcurl', '덤벨 컬', '팔', '덤벨', 0, 1, 'biceps', ''], ['hammer', '해머 컬', '팔', '덤벨', 0, 1, 'biceps', ''], ['inccurl', '인클라인 덤벨 컬', '팔', '덤벨', 0, 1, 'biceps', ''], ['cablecurl', '케이블 컬', '팔', '케이블', 0, 2.5, 'biceps', ''], ['preacher', '프리처 컬', '팔', '머신', 0, 2.5, 'biceps', ''],
  ['calf', '스탠딩 카프 레이즈', '종아리·복근', '머신', 0, 5, 'calves', ''], ['seatcalf', '시티드 카프 레이즈', '종아리·복근', '머신', 0, 5, 'calves', ''], ['cablecrunch', '케이블 크런치', '종아리·복근', '케이블', 0, 2.5, 'abs', ''], ['legraise', '행잉 레그 레이즈', '종아리·복근', '맨몸', 0, 0, 'abs', ''], ['crunch', '크런치', '종아리·복근', '맨몸', 0, 0, 'abs', '']
].map(([id, name, g, eq, c, inc, m, s]) => ({ id, name, g, eq, c: !!c, inc, m, s: s ? s.split(' ') : [] }));
const LIBM = Object.fromEntries(LIB.map(x => [x.id, x]));
const GROUPS = ['전체', '가슴', '등', '어깨', '팔', '하체', '종아리·복근'];
const EQS = ['바벨', '덤벨', '머신', '케이블', '맨몸'];
const LEGACY = { 가슴: 'chest', 등: 'back', 어깨: 'fdelt', 하체: 'quads', 팔: 'biceps', 코어: 'abs' };
const REFS = [
  ['2026년 개정 지침', '공식 지침', '미국스포츠의학회(ACSM)가 2009년 지침을 17년 만에 새로 냈어요. 근력은 1RM의 80% 이상 무게로 2~3세트씩 주 2회 이상, 그날 앞쪽에 하라고 권하고, 근육 크기는 주 10세트 이상을 권해요. 끝까지 가기, 기구 종류, 주기화는 결과를 꾸준히 바꾸지 않았어요. 18세 이상 성인 연구만 모은 거예요.', [['ACSM 2026', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823']]],
  ['점진적 과부하', '공식 지침 · 2009년 지침', '2026년에 새로 나온 지침도 점점 더 하는 것을 근력 운동의 기본 원칙으로 봐요. 원하는 횟수보다 1–2회 더 할 수 있으면 무게를 2–10% 올리라는 숫자는 2009년 지침에서 왔어요. 두 지침 모두 18세 이상 건강한 성인을 본 연구를 모은 거예요.', [['ACSM 2026', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823'], ['ACSM 2009', 'https://pubmed.ncbi.nlm.nih.gov/19204579/']]],
  ['횟수 늘리기', '무작위 대조', '횟수를 늘린 그룹과 무게를 늘린 그룹의 근비대가 비슷했어요.', [['Plotkin 2022', 'https://pubmed.ncbi.nlm.nih.gov/36199287/']]],
  ['휴식 시간', '메타분석 · 리뷰 · 2009년 지침', '60초보다 길게 쉬면 근비대에 조금 유리했고 90초를 넘으면 차이가 거의 없었어요. 3분이 1분보다 좋았던 연구가 있고, 무거운 세트(1–6회)는 3–5분이 권장돼요(2009년 지침).', [['Singer 2024', 'https://pubmed.ncbi.nlm.nih.gov/39205815/'], ['Schoenfeld 2016', 'https://pubmed.ncbi.nlm.nih.gov/26605807/'], ['de Salles 2009', 'https://pubmed.ncbi.nlm.nih.gov/19691365/'], ['ACSM 2009', 'https://pubmed.ncbi.nlm.nih.gov/19204579/']]],
  ['처음 무게', '메타회귀 · 무작위 대조', '근비대는 실패에 가까울수록 유리했지만, 실패까지 한 것과 1–2회 남긴 것은 비슷했어요.', [['Robinson 2024', 'https://rke.abertay.ac.uk/en/publications/exploring-the-dose-response-relationship-between-estimated-resist/'], ['Refalo 2024', 'https://doi.org/10.1080/02640414.2024.2321021']]],
  ['추정 1RM', '검증 연구 · 앱 규칙', '10회 이하 세트로 계산할 때 더 정확했어요. 그래서 신기록과 시작 무게는 10회 이하 세트로만 계산해요. 성장 그래프와 과부하 판정에는 15회까지 쓰고, 11~15회로 계산한 점은 속을 비워서 그려요(Epley 공식). 풀업·친업·딥스는 그때 몸무게에 더한 무게를 합쳐서 계산해요.', [['Reynolds 2006', 'https://www.unm.edu/~rrobergs/478RMStrengthPrediction.pdf'], ['Mayhew 2008', 'https://pubmed.ncbi.nlm.nih.gov/18714230/']]],
  ['근육별 주간 세트', '메타분석 · 공식 지침', '주 10세트 이상에서 근육이 더 컸고, 늘릴수록 늘어나는 폭은 줄었어요. 2026년 지침도 근육을 키우려면 주 10세트 이상을 권해요. 한 근육을 한 번에 약 11세트 넘게 하면 추가 효과가 뚜렷하지 않았어요(2026년 12월 Sports Medicine에 실렸어요).', [['Schoenfeld 2017', 'https://pubmed.ncbi.nlm.nih.gov/27433992/'], ['Pelland 2026', 'https://doi.org/10.1007/s40279-025-02344-w'], ['Remmert 2026', 'https://pubmed.ncbi.nlm.nih.gov/43155272/'], ['ACSM 2026', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823']]],
  ['운동 목적 · 반복 범위', '메타분석 · 공식 지침', '근비대는 무거운 무게(적은 횟수)와 가벼운 무게(많은 횟수)에서 비슷했고, 1RM 근력은 무거운 무게에서 더 늘었어요. 2026년 지침은 근력을 늘리려면 1RM의 80% 이상 무게를 권해요. 그래서 근력 쪽을 고를수록 앞쪽 복합 운동을 5회로 해요.', [['Schoenfeld 2017', 'https://pubmed.ncbi.nlm.nih.gov/28834797/'], ['Lopez 2021', 'https://pubmed.ncbi.nlm.nih.gov/33433148/'], ['ACSM 2026', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823']]],
  ['운동 빈도', '메타분석 · 리뷰 · 공식 지침', '세트 수를 같게 맞추면 주 2회가 1회보다 근비대에 나았다는 메타분석과, 1회와 2~3회가 비슷했다는 리뷰가 있어요. 2026년 지침은 큰 근육을 주 2회 이상 운동하라고 권해요. 앱은 분할보다 부위마다 주 10세트를 채우는 걸 더 중요하게 봐요.', [['Schoenfeld 2016', 'https://pubmed.ncbi.nlm.nih.gov/27102172/'], ['Grgic 2019', 'https://pubmed.ncbi.nlm.nih.gov/30236847/'], ['ACSM 2026', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823']]],
  ['어깨 부위별 보조 세트', '근전도 연구 · 근거 약함', '오버헤드 프레스 중에는 측면 어깨도 활성화됐고, 로우에서는 후면 어깨가 크게 쓰였어요. 그래서 숄더 프레스는 측면 어깨, 로우는 후면 어깨를 보조 세트(0.5)로 셌어요. 근전도가 곧 근성장을 뜻하지는 않아요.', [['Coratella 2022', 'https://doi.org/10.3389/fphys.2022.825880'], ['로우 근전도 연구 2020', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7734360/']]],
  ['디로딩', '전문가 합의 · 근거 적음', '무게는 유지하고 양을 줄이는 방식에 코치들이 높게 동의했어요. 1주 완전 휴식은 근비대엔 차이가 없었고 근력은 덜 늘었어요.', [['Bell 2023', 'https://doi.org/10.1186/s40798-023-00633-0'], ['Coleman 2024', 'https://pubmed.ncbi.nlm.nih.gov/38274324/']]],
  ['증량 크기', '2009년 지침 · 앱 규칙', '목표보다 1~2회 더 하게 되면 무게를 2~10% 올리라고 권해요(ACSM 2009년 지침). 상체는 2~5%, 하체는 5~10%처럼 하체를 더 크게 올리는 지침도 있어요. 앱은 그 범위에서 부위와 운동 종류, 지금 무게, 헬스장 원판·덤벨·핀 간격에 맞는 가장 가까운 무게를 골라요.', [['ACSM 2009', 'https://pubmed.ncbi.nlm.nih.gov/19204579/'], ['NASM', 'https://www.nasm.org/resource-center/blog/training/progressive-overload-explained-programming-progress-for-every-client']]],
  ['타겟을 바꾸는 자세', '근활성 연구 · 해부학 기준 · 근거 약함', '로우는 넓게 잡을수록 중부·하부 승모가, 좁게 잡을수록 광배가 더 일했어요. 랫풀다운은 손등이 위로 오게 잡을 때 광배 근활성이 높았지만, 그립 너비로는 광배·중부 승모 차이가 없어서 등 중상부 랫풀다운은 근거 약함으로 표시해요. 스쿼트는 넓은 스탠스, 레그 프레스는 발을 높게, 런지는 상체를 숙일 때 엉덩이 근활성이 더 높았어요. 케이블 플라이 방향과 딥스 자세는 해부학 기준이에요.', [['Padovan 2025', 'https://johk.pl/wp-content/uploads/2025/09/Padovan_proof.pdf'], ['Lusk 2010', 'https://pubmed.ncbi.nlm.nih.gov/20543740/'], ['Buonsenso 2025', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12452428/'], ['Paoli 2009', 'https://pubmed.ncbi.nlm.nih.gov/19130646/'], ['레그 프레스 리뷰 2020', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7369968/'], ['Farrokhi 2008', 'https://pubmed.ncbi.nlm.nih.gov/18591759/']]],
  ['RIR', '메타회귀 · 무작위 대조', '세트를 더는 못 드는 지점(실패 지점)에 가깝게 끝낼수록 근육이 더 컸어요. 끝까지 가는 것과 1~2개 남기는 것은 8주 동안 비슷하게 컸어요. 4개 이상 남은 세트를 너무 쉬운 세트로 보는 건 앱 규칙이에요.', [['Robinson 2024', 'https://rke.abertay.ac.uk/en/publications/exploring-the-dose-response-relationship-between-estimated-resist/'], ['Refalo 2024', 'https://doi.org/10.1080/02640414.2024.2321021']]],
  ['웜업', '무작위 교차', '본세트 무게의 40%와 80%로 6회씩 2세트를 한 뒤 벤치프레스·스쿼트 본세트 수행이 좋아졌어요. 가벼운 무게로 조금만 하는 웜업은 부족했어요. 고립 운동 1세트 웜업은 앱 규칙이에요.', [['Ribeiro 2020', 'https://pubmed.ncbi.nlm.nih.gov/32971729/'], ['Ribeiro 2021', 'https://doi.org/10.31083/jomh.2021.069']]],
  ['왼쪽·오른쪽 따로', '체계적 문헌고찰', '53개 연구를 모은 결과, 팔다리의 좌우 근력 차이는 거의 없는 수준부터 15% 넘는 수준까지 사람마다 달랐어요. 그래서 원암 운동은 쪽마다 자기 무게와 기록으로 늘려요. 쪽마다 따로 늘리는 방식은 앱 규칙이에요.', [['좌우 근력 차이 리뷰', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8488821/']]],
  ['슈퍼세트', '메타분석', '두 운동을 쉬지 않고 이어 하는 슈퍼세트는 일반 세트와 횟수·운동량이 비슷하면서 운동 시간이 줄었어요. 반대 근육끼리 묶으면 횟수가 더 늘었고, 비슷한 동작끼리 묶으면 운동량이 줄었어요.', [['Zhang 2025', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12011898/']]],
  ['피라미드 · 드롭 비교', '무작위 대조', '총 운동량을 같게 맞추면 무게를 올려 가는 피라미드, 드롭세트, 일반 세트의 근비대와 근력 증가가 비슷했어요(운동 경험자, 12주). 더 좋은 방식이라기보다 취향에 가까워요.', [['Angleri 2017', 'https://pubmed.ncbi.nlm.nih.gov/28130627/']]],
  ['드롭세트', '메타분석', '드롭세트와 일반 세트의 근비대와 근력 증가는 비슷했어요. 일부 드롭세트 방식은 시간이 절반에서 3분의 1만 걸렸어요. 연구에선 보통 20–25%씩 1–3번 내려 더 못 할 때까지 했어요. 그래서 연구자들은 머신처럼 안정적인 운동을 권했고, 회복이 더 걸릴 수 있다고 봤어요.', [['Sødal 2023', 'https://doi.org/10.1186/s40798-023-00620-5'], ['Coleman 2022', 'https://vuir.vu.edu.au/46296/'], ['2026 메타분석', 'https://link.springer.com/article/10.1186/s40798-026-01012-1']]],
  ['어센딩 세트', '급성 연구 · 근거 약함', '쉬지 않고 무게를 올리는 방식(리버스 드롭세트)은 한 번의 운동에서 근활성과 근육 속 산소 상태를 드롭세트와 비교한 연구가 있고, 운동 경험이 없는 사람에게서는 둘의 차이가 없었어요. 근육이 실제로 더 크는지 본 장기 연구는 찾지 못했어요. 첫 무게를 여유 있게 잡아야 끝까지 올릴 수 있어요.', [['리버스 드롭세트 연구', 'https://www.jssm.org/jssm-15-562.xml-abst']]],
  ['추천 루틴', '메타분석 · 공식 지침 · 앱 규칙', '주 10세트 이상에서 근육이 더 컸고 한 근육을 한 번에 약 11세트 넘게 하면 추가 효과가 뚜렷하지 않았다는 분석을 따라, 한 부위를 여러 날로 나누고 한 번에 11세트를 넘기지 않아요. 여러 관절을 쓰는 운동을 먼저 두는 건 근력에 유리해서예요. 경력별 하루 세트 수(입문 18, 중급 22, 상급 26까지)와 어떤 종목을 고르는지는 앱 규칙이에요.', [['Schoenfeld 2017', 'https://pubmed.ncbi.nlm.nih.gov/27433992/'], ['Remmert 2026', 'https://pubmed.ncbi.nlm.nih.gov/43155272/'], ['ACSM 2026', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823']]],
  ['대체 운동 추천', '메타분석 · 비교 연구 · 앱 규칙', '프리웨이트와 머신을 직접 비교한 연구를 모으면 근비대에 차이가 없었고, 근력은 연습한 방식에서 더 늘었어요. 그래서 같은 동작을 다른 기구로 하는 운동을 먼저 추천해요. 벤치 각도(플랫·인클라인), 팔 위치(푸시다운·오버헤드), 무릎이나 엉덩이 각도(스탠딩·시티드 카프, 라잉·시티드 레그 컬)가 다르면 자라는 부위나 정도가 달랐던 연구가 있어서 비슷한 동작으로 따로 표시해요. 동작 분류와 순서는 앱이 정한 규칙이에요.', [['Haugen 2023', 'https://pubmed.ncbi.nlm.nih.gov/37582807/'], ['Chaves 2020', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7449336'], ['Maeo 2021', 'https://pubmed.ncbi.nlm.nih.gov/33009197/'], ['Maeo 2022', 'https://pubmed.ncbi.nlm.nih.gov/35819335/'], ['Kinoshita 2023', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10753835']]],
  ['타겟: 가슴·등', '근비대 연구 · 근활성 연구 · 근거 약함', '가슴 상부는 인클라인만 한 그룹에서 윗가슴이 가장 많이 컸어요(운동 초보 남성). 가슴 중부는 플랫 벤치에서 가운데·아래쪽 근활성이 가장 높았어요. 가슴 하부는 디클라인이 아래쪽을 더 쓴다는 근활성 연구가 있지만 플랫과 비슷했던 연구도 있어서 근거 약함으로 표시해요. 등은 근활성 연구 기준이에요. 광배는 풀다운 계열, 등 중상부는 시티드 로우, 하부 승모는 엎드려 팔을 머리 위로 드는 동작에서 높았어요.', [['Chaves 2020', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7449336/'], ['Rodríguez-Ridao 2020', 'https://pubmed.ncbi.nlm.nih.gov/33049982/'], ['Lauver 2016', 'https://pubmed.ncbi.nlm.nih.gov/25799093/'], ['Lehman 2004', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC449729/'], ['Schory 2016', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4886800/']]],
  ['타겟: 팔·다리·종아리', '근비대 연구', '삼두 장두는 오버헤드 익스텐션이 더 키웠어요. 이두는 부위마다 다르게 자라지 않아서 하나로 묶었어요. 대퇴직근은 레그 익스텐션이 스쿼트보다 더 키웠고, 등받이를 젖혀 엉덩이를 펴면 더 자랐어요. 앞벅지 바깥쪽(외측광근)은 스쿼트가 더 키웠어요. 내전근은 풀 스쿼트가 하프 스쿼트보다 더 키웠어요. 엉덩이는 힙 쓰러스트와 스쿼트가 비슷하게 키웠어요. 뒷벅지는 시티드 레그 컬이 라잉보다 더 키웠어요. 종아리는 스탠딩이 비복근을, 시티드가 주로 가자미근을 키웠어요. 상완근·전완·중둔근·옆구리는 해부학 기준이에요.', [['Maeo 2022', 'https://pubmed.ncbi.nlm.nih.gov/35819335/'], ['Attarieh 2025', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11906226/'], ['Zabaleta-Korta 2021', 'https://pubmed.ncbi.nlm.nih.gov/34743671/'], ['Larsen 2025', 'https://pubmed.ncbi.nlm.nih.gov/39699974/'], ['Kubo 2019', 'https://pubmed.ncbi.nlm.nih.gov/31230110/'], ['Plotkin 2023', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10593473/'], ['Maeo 2021', 'https://pubmed.ncbi.nlm.nih.gov/33009197/'], ['Kinoshita 2023', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10753835/']]],
  ['타겟: 복근', '근거 약함', '복근 위·아래 활성에 차이가 없었다는 연구와, 운동마다 어느 정도 따로 쓰였다는 연구가 엇갈려요. 그래서 상복부와 하복부는 근거 약함으로 표시해요.', [['Piering 1993', 'https://pubmed.ncbi.nlm.nih.gov/16558218/'], ['Marchetti 2011', 'https://www.jssm.org/jssm-10-322.xml-abst']]],
  ['타겟 팁', '근활성 연구 · 근비대 연구', '인클라인 벤치는 30도에서 윗가슴 활성이 가장 높았고, 45도를 넘으면 앞어깨 활성이 커졌어요. 레그 익스텐션은 등받이를 젖혀 엉덩이 각도를 40도로 했을 때 대퇴직근이 더 자랐어요(운동 초보 남성). 나머지 팁은 위 타겟 연구에서 왔어요.', [['Rodríguez-Ridao 2020', 'https://pubmed.ncbi.nlm.nih.gov/33049982/'], ['Larsen 2025', 'https://pubmed.ncbi.nlm.nih.gov/39699974/']]],
  ['우선 타겟', '메타분석 · 앱 규칙', '근력은 세션 앞쪽에 한 운동에서 가장 많이 늘었고, 근비대는 순서와 상관없었어요. 주간 세트가 많을수록 근비대가 컸어요. 그래서 우선 타겟 운동을 맨 앞으로 옮기고, 주 10세트가 될 때까지 1세트씩 더하자고 제안해요. 한 근육이 한 번에 11세트를 넘으면 더하지 않아요. 10세트와 11세트 기준은 앱 규칙이에요.', [['Nunes 2021', 'https://pubmed.ncbi.nlm.nih.gov/32077380/'], ['Schoenfeld 2017', 'https://pubmed.ncbi.nlm.nih.gov/27433992/']]],
  ['근육 지도 · 타겟별 성장', '메타분석 · 앱 규칙', '주로 쓰는 타겟은 1세트, 보조로 쓰는 타겟은 0.5세트로 세요. 이렇게 셀 때 연구 결과와 가장 잘 맞았어요. 드롭·어센딩은 세트로 세지 않아요. 색 구간(0, 1–2, 3–5, 6–9, 10+)은 앱 규칙이에요.', [['Pelland 2026', 'https://doi.org/10.1007/s40279-025-02344-w']]],
  ['정체 코칭', '앱 규칙', '같은 무게에서 3번 연속 횟수가 늘지 않으면 정체로 봐요. 선택지마다 근거 수준을 따로 적어 뒀어요.', []],
  ['자세 포인트', '코칭 지침', '운동 지도에서 공통으로 쓰는 기본 자세를 짧게 정리했어요. 연구로 하나하나 검증한 내용은 아니고, 체형과 기구에 따라 달라질 수 있어요.', []],
  ['제지방 지수(FFMI)', '계산식', '제지방량(kg)을 키(m)의 제곱으로 나눈 값이에요. 체지방률과 키를 넣었을 때만 보여 줘요.', [['Kouri 1995', 'https://doi.org/10.1097/00042752-199510000-00003']]],
  ['kg와 파운드', '정의', '1파운드(lb)는 정확히 0.45359237kg이에요. 기록은 kg로 저장하고, 파운드 기구로 하는 운동만 lb로 보여 주고 입력받아요. lb는 0.5 단위로 보여요.', [['NIST Handbook 44 부록 C', 'https://www.nist.gov/document/2026-nist-handbook-44-appendix-c']]],
  ['운동 그림', '출처 · CC BY-SA 4.0', 'Everkinetic(Greg Priday)의 운동 그림을 어두운 화면에 맞게 색을 바꾸고 잘라서 썼어요. 바꾼 그림도 같은 라이선스를 따라요. 장비만 다르고 동작이 같은 운동은 같은 그림을 써요.', [['Everkinetic 데이터', 'https://github.com/everkinetic/data'], ['라이선스', 'https://creativecommons.org/licenses/by-sa/4.0/deed.ko']]],
  ['글꼴', '출처 · OFL 1.1', '숫자와 영문은 DM Sans, 한글은 Pretendard로 보여 줘요. 둘 다 SIL 오픈 폰트 라이선스 1.1을 따라요.', [['DM Sans', 'https://github.com/googlefonts/dm-fonts'], ['Pretendard', 'https://github.com/orioncactus/pretendard'], ['라이선스', 'https://openfontlicense.org']]],
  ['정체되면 10% 낮추기', '근거 없음', '현장에서 쓰는 방법이지만 검증한 연구를 찾지 못해서 기본으로 꺼 뒀어요.', []],
  ['앱이 정한 규칙', '근거 없음', '웜업 세트 휴식 1분, 최근 두 번 중 더 잘한 기록을 기준으로 삼기, 2회 부족 시 휴식 +30초, 드롭·어센딩에서 지난번보다 1회 더 하는 목표는 앱 규칙이에요. 덤벨 간격의 처음 값(20kg까지 1kg씩, 그 위 2kg씩)도 앱 규칙이고 내 헬스장에서 바꿀 수 있어요.', []],
  ['코칭 판정 기준', '체계적 문헌고찰 · 앱 규칙', '같은 사람이 1RM을 다시 재면 결과가 4% 안팎 달랐어요(32개 연구, 변동 계수 중앙값 4.2%). 그래서 한 번의 기록으로는 판정하지 않고, 하락은 2번 연속, 정체는 3번 연속일 때만 알려요. 2번·3번이라는 횟수는 앱 규칙이에요.', [['Grgic 2020', 'https://pubmed.ncbi.nlm.nih.gov/32681399/']]],
  ['RIR 어림', '탐색적 메타분석', '사람들은 RIR(실패까지 남은 횟수)을 실제보다 평균 1회쯤 적게 어림했어요(12개 연구, 414명). 실패에 가까울수록, 12회 이하 세트일수록 조금 더 정확했고, 운동 경력이 있어도 완벽하지 않았어요. 그래서 앱은 RIR 답만 보지 않고 실제 횟수와 같이 보고, 코칭에서는 가끔 점검 세트로 느낌과 실제의 차이를 재요.', [['Halperin 2022', 'https://pubmed.ncbi.nlm.nih.gov/34542869/']]],
  ['끝까지 가기와 피로', '무작위 교차 · 주제범위 문헌고찰', '운동 경력자 24명이 벤치프레스 6세트를 했을 때, 운동 직후 바 속도는 끝까지 간 날 25%, 1회 남긴 날 13%, 3회 남긴 날 8% 떨어졌어요. 첫 세트에서 마지막 세트까지 줄어든 횟수는 7.6회, 5.1회, 2.8회였고, 48시간 뒤에는 차이가 없었어요. 끝까지 가는 게 근비대에 더 낫지는 않은 것으로 보이고, 피로와 근손상, 불편감은 더 클 수 있어요. 고립 운동의 마지막 세트는 끝까지 가도 된다는 건 현장 방법이에요.', [['Refalo 2023', 'https://doi.org/10.1186/s40798-023-00554-y'], ['Refalo 2022', 'https://doi.org/10.1080/02640414.2022.2080165']]],
  ['RIR로 무게 맞추기', '메타분석', 'RIR이나 바 속도에 맞춰 무게를 조절한 방식과 미리 정한 비율로 한 방식의 근력 향상은 비슷했어요. 더 낫다는 근거는 없어서, 앱은 RIR을 무게가 맞는지 확인하고 막힌 이유를 찾는 데 써요.', [['Hickmott 2022', 'https://pubmed.ncbi.nlm.nih.gov/35038063/']]],
  ['기록 하락', '주제범위 문헌고찰 · 체계적 문헌고찰 · 설문', '근력 운동에서 진짜 과훈련 증후군이 생겼다는 근거는 거의 없었어요. 짧게 무리한 뒤 기록이 떨어졌다 회복하는 경우가 있었고, 높은 양이나 강도를 오래 이어 가면 회복이 더딘 하락이 생길 수 있었어요. 근력 종목 선수 설문에서는 71%가 이유 모를 기록 하락을 겪었고, 가장 많은 응답은 1주에서 1달이었어요. 그래서 여러 종목이 같이 떨어진 운동이 2번 이어지면 디로딩을 제안해요. 이 기준은 앱 규칙이에요.', [['Bell 2020', 'https://pubmed.ncbi.nlm.nih.gov/32602418/'], ['Grandou 2020', 'https://pubmed.ncbi.nlm.nih.gov/31820373/'], ['Grandou 2020 설문', 'https://shura.shu.ac.uk/26713/1/Bell_SymptomsOfOvertraining(AM).pdf']]],
  ['쉬었다 돌아올 때', '메타분석 · 무작위 대조 · 앱 규칙', '훈련을 멈추면 근력이 줄었고 오래 쉴수록 더 줄었어요(103개 연구). 3주를 쉰 연구들에서는 근력과 근육 크기가 줄지 않았고, 10주를 쉰 사람들은 다시 시작한 지 5주 만에 쉬기 전 수준으로 돌아왔어요. 그래서 3주 이상 쉰 운동은 같은 무게로 목표 횟수부터, 8주 이상 쉬면 10% 낮춰 다시 시작해요. 3주·8주·10%는 앱 규칙이에요.', [['Bosquet 2013', 'https://doi.org/10.1111/sms.12047'], ['Ogasawara 2011', 'https://pubmed.ncbi.nlm.nih.gov/21771261/'], ['Gavanda 2020', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7241623'], ['Halonen 2024', 'https://pubmed.ncbi.nlm.nih.gov/39364857/']]],
  ['바쁜 주', '리뷰', '젊은 사람은 주 1회, 운동당 1세트만 해도 무게(강도)를 유지하면 근력과 근육 크기가 최대 32주까지 유지됐어요. 나이가 많으면 주 2회, 2~3세트가 필요할 수 있어요. 그래서 횟수를 못 채운 주에는 무게를 지키라고 안내해요.', [['Spiering 2021', 'https://pubmed.ncbi.nlm.nih.gov/33629972']]],
  ['운동 바꾸기', '체계적 문헌고찰', '어느 정도 계획적으로 운동을 바꾸면 부위별 근비대와 근력에 도움이 될 수 있었고, 지나치게 자주 무작위로 바꾸면 오히려 방해될 수 있었어요. 정체를 푸는 방법으로 검증한 연구는 아니에요.', [['Kassiano 2022', 'https://pubmed.ncbi.nlm.nih.gov/35438660/']]],
  ['수면', '체계적 문헌고찰 · 메타분석 · 전문가 합의', '며칠 이어서 잠을 줄이면 여러 관절을 쓰는 운동의 힘이 줄 수 있었고, 한 관절 운동은 그렇지 않았어요. 잠이 부족한 날은 깨어 있는 시간이 길수록 수행이 더 떨어졌어요(1시간에 약 0.4%). 그래서 여러 관절 운동이 정체되거나 떨어졌을 때만 잠을 물어요. 권장 수면 시간은 성인 7시간 이상, 13~18세 8~10시간이에요. 건강을 기준으로 한 전문가 합의이고, 근성장에 맞는 수면 시간을 정한 연구는 확인하지 못했어요.', [['Knowles 2018', 'https://pubmed.ncbi.nlm.nih.gov/29422383/'], ['Craven 2022', 'https://link.springer.com/article/10.1007/s40279-022-01706-y'], ['Watson 2015', 'https://pubmed.ncbi.nlm.nih.gov/25979105/'], ['Paruthi 2016', 'https://pubmed.ncbi.nlm.nih.gov/27250809/']]],
  ['루틴 점검', '메타분석 · 리뷰 · 앱 규칙', '부위별 주간 세트와 한 번에 몰린 세트만 숫자로 점검해요. 세트가 많을수록 근육이 더 컸기 때문에 주 5세트 미만은 손볼 곳으로, 5~9세트는 더 늘릴 수 있는 부위로 보여 줘요. 분할(부위별 주당 횟수), 운동 순서, 기구 종류, 횟수 범위는 근비대 차이가 없거나 연구가 엇갈려서 지적하지 않아요. 5세트라는 기준과, 직접 하는 운동이 있는 부위만 점검하는 건 앱 규칙이에요.', [['Schoenfeld 2017', 'https://pubmed.ncbi.nlm.nih.gov/27433992/'], ['Grgic 2019', 'https://pubmed.ncbi.nlm.nih.gov/30236847/'], ['Nunes 2021', 'https://pubmed.ncbi.nlm.nih.gov/32077380/']]],
  ['사용 방식 · 운동 경력', '2009년 지침 · 앱 규칙', '경력은 입문(운동이 처음이거나 몇 년 쉼), 중급(약 6개월 꾸준히), 상급(몇 년 꾸준히)으로 나눠요. 권장 빈도는 입문 주 2~3회, 중급 3~4회, 상급 4~5회예요. 근비대 횟수는 입문·중급 8~12회, 상급은 1~12회를 섞되 대부분 6~12회가 권장돼요. 같은 속도로 계속 늘 수는 없다는 내용도 있어요. 기록만 쓰기와 코칭을 나누는 것, 경력별 안내 문구는 앱 규칙이에요.', [['ACSM 2009', 'https://pubmed.ncbi.nlm.nih.gov/19204579/']]],
  ['경력자의 주간 세트', '무작위 대조 · 앱 규칙', '운동 경력이 있는 남성 34명이 8주 동안 운동당 1·3·5세트로 훈련했을 때(8~12회, 끝까지), 팔 앞쪽과 허벅지는 세트가 많은 쪽이 더 컸고 삼두는 차이가 뚜렷하지 않았어요. 근력 증가는 비슷했어요. 젊은 남성 경력자만 본 작은 연구예요. 그래서 경력이 중급·상급이면 주 5~9세트인 부위를 늘려 볼 곳으로 알려요. 이 범위는 앱 규칙이에요.', [['Schoenfeld 2019', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6303131']]],
  ['첫 주 · 무게 찾기', '메타분석 · 무작위 교차 · 계산식 · 앱 규칙', 'RIR에 맞춰 무게를 고른 방식과 정해진 비율로 한 방식의 근력 향상은 비슷했어요. 그래서 처음 하는 운동은 목표 횟수를 하고도 1~2개 더 할 수 있는 무게를 RIR 답으로 찾아요. 다른 무게에서 몇 회가 될지는 추정 1RM 공식(Epley)으로 어림해요. 운동 경력자가 1회 남기고 벤치프레스 6세트를 했을 때 첫 세트에서 마지막 세트까지 약 5회가 줄었어요. 그래서 무게를 내릴지 볼 때는 앞에서 한 세트 하나에 1회씩 감안해요. 올리고 내리는 기준 숫자와 7일이라는 기간은 앱 규칙이에요.', [['Hickmott 2022', 'https://pubmed.ncbi.nlm.nih.gov/35038063/'], ['Refalo 2023', 'https://doi.org/10.1186/s40798-023-00554-y']]],
  ['RIR 점검 · 보정', '탐색적 메타분석 · 리뷰 · 현장 방법 · 앱 규칙', '사람들은 RIR(실패까지 남은 횟수)을 평균 1회쯤 적게 어림했고, 경력이 짧을수록 덜 정확하다는 보고도 있어요. 그래서 가끔 끝까지 가도 안전한 운동의 마지막 세트를 끝까지 가서, 2개 남았다고 느낀 시점과 실제 횟수의 차이를 재요. 최근 3번의 가운데 값만큼 RIR을 보정해서 읽어요(2번 점검한 뒤부터, 최대 2개). 재서 보정하는 방법과 숫자는 현장 방법과 앱 규칙이에요. 이렇게 보정하면 운동 결과가 더 좋아진다는 연구는 확인하지 못했어요. 그래서 무게를 자동으로 올리는 데에는 쓰지 않아요.', [['Halperin 2022', 'https://pubmed.ncbi.nlm.nih.gov/34542869/'], ['Helms 2020', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7706636/']]],
  ['몸 기록', '현장 방법', '몸무게와 둘레(팔, 가슴, 허리, 허벅지)를 한 달에 한 번쯤 남길 수 있어요. 둘레에는 근육뿐 아니라 지방과 수분도 들어가고, 재는 자리와 시간에 따라 달라져요. 확인한 연구 없이 넣은 기능이라서 앱은 이 숫자로 판정하지 않고 변화만 보여 줘요.', []],
  ['단백질', '메타분석', '근력 운동을 하는 성인 연구 49개를 모았을 때, 단백질을 더 먹으면 근육이 조금 더 늘었지만 하루에 체중 1kg당 1.6g쯤을 넘기면 더 늘지 않았어요.', [['Morton 2018', 'https://pubmed.ncbi.nlm.nih.gov/28698222/']]],
  ['유산소와 같이 하기', '메타분석', '연구 43개를 모았을 때, 유산소를 같이 해도 근육 크기와 최대 근력이 느는 정도는 비슷했어요. 빠르게 힘을 내는 능력은 덜 늘었고, 같은 시간에 이어서 할 때 더 그랬어요.', [['Schumann 2022', 'https://pubmed.ncbi.nlm.nih.gov/34757594/']]],
  ['청소년 근력 운동', '전문가 합의', '미국소아과학회와 국제 전문가들은 지도를 받으며 자세부터 배우면 어린이와 청소년도 근력 운동으로 좋아질 수 있다고 봐요. 이 앱이 쓰는 숫자 기준은 대부분 18세 이상 연구라서, 18세 미만에게는 끝까지 가는 세트를 권하지 않아요(앱 규칙).', [['AAP 2020', 'https://pubmed.ncbi.nlm.nih.gov/32457216/'], ['국제 합의문 2014', 'https://pubmed.ncbi.nlm.nih.gov/24055781/']]]
];

/* ---------- state ---------- */
const S = { tab: 'home', plan: null, sessions: [], hist: {}, active: null, sel: null, pex: null, pm: 'e', open: null, peOpen: null, edDay: null, edWanted: null, pk: null, rest: null, loaded: false, slow: false, dberr: null, localNote: false, lsFail: false, dirty: false, undo: null, woWanted: false, cd: null, cx: null };
const store = { mode: 'loading', ready: false, docs: {}, col: null, timer: 0 };
const LSK = 'nobler-log-v1';
const inClaude = !!(window.claude && window.claude.use);
const exInfo = id => LIBM[id] || ((S.plan && S.plan.custom) || []).find(c => c.id === id) || null;
const exName = (id, fb) => (exInfo(id) || {}).name || fb || '운동';
/* assisted lifts keep their kg below zero (less help = heavier = progress); people see and type the help as a plain number */
const ASSIST = new Set(['apullup']), isAs = e => ASSIST.has(e);
const wShow = (e, w) => w == null || w === '' ? '' : fmt(toU(e, isAs(e) ? -w : +w));
const wTake = (e, v) => { const n = num(v); if (n == null) return null; const k = fromU(e, n); return isAs(e) && k ? -k : k; };
const wStrE = (e, w) => inU(e, wStr(toU(e, w)));
/* holds are timed in seconds; one-side lifts keep left and right reps and the weaker side drives progression */
const TIMED = new Set(['plank', 'sideplank', 'deadhang']);
const isT = e => TIMED.has(e);
const ru = e => isT(e) ? '초' : '회';
/* one-arm lifts log left and right apart, kg and reps each; one-leg lifts log both legs with one weight */
const ARM1 = new Set(['dbrow', 'carow1', 'latpull1', 'cablelat1', 'pushdown1', 'conccurl']), LEG1 = new Set(['bulgarian', 'rlunge', 'stepup', 'gkick', 'standcurl']);
const ARM_RE = /원암|한\s*팔|외팔|싱글\s*암|one[\s-]?arm|single[\s-]?arm/i, LEG_RE = /원레그|한\s*다리|외발|싱글\s*레그|one[\s-]?leg|single[\s-]?leg|피스톨/i;
const oneSide = e => { if (ARM1.has(e)) return 'arm'; if (LEG1.has(e)) return 'leg'; const n = (exInfo(e) || {}).name || ''; return ARM_RE.test(n) ? 'arm' : LEG_RE.test(n) ? 'leg' : ''; };
const uniOk = e => !isT(e) && !isAs(e) && (!!oneSide(e) || ((exInfo(e) || {}).eq !== '바벨' && !/^smith/.test(e)));
const uniOf = it => uniOk(it.e) && (it.uni != null ? !!it.uni : !!oneSide(it.e));
const sepOf = it => uniOf(it) && (it.sep != null ? !!it.sep : oneSide(it.e) === 'arm');
const setVol = t => (Array.isArray(t.lr) ? (Array.isArray(t.ws) ? Math.max(0, +t.ws[0] || 0) * (+t.lr[0] || 0) + Math.max(0, +t.ws[1] || 0) * (+t.lr[1] || 0) : Math.max(0, num(t.w) || 0) * ((+t.lr[0] || 0) + (+t.lr[1] || 0))) : Math.max(0, num(t.w) || 0) * (num(t.r) || 0)) + dropVol(t);
/* the right side as a slot of its own: its kg and reps, its side of every logged set */
const sideNote = id => { const o = oneSide(id); if (o === 'arm') toast('원암 운동이라 왼쪽·오른쪽 무게와 횟수를 따로 정하고 기록해요'); else if (o === 'leg') toast('한쪽씩 하는 운동이라 왼쪽·오른쪽 횟수를 따로 기록해요'); };
function unSep(it) { delete it.w2; delete it.reps2; (it.list || []).forEach(q => { delete q.w2; delete q.r2; }); }
function sideItem(it, S) {
  if (S === 'L') return Object.assign({}, it, { _side: 'L' });
  const v = (a, b) => a != null && a !== '' ? a : b;
  return Object.assign({}, it, { _side: 'R', w: v(it.w2, it.w), reps: v(it.reps2, it.reps), list: (it.list || []).map(q => q.t === 'W' ? q : Object.assign({}, q, { w: v(q.w2, q.w), r: v(q.r2, q.r) })) });
}
function sideHist(h, S) {
  const k = S === 'L' ? 0 : 1, all = (h.all || []).map(t => ({ w: Array.isArray(t.ws) ? +t.ws[k] || 0 : t.w, r: Array.isArray(t.lr) ? +t.lr[k] || 0 : t.r, rir: t.rir })).filter(t => t.r > 0);
  if (!all.length) return null;
  const w = Math.max(...all.map(t => t.w)), e = m => Math.max(0, ...all.filter(t => t.w > 0 && t.r <= m).map(t => e1(t.w, t.r)));
  return Object.assign({}, h, { w, reps: all.filter(t => t.w === w).map(t => t.r), all, best: e(10), b15: e(REPX), maxr: Math.max(...all.map(t => t.r)), vol: sum(all.map(t => Math.max(0, t.w) * t.r)) });
}
/* a finished one-side set: reps per side, the weaker side as the set's reps; with sides apart also kg per side */
function uniSet(x, s, o) {
  const L = Math.round(num(s.r)) || 0, R = Math.round(num(s.r2)) || L; o.lr = [L, R]; o.r = Math.min(L, R);
  if (x.sep) { const wl = wTake(x.e, s.w) || 0, wr = s.w2 == null || s.w2 === '' ? wl : wTake(x.e, s.w2) || 0; o.ws = [wl, wr]; o.w = Math.min(wl, wr); }
}
const sessVol = ex => Math.round(sum(ex.filter(x => !isT(x.e)).flatMap(x => (x.sets || []).filter(t => t.t !== 'W')).map(setVol)));
function prevStrE(p, e) {
  if (!p) return '';
  if ((p.all || []).some(t => t.ws)) { const sd = k => { const a = p.all.map(t => ({ w: t.ws ? t.ws[k] : t.w, r: t.lr ? t.lr[k] : t.r })), ws = [...new Set(a.map(q => q.w))]; return ws.length === 1 ? `${wStrE(e, ws[0])} × ${a.map(q => q.r).join('·')}` : a.map(q => `${wStrE(e, q.w)} × ${q.r}`).join(', '); }; return `왼 ${sd(0)} · 오 ${sd(1)}`; }
  if (isT(e)) { const w = p.w; return `${w > 0 ? wStrE(e, w) + ' · ' : ''}${(p.all || []).map(t => t.r).join('·')}초`; }
  if ((p.all || []).some(t => t.lr)) { const ws = [...new Set(p.all.map(t => t.w))]; if (ws.length === 1) return inU(e, `${wStr(toU(e, ws[0]))} × ${p.all.map(t => t.lr ? t.lr.join('/') : t.r).join('·')} (왼/오)`); }
  return inU(e, prevStr(lbP(e, p)));
}
function topSetE(p, e) {
  if (!p) return '';
  { const u = (p.all || []).find(t => t.ws); if (u) return `왼 ${wStrE(e, u.ws[0])} × ${u.lr[0]} · 오 ${wStrE(e, u.ws[1])} × ${u.lr[1]}`; }
  if (isT(e)) return `${p.w > 0 ? wStrE(e, p.w) + ' · ' : ''}${p.maxr}초`;
  const u = (p.all || []).find(t => t.lr && t.w === p.w); if (u) return inU(e, `${wStr(toU(e, u.w))} × ${u.lr.join('/')}`);
  return inU(e, topSet(lbP(e, p)));
}
const muscleOf = x => { const m = (x && (x.m || LEGACY[x.g])) || 'chest'; return m === 'delts' ? 'fdelt' : m; };
const isComp = x => !!x && (x.c != null ? !!x.c : x.role !== 'I');
/* ---- weights are stored in kg; a lift whose plates, rack or stack are in pounds is shown and typed in lb ---- */
const LB = 0.45359237;
const GYM0 = { plate: '2.5', db: 'k1', pin: '5' };
const gymOf = () => Object.assign({}, GYM0, (S.plan && S.plan.gym) || {});
/* dumbbell racks are 1 kg apart up to some weight and wider above it; gyms differ, so the limit and the wider step are settings */
const DB1 = ['10', '20', '30', 'all'], dbLim = G => G.db1 === 'all' ? Infinity : DB1.includes(String(G.db1)) ? +G.db1 : 20, dbHi = G => String(G.dbHi) === '2.5' ? 2.5 : 2;
const eqx = e => (S.plan && S.plan.eqx && S.plan.eqx[e]) || {};
/* machines loaded with plates (most leg presses, hack squats, smith machines, T-bar rows) move like a bar */
const PLATE_M = new Set(['legpress', 'hack', 'vsquat', 'smithsq', 'smithbench', 'smithinc', 'tbar', 'mthrust', 'presscalf']);
const gKind = e => { const x = exInfo(e); if (!x || isAs(e)) return 'stack'; if (x.eq === '바벨' || PLATE_M.has(e)) return 'plate'; if (x.eq === '덤벨') return 'db'; if (x.eq === '맨몸') return 'bw'; return 'stack'; };
const uOf = e => { const o = eqx(e); if (o.u === 'lb' || o.u === 'kg') return o.u; const k = gKind(e), G = gymOf(); return (k === 'db' ? G.db : k === 'stack' ? G.pin : G.plate) === 'lb' ? 'lb' : 'kg'; };
const toU = (e, kg) => kg == null || kg === '' || isNaN(kg) ? kg : uOf(e) === 'lb' ? Math.round(kg / LB * 2) / 2 : +kg;
const fromU = (e, v) => v == null || v === '' ? v : uOf(e) === 'lb' ? +(v * LB).toFixed(4) : +v;
const gU = (e, g) => uOf(e) === 'lb' ? Math.round(g / LB * 10) / 10 : g;   // a spacing in the lift's unit
/* a gym can hold kg and lb gear of the same kind (kg and lb plates, kg and lb stacks): gym[k] keeps the kg spacing and
   gym[k + 'Lb'] says pounds are there too; gym[k] === 'lb' is pounds only. A lift of a mixed kind counts as kg until its
   own unit is picked (eqx[e].u); until then the lift asks which it is, where it is edited and where it is done. */
const gCat = e => { const k = gKind(e); return k === 'db' ? 'db' : k === 'stack' ? 'pin' : 'plate'; };
const gBoth = (G, k) => G[k] !== 'lb' && !!G[k + 'Lb'];
const gMix = e => gBoth(gymOf(), gCat(e));
const uCan = e => { const x = exInfo(e); return !!x && !(+x.inc === 0 && eqx(e).g == null); };   // loaded with something that has a unit
const uAsk = e => uCan(e) && gMix(e) && !eqx(e).u;
const ubtn = (e, pre) => `<button class="ub" data-a="unit-ask" data-e="${esc(e)}" aria-label="무게 단위 ${uOf(e)}, 눌러서 바꾸기">${pre || ''}${uOf(e)}${I.down}</button>`;
const uin = e => uCan(e) ? `<button class="uin" type="button" tabindex="-1" data-a="unit-ask" data-e="${esc(e)}" aria-label="무게 단위 ${uOf(e)}, 눌러서 바꾸기">${uOf(e)}</button>` : `<i>${uOf(e)}</i>`;
const uaskRow = e => !uAsk(e) ? '' : `<div class="uask" role="group" aria-label="${esc(exName(e))} 무게 단위"><span><b>이 기구는 kg인가요, 파운드인가요?</b><small>헬스장에 둘 다 있어서 물어봐요</small></span><span class="seg sm">${['kg', 'lb'].map(v => `<button data-a="unit-set" data-e="${esc(e)}" data-v="${v}" aria-pressed="false">${v}</button>`).join('')}</span></div>`;
/* the smallest change the equipment allows at this weight, in kg: a plate on each side of a bar, one plate on a belt,
   the next dumbbell on the rack, the next pin on a stack */
function gOf(e, w) {
  const x = exInfo(e), o = eqx(e), lb = uOf(e) === 'lb', G = gymOf(), L = v => +(v * LB).toFixed(4);
  if (o.g != null && o.g !== '' && +o.g >= 0) return lb ? L(+o.g) : +o.g;
  if (!x) return 2.5;
  if (+x.inc === 0) return 0;
  if (String(e).startsWith('c_') && +x.inc > 0) return +x.inc;
  const k = gKind(e), pl = +G.plate > 0 ? +G.plate : 2.5;
  if (k === 'plate') return lb ? L(5) : 2 * pl;
  if (k === 'bw') return lb ? L(2.5) : pl;
  if (k === 'db') return lb ? L(5) : G.db === 'k2' ? 2 : G.db === 'k25' ? 2.5 : (w != null && Math.abs(w) >= dbLim(G) ? dbHi(G) : 1);
  return lb ? L(10) : +G.pin > 0 ? +G.pin : 5;
}
const gSrc = (e, w) => { const o = eqx(e), x = exInfo(e), G = gymOf(), k = gKind(e), lb = uOf(e) === 'lb';
  if (o.g != null && o.g !== '') return '직접 정함';
  if (!x || +x.inc === 0) return '횟수로 늘리는 운동';
  if (String(e).startsWith('c_')) return '내가 만든 운동의 단위';
  if (k === 'plate') return lb ? '원판 2.5lb × 양쪽' : `원판 ${fmt(+G.plate > 0 ? +G.plate : 2.5)}kg × 양쪽`;
  if (k === 'bw') return lb ? '원판 2.5lb 한 장' : `원판 ${fmt(+G.plate > 0 ? +G.plate : 2.5)}kg 한 장`;
  if (k === 'db') return lb ? '덤벨 5lb 간격' : G.db === 'k2' ? '덤벨 2kg 간격' : G.db === 'k25' ? '덤벨 2.5kg 간격' : `덤벨 ${fmt(w != null && Math.abs(w) >= dbLim(G) ? dbHi(G) : 1)}kg 간격`;
  return lb ? '핀 10lb 간격' : `핀 ${fmt(+G.pin > 0 ? +G.pin : 5)}kg 간격`; };
const gWhy = (e, w) => { const o = eqx(e), k = gKind(e), u = uOf(e), g = gU(e, gOf(e, w)), pl = fmt(+gymOf().plate > 0 ? +gymOf().plate : 2.5);
  if (o.g != null && o.g !== '') return `기구 간격이 ${fmt(g)}${u}라`;
  if (k === 'plate') return u === 'lb' ? '가장 작은 원판이 2.5lb라 양쪽에 한 장씩,' : `가장 작은 원판이 ${pl}kg라 양쪽에 한 장씩,`;
  if (k === 'bw') return u === 'lb' ? '원판 한 장이 2.5lb라' : `원판 한 장이 ${pl}kg라`;
  if (k === 'db') return `다음 덤벨이 ${fmt(g)}${u} 무거워서`;
  return `핀 한 칸이 ${fmt(g)}${u}라`; };
/* how big a jump should be: 2–10% of the load (ACSM), small for the upper body and bigger for the lower body (NSCA, NASM) */
const LOWER = new Set(['quads', 'hams', 'glutes', 'adduct', 'calves']);
const lowerOf = e => { const x = exInfo(e); return !!x && LOWER.has(muscleOf(x)); };
const pctOf = e => { const x = exInfo(e), c = isComp(x); return lowerOf(e) ? (c ? 0.05 : 0.025) : (c ? 0.025 : 0.02); };
const incOf = (e, w, g) => !(g > 0) ? 0 : !(w > 0) ? g : +(Math.max(1, Math.round(pctOf(e) * w / g)) * g).toFixed(4);
const stepOf = (it, w) => { const s = num(it.step); if (s != null && s >= 0) return s; if (w === undefined) { const u = userSets(it).find(x => x.t === 'N'); w = u ? u.w : null; } return gOf(it.e, w); };
/* 135 lb is 61.23 kg: after a unit switch every weight of the lift moves to the nearest step the gear allows */
function snapW(e, kg) { if (kg == null || kg === '' || isNaN(kg)) return kg; const u = uOf(e), g = gU(e, gOf(e, +kg)) || (u === 'lb' ? 1 : 0.5), raw = u === 'lb' ? +kg / LB : +kg, v = Math.round(raw / g + 1e-9) * g; return +fromU(e, v).toFixed(4); }
function snapItem(it, dayId) {
  const t = target(it, false, dayId);
  if (it.mode === 'each') (it.list || []).forEach((q, j) => { const w = t.auto && t.sets[j] && t.sets[j].t === 'N' ? t.sets[j].w : num(q.w); if (w != null) q.w = snapW(it.e, w); });
  else { const n0 = t.sets.find(x => x.t === 'N'), w = t.auto && n0 ? n0.w : num(it.w); if (w != null) it.w = snapW(it.e, w); }
  if (t.auto) it.wAt = Date.now();
  (it.rnd || []).forEach(g => g && Array.isArray(g.q) && g.q.forEach(q => { if (q && q.o != null) q.o = snapW(it.e, q.o); }));
}
const slots = () => S.plan ? S.plan.days.flatMap(d => d.ex.map(it => ({ it, d }))) : [];
const setEqx = (e, patch) => { const p = S.plan; if (!p) return; p.eqx = p.eqx || {}; const o = Object.assign({}, p.eqx[e] || {}, patch); for (const k of Object.keys(o)) if (o[k] == null) delete o[k]; if (Object.keys(o).length) p.eqx[e] = o; else delete p.eqx[e]; };
const inU = (e, t) => e && uOf(e) === 'lb' ? String(t).replace(/kg/g, 'lb') : t;
const lbP = (e, p) => !p || !e || uOf(e) !== 'lb' ? p : Object.assign({}, p, { w: toU(e, p.w), all: (p.all || []).map(t => Object.assign({}, t, { w: toU(e, t.w), d: t.d && t.d.map(q => Object.assign({}, q, { w: toU(e, q.w) })) })) });
/* A lift's unit changes in three places: its own switch, the gym's settings and a new first setup. Weights typed into
   today's workout are text in the lift's unit, so they are read as kg before the change and written back after it:
   finished sets keep what was lifted (to 0.5 lb), sets still to do move to the nearest weight the gear allows. */
function unitShift(change) {
  const a = S.active, u0 = new Map(slots().map(o => [o.it, uOf(o.it.e)]));
  const held = !a ? [] : a.ex.map(x => { const k = uOf(x.e) === 'lb' ? LB : 1;
    return { x, u: uOf(x.e), sets: x.sets.map(s => ({ w: wTake(x.e, s.w), w2: s.w2 != null ? wTake(x.e, s.w2) : null, d: (s.d || []).map(q => ({ w: wTake(x.e, q.w), o: q.o == null || q.o === '' ? null : +(+q.o * k).toFixed(4) })) })) }; });
  change();
  slots().forEach(o => { if (u0.get(o.it) !== uOf(o.it.e)) snapItem(o.it, o.d.id); });
  let n = 0;
  for (const h of held) {
    const x = h.x, e = x.e; if (uOf(e) === h.u) continue; n++;
    const put = (kg, done) => kg == null ? '' : wShow(e, done || !kg ? kg : snapW(e, kg));
    x.sets.forEach((s, j) => { const k = h.sets[j];
      s.w = put(k.w, s.done); if (s.w2 != null) s.w2 = put(k.w2, s.done);
      (s.d || []).forEach((q, m) => { q.w = put(k.d[m].w, q.done); if (k.d[m].o != null) q.o = gU(e, snapW(e, k.d[m].o)); }); });
    const it = x.iid ? (slots().find(o => o.it.id === x.iid) || {}).it : null;
    try { const f = mkEx0(it || newItem(e), a.deload, a.dayId, !it); x.prev = f.prev; x.step = f.step; if (it) { x.why = f.why; x.tg = f.tg; } } catch (err) { /* the numbers are right either way; only the notes would stay in the old unit */ }
  }
  savePlan();                 // first: writing the workout re-reads the routine from storage unless a routine save is already waiting
  if (n) saveActive(true);
  return n;
}
/* '' nothing to do · 'kept' the lift already used this unit and now it is on record · 'moved' the unit changed */
function setUnit(e, v) {
  if ((v !== 'kg' && v !== 'lb') || !S.plan || !uCan(e)) return '';
  if (uOf(e) === v) { if (!uAsk(e)) return ''; setEqx(e, { u: v }); savePlan(); return 'kept'; }
  unitShift(() => setEqx(e, { u: v, g: null, bar: null })); clearWEdit(); savePlan();
  return 'moved';
}
function applyUnit(e, v) {
  const r = setUnit(e, v); if (!r) return;
  if (!ED.hidden) renderEd(); else renderMain();
  if (S.active && !WO.hidden) rerenderWO();
  if (!OV.hidden && OV.querySelector('.gymv')) openGym();
  toast(r === 'moved' ? `${exName(e)} 무게를 ${v}로 바꾸고 가장 가까운 무게로 맞췄어요` : `${exName(e)} · ${v === 'lb' ? '파운드' : 'kg'} 기구로 정했어요`);
}
async function unitDlg(e) {
  if (!S.plan || !uCan(e)) return;
  const u = uOf(e), r = await dialog({ title: `${exName(e)} 무게 단위`, text: '기구에 적힌 단위를 골라요. 이 운동만 바뀌고, 기록은 kg로 저장해요.', acts: [{ v: 'kg', label: 'kg', cls: 'ghost', on: u === 'kg' }, { v: 'lb', label: '파운드 (lb)', cls: 'ghost', on: u === 'lb' }, { v: 'no', label: '닫기', cls: 'ghost' }] });
  if (r.v === 'kg' || r.v === 'lb') applyUnit(e, r.v);
}
/* drop and ascending rounds: done right after a working set with no rest. For each working set the user picks
   기본, 어센딩 or 드롭 and lists the rounds under it. A round keeps its kg as a difference from that set's weight,
   so it follows the progression; reps left blank mean 최대한. */
const DROP_MAX = 4;
const jumpOf = step => { const s = step > 0 ? step : 0.5; return +(s <= 2.5 ? s * 2 : s).toFixed(2); };
/* kg taken off per drop until the user types one: about 20% of the set, what the studies used */
function autoDrop(w, step) { const s = step > 0 ? step : 0.5; return w > 0 ? Math.max(s, rnd(w * 0.2, s)) : jumpOf(step); }
const fxLab = fx => ({ d: '드롭', a: '어센딩', da: '드롭·어센딩' }[fx] || '');
const RKN = { d: '드롭', a: '어센딩' };
