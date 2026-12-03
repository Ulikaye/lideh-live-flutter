import { useState } from 'react';
import { useT } from '../lib/i18n.jsx';
import { api } from '../lib/store.js';
import { CATEGORIES, CENTER, compressImage, getBestPosition, tsh } from '../lib/util.js';
import { MapView } from '../ui.jsx';

export default function Register({ session }) {
  const { t } = useT();
  const [step, setStep] = useState(1), [err, setErr] = useState('');
  const [f, setF] = useState({ name: '', category: 'local', open: '07:00', close: '17:00', landmark: '', note: '', photo: null });
  const [pin, setPin] = useState(null), [locating, setLocating] = useState(false), [fix, setFix] = useState(null), [dishes, setDishes] = useState([]), [d, setD] = useState({ name: '', price: '' });
  const set = (k, v) => setF(x => ({ ...x, [k]: v }));

  const next = () => {
    if (step === 1 && !f.name.trim()) return setErr(t('needName'));
    if (step === 2 && !pin) return setErr(t('needPin'));
    setErr(''); setStep(step + 1);
  };
  const locate = async () => {
    setLocating(true); setErr(''); setFix(null);
    try { const p = await getBestPosition(); setPin([p.lat, p.lng]); setFix(p.accuracy); }
    catch { setErr(t('locFail')); }
    setLocating(false);
  };
  const addDish = () => {
    if (!d.name.trim()) return setErr(t('needDishName'));
    if (!(Number(d.price) > 0)) return setErr(t('needPrice'));
    setDishes([...dishes, { name: d.name, price: Math.round(Number(d.price)) }]); setD({ name: '', price: '' }); setErr('');
  };
  const photo = async e => { const file = e.target.files[0]; if (file) set('photo', await compressImage(file).catch(() => null)); };
  const finish = async () => {
    if (!dishes.length) return setErr(t('needDish'));
    try { await api.registerPlace(session.uid, session.phone, { name: f.name, category: f.category, lat: pin[0], lng: pin[1], landmark: f.landmark, hours: { open: f.open, close: f.close }, note: f.note, photo: f.photo, dishes });
      location.hash = '#/seller'; } catch { setErr(t('saveFail')); }
  };

  return (
    <main className="page narrow">
      <h1>{t('registerTitle')}</h1>
      <p className="steps">{t('step', { n: step, t: 3 })}: <strong>{t('s' + step)}</strong></p>

      {step === 1 && <>
        <label>{t('bizName')}<input value={f.name} onChange={e => set('name', e.target.value)} /></label>
        <label>{t('category')}<select value={f.category} onChange={e => set('category', e.target.value)}>{CATEGORIES.map(c => <option key={c} value={c}>{t('cat.' + c)}</option>)}</select></label>
        <div className="row">
          <label>{t('opens')}<input type="time" value={f.open} onChange={e => set('open', e.target.value)} /></label>
          <label>{t('closes')}<input type="time" value={f.close} onChange={e => set('close', e.target.value)} /></label>
        </div>
        <label>{t('noteLabel')}<input maxLength={60} value={f.note} placeholder={t('noteHint')} onChange={e => set('note', e.target.value)} /></label>
      </>}

      {step === 2 && <>
        <p className="muted">{t('livePrompt')}</p>
        <button className="btn block" onClick={locate} disabled={locating}>{locating ? t('locating') : t('useLive')}</button>
        {fix !== null && <p className={fix <= 50 ? 'ok' : 'notice'}>{fix <= 50 ? t('accuracy', { n: fix }) : t('weakFix', { n: fix })}</p>}
        <p className="muted">{t('pinHelp')}</p>
        <div className="minimap tall"><MapView center={CENTER} zoom={14} pin={pin} onPin={(a, b) => setPin([a, b])} /></div>
        <label>{t('landmarkOpt')}<input value={f.landmark} onChange={e => set('landmark', e.target.value)} /></label>
      </>}

      {step === 3 && <>
        <ul className="plain">{dishes.map((x, i) => (
          <li key={i} className="dish-edit"><span>{x.name}</span><span>{tsh(x.price)}</span><button className="link danger" onClick={() => setDishes(dishes.filter((_, j) => j !== i))}>{t('remove')}</button></li>
        ))}</ul>
        <div className="row">
          <label>{t('dishName')}<input value={d.name} onChange={e => setD({ ...d, name: e.target.value })} /></label>
          <label>{t('dishPrice')}<input inputMode="numeric" value={d.price} onChange={e => setD({ ...d, price: e.target.value.replace(/\D/g, '') })} /></label>
        </div>
        <button className="btn ghost block" onClick={addDish}>{t('addDish')}</button>
        <label>{t('photo')}<input type="file" accept="image/*" onChange={photo} /></label>
        {f.photo && <img className="cover small" src={f.photo} alt="" />}
      </>}

      {err && <p className="err" role="alert">{err}</p>}
      <div className="row">
        {step > 1 && <button className="btn ghost" onClick={() => { setErr(''); setStep(step - 1); }}>{t('back')}</button>}
        {step < 3 ? <button className="btn" onClick={next}>{t('next')}</button> : <button className="btn" onClick={finish}>{t('goLive')}</button>}
      </div>
    </main>
  );
}
