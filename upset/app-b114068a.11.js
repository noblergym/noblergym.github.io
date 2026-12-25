function relStrength(bw) {
  return Object.entries(S.hist).map(([e, H]) => ({ e, b: Math.max(0, ...H.slice(0, 3).map(h => h.best || 0)) }))
    .filter(o => o.b > 0 && isComp(exInfo(o.e)) && !BWL.has(o.e) && (exInfo(o.e) || {}).eq !== '맨몸').sort((a, b) => b.b - a.b).slice(0, 4).map(o => ({ e: o.e, n: exName(o.e), b: o.b, r: o.b / bw }));
}
function openReport() {
  const p = S.plan; if (!p) return;
  const r = weekReport(), ms = MORDER.filter(k => r.planned.has(k) || r.mus[k]), me = p.me || {}, rel = me.w > 0 ? relStrength(me.w) : [], st = meStats(me);
  const bars = ms.map(k => { const v = r.mus[k] || 0; return `<div class="mb"><span>${MUS[k]}</span><div class="mbar"><i${v < 10 ? ' class="low"' : ''} style="width:${Math.min(100, v / 20 * 100)}%"></i></div><b>${fmt(v)}</b></div>`; }).join('');
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="ov-close" aria-label="닫기">${I.back}</button><div class="ovt"><b>주간 리포트</b><span>${me.nick ? `${esc(me.nick)}님 · ` : ''}최근 7일</span></div></header>
<div class="wrap su"><div class="card">${isCoach() ? `<p class="lab vi">다음에 집중할 한 가지</p><p class="cf">${esc(weekFocus(r))}</p>` : '<p class="lab vi">최근 7일</p>'}
<div class="st3"><div><b>${r.n}${r.plan ? `<small>/${r.plan}</small>` : ''}</b><span>운동</span></div><div><b>${r.sets}</b><span>본세트</span></div><div><b>${r.vol.toLocaleString('ko-KR')}</b><span>든 무게 kg</span></div></div></div>
<div class="card"><p class="lab">근육별 세트</p>${bars || '<p class="empty-t">기록이 쌓이면 보여요</p>'}<p class="hint mt">세로선이 주 10세트예요. 보조로 쓰인 근육은 0.5세트로 셌어요.</p></div>
${isCoach() && r.st.length ? `<div class="card"><p class="lab">정체 종목</p>${r.st.map(o => `<div class="lr static">${thumb(o.it.e, 'sm')}<span class="n">${esc(exName(o.it.e))}<small>${esc(wStrE(o.it.e, o.st.w))}에서 3번째 제자리</small></span><button class="lk vi" data-a="coach" data-d="${o.di}" data-x="${o.xi}">방법 보기</button></div>`).join('')}</div>` : ''}
${rel.length ? `<div class="card"><p class="lab">체중 대비 근력</p>${rel.map(o => `<div class="lr static">${thumb(o.e, 'sm')}<span class="n">${esc(o.n)}<small>추정 1RM ${fmt(Math.round(o.b))}kg</small></span><b>${o.r.toFixed(2)}배</b></div>`).join('')}${st && st.ffmi ? `<p class="hint mt">제지방량 ${fmt(Math.round(st.lean * 10) / 10)}kg · 제지방 지수(FFMI) ${st.ffmi.toFixed(1)}</p>` : ''}<p class="hint mt">몸무게 ${fmt(me.w)}kg 기준이에요. <button class="lk vi inl" data-a="me-open" data-v="w">몸 정보 수정</button></p></div>` : `<div class="card"><p class="lab">체중 대비 근력</p><p class="hint">몸무게를 넣으면 추정 1RM이 체중의 몇 배인지 보여 줘요.</p><button class="btn sub mt" data-a="me-open" data-v="w">몸무게 넣기</button></div>`}</div>`;
  OV.hidden = false; OV.scrollTop = 0; syncLock();
}

/* ---- coaching: form cues (two points and the usual mistake) ---- */
const CUE = {
  carow1: ['손잡이 하나를 잡고 반대 손은 무릎이나 기둥을 짚어요', '어깨를 내린 채 팔꿈치를 뒤로 당겨요', '몸통을 돌려서 당기기'],
  latpull1: ['손잡이 하나를 머리 위에서 잡고 몸을 살짝 기울여요', '팔꿈치를 옆구리 쪽으로 끌어내려요', '몸을 옆으로 비틀어 반동 쓰기'],
  cablelat1: ['케이블 옆에 서서 반대 손으로 손잡이를 잡아요', '팔꿈치를 살짝 굽힌 채 어깨 높이까지 옆으로 들어요', '어깨를 으쓱 올리며 들기'],
  pushdown1: ['손잡이 하나를 잡고 팔꿈치를 옆구리에 붙여요', '팔꿈치만 움직여 끝까지 펴요', '팔꿈치가 앞뒤로 움직이기'],
  conccurl: ['앉아서 팔꿈치를 허벅지 안쪽에 대요', '팔꿈치를 고정한 채 덤벨을 어깨 쪽으로 감아올려요', '상체를 뒤로 젖혀 들기'],
  plank: ['팔꿈치를 어깨 바로 아래에 두고 머리부터 발까지 일자로 만들어요', '배와 엉덩이에 힘을 줘서 허리가 처지지 않게 버텨요', '엉덩이를 높이 들거나 허리를 꺾기'],
  sideplank: ['팔꿈치를 어깨 바로 아래에 두고 옆으로 누워요', '엉덩이를 들어 머리부터 발까지 일자로 버텨요', '엉덩이가 아래로 처지기'],
  deadhang: ['어깨너비로 바를 잡고 팔을 펴서 매달려요', '어깨를 살짝 끌어내려 힘을 유지해요', '반동을 주거나 발로 땅을 짚기'],
  bench: ['어깨뼈를 모아 내리고 가슴을 든 채 발로 바닥을 밀어요', '바는 가슴 아래쪽으로 내리고 팔꿈치는 몸통과 45~70도', '엉덩이가 뜨거나 바를 가슴에 튕기기'],
  incbench: ['벤치는 30도 정도, 어깨뼈를 모아 고정해요', '바는 쇄골 아래 윗가슴으로 내려요', '각도가 너무 높아 어깨 운동이 되는 것'],
  dbbench: ['덤벨을 가슴 옆까지 내리고 손목은 팔꿈치 위에 둬요', '올리면서 살짝 모으되 부딪치지 않게 해요', '팔꿈치를 어깨 높이로 벌리기'],
  incdb: ['벤치는 30도 정도, 어깨뼈를 모아 고정해요', '윗가슴 옆까지 깊게 내리고 같은 길로 밀어요', '허리를 과하게 꺾어 각도를 없애기'],
  chestpress: ['손잡이가 가슴 중간 높이에 오게 의자를 맞춰요', '어깨뼈를 등받이에 붙인 채 밀어요', '어깨가 앞으로 말리며 밀기'],
  dips: ['상체를 살짝 숙이고 어깨가 팔꿈치 높이까지 내려가요', '어깨를 내려 고정하고 팔꿈치를 끝까지 펴요', '어깨가 으쓱 올라가거나 너무 깊이 내려가기'],
  pushup: ['머리부터 발뒤꿈치까지 일직선으로 버텨요', '가슴이 바닥 가까이 갈 때까지, 팔꿈치는 45도쯤', '허리가 처지거나 엉덩이가 솟기'],
  pecdeck: ['팔꿈치를 살짝 굽힌 채 고정해요', '가슴으로 모으고 끝에서 잠깐 멈춰요', '어깨가 앞으로 말리기'],
  cablefly: ['한 발을 앞에 두고 팔꿈치 각도를 고정해요', '가슴 앞에서 손을 모으고 천천히 벌려요', '팔을 굽혔다 펴며 프레스처럼 밀기'],
  dbfly: ['팔꿈치를 살짝 굽힌 각도 그대로 움직여요', '가슴이 늘어나는 지점까지만 내려요', '너무 깊이 내려 어깨에 부담 주기'],
  row: ['엉덩이를 뒤로 빼 상체를 숙이고 허리는 곧게 펴요', '바를 배꼽 쪽으로 당기며 팔꿈치를 뒤로 보내요', '상체를 세우며 반동으로 당기기'],
  pullup: ['어깨를 먼저 내리고 가슴을 바 쪽으로 끌어올려요', '턱이 바 위로 올 때까지, 내려올 땐 팔을 다 펴요', '반동으로 올라가거나 반만 내려오기'],
  apullup: ['무릎을 패드에 올리고 어깨를 먼저 내려요', '턱이 바 위로 올 때까지 당기고, 팔을 다 펴서 내려와요', '패드를 발로 밀며 반동으로 올라가기'],
  wpullup: ['벨트나 덤벨을 다리 사이에 단단히 고정해요', '어깨를 먼저 내리고 턱이 바 위로 올 때까지 당겨요', '무게 때문에 반만 내려오거나 다리를 흔들기'],
  chinup: ['손바닥이 나를 보게 어깨너비로 잡아요', '팔꿈치를 옆구리로 당기며 가슴을 바 쪽으로', '어깨가 귀 쪽으로 으쓱하기'],
  latpull: ['가슴을 들고 상체는 살짝만 뒤로 기울여요', '바를 윗가슴으로 당기며 팔꿈치를 아래로 내려요', '몸을 크게 젖혀 반동 쓰기'],
  cablerow: ['허리를 세우고 가슴을 편 채 시작해요', '손잡이를 배꼽으로 당기며 어깨뼈를 모아요', '상체가 앞뒤로 크게 흔들리기'],
  dbrow: ['한 손과 무릎을 벤치에 두고 등은 평평하게', '덤벨을 골반 쪽으로 당기며 팔꿈치를 뒤로', '몸통을 비틀어 올리기'],
  tbar: ['허리를 곧게 편 채 상체를 숙여 고정해요', '가슴 쪽으로 당기며 어깨뼈를 모아요', '허리가 둥글게 말리기'],
  mrow: ['가슴을 패드에 붙이고 손잡이 높이를 맞춰요', '팔꿈치를 뒤로 보내며 어깨뼈를 모아요', '가슴이 패드에서 떨어지기'],
  pullover: ['팔을 거의 편 채 상체를 살짝 숙여요', '바를 허벅지 쪽으로 원을 그리며 내려요', '팔꿈치를 굽혀 삼두로 누르기'],
  ohp: ['엉덩이와 배에 힘을 주고 바는 쇄골 위에서 시작해요', '바를 얼굴 가까이 수직으로 올려 머리 위에서 잠가요', '허리를 뒤로 꺾어 밀기'],
  dbpress: ['덤벨은 귀 옆 높이에서, 팔뚝은 수직으로 세워요', '머리 위로 밀고 천천히 내려요', '허리가 등받이에서 뜨기'],
  mpress: ['손잡이가 어깨 높이에 오게 의자를 맞춰요', '등을 붙이고 팔꿈치가 손목 아래에 오게 밀어요', '어깨를 으쓱하며 밀기'],
  lateral: ['팔꿈치를 살짝 굽히고 어깨 높이까지만 올려요', '팔꿈치가 손보다 먼저 올라간다는 느낌으로', '반동을 쓰거나 승모근으로 으쓱하기'],
  cablelat: ['케이블이 몸 앞이나 뒤로 지나가게 서요', '어깨 높이까지 올리고 천천히 내려요', '몸을 기울여 반동 쓰기'],
  mlateral: ['패드가 팔꿈치 바로 위에 닿게 앉아요', '팔꿈치로 민다는 느낌으로 어깨 높이까지', '어깨를 으쓱하며 올리기'],
  frontraise: ['팔을 거의 편 채 어깨 높이까지 올려요', '몸통을 고정하고 천천히 내려요', '허리 반동으로 올리기'],
  reardelt: ['가슴을 패드에 붙이고 팔은 어깨 높이로', '팔을 옆으로 벌리며 팔꿈치를 뒤로 보내요', '어깨뼈만 모으고 팔은 안 벌어지기'],
  dbrear: ['상체를 수평 가까이 숙이고 등은 곧게 펴요', '새끼손가락 쪽을 들며 옆으로 벌려요', '상체를 들며 반동 쓰기'],
  cablerear: ['케이블을 교차해 잡고 팔은 어깨 높이로', '팔꿈치를 살짝 굽힌 채 뒤로 벌려요', '몸을 뒤로 젖히기'],
  facepull: ['로프를 얼굴 높이에서 당겨요', '팔꿈치를 높게 유지하며 손을 귀 옆으로 가져와요', '무게가 무거워 몸이 뒤로 넘어가기'],
  shrug: ['팔은 편 채 어깨를 귀 쪽으로 곧게 올려요', '위에서 잠깐 멈추고 천천히 내려요', '어깨를 빙글 돌리기'],
  squat: ['발은 어깨너비, 숨을 들이마셔 배를 단단히 해요', '무릎을 발끝 방향으로 보내며 허벅지가 수평 아래까지', '무릎이 안으로 모이거나 뒤꿈치가 뜨기'],
  frontsq: ['바를 어깨 앞에 올리고 팔꿈치를 높이 들어요', '상체를 세운 채 곧게 앉아요', '팔꿈치가 떨어져 상체가 숙여지기'],
  legpress: ['발은 어깨너비로 발판 가운데에 둬요', '엉덩이를 붙인 채 무릎이 90도보다 조금 더 굽을 때까지', '엉덩이가 말려 뜨거나 무릎을 완전히 잠그기'],
  hack: ['등과 엉덩이를 패드에 붙여요', '허벅지가 수평 아래로 내려갈 때까지 앉아요', '뒤꿈치가 뜨기'],
  smithsq: ['발을 바보다 살짝 앞에 둬요', '등을 곧게 편 채 허벅지가 수평이 될 때까지', '무릎이 안으로 모이기'],
  bulgarian: ['뒷발을 벤치에 올리고 앞발은 충분히 앞에 둬요', '앞다리로 수직으로 내려갔다 올라와요', '앞무릎이 안으로 무너지기'],
  lunge: ['보폭을 넉넉히 잡고 상체는 세워요', '뒷무릎이 바닥 가까이 갈 때까지 내려가요', '보폭이 좁아 뒤꿈치가 뜨기'],
  legext: ['무릎 관절을 기계 축에 맞춰 앉아요', '다 편 지점에서 잠깐 멈추고 천천히 내려요', '엉덩이가 뜨며 반동 쓰기'],
  deadlift: ['바는 발 중간 위, 정강이에 가깝게 둬요', '등을 곧게 편 채 다리로 바닥을 밀며 일어나요', '허리가 둥글게 말리거나 바가 몸에서 멀어지기'],
  rdl: ['무릎은 살짝만 굽히고 엉덩이를 뒤로 빼요', '바를 다리에 붙여 정강이 중간까지, 등은 곧게', '허리를 말아 더 내려가려 하기'],
  hipthrust: ['어깨뼈 아래를 벤치에 대고 발은 무릎 아래에 둬요', '턱을 당기고 엉덩이를 조여 몸통이 수평이 될 때까지', '허리를 꺾어 올리기'],
  legcurl: ['무릎을 기계 축에 맞추고 골반을 패드에 붙여요', '뒤꿈치를 엉덩이 쪽으로 당기고 천천히 펴요', '엉덩이가 들리기'],
  seatcurl: ['허벅지 패드를 단단히 고정해요', '끝까지 굽히고 천천히 돌아와요', '상체 반동 쓰기'],
  abduct: ['허리를 세우고 등을 붙여요', '무릎을 바깥으로 밀고 천천히 모아요', '반동으로 튕기기'],
  cgbench: ['손은 어깨너비로 잡고 팔꿈치를 몸 가까이 둬요', '바를 아랫가슴으로 내리고 팔꿈치를 끝까지 펴요', '손을 너무 좁게 잡아 손목이 꺾이기'],
  pushdown: ['팔꿈치를 옆구리에 고정해요', '끝까지 펴고 천천히 가슴 높이까지 올려요', '어깨와 몸으로 누르기'],
  ohext: ['팔꿈치를 머리 옆에 고정해요', '팔꿈치만 펴고, 깊게 굽혀 늘려 줘요', '팔꿈치가 옆으로 벌어지기'],
  skull: ['위팔을 살짝 뒤로 기울여 고정해요', '바를 이마 위쪽으로 내리고 팔꿈치만 펴요', '팔꿈치가 벌어지거나 위팔이 움직이기'],
  bbcurl: ['팔꿈치를 옆구리에 고정하고 손목은 곧게 펴요', '끝까지 올리고 천천히 다 펴요', '허리 반동을 쓰거나 팔꿈치가 앞으로 나가기'],
  dbcurl: ['팔꿈치를 고정하고 올리면서 손바닥을 위로 돌려요', '천천히 내려 팔을 다 펴요', '어깨를 들썩이기'],
  hammer: ['손바닥이 서로 마주 보게 잡아요', '팔꿈치를 고정하고 어깨 쪽으로 올려요', '반동으로 휘두르기'],
  inccurl: ['벤치는 45~60도, 팔을 몸 뒤로 늘어뜨려요', '위팔을 고정한 채 팔꿈치만 굽혀요', '팔꿈치가 앞으로 따라 나오기'],
  cablecurl: ['팔꿈치를 옆구리에 고정해요', '끝까지 당기고 저항을 느끼며 천천히 펴요', '몸을 뒤로 젖히기'],
  preacher: ['겨드랑이를 패드에 붙이고 위팔을 고정해요', '다 펴기 직전까지 내리고 끝까지 올려요', '엉덩이를 들며 반동 쓰기'],
  calf: ['발 앞쪽으로 서서 뒤꿈치를 깊게 내려요', '끝까지 올라가 잠깐 멈춰요', '무릎을 굽혀 튕기기'],
  seatcalf: ['패드를 무릎 바로 위에 올려요', '깊게 내렸다가 끝까지 올려요', '반만 움직이기'],
  cablecrunch: ['무릎을 꿇고 엉덩이 높이를 고정해요', '등을 둥글게 말며 팔꿈치를 무릎 쪽으로', '엉덩이를 뒤로 빼며 팔로 당기기'],
  legraise: ['어깨를 내려 고정하고 매달려요', '골반을 말아 올리며 다리를 올려요', '몸을 흔들어 반동 쓰기'],
  crunch: ['허리 아래쪽은 바닥에 붙여요', '갈비뼈를 골반 쪽으로 말아 올려요', '손으로 목을 당기기']
};
/* ---- similar exercises, for when a gym lacks one ----
   Pattern 'family.variant': the same string is the same movement on other equipment; the same family is a close
   variation (bench angle, arm or knee position) that studies found grows a different region. A candidate must also
   share the target, so a shrug never stands in for a row. */
const LIBX = [ /* [listed after, row]: equipment variants so most movements have another way to do them */
  ['chestpress', ['smithbench', '스미스 머신 벤치프레스', '가슴', '머신', 1, 2.5, 'chest', 'triceps fdelt']],
  ['smithbench', ['smithinc', '스미스 머신 인클라인 프레스', '가슴', '머신', 1, 2.5, 'chest', 'triceps fdelt']],
  ['shrug', ['bbshrug', '바벨 슈러그', '어깨', '바벨', 0, 5, 'back', '']],
  ['smithsq', ['goblet', '고블릿 스쿼트', '하체', '덤벨', 1, 2, 'quads', 'hams']],
  ['rdl', ['dbrdl', '덤벨 루마니안 데드리프트', '하체', '덤벨', 1, 2, 'hams', '']],
  ['hipthrust', ['mthrust', '힙 쓰러스트 머신', '하체', '머신', 1, 5, 'hams', '']],
  ['abduct', ['cableabd', '케이블 힙 어브덕션', '하체', '케이블', 0, 2.5, 'hams', '']],
  ['ohext', ['dbohext', '덤벨 오버헤드 익스텐션', '팔', '덤벨', 0, 1, 'triceps', '']],
  ['seatcalf', ['presscalf', '레그 프레스 카프 레이즈', '종아리·복근', '머신', 0, 5, 'calves', '']],
  ['presscalf', ['dbcalf', '덤벨 카프 레이즈', '종아리·복근', '덤벨', 0, 2, 'calves', '']],
  ['cablecrunch', ['abmachine', '머신 크런치', '종아리·복근', '머신', 0, 2.5, 'abs', '']],
  ['legraise', ['lyingraise', '라잉 레그 레이즈', '종아리·복근', '맨몸', 0, 0, 'abs', '']],
  ['pullover', ['backext', '백 익스텐션', '등', '맨몸', 0, 2.5, 'back', 'hams']],
  ['backext', ['yraise', 'Y 레이즈', '등', '덤벨', 0, 1, 'back', '']],
  ['row', ['apullup', '어시스트 풀업', '등', '머신', 1, 5, 'back', 'biceps']],
  ['pullup', ['wpullup', '중량 풀업', '등', '맨몸', 1, 2.5, 'back', 'biceps']],
  ['cableabd', ['adductm', '힙 어덕션', '하체', '머신', 0, 5, 'adduct', '']],
  ['adductm', ['cableadd', '케이블 힙 어덕션', '하체', '케이블', 0, 2.5, 'adduct', '']],
  ['preacher', ['wristcurl', '덤벨 리스트 컬', '팔', '덤벨', 0, 1, 'forearm', '']],
  ['wristcurl', ['bbwrist', '바벨 리스트 컬', '팔', '바벨', 0, 2.5, 'forearm', '']],
  ['crunch', ['woodchop', '케이블 우드찹', '종아리·복근', '케이블', 0, 2.5, 'abs', '']],
  ['woodchop', ['sidebend', '덤벨 사이드 벤드', '종아리·복근', '덤벨', 0, 2, 'abs', '']],
  ['sidebend', ['plank', '플랭크', '종아리·복근', '맨몸', 0, 0, 'abs', '']],
  ['dbrow', ['carow1', '원암 케이블 로우', '등', '케이블', 1, 2.5, 'back', 'biceps']],
  ['latpull', ['latpull1', '원암 랫풀다운', '등', '케이블', 1, 2.5, 'back', 'biceps']],
  ['cablelat', ['cablelat1', '원암 케이블 레터럴 레이즈', '어깨', '케이블', 0, 2.5, 'sdelt', '']],
  ['pushdown', ['pushdown1', '원암 케이블 푸시다운', '팔', '케이블', 0, 2.5, 'triceps', '']],
  ['hammer', ['conccurl', '컨센트레이션 컬', '팔', '덤벨', 0, 1, 'biceps', '']],
  ['plank', ['sideplank', '사이드 플랭크', '종아리·복근', '맨몸', 0, 0, 'abs', '']],
  ['bbwrist', ['deadhang', '데드행', '팔', '맨몸', 0, 0, 'forearm', '']],
  /* v15 */
  ['incdb', ['decbench', '디클라인 벤치프레스', '가슴', '바벨', 1, 2.5, 'chest', 'triceps fdelt']],
  ['decbench', ['decdb', '디클라인 덤벨 프레스', '가슴', '덤벨', 1, 2, 'chest', 'triceps fdelt']],
  ['chestpress', ['incpress', '인클라인 체스트 프레스 머신', '가슴', '머신', 1, 5, 'chest', 'triceps fdelt']],
  ['dbfly', ['incfly', '인클라인 덤벨 플라이', '가슴', '덤벨', 0, 2, 'chest', '']],
  ['incfly', ['dbpullover', '덤벨 풀오버', '가슴', '덤벨', 0, 2, 'chest', 'back']],
  ['mrow', ['hirow', '하이 로우 머신', '등', '머신', 1, 5, 'back', 'biceps rdelt']],
  ['hirow', ['invrow', '인버티드 로우', '등', '맨몸', 1, 0, 'back', 'biceps rdelt']],
  ['backext', ['superman', '슈퍼맨', '등', '맨몸', 0, 0, 'back', 'hams']],
  ['dbpress', ['arnold', '아놀드 프레스', '어깨', '덤벨', 1, 2, 'fdelt', 'triceps sdelt']],
  ['mlateral', ['uprow', '업라이트 로우', '어깨', '바벨', 1, 2.5, 'sdelt', 'back']],
  ['goblet', ['dbsquat', '덤벨 스쿼트', '하체', '덤벨', 1, 2, 'quads', 'hams']],
  ['dbsquat', ['airsq', '맨몸 스쿼트', '하체', '맨몸', 1, 0, 'quads', 'hams']],
  ['hack', ['vsquat', 'V 스쿼트 머신', '하체', '머신', 1, 5, 'quads', 'hams']],
  ['lunge', ['rlunge', '리버스 런지', '하체', '덤벨', 1, 2, 'quads', 'hams']],
  ['rlunge', ['stepup', '스텝업', '하체', '덤벨', 1, 2, 'quads', 'hams']],
  ['legext', ['sissy', '시시 스쿼트', '하체', '맨몸', 0, 0, 'quads', '']],
  ['deadlift', ['sumo', '스모 데드리프트', '하체', '바벨', 1, 5, 'hams', 'back quads']],
  ['dbrdl', ['goodm', '굿모닝', '하체', '바벨', 1, 2.5, 'hams', 'back']],
  ['mthrust', ['gbridge', '글루트 브릿지', '하체', '맨몸', 0, 0, 'hams', '']],
  ['gbridge', ['gkick', '케이블 글루트 킥백', '하체', '케이블', 0, 2.5, 'hams', '']],
  ['seatcurl', ['standcurl', '스탠딩 레그 컬', '하체', '머신', 0, 2.5, 'hams', '']],
  ['cgbench', ['mdips', '딥스 머신', '팔', '머신', 1, 5, 'triceps', 'chest']],
  ['mdips', ['benchdip', '벤치 딥스', '팔', '맨몸', 1, 0, 'triceps', 'chest']],
  ['dbohext', ['kickback', '덤벨 킥백', '팔', '덤벨', 0, 1, 'triceps', '']],
  ['bbcurl', ['ezcurl', '이지바 컬', '팔', '바벨', 0, 2.5, 'biceps', '']],
  ['cablecurl', ['cablehammer', '로프 해머 컬', '팔', '케이블', 0, 2.5, 'biceps', 'forearm']],
  ['preacher', ['mcurl', '암 컬 머신', '팔', '머신', 0, 2.5, 'biceps', '']],
  ['mcurl', ['spider', '스파이더 컬', '팔', '바벨', 0, 2.5, 'biceps', '']],
  ['spider', ['revcurl', '리버스 컬', '팔', '덤벨', 0, 1, 'biceps', 'forearm']],
  ['dbcalf', ['bwcalf', '맨몸 카프 레이즈', '종아리·복근', '맨몸', 0, 0, 'calves', '']],
  ['crunch', ['situp', '디클라인 싯업', '종아리·복근', '맨몸', 0, 0, 'abs', '']],
  ['situp', ['bicycle', '바이시클 크런치', '종아리·복근', '맨몸', 0, 0, 'abs', '']],
  ['lyingraise', ['revcrunch', '리버스 크런치', '종아리·복근', '맨몸', 0, 0, 'abs', '']],
  ['revcrunch', ['rollout', '롤아웃 (ab 슬라이드)', '종아리·복근', '맨몸', 0, 0, 'abs', '']],
  ['woodchop', ['twist', '러시안 트위스트', '종아리·복근', '맨몸', 0, 0, 'abs', '']]
];
for (const [after, [id, name, g, eq, c, inc, m, s]] of LIBX) {
  if (LIBM[id]) continue;
  const o = { id, name, g, eq, c: !!c, inc, m, s: s ? s.split(' ') : [] };
  LIB.splice(LIB.findIndex(x => x.id === after) + 1, 0, o); LIBM[id] = o;
}
/* two more weekly-volume muscles; full squats also grew the adductors, hammer curls work the forearm */
Object.assign(MUS, { adduct: '내전근', forearm: '전완' });
if (!MORDER.includes('adduct')) MORDER.splice(MORDER.indexOf('hams') + 1, 0, 'adduct');
if (!MORDER.includes('forearm')) MORDER.splice(MORDER.indexOf('biceps') + 1, 0, 'forearm');
for (const id of ['squat', 'frontsq', 'hack', 'smithsq', 'goblet', 'dbsquat', 'airsq', 'vsquat', 'sumo']) { const x = LIBM[id]; if (x && !x.s.includes('adduct')) x.s.push('adduct'); }
if (LIBM.hammer && !LIBM.hammer.s.includes('forearm')) LIBM.hammer.s.push('forearm');
/* plain pull-ups move on reps; added kg lives in 중량 풀업 */
if (LIBM.pullup) LIBM.pullup.inc = 0;
Object.assign(IMG, { apullup: IMG.pullup, wpullup: IMG.pullup });
/* drawings that showed another lift (dumbbells for a machine, a floor bridge for a hip thrust, a lying raise for a hanging one)
   give way to the target figure; two lifts get the drawing that does show them */
for (const k of ['cablelat', 'mlateral', 'reardelt', 'pecdeck', 'mpress', 'mrow', 'bulgarian', 'hipthrust', 'ohext', 'legraise']) delete IMG[k];
Object.assign(IMG, { cgbench: '0042', lyingraise: '0021' });
/* drawn for this app, for the lifts the open set has no picture of */
'latpull1 carow1 mrow hirow yraise cablelat cablelat1 mlateral reardelt facepull vsquat goblet airsq bulgarian sumo hipthrust mthrust cableabd ohext wristcurl bbwrist deadhang dbcalf bwcalf abmachine legraise woodchop twist plank'.split(' ').forEach((e, i) => { IMG[e] = 'm' + String(i + 1).padStart(2, '0'); });
/* v15: drawings from the same set that show these very lifts */
Object.assign(IMG, { smithbench: '0078', smithinc: '0081', pecdeck: '0047', mpress: '0003', backext: '0103', bbshrug: '0030', dbrdl: '0107', adductm: '0157', cableadd: '0135', pushdown1: '0166', dbohext: '0194', conccurl: '0220', presscalf: '0273', sidebend: '0294', sideplank: '0113',
  decbench: '0051', decdb: '0052', incpress: '0084', incfly: '0062', dbpullover: '0079', invrow: '0086', superman: '0105', arnold: '0006', uprow: '0014', dbsquat: '0130', rlunge: '0129', stepup: '0137', sissy: '0158', goodm: '0101', gbridge: '0109', gkick: '0112', standcurl: '0120', mdips: '0171', benchdip: '0162', kickback: '0204', ezcurl: '0226', cablehammer: '0216', mcurl: '0253', spider: '0245', revcurl: '0257', situp: '0292', bicycle: '0284', revcrunch: '0287', rollout: '0286' });
Object.assign(CUE, {
  adductm: ['허리를 세우고 등을 붙여요', '다리를 천천히 모으고, 벌릴 때도 버티며 돌아와요', '반동으로 튕기기'],
  cableadd: ['케이블 쪽 발목에 스트랩을 걸고 옆으로 서요', '몸통을 세운 채 다리를 몸 앞쪽으로 모아요', '몸을 기울여 반동 쓰기'],
  yraise: ['인클라인 벤치에 엎드려 엄지를 위로 하고 팔을 Y자로 들어요', '어깨를 귀에서 멀리 내린 채 가벼운 무게로 해요', '어깨를 으쓱 올리며 들기'],
  wristcurl: ['아래팔을 벤치나 허벅지에 올리고 손목만 밖으로 내밀어요', '손목을 끝까지 내렸다가 말아 올려요', '팔꿈치를 들어 팔 전체로 들기'],
  bbwrist: ['아래팔을 벤치에 올리고 바를 손끝 쪽까지 내려요', '손목만 말아 올리고 천천히 내려요', '팔꿈치를 들어 팔 전체로 들기'],
  woodchop: ['케이블을 어깨보다 높게 두고 옆으로 서요', '팔은 거의 편 채 몸통을 돌려 반대쪽 아래로 당겨요', '팔로만 당기거나 허리만 꺾기'],
  sidebend: ['한 손에 덤벨을 들고 바로 서요', '옆으로 천천히 굽혔다가 옆구리로 끌어올려요', '앞뒤로 기울거나 반동 쓰기'],
  smithbench: ['바가 가슴 아래쪽에 닿게 벤치 위치를 맞춰요', '어깨뼈를 모아 내리고 팔꿈치는 몸통과 45~70도', '벤치가 위로 치우쳐 바가 목 쪽으로 내려오기'],
  smithinc: ['벤치는 30도 정도, 바가 쇄골 아래에 닿게 놓아요', '어깨뼈를 모아 고정하고 손목은 팔꿈치 위에 둬요', '각도가 너무 높아 어깨 운동이 되는 것'],
  bbshrug: ['바를 허벅지 앞에 들고 어깨를 귀 쪽으로 곧게 올려요', '위에서 잠깐 멈추고 천천히 내려요', '팔꿈치를 굽혀 팔로 당기기'],
  goblet: ['덤벨을 가슴 앞에 세워 들고 팔꿈치는 아래로 둬요', '가슴을 세운 채 무릎을 발끝 방향으로 벌리며 앉아요', '덤벨이 몸에서 떨어지며 등이 말리기'],
  dbrdl: ['무릎은 살짝만 굽히고 엉덩이를 뒤로 빼요', '덤벨을 다리에 가깝게 정강이 중간까지, 등은 곧게', '허리를 말아 더 내려가려 하기'],
  backext: ['패드를 골반 바로 아래에 맞춰요', '엉덩이를 접어 내려가고 몸이 일직선이 될 때까지 올라와요', '위에서 허리를 꺾어 젖히기'],
  mthrust: ['등 위쪽을 패드에 대고 벨트는 골반 위에 맞춰요', '턱을 당기고 엉덩이를 조여 몸통이 수평이 될 때까지', '허리를 꺾어 올리기'],
  cableabd: ['케이블 옆으로 서서 먼 쪽 발목에 스트랩을 걸어요', '몸통을 세운 채 다리를 옆으로 천천히 벌려요', '몸을 기울여 반동으로 차올리기'],
  dbohext: ['덤벨을 머리 뒤로 내리고 팔꿈치는 머리 옆에 고정해요', '팔꿈치만 펴고, 깊게 굽혀 늘려 줘요', '팔꿈치가 옆으로 벌어지거나 허리를 젖히기'],
  presscalf: ['발 앞쪽만 발판 아래쪽에 걸치고 무릎은 거의 펴요', '뒤꿈치를 깊게 내렸다가 끝까지 밀어 올려요', '무릎을 굽혔다 펴며 다리 힘으로 밀기'],
  dbcalf: ['발판 끝에 발 앞쪽으로 서고 한 손으로 지지해요', '뒤꿈치를 깊게 내렸다가 끝까지 올라가 잠깐 멈춰요', '반동으로 짧게 튕기기'],
  abmachine: ['엉덩이를 붙여 고정하고 손잡이는 가볍게 잡아요', '갈비뼈를 골반 쪽으로 말며 숨을 내쉬어요', '팔로 당기거나 엉덩이를 접어서 내려가기'],
  lyingraise: ['허리 아래쪽을 바닥에 붙이고 손은 엉덩이 옆에 둬요', '골반을 말아 올리며 다리를 올리고, 허리가 뜨기 전까지만 내려요', '허리가 뜬 채 다리만 오르내리기'],
  decbench: ['발을 고정하고 어깨뼈를 모아 내려요', '바는 가슴 아래쪽으로 내리고 팔꿈치는 몸통과 45~70도', '보조자 없이 끝까지 가거나 바를 목 쪽으로 내리기'],
  decdb: ['발을 고정하고 덤벨을 가슴 아래쪽 옆까지 내려요', '올리면서 살짝 모으고 손목은 팔꿈치 위에 둬요', '일어날 때 덤벨을 든 채 허리로 버티기'],
  incpress: ['손잡이가 윗가슴 높이에 오게 의자를 맞춰요', '어깨뼈를 등받이에 붙인 채 비스듬히 위로 밀어요', '어깨가 으쓱 올라가며 밀기'],
  incfly: ['벤치는 30도 정도, 팔꿈치를 살짝 굽힌 채 고정해요', '가슴이 늘어날 때까지 벌리고 큰 나무를 안듯 모아요', '팔꿈치를 굽혔다 펴며 프레스처럼 밀기'],
  dbpullover: ['벤치에 등 위쪽을 대고 덤벨 하나를 두 손으로 받쳐 들어요', '팔꿈치를 살짝 굽힌 채 머리 뒤로 내렸다가 가슴 위로 올려요', '허리가 과하게 꺾이도록 깊이 내리기'],
  hirow: ['가슴을 패드에 붙이고 손잡이를 위에서 잡아요', '팔꿈치를 옆구리 뒤쪽 아래로 당겨요', '몸을 뒤로 젖히며 당기기'],
  invrow: ['바 아래에 누워 머리부터 발뒤꿈치까지 일자로 만들어요', '가슴이 바에 닿을 때까지 팔꿈치를 뒤로 당겨요', '엉덩이가 처지거나 목만 내밀기'],
  superman: ['엎드려 팔을 앞으로 뻗어요', '팔과 다리를 천천히 들어 1~2초 멈춰요', '반동으로 튕기거나 목을 뒤로 꺾기'],
  arnold: ['손바닥이 얼굴을 보게 턱 앞에서 시작해요', '밀어 올리면서 손바닥이 앞을 보게 돌려요', '허리를 젖히거나 돌리는 동작을 서두르기'],
  uprow: ['어깨너비로 잡고 바를 몸 가까이 붙여 올려요', '팔꿈치는 어깨 높이까지만 올려요', '팔꿈치를 어깨보다 높이 끌어올리기 (어깨 앞쪽이 아플 수 있어요)'],
  dbsquat: ['덤벨을 몸 옆에 늘어뜨리고 발은 어깨너비로 서요', '가슴을 세운 채 무릎을 발끝 방향으로 굽혀 앉아요', '덤벨에 끌려 등이 말리기'],
  airsq: ['발은 어깨너비, 팔은 앞으로 뻗어 균형을 잡아요', '엉덩이를 뒤로 빼며 허벅지가 바닥과 나란할 때까지 앉아요', '무릎이 안쪽으로 모이거나 뒤꿈치가 뜨기'],
  vsquat: ['어깨 패드와 등받이에 몸을 붙이고 발은 어깨너비로 둬요', '무릎을 발끝 방향으로 굽히며 깊게 앉아요', '내려갈 때 엉덩이가 말려 등받이에서 뜨기'],
  rlunge: ['한 발을 뒤로 크게 내디디며 내려가요', '앞발 뒤꿈치로 밀어 제자리로 돌아와요', '뒷발로 튕기듯 올라오기'],
  stepup: ['발 전체를 발판에 올려요', '올라간 다리의 힘으로 몸을 끌어올리고 천천히 내려와요', '아래 발로 바닥을 차서 올라가기'],
  sissy: ['손잡이나 기둥을 잡고 뒤꿈치를 들어요', '무릎을 앞으로 내밀며 몸통과 허벅지를 일자로 뒤로 눕혀요', '엉덩이를 접어 뒤로 빼기 (무릎이 아프면 멈춰요)'],
  sumo: ['발을 넓게 두고 발끝을 바깥으로, 손은 무릎 안쪽에서 바를 잡아요', '가슴을 세우고 무릎을 밖으로 밀며 바닥을 밀어 일어나요', '엉덩이만 먼저 올라가기'],
  goodm: ['바를 등 위쪽에 얹고 무릎은 살짝만 굽혀요', '엉덩이를 뒤로 빼며 등이 곧은 채로 숙였다가 일어나요', '허리를 말거나 처음부터 무겁게 하기'],
  gbridge: ['누워서 무릎을 세우고 발은 엉덩이 가까이에 둬요', '엉덩이를 조이며 어깨부터 무릎까지 일자가 되게 들어요', '허리를 꺾어 올리기'],
  gkick: ['발목에 스트랩을 걸고 기둥을 잡아 몸통을 살짝 숙여요', '엉덩이 힘으로 다리를 뒤로 밀고 천천히 돌아와요', '허리를 꺾어 다리를 더 올리기'],
  standcurl: ['허벅지를 패드에 붙이고 한쪽 발목을 걸어요', '무릎만 굽혀 뒤꿈치를 엉덩이 쪽으로 당겨요', '골반이 앞으로 밀리거나 반동 쓰기'],
  mdips: ['등을 붙이고 어깨를 내려 고정해요', '팔꿈치를 몸 옆에 붙인 채 끝까지 눌러 펴요', '어깨가 으쓱 올라가기'],
  benchdip: ['손은 엉덩이 옆 벤치 끝을 잡고 다리를 앞으로 뻗어요', '팔꿈치가 90도쯤 될 때까지 내려갔다가 밀어 올려요', '너무 깊이 내려가 어깨가 앞으로 말리기'],
  kickback: ['벤치를 짚고 상체를 숙인 뒤 위팔을 몸통과 나란히 둬요', '팔꿈치만 움직여 뒤로 끝까지 펴요', '위팔이 같이 움직이며 흔들기'],
  ezcurl: ['꺾인 부분을 잡아 손목을 편하게 하고 팔꿈치를 옆구리에 둬요', '팔꿈치를 고정한 채 감아올리고 천천히 내려요', '상체를 젖혀 반동 쓰기'],
  cablehammer: ['로프 양 끝을 손바닥이 마주 보게 잡아요', '팔꿈치를 고정한 채 어깨 쪽으로 당겨 올려요', '팔꿈치가 앞으로 나가기'],
  mcurl: ['팔꿈치를 기계의 회전축 높이에 맞춰요', '위팔을 패드에 붙인 채 감아올리고 천천히 내려요', '엉덩이를 들며 당기기'],
  spider: ['벤치에 가슴을 대고 팔을 수직으로 늘어뜨려요', '위팔을 움직이지 않고 감아올려요', '팔을 뒤로 빼서 쉬운 구간에서만 하기'],
  revcurl: ['손등이 위로 오게 잡고 손목을 곧게 유지해요', '팔꿈치를 고정한 채 들어 올려요', '손목이 아래로 꺾이기'],
  bwcalf: ['계단이나 발판 끝에 발 앞쪽으로 서요', '뒤꿈치를 깊게 내렸다가 끝까지 올라가 잠깐 멈춰요', '반동으로 짧게 튕기기'],
  situp: ['발을 고정하고 손은 가슴이나 귀 옆에 둬요', '배를 말면서 올라오고, 허리부터 천천히 내려가요', '손으로 목을 당기거나 허리를 편 채 반동 쓰기'],
  bicycle: ['허리를 바닥에 붙이고 어깨를 살짝 들어요', '팔꿈치와 반대쪽 무릎을 가까이 하며 몸통을 돌려요', '목만 비틀며 빠르게 하기'],
  revcrunch: ['무릎을 굽혀 들고 손은 바닥에 둬요', '골반을 말아 엉덩이를 바닥에서 들어 올려요', '다리만 흔들어 반동 쓰기'],
  rollout: ['무릎을 꿇고 손잡이를 어깨 아래에 둬요', '배와 엉덩이에 힘을 준 채 허리가 처지기 전까지만 밀고 돌아와요', '허리가 꺾이도록 멀리 나가기'],
  twist: ['앉아서 상체를 뒤로 조금 기울이고 가슴을 펴요', '배꼽부터 돌린다는 느낌으로 몸통을 좌우로 돌려요', '팔만 좌우로 흔들기']
});
const PAT = {
  bench: 'press.flat', dbbench: 'press.flat', chestpress: 'press.flat', smithbench: 'press.flat', pushup: 'press.flat', incbench: 'press.inc', incdb: 'press.inc', smithinc: 'press.inc', dips: 'press.dip',
  pecdeck: 'fly', cablefly: 'fly', dbfly: 'fly',
  latpull: 'pull.v', pullup: 'pull.v', apullup: 'pull.v', wpullup: 'pull.v', chinup: 'pull.v', row: 'pull.h', cablerow: 'pull.h', dbrow: 'pull.h', tbar: 'pull.h', mrow: 'pull.h', pullover: 'sarm', shrug: 'shrug', bbshrug: 'shrug',
  carow1: 'pull.h', latpull1: 'pull.v', cablelat1: 'lat', pushdown1: 'text.down', conccurl: 'curl',
  ohp: 'opress', dbpress: 'opress', mpress: 'opress', lateral: 'lat', cablelat: 'lat', mlateral: 'lat', frontraise: 'front', reardelt: 'rear.fly', dbrear: 'rear.fly', cablerear: 'rear.fly', facepull: 'rear.pull',
  squat: 'knee.squat', frontsq: 'knee.squat', hack: 'knee.squat', smithsq: 'knee.squat', goblet: 'knee.squat', legpress: 'knee.press', bulgarian: 'knee.uni', lunge: 'knee.uni', legext: 'kext',
  deadlift: 'hipext.hinge', rdl: 'hipext.hinge', dbrdl: 'hipext.hinge', backext: 'hipext.back', hipthrust: 'hipext.thrust', mthrust: 'hipext.thrust',
  legcurl: 'kflex.lie', seatcurl: 'kflex.seat', abduct: 'abd', cableabd: 'abd',
  cgbench: 'tpress', pushdown: 'text.down', ohext: 'text.oh', dbohext: 'text.oh', skull: 'text.lie',
  bbcurl: 'curl', dbcurl: 'curl', hammer: 'curl', inccurl: 'curl', cablecurl: 'curl', preacher: 'curl',
  calf: 'calf.stand', presscalf: 'calf.stand', dbcalf: 'calf.stand', seatcalf: 'calf.seat',
  cablecrunch: 'crunch', crunch: 'crunch', abmachine: 'crunch', legraise: 'raise', lyingraise: 'raise',
  decbench: 'press.dec', decdb: 'press.dec', incpress: 'press.inc', incfly: 'fly', dbpullover: 'pullo', hirow: 'pull.h', invrow: 'pull.h', superman: 'hipext.back', arnold: 'opress', uprow: 'uprow',
  dbsquat: 'knee.squat', airsq: 'knee.squat', vsquat: 'knee.squat', rlunge: 'knee.uni', stepup: 'knee.uni', sissy: 'kext', sumo: 'hipext.hinge', goodm: 'hipext.hinge', gbridge: 'hipext.thrust', gkick: 'hipext.kick', standcurl: 'kflex.stand',
  mdips: 'tpress', benchdip: 'tpress', kickback: 'text.kick', ezcurl: 'curl', cablehammer: 'curl', mcurl: 'curl', spider: 'curl', revcurl: 'curl', bwcalf: 'calf.stand', situp: 'crunch', bicycle: 'obl.rot', revcrunch: 'raise', rollout: 'crunch.roll', twist: 'obl.rot',
  yraise: 'ltrap', adductm: 'add', cableadd: 'add', wristcurl: 'wrist', bbwrist: 'wrist', woodchop: 'obl.rot', sidebend: 'obl.side'
};
/* targets finer than the weekly-volume muscles, where one volume group holds lifts that cannot replace each other */
const TGT = { 'pull.v': 'lats', sarm: 'lats', 'pull.h': 'midback', shrug: 'traps', 'hipext.thrust': 'glutes', 'hipext.kick': 'glutes', hipext: 'pchain', kflex: 'hamk', abd: 'gmed', ltrap: 'ltrap', obl: 'obliq' };
const NEAR = { lats: ['midback'], midback: ['lats', 'ltrap'], ltrap: ['midback'], pchain: ['glutes', 'hamk'], glutes: ['pchain', 'gmed'], hamk: ['pchain'], gmed: ['glutes'] };
const patFam = p => p ? p.split('.')[0] : '';
const tgtOf = p => p ? TGT[p] || TGT[patFam(p)] : undefined;
const fineOf = x => tgtOf(PAT[x.id]) || muscleOf(x);
const eqKind = e => e === '바벨' || e === '덤벨' ? 'free' : e === '머신' || e === '케이블' ? 'guided' : e === '맨몸' ? 'bw' : '';
const MINOR = new Set(['adduct', 'forearm']); /* small helpers don't decide what can replace what */
const musProfile = x => { const o = { [muscleOf(x)]: 1 }; for (const k of (x.s || [])) if (!o[k] && !MINOR.has(k)) o[k] = 0.5; return o; };
function similarTo(id, limit, skip) {
  const x = exInfo(id); if (!x) return [];
  const pat = PAT[id], fx = fineOf(x), mx = muscleOf(x), px = musProfile(x), kx = eqKind(x.eq), cx = isComp(x);
  return LIB.concat(customs()).map((y, n) => {
    if (y.id === id || (skip && skip.has(y.id))) return null;
    const py = PAT[y.id], fy = fineOf(y);
    const t = fx === fy ? 3 : (NEAR[fx] || []).includes(fy) ? 1.5 : mx === muscleOf(y) && !(tgtOf(pat) && tgtOf(py)) ? 1.5 : 0;
    if (!t) return null;
    const same = !!pat && py === pat, kin = !same && !!pat && !!py && patFam(py) === patFam(pat), q = musProfile(y), ky = eqKind(y.eq);
    let ov = 0, odd = 0;
    for (const k of new Set(Object.keys(px).concat(Object.keys(q)))) { if (px[k] && q[k]) ov += Math.min(px[k], q[k]); else odd++; }
    return { id: y.id, n, why: same ? '같은 동작' : kin ? '비슷한 동작' : '같은 부위',
      sc: (same ? 6 : kin ? 4 : 0) + t + (isComp(y) === cx ? 2 : 0) + ov - odd * 0.25 + (kx && kx === ky ? 0.2 : 0) - (ky === 'bw' && kx !== 'bw' ? 0.8 : 0) - (!!oneSide(y.id) !== !!oneSide(id) ? 1 : 0) };
  }).filter(Boolean).sort((a, b) => b.sc - a.sc || a.n - b.n).slice(0, limit || 6);
}
/* put another lift in a routine slot: sets, reps and set types stay; everything tied to the old lift's load starts over */
function swapItem(it, id, dayId) {
  const y = exInfo(id) || {}, was = isComp(exInfo(it.e)), bt = tgOf(it);
  delete it.tz; if (tzOk(id, bt)) it.tz = bt;
  it.e = id; delete it.step; it.bw = y.eq === '맨몸'; it.w = ''; (it.list || []).forEach(s => { s.w = ''; });
  it.wAt = 0; it.rx = 0; delete it.stAt;
  if (Array.isArray(it.rnd)) it.rnd = it.rnd.map(g => okRnd(g) ? { k: g.k, q: g.q.map(q => ({ o: null, r: q && q.r != null ? q.r : null })) } : null);   // kg differences belonged to the old lift
  return was && !isComp(y) ? setItemGoal(it, false, dayId) : false;
}
function openSimilar(ctx) {
  const a = S.active, plan = ctx.k != null, it = plan ? item(ctx.k) : null, wx = !plan && a ? a.ex[ctx.i] : null, cur = (it || wx || {}).e; if (!cur) return;
  const others = plan ? S.plan.days[+String(ctx.k).split(':')[0]].ex.filter(o => o !== it) : a.ex.filter(o => o !== wx);
  const list = similarTo(cur, 6, new Set(others.map(o => o.e)));
  S.sim = ctx;
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="ov-close" aria-label="닫기">${I.back}</button><div class="ovt"><b>대체 운동</b><span>${esc(exName(cur))} 대신</span></div></header>
<div class="wrap pkb"><p class="hint">같은 동작(기구만 다름), 비슷한 동작(각도나 자세가 다름), 같은 부위 순서예요.${plan ? ' 바꿔도 세트와 횟수는 그대로고 무게만 새로 정해요.' : ''}</p>
${list.length ? `<div class="card list mt">${list.map(o => { const y = exInfo(o.id); return `<button class="pki" data-a="sim-pick" data-id="${esc(o.id)}">${thumb(o.id, 'sm')}<span class="pn"><b>${esc(y.name)}</b><span>${esc(MUS[muscleOf(y)])}${y.eq ? ' · ' + esc(y.eq) : ''}</span></span><span class="tag${o.why === '같은 동작' ? ' t-up' : o.why === '같은 부위' ? ' t-down' : ''}">${o.why}</span></button>`; }).join('')}</div>` : '<p class="empty-t">비슷한 운동이 목록에 없어요. 전체 목록에서 골라 주세요.</p>'}
<button class="btn sub mt" data-a="sim-all">전체 목록에서 고르기</button></div>`;
  OV.hidden = false; OV.scrollTop = 0; syncLock();
}
function simApply(id) {
  const c = S.sim; S.sim = null; if (!OV.hidden) closeOv(); if (!c) return;
  if (c.k != null) {
    const it = item(c.k); if (!it || it.e === id) return;
    const [d, x] = String(c.k).split(':').map(Number), before = clone(it), fit = swapItem(it, id, S.plan.days[d].id);
    clearWEdit(); editRender();
    toast(`대체 운동: ${exName(id)}${fit ? ' · 고립 운동이라 10회로 맞췄어요' : ''}`, () => { const q = S.plan && S.plan.days[d]; if (q && q.ex[x] && q.ex[x].id === before.id) { q.ex[x] = before; clearWEdit(); editRender(); } });
    return;
  }
  const a = S.active, i = c.i, x = a && a.ex[i]; if (!x || x.e === id) return;
  const today = () => swapIn(a, x, () => workEx(id, x));
  const slot = x.iid && S.plan ? S.plan.days.flatMap(d => d.ex.map(it => ({ it, d }))).find(o => o.it.id === x.iid) : null;
  if (!slot) return today();
  dialog({ title: '루틴에서도 바꿀까요?', text: '헬스장에 없는 종목이라면 루틴도 바꿔 두세요. 다음부터 바꾼 운동으로 나와요.', acts: [{ v: 'plan', label: '루틴도 바꾸기' }, { v: 'today', label: '오늘만 바꾸기', cls: 'ghost' }] }).then(r => {
    if (S.active !== a || a.ex[i] !== x) return;
    if (r.v === 'plan') { swapItem(slot.it, id, slot.d.id); clearWEdit(); savePlan(); swapIn(a, x, () => mkEx(slot.it, a.deload, a.dayId)); toast('루틴도 바꿨어요'); }
    else if (r.v === 'today') today();
  });
}
/* ---- targets: where in (or around) a muscle an exercise works most ----
   evidence: h = growth study, e = muscle-activity (EMG) study, a = anatomy, w = weak or mixed */
