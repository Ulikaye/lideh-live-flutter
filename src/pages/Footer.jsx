import { useT } from '../lib/i18n.jsx';
import { SUPPORT } from '../config.js';
import logo from '../assets/logo-white.png';

export default function Footer() {
  const { t, lang, setLang } = useT();
  const cols = [
    [t('tabCustomers'), [['#/map', t('mapPage')], ['#/map/suggest', t('suggestLink')], ['#/how', t('howLink')]]],
    [t('tabSellers'), [['#/seller/register', t('registerPlace')], ['#/seller', t('updateAvail')], ['#/seller', t('sellerLogin')]]],
    [t('company'), [['#/about', t('aboutLink')]]],
    [t('getApp'), [['#/app', t('appPhone')], ['#/app/computer', t('appComputer')]]],
    [t('tabSupport'), [['#/support', t('faqLink')], ...(SUPPORT.whatsapp ? [['https://wa.me/' + SUPPORT.whatsapp, t('waLink')]] : [])]],
  ];
  return (
    <footer className="foot">
      <div className="foot-in">
        <div className="foot-cols">
          {cols.map(([title, links]) => (
            <nav key={title} aria-label={title}><h4>{title}</h4>
              <ul>{links.map(([h, l], i) => <li key={i}><a href={h} target={h.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{l}</a></li>)}</ul></nav>
          ))}
        </div>
        <div className="foot-bar">
          <img src={logo} alt="LIDEH" />
          <button className="foot-lang" onClick={() => setLang(lang === 'sw' ? 'en' : 'sw')}>{lang === 'sw' ? 'English' : 'Kiswahili'}</button>
          <a className="btn" href="#/map">{t('findFood')}</a>
        </div>
        <p className="foot-small">{t('rights')}</p>
      </div>
    </footer>
  );
}
