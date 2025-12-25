import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiBase = env.VITE_API_BASE ?? 'http://localhost:4000';

  return {
    plugins: [react()],
    define: {
      __API_BASE__: JSON.stringify(apiBase),
    },
    server: {
      proxy: {
        '/chat': {
          target: apiBase,
          changeOrigin: true,
        },
        '/api': {
          target: apiBase,
          changeOrigin: true,
        },
      },
    },
  };
});
