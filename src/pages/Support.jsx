import { useT } from '../lib/i18n.jsx';
import { SUPPORT } from '../config.js';

export default function Support() {
  const { t } = useT();
  const groups = [['faqCustomers', ['q1', 'q2', 'q3']], ['faqSellers', ['q4', 'q5']]];
  return (
    <main className="page narrow">
      <h1>{t('faqTitle')}</h1>
      {groups.map(([title, qs]) => (
        <section key={title}>
          <h2>{t(title)}</h2>
          {qs.map(q => <details key={q} className="faq"><summary>{t(q)}</summary><p>{t('a' + q.slice(1))}</p></details>)}
        </section>
      ))}
      <h2>{t('contactTitle')}</h2>
      {SUPPORT.whatsapp || SUPPORT.email ? (
        <div className="row actions">
          {SUPPORT.whatsapp && <a className="btn" href={'https://wa.me/' + SUPPORT.whatsapp} target="_blank" rel="noreferrer">{t('waLink')}</a>}
          {SUPPORT.email && <a className="btn ghost" href={'mailto:' + SUPPORT.email}>{SUPPORT.email}</a>}
        </div>
      ) : <p className="muted">{t('noContact')}</p>}
    </main>
  );
}
