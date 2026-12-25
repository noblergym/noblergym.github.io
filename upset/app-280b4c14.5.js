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
${has ? `<div class="card mt"><p class="lab">내보내기</p><p class="hint mt">운동 ${S.sessions.length}개와 루틴, 내 정보를 한 파일에 담아요. 몸무게 같은 내 정보가 들어 있으니 아무에게나 보내지 마세요. ${ago === Infinity ? '아직 백업한 적이 없어요.' : `마지막 백업은 ${ago < 1 ? '오늘' : `${Math.floor(ago)}일 전`}이에요.`}</p><div class="g2 mt"><button class="btn" data-a="bk-file">파일로 저장</button><button class="btn sub" data-a="bk-copy">글자로 복사</button></div></div>` : ''}
<div class="card mt"><p class="lab">가져오기</p><p class="hint mt">저장한 파일을 고르거나 복사한 글자를 붙여 넣어요. 지금 기록은 지우지 않고 합쳐요. 모르는 사람이 준 파일은 가져오지 마세요.</p><div class="g2 mt"><button class="btn sub" data-a="bk-open">파일 고르기</button><button class="btn sub" data-a="bk-import">글자 붙여 넣기</button></div></div>
${has ? copyLine() : ''}</div>`;
  OV.hidden = false; OV.scrollTop = top || 0; syncLock();
}
/* hand the file to the phone's share sheet where there is one (그곳에 파일에 저장이 있어요), otherwise download it */
async function giveFile(file) {
  if ((IOS || DROID) && navigator.canShare && navigator.share) { try { if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return 'share'; } } catch (e) { if (e && e.name === 'AbortError') return 'no'; } }
  if (INAPP) return 'fail';
  try { const u = URL.createObjectURL(file), a = document.createElement('a'); a.href = u; a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); return 'down'; } catch (e) { return 'fail'; }
}
async function bkFile() {
  const r = await giveFile(new File([bkText()], `upset-backup-${ymd()}.txt`, { type: 'text/plain' }));
  if (r === 'no') return; if (r === 'fail') { toast('여기서는 파일로 저장할 수 없어요. 글자로 복사해 주세요'); return; }
  bkDone(); toast(r === 'down' ? '백업 파일을 내려받았어요' : '백업 파일을 내보냈어요');
}
/* reading a backup back: what is in it, then how much of it to take */
const BKMAX = 5e6;
async function bkRead(text) {
  if (String(text).length > BKMAX) return toast('파일이 너무 커요. 백업 파일이 맞는지 확인해 주세요');
  let j = null; try { j = JSON.parse(String(text).replace(/^\uFEFF/, '').trim()); j = j && isObj(j.docs) ? { docs: fromOutside(j.docs) } : null; } catch (e) { j = null; }
  if (!j) return toast('백업이 아니에요. 파일이나 복사한 글자를 다시 확인해 주세요');
  const L = rawSessions(j.docs).map(s => s.date).sort(), pl = j.docs.plan && Array.isArray(j.docs.plan.days) ? j.docs.plan : null, own = !!S.plan;
  if (!L.length && !pl) return toast('백업에 기록이 없어요');
  const r = await dialog({ title: '백업에서 가져오기', text: `${L.length ? `운동 ${L.length}개 (${L[0]} ~ ${L[L.length - 1]})` : '운동 기록은 없어요'}${pl ? `, 루틴 ‘${String(pl.name || '').trim() || `운동하는 날 ${pl.days.length}개`}’` : ''}이(가) 들어 있어요.${own && pl ? ' 루틴까지 가져오면 지금 루틴은 내 루틴 목록에 남아요.' : ''}`,
    acts: [...(pl ? [{ v: 'all', label: '기록과 루틴 모두' }] : []), ...(own || !pl ? [{ v: 'log', label: '기록만', cls: pl ? 'ghost' : '' }] : []), { v: 'no', label: '취소', cls: 'ghost' }] });
  if (r.v !== 'all' && r.v !== 'log') return;
  if (S.active && r.v === 'all' && own) return toast('운동 중에는 루틴을 바꿀 수 없어요. 운동을 마치고 다시 해 주세요');
  const g = together(() => mergeDocs(j.docs, r.v === 'all')), n = g.v; if (!g.ok) return toast('이 기기에 저장할 자리가 모자라서 가져오지 않았어요. 지금 기록은 그대로예요');
  if (!OV.hidden) closeOv(); S.tab = 'home'; renderMain(); window.scrollTo(0, 0);
  const back = g.back && (n || r.v === 'all') ? () => { g.back(); toast('가져오기 전으로 되돌렸어요'); } : null; toast(n ? `기록 ${n}개를 가져왔어요` : r.v === 'all' ? '루틴을 가져왔어요. 기록은 이미 다 있어요' : '새로 가져올 기록이 없어요', back);
}
function bkOpen() {
  const f = document.createElement('input'); f.type = 'file'; f.accept = '.txt,.json,text/plain,application/json'; f.style.display = 'none'; document.body.appendChild(f);
  f.addEventListener('change', async () => { const q = f.files && f.files[0]; f.remove(); if (!q) return; if (q.size > BKMAX * 2) return toast('파일이 너무 커요. 백업 파일이 맞는지 확인해 주세요'); try { bkRead(await q.text()); } catch (e) { toast('파일을 읽지 못했어요'); } });
  f.click();
}
/* on 홈 now and then: records that exist only here */
function bkCard() {
  if (store.mode !== 'local' || inClaude || INAPP || S.sessions.length < 6 || daysAgo('upset-bk') < 30 || daysAgo('upset-bkx') < 14) return '';
  const a = daysAgo('upset-bk');
  return `<section class="sec card ntc"><p class="lab vi">백업</p><p class="cfs">운동 ${S.sessions.length}개가 이 기기에만 있어요. ${a === Infinity ? '한 번도 백업하지 않았어요.' : `마지막 백업이 ${Math.floor(a)}일 전이에요.`}</p><div class="ntb"><button class="btn sm" data-a="bk-file">파일로 저장</button><button class="btn sub sm" data-a="bk-later">나중에</button></div></section>`;
}
/* A copy for the home-screen app: some iPhones let it see the browser's cache storage, though not its records. When a new
   home-screen app finds one, it offers to take it over; when it does not, copying by hand still works. */
let shT = 0;
function shareCopy() { if (inClaude || INAPP || SOLO || !IOS || !window.caches) return; clearTimeout(shT); shT = setTimeout(() => { if (!S.sessions.length && !S.plan) return; caches.open('upset-share').then(c => c.put('records', new Response(bkText()))).catch(() => {}); }, 4000); }
async function findCopy() {
  if (!SOLO || !IOS || S.plan || S.sessions.length || !window.caches) return;
  try { const c = await caches.open('upset-share'), r = await c.match('records'), t = r && await r.text(), n = t ? rawSessions(JSON.parse(t).docs).length : -1; if (n >= 0 && !S.plan) { S.found = { t, n }; renderMain(); } } catch (e) { /* nothing there */ }
}
const foundCard = () => S.found ? `<section class="sec card ntc"><p class="lab vi">쓰던 기록을 찾았어요</p><h2 class="h2">사파리에서 쓰던 운동 ${S.found.n}개와 루틴</h2><p class="hint mt">가져오면 여기서 그대로 이어서 써요.</p><div class="ntb"><button class="btn sm" data-a="found-use">가져오기</button></div></section>` : '';

/* workout */
/* today's list as it was, to put back */
const keepEx = a => { const was = clone(a.ex), id = a.id; return () => { const q = S.active; if (!q || q.id !== id) return; q.ex = was; S.rirAsk = null; saveActive(); if (!WO.hidden) rerenderWO(); }; };
/* another lift takes over from x. Sets already done stay on record under x; the new lift gets the sets that were left. */
function swapIn(a, x, make) {
  const i = a.ex.indexOf(x); if (S.active !== a || i < 0) return;
  const back = keepEx(a), y = make(), dn = x.sets.filter(s => s.done).length, left = x.sets.filter(s => !s.done && s.t !== 'W').length;
  if (x.sg) { y.sg = x.sg; y.sn = x.sn; }
  if (!dn) a.ex[i] = y;
  else {
    x.sets = x.sets.filter(s => s.done); x.sets.forEach(s => { if (s.d) { s.d = s.d.filter(q => q.done); if (!s.d.length) { delete s.d; delete s.u; } } }); delete x.sg; delete x.sn;
    if (left) { let n = y.sets.filter(s => s.t !== 'W').length; while (n > left) { y.sets.pop(); n--; } }
    a.ex.splice(i + 1, 0, y);
  }
  if (S.rest && (S.rest.drop || S.rest.go)) S.rest = null;
  S.rirAsk = null; S.chkN = null; woGroups(a); saveActive(); rerenderWO(); sideNote(y.e);
  toast(dn ? `${x.name}에서 한 ${dn}세트는 남기고 ${y.name}${eul(y.name)} 넣었어요` : `${y.name}${eul(y.name) === '을' ? '으로' : '로'} 바꿨어요`, back);
}
/* pain: stop, go lighter or do something else. The lift is marked, and that day is left out of the comparison and of the next target. */
async function painDlg(a, x) {
  const n = x.sets.filter(s => s.done).length;
  const r = await dialog({ title: `${x.name}, 아픈가요?`, text: '찌르는 통증, 저림, 힘 빠짐이 있으면 이 운동은 오늘 멈춰요. 근육이 뻐근하거나 타는 느낌은 보통 괜찮아요.', body: `<p class="pnn">${PAINSOS}</p>`,
    acts: [{ v: 'stop', label: '오늘 이 운동은 그만할게요' }, { v: 'sim', label: '안 아픈 다른 운동으로 바꾸기', cls: 'ghost' }, { v: 'low', label: '무게를 낮춰서 해 볼게요', cls: 'ghost' }, ...(x.pn ? [{ v: 'off', label: '표시 지우기', cls: 'ghost' }] : []), { v: 'no', label: '닫기', cls: 'ghost' }] });
  if (S.active !== a || !a.ex.includes(x) || !['stop', 'sim', 'low', 'off'].includes(r.v)) return;
  if (r.v === 'off') { delete x.pn; saveActive(); rerenderWO(); return; }
  const back = keepEx(a); x.pn = 1;
  if (r.v === 'sim') { saveActive(); rerenderWO(); return openSimilar({ i: a.ex.indexOf(x) }); }
  if (r.v === 'stop') {
    if (n) { x.sets = x.sets.filter(s => s.done); delete x.sg; delete x.sn; woGroups(a); if (S.rest) stopRest(); }
    else { a.ex.splice(a.ex.indexOf(x), 1); woGroups(a); painMark(x.e); }
    saveActive(); rerenderWO(); return toast(n ? `${x.name}${eul(x.name) === '을' ? '은' : '는'} 여기까지 기록해요. 다음 운동 때 다시 물어볼게요` : `${x.name}${eul(x.name)} 뺐어요. 다음에 할 때 다시 알려 드려요`, back);
  }
  x.sets.forEach(s => { if (!s.done && s.t !== 'W') { const w = wTake(x.e, s.w); if (w > 0) s.w = wShow(x.e, snapW(x.e, w * 0.7)); } });
  saveActive(); rerenderWO(); toast('남은 세트를 30%쯤 가볍게 바꿨어요. 그래도 아프면 멈춰요', back);
}
const PAINSOS = '가슴 통증, 어지러움, 숨이 심하게 차면 바로 멈추고 119에 연락해요. 부었거나 며칠 지나도 아프면 병원에 가요.';
/* the last time a lift hurt: from the log, or marked when it was dropped before its first set */
const painMark = e => { const p = S.plan; if (!p) return; p.pain = Object.assign({}, p.pain, { [e]: ymd() }); savePlan(); };
function painLast(e) { const h = (S.hist[e] || [])[0], d = S.plan && S.plan.pain && S.plan.pain[e]; return h && h.pn && !(d > h.date) ? h.date : d && !(h && h.date > d) ? d : ''; }
/* pause: time spent paused is kept out of the workout's duration, and survives closing the app */
const actMs = a => (a.pAt || Date.now()) - a.start - (+a.pz || 0);
const vStart = a => Date.now() - Math.max(0, actMs(a));
const durMin = s => Math.max(1, Math.round((s.end - s.start - (+s.pz || 0)) / 60000));
function pauseWO() {
  const a = S.active; if (!a || a.pAt) return;
  a.pAt = Date.now(); S.woTop = WO.scrollTop;
  if (S.rest && !S.rest.drop && !S.rest.go) { S.rest.left = S.rest.end - Date.now(); unbeep(); }
  saveActive(true); renderWorkout(); WO.scrollTop = 0;
}
function resumeWO() {
  const a = S.active; if (!a || !a.pAt) return;
  a.pz = (+a.pz || 0) + (Date.now() - a.pAt); a.pAt = 0;
  const R = S.rest;
  if (R && !R.drop && !R.go && R.left != null) { if (R.left > 0) { R.end = Date.now() + R.left; delete R.left; beep((R.end - Date.now()) / 1000); } else S.rest = null; }
  saveActive(true); renderWorkout(); WO.scrollTop = S.woTop || 0;
}
function startWorkout(di) {
  S.nowI = null;
  const p = S.plan, day = p.days[di], dl = isDeloadWeek(), G = ssGroups(day.ex);
  S.active = { id: uid(), start: Date.now(), date: ymd(), dayId: day.id, d: di, day: dName(day, di) || `Day ${di + 1}`, deload: dl, ex: day.ex.map((it, i) => Object.assign(mkEx(it, dl, day.id), G[i] ? { sg: G[i].g, sn: G[i].n } : {})) };
  chkPick(S.active);
  saveActive(true); openWorkout();
}
function mkEx(it, dl, dayId, adhoc) {
  const x = mkEx0(it, dl, dayId, adhoc);
  x.sets.forEach((s, j) => (s.d || []).forEach((q, k) => { const g = rndGoal(x, j, k); q.r = g != null ? String(g) : ''; }));
  return x;
}
function mkEx00(it, dl, dayId, adhoc) {
  const t = target(it, dl, dayId), x = exInfo(it.e), c = t.cmp;
  return { id: uid(), e: it.e, tz: tzOf(it) || undefined, uni: uniOf(it) ? 1 : undefined, sep: t.sep ? 1 : undefined, refL: t.sides && t.sides.L.cmp ? { w: t.sides.L.cmp.w, reps: t.sides.L.cmp.reps, b15: t.sides.L.cmp.b15 } : undefined, refR: t.sides && t.sides.R.cmp ? { w: t.sides.R.cmp.w, reps: t.sides.R.cmp.reps, b15: t.sides.R.cmp.b15 } : undefined, tt: t.timed ? (t.sets.find(z => z.t === 'N') || {}).r : undefined, name: exName(it.e), c: isComp(x), mode: it.mode, bw: !!it.bw, memo: it.note || '', tag: t.tag, tg: tagText(t), why: t.why, extra: 0, step: gU(it.e, t.step), rx: +it.rx || 0, cn: adhoc ? undefined : coachNote(it, dayId) || undefined,
    iid: adhoc ? null : it.id, ref: c ? { w: c.w, reps: c.reps, all: c.all, best: c.best, b15: c.b15, maxr: c.maxr, vol: c.vol } : null, pw: (n => n && n.w != null ? n.w : undefined)(t.sets.find(z => z.t === 'N')), prev: t.sep ? (h => h ? prevStrE(h, it.e) : '')(itemHist(it, dayId).filter(h => !h.deload)[0]) : c ? prevStrE(c, it.e) + ckNote(c) : '',
    sets: t.sets.map(s => { const o = { t: s.t, w: s.w == null && it.bw && s.t !== 'W' ? '0' : wShow(it.e, s.w), r: String(s.r), tr: s.r, done: false }; if (t.sep && s.t !== 'W') { o.w2 = wShow(it.e, s.w2); o.r2 = String(s.r2); o.tr2 = s.r2; } else if (uniOf(it) && s.t !== 'W') o.r2 = String(s.r); if (s.d) { o.d = s.d.map((w, k) => ({ w: w == null ? '' : wShow(it.e, w), r: '', o: s.do && s.do[k] != null ? gU(it.e, s.do[k]) : null, tr: s.dr ? s.dr[k] : null, done: false })); if (s.u) o.u = 1; } return o; }) };
}
function workEx(id, base, tz) {
  const it = newItem(id), bt = tz || (base ? tgOf(base) : '');
  if (tzOk(id, bt)) it.tz = bt;
  if (base) { const n = base.sets.filter(s => s.t !== 'W').length || 3; it.sets = S.active.deload ? n * 2 : n; it.reps = +((base.sets.find(s => s.t !== 'W') || {}).tr) || 10; }
  return mkEx(it, S.active.deload, S.active.dayId, true);
}
const WOK = 'upset-wo';          // set while the workout is on screen: the id of the workout
function openWorkout() { if (!S.active) return; WO.hidden = false; lsSet(WOK, S.active.id); syncLock(); renderWorkout(); ensureTick(); }
/* the first set still to do, in the middle of the screen */
function seeNow() { const r = WO.querySelector('.set.now'); if (r && counts().dn) r.scrollIntoView({ block: 'center' }); }
function closeWorkout() { WO.hidden = true; WO.innerHTML = ''; lsDel(WOK); syncLock(); renderMain(); }
const counts = () => { const a = S.active; return { tot: sum(a.ex.map(x => x.sets.length)), dn: sum(a.ex.map(x => x.sets.filter(s => s.done).length)) }; };
/* last time's numbers for a lift in progress (a workout begun before an update may lack the newer ones) */
const refFull = x => { const r = x.ref; return r.b15 != null && r.maxr != null ? r : Object.assign({}, r, { b15: bestOf(x.e, r.all || [], bwAt(ymd()), REPX), maxr: Math.max(1, ...(r.all || []).map(q => q.r)) }); };
/* reps in one set that keep the estimated 1RM within 4% of last time's at a heavier weight; 0 when it cannot be said */
function repsNeed(e, w, bw, b) { const l = loadOf(e, w, bw); if (!l || !(b > 0)) return 0; for (let r = 1; r <= REPX; r++) if (e1(l, r) >= HOLD * b) return r; return 0; }
function meter(x) {
  if (x.sep) {
    const side = k => { const R = k ? x.refR : x.refL, d = x.sets.filter(q => q.done && q.t !== 'W').map(q => ({ w: wTake(x.e, k ? q.w2 : q.w) || 0, r: num(k ? q.r2 : q.r) || 0 })).filter(q => q.r > 0); if (!R || !d.length) return null; const cw = Math.max(...d.map(q => q.w)), cr = sum(d.filter(q => q.w === cw).map(q => q.r)), rr = sum(R.reps || []), held = !(R.b15 > 0) || Math.max(0, ...d.filter(q => q.r <= REPX).map(q => e1(q.w, q.r))) >= HOLD * R.b15; return { v: (cw > R.w && held) || (cw === R.w && cr > rr) ? 0 : cw === R.w ? rr - cr + 1 : -1, cr, rr, up: cw > R.w }; };
    const a = side(0), b = side(1);
    if (!a && !b) return { c: '', t: '' };
    if (a && b && a.v === 0 && b.v === 0) return { c: 'ok', t: '과부하 달성 · 양쪽 다', p: 1 };
    const row = (n, o) => !o ? null : o.v === 0 ? { l: `${n} · ${o.up ? '무게를 올렸어요' : `지난번 총 ${o.rr}회 · 지금 ${o.cr}회`}`, s: '넘었어요', p: 1 } : o.v > 0 ? { l: `${n} · 지난번 총 ${o.rr}회 · 지금 ${o.cr}회`, s: `${o.v}회 더`, p: o.cr / (o.rr + 1) } : { l: `${n} · ${o.up ? '무게는 올랐는데 횟수가 많이 줄었어요' : '지난번보다 가벼워요'}`, s: '', p: null };
    return { c: (a && a.v === 0) || (b && b.v === 0) ? 'ok' : 'go', t: ' ', rows: [row('왼쪽', a), row('오른쪽', b)].filter(Boolean) };
  }
  if (isT(x.e)) {
    const d = x.sets.filter(s => s.done && s.t !== 'W').map(s => num(s.r) || 0).filter(v => v > 0); if (!d.length) return { c: '', t: '' };
    const mn = Math.min(...d), tot = sum(d), rt = x.ref ? sum(x.ref.reps || []) : 0;
    if (x.tt && mn >= x.tt) return { c: 'ok', t: `목표 ${x.tt}초 달성`, p: 1 };
    if (x.ref && tot > rt) return { c: 'ok', t: `과부하 달성 · +${tot - rt}초`, p: 1 };
    return { c: 'go', t: x.tt ? `가장 짧게 버틴 세트 ${mn}초` : '', s: x.tt ? `${x.tt}초까지 ${x.tt - mn}초 더` : '', p: x.tt ? mn / x.tt : null };
  }
  if (!x.ref) return { c: '', t: '' };
  const done = x.sets.filter(s => s.done && s.t !== 'W').map(s => ({ w: wTake(x.e, s.w) || 0, r: sR(x, s) })).filter(s => s.r > 0), as = isAs(x.e);
  if (!done.length) return { c: '', t: '' };
  const cw = Math.max(...done.map(s => s.w)), cr = sum(done.filter(s => s.w === cw).map(s => s.r)), rr = sum(x.ref.reps);
  const bw = bwAt(ymd()), ref = refFull(x), now = { w: cw, reps: done.filter(s => s.w === cw).map(s => s.r), all: done, b15: bestOf(x.e, done, bw, REPX), maxr: Math.max(...done.map(s => s.r)), vol: 0 };
  if (cw > x.ref.w) {
    const lab = inU(x.e, as ? `보조 ${fmt(toU(x.e, cw - x.ref.w))}kg 줄임` : `무게 +${fmt(toU(x.e, cw - x.ref.w))}kg`);
    if (judge(now, ref) === 'up') return { c: 'ok', t: `과부하 달성 · ${lab}`, p: 1 };
    const held = judge(Object.assign({}, now, { all: ref.all }), ref) === 'up', need = Math.ceil(ref.all.length / 2);
    if (held) return { c: 'go', t: `${lab} · ${done.length}세트`, s: `${need - done.length}세트 더 하면 달성`, p: done.length / need };
    const top = Math.max(...now.reps), nr = repsNeed(x.e, cw, bw, ref.b15);
    return { c: 'go', t: `${lab} · 지금 ${top}회`, s: nr ? `한 세트에 ${nr}회면 달성` : '', p: nr ? top / nr : null };
  }
  if (cw === x.ref.w) {
    if (cr > rr) return { c: 'ok', t: `과부하 달성 · 지난번 총 ${rr}회 → 지금 ${cr}회`, p: 1 };
    if (cr === rr && liveVol(x) > (+x.ref.vol || 0) + 0.01) return { c: 'ok', t: x.sets.some(s => s.done && (s.d || []).some(q => q.done)) ? '과부하 달성 · 이어서 한 것까지 든 무게 증가' : '과부하 달성 · 든 무게 증가', p: 1 };
    return { c: 'go', t: `지난번 총 ${rr}회 · 지금 ${cr}회`, s: `${rr - cr + 1}회 더 하면 넘어요`, p: cr / (rr + 1) };
  }
  if (ref.b15 > 0 && now.b15 > ref.b15) return { c: 'ok', t: '과부하 달성 · 추정 1RM 상승', p: 1 };
  if (x.mode !== 'same' && x.sets.some(s => !s.done && s.t !== 'W')) return { c: '', t: '가장 무거운 세트까지 하면 지난번과 비교해요' };
  return { c: '', t: inU(x.e, as ? `지난번보다 보조가 ${fmt(toU(x.e, x.ref.w - cw))}kg 많아요` : `지난번보다 ${fmt(toU(x.e, x.ref.w - cw))}kg 가벼워요`) };
}
/* before the first workout: when to stop. Shown until it is read. */
function safeCard() {
  const p = S.plan; if (!p || p.safe) return '';
  return `<section class="ints safe" role="note"><h2>아프면 멈춰요</h2><p>찌르는 통증이나 저림이 느껴지면 그 운동은 바로 멈추고, 운동 이름 옆 ⋯ 메뉴에서 ‘아파요’를 눌러요. ${PAINSOS}</p><div class="intf"><button class="lk" data-a="safe-open">자세히</button><button class="lk vi" data-a="safe-ok">알겠어요</button></div></section>`;
}
const teen = () => !!(S.plan && S.plan.me && S.plan.me.teen);
function openSafe() {
  const p = S.plan || {}, t = teen(), li = a => `<ul>${a.map(q => `<li>${q}</li>`).join('')}</ul>`;
  OV.innerHTML = `<header class="ovh"><button class="ib" data-a="ov-close" aria-label="닫기">${I.back}</button><div class="ovt"><b>통증과 안전</b></div></header>
