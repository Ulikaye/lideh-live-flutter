// Firebase backend. Same exports as store.local.js. Enabled with VITE_BACKEND=firebase (see .env.example).
import { useSyncExternalStore } from 'react';
import { initializeApp } from 'firebase/app';
import { initializeFirestore, getDoc, persistentLocalCache, persistentMultipleTabManager, collection, doc, onSnapshot, query, where, addDoc, setDoc, updateDoc, deleteDoc, increment } from 'firebase/firestore';
import { getAuth, onAuthStateChanged, RecaptchaVerifier, signInWithPhoneNumber, signInAnonymously, signOut } from 'firebase/auth';

const e = import.meta.env;
const app = initializeApp({
  apiKey: e.VITE_FIREBASE_API_KEY, authDomain: e.VITE_FIREBASE_AUTH_DOMAIN, projectId: e.VITE_FIREBASE_PROJECT_ID,
  storageBucket: e.VITE_FIREBASE_STORAGE_BUCKET, messagingSenderId: e.VITE_FIREBASE_MESSAGING_SENDER_ID, appId: e.VITE_FIREBASE_APP_ID,
});
// Offline tolerance: Firestore keeps the last known data on the phone and shows it when the connection drops.
const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
const fbAuth = getAuth(app);

export const isLocal = false;

// ---- live state, assembled from several Firestore listeners ----
let state = { ready: false, places: [], requests: [], suggestions: [], counters: { visits: 0, updates: 0 }, daily: {} };
const listeners = new Set(), parts = {}, subs = {};
const emit = () => listeners.forEach(l => l());
const merge = (...lists) => [...new Map(lists.flatMap(l => l || []).map(x => [x.id, x])).values()];
const rows = snap => snap.docs.map(d => ({ id: d.id, ...d.data() }));
function publish(patch = {}) {
  state = { ...state, ...patch, places: merge(parts.pub, parts.own, parts.all), requests: merge(parts.reqMine, parts.reqPlace), suggestions: parts.sug || [] };
  emit();
}
function listen(name, q, onData) {
  subs[name]?.();
  subs[name] = onSnapshot(q, snap => onData(snap), err => console.error('Firestore listener', name, err.code));
}
function stop(...names) { names.forEach(n => { subs[n]?.(); delete subs[n]; delete parts[n]; }); }

const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

function resubscribe(user, isAdmin) {
  stop('pub', 'own', 'all', 'reqMine', 'reqPlace', 'sug', 'counters', 'food_daily');
  if (isAdmin) {
    listen('all', collection(db, 'food_places'), s => { parts.all = rows(s); publish({ ready: true }); });
    listen('sug', collection(db, 'food_suggestions'), s => { parts.sug = rows(s); publish(); });
    listen('counters', doc(db, 'food_meta', 'counters'), s => publish({ counters: { visits: 0, updates: 0, ...(s.data() || {}) } }));
    listen('food_daily', doc(db, 'food_daily', today()), s => publish({ daily: s.data() || {} }));
    return;
  }
  listen('pub', query(collection(db, 'food_places'), where('hidden', '==', false)), s => { parts.pub = rows(s); publish({ ready: true }); });
  if (!user) return;
  listen('reqMine', query(collection(db, 'food_requests'), where('clientId', '==', user.uid)), s => { parts.reqMine = rows(s); publish(); });
  if (!user.isAnonymous) {
    listen('own', query(collection(db, 'food_places'), where('ownerUid', '==', user.uid)), s => {
      parts.own = rows(s); publish({ ready: true });
      const ids = parts.own.map(p => p.id);
      if (ids.length) listen('reqPlace', query(collection(db, 'food_requests'), where('placeId', 'in', ids)), r => { parts.reqPlace = rows(r); publish(); });
    });
  }
}

export const useData = () => useSyncExternalStore(l => { listeners.add(l); return () => listeners.delete(l); }, () => state);
export const getData = () => state;

// ---- writes ----
const placeOf = id => state.places.find(p => p.id === id);
const nowMs = () => Date.now();
async function track(placeId) {
  await setDoc(doc(db, 'food_meta', 'counters'), { updates: increment(1) }, { merge: true });
  await setDoc(doc(db, 'food_daily', today()), { sellers: { [placeId]: true } }, { merge: true });
}
const setDishes = async (placeId, dishes) => { await updateDoc(doc(db, 'food_places', placeId), { dishes }); await track(placeId); };
const newId = () => Math.random().toString(36).slice(2, 8) + nowMs().toString(36).slice(-4);

