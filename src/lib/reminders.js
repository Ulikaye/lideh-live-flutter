// Lunchtime reminder settings and the "is a reminder due now" rules. Stored on the device.
const KEY = 'lideh.rem', FIRED = 'lideh.rem.fired', SNOOZE = 'lideh.rem.snooze', WINDOW_MIN = 30;
export const DEFAULTS = { on: true, notif: false, seller: ['11:30', '13:00'], customer: ['12:00'] };

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
export const getRem = () => ({ ...DEFAULTS, ...read(KEY, {}) });
export const setRem = r => localStorage.setItem(KEY, JSON.stringify(r));

const fired = () => { const f = read(FIRED, {}); return f.day === new Date().toDateString() ? f : { day: new Date().toDateString(), done: [] }; };
export const markFired = (role, t) => { const f = fired(); f.done.push(role + t); localStorage.setItem(FIRED, JSON.stringify(f)); };
export const unmarkFired = (role, t) => { const f = fired(); f.done = f.done.filter(x => x !== role + t); localStorage.setItem(FIRED, JSON.stringify(f)); };
export const snooze = min => localStorage.setItem(SNOOZE, String(Date.now() + min * 60000));

// Returns the reminder time (like "12:00") that should show now, or null. A reminder stays due for 30 minutes
// after its time, so opening the app a little late still shows it once.
export function dueTime(role, times, now = new Date()) {
  if (Number(localStorage.getItem(SNOOZE) || 0) > now.getTime()) return null;
  const done = fired().done, nowMin = now.getHours() * 60 + now.getMinutes();
  return [...times].sort().find(t => {
    const [h, m] = t.split(':').map(Number), diff = nowMin - (h * 60 + m);
    return diff >= 0 && diff < WINDOW_MIN && !done.includes(role + t);
  }) || null;
}

export function notifyPhone(title, body, url) {
  if (!('Notification' in window) || Notification.permission !== 'granted' || !getRem().notif) return;
  const opts = { body, icon: '/icon-192.png', data: { url } };
  (navigator.serviceWorker?.getRegistration() || Promise.resolve(null))
    .then(reg => (reg ? reg.showNotification(title, opts) : new Notification(title, opts)))
    .catch(() => {});
}
