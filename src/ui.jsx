import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useT } from './lib/i18n.jsx';
import { CENTER } from './lib/util.js';
import { SUPPORT } from './config.js';
import logo from './assets/logo-green.png';

export const Logo = () => <a className="logo" href="#/" aria-label="LIDEH"><img src={logo} alt="LIDEH" /></a>;

export const Flag = () => (
  <svg className="flag" viewBox="0 0 30 20" aria-hidden="true">
    <rect width="30" height="20" fill="#1eb53a" /><polygon points="30,0 30,20 0,20" fill="#00a3dd" />
    <line x1="0" y1="20" x2="30" y2="0" stroke="#fcd116" strokeWidth="9" /><line x1="0" y1="20" x2="30" y2="0" stroke="#000" strokeWidth="6" />
  </svg>
);

export function Header({ session, onLogout }) {
  const { t, lang, setLang } = useT();
  const [open, setOpen] = useState(false), [tab, setTab] = useState('customers');
  useEffect(() => {
    const c = () => setOpen(false), k = e => e.key === 'Escape' && setOpen(false);
    addEventListener('hashchange', c); addEventListener('keydown', k);
    return () => { removeEventListener('hashchange', c); removeEventListener('keydown', k); };
  }, []);
  const cta = session ? (session.role === 'admin' ? ['#/admin', t('admin')] : ['#/seller', t('yourPlace')]) : ['#/seller', t('register')];
  const tabs = [['customers', t('tabCustomers')], ['sellers', t('tabSellers')], ['app', t('getApp')], ['support', t('tabSupport')], ...(session?.role === 'admin' ? [['admin', t('admin')]] : [])];
  const cols = {
    customers: [['#/map', t('mapPage')], ['#/map/suggest', t('suggestLink')], ['#/reminders', t('remTitle')]],
    sellers: [['#/seller/register', t('registerPlace')], ['#/seller', t('updateAvail')], ['#/reminders', t('remTitle')], ...(session ? [] : [['#/seller', t('sellerLogin')]])],
    app: [['#/app', t('appPhone')], ['#/app/computer', t('appComputer')]],
    support: [['#/support', t('faqLink')], ...(SUPPORT.whatsapp ? [['https://wa.me/' + SUPPORT.whatsapp, t('waLink')]] : [])],
    admin: [['#/admin', t('adminOverview')], ['#/admin', t('adminReview')]],
  }[tab];
  return (
    <header className="bar">
      <Logo />
      <nav>
        <button className="lang" onClick={() => setLang(lang === 'sw' ? 'en' : 'sw')} aria-label="Language"><Flag />{lang.toUpperCase()}</button>
        <a className="support-link" href="#/support">{t('support')}</a>
        <a className="btn navy" href={cta[0]}>{cta[1]}</a>
        <button className={'burger' + (open ? ' x' : '')} aria-label={t('menu')} aria-expanded={open} onClick={() => setOpen(!open)}><i /><i /><i /></button>
      </nav>
      {open && (
        <div className="menu" role="dialog" aria-label={t('menu')}>
          <div className="menu-top">
            <a className="btn block" href={cta[0]} onClick={() => setOpen(false)}>{cta[1]}</a>
            <a className="btn ghost block" href="#/app" onClick={() => setOpen(false)}>{t('getApp')}</a>
            <button className="btn ghost block" onClick={() => setLang(lang === 'sw' ? 'en' : 'sw')}>{lang === 'sw' ? 'English' : 'Kiswahili'}</button>
          </div>
          <div className="menu-tabs" role="tablist">
            {tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
          </div>
          <ul className="menu-links">
            {cols.map(([href, label], i) => <li key={i}><a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" onClick={() => setOpen(false)}>{label}</a></li>)}
            {session && tab === 'sellers' && <li><button onClick={() => { setOpen(false); onLogout(); }}>{t('logout')}</button></li>}
          </ul>
        </div>
      )}
    </header>
  );
}

export function Badge({ s }) {
  const { t } = useT();
  return <span className={'badge ' + s}>{t('st.' + s)}</span>;
}

export function useOnline() {
  const [on, set] = useState(navigator.onLine);
  useEffect(() => {
    const u = () => set(true), d = () => set(false);
    addEventListener('online', u); addEventListener('offline', d);
    return () => { removeEventListener('online', u); removeEventListener('offline', d); };
  }, []);
  return on;
}

export function MapView({ markers = [], center = CENTER, zoom = 15, onPick, pin, onPin, me }) {
  const el = useRef(), map = useRef(), layer = useRef(), pinM = useRef(), meM = useRef();
  const pick = useRef(onPick), setPin = useRef(onPin);
  pick.current = onPick; setPin.current = onPin;

  useEffect(() => {
    const m = L.map(el.current).setView(center, zoom);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap contributors' }).addTo(m);
    layer.current = L.layerGroup().addTo(m);
    if (onPin) m.on('click', e => setPin.current(e.latlng.lat, e.latlng.lng));
    else m.on('click', () => pick.current && pick.current(null));
    const ro = new ResizeObserver(() => m.invalidateSize());
    ro.observe(el.current);
    map.current = m;
    return () => { ro.disconnect(); m.remove(); };
  }, []);

  useEffect(() => {
    layer.current.clearLayers();
    markers.forEach(k => L.marker([k.lat, k.lng], {
      icon: L.divIcon({ className: 'pin ' + k.status + (k.sel ? ' sel' : ''), html: '<b></b>', iconSize: [26, 26], iconAnchor: [13, 13] }), keyboard: false,
    }).on('click', () => pick.current && pick.current(k.id)).addTo(layer.current));
  }, [markers]);

  const selected = markers.find(k => k.sel);
  useEffect(() => {
    if (!selected) return;
    const z = Math.max(map.current.getZoom(), 16), shift = window.innerWidth < 900 ? 130 : 0;
    const px = map.current.project([selected.lat, selected.lng], z); px.y += shift;
    map.current.setView(map.current.unproject(px, z), z, { animate: true });
  }, [selected?.id]);

  useEffect(() => {
    if (!pin) return;
    if (!pinM.current) {
      pinM.current = L.marker(pin, { draggable: true, icon: L.divIcon({ className: 'pin mine', html: '<b></b>', iconSize: [30, 30], iconAnchor: [15, 15] }) })
        .addTo(map.current).on('dragend', e => { const p = e.target.getLatLng(); setPin.current(p.lat, p.lng); });
    } else pinM.current.setLatLng(pin);
    map.current.setView(pin, Math.max(map.current.getZoom(), 17));
  }, [pin?.[0], pin?.[1]]);

  useEffect(() => {
    if (!me) return;
    if (!meM.current) meM.current = L.circleMarker(me, { radius: 7, color: '#fff', weight: 2, fillColor: '#2a6bd6', fillOpacity: 1 }).addTo(map.current);
    else meM.current.setLatLng(me);
  }, [me?.[0], me?.[1]]);

  return <div ref={el} className="map" />;
}
