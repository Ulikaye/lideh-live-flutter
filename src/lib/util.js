export const CENTER = [-6.8165, 39.2885]; // Posta, Dar es Salaam city centre
export const CATEGORIES = ['local', 'chips', 'juice'];

export const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);

export function normalizePhone(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.startsWith('255')) d = d.slice(3);
  else if (d.startsWith('0')) d = d.slice(1);
  return /^[67]\d{8}$/.test(d) ? '255' + d : null;
}
export const showPhone = p => '0' + p.slice(3, 6) + ' ' + p.slice(6, 9) + ' ' + p.slice(9);

export function distanceM(a, b) {
  const r = x => (x * Math.PI) / 180, R = 6371000;
  const dLat = r(b[0] - a[0]), dLng = r(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
export const fmtDist = (m, t) => (m < 1000 ? Math.round(m / 10) * 10 + ' ' + t('m') : (m / 1000).toFixed(1) + ' ' + t('km'));

const mins = hhmm => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
export function isOpenNow(h, now = new Date()) {
  const n = now.getHours() * 60 + now.getMinutes(), o = mins(h.open), c = mins(h.close);
  return o <= c ? n >= o && n < c : n >= o || n < c;
}
export function placeStatus(p) {
  if (!p.dishes.length) return 'unknown';
  if (!isOpenNow(p.hours)) return 'closed';
  return p.dishes.some(d => d.available) ? 'has' : 'finished';
}

export function ago(ts, t) {
  if (!ts) return t('neverUpdated');
  const m = Math.max(0, Math.round((Date.now() - ts) / 60000));
  if (m < 1) return t('justNow');
  if (m < 60) return t('minAgo', { n: m });
  if (m < 1440) return t('hrAgo', { n: Math.round(m / 60) });
  return t('dayAgo', { n: Math.round(m / 1440) });
}

export const tsh = n => 'TSh ' + Number(n).toLocaleString('en-US');

export function compressImage(file, max = 640) {
  return new Promise((resolve, reject) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.6));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image')); };
    img.src = url;
  });
}

// Reads the GPS for up to maxMs and keeps the most accurate reading. Resolves early once accuracy is within goodM metres.
export function getBestPosition(maxMs = 12000, goodM = 15) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('unsupported'));
    let best = null, id = null, timer = null;
    const done = () => { navigator.geolocation.clearWatch(id); clearTimeout(timer); best ? resolve(best) : reject(new Error('timeout')); };
    id = navigator.geolocation.watchPosition(p => {
      if (!best || p.coords.accuracy < best.accuracy) best = { lat: p.coords.latitude, lng: p.coords.longitude, accuracy: Math.round(p.coords.accuracy) };
      if (best.accuracy <= goodM) done();
    }, err => { navigator.geolocation.clearWatch(id); clearTimeout(timer); best ? resolve(best) : reject(err); }, { enableHighAccuracy: true, maximumAge: 0, timeout: maxMs });
    timer = setTimeout(done, maxMs);
  });
}

export function getCoords() {
  return new Promise((res, rej) => {
    if (!navigator.geolocation) return rej(new Error('unsupported'));
    navigator.geolocation.getCurrentPosition(p => res([p.coords.latitude, p.coords.longitude]), rej, { enableHighAccuracy: true, timeout: 10000 });
  });
}
