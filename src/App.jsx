import { useEffect, useState } from 'react';
import { LangCtx, useT } from './lib/i18n.jsx';
import { auth } from './lib/store.js';
import { Header } from './ui.jsx';
import Landing from './pages/Landing.jsx';
import Customer from './pages/Customer.jsx';
import Place from './pages/Place.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Seller from './pages/Seller.jsx';
import Admin from './pages/Admin.jsx';
import Support from './pages/Support.jsx';
import Footer from './pages/Footer.jsx';
import AppPage from './pages/AppPage.jsx';
import Reminders from './pages/Reminders.jsx';
import ReminderHost from './pages/ReminderHost.jsx';

function Router({ session }) {
  const { t } = useT();
  const [path, setPath] = useState(location.hash.slice(1) || '/');
  useEffect(() => {
    const f = () => { setPath(location.hash.slice(1) || '/'); window.scrollTo(0, 0); };
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);

  const withFooter = el => <>{el}<Footer /></>;
  if (path === '/') return withFooter(<Landing />);
  if (path === '/how' || path === '/about' || path === '/install') return withFooter(<Landing scroll={path.slice(1)} />);
  if (path === '/map') return <Customer />;
  if (path === '/map/suggest') return <Customer openSuggest />;
  if (path === '/support') return withFooter(<Support />);
  if (path === '/app' || path === '/app/computer') return withFooter(<AppPage start={path === '/app' ? 'phone' : 'computer'} />);
  if (path === '/reminders') return <Reminders session={session} />;
  if (path.startsWith('/place/')) return <Place id={path.slice(7)} />;
  if (path.startsWith('/seller') || path === '/admin') {
    if (!session) return <Login onDone={s => { location.hash = s.role === 'admin' ? '#/admin' : '#/seller'; }} />;
    if (path === '/admin' || session.role === 'admin') return session.role === 'admin' ? <Admin /> : <main className="page narrow"><p>{t('notAllowed')}</p></main>;
    return path === '/seller/register' ? <Register session={session} /> : <Seller uid={session.uid} />;
  }
  return <main className="page narrow"><p>{t('notFound')}</p><a className="btn" href="#/">{t('home')}</a></main>;
}

export default function App() {
  const [lang, setLang] = useState(() => localStorage.getItem('lideh.lang') || 'sw');
  const [session, setSession] = useState(undefined); // undefined while the login state is being restored
  useEffect(() => auth.watch(setSession), []);
  useEffect(() => { document.documentElement.lang = lang; localStorage.setItem('lideh.lang', lang); }, [lang]);
  if (session === undefined) return null;

  return (
    <LangCtx.Provider value={{ lang, setLang }}>
      <Header session={session} onLogout={() => { auth.logout(); location.hash = '#/'; }} />
      <Router session={session} />
      <ReminderHost session={session} />
    </LangCtx.Provider>
  );
}
