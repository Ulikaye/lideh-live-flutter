import { useEffect, useState } from 'react';
import { useT } from '../lib/i18n.jsx';
import { PHOTOS } from '../config.js';

function Install() {
  const { t } = useT();
  const [evt, setEvt] = useState(null);
  useEffect(() => {
    const h = e => { e.preventDefault(); setEvt(e); };
    addEventListener('beforeinstallprompt', h);
    return () => removeEventListener('beforeinstallprompt', h);
  }, []);
  return (
    <section className="block install" id="install">
      <h2>{t('installTitle')}</h2>
      <p className="lead">{t('installText')}</p>
      {evt && <button className="btn" onClick={() => { evt.prompt(); setEvt(null); }}>{t('installBtn')}</button>}
      <ul className="plain how-to"><li>{t('installAndroid')}</li><li>{t('installIphone')}</li></ul>
    </section>
  );
}

export default function Landing({ scroll }) {
  const { t } = useT();
  const [who, setWho] = useState('customers');
  useEffect(() => {
    if (scroll) setTimeout(() => document.getElementById(scroll)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    else window.scrollTo(0, 0);
  }, [scroll]);

  const offers = [['o1', '#/map'], ['o2', '#/map'], ['o3', '#/map']];
  const steps = who === 'customers' ? ['c1', 'c2', 'c3'] : ['s1', 's2', 's3'];

  return (
    <main className="landing">
      <section className="hero">
        <h1>{t('heroTitle')}</h1>
        <p>{t('heroSub')}</p>
        <div className="cta">
          <a className="btn big" href="#/map">{t('findFood')}</a>
          <a className="btn big ghost" href="#/seller">{t('sellWith')}</a>
        </div>
        <img className="hero-img" src={PHOTOS.hero} alt="" loading="eager" />
      </section>

      <section className="block">
        <h2>{t('offersTitle')}</h2>
        <p className="lead">{t('offersSub')}</p>
        <div className="tiles">
          {offers.map(([k, href], i) => (
            <article key={k} className="tile">
              <img src={PHOTOS.offers[i]} alt="" loading="lazy" />
              <h3>{t(k + 't')}</h3>
              <p>{t(k + 'd')}</p>
              <a className="btn ghost sm" href={href}>{t(k + 'a')}</a>
            </article>
          ))}
        </div>
      </section>

      <section className="block" id="how">
        <h2>{t('howTitle')}</h2>
        <div className="switch" role="tablist">
          {[['customers', t('forCust')], ['sellers', t('forSell')]].map(([k, l]) =>
            <button key={k} role="tab" aria-selected={who === k} className={who === k ? 'on' : ''} onClick={() => setWho(k)}>{l}</button>)}
        </div>
        <ol className="steps-grid">
          {steps.map((k, i) => <li key={k}><span className="num-pill">{i + 1}</span><h3>{t(k + 't')}</h3><p>{t(k + 'd')}</p></li>)}
        </ol>
        <a className="btn" href={who === 'customers' ? '#/map' : '#/seller/register'}>{who === 'customers' ? t('findFood') : t('registerPlace')}</a>
      </section>

      <section className="block split" id="about">
        <div><h2>{t('aboutTitle')}</h2><p className="lead left">{t('aboutText')}</p></div>
        <img src={PHOTOS.about} alt="" loading="lazy" />
      </section>

      <section className="block panelbox">
        <div className="split">
          <img src={PHOTOS.sellers} alt="" loading="lazy" />
          <div>
            <h2>{t('growTitle')}</h2>
            <p className="lead left">{t('growText')}</p>
            <ul className="ticks"><li>{t('g1')}</li><li>{t('g2')}</li><li>{t('g3')}</li></ul>
            <a className="btn" href="#/seller/register">{t('registerPlace')}</a>
          </div>
        </div>
      </section>

      <Install />

      <section className="block">
        <h2>{t('faqTitle')}</h2>
        {['q1', 'q2', 'q3'].map(q => <details key={q} className="faq"><summary>{t(q)}</summary><p>{t('a' + q.slice(1))}</p></details>)}
        <p><a className="btn ghost" href="#/support">{t('faqMore')}</a></p>
      </section>
    </main>
  );
}
