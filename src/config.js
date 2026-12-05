// Support contact details shown on the Support page and in the menu.
// whatsapp: international number without + (example: '255712345678'). Leave empty to hide the button until it is set.
export const SUPPORT = { whatsapp: '255788939812', email: '' };

// Placeholder photos (Unsplash, free to use). Replace with your own by changing these URLs or files.
const u = (id, w = 1000) => `https://images.unsplash.com/${id}?auto=format&fit=crop&q=65&w=${w}`;
export const PHOTOS = {
  hero: u('photo-1594999945795-e570338fdd12', 1400),
  offers: [u('photo-1594999945795-e570338fdd12', 800), u('flagged/photo-1578832755457-1fd6e5b1bef4', 800), u('photo-1760559159152-fd099c4af89e', 800)],
  about: u('flagged/photo-1578832755457-1fd6e5b1bef4', 1000),
  sellers: u('photo-1760559159152-fd099c4af89e', 1000),
};

// Firebase web configuration (public identifiers, not secrets: the data is protected by firestore.rules).
export const FIREBASE = {
  apiKey: 'AIzaSyC1bFhsiCSvuUwGJ2Y5gAlezOMk-j8b6qM',
  authDomain: 'lideh-live.firebaseapp.com',
  projectId: 'lideh-live',
  storageBucket: 'lideh-live.firebasestorage.app',
  messagingSenderId: '57278783513',
  appId: '1:57278783513:web:0fb5f009b728091b034a88',
};
// Google Analytics 4 measurement ID.
export const GA_ID = 'G-E722N55CRS';
