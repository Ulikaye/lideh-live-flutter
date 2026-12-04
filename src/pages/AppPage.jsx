import { useEffect, useState } from 'react';
import { useT } from '../lib/i18n.jsx';
import { useInstall } from '../lib/install.js';

export default function AppPage({ start = 'phone' }) {
  const { t } = useT();
  const { can, install, standalone } = useInstall();
  const [tab, setTab] = useState(start);
  useEffect(() => { setTab(start); window.scrollTo(0, 0); }, [start]);
  const steps = tab === 'phone' ? ['appAndroid', 'appIphone', 'appBrowserTip'] : ['appPc1', 'appPc2', 'appPc3'];

  return (
    <main className="page narrow">
      <h1>{t('appTitle')}</h1>
      <p className="muted">{t('appSub')}</p>
      <div className="switch" role="tablist">
        {[['phone', t('appPhone')], ['computer', t('appComputer')]].map(([k, l]) =>
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
      </div>
      {standalone ? <p className="ok">{t('appDone')}</p> : can
        ? <button className="btn block" onClick={install}>{t('installNow')}</button>
        : <p className="notice soft">{t('appNoPrompt')}</p>}
      <ol className="app-steps">{steps.map(k => <li key={k}>{t(k)}</li>)}</ol>
    </main>
  );
}
