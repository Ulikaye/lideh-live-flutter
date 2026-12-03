// Data layer. All screens read and write through this file only.
// Today it persists to localStorage (works offline, syncs across browser tabs).
// For production, replace the bodies of these functions with Firestore calls; screens stay unchanged.
import { useSyncExternalStore } from 'react';
import { uid } from './util.js';

const KEY = 'lideh.data.v1';
const listeners = new Set();
const min = n => Date.now() - n * 60000;
const dish = (name, price, available, ago) => ({ id: uid(), name, price, available, at: min(ago) });

function seed() {
  const hrs = (open, close) => ({ open, close });
  const P = (name, category, lat, lng, landmark, phone, hours, dishes, note = '') =>
    ({ id: uid(), name, category, lat, lng, landmark, phone, hours, dishes, note, photo: null, hidden: false, reviewed: true, createdAt: min(60 * 24 * 20) });
  return {
    v: 1,
    ready: true,
    admins: ['255700000000'],
    places: [
      P('Mama Lishe Mwanahawa', 'local', -6.8161, 39.2872, 'Mtaa wa Azikiwe, nyuma ya Benki ya NMB', '255713220481', hrs('07:00', '17:00'),
        [dish('Wali maharage', 1500, true, 4), dish('Ugali nyama', 3000, true, 4), dish('Pilau', 2500, false, 22), dish('Chapati', 500, true, 4)], 'Pilau inaisha saa sita'),
      P('Mama Neema Food Point', 'local', -6.8183, 39.2905, 'Kivukoni, karibu na kituo cha daladala', '255754908112', hrs('06:30', '16:00'),
        [dish('Ugali dagaa', 2000, false, 15), dish('Wali kuku', 3500, false, 15), dish('Mchemsho', 2500, false, 40)]),
      P('Chips Kuku Posta', 'chips', -6.8150, 39.2893, 'Samora Avenue, mkabala na Posta ya zamani', '255682117305', hrs('10:00', '22:00'),
        [dish('Chips kuku (robo)', 6000, true, 9), dish('Chips mayai', 3000, true, 9), dish('Mishkaki 3', 3000, false, 31)], 'Mishkaki tena saa nane'),
      P('Juisi ya Mama Rehema', 'juice', -6.8176, 39.2823, 'Mnazi Mmoja, geti la nyuma la viwanja', '255765440918', hrs('08:00', '19:00'),
        [dish('Juisi ya miwa', 1000, true, 12), dish('Juisi ya embe', 1500, true, 12), dish('Maandazi', 300, false, 55), dish('Sambusa', 500, true, 12)], 'Juisi baridi, barafu ipo'),
      P('Mama Kidawa Lishe', 'local', -6.8125, 39.2796, 'Upanga, jirani na shule ya msingi', '255719630274', hrs('07:00', '15:30'),
        [dish('Wali samaki', 4000, true, 7), dish('Ndizi nyama', 2500, true, 7), dish('Maharage', 1000, true, 7)]),
    ],
    requests: [], suggestions: [], log: [], visits: 0,
  };
}

function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return s; } catch { /* corrupted data: fall through to seed */ }
  return seed();
}
let state = load();

function commit(fn) {
  const next = structuredClone(state);
  fn(next);
  next.log = next.log.slice(-800);
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { throw new Error('storage-full'); }
  listeners.forEach(l => l());
}
window.addEventListener('storage', e => { if (e.key === KEY) { state = load(); listeners.forEach(l => l()); } });

const subscribe = l => { listeners.add(l); return () => listeners.delete(l); };
export const useData = () => useSyncExternalStore(subscribe, () => state);
export const getData = () => state;

const find = (s, id) => s.places.find(p => p.id === id);
const logEvt = (s, type, placeId) => s.log.push({ type, placeId, t: Date.now() });

