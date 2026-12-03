import { useEffect, useState } from 'react';
import { useT } from '../lib/i18n.jsx';
import { useData, api } from '../lib/store.js';
import { placeStatus, ago, tsh } from '../lib/util.js';
import { Badge } from '../ui.jsx';

function DishRow({ placeId, d }) {
  const { t } = useT();
  const [edit, setEdit] = useState(false), [f, setF] = useState({ name: d.name, price: String(d.price) }), [err, setErr] = useState('');
  const save = () => {
    if (!f.name.trim()) return setErr(t('needDishName'));
    if (!(Number(f.price) > 0)) return setErr(t('needPrice'));
    api.saveDish(placeId, { id: d.id, name: f.name, price: Math.round(Number(f.price)) }); setEdit(false); setErr('');
  };
  return (
    <li className="dish-row">
      <div className="dish-head">
        {edit ? (
          <div className="row"><input aria-label={t('dishName')} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} />
            <input aria-label={t('dishPrice')} inputMode="numeric" value={f.price} onChange={e => setF({ ...f, price: e.target.value.replace(/\D/g, '') })} /></div>
        ) : (<div><strong>{d.name}</strong> <span className="muted">{tsh(d.price)}</span><div className="muted small">{ago(d.at, t)}</div></div>)}
        <div className="mini">
          {edit ? <button className="link" onClick={save}>{t('save')}</button> : <button className="link" onClick={() => setEdit(true)}>{t('edit')}</button>}
          <button className="link danger" onClick={() => api.removeDish(placeId, d.id)}>{t('remove')}</button>
        </div>
      </div>
      {err && <p className="err" role="alert">{err}</p>}
      <div className="seg" role="group" aria-label={d.name}>
        <button className={d.available ? 'on yes' : ''} aria-pressed={d.available} onClick={() => api.setDish(placeId, d.id, true)}>{t('available')}</button>
        <button className={!d.available ? 'on no' : ''} aria-pressed={!d.available} onClick={() => api.setDish(placeId, d.id, false)}>{t('finished')}</button>
      </div>
    </li>
  );
}

export default function Seller({ uid }) {
  const { t } = useT();
  const data = useData();
  const p = data.places.find(x => x.ownerUid === uid);
  const [n, setN] = useState({ name: '', price: '' }), [err, setErr] = useState('');
  const [note, setNote] = useState(null), [saved, setSaved] = useState(false);
  useEffect(() => { if (!p && data.ready) location.hash = '#/seller/register'; }, [p, data.ready]);
  if (!p) return <main className="page narrow"><p className="muted">{t('loading')}</p></main>;

  const reqs = data.requests.filter(r => r.placeId === p.id && r.status === 'pending').sort((a, b) => a.at - b.at);
  const add = e => {
    e.preventDefault();
    if (!n.name.trim()) return setErr(t('needDishName'));
    if (!(Number(n.price) > 0)) return setErr(t('needPrice'));
    api.saveDish(p.id, { name: n.name, price: Math.round(Number(n.price)) }); setN({ name: '', price: '' }); setErr('');
  };

  return (
    <main className="page narrow">
      <div className="title-row"><h1>{p.name}</h1><Badge s={placeStatus(p)} /></div>

      <p><a href="#/reminders">{t('remTitle')}</a></p>
      <label>{t('noteLabel')}
        <input maxLength={60} value={note ?? p.note ?? ''} placeholder={t('noteHint')} onChange={e => { setNote(e.target.value); setSaved(false); }} /></label>
      <button className="btn ghost" onClick={async () => { await api.setNote(p.id, note ?? p.note ?? ''); setSaved(true); }}>{saved ? t('saved') : t('save')}</button>

      <h2>{t('requests')} ({reqs.length})</h2>
      {reqs.length ? <ul className="plain">{reqs.map(r => (
        <li key={r.id} className="req"><span>{ago(r.at, t)}: {t('asked')}</span>
          <div className="row"><button className="btn" onClick={() => api.answer(r.id, 'yes')}>{t('yesAvail')}</button><button className="btn ghost" onClick={() => api.answer(r.id, 'no')}>{t('noFinished')}</button></div></li>
      ))}</ul> : <p className="muted">{t('noRequests')}</p>}

      <h2>{t('today')}</h2>
      <div className="row"><button className="btn ghost" onClick={() => api.setAll(p.id, false)}>{t('allFinished')}</button><button className="btn ghost" onClick={() => api.setAll(p.id, true)}>{t('resetAll')}</button></div>
      <ul className="plain dish-list">{p.dishes.map(d => <DishRow key={d.id} placeId={p.id} d={d} />)}</ul>

      <form className="add" onSubmit={add} noValidate>
        <h3>{t('newDish')}</h3>
        <div className="row">
          <label>{t('dishName')}<input value={n.name} onChange={e => setN({ ...n, name: e.target.value })} /></label>
          <label>{t('dishPrice')}<input inputMode="numeric" value={n.price} onChange={e => setN({ ...n, price: e.target.value.replace(/\D/g, '') })} /></label>
        </div>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn" type="submit">{t('addDish')}</button>
      </form>
    </main>
  );
}
