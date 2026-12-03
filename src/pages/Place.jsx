import { useState } from 'react';
import { useT } from '../lib/i18n.jsx';
import { useData, api } from '../lib/store.js';
import { placeStatus, ago, tsh, showPhone } from '../lib/util.js';
import { Badge, MapView, useOnline } from '../ui.jsx';

export default function Place({ id }) {
  const { t } = useT();
  const data = useData();
  const online = useOnline();
  const p = data.places.find(x => x.id === id && !x.hidden);
  if (!p) return <main className="page narrow"><p>{t('notFound')}</p><a className="btn" href="#/map">{t('home')}</a></main>;

  const st = placeStatus(p), cid = api.clientId();
  const mine = data.requests.filter(r => r.placeId === p.id && r.clientId === cid).sort((a, b) => b.at - a.at)[0];
  const latest = p.dishes.reduce((m, d) => Math.max(m, d.at), 0);
  const wa = p.phone ? 'https://wa.me/' + p.phone : null;

  return (
    <main className="page narrow">
      <a className="back" href="#/map">{t('back')}</a>
      {!online && <p className="notice">{t('offline')}</p>}
      {p.photo && <img className="cover" src={p.photo} alt={p.name} />}
      <div className="title-row"><h1>{p.name}</h1><Badge s={st} /></div>
      <p className="muted">{t('cat.' + p.category)}{p.landmark ? ', ' + p.landmark : ''}</p>
      <p className="muted">{t('hours')} {p.hours.open} to {p.hours.close}. {latest ? t('updated', { t: ago(latest, t) }) : t('neverUpdated')}</p>

      {p.note && <p className="note">{p.note}</p>}
      <div className="row actions">
        {p.phone && <a className="btn" href={'tel:+' + p.phone}>{t('call')} {showPhone(p.phone)}</a>}
        {wa && <a className="btn ghost" href={wa} target="_blank" rel="noreferrer">{t('whatsapp')}</a>}
      </div>

      <h2>{t('dishes')}</h2>
      {p.dishes.length ? (
        <table className="dishes">
          <tbody>
            {p.dishes.map(d => (
              <tr key={d.id} className={d.available ? '' : 'gone'}>
                <td><strong>{d.name}</strong><div className="muted small">{ago(d.at, t)}</div></td>
                <td className="num">{tsh(d.price)}</td>
                <td className="r"><span className={'tag ' + (d.available ? 'yes' : 'no')}>{d.available ? t('available') : t('finished')}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : <p className="empty">{t('noDishes')}</p>}

      {p.ownerUid && (
        <div className="ask">
          {mine?.status === 'pending' && <p className="notice soft">{t('asking')}</p>}
          {mine?.status === 'yes' && <p className="ok">{t('ansYes')}</p>}
          {mine?.status === 'no' && <p className="err">{t('ansNo')}</p>}
          {mine?.status !== 'pending' && <button className="btn" onClick={() => api.ask(p.id)}>{mine ? t('askAgain') : t('ask')}</button>}
        </div>
      )}
      <div className="minimap"><MapView center={[p.lat, p.lng]} zoom={17} markers={[{ id: p.id, lat: p.lat, lng: p.lng, status: st }]} /></div>
    </main>
  );
}
