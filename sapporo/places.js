/* 찜 후보 장소. 일정에 없지만 시간이 남거나 날씨가 바뀌면 넣을 만한 곳.
   '일정에 추가' 버튼으로 원하는 날짜에 넣을 수 있어요. check: 출발 전 확인 필요. */
window.PLACES = [
  { g: '삿포로 시내 · 구경', items: [
    { id: 'p_clock', type: 'sight', title: '삿포로 시계탑', sub: '삿포로의 상징 · 실내 전시 · 오도리역 도보 5분', lat: 43.0625, lon: 141.3536, wiki: '札幌市時計台', hours: { o: '08:45', c: '17:10' }, check: true },
    { id: 'p_norbesa', type: 'sight', title: '노르베사 관람차', sub: '스스키노 건물 옥상 관람차 · 야경 데이트', desc: '스스키노 한가운데 빌딩 옥상을 도는 관람차. 한 바퀴 약 10분, 밤 늦게까지 운행해서 저녁 먹고 타기 좋아요.', lat: 43.0573, lon: 141.3538, wiki: 'ノルベサ', hours: { o: '11:00', c: '23:00' }, check: true },
    { id: 'p_jingu', type: 'sight', title: '홋카이도 신궁', sub: '눈 덮인 신사 · 마루야마 공원 옆', desc: '지하철 도자이선 마루야마코엔역에서 도보 15분. 눈 쌓인 참배길이 예뻐요. 근처 롯카테이 신궁 찻집에서 한정 떡(판쿠 판단모치) 간식.', lat: 43.0546, lon: 141.3077, wiki: '北海道神宮', hours: { o: '07:00', c: '16:00' }, check: true },
    { id: 'p_okura', type: 'sight', title: '오쿠라야마 점프대 전망대', sub: '스키 점프대 꼭대기 리프트 · 시내 전경', lat: 43.0470, lon: 141.3080, wiki: '大倉山ジャンプ競技場', hours: { o: '09:00', c: '17:00' }, check: true },
    { id: 'p_t38', type: 'sight', title: 'JR타워 전망실 T38', sub: '삿포로역 직결 38층 · 실내 야경', lat: 43.0679, lon: 141.3513, wiki: 'JRタワー', hours: { o: '10:00', c: '22:00' }, check: true },
    { id: 'p_akarenga', type: 'sight', title: '홋카이도청 구본청사 (아카렌가)', sub: '붉은 벽돌 건물 · 역에서 도보 7분', desc: '리뉴얼 공사 뒤 재개관 일정이 바뀔 수 있어요. 겉에서 보는 설경도 예뻐요.', lat: 43.0637, lon: 141.3480, wiki: '北海道庁旧本庁舎', check: true },
    { id: 'p_moerenuma', type: 'activity', title: '모에레누마 공원', sub: '썰매 언덕 무료 · 유리 피라미드', lat: 43.1225, lon: 141.4270, wiki: 'モエレ沼公園', hours: { o: '09:00', c: '17:00' }, check: true },
    { id: 'p_beer', type: 'sight', title: '삿포로 맥주박물관', sub: '무료 관람 · 월요일 휴관', lat: 43.0717, lon: 141.3685, wiki: 'サッポロビール博物館', hours: { o: '11:00', c: '18:00', off: [1] }, check: true },
    { id: 'p_shiroi', type: 'sight', title: '시로이 코이비토 파크', sub: '과자 공장 견학 · 쿠키 그리기 체험', lat: 43.0886, lon: 141.2718, wiki: '白い恋人パーク', hours: { o: '10:00', c: '17:00' }, check: true }
  ] },
  { g: '삿포로 디저트 · 카페', items: [
    { id: 'p_rokkatei', type: 'dessert', title: '롯카테이 삿포로 본점', sub: '버터샌드 · 2층 카페 본점 한정 메뉴', lat: 43.0664, lon: 141.3524, wiki: '六花亭', hours: { o: '10:30', c: '17:30' }, check: true },
    { id: 'p_kitakaro', type: 'dessert', title: '기타카로 삿포로 본관', sub: '슈크림·바움쿠헨 · 옛 도서관 건물 카페', lat: 43.0640, lon: 141.3490, wiki: '北菓楼', hours: { o: '10:00', c: '18:00' }, check: true },
    { id: 'p_yukijirushi', type: 'dessert', title: '유키지루시 파라 본점', sub: '1961년부터 이어온 홋카이도 우유 파르페', lat: 43.0636, lon: 141.3536, wiki: '雪印パーラー', hours: { o: '10:00', c: '19:00' }, check: true },
    { id: 'p_kinotoya', type: 'dessert', title: '키노토야 오도리공원점', sub: '진한 우유 소프트크림 · 구운 치즈타르트', lat: 43.0605, lon: 141.3540, wiki: 'きのとや', check: true },
    { id: 'p_ishiya', type: 'dessert', title: '이시야 카페', sub: '시로이 코이비토 만드는 회사의 카페 · 수플레 팬케이크', lat: 43.0607, lon: 141.3520, wiki: '石屋製菓', check: true },
    { id: 'p_morihico', type: 'dessert', title: '모리히코 본점', sub: '숲속 오두막 같은 낡은 목조 커피집 · 마루야마', lat: 43.0545, lon: 141.3285, wiki: '円山 (札幌市)', check: true }
  ] },
  { g: '삿포로 맛집 더 보기', items: [
    { id: 'p_sumire', type: 'food', title: '스미레 스스키노점', sub: '진한 미소라멘의 대표', lat: 43.0552, lon: 141.3540, wiki: 'すみれ (ラーメン)', hours: { o: '11:00', c: '24:00' }, check: true },
    { id: 'p_keyaki', type: 'food', title: '미소라멘 케야키', sub: '스스키노 · 새벽까지 영업', lat: 43.0555, lon: 141.3540, wiki: '味噌ラーメン', hours: { o: '10:30', c: '03:00' }, check: true },
    { id: 'p_shingen', type: 'food', title: '라멘 신겐', sub: '현지인 줄 서는 미소라멘', lat: 43.0538, lon: 141.3480, wiki: '味噌ラーメン', check: true },
    { id: 'p_kani', type: 'food', title: '카니 혼케 삿포로역 앞 본점', sub: '게 코스 요리 · 특별한 저녁', lat: 43.0658, lon: 141.3524, wiki: 'かに本家', hours: { o: '11:30', c: '22:00' }, check: true },
    { id: 'p_beergarden', type: 'food', title: '삿포로 맥주원 징기스칸', sub: '붉은 벽돌 홀 · 생맥주', lat: 43.0711, lon: 141.3690, wiki: 'サッポロビール博物館', hours: { o: '11:30', c: '22:00' }, check: true },
    { id: 'p_hanamaru', type: 'food', title: '네무로 하나마루 (스텔라플레이스)', sub: '회전초밥 · 번호표 먼저', lat: 43.0679, lon: 141.3522, wiki: '回転寿司', hours: { o: '11:00', c: '23:00' }, check: true },
    { id: 'p_seico', type: 'food', title: '세이코마트', sub: '홋카이도 편의점 · 핫셰프 가츠동', lat: 43.0670, lon: 141.3520, wiki: 'セイコーマート' }
  ] },
  { g: '오타루 (반나절 대안)', items: [
    { id: 'p_otaru', type: 'sight', title: '오타루 운하', sub: '삿포로에서 JR 약 35~45분 · 해 질 녘 가스등', desc: '삿포로역에서 JR 하코다테선 쾌속으로 약 35~45분(약 ¥750). 운하 산책 → 사카이마치 거리 → 오르골당 → 르타오 순서가 정석이에요.', lat: 43.1990, lon: 141.0020, wiki: '小樽運河', check: true,
      ride: { mode: 'train', line: 'JR 하코다테선 쾌속', from: { name: '삿포로', lat: 43.0687, lon: 141.3508 }, to: { name: '오타루', lat: 43.1975, lon: 140.9940 }, min: 40, fare: '약 ¥750', freq: 15, first: '06:00', last: '23:00', official: 'jrInfo' } },
    { id: 'p_orgel', type: 'shop', title: '오타루 오르골당 본관', sub: '증기 시계 · 오르골 쇼핑', lat: 43.1925, lon: 141.0073, wiki: '小樽オルゴール堂', hours: { o: '09:00', c: '18:00' }, check: true },
    { id: 'p_letao', type: 'dessert', title: '르타오 본점', sub: '더블 프로마주 치즈케이크', lat: 43.1923, lon: 141.0078, wiki: 'ルタオ', hours: { o: '09:00', c: '18:00' }, check: true }
  ] },
  { g: '아사히카와 · 비에이 더 보기', items: [
    { id: 'p_ramenmura', type: 'food', title: '아사히카와 라멘 마을', sub: '라멘집 8곳이 모인 곳 · 시내에서 버스', lat: 43.8150, lon: 142.3700, wiki: 'あさひかわラーメン村', hours: { o: '11:00', c: '20:00' }, check: true },
    { id: 'p_kenmary', type: 'sight', title: '켄과 메리의 나무', sub: '비에이 언덕의 포플러 나무 · 택시 권장', lat: 43.6020, lon: 142.4180, wiki: 'ケンとメリーの木', check: true },
    { id: 'p_shikisai', type: 'sight', title: '시키사이노오카 (겨울)', sub: '겨울엔 눈썰매·스노모빌 버기 체험', lat: 43.5240, lon: 142.4440, wiki: '四季彩の丘', check: true }
  ] },
  { g: '신치토세 공항', items: [
    { id: 'p_royce', type: 'shop', title: '로이스 초콜릿 월드', sub: '국내선-국제선 연결동 · 공장 견학 창', lat: 42.7895, lon: 141.6815, wiki: 'ロイズコンフェクト', check: true },
    { id: 'p_ramendojo', type: 'food', title: '홋카이도 라멘 도장', sub: '국내선 3층 · 홋카이도 라멘 10곳', lat: 42.7877, lon: 141.6810, wiki: '新千歳空港', hours: { o: '10:00', c: '20:00' }, check: true },
    { id: 'p_cts_onsen', type: 'onsen', title: '신치토세 공항 온천', sub: '국제선 4층 · 비행기 기다리며 온천', lat: 42.7926, lon: 141.6812, wiki: '新千歳空港', hours: { o: '10:00', c: '23:00' }, check: true }
  ] }
];
