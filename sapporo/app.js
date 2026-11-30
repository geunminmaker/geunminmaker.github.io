/* 삿포로 여행 일정 앱 */
{
'use strict';
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'sapporo.v1';
const DOW = ['일', '월', '화', '수', '목', '금', '토'];
const TYPES = {
  flight: { k: '항공', c: '#5b6cff' }, train: { k: 'JR 열차', c: '#00965a' }, subway: { k: '지하철', c: '#00965a' },
  tram: { k: '노면전차', c: '#00965a' }, bus: { k: '버스', c: '#1e88c8' }, walk: { k: '도보', c: '#6b7d74' },
  food: { k: '식사', c: '#e0762b' }, dessert: { k: '디저트·간식', c: '#d6478f' }, sight: { k: '관광', c: '#7a52c7' },
  onsen: { k: '온천', c: '#c2410c' }, activity: { k: '액티비티', c: '#0f8f8f' }, hotel: { k: '숙소', c: '#5f6f68' },
  taxi: { k: '택시·이동', c: '#ca8a04' }, shop: { k: '쇼핑', c: '#a16207' }, etc: { k: '기타', c: '#6b7d74' }
};

/* ---------- 저장 ---------- */
let S = { edits: {}, added: {}, deleted: {}, choice: {}, photos: {}, plan: {}, memo: {}, done: {}, check: {} };
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { toast('저장 공간이 부족해요. 사진을 줄여 주세요.'); return false; } };
const cache = {
  get(k, maxAgeMs) { try { const v = JSON.parse(localStorage.getItem('c.' + k)); if (v && (!maxAgeMs || Date.now() - v.t < maxAgeMs)) return v.d; } catch (e) {} return null; },
  set(k, d) { try { localStorage.setItem('c.' + k, JSON.stringify({ t: Date.now(), d })); } catch (e) {} }
};

