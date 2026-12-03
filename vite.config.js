import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// VITE_BACKEND=firebase switches the data layer from browser storage to Firebase.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  if (mode === 'production' && env.VITE_BACKEND === 'firebase' && !env.VITE_FIREBASE_API_KEY) {
    throw new Error('Fill in VITE_FIREBASE_API_KEY and VITE_FIREBASE_APP_ID in .env.production before building (see DEPLOY.md).');
  }
  const file = env.VITE_BACKEND === 'firebase' ? './src/lib/store.firebase.js' : './src/lib/store.local.js';
  return { plugins: [react()], resolve: { alias: { '@backend': new URL(file, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1') } } };
});
