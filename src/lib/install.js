// "Install the app" support. The browser fires beforeinstallprompt once, early, so it is captured here at startup.
import { useEffect, useState } from 'react';

let evt = null;
const subs = new Set(), tick = () => subs.forEach(f => f());
addEventListener('beforeinstallprompt', e => { e.preventDefault(); evt = e; tick(); });
addEventListener('appinstalled', () => { evt = null; tick(); });

export async function promptInstall() {
  if (!evt) return false;
  evt.prompt();
  const r = await evt.userChoice;
  evt = null; tick();
  return r.outcome === 'accepted';
}
export function useInstall() {
  const [, set] = useState(0);
  useEffect(() => { const f = () => set(n => n + 1); subs.add(f); return () => subs.delete(f); }, []);
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  return { can: !!evt, install: promptInstall, standalone };
}
