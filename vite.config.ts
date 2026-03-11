import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? '/nightshift-026-reposcout/' : '/',
  plugins: [react()],
}));
