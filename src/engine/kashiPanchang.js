/**
 * व्रत — काशी पंचांग (Perpetual Drik-Siddhanta Astronomical Engine, 1950–2100+)
 * Location: Kashi (Varanasi), 25.3176°N, 82.9739°E, IST (UTC+5:30)
 * Purnimanta lunar month system + Lunar-cycle zero-duplicate Vrat generator.
 */

const IST_OFFSET = 5.5 / 24.0;
const KASHI_LAT = 25.3176;
const KASHI_LON = 82.9739;
const SYNODIC_MONTH = 29.530588861;
const J2000_NEW_MOON_JD = 2451550.09766;
const DEG = Math.PI / 180;

export const MIN_YEAR = 1950;
export const MAX_YEAR = 2100;

export const HINDI_MONTHS_GREG = [
  'जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून',
  'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'
];

export const HINDI_WEEKDAYS_SHORT = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'];
export const HINDI_WEEKDAYS_FULL = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];

export const KASHI_MAAS_NAMES = [
  'चैत्र', 'वैशाख', 'ज्येष्ठ', 'आषाढ़', 'श्रावण', 'भाद्रपद',
  'आश्विन', 'कार्तिक', 'मार्गशीर्ष', 'पौष', 'माघ', 'फाल्गुन'
];

export const TITHI_NAMES = [
  'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी',
  'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी',
  'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पूर्णिमा',
  'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी',
  'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी',
  'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'अमावस्या'
];

export const TITHI_SHORT = [
  'प्रति.', 'द्वि.', 'तृती.', 'चतु.', 'पंच.',
  'षष्ठी', 'सप्त.', 'अष्ट.', 'नवमी', 'दशमी',
  'एका.', 'द्वा.', 'त्रयो.', 'चतुर्द.', 'पूर्णि.',
  'प्रति.', 'द्वि.', 'तृती.', 'चतु.', 'पंच.',
  'षष्ठी', 'सप्त.', 'अष्ट.', 'नवमी', 'दशमी',
  'एका.', 'द्वा.', 'त्रयो.', 'चतुर्द.', 'अमा.'
];

export const NAKSHATRA_NAMES = [
  'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा',
  'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्वाफाल्गुनी', 'उत्तराफाल्गुनी',
  'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा',
  'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा',
  'पूर्वाभाद्रपद', 'उत्तराभाद्रपद', 'रेवती'
];

// Traditional Ekadashi names indexed by Amanta month index (0=Chaitra .. 11=Phalguna)
const EKADASHI_SHUKLA = [
  'कामदा एकादशी', 'मोहिनी एकादशी', 'निर्जला एकादशी', 'देवशयनी एकादशी',
  'श्रावण पुत्रदा एकादशी', 'परिवर्तिनी एकादशी', 'पापांकुशा एकादशी', 'देवउठनी (प्रबोधिनी) एकादशी',
  'मोक्षदा एकादशी', 'पौष पुत्रदा एकादशी', 'जया एकादशी', 'आमलकी एकादशी'
];

const EKADASHI_KRISHNA = [
  'पापमोचिनी एकादशी', 'वरूथिनी एकादशी', 'अपरा एकादशी', 'योगिनी एकादशी',
  'कामिका एकादशी', 'अजा एकादशी', 'इन्दिरा एकादशी', 'रमा एकादशी',
  'उत्पन्ना एकादशी', 'सफला एकादशी', 'षटतिला एकादशी', 'विजया एकादशी'
];

const PRADOSH_PREFIX = ['रवि', 'सोम', 'भौम', 'बुध', 'गुरु', 'शुक्र', 'शनि'];

export const WEEKLY_NORMAL_VRATS = [
  {
    weekday: 0,
    dayName: 'रविवार',
    title: 'सूर्य देव व्रत',
    deity: 'भगवान सूर्य नारायण',
    startRule: 'सूर्योदय से व्रत प्रारंभ (सूर्य को तांबे के लोटे से अर्घ्य दें)',
    paranaRule: 'सूर्यास्त से पूर्व बिना नमक का एक समय फलाहार / सात्विक भोजन',
    vidhi: 'प्रातः स्नान कर लाल वस्त्र धारण करें, आदित्य हृदय स्तोत्र का पाठ करें और नमक का त्याग करें।'
  },
  {
    weekday: 1,
    dayName: 'सोमवार',
    title: 'सोमवार (भगवान शिव) व्रत',
    deity: 'भगवान शिव एवं माता पार्वती',
    startRule: 'प्रातः सूर्योदय के साथ संकल्प व शिवलिंग पर जलाभिषेक',
    paranaRule: 'संध्या आरती के बाद फलाहार या अगले दिन प्रातः पारण',
    vidhi: 'बेलपत्र, कच्चा दूध, अक्षत व गंगाजल से शिव पूजा करें तथा ॐ नमः शिवाय का जप करें।'
  },
  {
    weekday: 2,
    dayName: 'मंगलवार',
    title: 'मंगलवार (हनुमान जी) व्रत',
    deity: 'संकटमोचन हनुमान जी',
    startRule: 'प्रातः सूर्योदय से ब्रह्मचर्य व संकल्प के साथ प्रारंभ',
    paranaRule: 'संध्या हनुमान चालीसा व आरती के बाद मीठा (बिना नमक) भोजन',
    vidhi: 'लाल पुष्प, सिंदूर व गुड़-चने का भोग लगाएँ। सुंदरकांड या हनुमान चालीसा का पाठ करें।'
  },
  {
    weekday: 3,
    dayName: 'बुधवार',
    title: 'बुधवार (श्री गणेश) व्रत',
    deity: 'भगवान गणेश एवं बुध देव',
    startRule: 'सूर्योदय के बाद स्नान व दूर्वा अर्पण के साथ प्रारंभ',
    paranaRule: 'संध्या गणेश आरती के पश्चात् हरा मूंग/दही-शक्कर या फलाहार',
    vidhi: 'श्री गणेश जी को 21 दूर्वा व मोदक अर्पित करें और गणेश अथर्वशीर्ष का पाठ करें।'
  },
  {
    weekday: 4,
    dayName: 'गुरुवार',
    title: 'बृहस्पतिवार (विष्णु देव) व्रत',
    deity: 'भगवान श्री विष्णु व बृहस्पति देव',
    startRule: 'प्रातः स्नान, पीले वस्त्र व केले के वृक्ष की पूजा के साथ',
    paranaRule: 'संध्या कथा व आरती के बाद पीला मीठा भोजन (बिना नमक)',
    vidhi: 'केले के वृक्ष में हल्दी मिश्रित जल व चने की दाल अर्पित करें। केला ग्रहण न करें।'
  },
  {
    weekday: 5,
    dayName: 'शुक्रवार',
    title: 'शुक्रवार (माँ लक्ष्मी / संतोषी माता) व्रत',
    deity: 'माता लक्ष्मी व संतोषी माता',
    startRule: 'प्रातः स्नान व माता के पूजन से प्रारंभ',
    paranaRule: 'संध्या आरती के पश्चात् मीठा सात्विक भोजन (खट्टी चीज़ों से परहेज़)',
    vidhi: 'गुड़ व चने का भोग लगाएँ, श्रीसूक्त या संतोषी माता व्रत कथा का श्रवण करें।'
  },
  {
    weekday: 6,
    dayName: 'शनिवार',
    title: 'शनिवार (शनि देव) व्रत',
    deity: 'भगवान शनि देव व पीपल देव',
    startRule: 'प्रातः सूर्योदय से व्रत संकल्प व पीपल को जल अर्पण',
    paranaRule: 'सूर्यास्त के बाद पीपल के नीचे सरसों का दीपक जलाकर पारण',
    vidhi: 'काले तिल, सरसों का तेल व नीले पुष्प अर्पित करें तथा शनि चालीसा का पाठ करें।'
  }
];

