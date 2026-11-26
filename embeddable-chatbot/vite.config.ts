import { defineConfig } from 'vite';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import { nitro } from 'nitro/vite';
import viteReact from '@vitejs/plugin-react';
import viteTsConfigPaths from 'vite-tsconfig-paths';

// Expose server-only secrets from .env.local to SSR/API code via process.env.
// Unlike `define`, this never inlines values into the client bundle. In
// production, set these in the host's environment instead.
// CLIENT_IP_HEADER and TRUSTED_PROXY_HOPS tell the rate limiter which proxy header to trust (see
// src/lib/ratelimit/client-ip.ts).
const SERVER_ENV_KEYS = ['CONVEX_SERVER_SECRET', 'CLIENT_IP_HEADER', 'TRUSTED_PROXY_HOPS'];

/**
 * Reads KEY=VALUE pairs straight from the env files (later files win, as in Vite).
 * Vite's loadEnv can't be used here: it prefers values already in process.env,
 * and Vite re-runs this config in the same process when .env files change, so
 * it would keep returning the old secret after a rotation.
 */
function readEnvFiles(mode: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const name of ['.env', '.env.local', `.env.${mode}`, `.env.${mode}.local`]) {
    const path = resolve(process.cwd(), name);
    if (!existsSync(path)) continue;
    for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
      if (m) out[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
    }
  }
  return out;
}

export default defineConfig(({ mode }) => {
  const fileEnv = readEnvFiles(mode);
  for (const key of SERVER_ENV_KEYS) {
    if (fileEnv[key]) process.env[key] = fileEnv[key];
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
        'prism-react-renderer',
      ],
    },
    plugins: [
      viteTsConfigPaths({
        projects: ['./tsconfig.json'],
      }),
      tanstackStart(),
      nitro(),
      viteReact(),
    ],
  };
});
