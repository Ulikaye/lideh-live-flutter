import { useState } from 'react';
import { useT } from '../lib/i18n.jsx';
import { useData, api, stats, isLocal } from '../lib/store.js';
import { placeStatus, showPhone } from '../lib/util.js';
import { Badge } from '../ui.jsx';

export default function Admin() {
  const { t } = useT();
  const data = useData();
  const [tab, setTab] = useState('overview');
  const s = stats(data);
  const toReview = data.places.filter(p => !p.reviewed);
  const pending = toReview.length + data.suggestions.length;
  const del = p => { if (confirm(t('confirmDelete'))) api.deletePlace(p.id); };

  return (
    <main className="page">
      <h1>{t('admin')}</h1>
      <div className="tabs" role="tablist">
        {[['overview', t('overview')], ['review', t('review') + (pending ? ' (' + pending + ')' : '')], ['listings', t('listings')]].map(([k, l]) =>
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
      </div>

      {tab === 'overview' && <>
        <table className="grid"><tbody>
          <tr><th>{t('sellers')}</th><td>{s.sellers}</td></tr>
          <tr><th>{t('activeSellers')}</th><td>{s.activeSellers}</td></tr>
          <tr><th>{t('visits')}</th><td>{s.visits}</td></tr>
          <tr><th>{t('updatesN')}</th><td>{s.updates}</td></tr>
        </tbody></table>
        {isLocal && <button className="btn ghost" onClick={() => confirm(t('confirmReset')) && api.resetSample()}>{t('resetDemo')}</button>}
      </>}

      {tab === 'review' && <>
        <h2>{t('newPlaces')}</h2>
        {toReview.length ? <table className="grid"><tbody>{toReview.map(p => (
          <tr key={p.id}><td><strong>{p.name}</strong><div className="muted small">{p.landmark} {p.phone && showPhone(p.phone)}</div></td>
            <td className="r"><button className="btn sm" onClick={() => api.markReviewed(p.id)}>{t('approve')}</button> <button className="btn sm ghost" onClick={() => api.setHidden(p.id, true)}>{t('hide')}</button></td></tr>
        ))}</tbody></table> : <p className="muted">{t('nothingReview')}</p>}
        <h2>{t('suggestions')}</h2>
        {data.suggestions.length ? <table className="grid"><tbody>{data.suggestions.map(g => (
          <tr key={g.id}><td><strong>{g.name}</strong><div className="muted small">{g.landmark}</div></td>
            <td className="r"><button className="btn sm" onClick={() => api.acceptSuggestion(g.id)}>{t('accept')}</button> <button className="btn sm ghost" onClick={() => api.dismissSuggestion(g.id)}>{t('dismiss')}</button></td></tr>
        ))}</tbody></table> : <p className="muted">{t('nothingReview')}</p>}
      </>}

      {tab === 'listings' && <table className="grid">
        <thead><tr><th>{t('name')}</th><th>{t('status')}</th><th className="r">{t('actions')}</th></tr></thead>
        <tbody>{data.places.map(p => (
          <tr key={p.id} className={p.hidden ? 'gone' : ''}><td><strong>{p.name}</strong><div className="muted small">{t('cat.' + p.category)}</div></td>
            <td>{p.hidden ? t('hidden') : <Badge s={placeStatus(p)} />}</td>
            <td className="r"><button className="btn sm ghost" onClick={() => api.setHidden(p.id, !p.hidden)}>{p.hidden ? t('unhide') : t('hide')}</button> <button className="btn sm ghost danger" onClick={() => del(p)}>{t('delete')}</button></td></tr>
        ))}</tbody></table>}
    </main>
  );
}
