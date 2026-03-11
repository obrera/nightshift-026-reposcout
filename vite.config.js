import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig(function (_a) {
    var mode = _a.mode;
    return ({
        base: mode === 'production' ? '/nightshift-026-reposcout/' : '/',
        plugins: [react()],
    });
});
