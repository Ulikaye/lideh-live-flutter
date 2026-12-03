import { useState } from 'react';
import { useT } from '../lib/i18n.jsx';
import { auth, isLocal } from '../lib/store.js';
import { normalizePhone } from '../lib/util.js';
import { Flag } from '../ui.jsx';

export default function Login({ onDone }) {
  const { t } = useT();
  const [phone, setPhone] = useState(''), [code, setCode] = useState(''), [step, setStep] = useState(1), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const norm = normalizePhone(phone);

  const sendCode = async e => {
    e.preventDefault();
    if (!norm) return setErr(t('badPhone'));
    setBusy(true); setErr('');
    try { await auth.sendCode(norm); setStep(2); } catch { setErr(t('sendFail')); }
    setBusy(false);
  };
  const verify = async e => {
    e.preventDefault(); setBusy(true); setErr('');
    try { onDone(await auth.verify(code.trim())); } catch (x) { setErr(x.message === 'bad-code' ? t('badCode') : t('verifyFail')); }
    setBusy(false);
  };

  return (
    <main className="page narrow">
      <h1>{step === 1 ? t('phoneTitle') : t('code')}</h1>
      <p className="muted">{t('loginSub')}</p>
      {step === 1 ? (
        <form onSubmit={sendCode} noValidate>
          <div className="phone"><span className="prefix"><Flag />+255</span>
            <input inputMode="tel" autoComplete="tel" aria-label={t('phone')} value={phone} onChange={e => setPhone(e.target.value)} placeholder="712 345 678" autoFocus /></div>
          {err && <p className="err" role="alert">{err}</p>}
          <button className="btn block" type="submit" disabled={busy}>{t('getCode')}</button>
        </form>
      ) : (
        <form onSubmit={verify} noValidate>
          <p>+{norm}</p>
          <input className="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} aria-label={t('code')} value={code} onChange={e => setCode(e.target.value)} autoFocus />
          {isLocal && <p className="notice soft">{t('devCode')}</p>}
          {err && <p className="err" role="alert">{err}</p>}
          <button className="btn block" type="submit" disabled={busy}>{t('verify')}</button>
          <button type="button" className="btn ghost block" onClick={() => { setStep(1); setCode(''); setErr(''); }}>{t('changeNumber')}</button>
        </form>
      )}
      <div id="recaptcha" />
    </main>
  );
}