/* ---------- 일본 시간 ---------- */
const jst = () => new Date(Date.now() + 9 * 3600e3);
const jstDate = () => jst().toISOString().slice(0, 10);
const jstMin = () => { const d = jst(); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
const toMin = t => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
const fmt = m => { m = ((m % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const dur = m => m >= 60 ? Math.floor(m / 60) + '시간' + (m % 60 ? ' ' + (m % 60) + '분' : '') : m + '분';
const dayOf = iso => DOW[new Date(iso + 'T00:00:00Z').getUTCDay()];

/* ---------- 데이터 합치기 (기본 일정 + 내 수정) ---------- */
const order = () => (Array.isArray(S.order) && S.order.length === TRIP.days.length ? S.order : TRIP.days.map((_, i) => i));
function getDay(i) { const c = TRIP.days[order()[i]]; return Object.assign({}, c, { date: TRIP.days[i].date, slot: i, moved: order()[i] !== i }); }
function dayItems(day) {
  const pl = planOf(day);
  const B = (pl === 'B' && TRIP.planB && TRIP.planB[day.id]) || (TRIP.variants && TRIP.variants[day.id] && TRIP.variants[day.id][pl]);
  const src = B ? B.items.map(x => Object.assign({ isAlt: pl === 'B' ? 'Plan B' : B.label }, x)) : day.items;
  const base = src.filter(it => !S.deleted[it.id]);
  const list = base.concat(S.added[day.id] || []).map(it => {
    const e = S.edits[it.id];
    const o = Object.assign({}, it, e || {});
    o.edited = !!e || !!it.mine;
    const ci = S.choice[it.id];
    if (it.options && ci != null && it.options[ci]) {
      const op = it.options[ci];
      o.place = op.name; o.lat = op.lat; o.lon = op.lon; o.hours = op.hours || o.hours; o.wiki = op.wiki || o.wiki; o.tel = op.tel; o.check = op.check;
    } else if (it.options) { o.place = it.options[0].name; o.hours = it.options[0].hours || o.hours; o.check = it.options[0].check || o.check; o.tel = it.options[0].tel; }
    const J = window.JA || {};
    const C = window.COST || {};
    o.cost = it.options ? C[it.id + '#' + (ci ?? 0)] : (C[it.id] ?? C[it.from]);
    o.ja = (e && e.ja) || (it.options ? (J[it.id + '#' + (ci ?? 0)] || J[it.id]) : (J[it.id] || J[it.from] || it.ja));
    return o;
  });
  return list.sort((a, b) => toMin(a.time) - toMin(b.time));
}
function planOf(day) {
  const p = S.plan[day.id] || 'auto';
  if (p === 'A' || p === 'B') return p;
  if (TRIP.variants && TRIP.variants[day.id] && TRIP.variants[day.id][p]) return p;
  const w = wxDay(day);
  return w && w.storm ? 'B' : 'A';
}
function resolve(day, it) { return it; }

/* ---------- 영업 상태 ---------- */
function openState(h, atMin, iso) {
  if (!h) return null;
  const o = toMin(h.o), c = toMin(h.c);
  const dow = new Date(iso + 'T00:00:00Z').getUTCDay();
  if (h.off && h.off.includes(dow)) return { open: false, txt: DOW[dow] + '요일 휴무' };
  const close = c <= o ? c + 1440 : c;
  const t = atMin < o && close > 1440 ? atMin + 1440 : atMin;
  if (h.o === '00:00' && h.c === '24:00') return { open: true, txt: '24시간 영업' };
  if (h.b && (!h.bd || h.bd.includes(dow)) && t >= toMin(h.b[0]) && t < toMin(h.b[1])) return { open: false, txt: '쉬는 시간 · ' + h.b[1] + ' 다시 열어요' + (toMin(h.b[1]) - t <= 120 ? ' (' + dur(toMin(h.b[1]) - t) + ' 후)' : '') };
  if (t >= o && t < close) { const left = close - t; return { open: true, txt: '영업 중 · ' + h.c + ' 마감' + (left <= 90 ? ' (' + dur(left) + ' 남음)' : '') }; }
  if (t < o) return { open: false, txt: '영업 전 · ' + h.o + ' 오픈' + (o - t <= 120 ? ' (' + dur(o - t) + ' 후)' : '') };
  return { open: false, txt: '영업 종료 · ' + h.o + '~' + h.c };
}
function isTripToday(day) { return jstDate() === day.date; }

/* ---------- 열차 다음 출발 (시간표 패턴 추정) ---------- */
function nextDeps(r, fromMin, n) {
  if (!r || !r.freq) return [];
  const f = toMin(r.first), l = toMin(r.last), out = [];
  let t = f;
  while (t < fromMin && t <= l) t += r.freq;
  for (; t <= l && out.length < n; t += r.freq) out.push(t);
  return out;
}

/* ---------- 날씨 (Open-Meteo, 키 필요 없음) ---------- */
const WX = { 0: '맑음', 1: '대체로 맑음', 2: '구름 조금', 3: '흐림', 45: '안개', 48: '안개', 51: '이슬비', 53: '이슬비', 55: '이슬비', 56: '어는 이슬비', 57: '어는 이슬비', 61: '비', 63: '비', 65: '강한 비', 66: '어는 비', 67: '어는 비', 71: '눈', 73: '눈', 75: '폭설', 77: '싸락눈', 80: '소나기', 81: '소나기', 82: '강한 소나기', 85: '눈보라', 86: '강한 눈보라', 95: '뇌우', 96: '뇌우·우박', 99: '뇌우·우박' };
const WXI = c => c == null ? '' : c >= 71 && c <= 77 || c === 85 || c === 86 ? '❄' : c >= 51 && c <= 67 || c >= 80 && c <= 82 ? '☂' : c >= 95 ? '⚡' : c <= 1 ? '☀' : '☁';
const wx = { now: null, days: {}, hours: {} };
const AREAS = { sapporo: [43.0618, 141.3545], jozankei: [42.968, 141.166], asahikawa: [43.7627, 142.3581], biei: [43.4936, 142.6141], gimhae: [35.1796, 128.9382] };
function stormOf(d) {
  const r = [];
  if (d.gust >= 17) r.push('순간 최대풍속 ' + d.gust.toFixed(0) + 'm/s');
  if (d.snow >= 20) r.push('적설 ' + d.snow.toFixed(0) + 'cm');
  if (d.code === 75 || d.code === 86) r.push(WX[d.code]);
  return r;
}
async function loadWeather() {
  const keys = Object.keys(AREAS);
  wx.hours = {};
  await Promise.all(keys.map(async k => {
    let j = cache.get('wx.' + k, 30 * 60e3);
    if (!j) {
      try {
        const [la, lo] = AREAS[k];
        const u = 'https://api.open-meteo.com/v1/forecast?latitude=' + la + '&longitude=' + lo + '&timezone=Asia%2FTokyo&forecast_days=16&wind_speed_unit=ms&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,snowfall&daily=weather_code,temperature_2m_max,temperature_2m_min,snowfall_sum,precipitation_probability_max,wind_gusts_10m_max,sunrise,sunset&hourly=temperature_2m,snowfall,precipitation_probability,weather_code';
        const res = await fetch(u); if (!res.ok) throw 0; j = await res.json(); cache.set('wx.' + k, j);
      } catch (e) { j = cache.get('wx.' + k); }
    }
    if (!j) return;
    if (k === 'sapporo' && j.current) wx.now = j.current;
    const hr = j.hourly;
    if (hr) hr.time.forEach((t, i) => { const key = k + '|' + t.slice(0, 10); (wx.hours[key] = wx.hours[key] || []).push({ h: Number(t.slice(11, 13)), t: hr.temperature_2m[i], sn: hr.snowfall[i] || 0, pp: hr.precipitation_probability[i], code: hr.weather_code[i] }); });
    const dl = j.daily; if (!dl) return;
    dl.time.forEach((t, i) => {
      const d = { code: dl.weather_code[i], hi: dl.temperature_2m_max[i], lo: dl.temperature_2m_min[i], snow: dl.snowfall_sum[i] || 0, pop: dl.precipitation_probability_max[i], gust: dl.wind_gusts_10m_max[i] || 0, sunset: (dl.sunset[i] || '').slice(11) };
      d.reasons = stormOf(d); d.storm = d.reasons.length > 0;
      wx.days[k + '|' + t] = d;
    });
  }));
  renderTop(); render();
}
function wxDay(day) {
  const k = day.area.key;
  const d = wx.days[k + '|' + day.date];
  if (S.plan['force.' + day.id]) return Object.assign({}, d || {}, { storm: true, reasons: ['테스트로 폭설 가정'] });
  return d || null;
}

/* ---------- 사진 (위키백과 실제 사진) ---------- */
const photoMem = {};
async function wikiPhoto(title) {
  if (!title) return null;
  if (photoMem[title] !== undefined) return photoMem[title];
  const c = cache.get('wp.' + title, 30 * 864e5);
  if (c) return (photoMem[title] = c);
  try {
    const res = await fetch('https://ja.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title.replace(/ /g, '_')));
    if (!res.ok) throw 0;
    const j = await res.json();
    const src = (j.thumbnail && j.thumbnail.source) || (j.originalimage && j.originalimage.source);
    const v = src ? { src: src.replace(/\/(\d+)px-/, '/800px-'), page: j.content_urls && j.content_urls.mobile && j.content_urls.mobile.page, title: j.title } : { src: null };
    cache.set('wp.' + title, v);
    return (photoMem[title] = v);
  } catch (e) { return (photoMem[title] = null); }
}
function hydratePhotos(root) {
  root.querySelectorAll('img[data-wiki]').forEach(async img => {
    const p = await wikiPhoto(img.dataset.wiki);
    if (p && p.src) { img.src = p.src; img.hidden = false; const cr = img.nextElementSibling; if (cr && cr.classList.contains('cr')) cr.innerHTML = '사진: 위키백과 「' + esc(p.title) + '」' + (p.page && /^https:\/\//.test(p.page) ? ' · <a href="' + esc(p.page) + '" target="_blank" rel="noopener">출처</a>' : ''); }
    else { const cr = img.nextElementSibling; if (cr && cr.classList.contains('cr')) cr.remove(); const ph = document.createElement('div'); ph.className = 'ph-none'; ph.textContent = '사진을 불러오지 못했어요. 아래 "구글 지도에서 보기"에서 실제 사진을 볼 수 있어요.'; img.replaceWith(ph); }
  });
}

/* ---------- 지도 파일 (KML) ---------- */
function saveKml() {
  const x = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const pm = (name, desc, lat, lon) => '<Placemark><name>' + x(name) + '</name><description>' + x(desc) + '</description><Point><coordinates>' + lon + ',' + lat + ',0</coordinates></Point></Placemark>';
  let k = '<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>삿포로 여행 2027</name>';
  TRIP.days.forEach((_, i) => { const d = getDay(i), seen = new Set();
    k += '<Folder><name>' + (i + 1) + '일차 ' + x(d.date) + ' ' + x(d.title) + '</name>';
    dayItems(d).forEach(it => { if (it.lat == null) return; const key = it.lat.toFixed(4) + ',' + it.lon.toFixed(4); if (seen.has(key)) return; seen.add(key);
      k += pm(it.time + ' ' + (it.place || it.title), [it.ja, it.sub, it.tel ? '☎ ' + it.tel : ''].filter(Boolean).join(' / '), it.lat, it.lon); });
    k += '</Folder>'; });
  (window.PLACES || []).forEach(g => { k += '<Folder><name>' + x(g.g) + '</name>'; g.items.forEach(p => { if (p.lat == null) return; k += pm(p.title, [(window.JA || {})[p.id], p.sub, p.tel ? '☎ ' + p.tel : ''].filter(Boolean).join(' / '), p.lat, p.lon); }); k += '</Folder>'; });
  k += '</Document></kml>';
  const blob = new Blob([k], { type: 'application/vnd.google-earth.kml+xml' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'sapporo-trip.kml'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  toast('지도 파일을 저장했어요');
}

/* ---------- 지도 (Leaflet + OpenStreetMap) ---------- */
let leafletP = null;
function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  if (!leafletP) leafletP = new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
    s.onload = () => ok(window.L); s.onerror = no; document.head.appendChild(s);
  });
  return leafletP;
}
function makeMap(el, pts, line) {
  return loadLeaflet().then(L => {
    const m = L.map(el, { zoomControl: true, attributionControl: true });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m);
    const ll = pts.map(p => [p.lat, p.lon]);
    pts.forEach((p, i) => {
      const icon = L.divIcon({ className: '', html: '<div class="num' + (p.id && S.photos && S.photos[p.id] ? ' hasph' : '') + '" style="background:' + (p.c || '#00965a') + '">' + (p.n || i + 1) + '</div>', iconSize: [26, 26], iconAnchor: [13, 13] });
      const mk = L.marker([p.lat, p.lon], { icon }).addTo(m);
      const ph = p.id && S.photos && S.photos[p.id];
      if (p.label) mk.bindPopup((ph ? '<img class="popph" src="' + ph + '" alt="">' : '') + esc(p.label) + (p.id ? '<br><button type="button" class="lnk" data-mapdet="1">자세히 보기</button>' : ''));
      if (p.id) mk.on('popupopen', e => { const b = e.popup.getElement().querySelector('[data-mapdet]'); if (b) b.onclick = () => detail(p.id); });
    });
    if (line && ll.length > 1) L.polyline(ll, { color: '#00965a', weight: 4, dashArray: '6 8' }).addTo(m);
    const fit = () => { if (ll.length > 1) m.fitBounds(ll, { padding: [30, 30], maxZoom: 16 }); else if (ll.length) m.setView(ll[0], 15); };
    fit(); setTimeout(() => { m.invalidateSize(); fit(); }, 250);
    return m;
  });
}
const gmap = (lat, lon, q) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q ? q : lat + ',' + lon);
const gdir = (a, b, mode) => 'https://www.google.com/maps/dir/?api=1' + (a ? '&origin=' + a.lat + ',' + a.lon : '') + '&destination=' + b.lat + ',' + b.lon + '&travelmode=' + (mode || 'transit');

/* ---------- 화면: 상단 ---------- */
let cur = 0;
function pickDefaultDay() {
  const t = jstDate(); const i = TRIP.days.findIndex(d => d.date === t);
  if (i >= 0) return i;
  try { const h = location.hash.match(/^#d(\d)$/); if (h) return Math.min(TRIP.days.length - 1, Number(h[1]) - 1); } catch (e) {}
  return 0;
}
function renderTop() {
  const d = jst();
  $('#jstClock').textContent = String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0');
  const days = Math.ceil((new Date(TRIP.start + 'T00:00:00Z') - new Date(jstDate() + 'T00:00:00Z')) / 864e5);
  $('#dday').textContent = days > 0 ? 'D-' + days : days > -5 ? '여행 ' + (1 - days) + '일차' : '다녀왔어요';
  const n = wx.now;
  $('#wxNow').innerHTML = '<span class="lbl">삿포로 지금</span><b>' + (n ? WXI(n.weather_code) + ' ' + Math.round(n.temperature_2m) + '° <small style="font-size:13px;font-weight:500">체감 ' + Math.round(n.apparent_temperature) + '°</small>' : '—') + '</b>';
  $('#route').innerHTML = TRIP.days.map((_, i) => {
    const dy = getDay(i);
    const m = dy.date.slice(5).replace('-', '.').replace(/^0/, '');
    const short = dy.short || dy.title;
    return '<button type="button" class="stop' + (i === cur ? ' on' : '') + (isTripToday(dy) ? ' today' : '') + '" data-day="' + i + '"><i></i><b>' + m + ' ' + dayOf(dy.date) + '</b><span>' + esc(short) + '</span></button>';
  }).join('');
}

/* ---------- 화면: 하루 일정 ---------- */
/* 그날 일정에 맞는 일본어 한 마디 (내가 고른 문장) */
const DAY_PHRASE = {
  d1: ['チェックインお願いします', '체크인 부탁해요', '체크인 오네가이시마스'],
  d2: ['日帰り入浴はできますか', '당일 온천 입욕 되나요?', '히가에리 뉴요쿠와 데키마스카?'],
  d3: ['このバスは白金温泉に行きますか', '이 버스 시로가네 온천 가요?', '코노 바스와 시로가네 온센니 이키마스카?'],
  d4: ['ソリを借りたいです', '썰매 빌리고 싶어요', '소리오 카리타이데스'],
  d5: ['免税の手続きをお願いします', '면세 절차 부탁해요', '멘제이노 테츠즈키오 오네가이시마스']
};
function dayPhraseHtml(day) {
  const p = DAY_PHRASE[day.id]; if (!p) return '';
  return '<div class="dphr"><span class="lbl">오늘의 일본어</span> <button type="button" class="sayb" data-say="' + esc(p[0]) + '">🔊 ' + esc(p[1]) + ' <span class="muted">' + esc(p[2]) + ' (' + esc(p[0]) + ')</span></button></div>';
}
function hotelTaxiSheet() { if (!S.hotel || !placeById(S.hotel)) { toast('가볼곳 탭에서 숙소를 먼저 정해 주세요'); return; } const p = placeById(S.hotel), ja = (window.JA || {})[S.hotel] || p.title; openSheet('<div class="taxi"><p class="muted">일본어 화면이에요. 기사님께 보여 주세요.</p><p class="tj">' + esc(ja) + '</p><p class="tq">このホテルまでお願いします。<br>이 호텔까지 가 주세요.</p><div class="btns"><button type="button" class="btn" data-say="' + esc(ja) + 'までお願いします">🔊 일본어로 읽어 주기</button></div></div>'); }
function render() {
  const day = getDay(cur);
  const w = wxDay(day), nm = TRIP.normals[day.area.key];
  const plan = planOf(day), p = S.plan[day.id] || 'auto';
  let wxHtml;
  if (w && w.hi != null) wxHtml = '<div class="wx"><div class="big">' + WXI(w.code) + ' ' + Math.round(w.hi) + '°/' + Math.round(w.lo) + '°</div><div class="t">' + esc(nm.name) + ' 예보 · ' + (WX[w.code] || '') + '</div><div class="s">강수확률 ' + (w.pop ?? '-') + '% · 적설 ' + w.snow.toFixed(1) + 'cm · 돌풍 ' + w.gust.toFixed(0) + 'm/s' + (w.sunset ? ' · 일몰 ' + w.sunset : '') + '</div>' + wxLinks() + '</div>';
  else wxHtml = '<div class="wx"><div class="big">❄ ' + nm.hi + '°/' + nm.lo + '°</div><div class="t">' + esc(nm.name) + ' 1월 평년 기온</div><div class="s">실제 예보는 여행 16일 전(1월 7일경)부터 자동으로 떠요.</div>' + wxLinks() + '</div>';
  const hrs = (wx.hours[day.area.key + '|' + day.date] || []).filter(x => x.h >= 6 && x.h <= 23 && x.h % 2 === 0);
  if (hrs.length) wxHtml += '<div class="hrs">' + hrs.map(x => '<div><span>' + x.h + '시</span><b>' + WXI(x.code) + '</b><b>' + Math.round(x.t) + '°</b><span>' + (x.pp ?? '-') + '%</span></div>').join('') + '</div>';
  if (day.id === 'd1' || day.id === 'd5') { const g = wx.days['gimhae|' + day.date];
    if (g && g.hi != null) { const gap = w && w.hi != null ? Math.round(g.hi - w.hi) : null;
      wxHtml += '<div class="wx gimhae"><div class="s"><b>김해(부산) ' + (day.id === 'd1' ? '출발' : '도착') + '</b> ' + WXI(g.code) + ' ' + Math.round(g.hi) + '°/' + Math.round(g.lo) + '° · ' + (WX[g.code] || '') + (gap != null && gap >= 5 ? ' · 삿포로보다 낮 기온이 ' + gap + '° 높아요' : '') + (gap != null && gap >= 3 ? '. ' + (day.id === 'd1' ? '패딩은 들고 타서 신치토세 내리기 전에 입기' : '내리기 전에 패딩·내복 정리해서 가볍게') : '') + '</div></div>'; } }
  let alert = '';
  if (!navigator.onLine) alert += '<div class="alert amb">인터넷이 끊겨 있어요. 저장된 일정은 그대로 보이고, 날씨·지도·사진은 연결되면 다시 불러와요.</div>';
  if (w && w.storm) alert += '<div class="alert red"><b>악천후 예보:</b> ' + esc(w.reasons.join(', ')) + '. ' + (plan === 'B' ? 'Plan B 일정으로 바꿔서 보여주고 있어요.' : 'Plan B로 바꿀 수 있어요.') + ' <button type="button" class="lnk" data-indoor="1">실내 대안 장소 보기</button></div>';
  else if (w && w.lo <= -12) alert += '<div class="alert amb">최저 ' + Math.round(w.lo) + '°까지 내려가요. 핫팩, 귀마개, 방한화 꼭 챙기기.</div>';
  if (w && w.hi != null && !w.storm) { const rainy = (wx.hours[day.area.key + '|' + day.date] || []).some(x => ((x.code >= 51 && x.code <= 67) || (x.code >= 80 && x.code <= 82)) && x.t <= 2);
    if (rainy) alert += '<div class="alert amb"><b>빙판 주의:</b> 영하 근처에서 비·진눈깨비 예보라 길이 매끈하게 얼 수 있어요. 미끄럼 방지 신발이나 아이젠, 계단·횡단보도 흰 선 위는 특히 조심.</div>';
    else if (w.hi >= 1 && w.lo <= -2) alert += '<div class="alert amb"><b>빙판 주의:</b> 낮 ' + Math.round(w.hi) + '°로 눈이 녹았다가 밤 ' + Math.round(w.lo) + '°에 다시 얼어요. 해 진 뒤 길이 반들반들해지니 저녁 이동은 보폭 작게, 지하상가 길을 쓰면 편해요.</div>'; }
  const lo = w && w.lo != null ? w.lo : nm.lo;
  const wear = lo <= -12 ? '롱패딩 + 히트텍 2겹 + 기모 바지, 핫팩 여러 개, 귀마개·목도리 필수' : lo <= -7 ? '롱패딩 + 히트텍, 장갑·목도리, 핫팩' : '패딩 + 니트, 장갑. 실내는 더워서 벗기 쉬운 옷';
  const extra = (day.items.some(it => it.type === 'activity') ? ' · 썰매: 방수 바지·여벌 양말' : '') + (day.items.some(it => it.type === 'onsen') ? ' · 온천: 작은 수건' : '');
  alert += '<div class="wear"><b>옷차림</b> ' + esc(wear + extra) + '</div>';
  if (day.bring && day.bring.length) { S.bring = S.bring || {}; alert += '<div class="wear bring"><b>오늘 챙길 것</b> ' + day.bring.map((t, i) => { const k = day.id + i; return '<label class="bk"><input type="checkbox" data-bring="' + k + '"' + (S.bring[k] ? ' checked' : '') + '><span>' + esc(t) + '</span></label>'; }).join('') + '</div>'; }
  const hasAlt = !!(TRIP.planB && TRIP.planB[day.id]);
  const V = (TRIP.variants || {})[day.id]; if (V && V[plan]) alert += '<div class="alert note"><b>' + esc(V[plan].label) + ' 버전.</b> ' + esc(V[plan].why) + '</div>';
  if (plan === 'B' && hasAlt) alert += '<div class="alert red"><b>Plan B 진행 중.</b> ' + esc(TRIP.planB[day.id].why) + '</div>';
  if (day.moved) alert += '<div class="alert amb">원래 ' + (order()[cur] + 1) + '일차 일정을 이 날로 옮겨 왔어요.</div>';
  const copyBtn = '<button type="button" class="btn sm" id="copyDay">이 날 일정 텍스트 복사</button>';
  $('#dayHead').innerHTML = '<div class="date">' + day.date.replace(/-/g, '.') + ' (' + dayOf(day.date) + ') · ' + (cur + 1) + '일차</div><h2>' + esc(day.title) + '</h2>' + wxHtml + alert +
    (hasAlt ? '<div class="planbar"><span class="muted" style="font-size:14px">일정 버전</span><div class="seg" id="planSeg">' + [['auto', '자동'], ['A', 'Plan A'], ['B', 'Plan B']].concat(Object.entries((TRIP.variants || {})[day.id] || {}).map(([k, v]) => [k, v.label])).map(([v, l]) => '<button type="button" data-plan="' + v + '" class="' + (p === v ? 'on' : '') + '">' + l + (v === 'auto' && p === 'auto' ? ' (' + plan + ')' : '') + '</button>').join('') + '</div></div>' : '') +
    (day.note && plan !== 'B' ? '<div class="alert note">' + esc(day.note) + '</div>' : '');
  { const pb = $('#dayHead .planbar'); if (pb) { pb.insertAdjacentHTML('beforeend', '<button type="button" class="btn sm" id="cmpBtn">버전 비교</button>'); $('#cmpBtn').onclick = () => planCompare(day); } }
  const today = isTripToday(day), nowM = jstMin();
  const items = dayItems(day).map(it => resolve(day, it));
  let nowIdx = -1;
  if (today) items.forEach((it, i) => { if (toMin(it.time) <= nowM) nowIdx = i; });
  $('#nowSlot').innerHTML = (TRIP.days.some(d => d.date === jstDate()) ? meetHtml() + queueHtml() + nowCard(day, items) + tomorrowHtml(day) + whatsNewHtml() : whatsNewHtml() + meetHtml() + queueHtml() + nowCard(day, items) + tomorrowHtml(day)); bindQueue();
  { const ok = $('#wnOk'); if (ok) ok.onclick = () => { S.seenNew = WHATS_NEW.v; save(); render(); }; const gd = $('#wnGuide'); if (gd) gd.onclick = () => { S.seenNew = WHATS_NEW.v; save(); document.querySelector('.tabs [data-view="viewInfo"]').click(); setTimeout(() => { const g = document.querySelector('#viewInfo .guide'); if (g) { g.open = true; g.scrollIntoView({ behavior: 'smooth' }); } }, 200); }; }
  $('#nowSlot').querySelectorAll('[data-tmr]').forEach(b => b.onclick = () => { const r = document.querySelector('#route [data-day="' + b.dataset.tmr + '"]'); if (r) { r.click(); scrollTo(0, 0); } });
  const htx = $('#hotelTaxi'); if (htx) htx.onclick = hotelTaxiSheet;
  $('#nowSlot').querySelectorAll('[data-gap]').forEach(b => b.onclick = () => detail(b.dataset.gap));
  const er = $('#endRecap'); if (er) er.onclick = () => printRecap(); const ec = $('#endCard'); if (ec) ec.onclick = recapCard;
  const gc = $('#goCheck'); if (gc) gc.onclick = () => document.querySelector('.tabs [data-view="viewInfo"]').click();
  const rides = items.filter(it => it.ride), rideMin = rides.reduce((a, it) => a + (it.ride.min || 0), 0);
  const ss = w && w.sunset ? w.sunset : '16:40경';
  $('#costSlot').innerHTML = '<div class="brief"><div><span>시작</span><b>' + esc(items[0] ? items[0].time : '-') + '</b></div><div><span>끝</span><b>' + esc(items.length ? items[items.length - 1].time : '-') + '</b></div><div><span>이동</span><b>' + rides.length + '회 · ' + dur(rideMin) + '</b></div><div><span>일몰</span><b>' + esc(ss) + '</b></div><div class="wide"><span>걷기 (추정)</span><b>' + walkEst(items) + '</b></div></div>' + dayCostHtml(day, items) + dayPhraseHtml(day);
  const iss = checkDay(day, items);
  $('#issueSlot').innerHTML = iss.length ? '<details class="issues"><summary>일정 점검: 확인할 것 ' + iss.length + '개</summary><ul>' + iss.map(x => '<li><button type="button" class="lnk" data-open="' + esc(x.id) + '">' + esc(x.time + ' ' + x.title) + '</button> ' + esc(x.msg) + '</li>').join('') + '</ul></details>' : '<p class="okline">일정 점검: 영업시간·막차·이동시간 문제 없음</p>';
  $('#copySlot').innerHTML = copyBtn + '<button type="button" class="btn sm" id="shiftBtn">늦어졌어요: 시간 밀기</button><button type="button" class="btn sm" id="printBtn">전체 일정표 인쇄·PDF</button><button type="button" class="btn sm" id="wallBtn">잠금화면용 일정 이미지</button><button type="button" class="btn sm" id="readBtn">🔊 일정 읽어 주기</button>';
  $('#printBtn').onclick = printPlan;
  $('#wallBtn').onclick = () => wallpaper(day, items, w);
  $('#readBtn').onclick = () => {
    if (!('speechSynthesis' in window)) { toast('이 브라우저는 읽어 주기를 못 해요'); return; }
    if (speechSynthesis.speaking) { speechSynthesis.cancel(); return; }
    const m = jstMin(), today = isTripToday(day), rest = today ? items.filter(it => toMin(it.time) >= m - 30) : items;
    const say = n => n.replace(/[·→()（）「」]/g, ' ').replace(/[ぁ-んァ-ン一-龥]+/g, '').replace(/\s+/g, ' ').trim();
    const t = (today ? '오늘 ' : (TRIP.days.findIndex(x => x.id === day.id) + 1) + '일차, ') + say(day.title) + '. ' + (w && w.hi != null ? '최고 ' + Math.round(w.hi) + '도, 최저 ' + Math.round(w.lo) + '도' + (w.snow >= 1 ? ', 눈 ' + Math.round(w.snow) + '센티' : '') + '. ' : '') +
      (rest.length ? rest.slice(0, 6).map(it => it.time.replace(/^0/, '').replace(':00', '시').replace(/^(\d+):(\d+)$/, '$1시 $2분') + ', ' + say(it.title)).join('. ') + '.' : '오늘 남은 일정은 없어요.');
    try { const u = new SpeechSynthesisUtterance(t); u.lang = 'ko-KR'; u.rate = 1; const v = speechSynthesis.getVoices().find(x => /^ko/i.test(x.lang)); if (v) u.voice = v; speechSynthesis.speak(u); toast('읽는 중이에요. 한 번 더 누르면 멈춰요'); } catch (x) { toast('읽어 주기를 못 했어요'); }
  };
  $('#shiftBtn').onclick = () => shiftForm(day, items);
  renderDiary(day);
  $('#copyDay').onclick = async () => { const t = day.date + ' (' + dayOf(day.date) + ') ' + day.title + '\n' + items.map(it => it.time + ' ' + it.title + (it.place ? ' - ' + it.place : '')).join('\n'); try { await navigator.clipboard.writeText(t); toast('복사했어요'); } catch (e) { toast('복사가 안 되는 브라우저예요'); } };
  $('#timeline').innerHTML = items.map((it, i) => {
    const T = TYPES[it.type] || TYPES.etc;
    const at = today ? nowM : toMin(it.time);
    const os = openState(it.hours, at, day.date);
    const chips = [];
    if (os) chips.push('<span class="chip ' + (os.open ? 'open' : 'closed') + '">' + (today ? '' : '예정 시각 ') + esc(os.txt) + '</span>');
    if (it.ride && it.ride.freq) {
      const nx = nextDeps(it.ride, today ? nowM : toMin(it.time), 1)[0];
      if (nx != null) chips.push('<span class="chip ride">' + (today ? (nx - nowM <= 0 ? '곧 출발 (' + fmt(nx) + '경)' : '다음 약 ' + (nx - nowM) + '분 후') : fmt(nx) + '경 출발') + ' · ' + dur(it.ride.min) + '</span>');
    } else if (it.ride) chips.push('<span class="chip ride">' + dur(it.ride.min) + '</span>');
    { const pv = items[i - 1], MOVE = /train|bus|subway|taxi|flight|walk/; if (pv && pv.lat && it.lat && !MOVE.test(it.type) && !MOVE.test(pv.type)) { const km = distKm(pv.lat, pv.lon, it.lat, it.lon) * 1.3, wm = Math.round(km * 1000 / 75), gap = toMin(it.time) - toMin(pv.time); if (km <= 2.5 && wm >= 5 && wm > gap) chips.push('<span class="chip closed">이동 빠듯 · 걸어서 약 ' + wm + '분</span>'); } }
    if (it.options) chips.push('<span class="chip">후보 ' + it.options.length + '곳</span>');
    if (it.cost) chips.push('<span class="chip cost">💴 2인 ' + yen(it.cost * 2) + '</span>');
    if (it.check) chips.push('<span class="chip chk">출발 전 확인</span>');
    if (it.edited) chips.push('<span class="chip mine">내가 수정</span>');
    if ((S.seat || {})[it.id]) chips.push('<span class="chip ride">🎫 ' + esc(S.seat[it.id]) + '</span>');
    if (S.memo[it.id]) chips.push('<span class="chip">메모</span>');
    const rt = rateAvg(it.id); if (rt) chips.push('<span class="chip star">★ ' + rt + '</span>');
    const ph = S.photos[it.id];
    const cls = ['it', i === nowIdx ? 'now' : '', today && i < nowIdx ? 'done' : '', it.isAlt ? (it.isAlt === 'Plan B' ? 'alt' : 'alt var') : ''].join(' ');
    return '<li class="' + cls + '" style="--c:' + T.c + '" data-id="' + esc(it.id) + '" tabindex="0"><div class="tm">' + esc(it.time) + '</div><div class="rail"><span class="dot"></span></div><div class="bd"><div class="kind">' + esc(T.k) + (it.isAlt ? ' · ' + esc(it.isAlt) : '') + (i === nowIdx ? ' · 지금' : '') + '</div><h3>' + esc(it.title) + '</h3>' + (it.place ? '<div class="sub">' + esc(it.place) + '</div>' : it.sub ? '<div class="sub">' + esc(it.sub) + '</div>' : '') + (chips.length ? '<div class="chips">' + chips.join('') + '</div>' : '') + (ph ? '<img class="thumb" alt="" src="' + esc(ph) + '">' : '') + '</div></li>';
  }).join('');
  const nPast = today ? Math.max(0, nowIdx) : 0;
  if (nPast >= 2) {
    const tl = $('#timeline'); tl.classList.toggle('hidepast', !S.showPast);
    tl.insertAdjacentHTML('afterbegin', '<li class="pastbar"><button type="button" class="btn sm" id="pastTg">' + (S.showPast ? '지난 일정 접기' : '지난 일정 ' + nPast + '개 보기') + '</button></li>');
    $('#pastTg').onclick = e => { e.stopPropagation(); S.showPast = !S.showPast; save(); render(); };
  } else $('#timeline').classList.remove('hidepast');
  if ($('#viewMap').hidden === false) renderMap();
}

/* ---------- 상세 시트 ---------- */
let sheetMap = null;
function openSheet(html, after) {
  $('#sheetBody').innerHTML = html; $('#sheet').hidden = false; $('#scrim').hidden = false;
  $('#sheet').scrollTop = 0; document.body.style.overflow = 'hidden';
  hydratePhotos($('#sheetBody'));
  if ($('#sheetBody').querySelector('.taxi, .docbig, .qrbig')) awake(true, 'sheet');
  if (after) after();
}
function closeSheet() { awake(false, 'sheet'); if (window.__compStop) { window.__compStop(); window.__compStop = null; } $('#sheet').hidden = true; $('#scrim').hidden = true; document.body.style.overflow = ''; if (sheetMap) { sheetMap.remove(); sheetMap = null; } }
function findItem(id) {
  for (let i = 0; i < TRIP.days.length; i++) { const day = getDay(i); const it = dayItems(day).find(x => x.id === id); if (it) return { day, it: resolve(day, it), raw: it }; }
  const p = placeById(id); if (p) return { day: getDay(cur), it: p, raw: p, isPlace: true };
  return null;
}
function detail(id) {
  const f = findItem(id); if (!f) return;
  const { day, it, raw, isPlace } = f; const T = TYPES[it.type] || TYPES.etc;
  const today = isTripToday(day), nowM = jstMin();
  let h = '';
  const ph = S.photos[it.id];
  if (ph) h += '<div class="photo"><img alt="" src="' + esc(ph) + '"><div class="cr">내가 넣은 사진</div></div>';
  else if (it.wiki) h += '<div class="photo"><img alt="" hidden data-wiki="' + esc(it.wiki) + '"><div class="cr">사진 불러오는 중…</div></div>';
  h += '<div class="kind" style="color:' + T.c + ';font-weight:700;font-size:14px">' + esc(day.date.slice(5).replace('-', '/')) + ' ' + esc(it.time) + (it.end ? '~' + esc(it.end) : '') + ' · ' + esc(T.k) + (it.isAlt ? ' · ' + esc(it.isAlt) + (it.isAlt === 'Plan B' ? ' (날씨 대체)' : '') : '') + '</div>';
  h += '<h2>' + esc(it.title) + '</h2>' + (it.sub ? '<p class="sub">' + esc(it.sub) + '</p>' : '');
  if (it.isAlt === 'Plan B') h += '<div class="alert red">날씨 때문에 바뀐 Plan B 일정이에요.</div>'; else if (it.isAlt) h += '<div class="alert note">' + esc(it.isAlt) + ' 버전 일정이에요. 투어 시간은 예약한 투어 일정표가 우선이에요.</div>';
  if (it.desc) h += '<p>' + esc(it.desc) + '</p>';
  const hw = (wx.hours[day.area.key + '|' + day.date] || []).find(x => x.h === Math.floor(toMin(it.time) / 60));
  if (hw || it.cost != null) h += '<div class="chips" style="margin:4px 0 10px">' + (hw ? '<span class="chip ride">' + esc(it.time) + ' 예보 ' + WXI(hw.code) + ' ' + Math.round(hw.t) + '° · 강수 ' + (hw.pp ?? '-') + '%</span>' : '') + (it.cost != null ? '<span class="chip">예상 1인 ' + yen(it.cost) + ' · 2인 약 ' + won(it.cost * 2 * rate) + '</span>' : '') + '</div>';
  if (raw.options && !it.isAlt) {
    const ci = S.choice[raw.id] ?? 0;
    h += '<div class="box"><h4>가게 고르기</h4>' + raw.options.map((o, i) => '<button type="button" class="opt' + (i === ci ? ' on' : '') + '" data-opt="' + i + '" data-id="' + esc(raw.id) + '"><b>' + esc(o.name) + '</b><span>' + esc(o.note || '') + (o.hours ? ' · ' + esc(o.hours.o + '~' + o.hours.c) : '') + '</span></button>').join('') + '</div>';
  }
  const os = openState(it.hours, today ? nowM : toMin(it.time), day.date);
  if (it.hours) h += '<div class="box"><h4>영업 시간</h4><dl class="kv"><dt>운영</dt><dd>' + esc(it.hours.o + ' ~ ' + it.hours.c) + (it.hours.note ? ' (' + esc(it.hours.note) + ')' : '') + '</dd><dt>' + (today ? '지금' : '예정 시각') + '</dt><dd class="' + (os && os.open ? 'ok' : 'no') + '">' + esc(os ? os.txt : '') + '</dd></dl>' + (it.check ? '<p class="muted" style="font-size:13px;margin:6px 0 0">2025~26 시즌 기준이거나 추정치예요. 출발 전에 구글 지도에서 최신 영업시간을 확인하세요.</p>' : '') + '</div>';
  if (it.ride) {
    const r = it.ride;
    const base = today ? nowM : toMin(it.time);
    const deps = nextDeps(r, base, 4);
    h += '<div class="box"><h4>' + esc(r.line || '이동') + '</h4><dl class="kv"><dt>구간</dt><dd>' + esc(r.from.name) + ' → ' + esc(r.to.name) + '</dd><dt>소요</dt><dd>약 ' + dur(r.min) + (deps[0] != null ? ' · ' + fmt(deps[0] + r.min) + '경 도착' : '') + '</dd>' + (r.fare ? '<dt>요금</dt><dd>' + esc(r.fare) + '</dd>' : '') + (r.platform ? '<dt>타는 곳</dt><dd>' + esc(r.platform) + '</dd>' : '') + (r.freq ? '<dt>간격</dt><dd>약 ' + r.freq + '분마다 · ' + esc(r.first) + '~' + esc(r.last) + '</dd>' : '') + '</dl>';
    if (deps.length) h += '<div class="deps">' + deps.map((t, i) => '<div class="dep' + (i === 0 ? ' first' : '') + '"><b>' + fmt(t) + '</b>' + (today ? ' · ' + (t - nowM) + '분 후' : '') + '</div>').join('') + '</div><p class="muted" style="font-size:13px;margin:0">시간표 간격으로 계산한 추정 시각이에요. JR 홋카이도는 실시간 도착 정보를 공개 API로 주지 않아서, 실제 시각과 지연은 역 전광판과 공식 운행정보로 확인하세요.</p>';
    h += '<div class="btns">' + (r.official && TRIP.links[r.official] ? '<a class="btn pri" href="' + esc(TRIP.links[r.official]) + '" target="_blank" rel="noopener">JR 공식 운행정보 (지연·운휴)</a>' : '') + '<a class="btn" href="' + esc(gdir(r.from, r.to, r.mode === 'walk' ? 'walking' : 'transit')) + '" target="_blank" rel="noopener">구글 지도 길찾기 (실제 시각표)</a></div>';
    h += '<div class="mini" id="miniMap"></div></div>';
  }
  if (it.tips && it.tips.length) h += '<div class="box"><h4>꿀팁</h4><ul class="tips">' + it.tips.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></div>';
  if (['food', 'dessert'].includes(it.type) && !isPlace) { const dt = new Date(day.date + 'T00:00:00'), md = (dt.getMonth() + 1) + '月' + dt.getDate() + '日', tm = (it.time || '19:00').replace(':', '時').replace('時00', '時') + (/時$/.test((it.time || '').replace(':', '時').replace('時00', '時')) ? '' : '分'), shop = it.ja || it.place || it.title;
    const front = 'すみません。' + md + ' ' + tm + 'に、2名で「' + shop + '」を予約したいのですが、お電話をお願いできますか?';
    const call = 'もしもし、予約をお願いしたいです。' + md + '、' + tm + '、2名です。名前は＿＿＿です。電話番号は＿＿＿です。';
    h += '<details class="box rsv"><summary><b>예약 도움 (일본어)</b> <span class="muted">호텔 프런트에 부탁하거나 직접 전화</span></summary><p class="muted" style="margin:8px 0 4px">① 호텔 프런트에 보여 주기 (대신 전화해 달라는 부탁)</p><p class="ja">' + esc(front) + '</p><p class="muted" style="margin:8px 0 4px">② 직접 전화할 때 (＿＿＿에 이름·번호 넣어 말하기)</p><p class="ja">' + esc(call) + '</p><div class="btns"><button type="button" class="btn sm" data-say="' + esc(call.replace(/＿＿＿/g, '')) + '">🔊 들어 보기</button></div><p class="muted" style="margin:6px 0 0">인기 가게는 전화 예약을 안 받거나 줄 서기만 되는 곳도 있어요.</p></details>'; }
  if (it.tel) h += '<div class="btns"><a class="btn" href="tel:' + esc(it.tel.replace(/[^\d+]/g, '')) + '">가게에 전화 ' + esc(it.tel) + '</a></div>';
  const txh = S.hotel && placeById(S.hotel);
  if (it.lat && txh && txh.lat && txh.id !== it.id && inSapporo(it) && inSapporo(txh)) { const km = distKm(txh.lat, txh.lon, it.lat, it.lon) * 1.3; if (km >= 0.5) { const f = taxiYen(km); h += '<div class="box taxie"><h4>숙소에서 택시로 가면</h4><p style="margin:0">약 ' + km.toFixed(1) + 'km · <b>' + yen(f) + '</b> <span class="muted">(겨울 할증 붙으면 ' + yen(Math.round(f * 1.2 / 10) * 10) + ')</span></p><p class="muted" style="margin:6px 0 0;font-size:13px">2025.12 개정 요금(첫 1.05km ¥600, 272m마다 ¥100)으로 거리만 계산했어요. 막히거나 신호 대기가 길면 더 나와요. 겨울 할증(2할)은 택시 회사마다 붙이기도 하고 안 붙이기도 해요. 밤 22시~새벽 5시도 2할이고 둘은 겹치지 않아요. 둘이 타면 1인 ' + yen(Math.round(f / 20) * 10) + '쯤.</p></div>'; } }
  if (!it.ride && it.lat) h += '<div class="mini" id="miniMap"></div>';
  if (it.lat) h += '<div class="btns"><a class="btn pri" href="' + esc(gdir(null, it, 'transit')) + '" target="_blank" rel="noopener">여기까지 길찾기</a><a class="btn" href="' + esc(gmap(it.lat, it.lon, it.ja)) + '" target="_blank" rel="noopener">구글 지도에서 보기·사진·리뷰</a>' + (it.ja ? '<button type="button" class="btn" id="taxiBtn">택시·현지인에게 보여주기</button>' : '') + '<button type="button" class="btn" data-compass="' + it.lat + ',' + it.lon + '" data-cname="' + esc(it.place || it.title) + '">방향 화살표</button><button type="button" class="btn" data-shpl="' + esc(it.id) + '">이 장소 보내기</button></div>';
  if (/food|dessert|sight|onsen|activity|shop|hotel/.test(it.type) && !isPlace) { S.rate = S.rate || {}; const rr = S.rate[it.id] || {}; h += '<div class="box"><h4>우리 별점</h4>' + [['g', '근민'], ['h', '호원']].map(([k, n]) => '<div class="stars"><span>' + n + '</span>' + [1, 2, 3, 4, 5].map(v => '<button type="button" class="st' + ((rr[k] || 0) >= v ? ' on' : '') + '" data-rate="' + k + v + '" aria-label="' + n + ' ' + v + '점">★</button>').join('') + '</div>').join('') + '</div>'; }
  if (/train|bus|flight/.test(it.type) && !isPlace) { const sv = (S.seat || {})[it.id] || ''; h += '<div class="box"><h4>내 좌석</h4><label class="fld"><span>호차·좌석 (예: 3호차 5A·5B)</span><input id="seatIn" maxlength="40" value="' + esc(sv) + '" placeholder="예약하면 적어 두기"></label><p class="muted" style="margin:6px 0 0">일정 목록과 "지금" 카드에 보여요. 예약 번호 같은 개인 정보는 적지 마세요.</p></div>'; }
  if (!isPlace || /food|dessert|onsen|sight|shop|activity|hotel/.test(it.type)) h += spotJaHtml(it);
  h += '<div class="box"><h4>우리 메모</h4><textarea id="memoTxt" class="fld" style="width:100%;min-height:70px;font:16px/1.4 inherit;font-family:inherit;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink)" placeholder="예약번호, 먹고 싶은 메뉴, 주의할 점…">' + esc(S.memo[it.id] || '') + '</textarea></div>';
  { const mine = (S.exp || []).filter(e => e.iid === it.id), sp = mine.reduce((a, e) => a + e.jpy, 0);
    h += '<div class="box qex"><h4>여기서 쓴 돈' + (sp ? ' <span class="muted">' + yen(sp) + ' · ' + won(sp * rate) + '</span>' : '') + '</h4><form id="qexf" class="qexr"><input id="qx_y" inputmode="numeric" placeholder="엔"' + (it.cost && !sp ? ' value="' + it.cost * 2 + '"' : '') + '><select id="qx_w">' + whoOpts() + '</select><select id="qx_p">' + payOpts(false) + '</select><button class="btn">기록</button></form>' + (it.cost ? '<p class="muted" style="margin:4px 0 0">예상 2인 ' + yen(it.cost * 2) + '. 반반 정산으로 지갑 탭에 들어가요</p>' : '<p class="muted" style="margin:4px 0 0">반반 정산으로 지갑 탭 지출 기록에 들어가요</p>') + '</div>'; }
  if (/^d1a$|^d5h$|^d5d$/.test(it.id)) { const D = S.docs || {}; const ks = it.id === 'd1a' ? ['vjw_g', 'vjw_h'] : ['air']; const have = ks.filter(k => D[k]); h += '<div class="btns">' + (have.length ? have.map(k => '<button type="button" class="btn pri" data-docview="' + k + '">' + esc(DOCS.find(x => x[0] === k)[1]) + ' 열기</button>').join('') : '<span class="muted" style="font-size:14px">지갑 탭 캡처 보관함에 ' + (it.id === 'd1a' ? 'Visit Japan Web QR' : '탑승권') + ' 캡처를 넣어 두면 여기서 바로 열려요.</span>') + '</div>'; }
  if (it.type === 'flight') { const fm = ((it.title || '') + ' ' + (it.sub || '')).match(/\b(ZE|BX)\s?(\d{3,4})\b/);
    if (fm) { const fn = fm[1] + fm[2], icao = { ZE: 'ESR', BX: 'ABL' }[fm[1]] + fm[2];
      h += '<div class="box"><h4>실시간 운항 확인 (' + fn + ')</h4><p class="muted" style="margin:0 0 6px">눈이 많이 오면 신치토세는 지연·결항이 잦아요. 공항 가기 전에 한 번 확인하고, 항공사 앱이나 카카오톡 알림을 켜 두면 바뀐 시각을 바로 받아요.</p><div class="btns"><a class="btn sm" target="_blank" rel="noopener" href="https://www.google.com/search?q=' + fn + '+flight+status">구글 운항 정보</a><a class="btn sm" target="_blank" rel="noopener" href="https://www.flightaware.com/live/flight/' + icao + '">FlightAware</a></div></div>'; } }
  if (['food', 'dessert', 'shop'].includes(it.type)) h += '<div class="box"><h4>메뉴판·가격표 번역</h4><p class="muted" style="margin:0 0 6px">일본어 메뉴판을 사진으로 찍으면 한국어로 바꿔 줘요. 파파고 앱은 \'이미지\' 메뉴에서 바로 카메라로 쓸 수 있어요.</p><div class="btns"><a class="btn" href="https://translate.google.com/?sl=ja&tl=ko&op=images" target="_blank" rel="noopener">구글 번역 (사진)</a><a class="btn" href="https://papago.naver.com/?sk=ja&tk=ko" target="_blank" rel="noopener">파파고</a></div></div>';
  if (['food', 'dessert'].includes(it.type)) { const q = S.queue && S.queue.id === it.id; const ql = S.qlog && S.qlog[it.id];
    h += '<div class="box"><h4>줄 서기 타이머' + (ql != null ? ' <span class="muted">지난번 ' + ql + '분 기다림</span>' : '') + '</h4><p class="muted" style="margin:0 0 6px">줄 서기 시작을 누르면 일정 탭 위에 기다린 시간과 다른 후보가 떠요. 30분이 넘으면 다른 곳을 생각해 보라고 알려 드려요.</p><div class="btns"><button type="button" class="btn" id="qBtn">' + (q ? '줄 서기 멈추기' : '줄 서기 시작') + '</button></div></div>'; }
  if (/onsen|shop|sight|activity/.test(it.type) && !isPlace) { const mm = S.meet && S.meet.id === it.id; h += '<details class="box meetb"' + (mm ? ' open' : '') + '><summary><b>따로 다니다 만나기</b> <span class="muted">남녀 탕·쇼핑할 때</span></summary><div class="row2" style="margin-top:8px"><label class="fld"><span>만날 시각</span><input id="mt_t" type="time" value="' + esc(mm ? S.meet.t : (it.time ? fmt(Math.min(toMin(it.time) + (it.type === 'onsen' ? 90 : 60), 1439)) : '')) + '"></label><label class="fld"><span>만날 곳</span><input id="mt_p" value="' + esc(mm ? S.meet.p : (it.place || it.title).replace(/\s*\(.*\)\s*$/, '').slice(0, 30) + ' 입구') + '"></label></div><div class="btns"><button type="button" class="btn sm pri" id="mtSet">' + (mm ? '약속 바꾸기' : '약속 잡기') + '</button>' + (mm ? '<button type="button" class="btn sm" id="mtDel">약속 지우기</button>' : '') + '</div></details>'; }
  h += '<div class="btns"><button type="button" class="btn" id="shareBtn">이 일정 링크 복사</button></div>';
  h += '<div class="btns">' + (isPlace ? (it.type === 'hotel' ? '<button type="button" class="btn pri" id="hotelBtn">우리 숙소로 정하기</button>' : '') + '<button type="button" class="btn' + (it.type === 'hotel' ? '' : ' pri') + '" id="addPlBtn">일정에 추가</button>' : '<button type="button" class="btn" id="editBtn">일정 수정</button>') + '<label class="btn" style="cursor:pointer">사진 넣기<input type="file" accept="image/*" id="photoIn" hidden></label>' + (ph ? '<button type="button" class="btn" id="photoDel">내 사진 지우기</button>' : '') + '</div>';
  openSheet(h, () => {
    const mm = $('#miniMap');
    if (mm) {
      const pts = it.ride ? [{ lat: it.ride.from.lat, lon: it.ride.from.lon, n: '출', label: it.ride.from.name }, { lat: it.ride.to.lat, lon: it.ride.to.lon, n: '도', label: it.ride.to.name, c: '#d93a2b' }] : [{ lat: it.lat, lon: it.lon, n: '●', label: it.place || it.title }];
      makeMap(mm, pts, !!it.ride).then(m => { sheetMap = m; }).catch(() => { mm.outerHTML = '<p class="nomap">지도를 불러오지 못했어요. 인터넷이 연결되면 다시 열어 주세요.</p>'; });
    }
    $('#sheetBody').querySelectorAll('[data-rate]').forEach(b => b.onclick = () => { const k = b.dataset.rate[0], v = Number(b.dataset.rate.slice(1)); S.rate = S.rate || {}; const r = S.rate[it.id] = S.rate[it.id] || {}; if (r[k] === v) delete r[k]; else r[k] = v; if (!r.g && !r.h) delete S.rate[it.id]; save(); render(); detail(it.id); });
    const qf = $('#qexf'); if (qf) qf.addEventListener('submit', ev => { ev.preventDefault(); const v = Number($('#qx_y').value.replace(/[^\d]/g, '')); if (!v) { toast('금액을 넣어 주세요'); return; }
      const cat = { food: '식비', dessert: '디저트·간식', shop: '쇼핑', train: '교통', bus: '교통', subway: '교통', tram: '교통', taxi: '교통', flight: '교통', sight: '입장료·체험', activity: '입장료·체험', onsen: '입장료·체험', hotel: '숙소' }[it.type] || '기타';
      (S.exp = S.exp || []).push({ id: Date.now().toString(36), d: jstDate(), jpy: v, cat, t: it.title.slice(0, 40), who: (S.lastWho = $('#qx_w').value), split: true, iid: it.id, pay: (S.lastPay = $('#qx_p').value) }); save(); toast(yen(v) + ' 기록했어요 (' + cat + ')'); detail(it.id); });
    const ms = $('#mtSet'); if (ms) ms.onclick = () => { const t = $('#mt_t').value, pl = $('#mt_p').value.trim(); if (!t) { toast('만날 시각을 넣어 주세요'); return; } S.meet = { id: it.id, t, p: pl || it.title, d: jstDate() }; save(); closeSheet(); render(); toast(t + ' ' + (pl || '') + '에서 만나요'); };
    const md = $('#mtDel'); if (md) md.onclick = () => { delete S.meet; save(); closeSheet(); render(); };
    const qb = $('#qBtn'); if (qb) qb.onclick = () => { if (S.queue && S.queue.id === it.id) delete S.queue; else S.queue = { id: it.id, t: Date.now(), name: it.place || it.title }; save(); closeSheet(); render(); toast(S.queue ? '타이머 시작! 일정 탭 위에서 볼 수 있어요' : '타이머를 껐어요'); };
    const si = $('#seatIn'); if (si) si.addEventListener('change', () => { S.seat = S.seat || {}; const v = si.value.trim().slice(0, 40); if (v) S.seat[it.id] = v; else delete S.seat[it.id]; save(); render(); toast(v ? '좌석을 적어 뒀어요' : '좌석을 지웠어요'); });
    const mt = $('#memoTxt'); mt.addEventListener('change', () => { if (mt.value.trim()) S.memo[it.id] = mt.value; else delete S.memo[it.id]; save(); render(); });
    $('#shareBtn').onclick = async () => { const u = location.origin + location.pathname + '#i=' + it.id; try { await navigator.clipboard.writeText(it.title + ' ' + u); toast('링크를 복사했어요. 카톡에 붙여넣기 하세요'); } catch (e) { toast(u); } };
    const tx = $('#taxiBtn'); if (tx) tx.onclick = () => openSheet('<div class="taxi"><p class="muted">일본어 화면이에요. 기사님께 보여 주세요.</p><p class="tj">' + esc(it.ja) + '</p><p class="tq">ここへ行ってください。<br>여기로 가 주세요.</p><div class="btns"><button type="button" class="btn" id="taxiSay" data-say="' + esc(it.ja) + 'へ行ってください">🔊 일본어로 읽어 주기</button><button type="button" class="btn" id="taxiAsk">길 묻기로 바꾸기</button></div><p class="muted">' + esc(it.title) + (it.lat ? ' · ' + it.lat.toFixed(4) + ', ' + it.lon.toFixed(4) : '') + '</p><div class="btns"><button type="button" class="btn" id="taxiBack">돌아가기</button></div></div>', () => { $('#taxiBack').onclick = () => detail(it.id);
      let ask = false; $('#taxiAsk').onclick = () => { ask = !ask; const q = $('.taxi .tq'), sb = $('#taxiSay');
        q.innerHTML = ask ? 'ここに行きたいです。<br>どう行けばいいですか？<br>歩いて行けますか？<br><span style="font-size:.7em">여기 가고 싶어요. 어떻게 가요? 걸어서 갈 수 있어요?</span>' : 'ここへ行ってください。<br>여기로 가 주세요.';
        sb.dataset.say = ask ? it.ja + 'に行きたいです。どう行けばいいですか' : it.ja + 'へ行ってください';
        $('.taxi > p.muted').textContent = ask ? '일본어 화면이에요. 길 가는 분이나 역무원께 보여 주세요.' : '일본어 화면이에요. 기사님께 보여 주세요.';
        $('#taxiAsk').textContent = ask ? '택시용으로 바꾸기' : '길 묻기로 바꾸기'; }; });
    const hb = $('#hotelBtn'); if (hb) hb.onclick = () => setHotel(raw);
    if (isPlace) $('#addPlBtn').onclick = () => addPlaceForm(raw.id); else $('#editBtn').onclick = () => editForm(day, raw);
    $('#photoIn').onchange = e => addPhoto(it.id, e.target.files[0]);
    const pd = $('#photoDel'); if (pd) pd.onclick = () => { delete S.photos[it.id]; save(); render(); detail(it.id); };
    $('#sheetBody').querySelectorAll('.opt').forEach(b => b.onclick = () => { S.choice[b.dataset.id] = Number(b.dataset.opt); save(); render(); detail(b.dataset.id); });
  });
}
function addPhoto(id, file) {
  if (!file) return;
  const img = new Image(); const url = URL.createObjectURL(file);
  img.onload = () => {
    const k = Math.min(1, 900 / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    S.photos[id] = c.toDataURL('image/jpeg', 0.72); URL.revokeObjectURL(url);
    if (save()) { render(); detail(id); toast('사진을 넣었어요'); } else delete S.photos[id];
  };
  img.src = url;
}

/* ---------- 수정·추가 ---------- */
function editForm(day, raw) {
  const isNew = !raw;
  const it = raw || { id: 'm' + Date.now().toString(36), time: '12:00', type: 'food', title: '', sub: '', desc: '', mine: true };
  const types = Object.entries(TYPES).map(([k, v]) => '<option value="' + k + '"' + (k === it.type ? ' selected' : '') + '>' + v.k + '</option>').join('');
  openSheet('<h2>' + (isNew ? '일정 추가' : '일정 수정') + '</h2><form id="ef"><div class="row2"><label class="fld"><span>시간</span><input id="f_time" type="time" value="' + esc(it.time) + '" required></label><label class="fld"><span>종류</span><select id="f_type">' + types + '</select></label></div><label class="fld"><span>제목</span><input id="f_title" value="' + esc(it.title) + '" required></label><label class="fld"><span>한 줄 설명</span><input id="f_sub" value="' + esc(it.sub || '') + '"></label><label class="fld"><span>자세한 설명</span><textarea id="f_desc">' + esc(it.desc || '') + '</textarea></label><label class="fld"><span>구글 지도 검색어 또는 좌표 (예: 43.0687,141.3508)</span><input id="f_loc" value="' + esc(it.lat ? it.lat + ',' + it.lon : '') + '"></label><div class="btns"><button class="btn pri" type="submit">저장</button>' + (!isNew ? '<button class="btn" type="button" id="f_reset">기본값으로</button><button class="btn dng" type="button" id="f_del">이 일정 삭제</button>' : '') + '</div></form>', () => {
    $('#ef').addEventListener('submit', e => {
      e.preventDefault();
      const patch = { time: $('#f_time').value, type: $('#f_type').value, title: $('#f_title').value.trim(), sub: $('#f_sub').value.trim(), desc: $('#f_desc').value.trim() };
      const m = $('#f_loc').value.match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
      if (m) { patch.lat = Number(m[1]); patch.lon = Number(m[2]); } else if ($('#f_loc').value.trim()) patch.place = $('#f_loc').value.trim();
      if (it.mine) { const arr = S.added[day.id] = S.added[day.id] || []; const i = arr.findIndex(x => x.id === it.id); const v = Object.assign({}, it, patch, { mine: true }); if (i >= 0) arr[i] = v; else arr.push(v); }
      else S.edits[it.id] = patch;
      save(); render(); closeSheet(); toast('저장했어요');
    });
    const r = $('#f_reset'); if (r) r.onclick = () => { delete S.edits[it.id]; save(); render(); closeSheet(); toast('기본 일정으로 되돌렸어요'); };
    const d = $('#f_del'); if (d) d.onclick = () => {
      if (d.dataset.sure !== '1') { d.dataset.sure = '1'; d.textContent = '한 번 더 누르면 삭제'; return; }
      if (it.mine) S.added[day.id] = (S.added[day.id] || []).filter(x => x.id !== it.id); else S.deleted[it.id] = 1;
      save(); render(); closeSheet(); toast('삭제했어요. 정보·설정에서 되살릴 수 있어요');
    };
  });
}

/* ---------- 지도 탭 ---------- */
let bigMap = null;
let mapMode = 'day', meMarker = null, meWatch = null;
const DAYC = ['#d93a2b', '#1e88c8', '#7a52c7', '#0f8f8f', '#e0762b'];
function renderMap() {
  const day = getDay(cur);
  $('#mapModes').innerHTML = '<div class="seg"><button type="button" data-mm="day" class="' + (mapMode === 'day' ? 'on' : '') + '">' + (cur + 1) + '일차</button><button type="button" data-mm="all" class="' + (mapMode === 'all' ? 'on' : '') + '">여행 전체</button><button type="button" data-mm="fav" class="' + (mapMode === 'fav' ? 'on' : '') + '">가볼곳</button></div><button type="button" class="btn sm" id="meBtn">' + (meWatch != null ? '내 위치 끄기' : '내 위치') + '</button>';
  let pts, line = true;
  if (mapMode === 'all') {
    $('#mapTitle').textContent = '여행 전체 · 날짜별 색';
    pts = []; TRIP.days.forEach((_, i) => { const d = getDay(i); dayItems(d).filter(it => it.lat).forEach(it => pts.push({ id: it.id, lat: it.lat, lon: it.lon, n: i + 1, label: (i + 1) + '일차 ' + it.time + ' ' + it.title, c: DAYC[i] })); });
    line = false;
  } else if (mapMode === 'fav') {
    $('#mapTitle').textContent = '가볼 만한 곳 (♥ 찜한 곳은 빨간색)';
    pts = []; (window.PLACES || []).forEach(g => g.items.forEach(p => pts.push({ id: p.id, lat: p.lat, lon: p.lon, n: S.fav && S.fav[p.id] ? '♥' : '·', label: p.title + ' · ' + (p.sub || ''), c: S.fav && S.fav[p.id] ? '#d93a2b' : '#5f6f68' })));
    line = false;
  } else {
    $('#mapTitle').textContent = (cur + 1) + '일차 · ' + day.title;
    pts = dayItems(day).filter(it => it.lat).map((it, i) => ({ id: it.id, lat: it.lat, lon: it.lon, n: i + 1, label: it.time + ' ' + it.title, c: (TYPES[it.type] || TYPES.etc).c }));
  }
  if (bigMap) { bigMap.remove(); bigMap = null; meMarker = null; }
  const el = $('#bigMap'); el.innerHTML = '';
  makeMap(el, pts, line).then(m => { bigMap = m; $('#bigMapOff').hidden = true; if (meLast) showMe(meLast); }).catch(() => { $('#bigMapOff').hidden = false; });
  $('#meBtn').onclick = toggleMe;
  $('#mapModes').querySelectorAll('[data-mm]').forEach(b => b.onclick = () => { mapMode = b.dataset.mm; renderMap(); });
}
let meLast = null;
function showMe(c) {
  meLast = c;
  // 가장 가까운 오늘 일정
  const day = getDay(cur); let best = null;
  dayItems(day).filter(it => it.lat).forEach(it => { const d = distKm(c.latitude, c.longitude, it.lat, it.lon); if (!best || d < best.d) best = { d, it }; });
  if (bigMap && window.L) { const ll = [c.latitude, c.longitude]; if (!meMarker) meMarker = L.circleMarker(ll, { radius: 9, color: '#fff', weight: 3, fillColor: '#1e6bff', fillOpacity: 1 }).addTo(bigMap).bindPopup('내 위치'); else meMarker.setLatLng(ll); }
  $('#meInfo').textContent = best ? '가장 가까운 ' + (cur + 1) + '일차 일정: ' + best.it.title + ' · 약 ' + (best.d < 1 ? Math.round(best.d * 1000) + 'm' : best.d.toFixed(1) + 'km') : '';
}
/* 하루 걷는 거리 추정: 도보 이동 + 가까운(1.5km 미만) 장소 사이를 걸었다고 보고 직선거리 x1.3 */
/* 일정 버전 비교 (Plan A / Plan B / 투어 버전) */
function planCompare(day) {
  const keep = S.plan[day.id];
  const keys = ['A'].concat(TRIP.planB && TRIP.planB[day.id] ? ['B'] : [], Object.keys((TRIP.variants || {})[day.id] || {}));
  const V = (TRIP.variants || {})[day.id] || {};
  const cols = keys.map(k => {
    S.plan[day.id] = k; const its = dayItems(day);
    const rides = its.filter(it => it.ride);
    return { k, name: k === 'A' ? 'Plan A' : k === 'B' ? 'Plan B (날씨)' : V[k].label, start: its[0] ? its[0].time : '-', end: its.length ? its[its.length - 1].time : '-', rides: rides.length + '회 · ' + dur(rides.reduce((a, it) => a + (it.ride.min || 0), 0)), cost: its.reduce((a, it) => a + (it.cost || 0), 0) * 2, walk: walkEst(its), issues: checkDay(day, its).length, sights: its.filter(it => /sight|activity|onsen/.test(it.type)).map(it => it.title.replace(/^[^:]*:\s*/, '')) };
  });
  if (keep == null) delete S.plan[day.id]; else S.plan[day.id] = keep;
  const cheap = Math.min(...cols.map(c => c.cost)), cur = planOf(day);
  openSheet('<h2>버전 비교</h2><p class="muted">' + esc(day.title) + ' · 예상 경비는 2인, 쇼핑 제외. 투어 요금은 예약 사이트 기준 추정.</p>' + cols.map(c => '<div class="box cmpc' + (c.k === cur ? ' cur' : '') + '"><h4>' + esc(c.name) + (c.k === cur ? ' <span class="chip">지금 보는 버전</span>' : '') + '</h4><dl class="kv"><dt>시간</dt><dd>' + esc(c.start) + ' ~ ' + esc(c.end) + '</dd><dt>이동</dt><dd>' + esc(c.rides) + '</dd><dt>예상 경비</dt><dd>' + yen(c.cost) + (c.cost === cheap && cols.length > 1 ? ' <b class="ok">가장 저렴</b>' : '') + '</dd><dt>걷기</dt><dd>' + esc(c.walk) + '</dd><dt>일정 점검</dt><dd>' + (c.issues ? '<span class="no">확인할 것 ' + c.issues + '건</span>' : '<span class="ok">문제 없음</span>') + '</dd><dt>보는 곳</dt><dd>' + esc(c.sights.join(', ') || '-') + '</dd></dl>' + (c.k === cur ? '' : '<div class="btns"><button type="button" class="btn sm" data-cmpset="' + c.k + '">이 버전으로 보기</button></div>') + '</div>').join(''), () => {
    $('#sheetBody').querySelectorAll('[data-cmpset]').forEach(b => b.onclick = () => { S.plan[day.id] = b.dataset.cmpset; save(); closeSheet(); render(); });
  });
}
function walkEst(items) {
  let km = 0, prev = null;
  items.forEach(it => {
    if (it.ride && it.ride.mode === 'walk') km += (it.ride.min || 0) * 0.07;
    else if (!it.ride && prev && it.lat && prev.lat && it.type !== 'flight') { const d = distKm(prev.lat, prev.lon, it.lat, it.lon); if (d < 1.5) km += d * 1.3; }
    if (it.lat) prev = it;
  });
  km += items.filter(it => /sight|shop|activity/.test(it.type)).length * 0.8;
  const steps = Math.round(km * 1400 / 500) * 500;
  return km.toFixed(1) + 'km · 약 ' + steps.toLocaleString() + '보';
}
function taxiYen(km) { const m = km * 1000; return m <= 1050 ? 600 : 600 + Math.ceil((m - 1050) / 272) * 100; }
function inSapporo(p) { return p.lat > 42.95 && p.lat < 43.2 && p.lon > 141.2 && p.lon < 141.5; }
function distKm(a, b, c, d) { const R = 6371, r = Math.PI / 180; const x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); }
function toggleMe() {
  if (meWatch != null) { navigator.geolocation.clearWatch(meWatch); meWatch = null; meLast = null; if (meMarker) { meMarker.remove(); meMarker = null; } $('#meInfo').textContent = ''; renderMap(); return; }
  if (!navigator.geolocation) { toast('이 브라우저는 위치를 지원하지 않아요'); return; }
  meWatch = navigator.geolocation.watchPosition(p => { showMe(p.coords); if (bigMap && meMarker && !meMarker._moved) { bigMap.setView([p.coords.latitude, p.coords.longitude], 15); meMarker._moved = 1; } }, () => { toast('위치 권한이 필요해요'); meWatch = null; renderMap(); }, { enableHighAccuracy: true, maximumAge: 10000 });
  renderMap();
}

/* ---------- 정보·설정 탭 ---------- */
/* 커플 빙고 (3x3) */
const BINGO = ['눈사람 만들기', '징기스칸 먹기', '청의호수 라이트업 커플 셀카', '펭귄 산책 보기', '온천 다녀오기', '썰매 타기', '모이와산 야경', '편의점 디저트 3개 먹기', '일본어로 주문해 보기'];
const BINGO_LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
function bingoHtml() {
  const B = S.bingo || {}, n = BINGO_LINES.filter(l => l.every(i => B[i])).length, got = Object.keys(B).length;
  return '<h3>커플 빙고</h3><p class="muted" style="margin-top:0">여행하면서 해 본 칸을 눌러 채워요. 지금 ' + got + '/9칸 · <b>' + n + '줄 빙고</b>' + (got === 9 ? ' 🎉 올 클리어!' : '') + '</p><div class="bingo">' + BINGO.map((t, i) => '<button type="button" class="bg' + (B[i] ? ' on' : '') + '" data-bingo="' + i + '" aria-pressed="' + !!B[i] + '">' + esc(t) + '</button>').join('') + '</div>';
}
document.addEventListener('click', e => { const b = e.target.closest('[data-bingo]'); if (!b) return; S.bingo = S.bingo || {}; const i = b.dataset.bingo; const before = BINGO_LINES.filter(l => l.every(k => S.bingo[k])).length; if (S.bingo[i]) delete S.bingo[i]; else S.bingo[i] = 1; save(); const y = window.scrollY; renderInfo(); window.scrollTo(0, y); const after = BINGO_LINES.filter(l => l.every(k => S.bingo[k])).length; if (after > before) toast('빙고! ' + after + '줄 완성'); });
function wxLinks() { return '<div class="wxl"><a href="' + esc(TRIP.links.jma) + '" target="_blank" rel="noopener">일본 기상청 예보</a><a href="https://www.jma.go.jp/bosai/nowc/" target="_blank" rel="noopener">눈·비 레이더</a><a href="https://www.jma.go.jp/bosai/snow/" target="_blank" rel="noopener">쌓인 눈·내릴 눈</a><a href="https://www.jma.go.jp/bosai/warning/#area_type=offices&amp;area_code=016000" target="_blank" rel="noopener">경보·주의보 (삿포로)</a><a href="https://www.jma.go.jp/bosai/warning/#area_type=offices&amp;area_code=012000" target="_blank" rel="noopener">경보·주의보 (아사히카와·비에이)</a></div>'; }
/* 화면 설정: 테마, 글자 크기 */
/* 화면 안 꺼지게 (Wake Lock). 설정에서 켜거나, QR·일본어 카드를 띄운 동안 자동 */
let wakeL = null; const wakeWhy = new Set();
async function awake(on, why) {
  if (on) wakeWhy.add(why); else wakeWhy.delete(why);
  if (!('wakeLock' in navigator)) return;
  try { if (wakeWhy.size && !wakeL) { wakeL = await navigator.wakeLock.request('screen'); wakeL.addEventListener('release', () => { wakeL = null; }); }
    else if (!wakeWhy.size && wakeL) { const l = wakeL; wakeL = null; await l.release(); } } catch (e) { wakeL = null; }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && wakeWhy.size && !wakeL) { const w = [...wakeWhy]; wakeWhy.clear(); w.forEach(x => awake(true, x)); } });
function applyUi() { const u = S.ui || {}; const r = document.documentElement; if (u.theme) r.dataset.theme = u.theme; else delete r.dataset.theme; r.classList.toggle('big', !!u.big); awake(!!u.awake, 'ui'); }
applyUi();
function uiHtml() { const u = S.ui || {}; const seg = (k, opts) => '<div class="seg">' + opts.map(([v, t]) => '<button type="button" data-ui="' + k + ':' + v + '" class="' + (String(u[k] || '') === v ? 'on' : '') + '">' + t + '</button>').join('') + '</div>'; return '<h3>화면 설정</h3><div class="uiset"><span>화면 밝기</span>' + seg('theme', [['', '휴대폰 설정 따라'], ['light', '밝게'], ['dark', '어둡게']]) + '<span>글자 크기</span>' + seg('big', [['', '보통'], ['1', '크게']]) + '<span>화면 안 꺼지게</span>' + seg('awake', [['', '끄기'], ['1', '켜기']]) + '</div><p class="muted" style="margin:4px 0 0">' + ('wakeLock' in navigator ? '켜면 앱을 보는 동안 화면이 자동으로 꺼지지 않아요(배터리를 더 써요). 끄기여도 QR·택시·일본어 카드를 띄운 동안에는 자동으로 안 꺼져요.' : '이 브라우저는 화면 꺼짐 방지를 지원하지 않아요. iOS·안드로이드를 최신 버전으로 올리면 될 수 있어요.') + '</p>'; }
document.addEventListener('click', e => { const b = e.target.closest('[data-ui]'); if (!b) return; const [k, v] = b.dataset.ui.split(':'); S.ui = S.ui || {}; if (v) S.ui[k] = v; else delete S.ui[k]; save(); applyUi(); const y = window.scrollY; renderInfo(); window.scrollTo(0, y); });
/* 못 먹는 음식 카드 (식당에서 보여 주기) */
const FOODNG = [['새우', 'えび'], ['게', 'かに'], ['조개·굴', '貝類'], ['생선 알', '魚卵'], ['날생선(회)', '生魚'], ['돼지고기', '豚肉'], ['소고기', '牛肉'], ['양고기', 'ラム肉'], ['땅콩', 'ピーナッツ'], ['견과류', 'ナッツ類'], ['달걀', '卵'], ['우유·유제품', '乳製品'], ['밀', '小麦'], ['메밀', 'そば'], ['고수', 'パクチー'], ['매운 것', '辛いもの'], ['술(알코올)', 'アルコール']];
function foodHtml() {
  const F = S.foodng || {};
  return '<h3>못 먹는 음식 카드</h3><p class="muted" style="margin-top:0">못 먹는 걸 골라 두면 식당에서 일본어 카드로 보여 줄 수 있어요.</p><div class="pfs">' + FOODNG.map(([k], i) => '<button type="button" class="pfb' + (F[i] ? ' on' : '') + '" data-fng="' + i + '" aria-pressed="' + !!F[i] + '">' + esc(k) + '</button>').join('') + '</div><div class="btns"><button type="button" class="btn pri" id="fngShow"' + (Object.keys(F).length ? '' : ' disabled') + '>식당에 보여 줄 카드 열기</button></div>';
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-fng]'); if (b) { S.foodng = S.foodng || {}; const i = b.dataset.fng; if (S.foodng[i]) delete S.foodng[i]; else S.foodng[i] = 1; save(); const y = window.scrollY; renderInfo(); window.scrollTo(0, y); return; }
  if (e.target.closest('#fngShow')) { const F = S.foodng || {}, list = FOODNG.filter((_, i) => F[i]); const ja = list.map(x => x[1]).join('・'); openSheet('<div class="taxi"><p class="muted">일본어 화면이에요. 주문할 때 보여 주세요.</p><p class="tj" style="font-size:clamp(24px,7vw,34px);word-break:normal;overflow-wrap:anywhere">' + esc(ja) + 'が食べられません。<br>これらが入っていない料理はありますか？</p><p class="muted">' + esc(list.map(x => x[0]).join(', ')) + '를 못 먹어요. 이게 안 들어간 메뉴가 있나요?</p><div class="btns"><button type="button" class="btn sayb" data-say="' + esc(ja) + 'が食べられません。これらが入っていない料理はありますか">🔊 일본어로 읽어 주기</button></div></div>'); }
});
/* 정보 탭 안에서 찾기: h3 단위로 묶어 맞는 묶음만 보여 줌 */
function infoSearch(box, nav) {
  const w = document.createElement('label'); w.className = 'fld isq'; w.innerHTML = '<span>정보 탭에서 찾기</span><input id="infoQ" type="search" placeholder="예: 택시, 면세, 약국, 환불">';
  nav.after(w);
  const groups = []; let cur = null;
  [...box.children].forEach(el => { if (el === nav || el === w) return; if (el.tagName === 'H3' || !cur) { cur = { els: [] }; groups.push(cur); } cur.els.push(el); });
  const msg = document.createElement('p'); msg.className = 'muted'; msg.hidden = true; w.after(msg);
  const inp = w.querySelector('input');
  inp.oninput = () => {
    const q = inp.value.trim().toLowerCase(); let n = 0;
    groups.forEach(g => { const hit = !q || g.els.some(e => e.textContent.toLowerCase().includes(q)); g.els.forEach(e => { e.hidden = !hit; if (hit && q && e.tagName === 'DETAILS' && e.textContent.toLowerCase().includes(q)) e.open = true; }); if (hit && q) n++; });
    nav.hidden = !!q; msg.hidden = !q; msg.textContent = q ? (n ? n + '개 묶음에서 찾았어요' : '찾는 내용이 없어요. 다른 말로 찾아 보세요') : '';
  };
}
/* 바꾼 일정 목록: 원래 일정과 다른 것(수정·추가·삭제)을 날짜별로, 하나씩 되돌리기 */
function rawItem(id) { let hit = null; const walk = o => { if (hit || !o || typeof o !== 'object') return; if (o.id === id && o.title) { hit = o; return; } Object.values(o).forEach(walk); }; walk(TRIP); return hit; }
function dayOfItem(id) { for (let i = 0; i < TRIP.days.length; i++) { const d = TRIP.days[i]; if (JSON.stringify(d).includes('"' + id + '"')) return i; } const p = TRIP.planB || {}; for (const k in p) if (JSON.stringify(p[k]).includes('"' + id + '"')) return TRIP.days.findIndex(d => d.id === k); return -1; }
function changesSheet() {
  const rows = [];
  Object.keys(S.edits || {}).forEach(id => { const o = rawItem(id), e = S.edits[id] || {}; if (!o) return; const ch = [];
    if (e.time && e.time !== o.time) ch.push('시간 ' + o.time + ' → ' + e.time);
    if (e.title && e.title !== o.title) ch.push('이름 → ' + e.title);
    if (e.type && e.type !== o.type) ch.push('종류 변경');
    if ((e.sub != null && e.sub !== (o.sub || '')) || (e.desc != null && e.desc !== (o.desc || ''))) ch.push('설명 변경');
    rows.push({ d: dayOfItem(id), t: e.time || o.time, k: 'edit', id, title: o.title, what: ch.join(' · ') || '세부 변경' }); });
  Object.keys(S.deleted || {}).forEach(id => { const o = rawItem(id); if (o) rows.push({ d: dayOfItem(id), t: o.time, k: 'del', id, title: o.title, what: '삭제함' }); });
  Object.keys(S.added || {}).forEach(did => (S.added[did] || []).forEach(x => rows.push({ d: TRIP.days.findIndex(d => d.id === did), t: x.time, k: 'add', id: x.id, did, title: x.title, what: '직접 추가' })));
  rows.sort((a, b) => a.d - b.d || String(a.t).localeCompare(String(b.t)));
  const lab = { edit: '되돌리기', del: '되살리기', add: '지우기' };
  openSheet('<h2>바꾼 일정 ' + rows.length + '개</h2><p class="muted">원래 일정과 달라진 것만 모았어요. 버튼을 누르면 그 일정만 원래대로 돌아가요. 후보 고르기·Plan 선택·순서 바꾸기는 여기 안 나와요.</p>' +
    (rows.length ? '<ul class="chgl">' + rows.map(r => '<li><div><b>' + (r.d >= 0 ? (r.d + 1) + '일차 ' : '') + esc(r.t || '') + '</b> ' + esc(r.title) + '<br><span class="muted">' + esc(r.what) + '</span></div><button type="button" class="btn sm" data-chg="' + r.k + '|' + esc(r.id) + '|' + esc(r.did || '') + '">' + lab[r.k] + '</button></li>').join('') + '</ul>' : '<p>아직 바꾼 일정이 없어요. 모두 원래 계획 그대로예요.</p>'));
}
document.addEventListener('click', e => { const b = e.target.closest('[data-chg]'); if (!b) return; const [k, id, did] = b.dataset.chg.split('|');
  if (k === 'edit') delete S.edits[id]; else if (k === 'del') delete S.deleted[id]; else if (k === 'add') S.added[did] = (S.added[did] || []).filter(x => x.id !== id);
  save(); render(); renderInfo(); changesSheet(); toast(k === 'add' ? '지웠어요' : '원래대로 돌렸어요'); });
function renderInfo() {
  const del = Object.keys(S.deleted).length, ed = Object.keys(S.edits).length, ad = Object.values(S.added).reduce((a, b) => a + b.length, 0);
  $('#viewInfo').innerHTML = '<div class="info">' + dueHtml() + checklistHtml() + bingoHtml() + talkHtml() + letterHtml() + (window.INFO_HTML || '') + spotJaAllHtml() + foodHtml() + uiHtml() +
    '<h3>내 수정 내용 공유·백업</h3><p>수정한 내용은 이 휴대폰에만 저장돼요. 둘이 같이 쓰려면 "공유 링크 복사"로 링크를 카톡에 보내고, 받은 사람이 링크를 열어 "적용"을 누르면 돼요. 지출 기록은 링크로 서로 합쳐지고(겹치는 건 한 번만), 사진·일기는 링크에 안 들어가서 파일 내보내기로 옮겨요.</p><div class="btns"><button class="btn pri" type="button" id="shareLink">공유 링크 복사</button><button class="btn" type="button" id="qrApp">앱 QR 코드</button><button class="btn" type="button" id="qrShare">내 수정 포함 QR</button></div><p class="muted">지금 수정 ' + ed + '개 · 추가 ' + ad + '개 · 삭제 ' + del + '개 · 사진 ' + Object.keys(S.photos).length + '장</p>' +
    storeHtml() +
    '<div class="btns"><button class="btn pri" type="button" id="expBtn">내보내기 (파일)</button><label class="btn">가져오기<input type="file" accept="application/json,.json" id="impIn" hidden></label><button class="btn" type="button" id="chgBtn">바꾼 일정 보기 (' + (del + ed + ad) + ')</button><button class="btn" type="button" id="undelBtn">삭제한 일정 되살리기</button><button class="btn dng" type="button" id="resetBtn">모두 초기화</button></div>' +
    '<h3>인터넷 약할 때 대비</h3><p>호텔 와이파이에서 한 번 눌러 두면 모든 일정·장소 사진과 지도 프로그램을 미리 받아 둬요. 지도 배경(지도 조각)은 지도 서비스 이용 규칙상 한꺼번에 받지 않고, 한 번 본 곳만 저장돼요.</p><div class="btns"><button class="btn" type="button" id="preBtn">사진 미리 받아두기</button><button class="btn" type="button" id="offChk">준비 상태 확인</button></div><p class="muted" id="preMsg"></p>' +
    passBox() +
    '<h3>다음 일정 알림</h3><p>앱이 열려 있는(화면이 켜져 있거나 백그라운드에 있는) 동안 다음 일정 10분 전에 알림을 보내요. 앱을 완전히 닫아도 알림을 받으려면 아래 캘린더 파일을 쓰세요. 아이폰은 홈 화면에 추가한 앱에서만 알림이 돼요.</p><div class="btns"><button class="btn" type="button" id="notiBtn">' + (S.notify ? '일정 알림 끄기' : '일정 알림 켜기') + '</button></div>' +
    '<h3>지도 앱에 장소 한꺼번에 넣기</h3><p>일정(날짜별)과 가볼곳의 모든 장소를 지도 파일(.kml)로 저장해요. 구글 "내 지도(My Maps)"에서 가져오기 하거나, Organic Maps·MAPS.ME 같은 오프라인 지도 앱에서 열면 인터넷 없이도 위치를 볼 수 있어요.</p><div class="btns"><button class="btn" type="button" id="kmlBtn">지도 파일 저장 (.kml)</button></div>' +
    '<h3>휴대폰 캘린더에 넣기</h3><p>지금 보이는 일정(수정·Plan B·날짜 바꾸기 반영)을 캘린더 파일(.ics)로 저장해요. 열면 아이폰·갤럭시 캘린더에 추가할 수 있고, 각 일정 15분 전에 알림이 와요. 일정을 바꾸면 다시 저장하세요.</p><div class="btns"><button class="btn" type="button" id="icsBtn">캘린더 파일 저장 (.ics)</button></div>' +
    '<h3>날짜 맞바꾸기</h3><p>날씨가 나쁜 날과 좋은 날의 일정을 통째로 바꿀 수 있어요. 첫날·마지막 날은 비행기 때문에 고정이에요.</p><div class="btns">' + [[1, 2], [1, 3], [2, 3]].map(([x, y]) => '<button class="btn" type="button" data-swap="' + x + ',' + y + '">' + (x + 1) + '일차 ↔ ' + (y + 1) + '일차</button>').join('') + '<button class="btn" type="button" data-swap="reset">원래 순서로</button></div><p class="muted">지금 순서: ' + order().map(i => (i + 1) + '일차').join(' → ') + '</p>' +
    '<h3>날씨 자동 변경 테스트</h3><p>Plan B가 있는 날(3일차, 4일차)에 폭설 예보가 온 것처럼 가정해서 화면이 어떻게 바뀌는지 볼 수 있어요.</p><div class="btns">' + TRIP.days.filter(d => TRIP.planB && TRIP.planB[d.id]).map(d => '<button class="btn" type="button" data-force="' + d.id + '">' + (S.plan['force.' + d.id] ? '✓ ' : '') + d.date.slice(5).replace('-', '/') + ' 폭설 가정</button>').join('') + '</div><p class="muted appver">앱 버전 ' + esc(WHATS_NEW.v) + ' <button type="button" class="lnk" id="verChk">최신 버전인지 확인</button></p></div>';
  $('#viewInfo').querySelectorAll('[data-ck]').forEach(c => c.onchange = () => { S.check[c.dataset.ck] = c.checked; if (!c.checked) delete S.check[c.dataset.ck]; save(); renderInfo(); });
  $('#viewInfo').querySelectorAll('[data-ckd]').forEach(d => d.ontoggle = () => { S.open = S.open || {}; if (d.open) S.open[d.dataset.ckd] = 1; else delete S.open[d.dataset.ckd]; save(); });
  $('#verChk').onclick = async () => { if (!navigator.onLine) { toast('인터넷이 연결되면 확인할 수 있어요'); return; } try { const r = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (r) { await r.update(); toast(r.installing || r.waiting ? '새 버전을 받는 중이에요. 잠시 뒤 새로고침 버튼이 떠요' : '지금 최신 버전이에요'); } else { location.reload(); } } catch (e) { toast('확인하지 못했어요. 잠시 뒤 다시'); } };
  $('#qrApp').onclick = () => showQr(location.origin + location.pathname, '앱 주소 QR', '옆 사람 휴대폰 카메라로 찍으면 이 앱이 열려요.');
  $('#qrShare').onclick = async () => { try { showQr(await makeShareLink(), '내 수정 포함 QR', '찍어서 열고 "적용"을 누르면 내가 바꾼 일정이 그대로 옮겨져요. 지출은 합쳐지고, 사진·일기는 안 들어가요.'); } catch (e) { toast('QR을 만들지 못했어요'); } };
  $('#shareLink').onclick = async () => { try { const u = await makeShareLink(); try { await navigator.clipboard.writeText(u); toast('링크를 복사했어요. 카톡에 붙여넣기 하세요'); } catch (e) { openSheet('<h2>공유 링크</h2><p>길게 눌러 복사하세요.</p><textarea class="fld" style="width:100%;min-height:120px" readonly>' + esc(u) + '</textarea>'); } } catch (e) { toast('이 브라우저에서는 링크를 만들 수 없어요. 파일 내보내기를 써 주세요'); } };
  $('#icsBtn').onclick = saveIcs;
  $('#kmlBtn').onclick = saveKml;
  $('#notiBtn').onclick = toggleNotify;
  $('#preBtn').onclick = prefetchAll; $('#offChk').onclick = offlineCheck;
  $('#expBtn').onclick = () => {
    const blob = new Blob([JSON.stringify(S)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'sapporo-backup-' + jstDate() + '.json'; document.body.appendChild(a); a.click(); a.remove();
    S.lastBackup = Date.now(); save(); setTimeout(renderInfo, 300);
  };
  $('#impIn').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { const j = JSON.parse(t); if (!j || typeof j !== 'object' || !j.edits) throw 0; S = Object.assign(S, j); save(); render(); renderInfo(); toast('가져왔어요'); }).catch(() => toast('이 앱에서 내보낸 파일이 아니에요')); };
  $('#chgBtn').onclick = changesSheet;
  $('#undelBtn').onclick = () => { S.deleted = {}; save(); render(); renderInfo(); toast('되살렸어요'); };
  { const box = $('#viewInfo .info'), hs = [...box.querySelectorAll('h3')]; const nav = document.createElement('div'); nav.className = 'toc'; nav.innerHTML = '<b>바로 가기</b>' + hs.map((h, i) => { h.id = 'ih' + i; return '<button type="button" class="tocb" data-toc="ih' + i + '">' + esc((h.firstChild && h.firstChild.textContent || h.textContent).replace(/\s*\(.*\)\s*$/, '').replace(/\s*\d+\/\d+\s*$/, '').trim()) + '</button>'; }).join(''); box.insertBefore(nav, box.firstChild); favStars(box); infoSearch(box, nav); nav.onclick = e => { const b = e.target.closest('[data-toc]'); if (!b) return; const t = document.getElementById(b.dataset.toc), d = t.closest('details'); if (d) d.open = true; t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; }
  $('#resetBtn').onclick = e => { const b = e.currentTarget; if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = '한 번 더 누르면 전부 지워져요'; return; } S = { edits: {}, added: {}, deleted: {}, choice: {}, photos: {}, plan: {}, memo: {}, done: {}, check: {} }; save(); render(); renderInfo(); toast('초기화했어요'); };
  $('#viewInfo').querySelectorAll('[data-swap]').forEach(b => b.onclick = () => {
    if (b.dataset.swap === 'reset') delete S.order; else { const o = order().slice(); const [x, y] = b.dataset.swap.split(',').map(Number); [o[x], o[y]] = [o[y], o[x]]; S.order = o; }
    save(); renderTop(); render(); renderInfo(); toast('일정 순서를 바꿨어요');
  });
  $('#viewInfo').querySelectorAll('[data-force]').forEach(b => b.onclick = () => { const k = 'force.' + b.dataset.force; if (S.plan[k]) delete S.plan[k]; else S.plan[k] = 1; save(); render(); renderInfo(); });
}

/* ---------- 공유 링크 (수정 내용만 압축) ---------- */
const SHARE_KEYS = ['edits', 'added', 'deleted', 'choice', 'plan', 'memo', 'seat', 'order', 'fav', 'check', 'rate', 'bingo', 'gifts'];
let qrLib = null;
function loadQr() {
  if (window.qrcode) return Promise.resolve(window.qrcode);
  if (qrLib) return qrLib;
  qrLib = new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js'; sc.onload = () => window.qrcode ? ok(window.qrcode) : no(); sc.onerror = () => { qrLib = null; no(); }; document.head.appendChild(sc); });
  return qrLib;
}
async function showQr(text, title, help) {
  try {
    const qr = (await loadQr())(0, 'L'); qr.addData(text); qr.make();
    const svg = qr.createSvgTag({ cellSize: 4, margin: 4, scalable: true });
    openSheet('<h2>' + esc(title) + '</h2><p class="muted">' + esc(help) + '</p><div class="qrbox">' + svg + '</div>');
  } catch (e) { toast(navigator.onLine ? 'QR이 너무 길어요. 링크 복사를 써 주세요' : 'QR 만들기는 인터넷이 필요해요'); }
}
async function makeShareLink() {
  const o = {}; SHARE_KEYS.forEach(k => { if (S[k] != null) o[k] = S[k]; });
  if (S.exp && S.exp.length) o.exp = S.exp.map(e => ({ id: e.id, d: e.d, jpy: e.jpy, cat: e.cat, t: e.t, who: e.who, split: e.split, tf: e.tf, pay: e.pay }));
  const bytes = new TextEncoder().encode(JSON.stringify(o));
  const cs = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  const buf = new Uint8Array(await new Response(cs).arrayBuffer());
  let bin = ''; buf.forEach(b => { bin += String.fromCharCode(b); });
  return location.origin + location.pathname + '#s=' + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
async function readShareLink(code) {
  const b64 = code.replace(/-/g, '+').replace(/_/g, '/'); const bin = atob(b64); const buf = Uint8Array.from(bin, c => c.charCodeAt(0));
  const ds = new Blob([buf]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return JSON.parse(await new Response(ds).text());
}
async function checkShareLink() {
  const m = location.hash.match(/^#s=([\w-]+)$/); if (!m) return;
  try {
    const o = await readShareLink(m[1]);
    const n = Object.keys(o.edits || {}).length + Object.values(o.added || {}).reduce((a, b) => a + b.length, 0) + Object.keys(o.deleted || {}).length;
    openSheet('<h2>받은 일정 적용하기</h2><p>상대방이 보낸 일정 수정 내용이에요 (수정·추가·삭제 ' + n + '개, 메모 ' + Object.keys(o.memo || {}).length + '개' + (o.exp ? ', 지출 ' + o.exp.length + '건은 내 기록과 합쳐져요' : '') + ').</p><p class="muted">적용하면 이 휴대폰의 일정 수정·메모·찜·체크리스트가 받은 내용으로 바뀌어요. 사진·일기·지출은 그대로예요.</p><div class="btns"><button class="btn pri" type="button" id="shApply">적용</button><button class="btn" type="button" id="shCancel">취소</button></div>', () => {
      $('#shApply').onclick = () => { SHARE_KEYS.forEach(k => { if (o[k] != null) S[k] = o[k]; else delete S[k]; }); if (o.exp) { const have = new Set((S.exp || []).map(e => e.id)); S.exp = (S.exp || []).concat(o.exp.filter(e => !have.has(e.id))).sort((a, b) => a.id < b.id ? -1 : 1); } save(); try { history.replaceState(null, '', location.pathname); } catch (e) {} closeSheet(); renderTop(); render(); toast('적용했어요'); };
      $('#shCancel').onclick = () => { try { history.replaceState(null, '', location.pathname); } catch (e) {} closeSheet(); };
    });
  } catch (e) { toast('공유 링크를 읽지 못했어요'); }
}

/* ---------- 토스트 ---------- */
let toastT;
function toast(msg) {
  let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.style.cssText = 'position:fixed;left:50%;bottom:calc(80px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:var(--ink);color:var(--bg);padding:10px 16px;border-radius:12px;z-index:2000;font-size:15px;max-width:90vw;text-align:center'; document.body.appendChild(t); }
  t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2400);
}

/* ---------- 여행 기록 (일기·사진) ---------- */
function shrink(file, max, q) {
  return new Promise((ok, no) => { const img = new Image(), url = URL.createObjectURL(file); img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', q)); }; img.onerror = no; img.src = url; });
}
function renderDiary(day) {
  S.diary = S.diary || {}; const d = S.diary[day.id] || { text: '', photos: [] };
  $('#diarySlot').innerHTML = '<div class="box diary"><h4>오늘의 기록</h4><textarea id="diaryTxt" placeholder="오늘 좋았던 것, 맛있었던 것, 다음에 또 오고 싶은 곳…">' + esc(d.text || '') + '</textarea><div class="gal">' + (d.photos || []).map((p, i) => '<button type="button" class="gp" data-gp="' + i + '"><img alt="" src="' + esc(p) + '"></button>').join('') + '<label class="gadd">+ 사진<input type="file" accept="image/*" multiple id="diaryIn" hidden></label></div><p class="muted" style="font-size:13px;margin:6px 0 0">이 휴대폰에만 저장돼요. 사진은 작게 줄여서 저장해요.</p><div class="btns"><button type="button" class="btn sm" id="recapBtn">여행 기록 모아 인쇄·PDF (5일 전체)</button><button type="button" class="btn sm" id="recapFile">여행 기록 파일로 저장 (사진 포함)</button><button type="button" class="btn sm" id="cardBtn">여행 결산 이미지</button><button type="button" class="btn sm" id="collBtn">오늘 사진 콜라주</button></div></div>';
  $('#recapBtn').onclick = () => printRecap(); $('#recapFile').onclick = () => printRecap('file'); $('#cardBtn').onclick = recapCard;
  $('#collBtn').onclick = () => collage(day);
  $('#diaryTxt').onchange = e => { d.text = e.target.value; S.diary[day.id] = d; save(); };
  $('#diaryIn').onchange = async e => {
    for (const f of e.target.files) { try { (d.photos = d.photos || []).push(await shrink(f, 700, 0.65)); } catch (x) {} }
    S.diary[day.id] = d; if (!save()) { d.photos.pop(); S.diary[day.id] = d; save(); } renderDiary(day);
  };
  $('#diarySlot').querySelectorAll('[data-gp]').forEach(b => b.onclick = () => {
    const i = Number(b.dataset.gp);
    openSheet('<div class="photo"><img alt="" src="' + esc(d.photos[i]) + '" style="max-height:70svh;object-fit:contain"></div><div class="btns"><button type="button" class="btn dng" id="gpDel">이 사진 지우기</button></div>', () => { $('#gpDel').onclick = () => { d.photos.splice(i, 1); S.diary[day.id] = d; save(); closeSheet(); renderDiary(day); }; });
  });
}

/* ---------- 인쇄용 일정표 ---------- */
/* 앱이 열려 있을 때 다음 일정 10분 전 알림 */
function notifyTick() {
  if (!S.notify || !('Notification' in window) || Notification.permission !== 'granted') return;
  const i = TRIP.days.findIndex(d => d.date === jstDate()); if (i < 0) return;
  const day = getDay(i), m = jstMin();
  S.notified = S.notified || {};
  dayItems(day).forEach(it => {
    const left = toMin(it.time) - m, key = day.date + it.id;
    if (left > 0 && left <= 10 && !S.notified[key]) {
      S.notified[key] = 1; save();
      const body = it.time + ' ' + (it.place || it.sub || '') + (it.ride && it.ride.line ? ' · ' + it.ride.line : '');
      const opt = { body, tag: key, icon: 'icon.svg', data: { url: location.pathname + '#i=' + it.id } };
      const title = left + '분 뒤: ' + it.title, plain = () => { try { new Notification(title, opt); } catch (e) {} };
      if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(r => r ? r.showNotification(title, opt) : plain()).catch(plain); else plain();
    }
  });
}
async function toggleNotify() {
  if (S.notify) { delete S.notify; save(); renderInfo(); toast('일정 알림을 껐어요'); return; }
  if (!('Notification' in window)) { toast('이 브라우저는 알림을 못 써요. 아이폰은 홈 화면에 추가한 앱에서 돼요'); return; }
  const r = await Notification.requestPermission();
  if (r === 'granted') { S.notify = 1; save(); renderInfo(); toast('일정 10분 전에 알려 드릴게요'); } else toast('알림 권한이 꺼져 있어요');
}
/* JR 삿포로-후라노 에어리어 패스 손익 (현재 일정 기준, 1인) */
const JR_FARE = { d1c: 1230, d3b: 5440, d3i: 680, d3k: 5440, d5c: 1230, o4b: 750, o4i: 750 };
const PASS = { pre: 11000, jp: 12000, days: 4 };
function passBox() {
  const per = TRIP.days.map((_, i) => dayItems(getDay(i)).reduce((a, it) => a + (JR_FARE[it.id] || 0), 0));
  let best = { i: 0, v: -1 };
  for (let i = 0; i + PASS.days <= per.length; i++) { const v = per.slice(i, i + PASS.days).reduce((a, b) => a + b, 0); if (v > best.v) best = { i, v }; }
  const total = per.reduce((a, b) => a + b, 0), gain = best.v - PASS.pre;
  return '<h3>JR 패스 살까? (지금 일정 기준 계산)</h3><div class="box"><p style="margin:0 0 6px"><b>JR 삿포로-후라노 에어리어 패스</b>: 외국 여권 소지자용, 연속 4일, 신치토세공항·삿포로·오타루·아사히카와·비에이·후라노 구간 JR 특급·쾌속·보통 무제한. 한국에서 미리 사면 ¥11,000, 일본 역에서 사면 ¥12,000. 특급은 전석 지정석이라 탈 때마다 지정석을 따로 받아야 해요(무료). 지하철·버스는 안 돼요.</p>' +
    '<div class="tbl"><table><tbody>' + per.map((v, i) => '<tr><td>' + (i + 1) + '일차</td><td style="text-align:right">' + yen(v) + '</td></tr>').join('') + '<tr><td><b>JR 합계 (1인)</b></td><td style="text-align:right"><b>' + yen(total) + '</b></td></tr></tbody></table></div>' +
    '<p style="margin:8px 0 0">' + (best.v > 0 ? (best.i + 1) + '~' + (best.i + PASS.days) + '일차에 쓰면 JR 요금 ' + yen(best.v) + ' → 패스 ' + yen(PASS.pre) + (gain > 0 ? ' · <b class="ok">1인 ' + yen(gain) + ' 이득 (2인 ' + yen(gain * 2) + ')</b>' : ' · <b>패스가 ' + yen(-gain) + ' 더 비싸요</b>') : 'JR 이동이 거의 없어요') + '</p><p class="muted" style="font-size:13px;margin:6px 0 0">일정 버전(버스투어·오타루 등)을 바꾸면 계산도 바뀌어요. 역에서 사면 ¥1,000 더 비싸요. 삿포로역·신치토세공항역 여권 인식 발매기(2026.10.20~)에서도 살 수 있어요. 요금은 2026년 안내 기준.</p></div>';
}
/* 데이터 없이 쓸 준비가 됐는지 점검 */
async function offlineCheck() {
  const m = $('#preMsg'); if (!m) return; m.textContent = '확인 중…';
  const row = (ok, t) => '<li>' + (ok ? '✅ ' : '⚠️ ') + t + '</li>';
  const L = [];
  if (!('caches' in window)) { m.innerHTML = '이 브라우저는 오프라인 저장을 지원하지 않아요. 홈 화면에 추가한 앱으로 열어 주세요.'; return; }
  try {
    const files = ['index.html', 'app.js', 'data.js', 'info.js', 'places.js', 'style.css'];
    const hit = await Promise.all(files.map(f => caches.match(f, { ignoreSearch: true })));
    const nOk = hit.filter(Boolean).length;
    L.push(row(nOk === files.length && !!(navigator.serviceWorker && navigator.serviceWorker.controller), '앱 파일 ' + nOk + '/' + files.length + (navigator.serviceWorker && navigator.serviceWorker.controller ? '' : ' · 오프라인 모드 아직 안 켜짐 (한 번 닫았다 다시 열기)')));
    const media = await caches.open('sapporo-media'), keys = await media.keys();
    const lf = keys.some(k => /leaflet.*\.js/.test(k.url)), tiles = keys.filter(k => /tile\.openstreetmap/.test(k.url)).length, pics = keys.filter(k => /wikimedia/.test(k.url)).length;
    L.push(row(lf, '지도 프로그램 ' + (lf ? '저장됨' : '없음 → 지도 탭을 한 번 열기')));
    L.push(row(tiles > 30, '지도 조각 ' + tiles + '개 (지도에서 본 곳만 저장, 일정 날짜별로 한 번씩 열어 두면 좋아요)'));
    L.push(row(pics > 20, '장소 사진 ' + pics + '장' + (pics > 20 ? '' : ' → "사진 미리 받아두기"')));
  } catch (e) { L.push(row(false, '저장소를 읽지 못했어요')); }
  const fx = (() => { try { const v = JSON.parse(localStorage.getItem('c.fx')); return v && v.t; } catch (e) { return null; } })();
  L.push(row(!!fx, '환율 ' + (fx ? Math.max(0, Math.round((Date.now() - fx) / 36e5)) + '시간 전 값' : '기본값 사용 중')));
  L.push(row(!!S.lastBackup, '백업 ' + (S.lastBackup ? Math.floor((Date.now() - S.lastBackup) / 864e5) + '일 전' : '안 함 → 위 "내보내기"')));
  m.innerHTML = '<ul class="tips" style="margin:6px 0 0">' + L.join('') + '</ul>';
}
async function prefetchAll() {
  const msg = $('#preMsg'), btn = $('#preBtn');
  if (!navigator.onLine) { toast('인터넷이 연결돼 있을 때 눌러 주세요'); return; }
  const set = new Set();
  const add = it => { if (it && it.wiki) set.add(it.wiki); (it && it.options || []).forEach(o => o.wiki && set.add(o.wiki)); };
  TRIP.days.forEach(d => d.items.forEach(add));
  Object.values(TRIP.planB || {}).forEach(b => b.items.forEach(add));
  Object.values(TRIP.variants || {}).forEach(v => Object.values(v).forEach(x => x.items.forEach(add)));
  (window.PLACES || []).forEach(g => g.items.forEach(add));
  const list = [...set]; let done = 0, ok = 0;
  btn.disabled = true;
  try { await loadLeaflet(); } catch (e) {}
  const step = async t => { const p = await wikiPhoto(t); if (p && p.src) { try { await fetch(p.src, { mode: 'no-cors' }); ok++; } catch (e) {} } done++; if (msg) msg.textContent = '받는 중 ' + done + '/' + list.length; };
  for (let i = 0; i < list.length; i += 4) await Promise.all(list.slice(i, i + 4).map(step));
  btn.disabled = false;
  if (msg) msg.textContent = '사진 ' + ok + '장을 저장했어요 (' + jstDate() + ' ' + fmt(jstMin()) + ')';
  toast('미리 받기 끝');
}
function makeIcs() {
  const pad = n => String(n).padStart(2, '0');
  const utc = (date, min) => { const d = new Date(Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10), 0, min) - 9 * 3600e3); return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + 'T' + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + '00Z'; };
  const tx = v => String(v || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
  const fold = l => { const out = []; let cur = ''; for (const ch of l) { if (new TextEncoder().encode(cur + ch).length > 73) { out.push(cur); cur = ' ' + ch; } else cur += ch; } out.push(cur); return out.join('\r\n'); };
  const stamp = utc(jstDate(), jstMin());
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//sapporo-trip//KO', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:' + tx(TRIP.title)];
  TRIP.days.forEach((_, i) => {
    const day = getDay(i), items = dayItems(day);
    items.forEach((it, k) => {
      const st = toMin(it.time), nx = items[k + 1] ? toMin(items[k + 1].time) : st + 60;
      const en = Math.max(st + 15, Math.min(nx, st + (it.ride && it.ride.min ? Math.max(it.ride.min, 15) : 90)));
      const desc = [it.sub, it.place ? '장소: ' + it.place : '', it.ride && it.ride.fare ? '요금: ' + it.ride.fare : '', it.ja ? '일본어: ' + it.ja : '', location.origin + location.pathname + '#i=' + it.id].filter(Boolean).join('\n');
      L.push('BEGIN:VEVENT', 'UID:' + it.id + '-' + day.date + '@sapporo-trip', 'DTSTAMP:' + stamp, 'DTSTART:' + utc(day.date, st), 'DTEND:' + utc(day.date, en), 'SUMMARY:' + tx(it.title), 'DESCRIPTION:' + tx(desc));
      if (it.lat) L.push('GEO:' + it.lat + ';' + it.lon, 'LOCATION:' + tx(it.place || it.ja || it.title));
      if (it.type !== 'flight' || k === 0) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + tx(it.title), 'TRIGGER:-PT15M', 'END:VALARM');
      L.push('END:VEVENT');
    });
  });
  L.push('END:VCALENDAR');
  return L.map(fold).join('\r\n') + '\r\n';
}
function saveIcs() {
  const blob = new Blob([makeIcs()], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'sapporo-trip.ics'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  toast('캘린더 파일을 저장했어요');
}
function rateAvg(id) { const r = (S.rate || {})[id]; if (!r) return ''; const v = [r.g, r.h].filter(Boolean); return v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1).replace('.0', '') : ''; }
function printRecap(mode) {
  S.diary = S.diary || {}; S.photos = S.photos || {}; S.memo = S.memo || {};
  const html = TRIP.days.map((_, i) => {
    const d = getDay(i), its = dayItems(d), di = S.diary[d.id] || {};
    const spent = (S.exp || []).filter(e => e.d === d.date).reduce((a, e) => a + e.jpy, 0);
    const pics = its.filter(it => S.photos[it.id]).map(it => '<figure><img alt="" src="' + esc(S.photos[it.id]) + '"><figcaption>' + esc(it.time + ' ' + it.title) + '</figcaption></figure>').concat((di.photos || []).map(src => '<figure><img alt="" src="' + esc(src) + '"></figure>')).join('');
    const memos = its.filter(it => S.memo[it.id]).map(it => '<li><b>' + esc(it.title) + '</b> ' + esc(S.memo[it.id]) + '</li>').join('');
    return '<section class="pday"><h2>' + (i + 1) + '일차 · ' + esc(d.date.replace(/-/g, '.')) + ' (' + dayOf(d.date) + ') ' + esc(d.title) + '</h2><p class="route">' + its.map(it => esc(it.place || it.title)).join(' → ') + '</p>' + (di.text ? '<p class="diaryp">' + esc(di.text) + '</p>' : '') + (memos ? '<ul>' + memos + '</ul>' : '') + (pics ? '<div class="pgal">' + pics + '</div>' : '') + (spent ? '<p><span>이 날 쓴 돈 ' + yen(spent) + ' (' + won(spent * rate) + ')</span></p>' : '') + '</section>';
  }).join('');
  const rated = []; TRIP.days.forEach((_, i) => dayItems(getDay(i)).forEach(it => { const a = rateAvg(it.id); if (a) rated.push([Number(a), it.title]); }));
  rated.sort((a, b) => b[0] - a[0]);
  const ate = (CHECKS.eat ? CHECKS.eat.items.filter((_, i) => S.check && S.check['eat' + i]) : []);
  let pa = $('#printArea'); if (!pa) { pa = document.createElement('div'); pa.id = 'printArea'; document.body.appendChild(pa); }
  pa.innerHTML = '<h1>' + esc(TRIP.title) + ' 여행 기록 · ' + esc(TRIP.people) + '</h1><p>2027.1.23(토) ~ 1.27(수)</p>' + html + (rated.length ? '<h2>우리 별점 순위</h2><ol>' + rated.slice(0, 10).map(r => '<li>★' + r[0] + ' ' + esc(r[1]) + '</li>').join('') + '</ol>' : '') + (ate.length ? '<h2>먹어 본 것 ' + ate.length + '가지</h2><p>' + ate.map(esc).join(' · ') + '</p>' : '');
  if (mode === 'file') {
    const css = 'body{font:16px/1.6 -apple-system,system-ui,sans-serif;max-width:720px;margin:0 auto;padding:16px;color:#1d2b24;background:#fff}h1{font-size:24px;margin:0 0 4px}h2{font-size:18px;margin:24px 0 6px;border-bottom:2px solid #00965a;padding-bottom:3px}.route{color:#555;font-size:14px}.diaryp{white-space:pre-wrap;background:#f3f7f5;border-radius:10px;padding:10px}.pgal{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}figure{margin:0}img{width:100%;border-radius:8px;display:block}figcaption{font-size:12px;color:#555}span{color:#555}@media(prefers-color-scheme:dark){body{background:#111;color:#eee}.diaryp{background:#1f2a25}.route,span,figcaption{color:#aaa}}';
    const doc = '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(TRIP.title) + ' 여행 기록</title><style>' + css + '</style></head><body>' + pa.innerHTML + '<p style="color:#888;font-size:12px;margin-top:24px">' + esc(jstDate()) + ' 저장</p></body></html>';
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([doc], { type: 'text/html' })); a.download = 'sapporo-trip-record.html'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    pa.innerHTML = ''; toast('여행 기록 파일을 저장했어요'); return;
  }
  try { window.print(); } catch (e) { toast('인쇄를 지원하지 않는 화면이에요'); }
}
function printPlan() {
  const html = TRIP.days.map((_, i) => { const d = getDay(i); const its = dayItems(d); return '<section class="pday"><h2>' + (i + 1) + '일차 · ' + esc(d.date.replace(/-/g, '.')) + ' (' + dayOf(d.date) + ') ' + esc(d.title) + '</h2><table><tbody>' + its.map(it => '<tr><td class="pt">' + esc(it.time) + '</td><td><b>' + esc(it.title) + '</b>' + (it.place ? ' · ' + esc(it.place) : '') + (it.sub ? '<br><span>' + esc(it.sub) + '</span>' : '') + (it.ja ? '<br><span>' + esc(it.ja) + '</span>' : '') + (it.hours && it.hours.o ? '<br><span>영업 ' + esc(it.hours.o + '~' + it.hours.c) + (it.hours.note ? ' · ' + esc(it.hours.note) : '') + '</span>' : '') + (it.tel ? '<br><span>☎ ' + esc(it.tel) + '</span>' : '') + (it.ride && it.ride.fare ? '<br><span>요금 ' + esc(it.ride.fare) + '</span>' : '') + (S.memo[it.id] ? '<br><i>메모: ' + esc(S.memo[it.id]) + '</i>' : '') + '</td></tr>').join('') + '</tbody></table></section>'; }).join('');
  let pa = $('#printArea'); if (!pa) { pa = document.createElement('div'); pa.id = 'printArea'; document.body.appendChild(pa); }
  pa.innerHTML = '<h1>' + esc(TRIP.title) + ' · ' + esc(TRIP.people) + '</h1><p>2027.1.23(토) ~ 1.27(수) · 가는 편 ZE951 김해 14:10 → 신치토세 16:40 · 오는 편 BX524 신치토세 12:30 → 김해 15:30</p><p>비상: 경찰 110 · 구급 119 · 주삿포로 총영사관 011-218-0288 · 영사콜센터 +82-2-3210-0404</p>' + html;
  try { window.print(); } catch (e) { toast('인쇄를 지원하지 않는 화면이에요'); }
}

/* ---------- 일정 점검 ---------- */
function checkDay(day, items) {
  const out = [], w = wxDay(day);
  items.forEach((it, i) => {
    const t = toMin(it.time), nx = items[i + 1];
    if (it.hours) { const os = openState(it.hours, t, day.date); if (os && !os.open) out.push({ id: it.id, time: it.time, title: it.title, msg: '예정 시각에 ' + os.txt }); }
    if (it.ride && it.ride.freq) {
      if (t > toMin(it.ride.last)) out.push({ id: it.id, time: it.time, title: it.title, msg: '막차(' + it.ride.last + ') 이후예요' });
      else if (t < toMin(it.ride.first)) out.push({ id: it.id, time: it.time, title: it.title, msg: '첫차(' + it.ride.first + ') 전이에요' });
    }
    if (it.ride && nx) { const arr = t + (it.ride.min || 0); if (arr > toMin(nx.time)) out.push({ id: it.id, time: it.time, title: it.title, msg: '도착 예상 ' + fmt(arr) + '인데 다음 일정이 ' + nx.time + '예요' }); }
    if (nx && nx.time === it.time) out.push({ id: nx.id, time: nx.time, title: nx.title, msg: '앞 일정과 시각이 같아요' });
    if (w && it.wx) {
      if (it.wx.wind && w.gust >= it.wx.wind) out.push({ id: it.id, time: it.time, title: it.title, msg: '돌풍 ' + w.gust.toFixed(0) + 'm/s 예보: ' + it.wx.msg });
      else if (it.wx.snow && w.snow >= it.wx.snow) out.push({ id: it.id, time: it.time, title: it.title, msg: '적설 ' + w.snow.toFixed(0) + 'cm 예보: ' + it.wx.msg });
      else if (it.wx.warm && w.hi >= it.wx.warm) out.push({ id: it.id, time: it.time, title: it.title, msg: '최고 ' + Math.round(w.hi) + '° 예보: ' + it.wx.msg });
      else if (it.wx.cold != null && w.lo <= it.wx.cold) out.push({ id: it.id, time: it.time, title: it.title, msg: '최저 ' + Math.round(w.lo) + '° 예보: ' + (it.wx.cmsg || it.wx.msg) });
    }
  });
  return out;
}

/* ---------- 찜 후보 장소 ---------- */
function placeById(id) { for (const g of (window.PLACES || [])) { const p = g.items.find(x => x.id === id); if (p) return Object.assign({ ja: (window.JA || {})[p.id] }, p); } return null; }
const PF = [['all', '전체'], ['open', '지금 영업 중'], ['in', '실내 (눈·추위 피하기)'], ['night', '야경·밤'], ['fav', '찜'], ['near', '내 근처']];
const PF_INDOOR = ['p_tvtower', 'p_aoao', 'p_stellar', 'p_chikagai', 'p_donki', 'p_clock', 'p_t38', 'p_beer', 'p_shiroi', 'p_factory', 'p_tanuki', 'p_orgel', 'p_kitaichi', 'p_royce', 'p_ramendojo', 'p_cts_onsen', 'p_ramenmura', 'p_norbesa'];
const PF_IN = p => ['food', 'dessert', 'shop'].includes(p.type) || PF_INDOOR.includes(p.id);
const PF_NIGHT = ['p_aoao', 'p_tvtower', 'p_stellar', 'p_donki', 'p_ramenyoko', 'p_jzlumina', 'p_illumi', 'p_akapla', 'p_nakajima', 'p_milkmura', 'p_ichigen', 'p_norbesa', 'p_t38', 'p_nikka', 'p_keyaki', 'p_sumire', 'p_otaru', 'p_tanuki', 'p_kani', 'p_beergarden'];
let meP = null;
/* 뭐 먹지 룰렛: 지금 영업 중인 곳 우선, 위치를 알면 3km 안쪽 우선 */
function pickFood(kind, skip) {
  const nowM = jstMin(), today = jstDate();
  let all = (window.PLACES || []).flatMap(g => g.items).filter(p => kind === 'dessert' ? p.type === 'dessert' : p.type === 'food');
  const open = all.filter(p => { const o = openState(p.hours, nowM, today); return !p.hours || (o && o.open); });
  if (open.length) all = open;
  if (meP) { const near = all.filter(p => distKm(meP.lat, meP.lon, p.lat, p.lon) < 3); if (near.length) all = near; }
  if (all.length > 1 && skip) all = all.filter(p => p.id !== skip);
  const p = all[Math.floor(Math.random() * all.length)]; if (!p) { toast('고를 곳이 없어요'); return; }
  const os = openState(p.hours, nowM, today), km = meP ? distKm(meP.lat, meP.lon, p.lat, p.lon) : null;
  openSheet('<div class="pick"><p class="muted">' + (kind === 'dessert' ? '오늘의 디저트는' : '오늘은 여기 어때요?') + ' (후보 ' + all.length + '곳 중)</p><h2>' + esc(p.title) + '</h2><p class="sub">' + esc(p.sub || '') + '</p>' + (os ? '<p class="' + (os.open ? 'ok' : 'no') + '">' + esc(os.txt) + '</p>' : '') + (km != null ? '<p class="muted">지금 위치에서 약 ' + km.toFixed(1) + 'km</p>' : '') + '<div class="btns"><button type="button" class="btn pri" id="pkGo">자세히 보기</button><button type="button" class="btn" id="pkAgain">다시 고르기</button></div></div>', () => {
    $('#pkGo').onclick = () => detail(p.id); $('#pkAgain').onclick = () => pickFood(kind, p.id);
  });
}
document.addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (b) pickFood(b.dataset.pick); });
/* 내 근처 찾기: 구글 지도 검색 (휴대폰 위치 기준) */
const NEARBY = [['편의점', 'コンビニ'], ['드럭스토어', 'ドラッグストア'], ['세븐은행 ATM', 'セブン銀行 ATM'], ['코인 로커', 'コインロッカー'], ['화장실', 'トイレ'], ['라멘', 'ラーメン'], ['카페', 'カフェ'], ['지하철역', '地下鉄 駅'], ['이자카야', '居酒屋'], ['파르페·디저트', 'パフェ'], ['스프카레', 'スープカレー'], ['코인 세탁', 'コインランドリー'], ['택시 승강장', 'タクシー乗り場']];
function nearbyHtml() { return '<div class="box"><h4>내 근처 찾기 (구글 지도)</h4><div class="pfs">' + NEARBY.map(([k, q]) => '<a class="pfb" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q + (meP ? '' : ' ' + ({ sapporo: '札幌', jozankei: '定山渓', asahikawa: '旭川', biei: '美瑛' }[getDay(cur).area.key] || '札幌'))) + '">' + k + '</a>').join('') + '</div><p class="muted" style="margin:6px 0 0;font-size:13px">구글 지도가 휴대폰 위치 주변을 찾아 줘요.</p></div>'; }
function renderSaved() {
  const nowM = jstMin(), today = jstDate();
  const qq = (S.q || '').trim().toLowerCase();
  const pf = S.pf || 'all';
  const pass = p => { if (pf === 'all') return true; if (pf === 'fav') return S.fav && S.fav[p.id]; if (pf === 'open') { const o = openState(p.hours, nowM, today); return o && o.open; } if (pf === 'in') return PF_IN(p); if (pf === 'night') return PF_NIGHT.includes(p.id); return true; };
  const match = (p, g) => (!qq || (p.title + ' ' + (p.sub || '') + ' ' + (p.desc || '') + ' ' + g.g + ' ' + ((window.JA || {})[p.id] || '')).toLowerCase().includes(qq)) && pass(p);
  const groups = pf === 'near' && meP ? [{ g: '가까운 순 (지금 위치 기준)', items: (window.PLACES || []).flatMap(g => g.items.filter(p => match(p, g))).map(p => Object.assign({ km: distKm(meP.lat, meP.lon, p.lat, p.lon) }, p)).sort((a, b) => a.km - b.km).slice(0, 15) }] : (window.PLACES || []).map(g => ({ g: g.g, items: g.items.filter(p => match(p, g)) }));
  const html = groups.map(g => { const list = g.items; return list.length ? '<h3>' + esc(g.g) + '</h3>' + list.map(p => {
    const T = TYPES[p.type] || TYPES.etc;
    const os = openState(p.hours, nowM, today);
    const fav = S.fav && S.fav[p.id];
    return '<div class="pl" style="--c:' + T.c + '"><button type="button" class="pl-main" data-place="' + esc(p.id) + '"><span class="kind">' + esc(T.k) + '</span><b>' + esc(p.title) + '</b><span class="sub">' + esc(p.sub || '') + '</span>' + (p.km != null ? '<span class="chip">' + (p.km < 1 ? Math.round(p.km * 1000) + 'm' : p.km.toFixed(1) + 'km') + '</span>' : '') + (os ? '<span class="chip ' + (os.open ? 'open' : 'closed') + '">지금 ' + esc(os.txt) + '</span>' : '') + (() => { const off = p.hours && p.hours.off; if (!off || !off.length) return ''; const ds = TRIP.days.map(d => d.date).filter(dt => off.includes(new Date(dt + 'T00:00:00').getDay())); return ds.length ? '<span class="chip closed">휴무 ' + ds.map(dt => { const x = new Date(dt + 'T00:00:00'); return (x.getMonth() + 1) + '/' + x.getDate() + '(' + DOW[x.getDay()] + ')'; }).join(', ') + '</span>' : ''; })() + '</button><div class="pl-act"><button type="button" class="btn" data-fav="' + esc(p.id) + '">' + (fav ? '♥ 찜함' : '♡ 찜') + '</button><button type="button" class="btn" data-addp="' + esc(p.id) + '">일정에 추가</button></div></div>';
  }).join('') : ''; }).join('') || '<p class="muted">찾는 곳이 없어요.</p>';
  const favs = Object.keys(S.fav || {}).map(placeById).filter(Boolean);
  let inPlan = '';
  if (qq) { const hits = []; TRIP.days.forEach((_, i) => { const d = getDay(i); dayItems(d).forEach(it => { const txt = (it.title + ' ' + (it.sub || '') + ' ' + (it.place || '') + ' ' + (it.desc || '') + ' ' + (it.ja || '') + ' ' + (S.memo[it.id] || '')).toLowerCase(); if (txt.includes(qq)) hits.push('<button type="button" class="hit" data-hit="' + esc(it.id) + '"><span class="muted">' + (i + 1) + '일차 ' + esc(it.time) + '</span> ' + esc(it.title) + '</button>'); }); }); if (hits.length) inPlan = '<div class="box"><h4>일정에서 찾은 것 ' + hits.length + '개</h4>' + hits.slice(0, 12).join('') + '</div>'; }
  const q = (S.q || '').trim().toLowerCase();
  $('#viewSaved').innerHTML = '<div class="info"><h2>가 볼 만한 곳</h2><label class="fld"><span>검색 (일정·가볼 곳·메모)</span><input id="plq" type="search" placeholder="예: 라멘, 야경, 오타루" value="' + esc(S.q || '') + '"></label><div class="pfs" role="group" aria-label="걸러 보기">' + PF.map(([k, t]) => '<button type="button" class="pfb' + (pf === k ? ' on' : '') + '" data-pf="' + k + '" aria-pressed="' + (pf === k) + '">' + t + '</button>').join('') + '</div><p class="muted">일정에 없지만 시간이 남거나 날씨가 바뀌면 넣을 후보예요. "지금" 영업 상태는 일본 현재 시각 기준이에요.</p>' + nearbyHtml() + '<div class="btns"><button type="button" class="btn" data-pick="food">🎲 뭐 먹지? 골라 줘</button><button type="button" class="btn" data-pick="dessert">🍨 디저트 골라 줘</button></div>' + inPlan + (favs.length ? '<div class="alert note"><b>찜한 곳 ' + favs.length + '개:</b> ' + favs.map(p => esc(p.title)).join(', ') + '</div>' : '') + (!q && pf === 'all' ? hotelCmpHtml() : '') + html + '</div>';
}
document.addEventListener('input', e => { if (e.target.id === 'plq') { S.q = e.target.value; const pos = e.target.selectionStart; renderSaved(); const n = $('#plq'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} } });
/* ---------- 숙소 후보 비교 ---------- */
const HOTEL_SPOTS = [['삿포로역', 43.0687, 141.3508], ['오도리역', 43.0603, 141.3544], ['스스키노역', 43.0556, 141.3530]];
const HOTEL_BATH = { h_keihan: '있음', h_cross: '전망', h_gracery: '?', h_jrinn: '있음' };
function hotelCmpHtml() {
  const g = (window.PLACES || []).find(x => x.items.some(p => p.type === 'hotel')); if (!g) return '';
  const hs = g.items.filter(p => p.type === 'hotel' && p.lat), wm = (a, b, c, d) => Math.max(1, Math.round(distKm(a, b, c, d) * 1300 / 75));
  return '<details class="box hcmp"' + (S.hotel ? '' : ' open') + '><summary><b>숙소 후보 한눈에 비교</b> <span class="muted">걸어서 몇 분</span></summary><div class="hcw"><table><thead><tr><th></th>' + HOTEL_SPOTS.map(x => '<th>' + x[0] + '</th>').join('') + '<th>대욕장</th></tr></thead><tbody>' +
    hs.map(p => '<tr' + (S.hotel === p.id ? ' class="on"' : '') + '><th><button type="button" class="hcn" data-place="' + esc(p.id) + '">' + esc(p.title.replace(/^호텔 /, '').replace(/ \(.*$/, '')) + '</button>' + (S.hotel === p.id ? ' <span class="chip">우리 숙소</span>' : '') + '</th>' + HOTEL_SPOTS.map(x => '<td>' + wm(p.lat, p.lon, x[1], x[2]) + '분</td>').join('') + '<td>' + esc(HOTEL_BATH[p.id] || '-') + '</td></tr>').join('') +
    '</tbody></table></div><p class="muted" style="margin:6px 0 0;font-size:13px">지도상 거리 × 1.3, 분당 75m로 계산한 대략값이에요. 대욕장 "?"는 예약 사이트마다 표기가 달라요. 1·5일차는 삿포로역, 저녁은 스스키노·오도리를 자주 오가요. 이름을 누르면 자세히 보고 "우리 숙소로 정하기"를 할 수 있어요.</p></details>';
}
function setHotel(p) {
  const loc = { lat: p.lat, lon: p.lon, place: p.title, ja: (window.JA || {})[p.id] };
  S.edits.d1d = Object.assign({}, S.edits.d1d || {}, loc, { title: '호텔 체크인: ' + p.title });
  S.edits.d1h = Object.assign({}, S.edits.d1h || {}, loc, { title: '숙소 복귀: ' + p.title });
  S.edits.d5b = Object.assign({}, S.edits.d5b || {}, loc, { title: '체크아웃: ' + p.title + ' → 삿포로역' });
  S.hotel = p.id; save(); render(); closeSheet(); toast(p.title + '을(를) 숙소로 정했어요. 1일차·5일차 일정에 반영했어요');
}
function addPlaceForm(pid) {
  const p = placeById(pid); if (!p) return;
  openSheet('<h2>일정에 추가</h2><p class="sub">' + esc(p.title) + '</p><form id="apf"><div class="row2"><label class="fld"><span>날짜</span><select id="ap_day">' + TRIP.days.map((_, i) => { const d = getDay(i); return '<option value="' + i + '"' + (i === cur ? ' selected' : '') + '>' + d.date.slice(5).replace('-', '/') + ' (' + dayOf(d.date) + ') ' + esc(d.short || '') + '</option>'; }).join('') + '</select></label><label class="fld"><span>시간</span><input id="ap_time" type="time" value="15:00" required></label></div><div class="btns"><button class="btn pri" type="submit">추가</button></div></form>', () => {
    $('#apf').addEventListener('submit', e => {
      e.preventDefault();
      const d = getDay(Number($('#ap_day').value));
      const it = Object.assign({}, p, { id: 'm' + Date.now().toString(36), time: $('#ap_time').value, mine: true, from: p.id });
      (S.added[d.id] = S.added[d.id] || []).push(it); save(); closeSheet();
      cur = Number($('#ap_day').value); renderTop(); render(); toast(d.date.slice(5).replace('-', '/') + ' ' + it.time + '에 추가했어요');
    });
  });
}

/* 장소별 일본어: 일정 종류·이름으로 어떤 장소인지 골라서 그 자리에서 쓸 문장을 보여 줘요 */
function spotKinds(it) {
  const t = it.type, s = [it.title, it.sub, it.place, it.wiki].join(' '), k = [];
  if (t === 'flight' || /walk|etc/.test(t) && /공항|空港|터미널|출국|세관/.test(s)) k.push('airport');
  if (/train|subway|tram/.test(t)) k.push('station');
  if (t === 'bus') k.push('bus');
  if (t === 'taxi') k.push('taxi');
  if (!k.length) {
    if (t === 'onsen' || /온천|温泉/.test(it.title + (it.wiki || '')) && t === 'sight') k.push('onsen');
    if (t === 'sight' && /동물원|動物園/.test(s)) k.push('zoo');
    if (/라멘|ラーメン/.test(s)) k.push('ramen');
    if (/시장|市場/.test(s)) k.push('market');
    if (/편의점|세이코마트|コンビニ|セイコーマート/.test(s)) k.push('conveni');
    if (t === 'activity' || /썰매|ソリ|スノー/.test(s)) k.push('snow');
    if (/로프웨이|전망|TV탑|야경|モイワ|藻岩|テレビ塔|JRタワー/.test(s)) k.push('view');
    if (/쇼핑|기념품|드럭/.test(s) && k.length < 2) k.push('shop');
    const base = { food: 'food', dessert: 'dessert', shop: 'shop', hotel: 'hotel', sight: 'sight' }[t];
    if (base && !k.includes(base) && k.length < 2) k.push(base);
  }
  return k.filter(x => (window.SPOT_JA || {})[x]).slice(0, 2);
}
function spotJaList(key) {
  const g = (window.SPOT_JA || {})[key]; if (!g) return '';
  return '<ul class="sjal">' + g.list.map(p => '<li><button type="button" class="sayb" data-say="' + esc(p[1]) + '"><b>' + esc(p[0]) + '</b><span>🔊 ' + esc(p[2]) + '</span><small>' + esc(p[1]) + '</small></button></li>').join('') + '</ul>';
}
function spotJaHtml(it) {
  const ks = spotKinds(it); if (!ks.length) return '';
  return '<details class="box sja" open><summary><b>여기서 쓸 일본어</b> <span class="muted">' + ks.map(k => esc(SPOT_JA[k].name)).join(' · ') + ' · 누르면 읽어 줘요</span></summary>' + ks.map(k => (ks.length > 1 ? '<p class="sjah">' + esc(SPOT_JA[k].name) + '</p>' : '') + spotJaList(k)).join('') + '</details>';
}
function spotJaAllHtml() {
  const G = window.SPOT_JA || {};
  return '<h3 id="spotJaAll">장소별 일본어 모음 <span class="muted" style="font-size:14px">그 자리에서 바로 쓰는 문장 · 누르면 읽어 줘요</span></h3>' + Object.keys(G).map(k => '<details class="sjag"><summary><b>' + esc(G[k].name) + '</b> <span class="muted">' + G[k].list.length + '문장</span></summary>' + spotJaList(k) + '</details>').join('');
}
/* 하루 돈 나가는 곳: 일정별 예상(2인) + 그날 실제 기록 */
const EXCAT = t => /food/.test(t) ? '식비' : t === 'dessert' ? '디저트·간식' : /train|subway|tram|bus|taxi|flight|walk/.test(t) ? '교통' : /sight|activity|onsen/.test(t) ? '입장료·체험' : t === 'shop' ? '쇼핑' : t === 'hotel' ? '교통' : '기타';
function dayCostRows(items) { return items.filter(it => it.cost > 0).map(it => ({ id: it.id, time: it.time, title: it.title.replace(/^(점심|저녁|간식|야식|디저트(·쇼핑)?)\s*:\s*/, ''), place: it.place, cat: EXCAT(it.type), amt: it.cost * 2 })); }
function dayCostHtml(day, items, open, label) {
  const rows = dayCostRows(items), est = rows.reduce((a, r) => a + r.amt, 0);
  const ex = (S.exp || []).filter(e => e.d === day.date), act = ex.reduce((a, e) => a + e.jpy, 0);
  if (!rows.length && !ex.length) return '';
  const byCat = {}; rows.forEach(r => byCat[r.cat] = (byCat[r.cat] || 0) + r.amt);
  let h = '<details class="costd"' + (open === false ? '' : ' open') + '><summary><span class="ct">' + (label || '💴 이 날 돈 나가는 곳') + '</span><span class="cs"><b>' + yen(est) + '</b> <span class="muted">약 ' + won(est * rate) + '</span></span></summary>';
  h += '<div class="ccat">' + Object.entries(byCat).sort((x, y) => y[1] - x[1]).map(([c, v]) => '<span>' + esc(c) + ' <b>' + yen(v) + '</b></span>').join('') + '</div>';
  h += '<ol class="clist">' + rows.map(r => '<li><button type="button" class="lnk" data-open="' + esc(r.id) + '"><span class="t">' + esc(r.time) + '</span><span class="w">' + esc(r.title) + (r.place && r.title.indexOf(r.place) < 0 ? '<small>' + esc(r.place) + '</small>' : '') + '</span><b>' + yen(r.amt) + '</b></button></li>').join('') + '</ol>';
  h += '<p class="muted cnote">2인 합계 예상, 쇼핑·기념품 제외. 1인은 절반(' + yen(est / 2) + '). 가게를 바꾸면 금액도 바뀌어요.</p>';
  if (ex.length) h += '<div class="cact"><b>실제로 쓴 돈 ' + yen(act) + '</b>' + (est ? ' <span class="' + (act > est ? 'over' : 'muted') + '">(예상보다 ' + (act > est ? yen(act - est) + ' 더' : yen(est - act) + ' 덜') + ')</span>' : '') + '<ul>' + ex.map(e => '<li><span>' + esc(e.cat) + (e.t ? ' · ' + esc(e.t) : '') + '</span><b>' + yen(e.jpy) + '</b></li>').join('') + '</ul></div>';
  return h + '</details>';
}
/* ---------- 지갑: 환율 · 지출 · 정산 ---------- */
let rate = cache.get('fx') || 9.3, rateAt = null, rateLive = false;
async function loadRate() {
  loadFxHist();
  const c = cache.get('fx', 6 * 3600e3);
  if (c) { rate = c; rateLive = true; return; }
  try { const r = await fetch('https://api.frankfurter.app/latest?from=JPY&to=KRW'); const j = await r.json(); if (j && j.rates && j.rates.KRW) { rate = j.rates.KRW; rateAt = j.date; rateLive = true; cache.set('fx', rate); } } catch (e) {}
}
/* 최근 60일 환율 흐름 (frankfurter, 유럽중앙은행 기준) */
let fxHist = cache.get('fxh');
async function loadFxHist() {
  if (cache.get('fxh', 12 * 3600e3)) return;
  try { const from = new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10); const r = await fetch('https://api.frankfurter.app/' + from + '..?from=JPY&to=KRW'); const j = await r.json(); if (j && j.rates) { fxHist = Object.entries(j.rates).map(([d, v]) => [d, v.KRW]).filter(x => x[1]); cache.set('fxh', fxHist); if (!$('#viewWallet').hidden) renderWallet(); } } catch (e) {}
}
function fxTrendHtml() {
  const h = fxHist; if (!h || h.length < 5) return '';
  const vs = h.map(x => x[1]), mn = Math.min(...vs), mx = Math.max(...vs), avg = vs.reduce((a, b) => a + b, 0) / vs.length, now = rate;
  const W = 300, H = 56, xs = i => (i / (vs.length - 1) * W).toFixed(1), ys = v => (H - 4 - (v - mn) / Math.max(1e-9, mx - mn) * (H - 8)).toFixed(1);
  const path = vs.map((v, i) => (i ? 'L' : 'M') + xs(i) + ' ' + ys(v)).join(' ');
  const diff = (now - avg) / avg * 100;
  const msg = Math.abs(diff) < 0.7 ? '지금은 최근 60일 평균과 비슷해요' : diff < 0 ? '지금 엔화가 최근 60일 평균보다 ' + Math.abs(diff).toFixed(1) + '% 싸요' + (diff < -2 ? ' (환전하기 좋은 편)' : '') : '지금 엔화가 최근 60일 평균보다 ' + diff.toFixed(1) + '% 비싸요';
  return '<div class="fxt"><svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="최근 60일 엔화 환율 흐름"><path d="' + path + '" fill="none" stroke="currentColor" stroke-width="2"/></svg><p style="margin:4px 0 0;font-size:14px">' + msg + '<br><span class="muted">최근 60일 ¥100 = ' + won(mn * 100) + ' ~ ' + won(mx * 100) + ' · 평균 ' + won(avg * 100) + '</span></p></div>';
}
const won = n => Math.round(n).toLocaleString('ko-KR') + '원';
const yen = n => '¥' + Math.round(n).toLocaleString('ja-JP');
const CATS = ['식비', '디저트·간식', '교통', '입장료·체험', '쇼핑', '숙소', '기타'];
/* 날짜별 실제 지출 vs 예상 (2인) */
function dayExHtml(ex) {
  const rows = TRIP.days.map((_, i) => { const d = getDay(i), act = ex.filter(e => e.d === d.date).reduce((a, e) => a + e.jpy, 0), est = dayItems(d).reduce((a, it) => a + (it.cost || 0), 0) * 2; return { i, act, est }; });
  if (rows.filter(r => r.act > 0).length < 1) return '';
  const max = Math.max(1, ...rows.map(r => Math.max(r.act, r.est)));
  return '<details class="dayex"><summary>날짜별: 실제 쓴 돈 vs 예상</summary>' + rows.map(r => '<div class="bar"><span>' + (r.i + 1) + '일차</span><i style="width:' + (r.act / max * 100).toFixed(1) + '%' + (r.est && r.act > r.est * 1.3 ? ';background:var(--red)' : '') + '"></i><b>' + yen(r.act) + '</b></div><div class="bar est"><span></span><i style="width:' + (r.est / max * 100).toFixed(1) + '%;background:var(--iceink);opacity:.45"></i><b class="muted">예상 ' + yen(r.est) + '</b></div>').join('') + '<p class="muted" style="margin:6px 0 0">예상은 일정에 적힌 입장료·교통비·식비 기준(쇼핑 제외). 예상보다 30% 넘게 쓰면 빨간색.</p></details>';
}
function budgetBox(tot) {
  const b = S.budget || 0;
  const daysLeft = Math.max(1, TRIP.days.filter(d => d.date >= jstDate()).length);
  let h = '<div class="box"><h4>예산 (두 사람 합계, 엔)</h4><form id="bdForm" class="row2"><label class="fld"><span>현지 예산</span><input id="bd_y" inputmode="numeric" placeholder="예: 150000" value="' + (b || '') + '"></label><div class="fld" style="align-self:end"><button class="btn" type="submit">저장</button></div></form>';
  if (b) { const left = b - tot, pct = Math.min(100, tot / b * 100); h += '<div class="bar"><span>사용</span><i style="width:' + pct.toFixed(1) + '%' + (left < 0 ? ';background:var(--red)' : '') + '"></i><b>' + Math.round(pct) + '%</b></div><p style="margin:8px 0 0">' + (left >= 0 ? '남은 돈 <b>' + yen(left) + '</b> (' + won(left * rate) + ') · 남은 ' + daysLeft + '일 동안 하루 약 ' + yen(Math.floor(left / daysLeft)) : '<b style="color:var(--red)">예산보다 ' + yen(-left) + ' 더 썼어요</b>') + '</p>'; }
  return h + '</div>';
}
/* 면세(환급 방식) 구매 모아 보기: 환급 예상액은 식품 8%, 그 외 10%로 대략 계산 */
function taxFreeBox(ex) {
  const tf = ex.filter(e => e.tf); if (!tf.length) return '';
  const sum = tf.reduce((a, e) => a + e.jpy, 0), back = tf.reduce((a, e) => a + Math.floor(e.jpy * (e.cat === '식비' || e.cat === '디저트·간식' ? 8 / 108 : 10 / 110)), 0);
  return '<div class="box"><h4>면세 환급 대기 ' + tf.length + '건 · ' + yen(sum) + '</h4><p style="margin:0 0 6px">돌려받을 세금 약 <b>' + yen(back) + '</b> (' + won(back * rate) + ', 가게별 수수료에 따라 줄 수 있어요)</p><ul class="tips">' + tf.map(e => '<li>' + esc(e.d.slice(5).replace('-', '/')) + ' ' + esc(e.t || e.cat) + ' ' + yen(e.jpy) + (e.jpy < 5500 ? ' <span class="muted">(세전 ¥5,000 안 될 수도)</span>' : '') + '</li>').join('') + '</ul><p class="muted" style="margin:6px 0 0">출국 날 이 물건들은 손에 들고, 체크인 전에 키오스크에서 세관 확인 (5일차 10:25 일정). 영수증도 같이.</p></div>';
}
/* 캡처 보관함: VJW QR·예약 확인 화면 캡처를 이 휴대폰에만 저장 (공유 링크에 안 들어감) */
const DOCS = [['vjw_g', 'Visit Japan Web QR (근민)'], ['vjw_h', 'Visit Japan Web QR (호원)'], ['air', '항공권·탑승권'], ['hotel', '호텔 예약 확인'], ['jr', 'JR·버스 예약'], ['tour', '투어·체험 바우처'], ['etc', '기타']];
function docsHtml() {
  const D = S.docs || {};
  return '<div class="box"><h4>캡처 보관함 <span class="muted" style="font-weight:400;font-size:14px">이 휴대폰에만 저장돼요</span></h4><div class="docs">' + DOCS.map(([k, t]) => '<div class="doc">' + (D[k] ? '<button type="button" class="dthumb" data-docview="' + k + '"><img alt="" src="' + esc(D[k]) + '"></button>' : '<label class="dadd">+ 캡처 넣기<input type="file" accept="image/*" data-docin="' + k + '" hidden></label>') + '<span>' + esc(t) + '</span></div>').join('') + '</div><p class="muted" style="margin:6px 0 0;font-size:13px">입국심사·세관 줄에서 인터넷이 안 돼도 바로 열 수 있게 캡처를 넣어 두세요. 공유 링크에는 안 들어가요.</p></div>';
}
function docView(k) {
  const D = S.docs || {}, t = (DOCS.find(x => x[0] === k) || [])[1] || '';
  if (!D[k]) return;
  openSheet('<h2>' + esc(t) + '</h2><p class="muted">QR은 화면 밝기를 최대로 올리면 잘 읽혀요.</p><img class="docbig" alt="" src="' + esc(D[k]) + '"><div class="btns"><label class="btn">다른 캡처로 바꾸기<input type="file" accept="image/*" data-docin="' + k + '" hidden></label><button type="button" class="btn" id="docDel">지우기</button></div>', () => {
    const b = $('#docDel'); b.onclick = () => { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = '한 번 더 누르면 지워져요'; return; } delete S.docs[k]; save(); closeSheet(); renderWallet(); };
  });
}
document.addEventListener('click', e => { const v = e.target.closest('[data-docview]'); if (v) docView(v.dataset.docview); });
document.addEventListener('change', async e => {
  const k = e.target.dataset && e.target.dataset.docin; if (!k || !e.target.files[0]) return;
  try { const u = await shrink(e.target.files[0], 1400, 0.85); S.docs = S.docs || {}; const old = S.docs[k]; S.docs[k] = u; if (!save()) { if (old) S.docs[k] = old; else delete S.docs[k]; return; } toast('저장했어요'); if (!$('#sheet').hidden) closeSheet(); renderWallet(); } catch (x) { toast('이미지를 읽지 못했어요'); }
});
/* 가격표 계산기: 일본 가격표는 세금 별도(税抜·本体価格)인 곳이 많아요 */
/* 숫자 → 일본어 읽는 소리(한글). 점원이 말하는 금액 알아듣기용 */
function jaNum(n) {
  n = Math.floor(n); if (!n) return '제로';
  const D = ['', '이치', '니', '산', '욘', '고', '로쿠', '나나', '하치', '큐'];
  const H = { 1: '햐쿠', 3: '산뱌쿠', 6: '롯퍄쿠', 8: '핫퍄쿠' }, T = { 1: '센', 3: '산젠', 8: '핫센' };
  const four = x => { let r = ''; const th = Math.floor(x / 1000), hu = Math.floor(x / 100) % 10, te = Math.floor(x / 10) % 10, on = x % 10;
    if (th) r += T[th] || D[th] + '센'; if (hu) r += H[hu] || D[hu] + '햐쿠'; if (te) r += (te === 1 ? '' : D[te]) + '쥬'; if (on) r += D[on]; return r; };
  const man = Math.floor(n / 10000), rest = n % 10000;
  return (man ? four(man) + '만' : '') + (rest ? (man ? ' ' : '') + four(rest) : '');
}
function priceCalcHtml() {
  return '<div class="box"><h4>가격표 계산기 (세금 포함 얼마?)</h4><p class="muted" style="margin:0 0 8px">가격표에 <b>税抜</b>·<b>本体価格</b>라고 쓰여 있으면 세금 별도예요. 먹을 것(식품·음료, 술 제외)은 8%, 나머지는 10%. 매장 안에서 먹으면 10%.</p>' +
    '<div class="row2"><label class="fld"><span>가격표 금액 (엔)</span><input id="pc_y" inputmode="numeric" placeholder="예: 1980"></label><label class="fld"><span>개수</span><input id="pc_n" inputmode="numeric" value="1"></label></div>' +
    '<div class="row2"><label class="fld"><span>가격표 종류</span><select id="pc_t"><option value="10">税抜 (+10%)</option><option value="8">税抜 식품 (+8%)</option><option value="0">税込 (이미 포함)</option></select></label><label class="fld"><span>할인 %</span><input id="pc_d" inputmode="numeric" placeholder="0"></label></div>' +
    '<p id="pc_out" style="margin:6px 0 0" aria-live="polite"></p></div>';
}
function bindPriceCalc() {
  const f = ['#pc_y', '#pc_n', '#pc_t', '#pc_d'].map(q => $(q)); if (!f[0]) return;
  const run = () => {
    const y = Number(f[0].value.replace(/[^\d.]/g, '')), n = Math.max(1, Number(f[1].value.replace(/[^\d]/g, '')) || 1), t = Number(f[2].value), d = Math.min(100, Number(f[3].value.replace(/[^\d.]/g, '')) || 0);
    if (!y) { $('#pc_out').innerHTML = '<span class="muted">금액을 넣으면 세금 포함 가격과 원화가 나와요.</span>'; return; }
    const base = y * n * (1 - d / 100), inc = Math.floor(base * (1 + t / 100));
    $('#pc_out').innerHTML = '내는 돈 <b>' + yen(inc) + '</b> · 약 <b>' + won(inc * rate) + '</b>' + '<br><span class="muted">점원은</span> <b>' + jaNum(inc) + '엔</b><span class="muted">이라고 말해요</span> <button type="button" class="sayb" data-say="' + inc + '円">🔊 듣기</button>' + (t ? ' <span class="muted">(세금 ' + yen(inc - Math.floor(base)) + ')</span>' : '') + (base >= 5000 && t ? '<br><span class="muted">같은 가게 하루 세전 ¥5,000 이상이면 면세 환급 대상이 될 수 있어요</span>' : '');
  };
  f.forEach(x => { x.oninput = run; x.onchange = run; }); run();
}
/* 목표 환율: ¥100당 원이 이 값 이하로 내려가면 알려 줌 (출발 전 환전 타이밍) */
function fxTargetHtml() {
  const t = Number(S.fxTarget) || 0, now = rate * 100, hit = t && rateLive && now <= t;
  return '<details class="fxtg"' + (t ? ' open' : '') + '><summary>목표 환율 알림' + (t ? ' · ¥100 = ' + won(t) + ' 이하' : '') + '</summary>' +
    (hit ? '<p class="okmsg" style="margin:6px 0">지금 ' + won(now) + '이에요. 목표보다 싸서 환전하기 좋은 때예요</p>' : t ? '<p class="muted" style="margin:6px 0">지금 ' + won(now) + ' · 목표까지 ' + won(now - t) + ' 더 내려가야 해요</p>' : '') +
    '<div class="row2"><label class="fld"><span>¥100당 원</span><input id="fxT" inputmode="numeric" value="' + (t || '') + '" placeholder="예: ' + Math.floor(now / 10) * 10 + '"></label><div class="btns" style="align-self:end"><button type="button" class="btn sm" id="fxTSave">저장</button></div></div>' +
    '<p class="muted" style="margin:6px 0 0">앱을 열 때 실시간 환율이 이 값 이하면 일정 탭에 한 번 알려 줘요(하루 한 번). 은행·환전 앱 환율은 여기보다 조금 비싸요.</p></details>';
}
function bindFxTarget() {
  const b = $('#fxTSave'); if (!b) return;
  b.onclick = () => { const v = Number($('#fxT').value.replace(/[^\d.]/g, '')); if (v) S.fxTarget = v; else delete S.fxTarget; save(); renderWallet(); toast(v ? '목표 환율을 저장했어요' : '목표 환율을 지웠어요'); };
}
function fxTargetCheck() {
  const t = Number(S.fxTarget); if (!t || !rateLive || rate * 100 > t) return;
  if (S.fxToastDay === jstDate()) return; S.fxToastDay = jstDate(); save();
  toast('환율 알림: ¥100 = ' + won(rate * 100) + ' (목표 ' + won(t) + ' 이하)');
}
/* 지출 빠른 입력: 누르면 칸만 채워 줌 (기록은 직접 '기록' 버튼) */
const QUICK_EX = [[210, '교통', '지하철', 'ic'], [230, '교통', '노면전차', 'ic'], [160, '디저트·간식', '자판기 음료', 'cash'], [600, '식비', '편의점', 'card'], [1100, '식비', '라멘', 'cash'], [500, '디저트·간식', '커피', 'card']];
function quickExHtml(ex) {
  const seen = new Set(), recent = [];
  (ex || []).slice().reverse().forEach(e => { const k = (e.t || '') + '|' + e.cat; if (e.t && !seen.has(k) && recent.length < 3) { seen.add(k); recent.push([e.jpy, e.cat, e.t, e.pay || 'cash']); } });
  const chip = (q, r) => '<button type="button" class="pfb" data-qx="' + esc(JSON.stringify(q)) + '">' + (r ? '↻ ' : '') + esc(q[2]) + ' ' + yen(q[0]) + '</button>';
  return '<div class="pfs" style="margin-top:0">' + recent.map(q => chip(q, 1)).join('') + QUICK_EX.map(q => chip(q)).join('') + '</div>';
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-qx]'); if (!b) return;
  let q; try { q = JSON.parse(b.dataset.qx); } catch (x) { return; }
  $('#ex_y').value = q[0]; $('#ex_c').value = q[1]; $('#ex_t').value = q[2]; const pp = $('#ex_p'); if (pp && q[3]) pp.value = q[3];
  $('#ex_y').focus(); toast('금액 확인하고 "기록"을 눌러요');
});
function payOpts(ic) { return [['cash', '현금'], ['card', '카드']].concat(ic ? [['ic', '교통카드']] : []).map(([v, t]) => '<option value="' + v + '"' + (S.lastPay === v ? ' selected' : '') + '>' + t + '</option>').join(''); }
function whoOpts() { return ['근민', '호원'].map(w => '<option' + (S.lastWho === w ? ' selected' : '') + '>' + w + '</option>').join(''); }
function renderWallet() {
  const ex = S.exp || [];
  const tot = ex.reduce((a, e) => a + e.jpy, 0);
  const byCat = CATS.map(c => [c, ex.filter(e => e.cat === c).reduce((a, e) => a + e.jpy, 0)]).filter(x => x[1] > 0);
  const paid = { 근민: 0, 호원: 0 };
  ex.forEach(e => { if (e.who === '근민' || e.who === '호원') { if (e.split) paid[e.who] += e.jpy; } });
  const share = ex.filter(e => e.split).reduce((a, e) => a + e.jpy, 0) / 2;
  const diff = paid['근민'] - share;
  const settle = Math.abs(diff) < 1 ? '정산할 금액이 없어요' : (diff > 0 ? '호원 → 근민 ' : '근민 → 호원 ') + yen(Math.abs(diff)) + ' (' + won(Math.abs(diff) * rate) + ')';
  const max = Math.max(1, ...byCat.map(x => x[1]));
  $('#viewWallet').innerHTML = '<div class="info"><h2>지갑</h2>' +
    '<div class="box"><h4>환율 ' + (rateLive ? '(실시간)' : '(기본값, 인터넷 연결 시 갱신)') + '</h4><p style="margin:0 0 8px">¥100 = <b>' + won(rate * 100) + '</b>' + (rateAt ? ' <span class="muted">· ' + esc(rateAt) + ' 유럽중앙은행 기준</span>' : '') + '</p>' + fxTargetHtml() + '<div class="row2"><label class="fld"><span>엔</span><input id="cv_y" inputmode="numeric" placeholder="예: 1230"></label><label class="fld"><span>원</span><input id="cv_w" inputmode="numeric" placeholder="자동 계산"></label></div><details class="fxtab"><summary>자주 보는 금액 한눈에</summary><div class="fxg">' + [100, 210, 500, 1000, 1500, 2000, 3000, 5000, 8000, 10000, 20000, 50000].map(v => '<span><b>' + yen(v) + '</b>' + won(v * rate) + '</span>').join('') + '</div><p class="muted" style="margin:6px 0 0">빨리 계산: 엔에 0을 하나 붙이고 ' + (rate < 10 ? '조금 빼면' : '조금 더하면') + ' 원 (¥1,000 ≈ ' + won(1000 * rate) + ')</p></details></div>' +
    (fxTrendHtml() ? '<div class="box"><h4>환율 흐름</h4>' + fxTrendHtml() + '</div>' : '') + priceCalcHtml() + '<div class="box"><h4>지출 기록</h4><form id="exf">' + quickExHtml(ex) + '<div class="row2"><label class="fld"><span>금액 (엔)</span><input id="ex_y" inputmode="numeric" required placeholder="1230"></label><label class="fld"><span>분류</span><select id="ex_c">' + CATS.map(c => '<option>' + c + '</option>').join('') + '</select></label></div><label class="fld"><span>내용</span><input id="ex_t" placeholder="예: 다루마 징기스칸"></label><div class="row2"><label class="fld"><span>누가 냈나요</span><select id="ex_w">' + whoOpts() + '</select></label><label class="fld"><span>나눠 내기</span><select id="ex_s"><option value="1">반반</option><option value="0">각자 (정산 제외)</option></select></label><label class="fld"><span>면세 구매</span><select id="ex_tf"><option value="0">아니오</option><option value="1">예 (출국 때 세관 확인)</option></select></label></div><label class="fld"><span>결제</span><select id="ex_p">' + payOpts(true) + '</select></label><div class="btns"><button class="btn pri" type="submit">기록</button></div></form></div>' + cashHtml(ex) +
    (() => { const est = TRIP.days.map((_, i) => { const d = getDay(i); return dayItems(d).reduce((a, it) => a + (it.cost || 0), 0) * 2; }); const all = est.reduce((a, b) => a + b, 0); return '<div class="box"><h4>날짜별로 돈 나가는 곳 (2인 예상, 쇼핑 제외)</h4><p class="muted" style="margin:0 0 6px;font-size:14px">날짜를 누르면 어디서 얼마인지 보여요.</p>' + TRIP.days.map((_, i) => { const d = getDay(i); return dayCostHtml(d, dayItems(d), false, (i + 1) + '일차 · ' + esc(d.date.slice(5).replace('-', '.')) + ' ' + esc(d.short)); }).join('') + '<p style="margin:8px 0 0"><b>합계 ' + yen(all) + ' · 약 ' + won(all * rate) + '</b><br><span class="muted">지금까지 쓴 돈 ' + yen(tot) + ' (' + (all ? Math.round(tot / all * 100) : 0) + '%)</span></p>' + (() => { const per = all / 2, cash = Math.ceil((per * 0.3 + 10000) / 5000) * 5000; return '<details class="fxg" style="margin-top:8px"><summary><b>환전은 얼마나?</b> <span class="muted">1인 현금 약 ' + yen(cash) + '</span></summary><p style="margin:6px 0 0">1인 예상 경비는 약 ' + yen(per) + ' (' + won(per * rate) + ')이에요. 식당·편의점·JR은 대부분 카드나 교통카드가 되지만, 현금만 받는 곳(니조 시장 일부 가게, 아사히카와 동물원 버스, 작은 라멘집)과 비상용을 생각해서 1인 <b>' + yen(cash) + '</b> 정도를 현금으로 들고 가는 걸 추천해요. 쇼핑은 따로.</p><p class="muted" style="margin:4px 0 0;font-size:13px">계산: 1인 예상 경비의 30% + ¥10,000을 ¥5,000 단위로 올림 (앱이 정한 대략값). 남은 엔은 공항 편의점에서 쓰거나 다음 여행용으로.</p></details>'; })() + '</div>'; })() +
    '<div class="box"><h4>합계 ' + yen(tot) + ' · ' + won(tot * rate) + '</h4>' + (byCat.length ? byCat.map(([c, v]) => '<div class="bar"><span>' + c + '</span><i style="width:' + (v / max * 100).toFixed(1) + '%"></i><b>' + yen(v) + '</b></div>').join('') : '<p class="muted" style="margin:0">아직 기록이 없어요.</p>') + dayExHtml(ex) + '<p style="margin:10px 0 0"><b>정산:</b> ' + settle + '</p>' + (ex.length ? '<div class="btns"><button type="button" class="btn sm" id="settleShare">정산 내역 보내기</button></div>' : '') + '</div>' + budgetBox(tot) +
    taxFreeBox(ex) + icHtml() + giftHtml() + bagHtml() + docsHtml() +
    (ex.length ? '<div class="box"><h4>기록 ' + ex.length + '건</h4><div class="tbl"><table><tbody>' + ex.slice().reverse().map(e => '<tr><td>' + esc(e.d.slice(5).replace('-', '/')) + '</td><td><button type="button" class="lnk" data-exed="' + esc(e.id) + '">' + esc(e.t || e.cat) + ' ✎</button><br><span class="muted">' + esc(e.cat) + ' · ' + esc(e.who) + (e.split ? ' · 반반' : '') + (e.tf ? ' · 면세' : '') + (e.pay ? ' · ' + ({ cash: '현금', card: '카드', ic: '교통카드' }[e.pay] || '') : '') + '</span></td><td style="text-align:right;white-space:nowrap">' + yen(e.jpy) + '<br><span class="muted">' + won(e.jpy * rate) + '</span></td><td><button class="btn" type="button" data-exdel="' + esc(e.id) + '" aria-label="삭제">×</button></td></tr>').join('') + '</tbody></table></div></div>' : '') +
    (ex.length ? '<div class="btns"><button type="button" class="btn" id="exCsv">지출 기록 엑셀(CSV)로 저장</button></div>' : '') +
    '<p class="muted">사전 결제한 항공권·보험은 결제내역 엑셀에 있어요. 여기는 현지에서 쓴 돈만 적어요.</p></div>';
  const bf = $('#bdForm'); if (bf) bf.addEventListener('submit', e => { e.preventDefault(); const v = Number($('#bd_y').value.replace(/[^\d.]/g, '')); if (v) S.budget = v; else delete S.budget; save(); renderWallet(); toast(v ? '예산을 저장했어요' : '예산을 지웠어요'); });
  bindGifts(); bindBag(); bindIc(); bindPriceCalc(); bindFxTarget();
  $('#viewWallet').querySelectorAll('[data-cash]').forEach(i => i.onchange = () => { const v = i.value.replace(/[^\d]/g, ''); S.cash = S.cash || {}; if (v !== '') S.cash[i.dataset.cash] = Number(v); else delete S.cash[i.dataset.cash]; save(); renderWallet(); });
  $('#viewWallet').querySelectorAll('[data-exed]').forEach(b => b.onclick = () => { const e = (S.exp || []).find(x => x.id === b.dataset.exed); if (!e) return;
    openSheet('<h2>지출 고치기</h2><form id="eef"><div class="row2"><label class="fld"><span>금액 (엔)</span><input id="ee_y" inputmode="numeric" value="' + e.jpy + '"></label><label class="fld"><span>분류</span><select id="ee_c">' + CATS.map(c => '<option' + (c === e.cat ? ' selected' : '') + '>' + c + '</option>').join('') + '</select></label></div><label class="fld"><span>내용</span><input id="ee_t" value="' + esc(e.t || '') + '"></label><div class="row2"><label class="fld"><span>누가 냈나요</span><select id="ee_w">' + ['근민', '호원'].map(w => '<option' + (w === e.who ? ' selected' : '') + '>' + w + '</option>').join('') + '</select></label><label class="fld"><span>나눠 내기</span><select id="ee_s"><option value="1"' + (e.split ? ' selected' : '') + '>반반</option><option value="0"' + (e.split ? '' : ' selected') + '>각자</option></select></label></div><div class="row2"><label class="fld"><span>날짜</span><input id="ee_d" type="date" value="' + e.d + '"></label><label class="fld"><span>결제</span><select id="ee_p">' + [['', '-'], ['cash', '현금'], ['card', '카드'], ['ic', '교통카드']].map(([k, t]) => '<option value="' + k + '"' + ((e.pay || '') === k ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></label></div><div class="btns"><button class="btn pri">저장</button></div></form>', () => {
      $('#eef').addEventListener('submit', ev => { ev.preventDefault(); const v = Number($('#ee_y').value.replace(/[^\d]/g, '')); if (!v) { toast('금액을 넣어 주세요'); return; }
        Object.assign(e, { jpy: v, cat: $('#ee_c').value, t: $('#ee_t').value.trim(), who: $('#ee_w').value, split: $('#ee_s').value === '1', d: $('#ee_d').value || e.d, pay: $('#ee_p').value || undefined }); save(); closeSheet(); renderWallet(); toast('고쳤어요'); }); }); });
  { const box = $('#viewWallet .info'), hs = [...box.querySelectorAll('.box > h4')]; if (hs.length > 4) { const nav = document.createElement('div'); nav.className = 'toc';
    nav.innerHTML = '<b>바로 가기</b>' + hs.map((h, i) => { h.id = 'wh' + i; return '<button type="button" class="tocb" data-toc="wh' + i + '">' + esc((h.firstChild && h.firstChild.textContent || h.textContent).replace(/\s*\(.*$/, '').replace(/\s*[¥\d].*$/, '').trim() || '기록') + '</button>'; }).join('');
    const h2 = box.querySelector('h2'); box.insertBefore(nav, h2 ? h2.nextSibling : box.firstChild);
    nav.onclick = e => { const b = e.target.closest('[data-toc]'); if (b) document.getElementById(b.dataset.toc).scrollIntoView({ behavior: 'smooth', block: 'start' }); }; } }
  const ssb = $('#settleShare'); if (ssb) ssb.onclick = async () => {
    const t = '[삿포로 여행 정산]\n총 지출 ' + yen(tot) + ' (약 ' + won(tot * rate) + ')\n' + byCat.map(([c, v]) => '· ' + c + ' ' + yen(v)).join('\n') + '\n반반 대상: 근민 ' + yen(paid['근민']) + ' / 호원 ' + yen(paid['호원']) + ' 냄\n→ ' + settle + '\n(환율 ¥100=' + won(rate * 100) + ')';
    if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (x) { if (x && x.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(t); toast('복사했어요. 카톡에 붙여넣기 하세요'); } catch (x) { openSheet('<h2>정산 내역</h2><pre class="hello">' + esc(t) + '</pre>'); }
  };
  const cb = $('#exCsv'); if (cb) cb.onclick = () => {
    const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const rows = [['날짜', '내용', '분류', '낸 사람', '반반', '결제', '면세', '엔', '원(환산)']].concat(ex.map(e => [e.d, e.t || '', e.cat, e.who, e.split ? 'O' : '', ({ cash: '현금', card: '카드', ic: '교통카드' })[e.pay] || '', e.tf ? 'O' : '', e.jpy, Math.round(e.jpy * rate)]));
    const blob = new Blob(['\ufeff' + rows.map(r => r.map(q).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'sapporo-expenses-' + jstDate() + '.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  };
  const y = $('#cv_y'), w = $('#cv_w');
  y.oninput = () => { const v = Number(y.value.replace(/[^\d.]/g, '')); w.value = v ? Math.round(v * rate).toLocaleString('ko-KR') : ''; };
  w.oninput = () => { const v = Number(w.value.replace(/[^\d.]/g, '')); y.value = v ? Math.round(v / rate).toLocaleString('ja-JP') : ''; };
  $('#exf').addEventListener('submit', e => {
    e.preventDefault();
    const v = Number($('#ex_y').value.replace(/[^\d.]/g, '')); if (!v) { toast('금액을 넣어 주세요'); return; }
    (S.exp = S.exp || []).push({ id: Date.now().toString(36), d: jstDate(), jpy: v, cat: $('#ex_c').value, t: $('#ex_t').value.trim(), who: (S.lastWho = $('#ex_w').value), split: $('#ex_s').value === '1', tf: $('#ex_tf').value === '1' || undefined, pay: (S.lastPay = $('#ex_p').value) });
    save(); renderWallet(); toast('기록했어요');
  });
  $('#viewWallet').querySelectorAll('[data-exdel]').forEach(b => b.onclick = () => { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = '삭제?'; return; } S.exp = (S.exp || []).filter(e => e.id !== b.dataset.exdel); save(); renderWallet(); });
}

/* ---------- 하루 사진 콜라주 ---------- */
function collage(day) {
  const d = (S.diary || {})[day.id] || {}, itemPh = dayItems(day).map(it => S.photos[it.id]).filter(Boolean);
  const ph = itemPh.concat(d.photos || []).slice(0, 9);
  if (!ph.length) { toast('먼저 일정이나 오늘의 기록에 사진을 넣어 주세요'); return; }
  const W = 1080, H = 1350, top = 170, bot = 120, gap = 8, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#f6f3ee'; g.fillRect(0, 0, W, H);
  const F = '"IBM Plex Sans KR","Noto Sans KR","Apple SD Gothic Neo",sans-serif', idx = TRIP.days.findIndex(x => x.id === day.id) + 1, dt = new Date(day.date + 'T00:00:00');
  g.fillStyle = '#00965a'; g.font = '700 40px ' + F; g.fillText(idx + '일차 · ' + (dt.getMonth() + 1) + '/' + dt.getDate() + ' (' + DOW[dt.getDay()] + ')', 48, 78);
  g.fillStyle = '#16221c'; g.font = '700 52px ' + F; let t = day.title; while (g.measureText(t).width > W - 96 && t.length > 2) t = t.slice(0, -1); g.fillText(t === day.title ? t : t + '…', 48, 140);
  const n = ph.length, cols = n === 1 ? 1 : n <= 4 ? 2 : 3, rows = Math.ceil(n / cols), cw = (W - 96 - gap * (cols - 1)) / cols, ch = (H - top - bot - gap * (rows - 1)) / rows;
  let done = 0;
  const fin = () => {
    const line = (d.text || '').split('\n')[0];
    g.fillStyle = '#5b6b63'; g.font = '500 32px ' + F; let l = line || '근민 · 호원 삿포로 여행'; while (g.measureText(l).width > W - 96 && l.length > 2) l = l.slice(0, -1); g.fillText(l, 48, H - 50);
    c.toBlob(async blob => {
      const name = 'sapporo-day' + idx + '-collage.jpg';
      try { const f = new File([blob], name, { type: 'image/jpeg' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: idx + '일차 사진' }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast('콜라주를 저장했어요');
    }, 'image/jpeg', 0.9);
  };
  ph.forEach((src, i) => { const im = new Image(); im.onload = im.onerror = () => {
    if (im.naturalWidth) { const x = 48 + (i % cols) * (cw + gap), y = top + Math.floor(i / cols) * (ch + gap); let w = n === 3 && i === 2 ? W - 96 : cw;
      const r = Math.max(w / im.naturalWidth, ch / im.naturalHeight), sw = w / r, sh = ch / r; g.save(); g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, ch, 18); else g.rect(x, y, w, ch); g.clip(); g.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, x, y, w, ch); g.restore(); }
    if (++done === n) fin(); }; im.src = src; });
}

/* ---------- 여행 결산 이미지 ---------- */
function recapCard() {
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const F = '"IBM Plex Sans KR","Noto Sans KR","Apple SD Gothic Neo",sans-serif';
  const ex = S.exp || [], spent = ex.reduce((a, e) => a + e.jpy, 0), B = S.bingo || {}, lines = BINGO_LINES.filter(l => l.every(i => B[i])).length;
  const pics = Object.keys(S.photos || {}).length + Object.values(S.diary || {}).reduce((a, d) => a + ((d && d.photos) || []).length, 0);
  const ate = CHECKS.eat ? CHECKS.eat.items.filter((_, i) => S.check && S.check['eat' + i]).length : 0;
  const rated = []; TRIP.days.forEach((_, i) => dayItems(getDay(i)).forEach(it => { const a = rateAvg(it.id); if (a) rated.push([Number(a), it.place || it.title]); })); rated.sort((a, b) => b[0] - a[0]);
  const cats = {}; ex.forEach(e => { cats[e.cat] = (cats[e.cat] || 0) + e.jpy; }); const top = Object.entries(cats).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0e2236'); bg.addColorStop(1, '#1d4a63'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  let seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280; g.fillStyle = 'rgba(255,255,255,.3)'; for (let i = 0; i < 90; i++) { g.beginPath(); g.arc(rnd() * W, rnd() * H, 1.5 + rnd() * 3, 0, 7); g.fill(); }
  const fit = (t, w) => { let x = t; while (g.measureText(x).width > w && x.length > 2) x = x.slice(0, -1); return x === t ? t : x + '…'; };
  g.fillStyle = '#9fe3c4'; g.font = '700 36px ' + F; g.fillText('2027.1.23 ~ 1.27 · 4박 5일', 60, 100);
  g.fillStyle = '#fff'; g.font = '800 76px ' + F; g.fillText('우리의 삿포로 결산', 60, 190);
  g.fillStyle = 'rgba(255,255,255,.75)'; g.font = '500 34px ' + F; g.fillText(TRIP.people || '근민 · 호원', 60, 245);
  const stat = [['쓴 돈', yen(spent), won(spent * rate)], ['1인 약', yen(spent / 2), won(spent * rate / 2)], ['사진', pics + '장', ''], ['먹어 본 것', ate + '가지', ''], ['별점 준 곳', rated.length + '곳', ''], ['커플 빙고', lines + '줄', Object.keys(B).length + '/9칸']];
  stat.forEach(([k, v, sub], i) => { const x = 60 + (i % 2) * 490, y = 300 + Math.floor(i / 2) * 170; g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); if (g.roundRect) g.roundRect(x, y, 470, 150, 24); else g.rect(x, y, 470, 150); g.fill();
    g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '500 28px ' + F; g.fillText(k, x + 28, y + 46); g.fillStyle = '#fff'; g.font = '800 52px ' + F; g.fillText(fit(v, 420), x + 28, y + 108); if (sub) { g.fillStyle = 'rgba(255,255,255,.6)'; g.font = '500 24px ' + F; g.fillText(sub, x + 28, y + 138); } });
  let y = 845; g.fillStyle = '#9fe3c4'; g.font = '700 34px ' + F; g.fillText('우리 별점 베스트', 60, y); y += 56;
  if (rated.length) rated.slice(0, 3).forEach((r, i) => { g.fillStyle = '#fff'; g.font = '600 36px ' + F; g.fillText(fit((i + 1) + '. ' + r[1], 760), 60, y); g.fillStyle = '#ffd166'; g.fillText('★' + r[0], 880, y); y += 54; });
  else { g.fillStyle = 'rgba(255,255,255,.6)'; g.font = '500 30px ' + F; g.fillText('일정 상세에서 별점을 주면 여기에 나와요', 60, y); y += 54; }
  if (top.length && spent) { y += 30; g.fillStyle = '#9fe3c4'; g.font = '700 34px ' + F; g.fillText('어디에 썼나', 60, y); y += 30;
    top.forEach(([k, v]) => { const w = Math.max(8, 600 * v / top[0][1]); g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '500 28px ' + F; g.fillText(k, 60, y + 34); g.fillStyle = '#00b36b'; g.fillRect(300, y + 12, w, 26); g.fillStyle = '#fff'; g.font = '600 26px ' + F; g.fillText(Math.round(v * 100 / spent) + '%', 300 + w + 14, y + 34); y += 50; }); }
  g.fillStyle = 'rgba(255,255,255,.5)'; g.font = '500 26px ' + F; g.fillText('geunminmaker.github.io/sapporo', 60, H - 50);
  c.toBlob(async blob => {
    const name = 'sapporo-recap.png';
    try { const f = new File([blob], name, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: '삿포로 여행 결산' }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast('결산 이미지를 저장했어요');
  }, 'image/png');
}

/* ---------- 기차에서 둘이 할 것 ---------- */
const TALK = ['이번 여행에서 제일 기대되는 순간은?', '처음 만난 날 서로의 첫인상은?', '지금까지 먹은 것 중 1등은? (이유도)', '다음에 같이 가고 싶은 나라는?', '10년 뒤 겨울엔 어디서 뭘 하고 있을까?', '상대방이 제일 귀여웠던 순간은?', '오늘 찍은 사진 중 하나만 남긴다면?', '삿포로에서 살면 하고 싶은 것 하나', '여행에서 꼭 지키고 싶은 우리만의 규칙은?', '서로에게 고마웠던 일 하나씩', '둘만 아는 웃긴 일 베스트 3', '눈 오는 날 하면 좋은 데이트는?', '내일 일정에서 하나만 바꾼다면?', '상대방이 모르는 나의 작은 취향 하나', '한국 가서 제일 먼저 먹고 싶은 것', '이번 여행 한 단어로 표현하면?', '여행 중 상대방의 새로 발견한 모습은?', '기념품 하나만 산다면 뭘?', '어머님께 드릴 선물 아이디어 회의', '오늘 별점 5개 줄 곳은?'];
const WORDS = [['고마워요', 'ありがとう', '아리가토'], ['맛있다', 'おいしい', '오이시이'], ['춥다', 'さむい', '사무이'], ['예쁘다', 'きれい', '키레이'], ['눈(내리는 눈)', 'ゆき', '유키'], ['좋아해', 'すき', '스키'], ['건배', 'かんぱい', '칸파이'], ['귀엽다', 'かわいい', '카와이'], ['따뜻하다', 'あたたかい', '아타타카이'], ['얼마예요?', 'いくらですか', '이쿠라데스카'], ['배불러', 'おなかいっぱい', '오나카 잇파이'], ['또 올게요', 'またきます', '마타 키마스']];
function talkHtml() {
  return '<h3>기차에서 둘이 할 것</h3><p class="muted" style="margin-top:0">아사히카와 가는 특급(약 1시간 25분)이나 공항 열차에서 심심할 때.</p><div class="box talk"><h4>질문 카드</h4><p id="talkQ" class="talkq">버튼을 눌러 질문을 뽑아요</p><div class="btns"><button type="button" class="btn sm pri" id="talkBtn">질문 뽑기</button></div></div>' +
    '<div class="box talk"><h4>일본어 한 단어 퀴즈</h4><p id="wordQ" class="talkq">한국어를 보고 일본어로 말해 봐요</p><p id="wordA" class="muted" hidden></p><div class="btns"><button type="button" class="btn sm pri" id="wordBtn">문제</button><button type="button" class="btn sm" id="wordAns">정답 보기</button></div></div>' +
    '<div class="box talk"><h4>계산대 금액 듣기 연습</h4><p class="muted" style="margin:0 0 6px">점원이 말하는 금액을 듣고 숫자로 적어 봐요. 소리가 안 나면 무음 모드를 꺼 주세요.</p><div class="row2"><label class="fld"><span>들은 금액 (엔)</span><input id="prQ" inputmode="numeric" placeholder="예: 1280"></label><div class="btns" style="align-self:end"><button type="button" class="btn sm pri" id="prPlay">듣기</button><button type="button" class="btn sm" id="prChk">확인</button></div></div><p id="prA" aria-live="polite" style="margin:6px 0 0"></p></div>';
}
/* 서로에게 쓰는 편지 (타임캡슐). 이 휴대폰에만 저장, 공유 동기화에 넣지 않음 */
const LETTER_AT = [['2027-01-27T20:00', '마지막 날 밤 (1/27 20시)'], ['2027-02-03T20:00', '다녀오고 1주일 (2/3)'], ['2027-02-27T20:00', '다녀오고 한 달 (2/27)']];
function letterHtml() {
  const L = S.letter || {}, at = L.at ? Date.parse(L.at + ':00+09:00') : 0, now = Date.now();
  let body;
  if (L.sealed && now < at && !L.edit) { const d = Math.ceil((at - now) / 864e5);
    body = '<p class="talkq">🔒 ' + esc(L.from || '') + '의 편지가 봉인돼 있어요</p><p class="muted" style="margin:0 0 6px">' + esc((LETTER_AT.find(x => x[0] === L.at) || [, L.at])[1]) + '에 열려요 · ' + (d <= 1 ? '곧 열려요' : d + '일 남음') + '. 그때 이 앱을 열면 읽고 상대에게 보낼 수 있어요.</p><div class="btns"><button type="button" class="btn sm" id="ltEdit">고쳐 쓰기</button></div>'; }
  else if (L.sealed && now >= at) body = '<p class="muted" style="margin:0 0 6px">💌 ' + esc(L.from || '') + '의 편지가 열렸어요</p><p class="ltxt">' + esc(L.text || '').replace(/\n/g, '<br>') + '</p><div class="btns"><button type="button" class="btn sm pri" id="ltSend">상대에게 보내기</button><button type="button" class="btn sm" id="ltNew">새로 쓰기</button></div>';
  else body = '<p class="muted" style="margin:0 0 6px">여행 중에 상대에게 하고 싶은 말을 적고 봉인하면, 정한 날까지 내용이 안 보여요. 이 휴대폰에만 저장되고 일정 공유에는 안 들어가요.</p>' +
    '<div class="seg" id="ltFrom">' + ['근민', '호원'].map(w => '<button type="button" data-ltfrom="' + w + '" class="' + (L.from === w ? 'on' : '') + '">' + w + '이 씀</button>').join('') + '</div>' +
    '<label class="fld"><span>편지</span><textarea id="ltText" rows="5" maxlength="2000" placeholder="오늘 고마웠던 것, 하고 싶은 말">' + esc(L.text || '') + '</textarea></label>' +
    '<div class="seg" id="ltAt">' + LETTER_AT.map(([v, t]) => '<button type="button" data-ltat="' + v + '" class="' + ((L.at || LETTER_AT[0][0]) === v ? 'on' : '') + '">' + t + '</button>').join('') + '</div>' +
    '<div class="btns"><button type="button" class="btn sm pri" id="ltSeal">봉인하기</button></div>';
  return '<div class="box talk letter"><h4>타임캡슐 편지</h4>' + body + '</div>';
}
function letterRerender() { const y = window.scrollY; renderInfo(); window.scrollTo(0, y); }
document.addEventListener('click', async e => {
  const L = S.letter = S.letter || {};
  const keep = () => { const t = $('#ltText'); if (t) L.text = t.value; };
  const f = e.target.closest('[data-ltfrom]'); if (f) { keep(); L.from = f.dataset.ltfrom; save(); letterRerender(); return; }
  const a = e.target.closest('[data-ltat]'); if (a) { keep(); L.at = a.dataset.ltat; save(); letterRerender(); return; }
  if (e.target.closest('#ltSeal')) { keep(); if (!(L.text || '').trim()) { toast('편지를 먼저 적어 주세요'); return; } if (!L.from) { toast('누가 쓰는지 골라 주세요'); return; } L.at = L.at || LETTER_AT[0][0]; L.sealed = 1; delete L.edit; save(); toast('봉인했어요 🔒'); letterRerender(); return; }
  if (e.target.closest('#ltEdit')) { L.edit = 1; L.sealed = 0; save(); letterRerender(); return; }
  if (e.target.closest('#ltNew')) { S.letter = { from: L.from }; save(); letterRerender(); return; }
  if (e.target.closest('#ltSend')) { const t = '[삿포로 타임캡슐 편지 · ' + (L.from || '') + ']\n' + (L.text || '');
    if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (x) { if (x && x.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(t); toast('복사했어요. 카톡에 붙여넣기 하세요'); } catch (x) { openSheet('<h2>편지</h2><pre class="hello">' + esc(t) + '</pre>'); } }
});
document.addEventListener('input', e => { if (e.target.id === 'ltText') { S.letter = S.letter || {}; S.letter.text = e.target.value; save(); } });
/* 일본어 숫자 읽기 (0~99,999) */
function jaYomi(n) {
  const D = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
  const man = Math.floor(n / 10000), r = n % 10000, th = Math.floor(r / 1000), hu = Math.floor(r % 1000 / 100), te = Math.floor(r % 100 / 10), on = r % 10;
  let t = man ? D[man] + 'まん' : '';
  if (th) t += ({ 1: 'せん', 3: 'さんぜん', 8: 'はっせん' })[th] || D[th] + 'せん';
  if (hu) t += ({ 1: 'ひゃく', 3: 'さんびゃく', 6: 'ろっぴゃく', 8: 'はっぴゃく' })[hu] || D[hu] + 'ひゃく';
  if (te) t += (te === 1 ? '' : D[te]) + 'じゅう';
  if (on) t += D[on];
  return (t || 'ぜろ') + 'えん';
}
function newPrice() { const k = Math.random(); return k < .35 ? (Math.floor(Math.random() * 9) + 1) * 100 + [0, 30, 50, 80, 90][Math.floor(Math.random() * 5)] : k < .8 ? (Math.floor(Math.random() * 90) + 10) * 100 + [0, 20, 50, 80][Math.floor(Math.random() * 4)] : (Math.floor(Math.random() * 40) + 10) * 1000 + Math.floor(Math.random() * 10) * 100; }
document.addEventListener('click', e => {
  if (e.target.closest('#talkBtn')) { let i; do { i = Math.floor(Math.random() * TALK.length); } while (TALK.length > 1 && i === talkHtml.last); talkHtml.last = i; $('#talkQ').textContent = TALK[i]; }
  if (e.target.closest('#wordBtn')) { const i = Math.floor(Math.random() * WORDS.length); talkHtml.w = i; $('#wordQ').textContent = WORDS[i][0]; const a = $('#wordA'); a.hidden = true; a.textContent = WORDS[i][1] + ' (' + WORDS[i][2] + ')'; }
  if (e.target.closest('#prPlay')) { if (talkHtml.p == null || talkHtml.pDone) { talkHtml.p = newPrice(); talkHtml.pDone = false; $('#prA').textContent = ''; $('#prQ').value = ''; } sayJa(talkHtml.p + '円'); }
  if (e.target.closest('#prChk')) { const p = talkHtml.p, a = $('#prA'); if (p == null) { a.textContent = '먼저 "듣기"를 눌러요'; return; } const v = Number($('#prQ').value.replace(/[^\d]/g, '')); talkHtml.pDone = true; a.innerHTML = (v === p ? '✅ 정답! ' : '❌ 정답은 ') + '<b>' + yen(p) + '</b> · ' + jaYomi(p) + ' (' + jaNum(p) + '엔) <span class="muted">(다시 "듣기"를 누르면 새 문제)</span>'; }
  if (e.target.closest('#wordAns')) { const a = $('#wordA'); if (talkHtml.w == null) return; a.hidden = false; }
});

/* ---------- 만날 약속 · 내 위치 보내기 ---------- */
function meetHtml() {
  const m = S.meet; if (!m) return '';
  const left = toMin(m.t) - jstMin();
  if (m.d !== jstDate() || left < -30) { delete S.meet; save(); return ''; }
  return '<div class="nowcard meet' + (left <= 5 ? ' soon' : '') + '"><span class="lbl">만날 약속</span><b>' + esc(m.t) + ' · ' + esc(m.p) + '</b><div>' + (left > 0 ? left + '분 남았어요' : left === 0 ? '지금이에요' : (-left) + '분 지났어요') + '</div><div class="btns" style="margin-top:8px"><button type="button" class="btn sm" id="meSend">약속 보내기</button><button type="button" class="btn sm" id="meLoc">내 위치 보내기</button><button type="button" class="btn sm" id="meetDone">만났어요</button></div></div>';
}
function sendMyLoc() {
  if (!navigator.geolocation) { toast('위치를 쓸 수 없는 기기예요'); return; }
  toast('위치 찾는 중…');
  navigator.geolocation.getCurrentPosition(async pos => {
    const la = pos.coords.latitude.toFixed(5), lo = pos.coords.longitude.toFixed(5), url = 'https://maps.google.com/?q=' + la + ',' + lo, txt = '나 여기 있어 (' + fmt(jstMin()) + ')';
    try { if (navigator.share) { await navigator.share({ title: '내 위치', text: txt, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(txt + ' ' + url); toast('위치 링크를 복사했어요. 카톡에 붙여 넣기'); } catch (e) { openSheet('<div class="box"><h4>이 링크를 보내 주세요</h4><p style="word-break:break-all">' + esc(txt + ' ' + url) + '</p></div>'); }
  }, () => toast('위치 권한이 필요해요'), { enableHighAccuracy: true, timeout: 15000 });
}
document.addEventListener('click', e => {
  if (e.target.closest('#meLoc')) sendMyLoc();
  if (e.target.closest('#meSend') && S.meet) { const t = S.meet.t + ' ' + S.meet.p + '에서 만나요'; (navigator.share ? navigator.share({ text: t }).catch(() => {}) : navigator.clipboard.writeText(t).then(() => toast('복사했어요. 카톡에 붙여 넣기')).catch(() => toast(t))); }
  if (e.target.closest('#meetDone')) { delete S.meet; save(); render(); toast('반가워요!'); }
});

/* ---------- 방향 화살표 (GPS + 나침반, 인터넷 없이) ---------- */
function bearing(a, b, c, d) { const r = Math.PI / 180, y = Math.sin((d - b) * r) * Math.cos(c * r), x = Math.cos(a * r) * Math.sin(c * r) - Math.sin(a * r) * Math.cos(c * r) * Math.cos((d - b) * r); return (Math.atan2(y, x) / r + 360) % 360; }
function compassSheet(lat, lon, name) {
  openSheet('<h2>' + esc(name) + ' 방향</h2><div class="comp"><svg viewBox="0 0 200 200" width="220" height="220" aria-hidden="true"><circle cx="100" cy="100" r="92" fill="none" stroke="var(--line)" stroke-width="4"/><g id="compArrow"><path d="M100 18 L128 110 L100 92 L72 110 Z" fill="#00965a"/><path d="M100 92 L128 110 L100 182 L72 110 Z" fill="var(--line)"/></g></svg><p id="compDist" class="compd">위치 찾는 중…</p><p id="compNote" class="muted" style="font-size:13px">휴대폰을 평평하게 들고 화살표 쪽으로 걸어가요. GPS와 나침반만 써서 인터넷이 없어도 돼요.</p></div>');
  let me = null, head = null; const ar = $('#compArrow');
  const draw = () => { if (!me) return; const br = bearing(me.lat, me.lon, lat, lon), km = distKm(me.lat, me.lon, lat, lon); ar.setAttribute('transform', 'rotate(' + ((head == null ? br : br - head) % 360) + ' 100 100)'); $('#compDist').textContent = (km < 1 ? Math.round(km * 1000) + 'm' : km.toFixed(1) + 'km') + ' · 걸어서 약 ' + Math.max(1, Math.round(km * 1300 / 75)) + '분'; $('#compNote').textContent = head == null ? '나침반을 못 읽어서 "위쪽 = 북쪽" 기준으로 보여 줘요. 지도 앱의 북쪽과 맞춰 보세요.' : '휴대폰을 평평하게 들고 화살표 쪽으로 걸어가요. 직선 방향이라 실제 길은 돌아갈 수 있어요.'; };
  const onOri = e => { const h = e.webkitCompassHeading != null ? e.webkitCompassHeading : (e.absolute && e.alpha != null ? 360 - e.alpha : null); if (h != null) { head = h; draw(); } };
  window.addEventListener('deviceorientationabsolute', onOri); window.addEventListener('deviceorientation', onOri);
  const wid = navigator.geolocation ? navigator.geolocation.watchPosition(p => { me = { lat: p.coords.latitude, lon: p.coords.longitude }; draw(); }, () => { $('#compDist').textContent = '위치 권한이 필요해요'; }, { enableHighAccuracy: true, maximumAge: 5000 }) : null;
  window.__compStop = () => { window.removeEventListener('deviceorientationabsolute', onOri); window.removeEventListener('deviceorientation', onOri); if (wid != null) navigator.geolocation.clearWatch(wid); };
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-compass]'); if (!b) return;
  try { if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') await DeviceOrientationEvent.requestPermission(); } catch (x) {}
  const [la, lo] = b.dataset.compass.split(',').map(Number); compassSheet(la, lo, b.dataset.cname || '다음 장소');
});

/* ---------- 저장 공간 ---------- */
function storeHtml() {
  let len = 0; try { len = (localStorage.getItem(KEY) || '').length; } catch (e) {}
  const lim = 5e6, pct = Math.min(100, len / lim * 100), mb = (len / 1e6).toFixed(1);
  const nPh = Object.keys(S.photos || {}).length + Object.values(S.diary || {}).reduce((a, x) => a + ((x && x.photos) || []).length, 0), nDoc = Object.keys(S.docs || {}).length;
  const lb = S.lastBackup ? Math.floor((Date.now() - S.lastBackup) / 864e5) : null;
  return '<div class="box store"><h4>이 휴대폰 저장 공간</h4><div class="bar"><span>사용</span><i style="width:' + pct.toFixed(1) + '%' + (pct > 80 ? ';background:var(--red)' : '') + '"></i><b>' + Math.round(pct) + '%</b></div>' +
    '<p class="muted" style="margin:6px 0 0">약 ' + mb + 'MB / 5MB · 일정 사진 ' + nPh + '장' + (nDoc ? ' · 캡처 ' + nDoc + '장' : '') + '. 사진이 많아지면 꽉 찰 수 있어요. 80%가 넘으면 파일로 내보내고 오래된 사진을 지워 주세요.</p>' +
    '<p style="margin:6px 0 0">' + (lb == null ? '<b>아직 백업한 적이 없어요.</b> 아래 "내보내기"로 파일을 한 번 저장해 두세요.' : '마지막 백업: ' + (lb === 0 ? '오늘' : lb + '일 전')) + '</p></div>';
}

/* ---------- 새로 생긴 기능 (한 번만) ---------- */
const WHATS_NEW = { v: '2026-11-30h', items: ['방금: 날짜마다 "이 날 돈 나가는 곳"(어디서 얼마, 분류별 합계, 실제 쓴 돈 비교)과 일정 카드의 💴 금액, 일정 상세의 "여기서 쓸 일본어"(공항·역·버스·택시·온천·동물원·라멘집·시장·편의점·썰매장·전망대 등 16곳 90문장), 아침식사 일정 빼기, 글씨·간격 읽기 쉽게', '조금 전: ⚡ 메뉴에 나가기 전 30초 체크·귀국 날 결항 대처, 비행기 결항·지연 대처 순서, Visit Japan Web 등록 순서, eSIM·로밍 준비, 드럭스토어 쇼핑 요령, ATM 출금 순서, 특급 운휴 시 고속버스 대안, 가게 쉬는 시간(브레이크 타임) 표시, 새 장소(히쓰지가오카 스노파크·멘야 사이미·사무라이 스프카레), 아카렌가·T38·TV탑·로이스·시키사이노오카 최신 정보, 콘센트 100V 정정', '그 전: 늦어졌을 때 지금 카드에서 바로 일정 밀기, 택시 화면을 길 묻기로 바꾸기, 가격표 계산기에 점원이 말하는 금액 발음, 노선버스 타는 법(정리권), 라멘집 주문 순서(식권기·면 익힘), 일본 매너 9가지, 기온별 옷차림, 충전 일본어·보조배터리 대여, 삿포로역 관광안내소, 도산코 플라자(역 안 특산품 가게)', '그 전: 오른쪽 아래 ⚡ 빠른 메뉴(숙소 길·택시, QR 캡처, 지출, 위치, 내 근처, 일본어 즐겨찾기, 비상 연락처, 번역·크게 보여 주기), 일본어 ☆ 즐겨찾기, 한 번 더 누르면 천천히 읽기, 메뉴판·점원 말 일본어, 스스키노 밤 안전, 출발·귀국일 비행기 카운트다운, 이 장소 보내기, 지출 입력 때 누가·어떻게 냈는지 기억', '그 전: 타임캡슐 편지, 바꾼 일정 목록(하나씩 되돌리기), 동전 세기, 날짜별 실제 지출 vs 예상, 비행기 실시간 운항 확인, 김해 출발·도착 날씨, 밤 수족관 AOAO SAPPORO(가볼곳·4일차 Plan B), 조잔케이 버스 타는 곳(27번 승차장) 정정', '그 전: 빙판 주의 자동 경고(녹았다 어는 날·어는 비), 구급 상담 #7119(한국어 통역)·야간 외국인 진료 병원, 화면 안 꺼지게 설정, 목표 환율 알림, 날짜별 오늘의 일본어, 지출 빠른 입력 버튼, 식당 일본어 추가', '그 전: 지하철·노면전차 신용카드 터치 결제와 하루 상한, 지갑 가격표 계산기(税抜→세금 포함), 정보 탭 안에서 찾기, 열차 좌석 메모(🎫), 계산대 금액 듣기 연습, 여행 기록 파일 저장, 이동 빠듯 경고, 오프라인 준비 확인, 기상 경보 링크·JR 안내 일본어, 옷·신발 사이즈표, 삿포로 지하상가', '지갑: 선물 장부, 짐 무게, 교통카드 잔액 계획, 지갑 속 현금, 정산 내역 보내기, 엔·원 금액표', '일정 상세: 가게 전화, 메뉴판 번역, 예약 일본어, 줄 서기 타이머, 여기서 쓴 돈 바로 기록, 숙소에서 택시 요금', '일정 탭: 저녁 "내일 준비" 카드, 잠금화면용 일정 이미지, 일정 읽어 주기, 하루 사진 콜라주, 여행 결산 이미지', '정보 탭: 기능 안내, 지하철 개념도, 비상 전화 버튼, 지진 대처, 한국 입국 세관, 지도 파일(KML) 저장, 귀국 전날 짐 정리', '확인한 정보: 맥주박물관 유료(¥1,000), 신치토세 연결 시설 3층 공사, 아사히야마 1/25 개원, 시계탑 ¥350, 삿포로 택시 기본요금 ¥600(2025.12 개정), 노면전차 ¥230, 공항버스 ¥1,500, 특급 전석 지정석, 다키노 튜브 썰매는 눈 쌓여야 개장, 청의호수 18:05 막차 가능성', '가볼 곳: 라멘 요코초, 스프카레 Suage+ (4일차 저녁 선택지에도 추가), 숙소 후보 비교표', '따로 다닐 때: 만날 약속 카드, 약속·내 위치 카톡으로 보내기 / 인터넷 없이 쓰는 방향 화살표', '정보 탭: 기차에서 둘이 할 질문 카드·일본어 퀴즈, 일본어 문장 찾기(48개) / 지갑: 환전 권장액'] };
function whatsNewHtml() {
  if (S.seenNew === WHATS_NEW.v) return '';
  return '<div class="nowcard wnew"><span class="lbl">새로 생긴 기능</span><p class="wfirst" title="눌러서 전체 보기" onclick="this.classList.toggle(\'full\')">' + esc(WHATS_NEW.items[0]) + '</p>' + (WHATS_NEW.items.length > 1 ? '<details class="wmore"><summary>그 전에 생긴 것 ' + (WHATS_NEW.items.length - 1) + '묶음 더 보기</summary><ul>' + WHATS_NEW.items.slice(1).map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></details>' : '') + '<div class="btns"><button type="button" class="btn sm" id="wnOk">확인했어요</button><button type="button" class="btn sm" id="wnGuide">기능 안내 보기</button></div></div>';
}

/* ---------- 줄 서기 타이머 ---------- */
function queueHtml() {
  const q = S.queue; if (!q) return '';
  const m = Math.max(0, Math.floor((Date.now() - q.t) / 60000));
  const f = findItem(q.id); const alts = [];
  if (f && f.raw && f.raw.options) { const ci = S.choice[q.id] ?? 0; f.raw.options.forEach((o, i) => { if (i !== ci) alts.push('<button type="button" class="chip" data-qalt="' + i + '">' + esc(o.name.replace(/\s*\(.*$/, '')) + '</button>'); }); }
  return '<div class="alert ' + (m >= 30 ? 'red' : 'amb') + ' queue"><b>' + esc(q.name) + '</b> 줄 선 지 <b>' + m + '분</b>' + (m >= 30 ? ' · 30분 넘었어요. 다른 후보도 생각해 보세요' : '') +
    (alts.length ? '<div class="qalts">다른 후보로 바꾸기: ' + alts.join('') + '</div>' : '') +
    '<div class="btns"><button type="button" class="btn sm" id="qIn">들어갔어요</button><button type="button" class="btn sm" id="qOut">포기</button></div></div>';
}
function bindQueue() {
  const q = S.queue; if (!q) return;
  const done = (keep) => { if (keep) { S.qlog = S.qlog || {}; S.qlog[q.id] = Math.floor((Date.now() - q.t) / 60000); } delete S.queue; save(); render(); };
  const a = $('#qIn'); if (a) a.onclick = () => { done(true); toast('맛있게 드세요!'); };
  const b = $('#qOut'); if (b) b.onclick = () => done(false);
  document.querySelectorAll('[data-qalt]').forEach(x => x.onclick = () => { S.choice[q.id] = Number(x.dataset.qalt); delete S.queue; save(); render(); toast('후보를 바꿨어요. 일정에 반영했어요'); });
}

/* ---------- 잠금화면용 일정 이미지 ---------- */
function wallpaper(day, items, w) {
  const W = 1170, H = 2532, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0e2236'); bg.addColorStop(1, '#16384f'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  g.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 140; i++) { g.beginPath(); g.arc(rnd() * W, rnd() * H, 2 + rnd() * 5, 0, 7); g.fill(); }
  const F = '"IBM Plex Sans KR","Noto Sans KR","Apple SD Gothic Neo",sans-serif';
  const fit = (t, max) => { if (g.measureText(t).width <= max) return t; while (t.length > 1 && g.measureText(t + '…').width > max) t = t.slice(0, -1); return t + '…'; };
  const idx = TRIP.days.findIndex(x => x.id === day.id) + 1, dt = new Date(day.date + 'T00:00:00');
  let y = 930; g.textAlign = 'left';
  g.fillStyle = '#9fd3ff'; g.font = '600 46px ' + F; g.fillText(idx + '일차 · ' + (dt.getMonth() + 1) + '/' + dt.getDate() + ' (' + DOW[dt.getDay()] + ')' + (w && w.hi != null ? '   ' + WXI(w.code) + ' ' + Math.round(w.lo) + '° / ' + Math.round(w.hi) + '°' : ''), 90, y);
  y += 84; g.fillStyle = '#fff'; g.font = '700 66px ' + F; g.fillText(fit(day.title, W - 180), 90, y);
  y += 60; g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(90, y); g.lineTo(W - 90, y); g.stroke();
  const list = items.slice(0, 16), lh = Math.min(92, Math.floor((H - 260 - y) / Math.max(1, list.length)));
  const fs = Math.min(46, lh - 34);
  y += lh * 0.85;
  list.forEach(it => {
    g.fillStyle = '#9fd3ff'; g.font = '700 ' + fs + 'px ' + F; g.fillText(it.time || '', 90, y);
    g.fillStyle = '#fff'; g.font = '500 ' + fs + 'px ' + F; g.fillText(fit(it.title + (it.place ? ' · ' + it.place : ''), W - 330), 290, y);
    y += lh;
  });
  if (items.length > list.length) { g.fillStyle = 'rgba(255,255,255,.6)'; g.font = '500 36px ' + F; g.fillText('외 ' + (items.length - list.length) + '개', 290, y); }
  g.fillStyle = 'rgba(255,255,255,.45)'; g.font = '500 32px ' + F; g.textAlign = 'center'; g.fillText('근민 · 호원 삿포로 여행', W / 2, H - 150);
  c.toBlob(async blob => {
    const name = 'sapporo-day' + idx + '.png';
    try { const f = new File([blob], name, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: idx + '일차 일정' }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    toast('이미지를 저장했어요. 사진 앱에서 배경화면으로 지정하세요');
  }, 'image/png');
}

/* ---------- 지갑 속 현금 ---------- */
/* 동전 세기: 남은 동전 합계를 알면 귀국 전에 딱 맞춰 쓰기 쉬움 */
const COINS = [500, 100, 50, 10, 5, 1];
function coinHtml() { const c = S.coins || {}, tot = COINS.reduce((a, v) => a + v * (c[v] || 0), 0);
  return '<details class="coins"' + (tot ? ' open' : '') + '><summary>동전 세기' + (tot ? ' · <b id="coinTot">' + yen(tot) + '</b>' : '') + '</summary><p class="muted" style="margin:4px 0 6px">한국에선 엔화 동전을 거의 바꿔 주지 않아요. 몇 개씩 있는지 적으면 합계가 나와요. 마지막 날 편의점·공항에서 동전부터 내고 모자란 건 카드로.</p><div class="coing">' +
    COINS.map(v => '<label><span>¥' + v + '</span><input inputmode="numeric" data-coin="' + v + '" value="' + (c[v] || '') + '" placeholder="0"></label>').join('') + '</div>' +
    (tot ? '<div class="btns"><button type="button" class="btn sm" id="coinClr">다 썼어요 (지우기)</button></div>' : '') + '</details>'; }
document.addEventListener('change', e => { const i = e.target.closest('[data-coin]'); if (!i) return; const n = Math.min(999, Number(i.value.replace(/[^\d]/g, '')) || 0); S.coins = S.coins || {}; if (n) S.coins[i.dataset.coin] = n; else delete S.coins[i.dataset.coin]; save(); const y = window.scrollY; renderWallet(); window.scrollTo(0, y); });
document.addEventListener('click', e => { if (e.target.closest('#coinClr')) { delete S.coins; save(); const y = window.scrollY; renderWallet(); window.scrollTo(0, y); toast('동전 기록을 지웠어요'); } });
function cashHtml(ex) {
  const c = S.cash || {}, used = { 근민: 0, 호원: 0 };
  ex.forEach(e => { if (e.pay === 'cash' && used[e.who] != null) used[e.who] += e.jpy; });
  const row = w => { const has = c[w] != null, left = (c[w] || 0) - used[w];
    return '<div class="bagr icr"><span>' + w + '</span><input inputmode="numeric" data-cash="' + w + '" value="' + (has ? c[w] : '') + '" placeholder="가진 엔"><b' + (has && left < 3000 ? ' style="color:var(--red)"' : '') + '>' + (has ? '남은 현금 ' + yen(left) : '현금 쓴 돈 ' + yen(used[w])) + '</b></div>'; };
  return '<div class="box cash"><h4>지갑 속 현금</h4><p class="muted" style="margin:0 0 6px">가져온(환전한) 엔 합계를 적으면, 결제를 "현금"으로 기록한 지출을 빼서 남은 현금을 보여 줘요. ATM에서 더 뽑으면 숫자를 늘려 주세요.</p>' + row('근민') + row('호원') +
    '<p class="muted" style="margin:6px 0 0">¥3,000 아래로 내려가면 빨간색. 아사히카와 버스·니조 시장·라멘집 일부는 현금만 받아요. 세븐일레븐 ATM에서 해외 카드로 엔을 뽑을 수 있어요.</p>' + coinHtml() + '</div>';
}

/* ---------- 교통카드 잔액 계획 ---------- */
// 교통카드(IC)로 낼 수 있는 일정 이동 요금 (1인). 특급 지정석·카파 라이너·아사히카와 버스·로프웨이는 제외
const ICF = { d1c: 1230, d1h: 210, d4b: 900, d4f: 230, d5c: 1230, b3b: 290, o4b: 750, o4i: 750 };
function icHtml() {
  const today = jstDate(); let sum = 0; const rows = [];
  TRIP.days.forEach((_, i) => { const d = getDay(i); if (d.date < today) return; dayItems(d).forEach(it => { if (ICF[it.id]) { sum += ICF[it.id]; rows.push((i + 1) + '일 ' + esc(it.id === 'd4f' ? '로프웨이 가는 노면전차' : it.title.replace(/\s*[·(].*$/, '')) + ' ' + yen(ICF[it.id])); } }); });
  const buf = 1500, need = sum + buf, ic = S.ic || {};
  const who = w => { const v = Number(ic[w]); const has = ic[w] != null && ic[w] !== ''; const lack = need - (v || 0);
    return '<div class="bagr icr"><span>' + w + ' 잔액</span><input inputmode="numeric" data-ic="' + w + '" value="' + (has ? v : '') + '" placeholder="엔"><b' + (has && lack > 0 ? ' style="color:var(--red)"' : '') + '>' + (!has ? '' : lack > 0 ? '약 ' + yen(Math.ceil(lack / 1000) * 1000) + ' 충전' : '충분해요') + '</b></div>'; };
  return '<div class="box ic"><h4>교통카드 잔액 계획 (1인)</h4><p style="margin:0 0 6px">앞으로 일정에서 교통카드로 낼 요금 <b>' + yen(sum) + '</b> + 즉흥 이동 여유 ' + yen(buf) + ' = <b>' + yen(need) + '</b></p>' + who('근민') + who('호원') +
    (rows.length ? '<details><summary>포함된 이동 ' + rows.length + '건</summary><ul style="margin:6px 0 0;padding-left:18px">' + rows.map(r => '<li>' + r + '</li>').join('') + '</ul></details>' : '') +
    '<p class="muted" style="margin:6px 0 0">JR 특급 지정석, 카파 라이너, 아사히카와 버스, 로프웨이는 따로 계산해서 빠져 있어요. 잔액은 개찰구·발매기 화면에서 확인, 충전은 역 발매기나 편의점 계산대에서 현금으로. 지하철은 신용카드 터치 결제로도 탈 수 있고 하루 상한(평일 ¥830, 주말 ¥520)이 있어요 (정보 탭 교통 꿀팁).</p></div>';
}
function bindIc() {
  $('#viewWallet').querySelectorAll('[data-ic]').forEach(i => i.onchange = () => { const v = i.value.replace(/[^\d]/g, ''); S.ic = S.ic || {}; if (v !== '') S.ic[i.dataset.ic] = Number(v); else delete S.ic[i.dataset.ic]; save(); renderWallet(); });
}

/* ---------- 짐 무게 ---------- */
const BAG_LIM = { c: 10, k: 15 };
function bagHtml() {
  const b = S.bag || {};
  const row = (who, k) => { const v = Number(b[who + k]) || 0, lim = BAG_LIM[k], pct = Math.min(100, v / lim * 100);
    return '<div class="bagr"><span>' + who + ' ' + (k === 'c' ? '기내' : '위탁') + '</span><input inputmode="decimal" data-bag="' + who + k + '" value="' + (v || '') + '" placeholder="kg"><i><em style="width:' + pct.toFixed(0) + '%' + (v > lim ? ';background:var(--red)' : '') + '"></em></i><b' + (v > lim ? ' style="color:var(--red)"' : '') + '>' + (v ? (v > lim ? '+' + (v - lim).toFixed(1) + 'kg 초과' : (lim - v).toFixed(1) + 'kg 남음') : lim + 'kg') + '</b></div>'; };
  return '<div class="box bag"><h4>짐 무게 (1인 기내 10kg · 위탁 15kg)</h4>' + ['근민', '호원'].map(w => row(w, 'c') + row(w, 'k')).join('') +
    '<p class="muted" style="margin:8px 0 0">호텔 프런트에서 저울을 빌릴 수 있는지 물어보세요: "はかりを借りられますか?" 위탁 추가는 에어부산 1/24 16:30까지(트립닷컴).</p>' +
    '<details><summary>기내·위탁 헷갈리는 것</summary><ul style="margin:6px 0 0;padding-left:18px"><li>잼·소스·수프카레 레토르트·요구르트는 <b>액체</b>예요. 100ml 넘으면 위탁으로</li><li>보조배터리·전자담배는 <b>기내만</b> (위탁 금지). 에어부산은 선반 대신 몸 가까이 보관</li><li>면세로 산 물건은 세관 확인 전까지 위탁에 넣지 않기</li><li>로이스 생초콜릿은 보냉백에 넣어 위탁해도 돼요 (기내도 가능)</li><li>스프레이·라이터는 개수 제한이 있어요. 칼·가위는 위탁으로</li></ul></details></div>';
}
function bindBag() {
  $('#viewWallet').querySelectorAll('[data-bag]').forEach(i => i.onchange = () => { const v = Number(i.value.replace(/[^\d.]/g, '')); S.bag = S.bag || {}; if (v) S.bag[i.dataset.bag] = v; else delete S.bag[i.dataset.bag]; save(); renderWallet(); });
}

/* ---------- 선물 장부 ---------- */
const GIFT_IDEAS = ['롯카테이 마르세이 버터샌드', '로이스 생초콜릿', '시로이 코이비토', '자가포쿠루', '기타카로 바움쿠헨', '오타루 유리 공예'];
function giftHtml() {
  const g = S.gifts || [];
  const plan = g.reduce((a, x) => a + (x.yen || 0), 0), got = g.filter(x => x.got), gotY = got.reduce((a, x) => a + (x.yen || 0), 0);
  const who = [...new Set(g.map(x => x.to).filter(Boolean))];
  return '<div class="box gifts"><h4>선물 장부 ' + (g.length ? '<span class="muted">' + got.length + '/' + g.length + ' 샀어요</span>' : '') + '</h4>' +
    (g.length ? '<p class="muted" style="margin:0 0 6px">예상 ' + yen(plan) + ' (' + won(plan * rate) + ') · 산 것 ' + yen(gotY) + (who.length ? ' · ' + who.length + '명' : '') + '</p>' +
      '<ul class="gl">' + g.map(x => '<li class="' + (x.got ? 'got' : '') + '"><label><input type="checkbox" data-gift="' + x.id + '"' + (x.got ? ' checked' : '') + '><span><b>' + esc(x.to || '누구') + '</b> ' + esc(x.what) + (x.yen ? ' <span class="muted">' + yen(x.yen) + '</span>' : '') + '</span></label><button type="button" class="btn gdel" data-giftdel="' + x.id + '">삭제</button></li>').join('') + '</ul>' : '<p class="muted" style="margin:0 0 6px">누구에게 뭘 사 갈지 적어 두면, 산 것만 체크해서 빠뜨리지 않아요.</p>') +
    '<form id="gf"><div class="row2"><label class="fld"><span>받는 사람</span><input id="g_to" placeholder="예: 어머님"></label><label class="fld"><span>예상 엔</span><input id="g_y" inputmode="numeric" placeholder="선택"></label></div>' +
    '<label class="fld"><span>선물</span><input id="g_w" list="giftIdeas" placeholder="예: 버터샌드 10개입"></label><datalist id="giftIdeas">' + GIFT_IDEAS.map(t => '<option value="' + esc(t) + '">').join('') + '</datalist>' +
    '<div class="btns"><button class="btn">추가</button></div></form></div>';
}
function bindGifts() {
  const f = $('#gf'); if (!f) return;
  f.addEventListener('submit', e => { e.preventDefault(); const w = $('#g_w').value.trim(); if (!w) { toast('선물을 적어 주세요'); return; }
    (S.gifts = S.gifts || []).push({ id: Date.now().toString(36), to: $('#g_to').value.trim(), what: w, yen: Number($('#g_y').value.replace(/[^\d]/g, '')) || 0 }); save(); renderWallet(); toast('추가했어요'); });
  $('#viewWallet').querySelectorAll('[data-gift]').forEach(c => c.onchange = () => { const x = (S.gifts || []).find(v => v.id === c.dataset.gift); if (x) { x.got = c.checked || undefined; save(); renderWallet(); } });
  $('#viewWallet').querySelectorAll('[data-giftdel]').forEach(b => b.onclick = () => { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = '삭제?'; return; } S.gifts = (S.gifts || []).filter(v => v.id !== b.dataset.giftdel); save(); renderWallet(); });
}

/* ---------- 체크리스트 ---------- */
const CHECKS = {
  before: { t: '출발 전 할 일', items: ['Visit Japan Web 등록 (입국·세관 QR)', '삿포로역 근처 호텔 예약', '카파 라이너(조잔케이 버스) 가는 편 웹 예약 (1개월 전부터)', '아사히카와 날: 대중교통+택시 vs 1일 버스투어 결정', '로밍·eSIM 준비', '엔화 환전 또는 트래블카드', '교통카드 준비 (아이폰 Suica 또는 실물 카드)', '조잔케이에서 돌아오는 버스 막차 시각 확인 (유키토로 18시~)', '아사히야마 동물원 펭귄 산책 시작 여부 확인', '위탁 수하물 추가 여부 결정 (에어부산은 1/24 16:30까지)', '앱을 휴대폰 홈 화면에 추가', 'JR 특급(삿포로↔아사히카와) 지정석 예약 (에키넷, 1개월 전 10시부터)', '아사히카와 동물원 버스용 동전·소액 엔화 (지역 교통카드만 됨)', '3일차 청의호수 → 비에이역 택시 예약 (돌아오는 버스 없음) 또는 버스투어로 변경', '귀국날 에어부산 모바일 체크인 (신치토세 카운터는 출발 1시간 전 마감)', 'JR 삿포로-후라노 에어리어 패스 미리 구매 고려 (정보 탭 계산 참고, 한국에서 ¥11,000)', 'VJW QR·항공권·예약 확인을 캡처해 지갑 탭 캡처 보관함에 저장 (⚡ 빠른 메뉴로 바로 열림)', '두 사람 휴대폰 일정 맞추기 (정보 탭 공유 링크·QR)', '출발 전날 와이파이에서 정보 탭 "사진 미리 받아두기"·"최신 버전인지 확인"'] },
  pack: { t: '짐 싸기', items: ['여권', '롱패딩', '방수·미끄럼 방지 신발 또는 신발 아이젠', '장갑·귀마개·목도리', '붙이는 핫팩', '썰매용 방수 바지·여벌 양말', '보조배터리', '충전기 + 11자 돼지코 (일본은 100V·A타입 콘센트, 휴대폰·노트북 충전기는 대부분 그대로 됨)', '상비약 (감기약·소화제)', '립밤·핸드크림 (건조함)', '선글라스 (눈 반사)', '에코백 (편의점 봉투 유료)'] },
  eat: { t: '홋카이도 먹킷리스트', items: ['징기스칸 (양고기 불고기)', '수프카레', '삿포로 미소라멘', '아사히카와 쇼유라멘', '시메 파르페 (밤 디저트)', '카이센동 (해산물 덮밥)', '게 (털게·대게)', '신코야키 (닭 반 마리 구이)', '잔기 (홋카이도식 닭튀김)', '홋카이도 우유 소프트크림', '롯카테이 버터샌드', '르타오 치즈케이크', '시로이 코이비토', '로이스 생초콜릿', '세이코마트 핫셰프 가츠동', '가라나 음료 (홋카이도 탄산)', '삿포로 클래식 맥주 (홋카이도 한정)', '자가포쿠루 (감자 과자)', '온천 만쥬'] },
  home: { t: '귀국 전날 밤 (4일차) 짐 정리', items: ['면세로 산 물건·영수증은 기내 가방에 (내일 세관 확인)', '잼·소스·레토르트 같은 액체 기념품은 위탁 가방에', '보조배터리·전자담배는 기내 가방에', '짐 무게 확인 (지갑 탭 짐 무게)', '호텔 금고·냉장고·콘센트(충전기) 비었는지', '남은 교통카드 잔액은 편의점에서 쓰기', '동전 정리 (편의점·자판기에서 쓰기)', '에어부산 모바일 체크인 (24시간 전부터)', '여권 위치 확인', '내일 알람: 7시 전후 (내일 준비 카드 참고)'] },
  buy: { t: '기념품·선물 리스트', items: ['부모님: 롯카테이 마르세이 버터샌드', '부모님: 로이스 생초콜릿 (보냉백)', '친구들: 시로이 코이비토', '친구들: 자가포쿠루 (공항 인기, 품절 잦음)', '우리: 유리 공예 커플 컵 (오타루 갈 때)', '우리: 스노우 미쿠·홋카이도 한정 굿즈', '돈키호테: 화장품·약·간식', '면세 환급 서류·영수증 챙기기'] }
};
/* 출발 전 할 일을 날짜순으로 (CHECKS.before 순서와 같은 번호) */
const DUE = { 1: ['2026-12-10', '빨리 할수록 좋음'], 3: ['2026-12-20', 'JR 지정석 열리기 전에'], 11: ['2026-12-25', '이날 10시 예약 시작'], 2: ['2027-01-17', '12/24부터 예약 가능'], 13: ['2027-01-10', ''], 8: ['2027-01-15', '동물원 홈페이지'], 4: ['2027-01-20', ''], 5: ['2027-01-20', ''], 6: ['2027-01-20', ''], 15: ['2027-01-20', ''], 10: ['2027-01-20', ''], 0: ['2027-01-22', '출발 전날까지'], 7: ['2027-01-22', ''], 9: ['2027-01-22', ''], 12: ['2027-01-24', ''], 14: ['2027-01-26', '출발 24시간 전(1/26 12:30)부터'] };
function dueHtml() {
  const today = jstDate(); if (today > TRIP.end) return '';
  const left = Object.entries(DUE).filter(([i]) => !(S.check || {})['before' + i]).sort((a, b) => a[1][0] < b[1][0] ? -1 : 1);
  if (!left.length) return '';
  const dd = d => { const n = Math.round((new Date(d + 'T00:00:00') - new Date(today + 'T00:00:00')) / 864e5); return n < 0 ? '<b class="no">' + (-n) + '일 지남</b>' : n === 0 ? '<b class="no">오늘</b>' : 'D-' + n; };
  return '<h3>날짜순 할 일</h3><div class="due">' + left.slice(0, 6).map(([i, [d, note]]) => '<label class="ck"><input type="checkbox" data-ck="before' + i + '"><span><span class="dd">' + d.slice(5).replace('-', '/') + ' · ' + dd(d) + '</span> ' + esc(CHECKS.before.items[i]) + (note ? ' <span class="muted">(' + esc(note) + ')</span>' : '') + '</span></label>').join('') + (left.length > 6 ? '<p class="muted" style="margin:4px 0 0">그 밖에 ' + (left.length - 6) + '개는 아래 \'출발 전 할 일\'에 있어요.</p>' : '') + '</div>';
}
function checklistHtml() {
  S.check = S.check || {};
  return Object.entries(CHECKS).map(([k, c]) => { const done = c.items.filter((_, i) => S.check[k + i]).length; const head = c.t + ' <span class="muted" style="font-size:14px">' + done + '/' + c.items.length + '</span>'; const body = '<div class="cl">' + c.items.map((t, i) => '<label class="ck"><input type="checkbox" data-ck="' + k + i + '"' + (S.check[k + i] ? ' checked' : '') + '><span>' + esc(t) + '</span></label>').join('') + '</div>'; return k === 'before' || k === 'pack' ? '<h3>' + head + '</h3>' + body : '<details class="ckd"' + (S.open && S.open[k] ? ' open' : '') + ' data-ckd="' + k + '"><summary><h3>' + head + '</h3></summary>' + body + '</details>'; }).join('');
}

/* ---------- 남은 일정 한꺼번에 밀기 ---------- */
function shiftForm(day, items) {
  const movable = items.filter(it => it.type !== 'flight');
  if (!movable.length) { toast('밀 수 있는 일정이 없어요'); return; }
  const m = jstMin(), firstNext = isTripToday(day) ? movable.find(it => toMin(it.time) >= m) : null;
  const opts = movable.map(it => '<option value="' + esc(it.id) + '"' + (firstNext && it.id === firstNext.id ? ' selected' : '') + '>' + esc(it.time + ' ' + it.title) + '</option>').join('');
  const undo = S.shiftUndo && S.shiftUndo.day === day.id;
  openSheet('<h2>남은 일정 시간 밀기</h2><p class="muted">고른 일정부터 그날 끝까지 한꺼번에 옮겨요. 비행기 시각은 그대로예요. 옮긴 뒤 "일정 점검"이 막차·영업시간을 다시 확인해 줘요.</p><label class="fld"><span>여기부터</span><select id="sh_from">' + opts + '</select></label><div class="btns">' + [-30, -15, 15, 30, 45, 60, 90].map(n => '<button type="button" class="btn' + (n === 30 ? ' pri' : '') + '" data-sh="' + n + '">' + (n > 0 ? '+' : '') + n + '분</button>').join('') + '</div>' + (undo ? '<div class="btns"><button type="button" class="btn" id="sh_undo">방금 민 것 되돌리기</button></div>' : ''), () => {
    document.querySelectorAll('[data-sh]').forEach(b => b.onclick = () => {
      const n = Number(b.dataset.sh), from = toMin(items.find(it => it.id === $('#sh_from').value).time);
      S.shiftUndo = { day: day.id, edits: JSON.parse(JSON.stringify(S.edits)), added: JSON.parse(JSON.stringify(S.added)) };
      let c = 0;
      movable.filter(it => toMin(it.time) >= from).forEach(it => {
        const t = fmt(Math.min(1439, Math.max(0, toMin(it.time) + n)));
        if (it.mine) { const arr = S.added[day.id] || []; const x = arr.find(a => a.id === it.id); if (x) x.time = t; }
        else S.edits[it.id] = Object.assign({}, S.edits[it.id] || {}, { time: t });
        c++;
      });
      save(); render(); closeSheet(); toast(c + '개 일정을 ' + (n > 0 ? n + '분 뒤로' : (-n) + '분 앞으로') + ' 옮겼어요');
    });
    const u = $('#sh_undo'); if (u) u.onclick = () => { S.edits = S.shiftUndo.edits; S.added = S.shiftUndo.added; delete S.shiftUndo; save(); render(); closeSheet(); toast('되돌렸어요'); };
  });
}

/* ---------- 지금 카드 (여행 당일) ---------- */
/* 가족에게 안부: 지금 일정·다음 일정·날씨를 한국어 문장으로 */
function helloText() {
  const day = getDay(cur), items = dayItems(day), m = jstMin(), w = wxDay(day);
  const curIt = items.filter(it => toMin(it.time) <= m).pop(), next = items.find(it => toMin(it.time) > m);
  const kst = fmt(m);
  return '[삿포로 여행 ' + (cur + 1) + '일차] 한국 시간 ' + kst + ' 기준이에요.\n' + (curIt ? '지금: ' + (curIt.place || curIt.title) + '\n' : '') + (next ? '다음: ' + next.time + ' ' + (next.place || next.title) + '\n' : '오늘 일정은 끝났어요.\n') + (w && w.hi != null ? '오늘 삿포로 날씨 ' + Math.round(w.hi) + '°/' + Math.round(w.lo) + '°\n' : '') + '둘 다 잘 다니고 있어요! - ' + TRIP.people;
}
function summaryText() {
  const day = getDay(cur), items = dayItems(day), m = jstMin(), past = jstDate() > day.date;
  const seen = items.filter(it => ['sight', 'food', 'dessert', 'onsen', 'activity', 'shop'].includes(it.type) && (past || toMin(it.time) <= m));
  const spent = (S.exp || []).filter(e => e.d === day.date).reduce((a, e) => a + e.jpy, 0), di = ((S.diary || {})[day.id] || {}).text || '';
  return '[삿포로 여행 ' + (cur + 1) + '일차 정리] ' + day.title + '\n' + (seen.length ? seen.map(it => '· ' + it.time + ' ' + (it.place || it.title).replace(/\s*\(.*$/, '') + (rateAvg(it.id) ? ' ★' + rateAvg(it.id) : '')).join('\n') + '\n' : '') +
    '걸은 거리(추정) ' + walkEst(items) + (spent ? '\n오늘 쓴 돈 ' + yen(spent) + ' (약 ' + won(spent * rate) + ')' : '') + (di.trim() ? '\n한 줄: ' + di.trim().split('\n')[0] : '') + '\n- ' + TRIP.people;
}
document.addEventListener('click', async e => { const hb = e.target.closest('[data-hello]'); if (!hb) return; const t = hb.dataset.hello === 'sum' ? summaryText() : helloText(); if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (x) { if (x && x.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(t); toast('복사했어요. 카톡에 붙여넣기 하세요'); } catch (x) { openSheet('<h2>안부 문장</h2><p class="muted">길게 눌러 복사하세요.</p><pre class="hello">' + esc(t) + '</pre>'); } });
/* ---------- 내일 준비 (저녁 7시 이후) ---------- */
function tomorrowHtml(day) {
  const i = TRIP.days.findIndex(x => x.id === day.id), today = jstDate();
  const dayBefore = i === 0 && new Date(day.date + 'T00:00:00Z') - new Date(today + 'T00:00:00Z') === 864e5;
  if (!(isTripToday(day) || dayBefore) || jstMin() < 19 * 60) return '';
  const ni = dayBefore ? 0 : i + 1; if (ni >= TRIP.days.length) return '';
  const nd = getDay(ni), its = dayItems(nd).map(x => resolve(nd, x)); if (!its.length) return '';
  const f = its[0], [hh, mm] = (f.time || '08:00').split(':').map(Number), wake = Math.max(0, hh * 60 + mm - 60);
  const w = wxDay(nd), ride = its.find(x => x.ride && x.ride.mode !== 'walk');
  const dt = new Date(nd.date + 'T00:00:00');
  return '<div class="nowcard tmr"><span class="lbl">내일 준비 · ' + (dt.getMonth() + 1) + '/' + dt.getDate() + ' (' + DOW[dt.getDay()] + ')</span><b>' + esc(nd.title) + '</b>' +
    '<ul>' + (ni === 0 ? '<li>김해공항 <b>14:10</b> 출발 (이스타 ZE951) → 국제선이라 <b>12:10</b>까지 공항 도착 권장</li>' : '<li>첫 일정 <b>' + esc(f.time) + '</b> ' + esc(f.title) + ' → 알람 <b>' + String(Math.floor(wake / 60)).padStart(2, '0') + ':' + String(wake % 60).padStart(2, '0') + '</b> 추천</li>') +
    (w && w.hi != null ? '<li>날씨 ' + WXI(w.code) + ' ' + Math.round(w.lo) + '° / ' + Math.round(w.hi) + '°' + (w.snow ? ' · 눈 ' + w.snow.toFixed(1) + 'cm' : '') + (w.storm ? ' · <b style="color:var(--red)">폭설 주의, Plan B 확인</b>' : '') + '</li>' : '') +
    (ride ? '<li>첫 이동 ' + esc(ride.time) + ' ' + esc(ride.title) + (ride.ride.fare ? ' (' + esc(ride.ride.fare) + ')' : '') + '</li>' : '') +
    (nd.bring && nd.bring.length ? '<li>챙길 것: ' + nd.bring.slice(0, 4).map(esc).join(', ') + '</li>' : '') +
    (ni === TRIP.days.length - 1 && CHECKS.home ? '<li>정보 탭 "귀국 전날 밤 짐 정리" <b>' + CHECKS.home.items.filter((_, k) => (S.check || {})['home' + k]).length + '/' + CHECKS.home.items.length + '</b> 확인</li>' : '') +
    '<li>휴대폰·보조배터리 충전, 젖은 신발은 신문지 넣어 말리기</li></ul>' +
    '<div class="btns"><button type="button" class="btn sm" data-tmr="' + ni + '">내일 일정 보기</button>' + (dayBefore ? '' : '<button type="button" class="btn sm" data-hello="sum">오늘 하루 정리 보내기</button>') + '</div></div>';
}
function nowCard(day, items) {
  const days = Math.ceil((new Date(TRIP.start + 'T00:00:00Z') - new Date(jstDate() + 'T00:00:00Z')) / 864e5);
  if (days > 0 && cur === 0) {
    S.check = S.check || {}; const n = CHECKS.before.items.length, done = CHECKS.before.items.filter((_, i) => S.check['before' + i]).length;
    const left = CHECKS.before.items.filter((_, i) => !S.check['before' + i]).slice(0, 3);
    return '<div class="nowcard"><span class="lbl">출발까지 ' + days + '일</span><b>출발 전 할 일 ' + done + '/' + n + '</b>' + (left.length ? '<div>남은 것: ' + left.map(esc).join(', ') + (n - done > 3 ? ' 외 ' + (n - done - 3) + '개' : '') + '</div>' : '<div>준비 끝! 즐거운 여행 되세요.</div>') + '<button type="button" class="btn sm" id="goCheck" style="margin-top:8px">체크리스트 열기</button></div>';
  }
  if (jstDate() > TRIP.end && cur === 0) {
    const spent = (S.exp || []).reduce((a, e) => a + e.jpy, 0), B = S.bingo || {}, lines = BINGO_LINES.filter(l => l.every(i => B[i])).length;
    const rated = Object.keys(S.rate || {}).length, pics = Object.keys(S.photos || {}).length + Object.values(S.diary || {}).reduce((a, d) => a + ((d && d.photos) || []).length, 0);
    return '<div class="nowcard"><span class="lbl">여행 끝, 수고했어요!</span><b>삿포로 4박 5일 다녀온 기록</b><div>쓴 돈 ' + yen(spent) + ' (' + won(spent * rate) + ') · 사진 ' + pics + '장 · 별점 ' + rated + '곳 · 빙고 ' + lines + '줄</div><div class="btns" style="margin-top:8px"><button type="button" class="btn sm" id="endRecap">여행 기록 모아 보기·PDF</button><button type="button" class="btn sm" id="endCard">결산 이미지</button></div></div>';
  }
  if (!isTripToday(day)) return '';
  const m = jstMin();
  const next = items.find(it => toMin(it.time) > m);
  const curIt = items.filter(it => toMin(it.time) <= m).pop();
  let h = '<div class="nowcard"><span class="lbl">지금 ' + fmt(m) + '</span>';
  { const fl = jstDate() === TRIP.start ? { t: 14 * 60 + 10, n: 'ZE951 김해 출발', ck: 'Visit Japan Web QR·여권 챙겼는지' } : jstDate() === TRIP.end ? { t: 12 * 60 + 30, n: 'BX524 신치토세 출발', ck: '체크인 카운터는 출발 1시간 전(11:30)에 닫혀요' } : null;
    if (fl && m < fl.t) { const l = fl.t - m; h += '<div class="flcd"><b>✈ ' + fl.n + '까지 ' + dur(l) + '</b><span>' + esc(fl.ck) + (jstDate() === TRIP.end && m < 11 * 60 + 30 ? ' · 마감까지 ' + dur(11 * 60 + 30 - m) : '') + '</span></div>'; } }
  if (curIt) h += '<b>' + esc(curIt.title) + '</b>';
  if (next) {
    const left = toMin(next.time) - m;
    h += '<div>다음: <b>' + esc(next.time) + ' ' + esc(next.title) + '</b> · ' + dur(left) + ' 남음' + ((S.seat || {})[next.id] ? ' · 🎫 ' + esc(S.seat[next.id]) : '') + '</div>';
    if (left >= 75) { const here = meP || (curIt && curIt.lat ? curIt : null); if (here) { const sug = (window.PLACES || []).flatMap(g => g.items).filter(p => p.lat && p.type !== 'hotel').map(p => ({ p, km: distKm(here.lat, here.lon, p.lat, p.lon) })).filter(x => x.km < 1.5 && x.km > 0.12 && (!x.p.hours || (openState(x.p.hours, m, jstDate()) || {}).open)).sort((a, b) => a.km - b.km).slice(0, 3); if (sug.length) h += '<div class="gap">빈 시간 ' + dur(left) + ' · 근처에서 갈 만한 곳: ' + sug.map(x => '<button type="button" class="lnk" data-gap="' + esc(x.p.id) + '">' + esc(x.p.title) + ' (' + (x.km < 1 ? Math.round(x.km * 1000) + 'm' : x.km.toFixed(1) + 'km') + ')</button>').join(', ') + '</div>'; } }
    if (next.ride && next.ride.freq) { const d = nextDeps(next.ride, m, 1)[0]; if (d != null) h += '<div>' + esc(next.ride.line) + ' 다음 출발 약 ' + fmt(d) + ' (' + (d - m) + '분 후, 추정)</div>'; }
    const tgt = next.ride ? { lat: next.ride.to.lat, lon: next.ride.to.lon } : (next.lat ? next : null);
    if (tgt) h += '<div class="btns" style="margin-top:8px"><a class="btn sm" href="' + esc(gdir(null, tgt, next.ride && next.ride.mode === 'walk' ? 'walking' : 'transit')) + '" target="_blank" rel="noopener">지금 위치에서 다음 장소 길찾기</a><button type="button" class="btn sm" data-open="' + esc(next.id) + '">다음 일정 자세히</button><button type="button" class="btn sm" data-compass="' + tgt.lat + ',' + tgt.lon + '" data-cname="' + esc(next.place || next.title) + '">방향 화살표 (데이터 없이)</button></div>';
  } else h += '<div>오늘 일정은 끝났어요. 푹 쉬어요.</div>';
  const ht = S.hotel && placeById(S.hotel);
  if (ht) h += '<div class="btns" style="margin-top:6px"><a class="btn sm" href="' + esc(gdir(null, ht, 'transit')) + '" target="_blank" rel="noopener">숙소로 가는 길</a><button type="button" class="btn sm" id="hotelTaxi">택시 기사님께 숙소 보여주기</button></div>';
  const lastRide = items.filter(it => it.ride && it.ride.last && toMin(it.time) >= m - 15).map(it => ({ it, l: toMin(it.ride.last) })).filter(x => x.l >= m && x.l - m <= 120).sort((a, b) => a.l - b.l)[0];
  h += '<div class="btns" style="margin-top:6px"><button type="button" class="btn sm" data-hello="1">가족에게 안부 보내기</button>' + (next ? '<button type="button" class="btn sm" data-shift="1">늦어졌어요 (일정 밀기)</button>' : '') + '</div>';
  if (lastRide) h += '<div class="warn">막차 주의: ' + esc(lastRide.it.ride.line) + ' 마지막 출발 ' + esc(lastRide.it.ride.last) + ' (' + dur(lastRide.l - m) + ' 남음, 시간표 기준)</div>';
  return h + '</div>';
}

/* ---------- 이벤트 ---------- */
$('#viewSaved').addEventListener('click', e => {
  const a = e.target.closest('[data-place]'); if (a) { detail(a.dataset.place); return; }
  const hi = e.target.closest('[data-hit]'); if (hi) { detail(hi.dataset.hit); return; }
  const f = e.target.closest('[data-fav]'); if (f) { S.fav = S.fav || {}; if (S.fav[f.dataset.fav]) delete S.fav[f.dataset.fav]; else S.fav[f.dataset.fav] = 1; save(); renderSaved(); return; }
  const ad = e.target.closest('[data-addp]'); if (ad) { addPlaceForm(ad.dataset.addp); return; }
  const pb = e.target.closest('[data-pf]'); if (pb) {
    S.pf = pb.dataset.pf; save();
    if (S.pf === 'near' && !meP) {
      if (!navigator.geolocation) { toast('이 기기는 위치를 못 써요'); S.pf = 'all'; renderSaved(); return; }
      toast('위치 확인 중…');
      navigator.geolocation.getCurrentPosition(pos => { meP = { lat: pos.coords.latitude, lon: pos.coords.longitude }; renderSaved(); }, () => { toast('위치 권한이 필요해요'); S.pf = 'all'; save(); renderSaved(); }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
    }
    renderSaved();
  }
});
$('#route').addEventListener('click', e => { const b = e.target.closest('[data-day]'); if (!b) return; cur = Number(b.dataset.day); try { history.replaceState(null, '', '#d' + (cur + 1)); } catch (x) {} renderTop(); render(); window.scrollTo({ top: 0 }); });
$('#dayHead').addEventListener('change', e => { const c = e.target.closest('[data-bring]'); if (!c) return; S.bring = S.bring || {}; if (c.checked) S.bring[c.dataset.bring] = 1; else delete S.bring[c.dataset.bring]; save(); });
$('#timeline').addEventListener('click', e => { const li = e.target.closest('[data-id]'); if (li) detail(li.dataset.id); });
$('#timeline').addEventListener('keydown', e => { if (e.key === 'Enter') { const li = e.target.closest('[data-id]'); if (li) detail(li.dataset.id); } });
function sayJa(t) {
  if (!('speechSynthesis' in window)) { toast('이 브라우저는 읽어 주기를 못 해요'); return; }
  const slow = sayJa.last === t && Date.now() - (sayJa.at || 0) < 6000; sayJa.last = t; sayJa.at = Date.now();
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'ja-JP'; u.rate = slow ? 0.6 : 0.9; if (slow) toast('천천히 한 번 더'); const v = speechSynthesis.getVoices().find(x => /^ja/i.test(x.lang)); if (v) u.voice = v; speechSynthesis.speak(u); } catch (x) { toast('읽어 주기를 못 했어요'); }
}
document.addEventListener('click', e => { const sb = e.target.closest('[data-say]'); if (sb) sayJa(sb.dataset.say); });
document.addEventListener('input', e => { if (e.target.id !== 'sayq') return; const q = e.target.value.trim().toLowerCase(); const dl = e.target.closest('label').nextElementSibling; if (!dl) return; dl.querySelectorAll('dt').forEach(dt => { const dd = dt.nextElementSibling, hit = !q || (dt.textContent + ' ' + (dd ? dd.textContent : '')).toLowerCase().includes(q); dt.hidden = !hit; if (dd) dd.hidden = !hit; }); });

document.addEventListener('click', e => { if (e.target.closest('[data-indoor]')) { S.pf = 'in'; save(); document.querySelector('.tabs [data-view="viewSaved"]').click(); } });
$('#issueSlot') && document.addEventListener('click', e => { const o = e.target.closest('[data-open]'); if (o) detail(o.dataset.open); });
$('#dayHead').addEventListener('click', e => { const b = e.target.closest('[data-plan]'); if (!b) return; S.plan[getDay(cur).id] = b.dataset.plan; save(); render(); });
$('#addBtn').onclick = () => editForm(getDay(cur), null);
$('#scrim').onclick = closeSheet; $('#sheetClose').onclick = closeSheet;
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
  document.querySelectorAll('.tabs button').forEach(x => { x.classList.toggle('on', x === b); if (x === b) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
  document.querySelectorAll('.view').forEach(v => { v.hidden = v.id !== b.dataset.view; });
  if (b.dataset.view === 'viewMap') renderMap();
  if (b.dataset.view === 'viewInfo') renderInfo();
  if (b.dataset.view === 'viewSaved') renderSaved();
  if (b.dataset.view === 'viewWallet') { renderWallet(); loadRate().then(() => { if (!$('#viewWallet').hidden) renderWallet(); }); }
  window.scrollTo({ top: 0 });
});

/* ---------- 시작 ---------- */
cur = pickDefaultDay();
renderTop(); render();
try { const m = location.hash.match(/^#i=([\w-]+)$/); if (m) { const f = findItem(m[1]); if (f && !f.isPlace) { cur = f.day.slot; renderTop(); render(); } detail(m[1]); } } catch (e) {}
loadRate().then(() => { render(); fxTargetCheck(); });
checkShareLink();
loadWeather();
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
setInterval(() => { renderTop(); if ($('#sheet').hidden) render(); notifyTick(); }, 30e3);
setInterval(loadWeather, 30 * 60e3);
addEventListener('online', () => { loadWeather(); render(); }); addEventListener('offline', render);
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').then(reg => {
    reg.addEventListener('updatefound', () => { const nw = reg.installing; if (!nw) return; nw.addEventListener('statechange', () => { if (nw.state === 'installed' && navigator.serviceWorker.controller) { const t = document.createElement('button'); t.type = 'button'; t.className = 'upd'; t.textContent = '새 버전이 있어요. 눌러서 새로고침'; t.onclick = () => location.reload(); document.body.appendChild(t); } }); });
    setInterval(() => reg.update().catch(() => {}), 60 * 60e3);
  }).catch(() => {});
}

/* 일본어 즐겨찾기: 정보 탭 🔊 문장 옆 ☆ → 빠른 메뉴에서 바로 */
function favStars(box) { const F = S.favSay || [];
  box.querySelectorAll('dd > .sayb, dt > .sayb').forEach(b => { const ja = b.dataset.say; if (!ja || b.nextElementSibling && b.nextElementSibling.classList.contains('favb')) return;
    const par = b.parentElement, sib = par.tagName === 'DD' ? par.previousElementSibling : par.nextElementSibling, ko = sib ? sib.textContent.replace(/\s*\(.*$/, '') : '';
    const on = F.some(x => x.ja === ja); const s2 = document.createElement('button'); s2.type = 'button'; s2.className = 'favb' + (on ? ' on' : ''); s2.dataset.fav = ja; s2.dataset.favko = (ko || '').trim().slice(0, 40); s2.setAttribute('aria-label', on ? '즐겨찾기 빼기' : '즐겨찾기'); s2.textContent = on ? '★' : '☆'; b.after(s2); }); }
document.addEventListener('click', e => { const f = e.target.closest('[data-fav]'); if (!f) return; S.favSay = S.favSay || []; const ja = f.dataset.fav, i = S.favSay.findIndex(x => x.ja === ja);
  if (i >= 0) S.favSay.splice(i, 1); else S.favSay.push({ ja, ko: f.dataset.favko }); save(); const on = i < 0; f.classList.toggle('on', on); f.textContent = on ? '★' : '☆'; toast(on ? '즐겨찾기에 넣었어요. ⚡ 빠른 메뉴에서 바로 볼 수 있어요' : '즐겨찾기에서 뺐어요'); });
/* 일정·장소 하나를 카톡 등으로 보내기 */
document.addEventListener('click', async e => { const b = e.target.closest('[data-shpl]'); if (!b) return; const f = findItem(b.dataset.shpl); if (!f) return; const it = f.it;
  const t = (f.isPlace ? '' : (f.day && f.day.date ? f.day.date.slice(5).replace('-', '/') + ' ' : '') + (it.time || '') + ' ') + (it.place || it.title) + (it.ja ? ' (' + it.ja + ')' : '') + (it.sub ? '\n' + it.sub : '') + (it.lat ? '\n' + gmap(it.lat, it.lon, it.ja) : '');
  if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (x) { if (x && x.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(t); toast('복사했어요. 카톡에 붙여 넣기'); } catch (x) { openSheet('<h2>보낼 내용</h2><pre class="hello">' + esc(t) + '</pre>'); } });
/* ---------- 빠른 메뉴 (오른쪽 아래 ⚡): 현지에서 급할 때 자주 찾는 것 ---------- */
(function quickMenu() {
  const fab = document.createElement('button'); fab.type = 'button'; fab.id = 'qmFab'; fab.className = 'qmfab'; fab.setAttribute('aria-label', '빠른 메뉴'); fab.textContent = '⚡';
  document.body.appendChild(fab);
  let lastY = window.scrollY, touchAt = 0; ['touchmove', 'wheel'].forEach(t => addEventListener(t, () => { touchAt = Date.now(); }, { passive: true }));
  addEventListener('scroll', () => { const y = window.scrollY; if (Math.abs(y - lastY) < 8) return; fab.classList.toggle('away', y > lastY && y > 160 && Date.now() - touchAt < 600); lastY = y; }, { passive: true });
  const goInfo = h => { closeSheet(); document.querySelector('.tabs [data-view="viewInfo"]').click(); setTimeout(() => { const el = [...document.querySelectorAll('#viewInfo h3')].find(x => x.textContent.startsWith(h)); if (el) el.scrollIntoView({ block: 'start' }); }, 80); };
  fab.onclick = () => {
    const ht = S.hotel && placeById(S.hotel), ng = Object.keys(S.foodng || {}).length;
    const b = (k, t, sub) => '<button type="button" class="qmb" data-qm="' + k + '"><b>' + t + '</b><span>' + sub + '</span></button>';
    openSheet('<h2>빠른 메뉴</h2><div class="qmg">' +
      (ht ? '<a class="qmb" target="_blank" rel="noopener" href="' + esc(gdir(null, ht, 'transit')) + '"><b>🏨 숙소로 가는 길</b><span>구글 지도 대중교통</span></a>' + b('taxi', '🚕 택시 기사님께 숙소', '일본어 화면') : b('hotel', '🏨 숙소 정하기', '가볼곳 탭 숙소 후보')) +
      b('docs', '🛂 QR·예약 캡처', (() => { const n = DOCS.filter(d => (S.docs || {})[d[0]]).length; return n ? n + '장 저장됨 · 바로 보기' : '지갑 탭에서 저장'; })()) + b('exp', '💴 지출 기록', '지갑 탭 입력칸') + b('loc', '📍 내 위치 보내기', '카톡으로 공유') + b('near', '🏪 내 근처 찾기', '편의점·화장실·ATM·택시') +
      b('food', '🍽 못 먹는 음식 카드', ng ? ng + '개 골라 둠' : '먼저 고르기') + b('ja', '🗣 쓸모 있는 일본어', (S.favSay || []).length ? '★ 즐겨찾기 ' + S.favSay.length + '개' : '🔊 눌러서 들려 주기') +
      b('sos', '🚑 비상 연락처', '110 · 119 · #7119 · 영사관') + b('wx', '🌨 오늘 날씨·경보', '일정 탭 맨 위') + b('tr', '🔤 하고 싶은 말 번역', '한국어 → 일본어') + b('big', '🔎 크게 보여 주기', '적은 글을 화면 가득') + (jstDate() === TRIP.end ? b('fly', '✈ 결항·지연되면', '할 일 순서·증명서 일본어') : '') + b('out', '🎒 나가기 전 30초 체크', (() => { const o = (S.outChk || {})[jstDate()] || {}; const n = Object.keys(o).filter(k => o[k]).length; return n ? '오늘 ' + n + '/' + OUT_LIST.length + ' 확인' : '여권·충전·장갑·카드키'; })()) +
      '</div>');
  };
  document.addEventListener('click', e => { const dq = e.target.closest('[data-docq]'); if (dq) { docView(dq.dataset.docq); return; } });
  document.addEventListener('click', e => { const q = e.target.closest('[data-qm]'); if (!q) return; const k = q.dataset.qm;
    if (k === 'taxi') hotelTaxiSheet();
    else if (k === 'docs') { const have = DOCS.filter(d => (S.docs || {})[d[0]]);
      if (have.length === 1) docView(have[0][0]);
      else if (have.length) openSheet('<h2>QR·예약 캡처</h2><div class="qmg">' + have.map(d => '<button type="button" class="qmb" data-docq="' + d[0] + '"><b>' + esc(d[1]) + '</b><span>눌러서 크게</span></button>').join('') + '</div>');
      else { closeSheet(); document.querySelector('.tabs [data-view="viewWallet"]').click(); setTimeout(() => { const b = [...document.querySelectorAll('#viewWallet h4')].find(h => /캡처|서류|QR/.test(h.textContent)); if (b) b.scrollIntoView({ block: 'start' }); }, 80); } }
    else if (k === 'hotel') { closeSheet(); document.querySelector('.tabs [data-view="viewSaved"]').click(); setTimeout(() => { const h = document.querySelector('.hcmp'); if (h) { h.open = true; h.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, 80); }
    else if (k === 'exp') { closeSheet(); document.querySelector('.tabs [data-view="viewWallet"]').click(); setTimeout(() => { const i = $('#ex_y'); if (i) { i.scrollIntoView({ block: 'center' }); i.focus(); } }, 80); }
    else if (k === 'loc') { closeSheet(); sendMyLoc(); }
    else if (k === 'near') { openSheet(nearbyHtml().replace('<div class="box">', '<div>')); }
    else if (k === 'tr' || k === 'big') { openSheet('<h2>' + (k === 'tr' ? '하고 싶은 말 번역' : '크게 보여 주기') + '</h2><label class="fld"><span>' + (k === 'tr' ? '한국어로 적기' : '보여 줄 글 (일본어·숫자·주소 등)') + '</span><textarea id="qmTxt" rows="3" maxlength="300">' + esc(S.qmTxt || '') + '</textarea></label><div class="btns">' + (k === 'tr' ? '<button type="button" class="btn pri" id="qmGo">구글 번역으로 보기</button><button type="button" class="btn" id="qmPa">파파고로 보기</button>' : '<button type="button" class="btn pri" id="qmBig">크게 보기</button>') + '</div><p class="muted">' + (k === 'tr' ? '번역 앱에서 일본어 결과를 길게 눌러 복사한 뒤, 여기 "크게 보여 주기"에 붙여 넣으면 상대에게 크게 보여 줄 수 있어요. 번역은 인터넷이 필요해요.' : '인터넷 없이도 돼요. 화면 밝기를 올리고 상대에게 보여 주세요.') + '</p>');
      const t = $('#qmTxt'); t.oninput = () => { S.qmTxt = t.value; save(); };
      const go = $('#qmGo'); if (go) go.onclick = () => window.open('https://translate.google.com/?sl=ko&tl=ja&op=translate&text=' + encodeURIComponent(t.value), '_blank', 'noopener');
      const pa = $('#qmPa'); if (pa) pa.onclick = () => window.open('https://papago.naver.com/?sk=ko&tk=ja&st=' + encodeURIComponent(t.value), '_blank', 'noopener');
      const bg = $('#qmBig'); if (bg) bg.onclick = () => { if (!t.value.trim()) { toast('보여 줄 글을 먼저 적어 주세요'); return; } openSheet('<div class="taxi"><p class="tj" style="font-size:clamp(26px,8vw,40px);word-break:normal;overflow-wrap:anywhere">' + esc(t.value).replace(/\n/g, '<br>') + '</p></div>'); }; }
    else if (k === 'food') { if (Object.keys(S.foodng || {}).length) { closeSheet(); goInfo('못 먹는 음식'); setTimeout(() => { const f = $('#fngShow'); if (f) f.click(); }, 160); } else goInfo('못 먹는 음식'); }
    else if (k === 'ja') { const F = S.favSay || []; if (F.length) openSheet('<h2>즐겨찾는 일본어</h2><dl class="kv">' + F.map(x => '<dt>' + esc(x.ko || '') + '</dt><dd><button type="button" class="sayb" data-say="' + esc(x.ja) + '">🔊 ' + esc(x.ja) + '</button></dd>').join('') + '</dl><div class="btns"><button type="button" class="btn" data-qm="jaall">전체 일본어 보기</button></div>'); else goInfo('쓸모 있는 일본어'); }
    else if (k === 'jaall') goInfo('쓸모 있는 일본어');
    else if (k === 'sos') goInfo('비상 연락처');
    else if (k === 'fly') goInfo('눈 때문에 비행기가');
    else if (k === 'out') outSheet();
    else if (k === 'wx') { closeSheet(); document.querySelector('.tabs [data-view="viewPlan"]').click(); const t = TRIP.days.findIndex(d => d.date === jstDate()); const r = t >= 0 && document.querySelector('#route [data-day="' + t + '"]'); if (r) r.click(); setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 80); }
  });
})();
/* 지금 카드의 "늦어졌어요" → 기존 시간 밀기 화면 */
document.addEventListener('click', e => {
  if (!e.target.closest('[data-shift]')) return;
  const i = TRIP.days.findIndex(d => d.date === jstDate()); if (i < 0) return;
  const day = getDay(i); shiftForm(day, dayItems(day));
});
/* 숙소·식당에서 나가기 전 30초 체크. 날짜별로 따로 저장 (다음 날 자동으로 비어 있음) */
const OUT_LIST = ['여권 (면세·호텔 체크인에 필요)', '휴대폰 + 보조배터리·케이블', '지갑·교통카드·엔화 동전', '장갑·목도리·모자·핫팩', '숙소 카드키 (나갈 때 맡기는 곳도)', '오늘 쓸 QR·예약 캡처 (지갑 탭)', '앉았던 자리·옷걸이·화장실 한 번 더 보기'];
function outSheet() {
  S.outChk = S.outChk || {}; const d = jstDate(), o = S.outChk[d] = S.outChk[d] || {};
  Object.keys(S.outChk).forEach(k => { if (k < d) delete S.outChk[k]; });
  openSheet('<h2>나가기 전 30초 체크</h2><p class="muted">숙소·식당·기차에서 일어나기 전에. 오늘 날짜로만 저장되고 내일은 다시 비어 있어요.</p><div class="cl">' +
    OUT_LIST.map((t, i) => '<label class="ck"><input type="checkbox" data-outi="' + i + '"' + (o[i] ? ' checked' : '') + '><span>' + esc(t) + '</span></label>').join('') + '</div><div class="btns"><button type="button" class="btn" id="outReset">다시 처음부터</button></div>', () => {
    document.querySelectorAll('[data-outi]').forEach(c => c.onchange = () => { o[c.dataset.outi] = c.checked; save(); if (OUT_LIST.every((_, i) => o[i])) toast('다 챙겼어요. 출발!'); });
    $('#outReset').onclick = () => { S.outChk[d] = {}; save(); outSheet(); };
  });
}
}