const TGR = [
  ['c_up', 'chest', '가슴 상부', '상부', 'h', '인클라인만 한 그룹에서 윗가슴이 가장 많이 컸어요(운동 초보 남성).'],
  ['c_mid', 'chest', '가슴 중부', '중부', 'e', '플랫 벤치에서 가슴 가운데·아래쪽 근활성이 가장 높았어요.'],
  ['c_low', 'chest', '가슴 하부', '하부', 'w', '디클라인이 아래쪽을 더 쓴다는 근활성 연구가 있지만, 플랫 벤치와 비슷했던 연구도 있어요.'],
  ['b_lat', 'back', '광배', '광배', 'e', '풀업·랫풀다운 계열과 좁게 잡은 로우에서 광배 근활성이 높았어요.'],
  ['b_mid', 'back', '등 중상부', '중상부', 'e', '로우에서 등 가운데·위쪽(중부 승모·능형근) 근활성이 가장 높았고, 넓게 잡을수록 더 높았어요.'],
  ['b_trap', 'back', '승모', '승모', 'a', '어깨를 귀 쪽으로 올리는 동작은 승모 윗부분이 맡아요.'],
  ['b_ltrap', 'back', '하부 승모', '하부 승모', 'e', '엎드려 팔을 머리 위로 드는 동작이 하부 승모를 잘 쓰는 운동으로 꼽혔어요.'],
  ['b_low', 'back', '허리', '허리', 'a', '상체를 펴는 척추세움근이 맡아요.'],
  ['fdelt', 'fdelt', '전면 어깨', '전면', 'a', '팔을 앞으로 드는 근육이에요.'],
  ['sdelt', 'sdelt', '측면 어깨', '측면', 'a', '팔을 옆으로 드는 근육이에요.'],
  ['rdelt', 'rdelt', '후면 어깨', '후면', 'a', '팔을 뒤로 당기는 근육이에요.'],
  ['i_bi', 'biceps', '이두', '이두', 'h', '이두는 부위마다 다르게 자라지 않아서 하나로 묶었어요.'],
  ['i_brach', 'biceps', '상완근', '상완근', 'a', '손바닥을 마주 보게 드는 해머 컬은 이두 아래 상완근과 전완을 더 써요.'],
  ['t_long', 'triceps', '삼두 장두', '장두', 'h', '팔을 머리 위로 든 익스텐션이 장두를 1.5배 더 키웠어요.'],
  ['t_gen', 'triceps', '삼두 전체', '전체', 'a', '삼두 세 갈래를 고루 쓰는 기본 동작이에요.'],
  ['f_fore', 'forearm', '전완', '전완', 'a', '손목을 굽히는 아래팔 근육이에요.'],
  ['l_quad', 'quads', '앞벅지', '앞벅지', 'h', '스쿼트 계열이 앞벅지 바깥쪽(외측광근)을 더 키웠어요.'],
  ['l_rf', 'quads', '대퇴직근', '대퇴직근', 'h', '레그 익스텐션이 스쿼트보다 대퇴직근을 더 키웠고, 엉덩이를 펴고 하면 더 자랐어요.'],
  ['l_add', 'adduct', '내전근', '내전근', 'h', '풀 스쿼트가 하프 스쿼트보다 내전근을 더 키웠어요.'],
  ['l_ham', 'hams', '뒷벅지', '뒷벅지', 'h', '레그 컬은 앉아서 하는 시티드가 라잉보다 더 키웠어요.'],
  ['l_glute', 'hams', '엉덩이', '엉덩이', 'h', '힙 쓰러스트와 스쿼트는 엉덩이를 비슷하게 키웠어요.'],
  ['l_gmed', 'hams', '중둔근', '중둔근', 'a', '다리를 옆으로 벌리는 엉덩이 옆쪽 근육이에요.'],
  ['k_gas', 'calves', '비복근', '비복근', 'h', '무릎을 편 스탠딩 카프 레이즈가 비복근을 훨씬 더 키웠어요.'],
  ['k_sol', 'calves', '가자미근', '가자미근', 'h', '시티드 카프 레이즈는 주로 가자미근이 자랐어요.'],
  ['a_up', 'abs', '상복부', '상복부', 'w', '복근 위·아래가 따로 쓰인다는 연구와 아니라는 연구가 엇갈려요.'],
  ['a_low', 'abs', '하복부', '하복부', 'w', '복근 위·아래가 따로 쓰인다는 연구와 아니라는 연구가 엇갈려요.'],
  ['a_obl', 'abs', '옆구리', '옆구리', 'a', '몸통을 돌리거나 옆으로 굽히는 근육이에요.']
];
const TG = Object.fromEntries(TGR.map(([k, m, n, s, ev, d]) => [k, { m, n, s, ev, d }]));
const TGKEYS = TGR.map(r => r[0]);
const EVL = { h: '근비대 연구', e: '근활성 연구', a: '해부학 기준', w: '근거 약함' };
const TGROUPS = [['가슴', ['c_up', 'c_mid', 'c_low']], ['등', ['b_lat', 'b_mid', 'b_trap', 'b_ltrap', 'b_low']], ['어깨', ['fdelt', 'sdelt', 'rdelt']], ['팔', ['i_bi', 'i_brach', 't_long', 't_gen', 'f_fore']], ['하체', ['l_quad', 'l_rf', 'l_add', 'l_ham', 'l_glute', 'l_gmed']], ['종아리', ['k_gas', 'k_sol']], ['복근', ['a_up', 'a_low', 'a_obl']]];
const TDEF = { chest: 'c_mid', back: 'b_mid', fdelt: 'fdelt', sdelt: 'sdelt', rdelt: 'rdelt', triceps: 't_gen', biceps: 'i_bi', forearm: 'f_fore', quads: 'l_quad', hams: 'l_ham', adduct: 'l_add', calves: 'k_gas', abs: 'a_up' };
/* main target first, then helpers (counted as half a set) */
const XT = {
  bench: 'c_mid t_gen fdelt', dbbench: 'c_mid t_gen fdelt', chestpress: 'c_mid t_gen fdelt', smithbench: 'c_mid t_gen fdelt', pushup: 'c_mid t_gen fdelt',
  incbench: 'c_up t_gen fdelt', incdb: 'c_up t_gen fdelt', smithinc: 'c_up t_gen fdelt', dips: 'c_low t_gen fdelt', pecdeck: 'c_mid', cablefly: 'c_mid', dbfly: 'c_mid',
  row: 'b_mid b_lat i_bi rdelt', cablerow: 'b_mid b_lat i_bi rdelt', dbrow: 'b_mid b_lat i_bi rdelt', tbar: 'b_mid b_lat i_bi rdelt', mrow: 'b_mid b_lat i_bi rdelt',
  pullup: 'b_lat i_bi', apullup: 'b_lat i_bi', wpullup: 'b_lat i_bi', chinup: 'b_lat i_bi', latpull: 'b_lat i_bi', pullover: 'b_lat', yraise: 'b_ltrap', backext: 'b_low l_glute', shrug: 'b_trap', bbshrug: 'b_trap',
  ohp: 'fdelt t_gen sdelt', dbpress: 'fdelt t_gen sdelt', mpress: 'fdelt t_gen sdelt', frontraise: 'fdelt', lateral: 'sdelt', cablelat: 'sdelt', mlateral: 'sdelt',
  reardelt: 'rdelt', dbrear: 'rdelt', cablerear: 'rdelt', facepull: 'rdelt',
  squat: 'l_quad l_glute l_add', frontsq: 'l_quad l_glute l_add', hack: 'l_quad l_glute l_add', smithsq: 'l_quad l_glute l_add', goblet: 'l_quad l_glute l_add',
  legpress: 'l_quad l_glute', bulgarian: 'l_quad l_glute', lunge: 'l_quad l_glute', legext: 'l_rf l_quad',
  deadlift: 'l_glute l_ham b_low l_quad', rdl: 'l_ham l_glute', dbrdl: 'l_ham l_glute', hipthrust: 'l_glute', mthrust: 'l_glute', legcurl: 'l_ham', seatcurl: 'l_ham',
  abduct: 'l_gmed', cableabd: 'l_gmed', adductm: 'l_add', cableadd: 'l_add',
  cgbench: 't_gen c_mid', pushdown: 't_gen', skull: 't_gen', ohext: 't_long', dbohext: 't_long',
  bbcurl: 'i_bi', dbcurl: 'i_bi', inccurl: 'i_bi', cablecurl: 'i_bi', preacher: 'i_bi', hammer: 'i_brach f_fore', wristcurl: 'f_fore', bbwrist: 'f_fore',
  calf: 'k_gas k_sol', presscalf: 'k_gas k_sol', dbcalf: 'k_gas k_sol', seatcalf: 'k_sol',
  decbench: 'c_low t_gen fdelt', decdb: 'c_low t_gen fdelt', incpress: 'c_up t_gen fdelt', incfly: 'c_up', dbpullover: 'c_mid b_lat', hirow: 'b_lat b_mid i_bi rdelt', invrow: 'b_mid b_lat i_bi rdelt', superman: 'b_low l_glute', arnold: 'fdelt t_gen sdelt', uprow: 'sdelt b_trap',
  dbsquat: 'l_quad l_glute l_add', airsq: 'l_quad l_glute l_add', vsquat: 'l_quad l_glute l_add', rlunge: 'l_quad l_glute', stepup: 'l_quad l_glute', sissy: 'l_rf l_quad', sumo: 'l_glute l_quad l_add b_low', goodm: 'l_ham l_glute b_low', gbridge: 'l_glute', gkick: 'l_glute', standcurl: 'l_ham',
  mdips: 't_gen c_low', benchdip: 't_gen c_low', kickback: 't_gen', ezcurl: 'i_bi', cablehammer: 'i_brach f_fore', mcurl: 'i_bi', spider: 'i_bi', revcurl: 'i_brach f_fore', bwcalf: 'k_gas k_sol', situp: 'a_up a_low', bicycle: 'a_up a_obl', revcrunch: 'a_low a_up', rollout: 'a_up a_low', twist: 'a_obl',
  crunch: 'a_up a_low', cablecrunch: 'a_up a_low', abmachine: 'a_up a_low', legraise: 'a_low a_up', lyingraise: 'a_low a_up', woodchop: 'a_obl', sidebend: 'a_obl', plank: 'a_up a_low a_obl', carow1: 'b_mid b_lat i_bi rdelt', latpull1: 'b_lat i_bi', cablelat1: 'sdelt', pushdown1: 't_gen', conccurl: 'i_bi', sideplank: 'a_obl a_up', deadhang: 'f_fore b_lat'
};
function exTs(id) {
  const x = exInfo(id); if (!x) return [];
  if (VAR[id]) return [VAR[id][0].t].concat(VAR[id][0].h ? VAR[id][0].h.split(' ') : []);
  if (XT[id]) return XT[id].split(' ');
  const m = muscleOf(x), p = x.t && TG[x.t] && TG[x.t].m === m ? x.t : TDEF[m];
  return p ? [p].concat((x.s || []).map(k => TDEF[k === 'delts' ? 'fdelt' : k]).filter(k => k && k !== p)) : [];
}
const exT = id => exTs(id)[0] || null;
/* ---- one lift, more than one target: grip, stance or lean moves the work. The first entry is the lift's usual target.
   t = main target, h = helpers (half a set each), k = short how, c = how to do it, ev/d = evidence ---- */
