/* 찜 후보 장소. 일정에 없지만 시간이 남거나 날씨가 바뀌면 넣을 만한 곳.
   '일정에 추가' 버튼으로 원하는 날짜에 넣을 수 있어요. check: 출발 전 확인 필요. */
window.PLACES = [
  { g: '삿포로 시내 · 구경', items: [
    { id: 'p_clock', type: 'sight', title: '삿포로 시계탑', sub: '삿포로의 상징 · 실내 전시 · 오도리역 도보 5분', lat: 43.0625, lon: 141.3536, wiki: '札幌市時計台', hours: { o: '08:45', c: '17:10' }, check: true },
    { id: 'p_norbesa', type: 'sight', title: '노르베사 관람차', sub: '스스키노 건물 옥상 관람차 · 야경 데이트', desc: '스스키노 한가운데 빌딩 옥상을 도는 관람차. 한 바퀴 약 10분, 밤 늦게까지 운행해서 저녁 먹고 타기 좋아요.', lat: 43.0573, lon: 141.3538, wiki: 'ノルベサ', hours: { o: '11:00', c: '23:00' }, check: true },
    { id: 'p_jingu', type: 'sight', title: '홋카이도 신궁', sub: '눈 덮인 신사 · 마루야마 공원 옆', desc: '지하철 도자이선 마루야마코엔역에서 도보 15분. 눈 쌓인 참배길이 예뻐요. 근처 롯카테이 신궁 찻집에서 한정 떡(판쿠 판단모치) 간식.', lat: 43.0546, lon: 141.3077, wiki: '北海道神宮', hours: { o: '07:00', c: '16:00' }, check: true },
    { id: 'p_okura', type: 'sight', title: '오쿠라야마 점프대 전망대', sub: '스키 점프대 꼭대기 리프트 · 시내 전경', lat: 43.0470, lon: 141.3080, wiki: '大倉山ジャンプ競技場', hours: { o: '09:00', c: '17:00' }, check: true },
    { id: 'p_t38', type: 'sight', title: 'JR타워 전망실 T38', sub: '삿포로역 직결 38층 · 실내 야경 · 운영 여부 현지 확인', lat: 43.0679, lon: 141.3513, wiki: 'JRタワー', hours: { o: '10:00', c: '22:00' }, check: true },
    { id: 'p_akarenga', type: 'sight', title: '홋카이도청 구본청사 (아카렌가)', sub: '붉은 벽돌 건물 · 역에서 도보 7분', desc: '리뉴얼 공사 뒤 재개관 일정이 바뀔 수 있어요. 겉에서 보는 설경도 예뻐요.', lat: 43.0637, lon: 141.3480, wiki: '北海道庁旧本庁舎', check: true },
    { id: 'p_moerenuma', type: 'activity', title: '모에레누마 공원', sub: '썰매 언덕 무료 · 유리 피라미드', lat: 43.1225, lon: 141.4270, wiki: 'モエレ沼公園', hours: { o: '09:00', c: '17:00' }, check: true },
    { id: 'p_beer', type: 'sight', title: '삿포로 맥주박물관', sub: '무료 관람 · 월요일 휴관', lat: 43.0717, lon: 141.3685, wiki: 'サッポロビール博物館', hours: { o: '11:00', c: '18:00', off: [1] }, check: true },
    { id: 'p_nikka', type: 'sight', title: '스스키노 닛카 간판', sub: '스스키노 교차로 · 밤 사진 명소', desc: '스스키노역 바로 위 교차로의 커다란 닛카 위스키 네온 간판. 삿포로 밤 사진의 정석이에요. 교차로 대각선 쪽에서 찍으면 간판이 다 나와요.', lat: 43.0555, lon: 141.3536, wiki: 'すすきの' },
    { id: 'p_tanuki', type: 'shop', title: '다누키코지 상점가', sub: '지붕 덮인 약 900m 상점가 · 눈 와도 OK', desc: '오도리와 스스키노 사이, 지붕이 덮인 긴 상점가. 드럭스토어·기념품·돈키호테·라멘집이 몰려 있어서 비 오거나 눈 올 때 걷기 좋아요.', lat: 43.0576, lon: 141.3530, wiki: '狸小路商店街' },
    { id: 'p_factory', type: 'shop', title: '삿포로 팩토리', sub: '옛 맥주공장 쇼핑몰 · 유리 아트리움', desc: '붉은 벽돌 옛 삿포로 맥주 공장을 고친 쇼핑몰. 거대한 유리 지붕 아트리움이 있고, 겨울엔 대형 크리스마스트리를 세우기도 해요. 실내라 날씨 나쁜 날 대안.', lat: 43.0650, lon: 141.3630, wiki: 'サッポロファクトリー', hours: { o: '10:00', c: '20:00' }, check: true },
    { id: 'p_maruyamazoo', type: 'sight', title: '마루야마 동물원', sub: '북극곰·눈표범 · 시내 지하철로 15분', desc: '아사히카와에 못 가는 날(폭설 등)의 대안. 북극곰관 수중 터널이 유명해요. 지하철 도자이선 마루야마코엔역에서 버스 또는 도보 15분.', lat: 43.0510, lon: 141.3070, wiki: '札幌市円山動物園', hours: { o: '09:30', c: '16:00' }, check: true },
    { id: 'p_shiroi', type: 'sight', title: '시로이 코이비토 파크', sub: '과자 공장 견학 · 쿠키 그리기 체험 · 유료 구역 어른 ¥1,200', lat: 43.0886, lon: 141.2718, wiki: '白い恋人パーク', hours: { o: '10:00', c: '18:00', note: '유료 구역 마지막 입장 16:30' } },
    { id: 'p_pokemon', type: 'shop', title: '포켓몬센터 삿포로', sub: '다이마루 삿포로점 8층 · 삿포로역 바로 옆', desc: '홋카이도 한정 굿즈가 나오는 공식 포켓몬 숍. 같은 8층이 식당가예요. 영업시간은 다이마루 기준이라 방문 전 확인.', lat: 43.0679, lon: 141.3505, hours: { o: '10:00', c: '20:00', note: '다이마루 영업시간 기준, 추정' }, check: true },
    { id: 'p_daimaru', type: 'shop', title: '다이마루 삿포로 지하 식품관', sub: '삿포로역 남쪽 출구 바로 옆 · 지하 1층', desc: '로이스·롯카테이·기타카로 등 홋카이도 과자와 도시락을 한 번에 살 수 있어요. 마지막 날 기념품 쇼핑이나 비 오는 날 구경하기 좋아요. 면세 카운터는 8층.', lat: 43.0679, lon: 141.3505, hours: { o: '10:00', c: '20:00' } },
    { id: 'p_illumi', type: 'sight', title: '화이트 일루미네이션 (역앞거리·남1조거리)', sub: '삿포로역~스스키노 지상 거리 · 16:30~22:00 · 무료', desc: '2026-27 시즌은 오도리 회장이 12/25에 끝나고, 역앞거리(~2/11)와 남1조거리(~3/14)는 1월에도 켜져 있어요. 삿포로역 남쪽 출구 광장은 24:00까지. 지하보도 대신 지상으로 걸으면 됨.', lat: 43.0640, lon: 141.3540, hours: { o: '16:30', c: '22:00', note: '삿포로시 발표' } },
    { id: 'p_akapla', type: 'sight', title: '아카프라·아카렌가 일루미네이션', sub: '기타3조 광장 · 구 도청사 앞 · 16:30~22:00 (~2/28)', desc: '붉은 벽돌 구 도청사 앞 은행나무 가로수길(아카프라)에 불이 들어와요. 2026년 새로 구 도청사 건물 쪽도 회장이 됐어요. 삿포로역에서 도보 5분이라 저녁 먹고 산책 코스.', lat: 43.0628, lon: 141.3495, wiki: '北海道庁旧本庁舎', hours: { o: '16:30', c: '22:00', note: '삿포로시 발표, ~2027.2.28' } },
    { id: 'p_nakajima', type: 'sight', title: '나카지마 공원 일루미네이션 (SNOWFISH)', sub: '스스키노 남쪽 · 2027.1.9~1.28 · 10:00~20:00', desc: '2026-27 시즌에 새로 생긴 회장. 삿포로 국제예술제(SIAF 2027) 감수의 빛 작품이에요. 여행 기간에 딱 열려 있어요. 지하철 나카지마코엔역 바로 앞.', lat: 43.0455, lon: 141.3540, wiki: '中島公園', hours: { o: '10:00', c: '20:00', note: '1/28까지' } },
    { id: 'p_hokudai', type: 'sight', title: '홋카이도 대학 캠퍼스 설경', sub: '삿포로역 북쪽 도보 10분 · 무료', desc: '넓은 캠퍼스에 눈이 쌓여서 조용히 산책하기 좋아요. 포플러 가로수길과 오래된 건물 사이 설경이 예뻐요. 학생들 공간이니 건물 안에는 들어가지 말고, 해 지기 전(16:40 전)에 가기.', lat: 43.0730, lon: 141.3460, wiki: '北海道大学' }
  ] },
  { g: '삿포로 디저트 · 카페', items: [
    { id: 'p_rokkatei', type: 'dessert', title: '롯카테이 삿포로 본점', sub: '버터샌드 · 2층 카페 본점 한정 메뉴', lat: 43.0664, lon: 141.3524, wiki: '六花亭', hours: { o: '10:30', c: '17:30' }, check: true },
    { id: 'p_kitakaro', type: 'dessert', title: '기타카로 삿포로 본관', sub: '슈크림·바움쿠헨 · 옛 도서관 건물 카페', lat: 43.0640, lon: 141.3490, wiki: '北菓楼', hours: { o: '10:00', c: '18:00' }, check: true },
    { id: 'p_yukijirushi', type: 'dessert', title: '유키지루시 파라 본점', sub: '1961년부터 이어온 홋카이도 우유 파르페', lat: 43.0636, lon: 141.3536, wiki: '雪印パーラー', hours: { o: '10:00', c: '19:00' }, check: true },
    { id: 'p_kinotoya', type: 'dessert', title: '키노토야 오도리공원점', sub: '오도리 빗세 1층 · 한정 오무 파르페 ¥880 · 우유 소프트크림', lat: 43.0607, lon: 141.3547, wiki: 'きのとや', hours: { o: '10:00', c: '20:00' }, check: true },
    { id: 'p_ishiya', type: 'dessert', title: '이시야 카페', sub: '시로이 코이비토 만드는 회사의 카페 · 수플레 팬케이크', lat: 43.0607, lon: 141.3520, wiki: '石屋製菓', check: true },
    { id: 'p_morihico', type: 'dessert', title: '모리히코 본점', sub: '숲속 오두막 같은 낡은 목조 커피집 · 마루야마', lat: 43.0545, lon: 141.3285, wiki: '円山 (札幌市)', check: true },
    { id: 'p_milkmura', type: 'dessert', title: '아이스크림 바 밀크무라', sub: '스스키노 · 남4조 서3 뉴호쿠세이 빌딩 6층 · 스스키노역 1번 출구 2분', desc: '홋카이도 우유 아이스크림에 리큐르를 골라 뿌려 먹는 어른용 디저트 바. 저녁 먹고 2차로 가기 좋아요. 월요일 휴무, 수요일은 17:00부터.', lat: 43.0563, lon: 141.3540, hours: { o: '13:30', c: '23:30', off: [1], note: '수요일 17:00~23:00, 주문 마감 30분 전' }, check: true }
  ] },
  { g: '삿포로 맛집 더 보기', items: [
    { id: 'p_sumire', type: 'food', title: '스미레 스스키노점', sub: '진한 미소라멘의 대표', lat: 43.0552, lon: 141.3540, wiki: 'すみれ (ラーメン)', hours: { o: '11:00', c: '24:00' }, check: true },
    { id: 'p_keyaki', type: 'food', title: '미소라멘 케야키', sub: '스스키노 · 새벽까지 영업', lat: 43.0555, lon: 141.3540, wiki: '味噌ラーメン', hours: { o: '10:30', c: '03:00' }, check: true },
    { id: 'p_shingen', type: 'food', title: '라멘 신겐', sub: '현지인 줄 서는 미소라멘', lat: 43.0538, lon: 141.3480, wiki: '味噌ラーメン', check: true },
    { id: 'p_kani', type: 'food', title: '카니 혼케 삿포로역 앞 본점', sub: '게 코스 요리 · 특별한 저녁', lat: 43.0658, lon: 141.3524, wiki: 'かに本家', hours: { o: '11:30', c: '22:00' }, check: true },
    { id: 'p_beergarden', type: 'food', title: '삿포로 맥주원 징기스칸', sub: '붉은 벽돌 홀 · 생맥주', lat: 43.0711, lon: 141.3690, wiki: 'サッポロビール博物館', hours: { o: '11:30', c: '22:00' }, check: true },
    { id: 'p_hanamaru', type: 'food', title: '네무로 하나마루 (스텔라플레이스)', sub: '회전초밥 · 6층 · 번호표(10시부터) 또는 전화 대기 등록', lat: 43.0679, lon: 141.3522, wiki: '回転寿司', hours: { o: '11:00', c: '23:00' }, check: true },
    { id: 'p_seico', type: 'food', title: '세이코마트', sub: '홋카이도 편의점 · 핫셰프 가츠동', lat: 43.0670, lon: 141.3520, wiki: 'セイコーマート' },
    { id: 'p_ichigen', type: 'food', title: '에비소바 이치겐 총본점', sub: '새우 국물 라멘 · 남7조 서9 · 시덴 히가시혼간지마에 도보 3분', desc: '새우 머리를 우려낸 진한 국물이 유명한 라멘집. 국물 농도(진하게·보통·연하게)와 면을 골라요. 새벽 3시까지 열어서 늦은 밤에도 갈 수 있어요. 줄이 길면 신치토세 공항점도 있어요.', lat: 43.0505, lon: 141.3460, hours: { o: '11:00', c: '03:00', note: '부정기 휴무, 주문 마감 02:30' }, check: true }
  ] },
  { g: '오타루 (반나절 대안)', items: [
    { id: 'p_otaru', type: 'sight', title: '오타루 운하', sub: '삿포로에서 JR 약 35~45분 · 해 질 녘 가스등', desc: '삿포로역에서 JR 하코다테선 쾌속으로 약 35~45분(약 ¥750). 운하 산책 → 사카이마치 거리 → 오르골당 → 르타오 순서가 정석이에요.', lat: 43.1990, lon: 141.0020, wiki: '小樽運河', check: true,
      ride: { mode: 'train', line: 'JR 하코다테선 쾌속', from: { name: '삿포로', lat: 43.0687, lon: 141.3508 }, to: { name: '오타루', lat: 43.1975, lon: 140.9940 }, min: 40, fare: '약 ¥750', freq: 15, first: '06:00', last: '23:00', official: 'jrInfo' } },
    { id: 'p_orgel', type: 'shop', title: '오타루 오르골당 본관', sub: '증기 시계 · 오르골 쇼핑', lat: 43.1925, lon: 141.0073, wiki: '小樽オルゴール堂', hours: { o: '09:00', c: '18:00' }, check: true },
    { id: 'p_kitaichi', type: 'shop', title: '기타이치 가라스 3호관', sub: '석유 램프 167개로 밝힌 카페 · 유리 공예', desc: '오타루 사카이마치 거리의 유리공예 가게. 옛 창고를 고친 3호관 안쪽 "기타이치 홀" 카페는 석유 램프만으로 불을 밝혀서 분위기가 정말 좋아요.', lat: 43.1928, lon: 141.0045, wiki: '北一硝子', hours: { o: '09:00', c: '18:00' }, check: true },
    { id: 'p_letao', type: 'dessert', title: '르타오 본점', sub: '더블 프로마주 치즈케이크', lat: 43.1923, lon: 141.0078, wiki: 'ルタオ', hours: { o: '09:00', c: '18:00' }, check: true }
  ] },
  { g: '아사히카와 · 비에이 더 보기', items: [
    { id: 'p_ramenmura', type: 'food', title: '아사히카와 라멘 마을', sub: '라멘집 8곳이 모인 곳 · 시내에서 버스', lat: 43.8150, lon: 142.3700, wiki: 'あさひかわラーメン村', hours: { o: '11:00', c: '20:00' }, check: true },
    { id: 'p_kenmary', type: 'sight', title: '켄과 메리의 나무', sub: '비에이 언덕의 포플러 나무 · 택시 권장', lat: 43.6020, lon: 142.4180, wiki: 'ケンとメリーの木', check: true },
    { id: 'p_shikisai', type: 'sight', title: '시키사이노오카 (겨울)', sub: '겨울엔 눈썰매·스노모빌 버기 체험', lat: 43.5240, lon: 142.4440, wiki: '四季彩の丘', check: true }
  ] },
  { g: '숙소 후보 (삿포로역 근처, 대욕장)', items: [
    { id: 'h_keihan', type: 'hotel', title: '호텔 게이한 삿포로', sub: 'JR 삿포로역 서쪽 출구 도보 약 4분 · 투숙객 전용 대욕장', desc: '역에서 가깝고 대욕장이 있어서 추운 날 몸 녹이기 좋아요. 조식 포함 1인 ¥5,500~ 안내가 있었어요(시기마다 달라요).', lat: 43.0690, lon: 141.3455, wiki: '札幌駅', check: true },
    { id: 'h_cross', type: 'hotel', title: '크로스 호텔 삿포로', sub: '역 남쪽 도보 약 5분 · 18층 전망 대욕장', desc: '꼭대기 층 대욕장에서 시내 야경을 보며 목욕할 수 있어요. 오도리 쪽으로 걸어가기도 편해요.', lat: 43.0650, lon: 141.3530, wiki: '札幌駅', check: true },
    { id: 'h_gracery', type: 'hotel', title: '호텔 그레이스리 삿포로', sub: '역 남쪽 출구 도보 약 1분 · 대욕장 없음(확인 필요)', desc: '역에서 가장 가까운 편. 공항 가는 마지막 날 이동이 제일 편해요. 대욕장은 확인되지 않았어요.', lat: 43.0675, lon: 141.3525, wiki: '札幌駅', check: true },
    { id: 'h_jrinn', type: 'hotel', title: 'JR 인 삿포로역 남쪽 (JR イン)', sub: '역 도보 약 7분 · 대욕장 · 라운지', desc: '대욕장과 라운지가 있는 비즈니스 호텔. 정확한 지점 이름은 예약 사이트에서 확인하세요.', lat: 43.0640, lon: 141.3500, wiki: '札幌駅', check: true }
  ] },
  { g: '신치토세 공항', items: [
    { id: 'p_royce', type: 'shop', title: '로이스 초콜릿 월드', sub: '국내선-국제선 연결동 · 공장 견학 창', lat: 42.7895, lon: 141.6815, wiki: 'ロイズコンフェクト', check: true },
    { id: 'p_ramendojo', type: 'food', title: '홋카이도 라멘 도장', sub: '국내선 3층 · 홋카이도 라멘 10곳', lat: 42.7877, lon: 141.6810, wiki: '新千歳空港', hours: { o: '10:00', c: '20:00' }, check: true },
    { id: 'p_cts_onsen', type: 'onsen', title: '신치토세 공항 온천', sub: '국제선 4층 · 비행기 기다리며 온천', lat: 42.7926, lon: 141.6812, wiki: '新千歳空港', hours: { o: '10:00', c: '23:00' }, check: true }
  ] }
];