<div class="wrap su sfw"><div class="card prn"><p class="lab vi">바로 멈춰요</p>${li(['가슴 통증, 심한 숨참, 어지러움이 있으면 운동을 모두 멈추고 119에 연락해요.', '관절을 찌르는 통증, 저림, 힘 빠짐이 있으면 그 운동을 멈춰요.', '부었거나 며칠 지나도 아프면 병원에 가요.'])}</div>
<div class="card prn"><p class="lab">아파요 버튼</p>${li(['운동 화면에서 운동 이름 옆 ⋯ 메뉴의 ‘아파요’를 눌러요.', '그만하기, 안 아픈 운동으로 바꾸기, 무게 낮추기 중에 골라요.', '아팠던 날의 기록은 감소로 세지 않고, 다음 목표를 정할 때도 빼요. 다음에 그 운동을 할 때 다시 알려 줘요.'])}<p class="hint mt">앱은 다친 곳을 진단할 수 없어요. ${evs('현장 방법')}</p></div>
<div class="card prn"><p class="lab">시작하기 전에 의사와 상의해요</p>${li(['심장·혈압·신장 질환이 있거나 약을 먹고 있을 때', '임신 중이거나 출산한 지 얼마 안 됐을 때', '최근에 다치거나 수술했을 때'])}</div>
<div class="card prn"><p class="lab">18세 미만이라면</p>${li(['청소년도 자세를 배우고 지도를 받으면 근력 운동으로 힘과 체력을 키울 수 있어요.', '무게보다 자세가 먼저예요. 선생님이나 트레이너, 보호자가 봐 주는 곳에서 해요.', '최대 무게에 도전하거나 끝까지 가는 세트는 혼자 하지 않아요.', '이 앱의 숫자 기준은 대부분 18세 이상을 본 연구에서 왔어요.'])}
<button class="ssr mt" data-a="teen" aria-pressed="${t}"><span><b>18세 미만이에요</b><small>켜면 세트마다 2~3개 남기고 멈추게 안내하고, 끝까지 가는 점검 세트를 쓰지 않아요</small></span><i class="sw" aria-hidden="true"></i></button>
<p class="hint mt">${evs('전문가 합의')} ${refA('청소년 근력 운동', 'AAP 2020')} ${refA('청소년 근력 운동', '국제 합의문 2014')}</p></div></div>`;
  OV.hidden = false; OV.scrollTop = 0; syncLock();
}
/* every workout opens with what decides growth: sets taken close to failure (until closed) */
const INTENS = ['강도 있게 하지 않으면 근육은 크기 어려워요', '편하게 끝난 세트는 근육을 덜 키워요', '마지막 두 개가 버거울수록 근육이 더 커요'];
function intensHtml(a) {
  if (a.ix || a.deload || !isCoach() || teen()) return '';
  const h = INTENS[(parseInt(String(a.id).slice(-4), 36) || 0) % INTENS.length];
  return `<section class="ints" role="note"><h2>${h}</h2><p>세트마다 1~2개만 더 할 수 있을 때까지 해요. 한계에 가깝게 한 세트일수록 근육이 더 컸고, 끝까지 가는 것과 1~2개 남기는 것은 비슷했어요.</p><div class="intf">${evs('메타회귀 · 무작위 대조')}<button class="lk vi" data-a="ix-close">알겠어요</button></div></section>`;
}
function renderWorkout() {
  const a = S.active; syncWake(); if (!a) return;
  const c = counts();
  if (a.pAt) {
    WO.innerHTML = `<header class="ovh"><button class="ib" data-a="wo-min" aria-label="홈으로">${I.back}</button><div class="ovt"><b>${esc(a.day)}</b><span>${c.dn}/${c.tot}세트 완료</span></div></header>
