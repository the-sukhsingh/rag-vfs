import { defineConfig, loadEnv } from 'vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import viteTsConfigPaths from 'vite-tsconfig-paths';

// Expose server-only secrets from .env.local to SSR/API code via process.env.
// Unlike `define`, this never inlines values into the client bundle. In
// production, set these in the host's environment instead.
const SERVER_ENV_KEYS = ['CONVEX_SERVER_SECRET'];

export default defineConfig(({ mode }) => {
  const fileEnv = loadEnv(mode, process.cwd(), '');
  for (const key of SERVER_ENV_KEYS) {
    if (fileEnv[key] && !process.env[key]) process.env[key] = fileEnv[key];
  }

  return {
    server: {
      port: 3001,
      host: true,
      watch: {
        usePolling: true,
        interval: 100,
      },
      hmr: {
        overlay: true,
      },
    },
    optimizeDeps: {
      include: [
        'use-sync-external-store',
        'use-sync-external-store/shim/with-selector.js',
        '@radix-ui/react-select',
        '@radix-ui/react-dropdown-menu',
        '@radix-ui/react-dialog',
        '@radix-ui/react-tabs',
        '@radix-ui/react-scroll-area',
        'torph/react',
        'torph',
        'lucide-react',
        'sonner',
      ],
    },
    plugins: [
      viteTsConfigPaths({
        projects: ['./tsconfig.json'],
      }),
      tanstackStart(),
      viteReact(),
    ],
  };
});
