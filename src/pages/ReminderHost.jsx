import { useEffect, useState } from 'react';
import { useT } from '../lib/i18n.jsx';
import { useData, api } from '../lib/store.js';
import { getRem, dueTime, markFired, unmarkFired, snooze, notifyPhone } from '../lib/reminders.js';
import { CENTER, placeStatus, distanceM } from '../lib/util.js';

const NEAR_M = 2000;
const hhmm = d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');

// Watches the clock and shows the lunchtime reminder card. Mounted once, above every page.
export default function ReminderHost({ session }) {
  const { t } = useT();
  const data = useData();
  const [due, setDue] = useState(null);
  const role = session?.role === 'seller' ? 'seller' : 'customer';
  const mine = data.places.find(p => p.ownerUid === session?.uid);

  const nearbyCount = () => {
    let at = CENTER; try { at = JSON.parse(localStorage.getItem('lideh.lastpos')) || CENTER; } catch { /* use centre */ }
    return data.places.filter(p => !p.hidden && placeStatus(p) === 'has' && distanceM(at, [p.lat, p.lng]) <= NEAR_M).length;
  };
  const body = d => d.kind === 'seller' ? t('remBodySeller') : d.n === 0 ? t('remBodyCust0') : d.n === 1 ? t('remBodyCust1') : t('remBodyCustN', { n: d.n });

  const show = d => {
    setDue(d);
    notifyPhone(d.kind === 'seller' ? t('remTitleSeller') : t('remTitleCust'), body(d), d.kind === 'seller' ? '/#/seller' : '/#/map');
  };

  useEffect(() => {
    if (session?.role === 'admin') return;
    const check = () => {
      if (due || !data.ready) return;
      const r = getRem(); if (!r.on) return;
      const tm = dueTime(role, r[role]); if (!tm) return;
      if (role === 'seller') { if (!mine) return; markFired(role, tm); show({ kind: 'seller', tm }); }
      else { markFired(role, tm); const n = nearbyCount(); if (n > 0) show({ kind: 'customer', tm, n }); }
    };
    check();
    const id = setInterval(check, 30000);
    document.addEventListener('visibilitychange', check);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', check); };
  }, [role, mine?.id, data.places, data.ready, due]);

  useEffect(() => {
    const test = () => show(role === 'seller' && mine ? { kind: 'seller', tm: 'test' } : { kind: 'customer', tm: 'test', n: nearbyCount() });
    addEventListener('lideh:remind-test', test);
    return () => removeEventListener('lideh:remind-test', test);
  });

  if (!due) return null;
  const close = () => setDue(null);
  const go = h => { location.hash = h; close(); };

  return (
    <div className="modal" role="alertdialog" aria-modal="true" aria-label={due.kind === 'seller' ? t('remTitleSeller') : t('remTitleCust')}>
      <div className="sheet">
        <h2>{due.kind === 'seller' ? t('remTitleSeller') : t('remTitleCust')}</h2>
        <p className="lead left">{body(due)}</p>
        {due.kind === 'seller' ? (<>
          <button className="btn block" onClick={() => { api.setAll(mine.id, true); close(); }}>{t('allAvail')}</button>
          <button className="btn ghost block" onClick={() => { api.setAll(mine.id, false); api.setNote(mine.id, t('readyAt', { t: hhmm(new Date(Date.now() + 30 * 60000)) })); close(); }}>{t('ready30')}</button>
          <button className="btn ghost block" onClick={() => { api.setAll(mine.id, false); close(); }}>{t('allGone')}</button>
          <button className="btn ghost block" onClick={() => go('#/seller')}>{t('reviewDishes')}</button>
          <div className="row">
            <button className="link" onClick={() => { unmarkFired(role, due.tm); snooze(15); close(); }}>{t('snooze')}</button>
            <button className="link" onClick={close}>{t('notNow')}</button>
          </div>
        </>) : (<>
          <button className="btn block" onClick={() => go('#/map')}>{t('seeMap')}</button>
          <button className="btn ghost block" onClick={close}>{t('notNow')}</button>
        </>)}
      </div>
    </div>
  );
}