export function norm360(deg) {
  const r = deg % 360;
  return r < 0 ? r + 360 : r;
}

export function pad2(n) {
  return String(n).padStart(2, '0');
}

export function dateKey(y, m, d) {
  return `${y}-${pad2(m)}-${pad2(d)}`;
}

export function parseDateKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return { year: y, month: m, day: d };
}

export function addDays(y, m, d, delta) {
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return { year: dt.getUTCFullYear(), month: dt.getUTCMonth() + 1, day: dt.getUTCDate() };
}

export function getWeekday(y, m, d) {
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function daysInMonth(y, m) {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

export function toJDUTC(year, month, day, hourUTC = 0) {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    hourUTC / 24.0 +
    B -
    1524.5
  );
}

export function nowJD() {
  const now = new Date();
  return now.getTime() / 86400000.0 + 2440587.5;
}

export function jdToISTParts(jd) {
  const jdIST = jd + IST_OFFSET + 0.5;
  const Z = Math.floor(jdIST);
  const F = jdIST - Z;
  let A = Z;
  if (Z >= 2299161) {
    const alpha = Math.floor((Z - 1867216.25) / 36524.25);
    A = Z + 1 + alpha - Math.floor(alpha / 4);
  }
  const B = A + 1524;
  const C = Math.floor((B - 122.1) / 365.25);
  const D = Math.floor(365.25 * C);
  const E = Math.floor((B - D) / 30.6001);
  let day = B - D - Math.floor(30.6001 * E);
  let month = E < 14 ? E - 1 : E - 13;
  let year = month > 2 ? C - 4716 : C - 4715;
  let totalMins = Math.round(F * 1440);
  if (totalMins >= 1440) {
    totalMins -= 1440;
    const next = addDays(year, month, day, 1);
    year = next.year;
    month = next.month;
    day = next.day;
  }
  const hour = Math.floor(totalMins / 60);
  const minute = totalMins % 60;
  return { year, month, day, hour, minute, totalMins, key: dateKey(year, month, day) };
}

export function formatTime12Hindi(hour, minute) {
  let period = 'प्रातः';
  if (hour >= 12 && hour < 16) period = 'दोपहर';
  else if (hour >= 16 && hour < 20) period = 'सायं';
  else if (hour >= 20 || hour < 4) period = 'रात्रि';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${period} ${pad2(h12)}:${pad2(minute)}`;
}

export function formatJDTime(jd) {
  const p = jdToISTParts(jd);
  return formatTime12Hindi(p.hour, p.minute);
}

export function formatJDDateTime(jd) {
  const p = jdToISTParts(jd);
  return `${p.day} ${HINDI_MONTHS_GREG[p.month - 1]}, ${formatTime12Hindi(p.hour, p.minute)}`;
}

export function formatHindiDate(y, m, d) {
  const wd = HINDI_WEEKDAYS_FULL[getWeekday(y, m, d)];
  return `${d} ${HINDI_MONTHS_GREG[m - 1]} ${y}, ${wd}`;
}

export function sunLongitude(jd) {
  const T = (jd - 2451545.0) / 36525.0;
  const L0 = norm360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
  const M = norm360(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const Mr = M * DEG;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mr) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * Mr) +
    0.000289 * Math.sin(3 * Mr);
  const omega = 125.04 - 1934.136 * T;
  return norm360(L0 + C - 0.00569 - 0.00478 * Math.sin(omega * DEG));
}

const MOON_TERMS = [
  [0, 0, 1, 0, 6288774], [2, 0, -1, 0, 1274027], [2, 0, 0, 0, 658314], [0, 0, 2, 0, 213618],
  [0, 1, 0, 0, -185116], [0, 0, 0, 2, -114332], [2, 0, -2, 0, 58793], [2, -1, -1, 0, 57066],
  [2, 0, 1, 0, 53322], [2, -1, 0, 0, 45758], [0, 1, -1, 0, -40923], [1, 0, 0, 0, -34720],
  [0, 1, 1, 0, -30383], [2, 0, 0, -2, 15327], [0, 0, 1, 2, -12528], [0, 0, 1, -2, 10980],
  [4, 0, -1, 0, 10675], [0, 0, 3, 0, 10034], [4, 0, -2, 0, 8548], [2, 1, -1, 0, -7888],
  [2, 1, 0, 0, -6766], [1, 0, -1, 0, -5163], [1, 1, 0, 0, 4987], [2, -1, 1, 0, 4036],
  [2, 0, 2, 0, 3994], [4, 0, 0, 0, 3861], [2, 0, -3, 0, 3665], [0, 1, -2, 0, -2689],
  [2, 0, -1, 2, -2602], [2, -1, -2, 0, 2390], [1, 0, 1, 0, -2348], [2, -2, 0, 0, 2236]
];

export function moonLongitude(jd) {
  const T = (jd - 2451545.0) / 36525.0;
  const T2 = T * T;
  const T3 = T2 * T;
  const T4 = T3 * T;
  const Lp = norm360(218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000);
  const D = norm360(297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000);
  const M = norm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000);
  const Mp = norm360(134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000);
  const F = norm360(93.2720950 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000);
  const E = 1.0 - 0.002516 * T - 0.0000074 * T2;

  let sl = 0;
  for (let i = 0; i < MOON_TERMS.length; i++) {
    const [d, m, mp, f, coeff] = MOON_TERMS[i];
    const arg = (d * D + m * M + mp * Mp + f * F) * DEG;
    const ef = Math.abs(m) === 1 ? E : Math.abs(m) === 2 ? E * E : 1;
    sl += coeff * ef * Math.sin(arg);
  }
  return norm360(Lp + sl / 1000000.0);
}

export function lahiriAyanamsha(jd) {
  const T = (jd - 2451545.0) / 36525.0;
  return 23.853055 + 1.396971278 * T + 0.0003088 * T * T;
}

export function siderealSunLon(jd) {
  return norm360(sunLongitude(jd) - lahiriAyanamsha(jd));
}

export function siderealMoonLon(jd) {
  return norm360(moonLongitude(jd) - lahiriAyanamsha(jd));
}

export function tithiAngle(jd) {
  return norm360(moonLongitude(jd) - sunLongitude(jd));
}

function signedAngleDiff(actual, target) {
  let diff = ((actual - target + 180) % 360 + 360) % 360 - 180;
  return diff;
}

export function findTithiJD(targetDeg, jdGuess) {
  let jd = jdGuess;
  for (let i = 0; i < 12; i++) {
    const diff = signedAngleDiff(tithiAngle(jd), targetDeg);
    if (Math.abs(diff) < 1e-4) break;
    jd -= diff / 12.19075;
  }
  return jd;
}

export function findSankrantiJD(targetSidDeg, jdGuess) {
  let jd = jdGuess;
  for (let i = 0; i < 12; i++) {
    const diff = signedAngleDiff(siderealSunLon(jd), targetSidDeg);
    if (Math.abs(diff) < 1e-4) break;
    jd -= diff / 0.9856;
  }
  return jd;
}

// Multi-tier caches for 60FPS instant navigation
const sunCache = new Map();
const cycleCache = new Map();
const dayCache = new Map();
const yearVratCache = new Map();

export function getKashiSunTimes(year, month, day) {
  const key = dateKey(year, month, day);
  if (sunCache.has(key)) return sunCache.get(key);

  const jdNoonUTC = toJDUTC(year, month, day, 6.5);
  const T = (jdNoonUTC - 2451545.0) / 36525.0;
  const L0 = norm360(280.46646 + T * (36000.76983 + 0.0003032 * T));
  const M = norm360(357.52911 + T * (35999.05029 - 0.0001537 * T));
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
  const Mr = M * DEG;
  const C =
    Math.sin(Mr) * (1.914602 - T * (0.004817 + 0.000014 * T)) +
    Math.sin(2 * Mr) * (0.019993 - 0.000101 * T) +
    Math.sin(3 * Mr) * 0.000289;
  const trueLon = L0 + C;
  const omega = 125.04 - 1934.136 * T;
  const appLon = trueLon - 0.00569 - 0.00478 * Math.sin(omega * DEG);
  const eps0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
  const eps = eps0 + 0.00256 * Math.cos(omega * DEG);
  const decl = Math.asin(Math.sin(eps * DEG) * Math.sin(appLon * DEG));
  const y = Math.tan((eps / 2) * DEG) ** 2;
  const L0r = L0 * DEG;
  const eqTime =
    (4 *
      (y * Math.sin(2 * L0r) -
        2 * e * Math.sin(Mr) +
        4 * e * y * Math.sin(Mr) * Math.cos(2 * L0r) -
        0.5 * y * y * Math.sin(4 * L0r) -
        1.25 * e * e * Math.sin(2 * Mr))) /
    DEG;

  const latR = KASHI_LAT * DEG;
  const cosHA = Math.max(
    -1,
    Math.min(1, Math.cos(90.833 * DEG) / (Math.cos(latR) * Math.cos(decl)) - Math.tan(latR) * Math.tan(decl))
  );
  const ha = Math.acos(cosHA) / DEG;
  const solarNoonISTMin = 720 - 4 * KASHI_LON - eqTime + 330;
  const sunriseMin = solarNoonISTMin - 4 * ha;
  const sunsetMin = solarNoonISTMin + 4 * ha;
  const jdMidnightIST = toJDUTC(year, month, day, 0) - IST_OFFSET;

  const res = {
    sunriseJD: jdMidnightIST + sunriseMin / 1440.0,
    sunsetJD: jdMidnightIST + sunsetMin / 1440.0,
    sunriseMin,
    sunsetMin,
    sunriseStr: formatTime12Hindi(Math.floor(sunriseMin / 60), Math.round(sunriseMin % 60)),
    sunsetStr: formatTime12Hindi(Math.floor(sunsetMin / 60), Math.round(sunsetMin % 60))
  };
  sunCache.set(key, res);
  return res;
}

/**
 * Computes exact Lunar Cycle metadata for synodic index k (from Amavasya k to Amavasya k+1)
 */
export function getLunarCycle(k) {
  if (cycleCache.has(k)) return cycleCache.get(k);

  const nm1 = findTithiJD(0, J2000_NEW_MOON_JD + k * SYNODIC_MONTH);
  const nm2 = findTithiJD(0, J2000_NEW_MOON_JD + (k + 1) * SYNODIC_MONTH);
  const purnimaEnd = findTithiJD(180, nm1 + SYNODIC_MONTH * 0.5);

  const r1 = Math.floor(siderealSunLon(nm1) / 30);
  const r2 = Math.floor(siderealSunLon(nm2) / 30);
  const isAdhik = r1 === r2;

  // Amanta month index: Sun in Meena (11) -> Chaitra (0), Mesha (0) -> Vaishakha (1), etc.
  const amantaIdx = (r1 + 1) % 12;

  const cycle = {
    k,
    nm1,
    nm2,
    purnimaEnd,
    amantaIdx,
    isAdhik
  };
  cycleCache.set(k, cycle);
  return cycle;
}

export function getCycleForJD(jd) {
  let k = Math.floor((jd - J2000_NEW_MOON_JD) / SYNODIC_MONTH);
  let cyc = getLunarCycle(k);
  while (jd < cyc.nm1) {
    k -= 1;
    cyc = getLunarCycle(k);
  }
  while (jd >= cyc.nm2) {
    k += 1;
    cyc = getLunarCycle(k);
  }
  return cyc;
}

/**
 * Purnimanta (Kashi) Maas & Vikram Samvat for a given JD
 */
export function getKashiMaasInfo(jd) {
  const cyc = getCycleForJD(jd);
  const ang = tithiAngle(jd);
  const tithiNum = Math.floor(ang / 12) + 1; // 1..30
  const isShukla = tithiNum <= 15;
  const paksha = isShukla ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष';

  // In Purnimanta (Kashi) system:
  // Shukla Paksha shares the Amanta month name; Krishna Paksha advances to the next month name.
  let maasIdx = isShukla ? cyc.amantaIdx : (cyc.amantaIdx + 1) % 12;
  let isAdhik = cyc.isAdhik;

  // If the NEXT cycle is Adhik, Krishna Paksha of current cycle stays Shuddha of next month
  const maasName = (isAdhik ? 'अधिक ' : '') + KASHI_MAAS_NAMES[maasIdx];

  const ist = jdToISTParts(jd);
  // Vikram Samvat transitions at Chaitra Shukla Pratipada (amantaIdx === 0 && isShukla)
  let samvat = ist.year + 57;
  if (ist.month <= 3) {
    // Before Chaitra Shukla 1
    if (maasIdx >= 9 || (maasIdx === 0 && !isShukla)) {
      samvat = ist.year + 56;
    }
  }

  return {
    maasIdx,
    amantaIdx: cyc.amantaIdx,
    maasName,
    paksha,
    isShukla,
    isAdhik,
    tithiNum,
    samvat
  };
}

export function getTithiIntervalAtJD(jd) {
  const ang = tithiAngle(jd);
  const tithiIdx0 = Math.floor(ang / 12); // 0..29
  const startDeg = tithiIdx0 * 12;
  const endDeg = ((tithiIdx0 + 1) * 12) % 360;
  const frac = (ang - startDeg) / 12;
  const startJD = findTithiJD(startDeg, jd - frac * 0.98);
  const endJD = findTithiJD(endDeg, jd + (1 - frac) * 0.98);
  return {
    tithiNum: tithiIdx0 + 1,
    tithiName: TITHI_NAMES[tithiIdx0],
    tithiShort: TITHI_SHORT[tithiIdx0],
    paksha: tithiIdx0 < 15 ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष',
    isShukla: tithiIdx0 < 15,
    startJD,
    endJD,
    progressPct: Math.max(0, Math.min(100, Math.round(frac * 100)))
  };
}

/**
 * Helper: find civil date whose sunrise/event window best matches a target JD interval
 */
function pickCivilDateForWindow(tStartJD, tEndJD, mode = 'udaya') {
  const pStart = jdToISTParts(tStartJD);
  const pEnd = jdToISTParts(tEndJD);

  // Build candidate civil dates from pStart - 1 to pEnd + 1
  const candidates = [];
  let cur = addDays(pStart.year, pStart.month, pStart.day, -1);
  const limitKey = dateKey(
    addDays(pEnd.year, pEnd.month, pEnd.day, 1).year,
    addDays(pEnd.year, pEnd.month, pEnd.day, 1).month,
    addDays(pEnd.year, pEnd.month, pEnd.day, 1).day
  );
  for (let i = 0; i < 6; i++) {
    const k = dateKey(cur.year, cur.month, cur.day);
    const sun = getKashiSunTimes(cur.year, cur.month, cur.day);
    candidates.push({ ...cur, key: k, sun });
    if (k === limitKey) break;
    cur = addDays(cur.year, cur.month, cur.day, 1);
  }

  if (mode === 'pradosh') {
    // Pradosh kaal: sunset to sunset + 1h45m
    let best = null;
    let bestOverlap = -1;
    for (const c of candidates) {
      const wStart = c.sun.sunsetJD;
      const wEnd = c.sun.sunsetJD + 1.75 / 24;
      const overlap = Math.min(tEndJD, wEnd) - Math.max(tStartJD, wStart);
      if (overlap > bestOverlap) {
        bestOverlap = overlap;
        best = c;
      }
    }
    if (best && bestOverlap > 0) return best;
  }

  if (mode === 'nishita') {
    // Nishita kaal: ~23:45 to 00:35 IST of next calendar day (anchored on the evening's civil date)
    for (const c of candidates) {
      const midJD = toJDUTC(c.year, c.month, c.day, 18.5); // 00:00 IST next midnight
      if (midJD >= tStartJD && midJD <= tEndJD) return c;
    }
  }

  if (mode === 'evening') {
    // Evening / Moonrise (Purnima, Sankashti Chaturthi, Karwa Chauth)
    for (const c of candidates) {
      const eveJD = c.sun.sunsetJD + 1.0 / 24;
      if (eveJD >= tStartJD && eveJD <= tEndJD) return c;
    }
  }

  if (mode === 'madhyahna') {
    // Midday (Vinayak Chaturthi, Ram Navami)
    for (const c of candidates) {
      const noonJD = (c.sun.sunriseJD + c.sun.sunsetJD) / 2;
      if (noonJD >= tStartJD && noonJD <= tEndJD) return c;
    }
  }

  if (mode === 'ekadashi') {
    // Smarta / Kashi rule: prefer civil date where Ekadashi prevails at Arunodaya (sunrise - 1.5h) & sunrise
    const matches = candidates.filter((c) => c.sun.sunriseJD >= tStartJD && c.sun.sunriseJD < tEndJD);
    if (matches.length === 1) return matches[0];
    if (matches.length >= 2) {
      // Vriddhi Ekadashi: choose the second day (clean Dwadashi-yukta, never Dashami-viddha)
      return matches[1];
    }
    // Kshaya Ekadashi: starts after sunrise and ends before next sunrise -> observe on starting civil day
    for (const c of candidates) {
      if (tStartJD >= c.sun.sunriseJD && tStartJD < c.sun.sunriseJD + 1) return c;
    }
  }

  // Default Udaya-tithi rule (tithi prevailing at sunrise)
  for (const c of candidates) {
    if (c.sun.sunriseJD >= tStartJD && c.sun.sunriseJD < tEndJD) return c;
  }
  // Fallback for Kshaya tithi: day where midpoint falls
  const mid = jdToISTParts((tStartJD + tEndJD) / 2);
  return { ...mid, sun: getKashiSunTimes(mid.year, mid.month, mid.day) };
}

/**
 * Computes strictly valid Ekadashi Parana window (always paranaStart < paranaEnd)
 */
function computeEkadashiParana(ekadashiDate, dwadashiStartJD, dwadashiEndJD) {
  const nextD = addDays(ekadashiDate.year, ekadashiDate.month, ekadashiDate.day, 1);
  const nextSun = getKashiSunTimes(nextD.year, nextD.month, nextD.day);

  // Hari Vasara = first 1/4th of Dwadashi duration
  const dwadashiDur = Math.max(0.5, dwadashiEndJD - dwadashiStartJD);
  const hariVasaraEnd = dwadashiStartJD + dwadashiDur * 0.25;

  let paranaStart = Math.max(nextSun.sunriseJD, hariVasaraEnd);
  // Ideal Pratah-kal window = 2 hours 24 mins after sunrise (or Dwadashi end if earlier)
  let paranaEnd = Math.min(dwadashiEndJD, paranaStart + 2.4 / 24);

  // Edge case: if Dwadashi ends before sunrise or within 15 minutes of paranaStart
  if (paranaEnd <= paranaStart + 15 / 1440) {
    if (dwadashiEndJD > nextSun.sunriseJD + 20 / 1440) {
      paranaStart = nextSun.sunriseJD;
      paranaEnd = dwadashiEndJD;
    } else {
      // Dwadashi ended before next sunrise -> Parana right after sunrise in Pratah-kal
      paranaStart = nextSun.sunriseJD;
      paranaEnd = nextSun.sunriseJD + 2.25 / 24;
    }
  }

  return {
    paranaDateKey: dateKey(nextD.year, nextD.month, nextD.day),
    paranaStartJD: paranaStart,
    paranaEndJD: paranaEnd,
    paranaLabel: `${nextD.day} ${HINDI_MONTHS_GREG[nextD.month - 1]} — ${formatJDTime(paranaStart)} से ${formatJDTime(paranaEnd)}`
  };
}

/**
 * Generates ALL zero-duplicate Vrats for a given Gregorian year (1950–2100+)
 * Purely lunar-cycle driven: impossible to duplicate on Vriddhi Tithi or miss on Kshaya Tithi.
 */
export function getVratsForYear(year) {
  if (yearVratCache.has(year)) return yearVratCache.get(year);

  const jan1JD = toJDUTC(year, 1, 1, 0) - IST_OFFSET;
  const dec31JD = toJDUTC(year, 12, 31, 23.9) - IST_OFFSET;
  const kStart = Math.floor((jan1JD - J2000_NEW_MOON_JD) / SYNODIC_MONTH) - 1;
  const kEnd = Math.ceil((dec31JD - J2000_NEW_MOON_JD) / SYNODIC_MONTH) + 1;

  const vrats = [];
  const seenKey = new Set();

  const pushVrat = (vrat) => {
    if (vrat.year !== year) return;
    const dedupeId = `${vrat.dateKey}|${vrat.category}|${vrat.name}`;
    if (seenKey.has(dedupeId)) return;
    seenKey.add(dedupeId);
    vrats.push(vrat);
  };

  for (let k = kStart; k <= kEnd; k++) {
    const cyc = getLunarCycle(k);
    const { nm1, amantaIdx, isAdhik } = cyc;
    const shuklaMaas = (isAdhik ? 'अधिक ' : '') + KASHI_MAAS_NAMES[amantaIdx];
    const krishnaMaasIdx = (amantaIdx + 1) % 12;
    const krishnaMaas = (isAdhik ? 'अधिक ' : '') + KASHI_MAAS_NAMES[krishnaMaasIdx];

    // Helper to get exact Tithi start/end inside cycle k (tNum: 1..30)
    const tBounds = (tNum) => {
      const sDeg = (tNum - 1) * 12;
      const eDeg = (tNum * 12) % 360;
      const sJD = findTithiJD(sDeg, nm1 + ((tNum - 1) / 30) * SYNODIC_MONTH);
      const eJD = findTithiJD(eDeg, nm1 + (tNum / 30) * SYNODIC_MONTH);
      return { sJD, eJD };
    };

    // 1. Shukla Ekadashi (Tithi 11)
    {
      const t11 = tBounds(11);
      const t12 = tBounds(12);
      const dt = pickCivilDateForWindow(t11.sJD, t11.eJD, 'ekadashi');
      const parana = computeEkadashiParana(dt, t12.sJD, t12.eJD);
      const eName = isAdhik ? 'पद्मिनी (अधिक) एकादशी' : EKADASHI_SHUKLA[amantaIdx];
      pushVrat({
        id: `ek-s-${k}`,
        dateKey: dt.key,
        year: dt.year,
        month: dt.month,
        day: dt.day,
        name: eName,
        category: 'ekadashi',
        categoryLabel: 'एकादशी',
        dotColor: 'saffron',
        maas: `${shuklaMaas} शुक्ल एकादशी`,
        startTime: `${dt.day} ${HINDI_MONTHS_GREG[dt.month - 1]}, सूर्योदय (${dt.sun.sunriseStr}) से`,
        tithiSpan: `${formatJDDateTime(t11.sJD)} से ${formatJDDateTime(t11.eJD)}`,
        paranaTime: parana.paranaLabel,
        paranaStartJD: parana.paranaStartJD,
        paranaEndJD: parana.paranaEndJD,
        vidhi: 'प्रातः स्नान कर भगवान विष्णु का पूजन, तुलसी दल अर्पण एवं फलाहार व्रत रखें। द्वादशी को हरि वासर समाप्त होने पर पारण करें।'
      });
    }

    // 2. Krishna Ekadashi (Tithi 26)
    {
      const t26 = tBounds(26);
      const t27 = tBounds(27);
      const dt = pickCivilDateForWindow(t26.sJD, t26.eJD, 'ekadashi');
      const parana = computeEkadashiParana(dt, t27.sJD, t27.eJD);
      const eName = isAdhik ? 'परमा (अधिक) एकादशी' : EKADASHI_KRISHNA[krishnaMaasIdx];
      pushVrat({
        id: `ek-k-${k}`,
        dateKey: dt.key,
        year: dt.year,
        month: dt.month,
        day: dt.day,
        name: eName,
        category: 'ekadashi',
        categoryLabel: 'एकादशी',
        dotColor: 'saffron',
        maas: `${krishnaMaas} कृष्ण एकादशी`,
        startTime: `${dt.day} ${HINDI_MONTHS_GREG[dt.month - 1]}, सूर्योदय (${dt.sun.sunriseStr}) से`,
        tithiSpan: `${formatJDDateTime(t26.sJD)} से ${formatJDDateTime(t26.eJD)}`,
        paranaTime: parana.paranaLabel,
        paranaStartJD: parana.paranaStartJD,
        paranaEndJD: parana.paranaEndJD,
        vidhi: 'एकादशी के दिन चावल एवं अन्न का त्याग करें, विष्णु सहस्रनाम का पाठ करें व द्वादशी को शुभ समय में पारण करें।'
      });
    }

    // 3. Shukla Pradosh (Tithi 13) & Krishna Pradosh (Tithi 28)
    for (const [tNum, pLabel, mLabel, tag] of [
      [13, 'शुक्ल त्रयोदशी', shuklaMaas, 's'],
      [28, 'कृष्ण त्रयोदशी', krishnaMaas, 'k']
    ]) {
      const tb = tBounds(tNum);
      const dt = pickCivilDateForWindow(tb.sJD, tb.eJD, 'pradosh');
      const wd = getWeekday(dt.year, dt.month, dt.day);
      const pradoshStart = dt.sun.sunsetJD;
      const pradoshEnd = dt.sun.sunsetJD + 1.75 / 24;
      const nextD = addDays(dt.year, dt.month, dt.day, 1);
      const nextSun = getKashiSunTimes(nextD.year, nextD.month, nextD.day);
      pushVrat({
        id: `pr-${tag}-${k}`,
        dateKey: dt.key,
        year: dt.year,
        month: dt.month,
        day: dt.day,
        name: `${PRADOSH_PREFIX[wd]} प्रदोष व्रत`,
        category: 'pradosh',
        categoryLabel: 'प्रदोष',
        dotColor: 'purple',
        maas: `${mLabel} ${pLabel}`,
        startTime: `${dt.day} ${HINDI_MONTHS_GREG[dt.month - 1]}, सूर्योदय (${dt.sun.sunriseStr}) से (पूजा: ${formatJDTime(pradoshStart)}–${formatJDTime(pradoshEnd)})`,
        tithiSpan: `${formatJDDateTime(tb.sJD)} से ${formatJDDateTime(tb.eJD)}`,
        paranaTime: `रात्रि प्रदोष पूजन के बाद फलाहार या ${nextD.day} ${HINDI_MONTHS_GREG[nextD.month - 1]}, ${nextSun.sunriseStr} के बाद`,
        vidhi: 'सूर्यास्त के समय प्रदोष काल में भगवान शिव का पंचामृत से अभिषेक करें व महामृत्युंजय मंत्र का जप करें।'
      });
    }

    // 4. Purnima (Tithi 15)
    {
      const tb = tBounds(15);
      const dt = pickCivilDateForWindow(tb.sJD, tb.eJD, 'evening');
      const nextD = addDays(dt.year, dt.month, dt.day, 1);
      const nextSun = getKashiSunTimes(nextD.year, nextD.month, nextD.day);
      let pName = `${shuklaMaas} पूर्णिमा व्रत`;
      if (!isAdhik) {
        if (amantaIdx === 0) pName = 'चैत्र पूर्णिमा व हनुमान जयंती';
        else if (amantaIdx === 1) pName = 'वैशाख (बुद्ध) पूर्णिमा';
        else if (amantaIdx === 3) pName = 'गुरु (आषाढ़) पूर्णिमा';
        else if (amantaIdx === 4) pName = 'श्रावण पूर्णिमा (रक्षा बंधन)';
        else if (amantaIdx === 6) pName = 'शरद (आश्विन) पूर्णिमा';
        else if (amantaIdx === 7) pName = 'कार्तिक पूर्णिमा (देव दीपावली)';
        else if (amantaIdx === 9) pName = 'पौष पूर्णिमा व्रत';
        else if (amantaIdx === 10) pName = 'माघी पूर्णिमा व्रत';
        else if (amantaIdx === 11) pName = 'फाल्गुन पूर्णिमा (होलिका दहन)';
      }
      pushVrat({
        id: `pur-${k}`,
        dateKey: dt.key,
        year: dt.year,
        month: dt.month,
        day: dt.day,
        name: pName,
        category: 'purnima',
        categoryLabel: 'पूर्णिमा/अमावस्या',
        dotColor: 'amber',
        maas: `${shuklaMaas} पूर्णिमा`,
        startTime: `${dt.day} ${HINDI_MONTHS_GREG[dt.month - 1]}, सूर्योदय (${dt.sun.sunriseStr}) से`,
        tithiSpan: `${formatJDDateTime(tb.sJD)} से ${formatJDDateTime(tb.eJD)}`,
        paranaTime: `चंद्रोदय अर्घ्य व सत्यनारायण कथा के बाद या ${nextD.day} ${HINDI_MONTHS_GREG[nextD.month - 1]}, ${nextSun.sunriseStr} पर`,
        vidhi: 'प्रातः गंगा/तीर्थ स्नान, श्री सत्यनारायण भगवान की कथा और रात्रि में चंद्रमा को अर्घ्य अर्पित करें।'
      });
    }

    // 5. Amavasya (Tithi 30)
    {
      const tb = tBounds(30);
      const amaMode = (!isAdhik && krishnaMaasIdx === 7) ? 'pradosh' : 'udaya';
      const dt = pickCivilDateForWindow(tb.sJD, tb.eJD, amaMode);
      const wd = getWeekday(dt.year, dt.month, dt.day);
      let aName = `${krishnaMaas} अमावस्या`;
      if (!isAdhik) {
        if (krishnaMaasIdx === 10) aName = 'मौनी (माघ) अमावस्या';
        else if (krishnaMaasIdx === 6) aName = 'सर्वपितृ अमावस्या';
        else if (krishnaMaasIdx === 7) aName = 'कार्तिक अमावस्या (दीपावली)';
        else if (wd === 1) aName = `सोमवती (${krishnaMaas}) अमावस्या`;
        else if (wd === 6) aName = `शनि (${krishnaMaas}) अमावस्या`;
      }
      const nextD = addDays(dt.year, dt.month, dt.day, 1);
      const nextSun = getKashiSunTimes(nextD.year, nextD.month, nextD.day);
      pushVrat({
        id: `ama-${k}`,
        dateKey: dt.key,
        year: dt.year,
        month: dt.month,
        day: dt.day,
        name: aName,
        category: 'purnima',
        categoryLabel: 'पूर्णिमा/अमावस्या',
        dotColor: 'amber',
        maas: `${krishnaMaas} अमावस्या`,
        startTime: `${dt.day} ${HINDI_MONTHS_GREG[dt.month - 1]}, सूर्योदय (${dt.sun.sunriseStr}) से`,
        tithiSpan: `${formatJDDateTime(tb.sJD)} से ${formatJDDateTime(tb.eJD)}`,
        paranaTime: `${nextD.day} ${HINDI_MONTHS_GREG[nextD.month - 1]}, सूर्योदय (${nextSun.sunriseStr}) के बाद`,
        vidhi: 'प्रातः पवित्र स्नान, पितृ तर्पण एवं ब्राह्मण या ज़रूरतमंद को अन्न-वस्त्र का दान करें।'
      });
    }

    // 6. Masik Shivratri / Mahashivratri (Tithi 29)
    {
      const tb = tBounds(29);
      const dt = pickCivilDateForWindow(tb.sJD, tb.eJD, 'nishita');
      const isMaha = !isAdhik && krishnaMaasIdx === 11;
      const nextD = addDays(dt.year, dt.month, dt.day, 1);
      const nextSun = getKashiSunTimes(nextD.year, nextD.month, nextD.day);
      pushVrat({
        id: `shv-${k}`,
        dateKey: dt.key,
        year: dt.year,
        month: dt.month,
        day: dt.day,
        name: isMaha ? 'महाशिवरात्रि व्रत' : 'मासिक शिवरात्रि व्रत',
        category: 'chaturthi',
        categoryLabel: 'चतुर्थी/शिवरात्रि',
        dotColor: isMaha ? 'crimson' : 'purple',
        maas: `${krishnaMaas} कृष्ण चतुर्दशी`,
        startTime: `${dt.day} ${HINDI_MONTHS_GREG[dt.month - 1]}, सूर्योदय (${dt.sun.sunriseStr}) से (निशिता पूजा: मध्यरात्रि)`,
        tithiSpan: `${formatJDDateTime(tb.sJD)} से ${formatJDDateTime(tb.eJD)}`,
        paranaTime: `${nextD.day} ${HINDI_MONTHS_GREG[nextD.month - 1]}, ${nextSun.sunriseStr} से ${formatJDTime(nextSun.sunriseJD + 3 / 24)}`,
        vidhi: isMaha
          ? 'चारों प्रहर में भगवान शिव का रुद्राभिषेक करें, रात्रि जागरण करें और प्रातः सूर्योदय के बाद पारण करें।'
          : 'निशिता काल (मध्यरात्रि) में शिवलिंग पर जल, दूध व बेलपत्र अर्पित करें।'
      });
    }

    // 7. Sankashti Chaturthi (Tithi 19) & Vinayak Chaturthi (Tithi 4)
    {
      const tbS = tBounds(19);
      const dtS = pickCivilDateForWindow(tbS.sJD, tbS.eJD, 'evening');
      let sName = 'संकष्टी गणेश चतुर्थी';
      let dotC = 'purple';
      if (!isAdhik && krishnaMaasIdx === 10) {
        sName = 'सकट चौथ (तिलकुट संकष्टी)';
        dotC = 'crimson';
      } else if (!isAdhik && krishnaMaasIdx === 7) {
        sName = 'करवा चौथ (संकष्टी चतुर्थी)';
        dotC = 'crimson';
      }
      pushVrat({
        id: `sank-${k}`,
        dateKey: dtS.key,
        year: dtS.year,
        month: dtS.month,
        day: dtS.day,
        name: sName,
        category: 'chaturthi',
        categoryLabel: 'चतुर्थी/शिवरात्रि',
        dotColor: dotC,
        maas: `${krishnaMaas} कृष्ण चतुर्थी`,
        startTime: `${dtS.day} ${HINDI_MONTHS_GREG[dtS.month - 1]}, सूर्योदय (${dtS.sun.sunriseStr}) से`,
        tithiSpan: `${formatJDDateTime(tbS.sJD)} से ${formatJDDateTime(tbS.eJD)}`,
        paranaTime: `रात्रि चंद्रोदय दर्शन व अर्घ्य के पश्चात्`,
        vidhi: 'श्री गणेश जी का पूजन कर दिन भर उपवास रखें और रात्रि में चंद्रमा को अर्घ्य देकर व्रत खोलें।'
      });

      const tbV = tBounds(4);
      const dtV = pickCivilDateForWindow(tbV.sJD, tbV.eJD, 'madhyahna');
      const isGanesh = !isAdhik && amantaIdx === 5;
      pushVrat({
        id: `vin-${k}`,
        dateKey: dtV.key,
        year: dtV.year,
        month: dtV.month,
        day: dtV.day,
        name: isGanesh ? 'श्री गणेश चतुर्थी (महापर्व)' : 'विनायक चतुर्थी व्रत',
        category: 'chaturthi',
        categoryLabel: 'चतुर्थी/शिवरात्रि',
        dotColor: isGanesh ? 'crimson' : 'purple',
        maas: `${shuklaMaas} शुक्ल चतुर्थी`,
        startTime: `${dtV.day} ${HINDI_MONTHS_GREG[dtV.month - 1]}, सूर्योदय (${dtV.sun.sunriseStr}) से`,
        tithiSpan: `${formatJDDateTime(tbV.sJD)} से ${formatJDDateTime(tbV.eJD)}`,
        paranaTime: `संध्या गणेश आरती के पश्चात् (रात्रि चंद्र दर्शन वर्जित)`,
        vidhi: 'मध्याह्न काल में श्री गणेश जी की स्थापना व पूजा करें, मोदक का भोग लगाएँ।'
      });
    }

    // 8. Major Annual Festivals (only in non-Adhik months)
    if (!isAdhik) {
      const addFestival = (tNum, mode, name, mLabel, pakshaTxt, paranaTxt, vidhiTxt) => {
        const tb = tBounds(tNum);
        const dt = pickCivilDateForWindow(tb.sJD, tb.eJD, mode);
        pushVrat({
          id: `fest-${amantaIdx}-${tNum}-${k}`,
          dateKey: dt.key,
          year: dt.year,
          month: dt.month,
          day: dt.day,
          name,
          category: 'major',
          categoryLabel: 'प्रमुख पर्व',
          dotColor: 'crimson',
          maas: `${mLabel} ${pakshaTxt}`,
          startTime: `${dt.day} ${HINDI_MONTHS_GREG[dt.month - 1]}, सूर्योदय (${dt.sun.sunriseStr}) से`,
          tithiSpan: `${formatJDDateTime(tb.sJD)} से ${formatJDDateTime(tb.eJD)}`,
          paranaTime: paranaTxt,
          vidhi: vidhiTxt
        });
      };

      if (amantaIdx === 0) {
        addFestival(1, 'udaya', 'चैत्र नवरात्रि प्रारंभ (घटस्थापना)', shuklaMaas, 'शुक्ल प्रतिपदा', 'नवमी / दशमी को हवन व कन्या पूजन के बाद', 'प्रातः कलश स्थापना करें और माँ शैलपुत्री की उपासना से नौ दिवसीय व्रत प्रारंभ करें।');
        addFestival(9, 'madhyahna', 'श्री राम नवमी व्रत', shuklaMaas, 'शुक्ल नवमी', 'अगले दिन दशमी को सूर्योदय के बाद पारण', 'मध्याह्न काल में प्रभु श्रीराम का जन्मोत्सव मनाएँ, कन्या पूजन व हवन करें।');
      }
      if (amantaIdx === 1) {
        addFestival(3, 'udaya', 'अक्षय तृतीया', shuklaMaas, 'शुक्ल तृतीया', 'संध्या पूजन के पश्चात् सात्विक भोजन', 'भगवान विष्णु व माता लक्ष्मी की आराधना, जल कलश व अन्न दान करें।');
      }
      if (amantaIdx === 2) {
        addFestival(10, 'udaya', 'गंगा दशहरा', shuklaMaas, 'शुक्ल दशमी', 'संध्या आरती के पश्चात्', 'प्रातः गंगा स्नान एवं दस प्रकार के दान (जल, अन्न, फल, वस्त्र आदि) करें।');
      }
      if (amantaIdx === 4) {
        addFestival(3, 'udaya', 'हरियाली तीज व्रत', shuklaMaas, 'शुक्ल तृतीया', 'अगले दिन प्रातः स्नान के बाद पारण', 'भगवान शिव और माता पार्वती की पूजा कर अखंड सौभाग्य की कामना करें।');
        addFestival(5, 'udaya', 'नाग पंचमी', shuklaMaas, 'शुक्ल पंचमी', 'संध्या पूजन के पश्चात्', 'नाग देवता व भगवान शिव का दुग्धाभिषेक व पूजन करें।');
      }
      if (krishnaMaasIdx === 5) {
        addFestival(23, 'nishita', 'श्रीकृष्ण जन्माष्टमी व्रत', krishnaMaas, 'कृष्ण अष्टमी', 'मध्यरात्रि जन्मोत्सव के बाद या अगले दिन प्रातः सूर्योदय पर', 'दिन भर उपवास रखकर रात्रि 12 बजे लड्डू गोपाल का अभिषेक व जन्मोत्सव मनाएँ।');
      }
      if (amantaIdx === 5) {
        addFestival(3, 'udaya', 'हरतालिका तीज व्रत', shuklaMaas, 'शुक्ल तृतीया', 'अगले दिन चतुर्थी को सूर्योदय के बाद पारण', 'निर्जला या फलाहार व्रत रखकर रात्रि चारों प्रहर में शिव-पार्वती पूजन करें।');
        addFestival(14, 'udaya', 'अनंत चतुर्दशी व्रत', shuklaMaas, 'शुक्ल चतुर्दशी', 'पूजन व अनंत सूत्र धारण के बाद', 'भगवान विष्णु के अनंत रूप की पूजा करें और 14 गांठों वाला अनंत सूत्र बाँधें।');
      }
      if (amantaIdx === 6) {
        addFestival(1, 'udaya', 'शारदीय नवरात्रि (कलश स्थापना)', shuklaMaas, 'शुक्ल प्रतिपदा', 'महाष्टमी/नवमी हवन व दशमी प्रातः पारण', 'कलश स्थापना कर नौ दिनों तक माँ दुर्गा के नौ स्वरूपों की आराधना करें।');
        addFestival(8, 'udaya', 'दुर्गा महाष्टमी व्रत', shuklaMaas, 'शुक्ल अष्टमी', 'नवमी को हवन व कन्या पूजन के बाद', 'माँ महागौरी का पूजन, कन्या भोजन व संधि पूजा करें।');
        addFestival(10, 'udaya', 'विजयदशमी (दशहरा)', shuklaMaas, 'शुक्ल दशमी', 'सूर्योदय के बाद नवरात्रि व्रत पारण', 'अपराजिता पूजन, शमी वृक्ष पूजा एवं असत्य पर सत्य की विजय का पर्व मनाएँ।');
      }
      if (krishnaMaasIdx === 7) {
        addFestival(23, 'evening', 'अहोई अष्टमी व्रत', krishnaMaas, 'कृष्ण अष्टमी', 'रात्रि तारे देखकर अर्घ्य देने के बाद', 'संतान की दीर्घायु हेतु अहोई माता का पूजन करें और तारों को अर्घ्य दें।');
        addFestival(28, 'evening', 'धनतेरस (धन्वंतरि त्रयोदशी)', krishnaMaas, 'कृष्ण त्रयोदशी', 'प्रदोष काल लक्ष्मी-कुबेर पूजन के बाद', 'सायं यम दीपदान करें तथा भगवान धन्वंतरि व माता लक्ष्मी की पूजा करें।');
      }
      if (amantaIdx === 7) {
        addFestival(2, 'madhyahna', 'भाई दूज (यम द्वितीया)', shuklaMaas, 'शुक्ल द्वितीया', 'तिलक एवं पूजन के पश्चात्', 'बहनें भाइयों को तिलक कर दीर्घायु की कामना करें।');
        addFestival(6, 'evening', 'सूर्य षष्ठी (छठ महापर्व)', shuklaMaas, 'शुक्ल षष्ठी', 'अगले दिन सप्तमी उगते सूर्य को अर्घ्य देकर पारण', 'अस्ताचलगामी एवं उदीयमान सूर्य देव को अर्घ्य अर्पित कर 36 घंटे का निर्जला व्रत पूर्ण करें।');
      }
      if (amantaIdx === 10) {
        addFestival(5, 'madhyahna', 'बसंत पंचमी (सरस्वती पूजा)', shuklaMaas, 'शुक्ल पंचमी', 'पूजन के पश्चात् पीले प्रसाद से', 'पीले वस्त्र धारण कर विद्या की देवी माँ सरस्वती की आराधना करें।');
      }
    }
  }

  // 9. Makar Sankranti (exact Solar ingress into sidereal 270° Makara Rashi)
  {
    const msJD = findSankrantiJD(270, toJDUTC(year, 1, 14, 6));
    const msIST = jdToISTParts(msJD);
    // Kashi Punya Kaal rule: if Sankranti is after sunset, observe next morning
    const sunOnDay = getKashiSunTimes(msIST.year, msIST.month, msIST.day);
    let obs = { year: msIST.year, month: msIST.month, day: msIST.day };
    if (msJD > sunOnDay.sunsetJD) {
      obs = addDays(msIST.year, msIST.month, msIST.day, 1);
    }
    const obsSun = getKashiSunTimes(obs.year, obs.month, obs.day);
    pushVrat({
      id: `ms-${year}`,
      dateKey: dateKey(obs.year, obs.month, obs.day),
      year: obs.year,
      month: obs.month,
      day: obs.day,
      name: 'मकर संक्रांति (खिचड़ी पर्व)',
      category: 'major',
      categoryLabel: 'प्रमुख पर्व',
      dotColor: 'crimson',
      maas: 'सूर्य उत्तरायण (मकर प्रवेश)',
      startTime: `संक्रांति समय: ${formatJDDateTime(msJD)}`,
      tithiSpan: `पुण्य काल: ${obs.day} जनवरी, ${obsSun.sunriseStr} से दोपहर`,
      paranaTime: `स्नान-दान के पश्चात् तिल-गुड़ व खिचड़ी प्रसाद`,
      vidhi: 'प्रातः तीर्थ स्नान करें, सूर्य देव को अर्घ्य दें तथा तिल, गुड़ व खिचड़ी का दान करें।'
    });
  }

  vrats.sort((a, b) => a.dateKey.localeCompare(b.dateKey));
  yearVratCache.set(year, vrats);
  return vrats;
}

export function getDayPanchang(year, month, day) {
  const key = dateKey(year, month, day);
  if (dayCache.has(key)) return dayCache.get(key);

  const sun = getKashiSunTimes(year, month, day);
  const tithi = getTithiIntervalAtJD(sun.sunriseJD);
  const kashi = getKashiMaasInfo(sun.sunriseJD);
  const nakIdx = Math.floor(siderealMoonLon(sun.sunriseJD) / (360 / 27)) % 27;
  const weekday = getWeekday(year, month, day);

  const yearVrats = getVratsForYear(year);
  const vrats = yearVrats.filter((v) => v.dateKey === key);
  const weeklyVrat = WEEKLY_NORMAL_VRATS[weekday];

  const data = {
    year,
    month,
    day,
    key,
    weekday,
    weekdayName: HINDI_WEEKDAYS_FULL[weekday],
    hindiDateStr: formatHindiDate(year, month, day),
    sun,
    tithi,
    kashi,
    nakshatra: NAKSHATRA_NAMES[nakIdx],
    vrats,
    weeklyVrat
  };
  dayCache.set(key, data);
  return data;
}

export function getMonthKashiHeader(year, month) {
  const first = getDayPanchang(year, month, 1);
  const last = getDayPanchang(year, month, daysInMonth(year, month));
  if (first.kashi.maasName === last.kashi.maasName) {
    return `${first.kashi.maasName} मास • वि. सं. ${first.kashi.samvat}`;
  }
  return `${first.kashi.maasName} – ${last.kashi.maasName} मास • वि. सं. ${last.kashi.samvat}`;
}

export function getLiveTithiStatus() {
  const jd = nowJD();
  const current = getTithiIntervalAtJD(jd);
  const kashi = getKashiMaasInfo(jd);
  const next = getTithiIntervalAtJD(current.endJD + 0.05);
  const ist = jdToISTParts(jd);
  const sun = getKashiSunTimes(ist.year, ist.month, ist.day);
  const nakIdx = Math.floor(siderealMoonLon(jd) / (360 / 27)) % 27;

  return {
    nowIST: ist,
    current,
    next,
    kashi,
    sun,
    nakshatra: NAKSHATRA_NAMES[nakIdx]
  };
}

export function getUpcomingTithis(daysCount = 15) {
  const ist = jdToISTParts(nowJD());
  const list = [];
  for (let i = 0; i < daysCount; i++) {
    const dt = addDays(ist.year, ist.month, ist.day, i);
    list.push(getDayPanchang(dt.year, dt.month, dt.day));
  }
  return list;
}

export function getTodayIST() {
  return jdToISTParts(nowJD());
}