<div class="wrap pzv"><p class="lab">일시정지</p><b class="pzt" id="wo-time">${elapsed(vStart(a))}</b><p class="hint">멈춘 시간은 운동 시간에 넣지 않아요. 앱을 닫았다 열어도 그대로예요.</p>
<button class="btn" data-a="wo-resume">계속하기</button><button class="btn sub" data-a="wo-finish">저장하고 끝내기</button>
<div class="row-c"><button class="lk danger" data-a="wo-discard">운동 취소</button></div></div>`;
    return;
  }
  WO.innerHTML = `<header class="ovh woh"><button class="ib" data-a="wo-min" aria-label="홈으로 (운동은 계속돼요)">${I.back}</button>
<div class="ovt"><b>${esc(a.day)}</b><span><span id="wo-time">${elapsed(vStart(a))}</span> · <span id="wo-cnt">${c.dn}/${c.tot}세트</span></span></div>
<button class="ib" data-a="wo-pause" aria-label="일시정지">${I.pause}</button><button class="btn sm" data-a="wo-finish">완료</button>
<div class="bar wpg" style="--n:${Math.max(1, c.tot)};--g:${c.tot > 36 ? 2 : 4}px"><i id="wo-pg" style="width:${c.tot ? c.dn / c.tot * 100 : 0}%"></i></div></header>
<div class="wrap wob">${a.deload ? '<p class="ban amb">가볍게 하는 주(디로딩)예요. 무게는 그대로, 본세트는 절반이에요.</p>' : ''}${safeCard() || intensHtml(a) + tipHtml('w', '세트를 마치면 오른쪽 체크 버튼을 눌러요. 쉬는 시간은 앱이 재요. 드롭·어센딩은 운동 아래 버튼으로 넣고, 위쪽 일시정지 버튼으로 잠깐 멈출 수 있어요.')}
${a.ex.map(exCard).join('')}
<div class="sec g2"><button class="btn sub" data-a="wo-add">운동 추가</button><button class="btn sub" data-a="co-new">유산소 기록</button></div>
<label class="card mt wmem"><span class="lab">오늘 운동 메모</span><textarea id="wo-memo" data-f="womemo" rows="2" maxlength="300" placeholder="예: 잠을 못 잤어요, 벤치 자리 2번이 좋았어요">${esc(a.memo || '')}</textarea></label>
<div class="row-c"><button class="lk danger" data-a="wo-discard">운동 취소</button></div></div><div id="rest"></div>`;
  renderRest(); markNow();
}
function markNow() {
  const rows = [...WO.querySelectorAll('.set')], open = rows.filter(r => !r.classList.contains('done')), ix = r => +r.id.split('_')[1], k = S.nowI;
  const pick = open.length ? (k != null && (open.find(r => ix(r) === k) || open.find(r => ix(r) > k))) || open[0] : null;
  rows.forEach(r => r.classList.toggle('now', r === pick));
}
/* drop rows */
const xStep = x => x.step != null ? +x.step : stepOf({ e: x.e });
const dropsLeft = s => s.t !== 'W' && (s.d || []).some(q => !q.done);
const tailDrops = x => { const s = x.sets[x.sets.length - 1]; return s && s.d && s.d.length ? s.d : null; };
const sR = (x, s) => x.uni && s.t !== 'W' ? Math.min(num(s.r) || 0, num(s.r2) || num(s.r) || 0) : s.ce > 0 && s.c2 > 0 && s.rir === 0 ? Math.min(s.ce, num(s.r) || 0) : num(s.r) || 0;
const liveVol = x => sum(x.sets.filter(s => s.done && s.t !== 'W' && num(s.r) > 0).map(s => Math.max(0, wTake(x.e, s.w) || 0) * (x.uni ? (num(s.r) || 0) + (num(s.r2) || num(s.r) || 0) : num(s.r)) + sum((s.d || []).filter(q => q.done && num(q.r) > 0).map(q => (wTake(x.e, q.w) || 0) * num(q.r)))));
function refDrop(x, j, k) {
  const ra = x.ref && x.ref.all; if (!ra || !ra.length) return null;
  let wi = -1, last = -1;
  x.sets.forEach((s, n) => { if (s.t !== 'W') { last = n; if (n <= j) wi++; } });
  const u = !!x.sets[j].u, fit = z => !!z && !!z.d && !!z.u === u;
  const own = fit(ra[wi]) ? ra[wi] : j === last ? ra.slice().reverse().find(fit) : null;
  return own && own.d[k] ? own.d[k] : null;
}
/* reps to aim for in a round: one more than last time at the same kg, or the number set in the routine */
function rndGoal(x, j, k) {
  const q = x.sets[j].d[k], pd = refDrop(x, j, k), w = wTake(x.e, q.w), tr = q.tr > 0 ? +q.tr : null, h = pd && w != null && Math.abs(pd.w - w) < 0.01 ? pd.r + 1 : null;
  return h != null && tr != null ? Math.max(h, tr) : h != null ? h : tr;
}
function dropGoal(x, j, k) { const g = rndGoal(x, j, k); return g != null ? `${g}회 목표` : '최대한'; }
function dropRow(x, i, j, k, nm) {
  const s = x.sets[j], q = s.d[k], kn = s.u ? '어센딩' : '드롭', lb = `${nm} ${kn} ${k + 1}`;
  return `<div class="set drop${q.done ? ' done' : ''}" id="d_${i}_${j}_${k}"><span class="sn dr${s.u ? ' up' : ''}">${s.u ? I.fxu : I.fxd}<span class="sr">${kn}</span></span>
<input id="dw_${esc(x.id)}_${j}_${k}" inputmode="decimal" autocomplete="off" data-f="dw" data-i="${i}" data-j="${j}" data-k="${k}" value="${esc(q.w)}" placeholder="${uOf(x.e)}" aria-label="${lb} 무게">
<input id="dr_${esc(x.id)}_${j}_${k}" inputmode="numeric" autocomplete="off" data-f="dr" data-i="${i}" data-j="${j}" data-k="${k}" value="${esc(q.r)}" placeholder="${esc(dropGoal(x, j, k))}" aria-label="${lb} 횟수">
<button class="chk" data-a="drop-chk" data-i="${i}" data-j="${j}" data-k="${k}" aria-label="${lb} 완료" aria-pressed="${!!q.done}">${I.check}</button></div>`;
}