const VF = {
  vpull: [
    { t: 'b_lat', h: 'i_bi', k: '어깨너비', c: '어깨너비보다 조금 넓게, 손등이 위로 오게 잡고 팔꿈치를 옆구리 쪽으로 내려요.', ev: 'e', d: '랫풀다운에서 손등이 위로 오게 잡을 때 광배 근활성이 더 높았고, 그립 너비로는 차이가 없었어요.' },
    { t: 'b_mid', h: 'b_lat rdelt i_bi', k: '넓게', c: '넓게 잡고 상체를 30도쯤 젖혀, 팔꿈치를 옆으로 벌린 채 가슴 위쪽으로 당겨요.', ev: 'w', d: '랫풀다운에서 넓게 잡고 상체를 젖히면 후면 어깨 근활성은 높았지만, 광배·중부 승모는 그립에 따라 차이가 없었어요.' }],
  row: [
    { t: 'b_mid', h: 'b_lat i_bi rdelt', k: '넓게', c: '어깨너비보다 넓게 잡고 팔꿈치를 옆으로 벌려 가슴 아래쪽으로 당겨요.', ev: 'e', d: '넓게 잡고 팔꿈치를 벌린 로우에서 중부·하부 승모 근활성이 더 높았어요.' },
    { t: 'b_lat', h: 'b_mid i_bi', k: '좁게', c: '좁게 잡고 팔꿈치를 몸통에 붙여 배꼽 쪽으로 당겨요.', ev: 'e', d: '좁게 잡고 팔꿈치를 붙인 로우에서 광배 근활성이 더 높았어요.' }],
  fly: [
    { t: 'c_mid', h: '', k: '어깨 높이', c: '케이블을 어깨 높이에 두고 몸 앞으로 모아요.', ev: 'a', d: '가운데 가슴은 팔을 몸 앞으로 모으는 방향에서 가장 많이 일해요.' },
    { t: 'c_up', h: 'fdelt', k: '아래에서 위로', c: '케이블을 낮게 두고 아래에서 얼굴 높이로 모아 올려요.', ev: 'a', d: '윗가슴은 쇄골에서 시작해서, 팔을 앞·위로 올리는 방향에서 더 일해요.' },
    { t: 'c_low', h: '', k: '위에서 아래로', c: '케이블을 높게 두고 위에서 배꼽 높이로 모아 내려요.', ev: 'w', d: '아랫가슴은 팔을 앞·아래로 내리는 방향에서 더 일한다고 보지만, 부위별 차이 근거는 약해요.' }],
  dips: [
    { t: 'c_low', h: 't_gen fdelt', k: '상체 숙이기', c: '상체를 앞으로 숙이고 팔꿈치를 살짝 벌려 내려가요.', ev: 'a', d: '상체를 숙이면 팔을 앞으로 미는 가슴의 몫이 커져요. 두 자세를 직접 비교한 연구는 적어요.' },
    { t: 't_gen', h: 'c_low fdelt', k: '몸 세우기', c: '몸을 세우고 팔꿈치를 몸 쪽으로 붙여 내려가요.', ev: 'a', d: '몸을 세우면 팔꿈치를 펴는 삼두의 몫이 커져요. 두 자세를 직접 비교한 연구는 적어요.' }],
  sq: [
    { t: 'l_quad', h: 'l_glute l_add', k: '어깨너비', c: '발을 어깨너비로 두고 깊게 앉아요.', ev: 'e', d: '스탠스 너비를 바꿔도 앞벅지 근활성은 달라지지 않았어요.' },
    { t: 'l_glute', h: 'l_add l_quad', k: '넓게', c: '발을 어깨너비의 1.5배쯤 넓게 두고 발끝을 바깥으로 벌려 앉아요.', ev: 'e', d: '넓은 스탠스에서 엉덩이(대둔근)와 내전근 근활성이 더 높았어요.' }],
  lp: [
    { t: 'l_quad', h: 'l_glute', k: '발 낮게', c: '발을 발판 아래쪽에 두고 무릎을 충분히 굽혀 내려요.', ev: 'e', d: '발을 낮게 두면 앞벅지(대퇴직근·외측광근) 근활성이 더 높았어요.' },
    { t: 'l_glute', h: 'l_quad', k: '발 높게', c: '발을 발판 위쪽에 높게 두고 뒤꿈치로 밀어요.', ev: 'e', d: '발을 높게 두면 엉덩이(대둔근) 근활성이 더 높았어요.' }],
  lunge: [
    { t: 'l_quad', h: 'l_glute', k: '상체 세우기', c: '상체를 세우고 앞무릎이 발끝 쪽으로 나가게 내려가요.', ev: 'a', d: '상체를 세우고 무릎을 앞으로 보내면 무릎을 펴는 앞벅지의 몫이 커져요.' },
    { t: 'l_glute', h: 'l_ham l_quad', k: '상체 숙이기', c: '상체를 30도쯤 앞으로 숙이고 보폭을 조금 넓혀 내려가요.', ev: 'e', d: '상체를 앞으로 숙인 런지에서 엉덩이(대둔근)와 뒷벅지 근활성이 더 높았어요.' }]
};
