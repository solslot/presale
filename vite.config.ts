import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Vite config for React + TS
// - Dev server on port 5173
// - Optional proxy to KYC API to avoid CORS/mixed-content during local dev
//
// To use the dev proxy, create a .env.local with:
//   VITE_USE_KYC_PROXY=true
//   VITE_KYC_API_PROXY_TARGET=http://leonard.mothsoft.com:8888
//   VITE_KYC_API_BASE=/kyc-api
//
// In production, set VITE_KYC_API_BASE to your HTTPS API origin.

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const useProxy = env.VITE_USE_KYC_PROXY === 'true';
  const proxyTarget = env.VITE_KYC_API_PROXY_TARGET || 'http://leonard.mothsoft.com:8888';

  return {
    plugins: [react()],
    server: {
      host: true,
      port: 5173,
      strictPort: true,
      open: true,
      proxy: useProxy
        ? {
            // With VITE_KYC_API_BASE=/kyc-api, requests to `${origin}/kyc-api/...`
            // will be forwarded to the target server (`/...`).
            '/kyc-api': {
              target: proxyTarget,
              changeOrigin: true,
              secure: false,
              rewrite: (path) => path.replace(/^\/kyc-api/, ''),
            },
          }
        : undefined,
    },
    preview: {
      host: true,
      port: 4173,
      strictPort: true,
    },
    build: {
      target: ['es2020', 'chrome87', 'edge88', 'firefox78', 'safari14'],
      sourcemap: mode !== 'production',
    },
    // Tip:
    // - For HTTPS production sites, ensure your API is also HTTPS or proxied to avoid mixed-content blocks.
    // - You can set VITE_KYC_API_BASE in your deployment environment.
  };
});
