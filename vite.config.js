import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// The live build (npm run build) uses Firebase. `npm run dev` uses browser storage (local test mode).
// To try Firebase in dev, create .env.local containing VITE_BACKEND=firebase.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const backend = env.VITE_BACKEND || (mode === 'production' ? 'firebase' : 'local');
  const file = backend === 'firebase' ? './src/lib/store.firebase.js' : './src/lib/store.local.js';
  return { plugins: [react()], resolve: { alias: { '@backend': new URL(file, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1') } } };
});
