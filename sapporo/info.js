/* 정보 탭 내용 (실시간 정보 한계, 준비물, 비상 연락처 등) */
window.INFO_HTML = `
<h2>여행 정보</h2>
<details class="guide"><summary><b>이 앱으로 할 수 있는 것 (기능 안내)</b></summary>
<h4>어느 화면에서나</h4>
<ul class="tips">
<li>오른쪽 아래 ⚡ 빠른 메뉴: 숙소로 가는 길·택시 기사님께 숙소, QR·예약 캡처, 지출 기록, 내 위치 보내기, 내 근처 찾기, 못 먹는 음식 카드, 일본어, 비상 연락처, 날씨, 하고 싶은 말 번역, 크게 보여 주기</li>
<li>🔊 버튼은 일본어로 읽어 줘요. 바로 한 번 더 누르면 천천히</li>
</ul>
<h4>일정 탭</h4>
<ul class="tips">
<li>지금 할 일·다음 일정·막차 주의가 맨 위에. 저녁 7시가 넘으면 "내일 준비" 카드 (알람 추천, 날씨, 챙길 것, 하루 정리 보내기)</li>
<li>일정을 누르면 상세: 길찾기·택시용 일본어·영업 여부·가게 전화·메뉴판 번역·예약 일본어·줄 서기 타이머·여기서 쓴 돈 기록·별점·사진·메모·열차 좌석 메모, 비행기는 실시간 운항 확인</li>
<li>후보가 여러 곳인 일정은 상세에서 다른 가게로 바꾸기. 폭설 예보면 Plan B로 자동 전환. 녹았다 어는 날·어는 비 예보면 빙판 주의. 1·5일차엔 김해 날씨도</li>
<li>아래쪽: 늦어졌을 때 시간 밀기, 인쇄·PDF, 잠금화면용 일정 이미지, 🔊 일정 읽어 주기, 오늘의 기록(일기·사진·콜라주, 5일치 기록 파일 저장)</li>
</ul>
<h4>지도·가볼곳 탭</h4>
<ul class="tips">
<li>지도: 하루/전체 경로, 내 위치, 사진 넣은 곳은 주황 테두리</li>
<li>가볼곳: 지금 영업 중·실내·밤·찜 필터, 가까운 순, 여행 중 휴무일 표시, "일정에 추가", 음식 룰렛</li>
</ul>
<h4>지갑 탭</h4>
<ul class="tips">
<li>환율(실시간·그래프·금액표), 가격표 계산기(税抜→세금 포함), 지출 기록·수정·CSV (현금·카드 구분), 반반 정산과 정산 내역 보내기, 예산, 날짜별 실제 vs 예상</li>
<li>지갑 속 현금·동전 세기, 교통카드 잔액 계획, 면세 환급 예상, 선물 장부, 짐 무게, 캡처 보관함(VJW QR·항공권)</li>
</ul>
<h4>정보 탭</h4>
<ul class="tips">
<li>맨 위 "정보 탭에서 찾기"로 원하는 내용만 보기. 체크리스트(출발 전·짐·먹킷리스트·선물·귀국 전날), 커플 빙고, 기차에서 할 질문 카드·일본어 퀴즈·계산대 금액 듣기 연습, 행사·일몰·교통·지하철 개념도·온천 매너·비상 전화·일본어 음성</li>
<li>타임캡슐 편지, 메뉴판·점원 말 일본어, 스스키노 밤 안전, 구급 상담 #7119</li>
<li>공유 링크·QR로 두 사람 일정·지출 맞추기, 바꾼 일정 목록(하나씩 되돌리기), 화면 안 꺼지게, 파일 백업과 저장 공간 확인, 캘린더(.ics)·지도 파일(.kml) 저장, 알림, 날짜 맞바꾸기</li>
</ul>
</details>
<h3>이 앱의 실시간 정보, 되는 것과 안 되는 것</h3>
<div class="tbl"><table>
<thead><tr><th>정보</th><th>상태</th><th>방식</th></tr></thead>
<tbody>
<tr><td>날씨·예보</td><td class="ok">실시간</td><td>Open-Meteo (무료, 키 없음). 30분마다 갱신. 여행 16일 전부터 날짜별 예보가 떠요.</td></tr>
<tr><td>폭설 시 일정 자동 변경</td><td class="ok">자동</td><td>돌풍 17m/s 이상, 적설 20cm 이상, 폭설·강한 눈보라 예보면 Plan B로 바뀌어요.</td></tr>
<tr><td>가게 영업 중 여부</td><td class="mid">계산</td><td>저장된 영업시간과 일본 현재 시각으로 계산. 임시휴무는 못 잡아요. 구글 지도 버튼으로 확인.</td></tr>
<tr><td>JR 다음 열차 N분 후</td><td class="mid">추정</td><td>JR 홋카이도는 실시간 도착 정보를 공개 API로 제공하지 않아요(조사 범위 내). 시간표 간격으로 계산하고, 지연·운휴는 공식 운행정보 링크로 확인.</td></tr>
<tr><td>JR 지연·운휴</td><td class="mid">링크</td><td>JR 홋카이도 공식 운행정보 페이지. 브라우저 보안(CORS) 때문에 앱 안으로 직접 못 불러와요. 서버를 따로 두면 가능.</td></tr>
<tr><td>실제 길찾기·시각표</td><td class="ok">구글 지도</td><td>각 이동 일정의 "길찾기" 버튼이 구글 지도 대중교통 경로를 열어요.</td></tr>
<tr><td>장소 사진</td><td class="ok">실제 사진</td><td>위키백과 사진을 자동으로 불러오고, 직접 찍은 사진으로 바꿀 수 있어요.</td></tr>
</tbody></table></div>

<h3>여행 기간(1/23~27) 즈음 행사</h3>
<div class="tbl"><table>
<thead><tr><th>행사</th><th>보통 시기</th><th>우리 일정과</th></tr></thead>
<tbody>
<tr><td>조잔케이 유키토로 2027</td><td>2027.1.20~2.28, 18:00~21:30 (발표)</td><td class="ok">겹침 (2일차 18시)</td></tr>
<tr><td>청의호수 겨울 라이트업</td><td>2026.10.22~2027.4.21, 1월은 17:00~21:00</td><td class="ok">겹침 (3일차 17시)</td></tr>
<tr><td>삿포로 눈축제 2027 (제77회)</td><td>2027.2.4~2.11 (삿포로 관광 사이트 목록 기준)</td><td class="mid">안 겹침. 1월 말엔 오도리 공원에서 대형 눈조각 제작 중</td></tr>
<tr><td>오타루 유키아카리노미치</td><td>2월 초~중순</td><td class="no">안 겹칠 가능성 높음</td></tr>
<tr><td>아사히카와 겨울축제</td><td>2월 초</td><td class="no">안 겹칠 가능성 높음</td></tr>
<tr><td>삿포로 화이트 일루미네이션</td><td>오도리 ~2026.12.25 · 역앞거리 ~2027.2.11 · 남1조거리 ~3.14 · 아카프라·아카렌가 ~2.28, 16:30~22:00</td><td class="ok">오도리 빼고 겹침 (1일차 밤)</td></tr>
<tr><td>나카지마 공원 일루미네이션 (SNOWFISH, 2026 새 회장)</td><td>2027.1.9~1.28, 10:00~20:00</td><td class="ok">겹침 (스스키노 남쪽)</td></tr>
</tbody></table></div>
<p class="muted">유키토로·청의호수·화이트 일루미네이션은 2026년 11월 발표 기준(일루미네이션은 삿포로시 11/10 시장 회견 자료). 나머지는 예년 기준이라 발표되면 업데이트할게요.</p>

<h3>커플 사진 명소 (일정 순서대로)</h3>
<ul class="tips">
<li>1일차: 오도리 공원에서 TV탑 올려다보기, 밤 스스키노 교차로 닛카 간판 앞</li>
<li>2일차: 조잔케이 유키토로 눈 등불 사이 (삼각대 없이도 등불 빛이 예뻐요, 휴대폰 야간 모드)</li>
<li>3일차: 동물원 펭귄 산책 줄 앞, 흰수염 폭포 다리 위 파란 물, 청의호수 라이트업 (손이 시려서 장갑 낀 채 터치되는 장갑 추천)</li>
<li>4일차: 다키노 튜브 썰매 내려오는 순간(동영상), 모이와야마 정상 "행복의 종" 앞 야경 (사랑의 자물쇠 명소)</li>
<li>5일차: 신치토세 공항 로이스 초콜릿 월드 유리창 앞</li>
<li>팁: 추우면 배터리가 갑자기 꺼져요. 휴대폰을 안주머니에 넣고 찍을 때만 꺼내기</li>
</ul>

<h3>편의점에서 꼭 사 볼 것</h3>
<ul class="tips">
<li>세이코마트 (홋카이도 편의점): 핫셰프 가츠동·감자튀김, 멜론 소프트, 자체 브랜드 우유 아이스</li>
<li>어디서나: 가라나(ガラナ) 탄산, 삿포로 클래식 맥주, 홋카이도 우유 커피</li>
<li>로손: 가라아게군 / 패밀리마트: 패미치키</li>
</ul>

<h3>해 뜨고 지는 시각 (1월 말 삿포로)</h3>
<p>일출 약 06:55, 일몰 약 16:40. 오후 4시면 어두워지기 시작해서 야외 구경은 낮에, 야경·라이트업은 4시 반 이후로 잡았어요.</p>

<h3>교통 꿀팁</h3>
<ul class="tips">
<li><b>모르면 여기 가서 물어보기</b>: JR 삿포로역 서쪽 통로 북쪽 출구 쪽 "식과 관광 정보관"에 관광안내소(8:30~20:00, 휴무 없음)와 JR 외국인 안내데스크(8:30~19:00)가 있어요. 표 사는 법·버스 타는 곳·날씨로 운휴 여부를 물어볼 수 있고, 같은 곳에 충전 코너·환전기도 있어요 (구타비 2026.11 기준, 연말연시 변경 가능)</li>
<li>지하철 도니치카 티켓: 토·일·공휴일 지하철 하루 무제한 (1·2일차가 토·일)</li>
<li>지하철 1일 승차권: 평일에 지하철 많이 타는 날 (4일차)</li>
<li><b>신용카드 터치 결제로 지하철 타기</b>: 삿포로 지하철 전 49개 역에서 Visa·Mastercard·JCB·AMEX 등 터치 결제 카드(휴대폰 포함)를 개찰구 리더에 대면 돼요. 2026.3.26부터 하루 상한이 생겨서 평일 ¥830, 토·일·공휴일 ¥520을 넘으면 그날은 더 안 빠져나가요 = 표 안 사도 자동으로 1일권·도니치카와 같아요 (삿포로시 교통국, 2026.3). 어른 요금만, 지하철만(JR·버스 안 됨). 카드 한 장 = 한 사람이라 둘이 각자 카드로 찍기. 같은 카드라도 실물 카드와 휴대폰을 섞어 쓰면 따로 계산돼요. 한국 발급 카드도 되는지는 공식 안내에 없어서, 첫 탑승 때 안 되면 표를 사세요</li>
<li><b>노면전차도 터치 결제</b>: 2026.4.27부터 모든 전차에서 돼요. 탈 때는 아무것도 안 하고, <b>내릴 때</b> 차 안 전용 단말기에 카드를 대요. 토·일·공휴일엔 하루 ¥460(2번 탄 값)을 넘으면 그날은 무료 (평일 상한은 없음). 어른 요금만, 전차끼리만 합산 (SMBC·JCB 보도자료 2026.4.22)</li>
<li>교통카드(Kitaca·Suica)로 JR·지하철·노면전차·시내버스 다 돼요. 일부 교외 버스는 현금만</li>
<li>2026.3.14부터 홋카이도 특급은 전부 전석 지정석이에요(자유석 특급권 없음). 지정석이 매진이면 같은 값의 "좌석 미지정권(座席未指定券)"을 사서 빈자리에 앉고, 그 자리 주인이 오면 비켜 주거나 서서 가요. S킵푸·R킵푸·아사히야마 동물원 킵푸·후라노 비에이 프리 킵푸는 그때 판매가 끝났어요 (Impress 트래블 워치, 2026.3.13). 할인은 에키넷 "토쿠다네1"</li>
<li>삿포로역~오도리~스스키노는 지하보도로 연결돼서 눈·바람 맞지 않고 걸을 수 있어요</li>
<li>삿포로 택시 첫 요금 ¥600(1.05km, 2025.12 개정), 이후 272m마다 ¥100. 겨울(12/10~3/26)엔 회사에 따라 2할 할증, 밤 22~5시도 2할. 숙소를 정하면 장소 상세에 예상 요금이 나와요. 일정 상세 화면의 "택시·현지인에게 보여주기"로 일본어 목적지 보여주기</li>
</ul>
<details class="guide"><summary><b>JR 안내·기상 경보 일본어 읽는 법</b></summary>
<dl class="kv">
<dt>運休 (운큐)</dt><dd>운행 취소 (그 열차는 안 다녀요)</dd>
<dt>計画運休</dt><dd>계획 운휴: 폭설 예보로 미리 정해 둔 운행 취소. 전날 저녁에 발표되는 경우가 많아요</dd>
<dt>運転見合わせ</dt><dd>운행 일시 중지 (다시 다닐 수도 있음)</dd>
<dt>遅延 / 遅れ</dt><dd>지연 / 늦어짐 (예: 約30分遅れ = 약 30분 늦음)</dd>
<dt>運転再開</dt><dd>운행 재개</dd>
<dt>払い戻し</dt><dd>환불 (운휴·큰 지연이면 표를 환불받을 수 있어요. 역 창구에서)</dd>
<dt>振替輸送</dt><dd>대체 수송 (다른 교통수단으로 갈아타게 해 줌)</dd>
<dt>大雪警報</dt><dd>폭설 경보 (주의보보다 한 단계 위)</dd>
<dt>暴風雪警報</dt><dd>눈보라 경보: 앞이 안 보일 수 있어 비에이·외곽 이동은 피하기</dd>
<dt>注意報</dt><dd>주의보 (경보보다 아래 단계)</dd>
<dt>なだれ / 着雪 / 低温</dt><dd>눈사태 / 전선·나무에 눈 붙음 / 낮은 기온</dd>
</dl>
<p class="muted">일정 탭 날씨 아래 "경보·주의보" 링크로 기상청 화면을 바로 열 수 있어요.</p>
</details>
<details class="guide"><summary><b>홋카이도 사투리 6개 (알아들으면 재밌는 말)</b></summary>
<dl class="kv">
<dt>なまら (나마라)</dt><dd>엄청, 진짜. "なまらうまい" = 진짜 맛있다 <button type="button" class="sayb" data-say="なまらうまい">🔊</button></dd>
<dt>しばれる (시바레루)</dt><dd>살을 에듯 춥다. "今日はしばれるね" = 오늘 엄청 춥네 <button type="button" class="sayb" data-say="今日はしばれるね">🔊</button></dd>
<dt>めんこい (멘코이)</dt><dd>귀엽다. 펭귄 보면서 써 보기 <button type="button" class="sayb" data-say="めんこい">🔊</button></dd>
<dt>なげる (나게루)</dt><dd>(쓰레기를) 버리다. "ゴミなげといて" = 쓰레기 버려 줘</dd>
<dt>手袋をはく (테부쿠로오 하쿠)</dt><dd>장갑을 끼다 (표준어는 はめる)</dd>
<dt>したっけ (시탓케)</dt><dd>그럼, 그럼 안녕. 헤어질 때 가볍게</dd>
</dl>
</details>
<details class="guide"><summary><b>라멘집 주문 순서 (식권기·면 익힘·토핑)</b></summary>
<ol class="tips">
<li><b>식권기(券売機)</b>: 입구 자판기에 돈을 먼저 넣고 메뉴 버튼 누르기. 보통 왼쪽 위 큰 버튼이 대표 메뉴. 천 엔 지폐만 받는 기계가 많아요. 다 사면 <b>おつり</b>(거스름돈) 버튼</li>
<li><b>앉으면</b>: 식권을 카운터 위에 올려 두거나 점원에게 건네요. 물은 셀프인 곳이 많아요(セルフ)</li>
<li><b>면 익힘</b>: 물어보면 <b>かため</b>(카타메, 꼬들) · <b>ふつう</b>(후츠, 보통) · <b>やわらかめ</b>(야와라카메, 부드럽게). 맛 진하기는 <b>濃いめ</b>(코이메)·<b>薄め</b>(우스메)</li>
<li><b>삿포로 토핑</b>: 미소라멘엔 <b>バター</b>(버터)·<b>コーン</b>(옥수수)이 단골. <b>味玉</b>(아지타마, 간장 달걀) · <b>チャーシュー</b>(차슈) · <b>ネギ</b>(파) · <b>大盛り</b>(곱빼기)</li>
<li><b>다 먹으면</b>: 그릇을 카운터 위로 올려 주면 좋아요. 나가면서 "고치소사마데시타"</li>
</ol>
<p><button type="button" class="sayb" data-say="かためでお願いします">🔊 카타메데 오네가이시마스 <span class="muted">(면 꼬들하게요)</span></button> <button type="button" class="sayb" data-say="おすすめはどれですか">🔊 오스스메와 도레데스카 <span class="muted">(추천은 뭐예요?)</span></button> <button type="button" class="sayb" data-say="ごちそうさまでした">🔊 고치소사마데시타 <span class="muted">(잘 먹었습니다)</span></button></p>
</details>
<details class="guide"><summary><b>메뉴판·가게 앞 일본어 읽는 법</b></summary>
<dl class="kv">
<dt>味噌 / 醤油 / 塩</dt><dd>미소(된장) / 쇼유(간장) / 시오(소금). 라멘 국물 종류. 삿포로는 미소가 대표</dd>
<dt>並 / 大盛り / 小盛り</dt><dd>보통 / 곱빼기 / 적게</dd>
<dt>定食 / 丼 / 単品</dt><dd>밥·국이 붙은 세트 / 덮밥 / 그 요리만</dd>
<dt>ライス / おかわり</dt><dd>공기밥 / 한 그릇 더 (무료인 집도 있어요: おかわり無料)</dd>
<dt>食券</dt><dd>식권. 입구 자판기에서 먼저 사서 점원에게 건네요</dd>
<dt>辛さ / 辛口 / 甘口</dt><dd>매운 정도 / 매운맛 / 순한맛. 스프카레는 숫자로 매운 단계를 골라요</dd>
<dt>本日のおすすめ / 限定</dt><dd>오늘의 추천 / 한정 메뉴</dd>
<dt>売り切れ / 準備中</dt><dd>품절 / 준비 중(아직 안 열었거나 쉬는 시간)</dd>
<dt>生ビール / ソフトドリンク</dt><dd>생맥주 / 음료(무알코올)</dd>
<dt>飲み放題 / 食べ放題</dt><dd>음료 무제한 / 음식 무제한 (보통 시간 제한 있음)</dd>
<dt>お通し</dt><dd>이자카야에서 자리에 앉으면 나오는 기본 안주. 주문 안 해도 1인당 몇백 엔이 붙는 게 보통이에요</dd>
<dt>税込 / 税抜</dt><dd>세금 포함 / 세금 별도 (지갑 탭 가격표 계산기)</dd>
<dt>現金のみ / カード可</dt><dd>현금만 / 카드 돼요</dd>
<dt>店内 / お持ち帰り</dt><dd>매장에서 먹기 / 포장</dd>
<dt>L.O. (ラストオーダー)</dt><dd>마지막 주문 시각. 문 닫는 시각보다 30분쯤 빨라요</dd>
<dt>営業中 / 定休日</dt><dd>영업 중 / 정기 휴일</dd>
</dl>
</details>
<details class="guide"><summary><b>점원이 하는 말 알아듣기 (편의점·식당)</b></summary>
<dl class="kv">
<dt><button type="button" class="sayb" data-say="温めますか?">🔊 温めますか?</button></dt><dd>데워 드릴까요? (도시락·빵) <span class="muted">(아타타메마스카)</span> → 대답: はい、お願いします (네) / 大丈夫です (괜찮아요)</dd>
<dt><button type="button" class="sayb" data-say="袋はご利用ですか?">🔊 袋はご利用ですか?</button></dt><dd>봉투 쓰세요? (유료 ¥3~5) <span class="muted">(후쿠로와 고리요-데스카)</span> → 대답: お願いします / 大丈夫です</dd>
<dt><button type="button" class="sayb" data-say="お箸(スプーン)はおつけしますか?">🔊 お箸(スプーン)はおつけしますか?</button></dt><dd>젓가락(숟가락) 넣어 드릴까요? <span class="muted">(오하시와 오츠케시마스카)</span> → 대답: 2つお願いします (두 개요)</dd>
<dt><button type="button" class="sayb" data-say="ポイントカードはお持ちですか?">🔊 ポイントカードはお持ちですか?</button></dt><dd>포인트 카드 있으세요? <span class="muted">(포인토 카도와 오모치데스카)</span> → 대답: ないです (없어요)</dd>
<dt><button type="button" class="sayb" data-say="お支払いは?">🔊 お支払いは?</button></dt><dd>결제는 어떻게 하세요? <span class="muted">(오시하라이와)</span> → 대답: カードで (카드로) / 現金で (현금으로)</dd>
<dt><button type="button" class="sayb" data-say="レシートはご利用ですか?">🔊 レシートはご利用ですか?</button></dt><dd>영수증 필요하세요? <span class="muted">(레시토와 고리요-데스카)</span> → 대답: お願いします / 大丈夫です</dd>
<dt><button type="button" class="sayb" data-say="何名様ですか?">🔊 何名様ですか?</button></dt><dd>몇 분이세요? (식당 입구) <span class="muted">(난메-사마데스카)</span> → 대답: 2人です (후타리데스)</dd>
<dt><button type="button" class="sayb" data-say="少々お待ちください">🔊 少々お待ちください</button></dt><dd>잠시만 기다려 주세요 <span class="muted">(쇼-쇼- 오마치 쿠다사이)</span></dd>
<dt><button type="button" class="sayb" data-say="お決まりですか?">🔊 お決まりですか?</button></dt><dd>주문 정하셨어요? <span class="muted">(오키마리데스카)</span> → 대답: まだです (아직이요) / これください</dd>
<dt><button type="button" class="sayb" data-say="お会計はレジでお願いします">🔊 お会計はレジでお願いします</button></dt><dd>계산은 계산대에서 해 주세요 <span class="muted">(오카이케-와 레지데)</span></dd>
</dl>
<p class="muted">🔊를 눌러 미리 들어 두면 실제로 들을 때 덜 당황해요.</p>
</details>

<h3>일본 노선버스 타는 법 (2·3·4일차)</h3>
<details class="guide"><summary><b>조잔케이·비에이·마코마나이 버스 전에 한 번 읽기</b></summary>
<ol class="tips">
<li><b>타기</b>: 시외·노선버스는 보통 <b>뒷문(가운데 문)으로 타고 앞문으로 내려요</b>. 앞으로 타는 버스도 있으니 문 위 표시(入口·乗り口)를 보기</li>
<li><b>탈 때 찍거나 뽑기</b>: 교통카드면 문 옆 단말기에 찍기. 현금이면 번호가 적힌 종이 <b>정리권(整理券)</b>을 뽑아서 내릴 때까지 갖고 있기</li>
<li><b>요금 확인</b>: 운전석 위 화면에 정리권 번호별 요금이 떠요. 내 번호 칸의 금액이 내릴 때 낼 돈</li>
<li><b>내리기 전</b>: 안내 방송에 내릴 정류장이 나오면 벽의 <b>버튼(とまります)</b>을 누르기. 버스가 완전히 설 때까지 앉아 있기</li>
<li><b>낼 때</b>: 앞의 요금함에 정리권과 돈을 같이 넣기(거스름돈 안 나옴). 잔돈이 없으면 요금함의 <b>동전 교환구(両替)</b>에서 천 엔 지폐·500엔 동전을 바꾼 뒤 내기. 5천·만 엔 지폐는 안 바뀌는 경우가 많아요</li>
<li><b>교통카드</b>: 내릴 때 한 번 더 찍기. 노선·회사마다 안 되는 카드가 있을 수 있어서 동전·천 엔 지폐도 꼭 챙기기</li>
</ol>
</details>
<p><button type="button" class="sayb" data-say="このバスは定山渓に行きますか">🔊 코노 바스와 조잔케이니 이키마스카 <span class="muted">(이 버스 조잔케이 가요?)</span></button> <button type="button" class="sayb" data-say="着いたら教えてください">🔊 츠이타라 오시에테 쿠다사이 <span class="muted">(도착하면 알려 주세요)</span></button> <button type="button" class="sayb" data-say="両替できますか">🔊 료가에 데키마스카 <span class="muted">(잔돈으로 바꿀 수 있어요?)</span></button></p>

<h3>지하철·노면전차 한눈에</h3>
<div class="subway"><svg viewBox="0 0 340 312" role="img" aria-label="삿포로 지하철 노선 개념도">
<line x1="20" y1="150" x2="320" y2="150" stroke="#f08300" stroke-width="7" stroke-linecap="round"/>
<line x1="160" y1="20" x2="160" y2="290" stroke="#00965a" stroke-width="7" stroke-linecap="round"/>
<path d="M176 20 L176 150 L200 205 L200 290" fill="none" stroke="#1e88d8" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M152 205 L140 178 L60 178 L60 245 L140 245 L152 212" fill="none" stroke="#888" stroke-width="4" stroke-dasharray="7 4"/>
<g class="st"><circle cx="168" cy="62" r="9"/><circle cx="168" cy="150" r="11"/><circle cx="160" cy="205" r="7"/><circle cx="200" cy="205" r="7"/><circle cx="160" cy="268" r="7"/><circle cx="60" cy="150" r="7"/><circle cx="215" cy="150" r="7"/><circle cx="140" cy="178" r="5"/><circle cx="60" cy="245" r="5"/></g>
<g class="lb"><text x="186" y="58">삿포로역 (난보쿠·도호)</text><text x="186" y="140">오도리 (3개 노선 환승)</text><text x="100" y="224" text-anchor="middle">스스키노 →</text><text x="210" y="222">호스이스스키노</text><text x="150" y="290" text-anchor="end">나카지마코엔</text><text x="60" y="135" text-anchor="middle">마루야마코엔</text><text x="225" y="170">버스센터마에</text><text x="100" y="194" text-anchor="middle">니시4초메</text><text x="60" y="264" text-anchor="middle">로프웨이이리구치</text><text x="160" y="307" text-anchor="middle" class="m">↓ 마코마나이</text></g>
</svg>
<p class="legend"><b><span style="background:#00965a"></span> 난보쿠선</b><b><span style="background:#f08300"></span> 도자이선</b><b><span style="background:#1e88d8"></span> 도호선</b><b><span style="background:#888"></span> 노면전차 (순환)</b></p></div>
<ul class="tips">
<li>마루야마코엔: 홋카이도 신궁·롯카테이 마루야마 쪽 (도자이선)</li>
<li>버스센터마에: 니조 시장·TV탑 동쪽 (도자이선). 니조 시장은 오도리역에서 걸어도 돼요</li>
<li>나카지마코엔: 나카지마 공원 일루미네이션 (난보쿠선)</li>
<li>로프웨이이리구치: 모이와산 로프웨이 (노면전차, 내려서 무료 셔틀 또는 도보)</li>
<li>그림은 위치 관계만 보여주는 개념도예요. 실제 거리·방향은 지도 탭에서 확인</li>
</ul>

<h3>온천 매너 (2일차 전에 한 번 읽기)</h3>
<ul class="tips">
<li>탕에 들어가기 전에 몸을 먼저 씻어요(가케유: 바가지로 몸에 물 끼얹기라도). 수영복은 안 입어요.</li>
<li>작은 수건은 탕 물에 담그지 말고 머리 위에 얹거나 탕 밖에 둬요. 긴 머리는 묶어서 물에 안 닿게.</li>
<li>문신은 가게마다 규칙이 달라요. 작은 건 스티커로 가리면 되는 곳도 있어요. 가기 전에 홈페이지나 프런트에 물어보기.</li>
<li>남탕(男, 파란 천)·여탕(女, 빨간 천) 위치가 시간에 따라 바뀌는 곳이 있어요. 들어가기 전에 글자 확인.</li>
<li>탈의실로 나가기 전에 수건으로 몸을 닦고 나가요. 탕 안에서 사진 촬영은 안 돼요.</li>
<li>노천탕은 머리가 엄청 차가워요. 오래 있으면 어지러우니 물 마시면서 15분 안팎씩.</li>
<li>둘이 같이 들어가려면 '가족탕·전세탕(貸切風呂)'을 예약해요. 2일차 온천 후보 중 '누쿠모리노야도 후루카와' 전세 히노키탕이 그런 곳이에요.</li>
</ul>
<p><button type="button" class="sayb" data-say="タトゥーがあっても入れますか">🔊 문신 있어도 들어갈 수 있나요? <span class="muted">(タトゥーがあっても入れますか)</span></button> <button type="button" class="sayb" data-say="タオルを借りられますか">🔊 수건 빌릴 수 있나요? <span class="muted">(タオルを借りられますか)</span></button></p>
<dl class="kv">
<dt>수건 빌릴 수 있나요?</dt><dd><button type="button" class="sayb" data-say="タオルを借りられますか">🔊 타오루오 카리라레마스카? <span class="muted">(タオルを借りられますか)</span></button></dd>
<dt>수건 살 수 있나요?</dt><dd><button type="button" class="sayb" data-say="タオルは買えますか">🔊 타오루와 카에마스카? <span class="muted">(タオルは買えますか)</span></button></dd>
<dt>입욕료는 얼마예요?</dt><dd><button type="button" class="sayb" data-say="入浴料はいくらですか">🔊 뉴-요쿠료-와 이쿠라데스카? <span class="muted">(入浴料はいくらですか)</span></button></dd>
<dt>로커는 어디예요?</dt><dd><button type="button" class="sayb" data-say="ロッカーはどこですか">🔊 록카-와 도코데스카? <span class="muted">(ロッカーはどこですか)</span></button></dd>
<dt>전세탕 비어 있나요?</dt><dd><button type="button" class="sayb" data-say="貸切風呂は空いていますか">🔊 카시키리부로와 아이테이마스카? <span class="muted">(貸切風呂は空いていますか)</span></button></dd>
</dl>

<h3>추운 날 휴대폰·사진</h3>
<ul class="tips">
<li>영하 10도 아래면 배터리가 갑자기 꺼질 수 있어요. 휴대폰은 안주머니에, 보조배터리는 핫팩 옆에.</li>
<li>추운 바깥에서 따뜻한 실내로 들어가면 렌즈에 김이 서려요. 몇 분 지나면 사라지니 닦지 말고 기다리기.</li>
<li>눈 풍경은 사진이 어둡게 나와요. 화면을 눌러 밝기(노출)를 조금 올리면 하얀 눈이 하얗게 나와요.</li>
<li>터치 되는 장갑이 있으면 편해요. 청의호수 라이트업은 야간 모드, 손을 난간에 기대 흔들림 줄이기.</li>
<li>배터리가 모자라면: 편의점·역·쇼핑몰에 있는 보조배터리 대여기 ChargeSPOT(차지스팟)을 쓸 수 있어요. 앱 깔고 결제 카드 등록 → 빌리고, 다른 곳 기계에 반납. 요금은 앱에서 확인. 카페에서 충전하고 싶으면 아래 일본어 "여기서 충전해도 돼요?"</li>
</ul>

<h3>눈길·빙판길 걷는 법</h3>
<ul class="tips">
<li>펭귄처럼 걷기: 보폭을 작게, 발바닥 전체로 디디고, 무게중심을 앞발 쪽에</li>
<li>가장 미끄러운 곳: 횡단보도 흰 줄 위, 지하철 출입구 앞, 가게 앞 매끈하게 다져진 눈, 버스·택시 승강장</li>
<li>길가 노란 "모래 상자(砂箱)"의 모래는 누구나 뿌려도 돼요. 미끄러운 곳에 한 줌</li>
<li>주머니에 손 넣고 걷지 않기(넘어질 때 손을 못 짚어요). 장갑 끼고 두 손 자유롭게</li>
<li>휴대폰 보면서 걷지 않기. 길찾기는 멈춰서 확인</li>
<li>신발용 아이젠은 삿포로 드럭스토어·편의점·돈키호테에서도 팔아요</li>
</ul>

<h3>눈 안 맞고 다니는 지하 길</h3>
<ul class="tips">
<li>삿포로역 ↔ 오도리: "치카호(チ・カ・ホ, 삿포로역 앞 거리 지하 보행 공간)" 약 520m, 걸어서 약 10분</li>
<li>오도리 ↔ 스스키노: "포르타운(ポールタウン)" 지하상가, 가게·카페가 줄지어 있어요</li>
<li>오도리 동서 방향: "오로라타운(オーロラタウン)"으로 TV탑 쪽까지</li>
<li>삿포로역 주변: 아피아·스텔라플레이스·다이마루가 지하로 이어져 있어요 (에스타는 2023년 8월 폐업, 라멘 공화국도 함께 문 닫음)</li>
<li>그래서 1일차 밤·4일차 저녁처럼 역~스스키노 이동은 지하로 걷는 게 빠르고 따뜻해요</li>
</ul>

<h3>숙소 고르는 팁 (삿포로역 근처)</h3>
<ul class="tips">
<li>남쪽 출구 쪽이 오도리·스스키노로 걸어가기 편하고, 지하보도 바로 연결되는 곳이 겨울엔 최고</li>
<li>대욕장(대중탕) 있는 호텔이 추운 날 몸 녹이기 좋아요. 예: 도미 인 계열(밤에 무료 야식 라멘)</li>
<li>공항 가는 마지막 날을 생각하면 역에서 도보 5분 이내 추천</li>
<li>호텔이 정해지면 가볼 곳 탭의 "숙소 후보"에서 "우리 숙소로 정하기"를 누르면 1일차·5일차 숙소 일정이 바뀌어요. 목록에 없는 호텔은 1일차 "호텔 체크인"을 눌러 수정에서 이름과 위치(구글 지도 좌표)를 넣어 주세요</li>
</ul>

<h3>돈·쇼핑</h3>
<ul class="tips">
<li>면세: 2026년 11월 1일부터 '환급 방식'이에요. 가게에서는 세금 포함 가격으로 사고, 출국할 때 공항 세관 확인을 받은 뒤 가게(또는 환급 업체)가 세금만큼 돌려줘요. 돌려받는 방법·시기는 가게마다 달라서 살 때 물어보기 (관광청·세관 안내 기준)</li>
<li>면세 조건: 같은 가게에서 하루 세전 ¥5,000 이상. 상한은 '출국 때 직접 들고 나갈 수 있는 양'. 소모품 밀봉 포장은 없어졌지만, 일본에서 먹거나 쓴 건 환급이 안 돼요</li>
<li>출국 날: 면세품은 위탁 수하물에 넣지 말고 손에 들고, 체크인 전에 출발 로비 키오스크(또는 Visit Japan Web)에서 세관 확인. 영수증 1장 단위라 한 장의 물건은 다 가지고 있어야 해요. 지갑 탭에서 '면세 구매'로 적어 두면 모아서 보여 줘요</li>
<li>세븐일레븐 ATM(세븐뱅크)에서 한국 카드로 엔화 인출 가능한 경우가 많아요. 순서: 카드 넣기 → 화면에서 <b>한국어</b> 고르기 → 비밀번호(4자리) → <b>출금</b> → 금액 → 카드·돈·명세표 꼭 챙기기. 카드가 안 되면 다른 카드나 로손·패밀리마트 ATM으로. 돈은 둘이 한 번에 넉넉히 뽑으면 건당 수수료가 줄어요</li>
<li>트래블 카드 ATM 수수료(카드고릴라 2026.2 기준, 바뀔 수 있음): 트래블월렛 월 $500까지 면제, 신한 SOL트래블 월 $10,000까지, 토스뱅크 $700 또는 5회, NH트래블리·트래블러스 월 10회. 트래블로그는 ATM마다 달라요. 출발 전에 내 카드 앱에서 한 번 확인</li>
<li><a href="https://www.google.com/maps/search/%E3%82%BB%E3%83%96%E3%83%B3%E9%8A%80%E8%A1%8CATM" target="_blank" rel="noopener">가까운 세븐뱅크 ATM 지도에서 찾기</a> (구글 지도가 내 위치 근처로 보여 줘요)</li>
<li>팁 문화 없음. 쓰레기통이 거의 없어서 봉투 하나 챙기기</li>
<li>남는 동전: 한국 은행은 외화 동전을 안 바꿔 주거나 반값 정도로만 쳐 주는 곳이 많아요. 5일차 공항에서 동전부터 쓰기 (자판기·편의점은 동전 먼저 내고 나머지 카드). 지폐는 다음 여행용으로 두거나 한국에서 다시 바꾸기</li>
</ul>
<details class="guide"><summary><b>옷·신발 사이즈 (한국 ↔ 일본, 대략)</b></summary>
<ul class="tips">
<li><b>신발</b>: 일본은 cm로 써요. 한국 245 = 일본 24.5, 한국 270 = 일본 27.0. 브랜드마다 달라서 꼭 신어 보기 (試着できますか? 시챠쿠 데키마스카?)</li>
<li><b>여성 옷</b>: 한국 44 ≈ 일본 5号·XS, 55 ≈ 7号·S, 66 ≈ 9号·M, 77 ≈ 11号·L, 88 ≈ 13号·LL</li>
<li><b>남성 옷</b>: 한국 90 ≈ S, 95 ≈ M, 100 ≈ L, 105 ≈ LL(XL), 110 ≈ 3L. 일본 옷은 소매·기장이 짧은 편이라 한 치수 크게 보는 사람이 많아요</li>
<li><b>유니클로·GU</b>: 한국 매장과 같은 S·M·L 표기라 평소 사이즈 그대로</li>
<li><b>반지</b>: 한국과 일본 호수가 거의 같아요 (예: 한국 12호 ≈ 일본 12号)</li>
<li>LL = XL, 3L = XXL. 'フリー(F)'는 원 사이즈</li>
</ul>
</details>

<h3>드럭스토어 쇼핑 요령</h3>
<details class="guide"><summary><b>어디서·어떻게 사면 좋은지 (눌러서 보기)</b></summary>
<ul class="tips">
<li><b>어디</b>: 다누키코지(츠루하·마츠모토키요시·사츠도라 등)에 몰려 있어서 가격 비교가 쉬워요. 삿포로역 지하·스스키노에도 많아요. 밤늦게는 돈키호테(24시간)</li>
<li><b>면세</b>: 같은 가게 하루 ¥5,000(세전) 이상이면 면세 대상. 여권 지참, 2026.11부터는 환급 방식이라 출국 때 세관 확인 (돈·쇼핑 참고). 세금 별도 가격표면 지갑 탭 가격표 계산기로 실제 값 확인</li>
<li><b>쿠폰</b>: 가게 앞·여행 앱에 외국인 할인 쿠폰(몇 % 할인)이 자주 있어요. 계산 전에 화면을 보여 주기</li>
<li><b>약</b>: 감기약·진통제·안약은 일본 제품 설명이 한국과 달라요. 먹는 약은 약사에게 증상 말하고 사기. 한국으로 가져가는 약은 자기가 쓸 만큼만 (많으면 세관에서 확인할 수 있어요)</li>
<li><b>액체</b>: 화장품·스프레이는 위탁 수하물로. 기내에 들고 타는 액체는 100ml 이하 용기만 (면세 환급 받을 건 손에 들고 세관 확인 먼저)</li>
<li><b>무게</b>: 위탁 15kg이라 마스크팩·병 제품 많이 사면 금방 차요. 지갑 탭 짐 무게로 확인</li>
</ul>
<p><button type="button" class="sayb" data-say="これと同じものはありますか">🔊 코레토 오나지 모노와 아리마스카 <span class="muted">(이거랑 같은 거 있어요?)</span></button> <button type="button" class="sayb" data-say="風邪薬はどれがいいですか">🔊 카제구스리와 도레가 이이데스카 <span class="muted">(감기약은 뭐가 좋아요?)</span></button> <button type="button" class="sayb" data-say="クーポンは使えますか">🔊 쿠폰와 츠카에마스카 <span class="muted">(쿠폰 쓸 수 있어요?)</span></button></p>
</details>

<h3>Visit Japan Web 등록 순서</h3>
<details class="guide"><summary><b>출발 1~2주 전, 각자 휴대폰으로 (눌러서 보기)</b></summary>
<ol class="tips">
<li><b>계정 만들기</b>: Visit Japan Web 사이트에서 이메일로 계정 생성 (앱 아님, 웹사이트)</li>
<li><b>본인 정보</b>: 여권을 카메라로 읽혀서 등록. 여권 정보가 틀리면 QR이 안 맞으니 한 번 더 확인</li>
<li><b>입국·귀국 예정 등록</b>: 도착 2027.1.23, 항공편 ZE951 (이스타항공), 일본 연락처는 첫날 숙소 이름·주소·전화. 숙소를 정하면 꼭 고쳐 넣기</li>
<li><b>입국 심사 준비</b>(외국인 입국 기록)와 <b>세관 신고 준비</b> 두 가지를 모두 입력해야 QR이 2종류 나와요</li>
<li><b>QR 캡처</b>: 입국 심사 QR·세관 QR을 캡처해서 지갑 탭 캡처 보관함(근민·호원 칸)에 넣어 두기. 공항에서 와이파이가 안 잡혀도 보여 줄 수 있어요</li>
<li><b>둘이 따로</b>: 각자 계정으로 하거나, 한 계정에 '동반 가족'으로 넣을 수 있는데 QR이 사람마다 따로 나와요. 헷갈리지 않게 각자 하는 걸 추천</li>
</ol>
</details>

<h3>데이터 준비 (eSIM·로밍)</h3>
<details class="guide"><summary><b>출발 전에 한 번 해 두기 (눌러서 보기)</b></summary>
<ol class="tips">
<li><b>휴대폰 확인</b>: eSIM을 쓸 수 있는 기종인지, 통신사 잠금이 없는지 설정에서 확인. 안 되면 통신사 로밍이나 유심</li>
<li><b>설치는 한국에서</b>: eSIM은 산 뒤 QR·설치 링크로 <b>와이파이 있는 집에서 미리 설치</b>. 일본 도착 전까진 그 회선을 꺼 두거나 '데이터 사용' 선택만 안 하면 돼요 (안내문에 시작 시점이 적혀 있어요)</li>
<li><b>도착하면</b>: 비행기 모드 끄기 → 모바일 데이터 회선을 eSIM으로 → eSIM 회선의 <b>데이터 로밍 켜기</b> (eSIM은 로밍을 켜야 되는 경우가 많아요)</li>
<li><b>한국 번호</b>: 문자(카드 승인·항공사 알림·인증번호)는 받게 켜 두고, 한국 회선의 데이터 로밍만 꺼 두면 데이터 요금 걱정이 줄어요. 통신사 로밍 차단 설정도 확인</li>
<li><b>둘이 나눠 쓰기</b>: 한 명만 데이터를 넉넉히 사고 핫스팟으로 나눌 수도 있지만, 떨어져 다닐 때를 생각하면 각자 하나씩이 편해요</li>
<li><b>오프라인 대비</b>: 이 앱은 한 번 열어 두면 인터넷 없이도 일정·정보가 보여요. 구글 지도 오프라인 지도도 미리 받아 두기</li>
</ol>
</details>

<h3>같이 깔아 두면 좋은 앱</h3>
<ul class="tips">
<li><b>구글 지도</b>: 지하철·JR·버스 길찾기와 실시간 위치. 오프라인 지도로 삿포로를 미리 저장해 두면 데이터가 끊겨도 위치가 보여요</li>
<li><b>파파고 · 구글 번역</b>: 메뉴판·안내문을 카메라로 비추면 번역. 식당 상세 화면에도 바로가기 있어요</li>
<li><b>GO (택시 호출)</b>: 일본에서 많이 쓰는 택시 앱. 눈 오는 밤 길에서 택시 잡기 힘들 때. 결제 수단 등록은 출발 전에 해 보기</li>
<li><b>에어부산 앱</b>: 귀국편 모바일 체크인 (출발 24시간 전부터)</li>
<li><b>Visit Japan Web</b>: 앱이 아니라 웹사이트. 입국·세관 QR을 캡처해서 지갑 탭 캡처 보관함에 넣어 두기</li>
<li><b><a href="https://www.jrhokkaido.co.jp/webunkou/" target="_blank" rel="noopener">JR 홋카이도 운행 정보</a></b>: 눈 때문에 열차가 멈추면 여기서 먼저 떠요. 열차 일정 상세 화면의 "JR 공식 운행정보" 버튼으로도 열려요</li>
</ul>

<h3>앱 설치 (홈 화면에 추가)</h3>
<ul class="tips">
<li>iPhone: Safari로 열기 → 공유 버튼 → "홈 화면에 추가"</li>
<li>Android: Chrome으로 열기 → 메뉴(⋮) → "앱 설치" 또는 "홈 화면에 추가"</li>
<li>한 번 열어 두면 인터넷이 약해도 일정은 보여요 (날씨·지도·사진은 인터넷 필요)</li>
</ul>

<h3>아플 때 · 약국</h3>
<ul class="tips">
<li>가벼운 감기·두통·배탈은 드럭스토어(ドラッグストア, 츠루하·삿포로 드럭스토어·마츠모토키요시 등)에서 해결돼요. 삿포로역·오도리·스스키노 지하상가에 많아요.</li>
<li>약사(薬剤師)가 있는 카운터에서 증상을 말하면 골라 줘요. 아래 버튼을 눌러 일본어로 들려 주거나 화면을 보여 주세요.</li>
<li>열이 높거나 심하게 다치면 호텔 프런트에 병원을 물어보거나, 일본 관광 안내(JNTO, 아래 비상 연락처, 24시간 한국어)에 전화해 병원을 안내받아요. 위급하면 119.</li>
<li><b>구급차를 부를지 헷갈리면 #7119</b> (救急安心センターさっぽろ): 24시간 간호사가 전화로 "지금 병원에 가야 하는지, 어디로 가야 하는지" 알려 줘요. 한국어 포함 22개 언어 통역. #7119가 안 걸리면 011-272-7119. 삿포로시와 주변(에니와·기타히로시마 등)만 해당이라 아사히카와·비에이에선 안 돼요. (삿포로시 안내 2026.10 기준)</li>
<li><b>밤·주말에 한국어로 진료</b>: 삿포로 히가시 도쿠슈카이 병원(札幌東徳洲会病院, 히가시구 기타33조 히가시14)이 외국인 야간·휴일 진료를 받아요. 평일 17시~다음 날 9시, 토·일·공휴일 9시~다음 날 9시. 한국어 대응. 가기 전에 꼭 전화(011-722-1110). (삿포로 관광협회 안내 기준)</li>
<li>여행자 보험에 들었다면 진료비 영수증(領収書)과 진단서를 꼭 받아 두기.</li>
</ul>
<dl class="kv">
<dt>감기약 주세요</dt><dd><button type="button" class="sayb" data-say="風邪薬をください">🔊 카제구스리오 쿠다사이 <span class="muted">(風邪薬をください)</span></button></dd>
<dt>머리가 아파요</dt><dd><button type="button" class="sayb" data-say="頭が痛いです">🔊 아타마가 이타이데스 <span class="muted">(頭が痛いです)</span></button></dd>
<dt>배가 아파요</dt><dd><button type="button" class="sayb" data-say="お腹が痛いです">🔊 오나카가 이타이데스 <span class="muted">(お腹が痛いです)</span></button></dd>
<dt>열이 나요</dt><dd><button type="button" class="sayb" data-say="熱があります">🔊 네츠가 아리마스 <span class="muted">(熱があります)</span></button></dd>
<dt>넘어져서 다쳤어요</dt><dd><button type="button" class="sayb" data-say="転んでけがをしました">🔊 코론데 케가오 시마시타 <span class="muted">(転んでけがをしました)</span></button></dd>
<dt>근처 병원이 어디예요?</dt><dd><button type="button" class="sayb" data-say="近くの病院はどこですか">🔊 치카쿠노 뵤인와 도코데스카 <span class="muted">(近くの病院はどこですか)</span></button></dd>
</dl>

<h3>모르면 당황하는 일본 매너</h3>
<details class="guide"><summary><b>한국이랑 다른 것 9가지 (눌러서 보기)</b></summary>
<ul class="tips">
<li><b>계산</b>: 돈은 손에 직접 주지 말고 계산대의 작은 쟁반(カルトン)에 올려요. 거스름돈도 거기에 올려 줘요</li>
<li><b>팁</b>: 없어요. 남기고 가면 점원이 쫓아와서 돌려주는 경우도 있어요</li>
<li><b>에스컬레이터</b>: 삿포로는 보통 왼쪽에 서고 오른쪽을 비워요. 요즘은 '두 줄 서서 걷지 않기' 안내도 많아서, 앞사람 따라 하면 돼요</li>
<li><b>전철·버스 안</b>: 통화는 안 해요. 휴대폰은 매너 모드(マナーモード), 대화도 작게. 백팩은 앞으로 메거나 내려놓기</li>
<li><b>걸으면서 먹기</b>: 잘 안 해요. 편의점·노점에서 산 건 가게 앞이나 앉을 곳에서 먹기 (니조 시장·오타루 거리 노점은 가게 앞에서 먹는 게 보통)</li>
<li><b>쓰레기</b>: 길에 쓰레기통이 거의 없어요. 봉투에 모았다가 편의점(산 가게)이나 숙소에서 버리기. 타는 것(燃える)·캔·페트병을 나눠요</li>
<li><b>신발 벗기</b>: 이자카야 좌석·료칸·일부 식당은 신발을 벗어요. 입구에 신발장이나 슬리퍼가 있으면 벗는 곳. 화장실 전용 슬리퍼는 화장실 안에서만</li>
<li><b>줄 서기</b>: 인기 가게는 가게 앞에 이름 쓰는 종이(順番待ち)나 발권기가 있어요. 줄 끝 표지(最後尾)를 찾아서 서기</li>
<li><b>담배</b>: 길에서 피우면 안 되는 곳이 많아요(삿포로역·오도리 일대 노상 흡연 금지 구역). 흡연 부스(喫煙所)에서만</li>
</ul>
</details>
<p><button type="button" class="sayb" data-say="最後尾はどこですか">🔊 사이코비와 도코데스카 <span class="muted">(줄 끝이 어디예요?)</span></button> <button type="button" class="sayb" data-say="ゴミ箱はありますか">🔊 고미바코와 아리마스카 <span class="muted">(쓰레기통 있어요?)</span></button> <button type="button" class="sayb" data-say="靴を脱ぎますか">🔊 쿠츠오 누기마스카 <span class="muted">(신발 벗어요?)</span></button></p>

<h3>화장실 찾기</h3>
<ul class="tips">
<li>편의점(세븐일레븐·로손·세이코마트) 대부분 화장실을 빌려줘요. 한마디 하고 쓰면 좋아요.</li>
<li>지하철역 개찰구 안팎, 백화점·쇼핑몰(다이마루·스텔라플레이스·오로라타운)은 깨끗하고 찾기 쉬워요.</li>
<li>비에이·청의 호수 쪽은 화장실이 적어요. 아사히카와역·비에이역에서 미리 들르기.</li>
</ul>
<p><button type="button" class="sayb" data-say="トイレを借りてもいいですか">🔊 토이레오 카리테모 이이데스카 <span class="muted">(トイレを借りてもいいですか)</span></button> <button type="button" class="sayb" data-say="トイレはどこですか">🔊 토이레와 도코데스카 <span class="muted">(トイレはどこですか)</span></button></p>

<h3>한국 들어올 때 세관 (5일차 김해)</h3>
<ul class="tips">
<li>면세 한도는 <b>1인당 800달러</b>. 둘이 합쳐 쓸 수는 없어요. 넘으면 김해 입국 때 자진 신고하면 세금 30% 감면(최대 20만원), 안 하고 걸리면 가산세 40%.</li>
<li>술은 800달러와 별도로 <b>2병 이하 · 합계 2L 이하 · 400달러 이하</b> (셋 다 맞아야 면세). 향수 100ml, 담배 200개비(10갑).</li>
<li>육포·햄·소시지 같은 <b>고기 가공품은 들고 오면 안 돼요</b>. 걸리면 과태료가 크게 나와요 (최대 1,000만원, 매일신문 2026.9). 과일·채소도 신고 대상이라 공항에서 다 먹고 오기.</li>
<li>과자·초콜릿·라면 같은 가공식품은 괜찮지만, 농·수·축산물은 1인 합계 10만원·40kg 안쪽만 면세예요.</li>
<li>입국 전 기내에서 세관 신고서를 쓰거나 여행자 세관신고 앱으로 미리 신고할 수 있어요. 신고할 게 없으면 녹색 통로로.</li>
<li class="muted">출처: 관세청 여행자 휴대품 안내, 매일신문(2026.9.18), 뉴시스(2026.7.31). 술 2병 기준은 바뀔 수 있다는 보도가 있어 출국 전에 관세청 누리집 한 번 확인.</li>
</ul>
<h3>스스키노 밤에 조심할 것</h3>
<ul class="tips">
<li>길에서 "싸게 해 줄게요", "한국어 메뉴 있어요" 하며 따라붙는 호객꾼은 따라가지 않기. 가게는 직접 고르거나 이 앱 후보에서 골라요.</li>
<li>바·스낵·라운지 같은 곳은 자릿세(チャージ, 席料)가 따로 붙을 수 있어요. 들어가기 전에 물어보기.</li>
<li>계산이 이상하면 내역(明細)을 달라고 하고, 말이 안 통하면 바로 110이나 가까운 파출소(交番)로.</li>
<li>밤엔 길이 얼어 미끄러워요. 술 마신 날은 걸어서 멀리 가지 말고 지하철·택시.</li>
</ul>
<dl class="kv">
<dt>자릿세 있어요?</dt><dd><button type="button" class="sayb" data-say="席料やチャージはありますか">🔊 세키료-야 챠-지와 아리마스카? <span class="muted">(席料やチャージはありますか)</span></button></dd>
<dt>괜찮아요, 안 갈게요</dt><dd><button type="button" class="sayb" data-say="結構です">🔊 켁코-데스 <span class="muted">(結構です)</span></button></dd>
<dt>내역서 주세요</dt><dd><button type="button" class="sayb" data-say="明細をください">🔊 메-사이오 쿠다사이 <span class="muted">(明細をください)</span></button></dd>
</dl>

<h3>눈 때문에 비행기가 결항·지연되면 (5일차)</h3>
<ol class="tips">
<li><b>먼저 앱·문자 확인</b>: 에어부산 앱·문자로 대체편 안내가 와요. 카운터 줄이 길면 줄 서 있는 동안 앱·고객센터로 재예약을 같이 시도</li>
<li><b>증명서 받기</b>: 카운터에서 결항·지연 확인서를 받아 두기. 여행자 보험 청구(숙박·식비) 때 필요해요. 영수증도 전부 챙기기</li>
<li><b>보험 확인</b>: 출발 전 가입한 여행자 보험에 '항공기 지연·결항' 보장이 있는지, 몇 시간 이상부터인지 미리 봐 두기</li>
<li><b>숙소는 빨리</b>: 결항이 정해지면 공항 근처·치토세·삿포로 호텔이 금방 차요. 재예약과 동시에 숙소부터 잡기</li>
<li><b>돌아갈 길</b>: 삿포로로 돌아가면 JR 쾌속 에어포트 막차 시각 확인. 공항에서 하룻밤은 춥고 불편해요</li>
<li><b>연락</b>: 회사·학교·가족에게 바로 알리기 (일정 탭 "지금" 카드의 "가족에게 안부 보내기")</li>
</ol>
<p><button type="button" class="sayb" data-say="欠航証明書をください">🔊 케코 쇼메이쇼오 쿠다사이 <span class="muted">(결항 증명서 주세요)</span></button> <button type="button" class="sayb" data-say="遅延証明書をください">🔊 치엔 쇼메이쇼오 쿠다사이 <span class="muted">(지연 증명서 주세요)</span></button> <button type="button" class="sayb" data-say="次の便に変更できますか">🔊 츠기노 빈니 헨코 데키마스카 <span class="muted">(다음 편으로 바꿀 수 있어요?)</span></button></p>

<h3>물건을 잃어버렸을 때</h3>
<ul class="tips">
<li>지하철·JR에 두고 내렸으면 바로 역무원에게. 탄 시각, 방향, 몇 번째 칸쯤인지, 물건 모양을 알려 주면 찾기 쉬워요. 일본은 분실물이 돌아올 확률이 높아요.</li>
<li>택시는 내릴 때 영수증(領収書, 료슈쇼)을 꼭 받아 두기. 회사 이름과 전화번호가 적혀 있어서 두고 내린 물건을 찾을 수 있어요.</li>
<li>가게·식당은 구글 지도에서 전화번호를 찾아 "忘れ物をしました" 한마디면 통해요. 호텔 프런트에 대신 전화해 달라고 부탁해도 돼요.</li>
<li>여권을 잃어버렸으면: ① 가까운 파출소(交番, 고반)에서 분실 신고하고 접수 번호 받기 → ② 주삿포로 총영사관(아래 비상 연락처)에서 여행증명서 발급. 여권 사진 2장과 여권 사본이 있으면 빨라요. 출국 날짜가 가까우면 바로 영사관에 전화.</li>
<li>지갑·카드: 카드사 분실 신고(한국 고객센터 해외 번호)를 먼저 하고, 파출소 신고. 휴대폰 사진첩에 여권·카드 앞면을 찍어 두면 이럴 때 도움이 돼요.</li>
</ul>
<p><button type="button" class="sayb" data-say="忘れ物をしました。">🔊 물건을 두고 왔어요</button> <button type="button" class="sayb" data-say="財布をなくしました。">🔊 지갑을 잃어버렸어요</button> <button type="button" class="sayb" data-say="交番はどこですか。">🔊 파출소가 어디예요?</button></p>

<h3>지진이 나면</h3>
<ul class="tips">
<li>일본 관광청 공식 앱 <b>Safety tips</b>를 깔아 두면 긴급 지진 속보·기상 경보를 한국어로 받을 수 있어요. 휴대폰이 "삐-삐-" 울리면 몇 초 안에 흔들려요.</li>
<li>흔들리는 동안은 밖으로 뛰어나가지 말고 탁자 밑이나 기둥 옆에서 머리 보호. 유리창·간판 근처는 피하기.</li>
<li>호텔이면 흔들림이 멈춘 뒤 문을 열어 두고(문틀이 비틀리면 갇혀요) 신발부터 신기. 엘리베이터 안이면 모든 층 버튼을 누르고 처음 서는 층에서 내리기.</li>
<li>지하상가(포르타·오로라타운)에 있으면 직원 안내를 따르기. 지하는 생각보다 안전한 편이고, 혼자 출구로 몰려가는 게 더 위험해요.</li>
<li>큰 지진 뒤에는 JR·지하철이 점검으로 멈춰요. 이 앱의 일정 바꾸기보다 Safety tips·NHK 뉴스를 먼저 보고, 영사콜센터(아래)에 연락.</li>
<li>1월에 정전되면 난방도 꺼져요. 핫팩·보조배터리는 늘 넉넉하게, 패딩은 머리맡에.</li>
<li>쓸 말: 避難所はどこですか? (히난죠와 도코데스카? 대피소가 어디예요?)</li>
</ul>
<h3>비상 연락처</h3>
<dl class="kv">
<dt>경찰</dt><dd><a class="tel" href="tel:110">110 전화</a></dd>
<dt>구급·화재</dt><dd><a class="tel" href="tel:119">119 전화</a></dd>
<dt>주삿포로 대한민국 총영사관</dt><dd><a class="tel" href="tel:0112180288">011-218-0288</a> (삿포로시 주오구 기타3조 니시21)</dd>
<dt>영사콜센터 (24시간)</dt><dd><a class="tel" href="tel:+82232100404">+82-2-3210-0404</a></dd>
<dt>일본 관광 안내 (JNTO)</dt><dd><a class="tel" href="tel:05038162787">050-3816-2787</a> (24시간, 한국어 가능)</dd>
<dt>구급 상담 (삿포로)</dt><dd><a class="tel" href="tel:%237119">#7119</a> 또는 <a class="tel" href="tel:0112727119">011-272-7119</a> (24시간, 한국어 통역)</dd>
<dt>야간·휴일 외국인 진료</dt><dd><a class="tel" href="tel:0117221110">011-722-1110</a> 삿포로 히가시 도쿠슈카이 병원 (전화 먼저)</dd>
<dt>삿포로시 콜센터</dt><dd><a class="tel" href="tel:0112224894">011-222-4894</a> (8~21시, 한국어 가능 · 시설·교통 문의)</dd>
</dl>
<p class="muted">번호를 누르면 바로 전화가 걸려요. 119에 전화하면 먼저 "火事ですか、救急ですか?(화재예요, 구급이에요?)"라고 물어요.</p>
<dl class="kv">
<dt>구급이에요</dt><dd><button type="button" class="sayb" data-say="救急です。">🔊 큐큐데스 <span class="muted">(救急です)</span></button></dd>
<dt>구급차를 불러 주세요</dt><dd><button type="button" class="sayb" data-say="救急車を呼んでください。">🔊 큐큐샤오 욘데 쿠다사이 <span class="muted">(救急車を呼んでください)</span></button></dd>
<dt>한국인 관광객이에요</dt><dd><button type="button" class="sayb" data-say="韓国人の観光客です。">🔊 칸코쿠진노 칸코캬쿠데스 <span class="muted">(韓国人の観光客です)</span></button></dd>
<dt>일본어를 못해요</dt><dd><button type="button" class="sayb" data-say="日本語が話せません。">🔊 니혼고가 하나세마셍 <span class="muted">(日本語が話せません)</span></button></dd>
</dl>

<h3>1월 삿포로 준비물</h3>
<ul class="tips">
<li>롱패딩, 방수 신발(밑창 미끄럼 방지) 또는 신발용 아이젠</li>
<li>장갑·귀마개·목도리, 붙이는 핫팩</li>
<li>썰매용 방수 바지·여벌 양말 (4일차)</li>
<li>보조배터리: 추우면 휴대폰 배터리가 빨리 닳아요</li>
<li>11자 돼지코(A타입 변환 플러그): 일본 콘센트는 납작한 11자 모양, 전압 100V. 휴대폰·노트북 충전기(100~240V 표시)는 플러그만 바꾸면 되지만, 한국 드라이기·고데기처럼 220V 전용 제품은 못 써요 (호텔 드라이기 쓰기). 멀티탭 하나 챙기면 둘이 같이 충전하기 편해요</li>
<li>교통카드: 실물 Suica/Kitaca 또는 아이폰 지갑 Suica (한국 아이폰·카드로 추가·충전되는지는 출발 전에 직접 해 보기). 지하철·노면전차는 신용카드 터치도 돼요</li>
<li>건조 대비: 실내는 난방으로 20도 넘고 아주 건조해요. 립밤·핸드크림·인공눈물, 자기 전 마스크. 문고리·자동차 문 정전기가 잘 일어나니 벽을 먼저 손바닥으로 짚기</li>
<li>호텔 가습기: 프런트에서 빌려주는 곳이 많아요 <button type="button" class="sayb" data-say="加湿器を借りられますか">🔊 가싯키오 카리라레마스카? <span class="muted">(加湿器を借りられますか)</span></button></li>
<li>옷은 얇게 여러 겹: 밖은 영하, 지하철·가게 안은 더워서 패딩 안에 두꺼운 스웨터 하나보다 얇은 옷 여러 겹이 편해요</li>
<li>엔화 현금: 노면 버스·작은 가게는 현금만 받는 곳이 있어요</li>
<li>Visit Japan Web 등록 (입국심사·세관 QR)</li>
</ul>
<details class="guide"><summary><b>기온별 옷차림 (날마다 예보 보고 고르기)</b></summary>
<ul class="tips">
<li><b>0°~-5° (삿포로 시내 낮)</b>: 발열 내의 상의 + 니트나 플리스 + 롱패딩. 하의는 기모 바지나 내의 한 겹. 장갑·목도리</li>
<li><b>-5°~-10° (삿포로 밤·조잔케이)</b>: 위에 더해 하의 발열 내의, 귀마개나 모자, 두꺼운 양말. 핫팩은 주머니에 하나</li>
<li><b>-10° 아래 (아사히카와·비에이, 청의호수 밤)</b>: 상의 내의 2겹, 넥워머로 얼굴 아래까지, 장갑 2겹(얇은 터치 장갑 + 두꺼운 장갑), 발가락 핫팩, 방수 신발. 오래 서 있는 라이트업은 제일 따뜻하게</li>
<li><b>눈썰매 날(4일차)</b>: 방수 바지나 우비 바지, 여벌 양말·장갑, 젖어도 되는 옷</li>
<li><b>온천 날(2일차)</b>: 벗고 입기 쉬운 옷. 머리 말린 뒤 나가기 (젖은 머리는 바로 얼어요)</li>
</ul>
<p class="muted">일정 탭 날짜별 날씨에 그날 최저 기온이 나와요. 지하철·가게 안은 20도가 넘으니 패딩은 벗어 들 수 있게.</p>
</details>

<h3>쓸모 있는 일본어 <span class="muted" style="font-size:14px">누르면 일본어로 읽어 줘요 · 바로 한 번 더 누르면 천천히</span></h3>
<label class="fld"><span>문장 찾기</span><input id="sayq" type="search" placeholder="예: 화장실, 온천, 약"></label>
<dl class="kv say">
<dt>두 명이에요</dt><dd><button type="button" class="sayb" data-say="二人です">🔊 후타리데스 <span class="muted">(二人です)</span></button></dd>
<dt>기다리면 몇 분?</dt><dd><button type="button" class="sayb" data-say="何分くらい待ちますか">🔊 난푼 구라이 마치마스카? <span class="muted">(何分くらい待ちますか)</span></button></dd>
<dt>이거 주세요</dt><dd><button type="button" class="sayb" data-say="これください">🔊 코레 쿠다사이 <span class="muted">(これください)</span></button></dd>
<dt>추천 메뉴가 뭐예요?</dt><dd><button type="button" class="sayb" data-say="おすすめは何ですか">🔊 오스스메와 난데스카? <span class="muted">(おすすめは何ですか)</span></button></dd>
<dt>한국어 메뉴 있어요?</dt><dd><button type="button" class="sayb" data-say="韓国語のメニューはありますか">🔊 칸코쿠고노 메뉴와 아리마스카? <span class="muted">(韓国語のメニューはありますか)</span></button></dd>
<dt>라스트 오더 몇 시예요?</dt><dd><button type="button" class="sayb" data-say="ラストオーダーは何時ですか">🔊 라스토 오다와 난지데스카? <span class="muted">(ラストオーダーは何時ですか)</span></button></dd>
<dt>곱빼기 되나요?</dt><dd><button type="button" class="sayb" data-say="大盛りにできますか">🔊 오오모리니 데키마스카? <span class="muted">(大盛りにできますか)</span></button></dd>
<dt>밥 더 받을 수 있나요?</dt><dd><button type="button" class="sayb" data-say="ご飯のおかわりはできますか">🔊 고항노 오카와리와 데키마스카? <span class="muted">(ご飯のおかわりはできますか)</span></button></dd>
<dt>계산해 주세요</dt><dd><button type="button" class="sayb" data-say="お会計お願いします">🔊 오카이케 오네가이시마스 <span class="muted">(お会計お願いします)</span></button></dd>
<dt>카드 되나요?</dt><dd><button type="button" class="sayb" data-say="カード使えますか">🔊 카도 츠카에마스카? <span class="muted">(カード使えますか)</span></button></dd>
<dt>따로 계산할게요</dt><dd><button type="button" class="sayb" data-say="別々でお願いします">🔊 베츠베츠데 오네가이시마스 <span class="muted">(別々でお願いします)</span></button></dd>
<dt>포장돼요?</dt><dd><button type="button" class="sayb" data-say="持ち帰りできますか">🔊 모치카에리 데키마스카? <span class="muted">(持ち帰りできますか)</span></button></dd>
<dt>화장실 어디예요?</dt><dd><button type="button" class="sayb" data-say="トイレはどこですか">🔊 토이레와 도코데스카? <span class="muted">(トイレはどこですか)</span></button></dd>
<dt>사진 찍어 주시겠어요?</dt><dd><button type="button" class="sayb" data-say="写真を撮ってもらえますか">🔊 샤신오 톳테 모라에마스카? <span class="muted">(写真を撮ってもらえますか)</span></button></dd>
<dt>이 열차 삿포로 가요?</dt><dd><button type="button" class="sayb" data-say="この電車は札幌に行きますか">🔊 코노 덴샤 삿포로니 이키마스카? <span class="muted">(この電車は札幌に行きますか)</span></button></dd>
<dt>이 버스 ○○ 가요?</dt><dd><button type="button" class="sayb" data-say="このバスは○○に行きますか">🔊 코노 바스와 ○○니 이키마스카? <span class="muted">(このバスは○○に行きますか)</span></button></dd>
<dt>몇 번 승강장이에요?</dt><dd><button type="button" class="sayb" data-say="何番線ですか">🔊 난반센데스카? <span class="muted">(何番線ですか)</span></button></dd>
<dt>어디서 갈아타요?</dt><dd><button type="button" class="sayb" data-say="どこで乗り換えですか">🔊 도코데 노리카에데스카? <span class="muted">(どこで乗り換えですか)</span></button></dd>
<dt>이 자리 비었나요?</dt><dd><button type="button" class="sayb" data-say="この席、空いていますか">🔊 코노 세키, 아이테이마스카? <span class="muted">(この席、空いていますか)</span></button></dd>
<dt>제 지정석인데요 (표 보여 주며)</dt><dd><button type="button" class="sayb" data-say="ここ、私の指定席なんですが">🔊 코코, 와타시노 시테-세키난데스가 <span class="muted">(ここ、私の指定席なんですが)</span></button></dd>
<dt>교통카드 충전하고 싶어요</dt><dd><button type="button" class="sayb" data-say="ICカードにチャージしたいです">🔊 아이시 카-도니 챠-지 시타이데스 <span class="muted">(ICカードにチャージしたいです)</span></button></dd>
<dt>표를 잃어버렸어요</dt><dd><button type="button" class="sayb" data-say="切符をなくしました">🔊 킵푸오 나쿠시마시타 <span class="muted">(切符をなくしました)</span></button></dd>
<dt>여기서 내릴게요</dt><dd><button type="button" class="sayb" data-say="ここで降ります">🔊 코코데 오리마스 <span class="muted">(ここで降ります)</span></button></dd>
<dt>면세 되나요?</dt><dd><button type="button" class="sayb" data-say="免税できますか">🔊 멘제이 데키마스카? <span class="muted">(免税できますか)</span></button></dd>
<dt>봉투 필요 없어요</dt><dd><button type="button" class="sayb" data-say="袋いりません">🔊 후쿠로 이리마센 <span class="muted">(袋いりません)</span></button></dd>
<dt>해산물 알레르기가 있어요</dt><dd><button type="button" class="sayb" data-say="海産物アレルギーがあります">🔊 카이산부츠 아레루기가 아리마스 <span class="muted">(海産物アレルギーがあります)</span></button></dd>
<dt>대기 명단에 이름 적으면 돼요?</dt><dd><button type="button" class="sayb" data-say="名前を書けばいいですか">🔊 나마에오 카케바 이이데스카 <span class="muted">(名前を書けばいいですか)</span></button></dd>
<dt>호텔: 체크인 부탁해요</dt><dd><button type="button" class="sayb" data-say="チェックインをお願いします">🔊 첵쿠인오 오네가이시마스 <span class="muted">(チェックインをお願いします)</span></button></dd>
<dt>호텔: 짐 맡아 주실 수 있나요?</dt><dd><button type="button" class="sayb" data-say="荷物を預かってもらえますか">🔊 니모츠오 아즈캇테 모라에마스카 <span class="muted">(荷物を預かってもらえますか)</span></button></dd>
<dt>호텔: 가습기 빌릴 수 있나요? (겨울엔 방이 건조)</dt><dd><button type="button" class="sayb" data-say="加湿器を借りられますか">🔊 카시츠키오 카리라레마스카 <span class="muted">(加湿器を借りられますか)</span></button></dd>
<dt>호텔: 택시 불러 주세요</dt><dd><button type="button" class="sayb" data-say="タクシーを呼んでください">🔊 타쿠시오 욘데 쿠다사이 <span class="muted">(タクシーを呼んでください)</span></button></dd>
<dt>호텔: 아침은 몇 시부터예요?</dt><dd><button type="button" class="sayb" data-say="朝食は何時からですか">🔊 쵸쇼쿠와 난지카라 데스카 <span class="muted">(朝食は何時からですか)</span></button></dd>
<dt>호텔: 와이파이 비밀번호가 뭐예요?</dt><dd><button type="button" class="sayb" data-say="Wi-Fiのパスワードは何ですか">🔊 와이파이노 파스와도와 난데스카 <span class="muted">(Wi-Fiのパスワードは何ですか)</span></button></dd>
<dt>카페·식당: 여기서 충전해도 돼요?</dt><dd><button type="button" class="sayb" data-say="ここで充電してもいいですか">🔊 코코데 쥬우뎅 시테모 이이데스카 <span class="muted">(ここで充電してもいいですか)</span></button></dd>
<dt>콘센트 있어요?</dt><dd><button type="button" class="sayb" data-say="コンセントはありますか">🔊 콘센토와 아리마스카 <span class="muted">(コンセントはありますか)</span></button></dd>
<dt>호텔: 충전기(케이블) 빌릴 수 있어요?</dt><dd><button type="button" class="sayb" data-say="充電器を借りられますか">🔊 쥬우뎅키오 카리라레마스카 <span class="muted">(充電器を借りられますか)</span></button></dd>
<dt>휴대폰 배터리가 없어요</dt><dd><button type="button" class="sayb" data-say="スマホの電池が切れそうです">🔊 스마호노 덴치가 키레소오데스 <span class="muted">(スマホの電池が切れそうです)</span></button></dd>
<dt>충전해 주세요 (교통카드)</dt><dd><button type="button" class="sayb" data-say="チャージをお願いします">🔊 챠지오 오네가이시마스 <span class="muted">(チャージをお願いします)</span></button></dd>
<dt>식당: 한국어(영어) 메뉴 있어요?</dt><dd><button type="button" class="sayb" data-say="韓国語か英語のメニューはありますか">🔊 칸코쿠고카 에이고노 메뉴와 아리마스카? <span class="muted">(韓国語か英語のメニューはありますか)</span></button></dd>
<dt>식당: 2인분이요</dt><dd><button type="button" class="sayb" data-say="二人前お願いします">🔊 니닌마에 오네가이시마스 <span class="muted">(二人前お願いします)</span></button></dd>
<dt>식당: 둘이 나눠 먹어도 돼요?</dt><dd><button type="button" class="sayb" data-say="二人でシェアしてもいいですか">🔊 후타리데 셰아시테모 이이데스카? <span class="muted">(二人でシェアしてもいいですか)</span></button></dd>
<dt>식당: 덜 맵게 해 주세요</dt><dd><button type="button" class="sayb" data-say="辛さ控えめでお願いします">🔊 카라사 히카에메데 오네가이시마스 <span class="muted">(辛さ控えめでお願いします)</span></button></dd>
<dt>식당: 물 주세요</dt><dd><button type="button" class="sayb" data-say="お水をください">🔊 오미즈오 쿠다사이 <span class="muted">(お水をください)</span></button></dd>
<dt>식당: 앞접시 주세요</dt><dd><button type="button" class="sayb" data-say="取り皿をください">🔊 토리자라오 쿠다사이 <span class="muted">(取り皿をください)</span></button></dd>
<dt>식당: 식권은 어떻게 사요?</dt><dd><button type="button" class="sayb" data-say="食券はどうやって買いますか">🔊 쇼켄와 도얏테 카이마스카? <span class="muted">(食券はどうやって買いますか)</span></button></dd>
<dt>식당: 맛있었어요, 잘 먹었습니다</dt><dd><button type="button" class="sayb" data-say="ごちそうさまでした、おいしかったです">🔊 고치소사마데시타, 오이시캇타데스 <span class="muted">(ごちそうさまでした、おいしかったです)</span></button></dd>
<dt>온천: 수건 빌릴 수 있어요?</dt><dd><button type="button" class="sayb" data-say="タオルを借りられますか">🔊 타오루오 카리라레마스카? <span class="muted">(タオルを借りられますか)</span></button></dd>
<dt>온천: 대절탕 예약하고 싶어요</dt><dd><button type="button" class="sayb" data-say="貸切風呂を予約したいです">🔊 카시키리부로오 요야쿠시타이데스 <span class="muted">(貸切風呂を予約したいです)</span></button></dd>
<dt>온천: 몇 시까지 들어갈 수 있어요?</dt><dd><button type="button" class="sayb" data-say="何時まで入れますか">🔊 난지마데 하이레마스카? <span class="muted">(何時まで入れますか)</span></button></dd>
<dt>길: ○○ 어떻게 가요? (화면 보여 주며)</dt><dd><button type="button" class="sayb" data-say="ここへはどうやって行きますか">🔊 코코에와 도얏테 이키마스카? <span class="muted">(ここへはどうやって行きますか)</span></button></dd>
<dt>길: 몇 번 출구예요?</dt><dd><button type="button" class="sayb" data-say="何番出口ですか">🔊 난반 데구치데스카? <span class="muted">(何番出口ですか)</span></button></dd>
<dt>길: 걸어서 갈 수 있어요?</dt><dd><button type="button" class="sayb" data-say="歩いて行けますか">🔊 아루이테 이케마스카? <span class="muted">(歩いて行けますか)</span></button></dd>
<dt>쇼핑: 입어 봐도 돼요?</dt><dd><button type="button" class="sayb" data-say="試着してもいいですか">🔊 시차쿠시테모 이이데스카? <span class="muted">(試着してもいいですか)</span></button></dd>
<dt>쇼핑: 선물용으로 포장해 주세요</dt><dd><button type="button" class="sayb" data-say="プレゼント用に包んでください">🔊 푸레젠토요니 츠츤데 쿠다사이 <span class="muted">(プレゼント用に包んでください)</span></button></dd>
<dt>쇼핑: 유통기한이 언제까지예요?</dt><dd><button type="button" class="sayb" data-say="賞味期限はいつまでですか">🔊 쇼미키겐와 이츠마데데스카? <span class="muted">(賞味期限はいつまでですか)</span></button></dd>
<dt>쇼핑: 다른 사이즈 있어요?</dt><dd><button type="button" class="sayb" data-say="別のサイズはありますか">🔊 베츠노 사이즈와 아리마스카? <span class="muted">(別のサイズはありますか)</span></button></dd>
<dt>쇼핑: 다른 색 있어요?</dt><dd><button type="button" class="sayb" data-say="別の色はありますか">🔊 베츠노 이로와 아리마스카? <span class="muted">(別の色はありますか)</span></button></dd>
<dt>쇼핑: 낱개 포장이에요? (나눠 줄 선물)</dt><dd><button type="button" class="sayb" data-say="個包装ですか">🔊 코호-소-데스카? <span class="muted">(個包装ですか)</span></button></dd>
<dt>쇼핑: 봉투 따로 몇 장 주세요</dt><dd><button type="button" class="sayb" data-say="小分けの袋を何枚かください">🔊 코와케노 후쿠로오 난마이카 쿠다사이 <span class="muted">(小分けの袋を何枚かください)</span></button></dd>
<dt>쇼핑: 비행기에 들고 타도 돼요? (액체·잼)</dt><dd><button type="button" class="sayb" data-say="機内に持ち込めますか">🔊 키나이니 모치코메마스카? <span class="muted">(機内に持ち込めますか)</span></button></dd>
<dt>아플 때: 감기약 있어요?</dt><dd><button type="button" class="sayb" data-say="風邪薬はありますか">🔊 카제구스리와 아리마스카? <span class="muted">(風邪薬はありますか)</span></button></dd>
<dt>아플 때: 열이 있어요</dt><dd><button type="button" class="sayb" data-say="熱があります">🔊 네츠가 아리마스 <span class="muted">(熱があります)</span></button></dd>
<dt>아플 때: 넘어져서 다쳤어요</dt><dd><button type="button" class="sayb" data-say="転んでけがをしました">🔊 코론데 케가오 시마시타 <span class="muted">(転んでけがをしました)</span></button></dd>
<dt>아플 때: 병원에 가고 싶어요</dt><dd><button type="button" class="sayb" data-say="病院に行きたいです">🔊 뵤인니 이키타이데스 <span class="muted">(病院に行きたいです)</span></button></dd>
<dt>급할 때: 도와주세요</dt><dd><button type="button" class="sayb" data-say="助けてください">🔊 타스케테 쿠다사이 <span class="muted">(助けてください)</span></button></dd>
<dt>급할 때: 한국어 하는 사람 있어요?</dt><dd><button type="button" class="sayb" data-say="韓国語を話せる人はいますか">🔊 칸코쿠고오 하나세루 히토와 이마스카? <span class="muted">(韓国語を話せる人はいますか)</span></button></dd>
<dt>급할 때: 휴대폰을 잃어버렸어요</dt><dd><button type="button" class="sayb" data-say="携帯電話をなくしました">🔊 케이타이덴와오 나쿠시마시타 <span class="muted">(携帯電話をなくしました)</span></button></dd>
</dl>
`;
