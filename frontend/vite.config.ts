import { fileURLToPath, URL } from 'node:url';

import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiBase = env.VITE_API_BASE ?? 'http://localhost:4000';

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@components': fileURLToPath(new URL('./src/app/components', import.meta.url)),
        '@containers': fileURLToPath(new URL('./src/app/containers', import.meta.url)),
        '@hooks': fileURLToPath(new URL('./src/app/hooks', import.meta.url)),
        '@utils': fileURLToPath(new URL('./src/app/utils', import.meta.url)),
        '@constants': fileURLToPath(new URL('./src/app/constants', import.meta.url)),
        '@app-types': fileURLToPath(new URL('./src/app/types', import.meta.url)),
      },
    },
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
