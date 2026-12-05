// Google Analytics 4 (gtag). Runs only on the live site, never on localhost or in local test mode.
// Sends page views (the app uses #/ routes, so they are sent by hand) and a few action events. No names, phone numbers or text typed by users.
import { GA_ID as ID } from '../config.js';
const live = () => Boolean(ID) && import.meta.env.PROD && !['localhost', '127.0.0.1'].includes(location.hostname);

export function initAnalytics() {
  if (!live()) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', ID, { send_page_view: false });
  const s = document.createElement('script');
  s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(s);
  const view = () => window.gtag('event', 'page_view', { page_path: location.pathname + location.hash, page_location: location.href, page_title: document.title });
  view();
  addEventListener('hashchange', view);
}

export const track = (name, params = {}) => { if (window.gtag) window.gtag('event', name, params); };
