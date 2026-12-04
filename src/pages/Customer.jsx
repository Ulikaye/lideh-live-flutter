import { useEffect, useMemo, useState } from 'react';
import { useT } from '../lib/i18n.jsx';
import { useData, api } from '../lib/store.js';
import { CENTER, CATEGORIES, placeStatus, distanceM, fmtDist, getCoords, ago, tsh, showPhone } from '../lib/util.js';
import { MapView, Badge, useOnline } from '../ui.jsx';

function SuggestForm({ onClose, origin }) {
  const { t } = useT();
  const [f, setF] = useState({ name: '', landmark: '' });
  const [pin, setPin] = useState(origin);
  const [err, setErr] = useState(''), [done, setDone] = useState(false);
  const submit = e => {
    e.preventDefault();
    if (!f.name.trim()) return setErr(t('needName'));
    api.suggest({ ...f, lat: pin[0], lng: pin[1] });
    setDone(true);
  };
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={t('suggest')}>
      <form className="sheet" onSubmit={submit} noValidate>
        <h2>{t('suggest')}</h2>
        {done ? (<><p className="ok">{t('sent')}</p><button type="button" className="btn" onClick={onClose}>{t('back')}</button></>) : (<>
          <p className="muted">{t('suggestHelp')}</p>
          <label>{t('placeName')}<input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></label>
          <label>{t('landmark')}<input value={f.landmark} onChange={e => setF({ ...f, landmark: e.target.value })} /></label>
          <p className="muted">{t('pinHelp')}</p>
          <div className="minimap"><MapView center={origin} pin={pin} onPin={(a, b) => setPin([a, b])} /></div>
          {err && <p className="err" role="alert">{err}</p>}
          <div className="row"><button className="btn" type="submit">{t('send')}</button><button type="button" className="btn ghost" onClick={onClose}>{t('cancel')}</button></div>
        </>)}
      </form>
    </div>
  );
}

function PlaceCard({ p, onClose }) {
  const { t } = useT();
  const st = placeStatus(p), latest = p.dishes.reduce((m, d) => Math.max(m, d.at), 0);
  return (
    <section className="card" aria-label={p.name}>
      <div className="card-head">
        <div><h2>{p.name}</h2><p className="muted small">{t('cat.' + p.category)}{p.landmark ? ', ' + p.landmark : ''}</p></div>
        <button className="btn ghost sm" onClick={onClose}>{t('close')}</button>
      </div>
      <div className="status-line"><Badge s={st} /><span className="muted small">{latest ? t('updated', { t: ago(latest, t) }) : t('neverUpdated')}</span></div>
      {p.note && <p className="note">{p.note}</p>}
      {p.dishes.length ? (
        <table className="dishes"><tbody>{p.dishes.map(d => (
          <tr key={d.id} className={d.available ? '' : 'gone'}><td><strong>{d.name}</strong></td><td className="num">{tsh(d.price)}</td>
            <td className="r"><span className={'tag ' + (d.available ? 'yes' : 'no')}>{d.available ? t('available') : t('finished')}</span></td></tr>
        ))}</tbody></table>
      ) : <p className="empty">{t('noDishes')}</p>}
      <div className="row actions">
        {p.phone && <a className="btn" href={'tel:+' + p.phone}>{t('call')} {showPhone(p.phone)}</a>}
        {p.phone && <a className="btn ghost" href={'https://wa.me/' + p.phone} target="_blank" rel="noreferrer">{t('whatsapp')}</a>}
        <a className="btn ghost" href={'#/place/' + p.id}>{t('details')}</a>
      </div>
    </section>
  );
}

export default function Customer({ openSuggest = false }) {
  const { t } = useT();
  const data = useData();
  const online = useOnline();
  const [q, setQ] = useState(''), [cat, setCat] = useState('');
  const [full, setFull] = useState(false), [me, setMe] = useState(null), [denied, setDenied] = useState(false), [suggest, setSuggest] = useState(openSuggest), [sel, setSel] = useState(null);

  useEffect(() => {
    if (!sessionStorage.getItem('lideh.visit')) { sessionStorage.setItem('lideh.visit', '1'); api.trackVisit(); }
    getCoords().then(c => { setMe(c); localStorage.setItem('lideh.lastpos', JSON.stringify(c)); }).catch(() => setDenied(true));
  }, []);

  const origin = me || CENTER;
  const rows = useMemo(() => {
    const k = q.trim().toLowerCase();
    return data.places.filter(p => !p.hidden && (!cat || p.category === cat) &&
      (!k || p.name.toLowerCase().includes(k) || p.dishes.some(d => d.name.toLowerCase().includes(k))))
      .map(p => ({ p, st: placeStatus(p), dist: distanceM(origin, [p.lat, p.lng]) }))
      .sort((a, b) => a.dist - b.dist);
  }, [data.places, q, cat, me]);
  const selPlace = data.places.find(p => p.id === sel && !p.hidden);
  const markers = useMemo(() => rows.map(r => ({ id: r.p.id, lat: r.p.lat, lng: r.p.lng, status: r.st, sel: r.p.id === sel })), [rows, sel]);

  return (
    <main className="home">
      <MapView markers={markers} center={origin} me={me} onPick={setSel} />
      <section className={'panel' + (full ? ' full' : '')}>
        <button className="handle" onClick={() => setFull(!full)} aria-label={t('nearby')}><span /></button>
        {!online && <p className="notice">{t('offline')}</p>}
        <div className="filters">
          <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={t('search')} aria-label={t('search')} onFocus={() => setFull(true)} />
        </div>
        <div className="chips" role="group" aria-label={t('category')}>
          {['', ...CATEGORIES].map(c => <button key={c || 'all'} type="button" className={cat === c ? 'on' : ''} aria-pressed={cat === c} onClick={() => setCat(c)}>{c ? t('cat.' + c) : t('allCats')}</button>)}

        </div>
        {denied && <p className="notice soft">{t('locDenied')}</p>}
        <h2 className="list-title">{t('nearby')}</h2>
        <ul className="places">
          {rows.map(({ p, st, dist }) => {
            const avail = p.dishes.filter(d => d.available).map(d => d.name);
            return (
              <li key={p.id}>
                <button type="button" className="rb" onClick={() => setSel(p.id)}>
                  <div className="top"><strong>{p.name}</strong><Badge s={st} /></div>
                  <div className="meta">{t('cat.' + p.category)}, {fmtDist(dist, t)} {t('away')}</div>
                  {st === 'has' && <div className="dishline">{avail.slice(0, 3).join(', ')}{avail.length > 3 ? ' +' + (avail.length - 3) : ''}</div>}
                </button>
              </li>
            );
          })}
          {!rows.length && <li className="empty">{t('noMatch')}</li>}
        </ul>
        <button className="suggest" onClick={() => setSuggest(true)}>{t('suggest')}</button>
      </section>
      {selPlace && <PlaceCard p={selPlace} onClose={() => setSel(null)} />}
      {suggest && <SuggestForm origin={origin} onClose={() => setSuggest(false)} />}
    </main>
  );
}
