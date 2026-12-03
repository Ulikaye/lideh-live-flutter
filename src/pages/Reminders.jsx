import { useState } from 'react';
import { useT } from '../lib/i18n.jsx';
import { getRem, setRem } from '../lib/reminders.js';

export default function Reminders({ session }) {
  const { t } = useT();
  const role = session?.role === 'seller' ? 'seller' : 'customer';
  const [r, setR] = useState(getRem());
  const [perm, setPerm] = useState('Notification' in window ? Notification.permission : 'unsupported');
  const save = next => { setR(next); setRem(next); };
  const setTime = (i, v) => { if (!v) return; const times = [...r[role]]; times[i] = v; save({ ...r, [role]: times }); };
  const toggleNotif = async () => {
    if (r.notif) return save({ ...r, notif: false });
    const p = perm === 'granted' ? 'granted' : await Notification.requestPermission();
    setPerm(p); save({ ...r, notif: p === 'granted' });
  };
  const labels = role === 'seller' ? [t('remTime1'), t('remTime2')] : [t('remTimeC')];

  return (
    <main className="page narrow">
      <h1>{t('remTitle')}</h1>
      <p className="muted">{role === 'seller' ? t('remSellerHint') : t('remCustHint')}</p>

      <div className="switch-row"><span>{t('remOn')}</span>
        <button role="switch" aria-checked={r.on} className={'toggle' + (r.on ? ' on' : '')} onClick={() => save({ ...r, on: !r.on })} aria-label={t('remOn')}><i /></button></div>

      {r.on && <>
        <div className="row">{labels.map((l, i) => <label key={i}>{l}<input type="time" value={r[role][i] || ''} onChange={e => setTime(i, e.target.value)} /></label>)}</div>
        {perm !== 'unsupported' && (
          <div className="switch-row"><span>{t('remNotif')}</span>
            <button role="switch" aria-checked={r.notif} className={'toggle' + (r.notif ? ' on' : '')} onClick={toggleNotif} disabled={perm === 'denied'} aria-label={t('remNotif')}><i /></button></div>
        )}
        {perm === 'denied' && <p className="notice">{t('remNotifDenied')}</p>}
        {r.notif && perm === 'granted' && <p className="ok">{t('remNotifOn')}</p>}
        <button className="btn ghost block" onClick={() => dispatchEvent(new CustomEvent('lideh:remind-test'))}>{t('remPreview')}</button>
      </>}
      <p className="muted small">{t('remLimit')}</p>
    </main>
  );
}