export const api = {
  clientId() { let c = localStorage.getItem('lideh.client'); if (!c) { c = uid(); localStorage.setItem('lideh.client', c); } return c; },
  trackVisit: () => commit(s => { s.visits += 1; }),

  async registerPlace(ownerUid, phone, f) {
    const id = uid();
    commit(s => {
      s.places.push({ id, ownerUid, phone, name: f.name.trim(), category: f.category, lat: f.lat, lng: f.lng, landmark: f.landmark.trim(), note: (f.note || '').trim().slice(0, 60),
        hours: f.hours, photo: f.photo || null, hidden: false, reviewed: false, createdAt: Date.now(),
        dishes: f.dishes.map(d => ({ id: uid(), name: d.name.trim(), price: d.price, available: true, at: Date.now() })) });
      logEvt(s, 'register', id);
    });
    return id;
  },
  async setNote(placeId, note) { commit(s => { find(s, placeId).note = note.trim().slice(0, 60); }); },
  setDish(placeId, dishId, available) {
    commit(s => { const d = find(s, placeId).dishes.find(x => x.id === dishId); d.available = available; d.at = Date.now(); logEvt(s, 'update', placeId); });
  },
  setAll(placeId, available) {
    commit(s => { find(s, placeId).dishes.forEach(d => { d.available = available; d.at = Date.now(); }); logEvt(s, 'update', placeId); });
  },
  saveDish(placeId, d) {
    commit(s => {
      const p = find(s, placeId);
      if (d.id) { const x = p.dishes.find(y => y.id === d.id); x.name = d.name.trim(); x.price = d.price; x.at = Date.now(); }
      else p.dishes.push({ id: uid(), name: d.name.trim(), price: d.price, available: true, at: Date.now() });
      logEvt(s, 'update', placeId);
    });
  },
  removeDish(placeId, dishId) { commit(s => { const p = find(s, placeId); p.dishes = p.dishes.filter(d => d.id !== dishId); }); },

  async ask(placeId) { const clientId = api.clientId(); commit(s => { s.requests.push({ id: uid(), placeId, clientId, status: 'pending', at: Date.now() }); }); },
  answer(reqId, status) { commit(s => { const r = s.requests.find(x => x.id === reqId); r.status = status; r.answeredAt = Date.now(); }); },

  suggest(f) { commit(s => { s.suggestions.push({ id: uid(), name: f.name.trim(), landmark: f.landmark.trim(), lat: f.lat, lng: f.lng, at: Date.now() }); }); },
  acceptSuggestion(id) {
    commit(s => {
      const g = s.suggestions.find(x => x.id === id);
      s.places.push({ id: uid(), name: g.name, category: 'local', lat: g.lat, lng: g.lng, landmark: g.landmark, phone: null, hours: { open: '07:00', close: '18:00' },
        dishes: [], photo: null, hidden: false, reviewed: true, createdAt: Date.now() });
      s.suggestions = s.suggestions.filter(x => x.id !== id);
    });
  },
  dismissSuggestion(id) { commit(s => { s.suggestions = s.suggestions.filter(x => x.id !== id); }); },
  markReviewed(id) { commit(s => { find(s, id).reviewed = true; }); },
  setHidden(id, hidden) { commit(s => { find(s, id).hidden = hidden; }); },
  deletePlace(id) { commit(s => { s.places = s.places.filter(p => p.id !== id); s.requests = s.requests.filter(r => r.placeId !== id); }); },
  resetSample() { commit(s => { Object.assign(s, seed()); }); },
};

export function stats(s) {
  const startOfDay = new Date().setHours(0, 0, 0, 0);
  const today = s.log.filter(e => e.t >= startOfDay);
  return {
    sellers: s.places.filter(p => p.ownerUid).length,
    activeSellers: new Set(today.filter(e => e.type === 'update').map(e => e.placeId)).size,
    visits: s.visits,
    updates: s.log.filter(e => e.type === 'update').length,
  };
}

export const isLocal = true;

// Local test login. Real phone verification lives in store.firebase.js.
const TEST_CODE = '123456', SKEY = 'lideh.session', watchers = new Set();
const readSession = () => { try { return JSON.parse(localStorage.getItem(SKEY)); } catch { return null; } };
const notify = () => watchers.forEach(w => w(readSession()));
let pendingPhone = null;
export const auth = {
  async sendCode(phone) { pendingPhone = phone; },
  async verify(code) {
    if (code !== TEST_CODE) throw new Error('bad-code');
    const session = { uid: pendingPhone, phone: pendingPhone, role: state.admins.includes(pendingPhone) ? 'admin' : 'seller' };
    localStorage.setItem(SKEY, JSON.stringify(session)); notify();
    return session;
  },
  async logout() { localStorage.removeItem(SKEY); notify(); },
  watch(cb) { watchers.add(cb); cb(readSession()); return () => watchers.delete(cb); },
};