export const api = {
  clientId: () => fbAuth.currentUser?.uid || '',
  trackVisit: () => setDoc(doc(db, 'food_meta', 'counters'), { visits: increment(1) }, { merge: true }).catch(() => {}),

  async registerPlace(ownerUid, phone, f) {
    const ref = await addDoc(collection(db, 'food_places'), {
      ownerUid, phone, name: f.name.trim(), category: f.category, lat: f.lat, lng: f.lng, landmark: f.landmark.trim(), note: (f.note || '').trim().slice(0, 60), hours: f.hours, photo: f.photo || null,
      hidden: false, reviewed: false, createdAt: nowMs(),
      dishes: f.dishes.map(d => ({ id: newId(), name: d.name.trim(), price: d.price, available: true, at: nowMs() })),
    });
    return ref.id;
  },
  setNote: (pid, note) => updateDoc(doc(db, 'food_places', pid), { note: note.trim().slice(0, 60) }),
  setDish: (pid, did, available) => setDishes(pid, placeOf(pid).dishes.map(d => d.id === did ? { ...d, available, at: nowMs() } : d)),
  setAll: (pid, available) => setDishes(pid, placeOf(pid).dishes.map(d => ({ ...d, available, at: nowMs() }))),
  saveDish(pid, d) {
    const list = placeOf(pid).dishes;
    return setDishes(pid, d.id ? list.map(x => x.id === d.id ? { ...x, name: d.name.trim(), price: d.price, at: nowMs() } : x)
      : [...list, { id: newId(), name: d.name.trim(), price: d.price, available: true, at: nowMs() }]);
  },
  removeDish: (pid, did) => updateDoc(doc(db, 'food_places', pid), { dishes: placeOf(pid).dishes.filter(d => d.id !== did) }),

  async ask(placeId) {
    if (!fbAuth.currentUser) await signInAnonymously(fbAuth);
    await addDoc(collection(db, 'food_requests'), { placeId, clientId: fbAuth.currentUser.uid, status: 'pending', at: nowMs() });
  },
  answer: (id, status) => updateDoc(doc(db, 'food_requests', id), { status, answeredAt: nowMs() }),

  suggest: f => addDoc(collection(db, 'food_suggestions'), { name: f.name.trim(), landmark: f.landmark.trim(), lat: f.lat, lng: f.lng, at: nowMs() }),
  async acceptSuggestion(id) {
    const g = state.suggestions.find(x => x.id === id);
    await addDoc(collection(db, 'food_places'), { name: g.name, category: 'local', lat: g.lat, lng: g.lng, landmark: g.landmark, phone: null, hours: { open: '07:00', close: '18:00' }, dishes: [], photo: null, hidden: false, reviewed: true, createdAt: nowMs() });
    await deleteDoc(doc(db, 'food_suggestions', id));
  },
  dismissSuggestion: id => deleteDoc(doc(db, 'food_suggestions', id)),
  markReviewed: id => updateDoc(doc(db, 'food_places', id), { reviewed: true }),
  setHidden: (id, hidden) => updateDoc(doc(db, 'food_places', id), { hidden }),
  deletePlace: id => deleteDoc(doc(db, 'food_places', id)),
};

export function stats(s) {
  return { sellers: s.places.filter(p => p.ownerUid).length, activeSellers: Object.keys(s.daily.sellers || {}).length, visits: s.counters.visits, updates: s.counters.updates };
}

// ---- phone login (Firebase Authentication) ----
let confirmation, verifier;
const isAdminUid = async uid => { try { return (await getDoc(doc(db, 'admins', uid))).exists(); } catch { return false; } };
const toSession = async u => ({ uid: u.uid, phone: (u.phoneNumber || '').replace('+', ''), role: (await isAdminUid(u.uid)) ? 'admin' : 'seller' });
export const auth = {
  async sendCode(phone) {
    verifier ||= new RecaptchaVerifier(fbAuth, 'recaptcha', { size: 'invisible' });
    try { confirmation = await signInWithPhoneNumber(fbAuth, '+' + phone, verifier); }
    catch (err) { verifier.clear(); verifier = null; throw err; }
  },
  async verify(code) { const r = await confirmation.confirm(code); return toSession(r.user); },
  logout: () => signOut(fbAuth),
  watch(cb) {
    return onAuthStateChanged(fbAuth, async u => {
      const session = u && !u.isAnonymous ? await toSession(u) : null;
      cb(session);
      resubscribe(u, session?.role === 'admin');
    });
  },
};
