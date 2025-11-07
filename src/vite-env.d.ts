/// <reference types="vite/client" />

// Extend Vite's env typing with the vars used in this project.
// All Vite env vars must be prefixed with VITE_.
interface ImportMetaEnv {
  readonly VITE_KYC_API_BASE?: string;
  readonly VITE_USE_KYC_PROXY?: string;
  readonly VITE_KYC_API_PROXY_TARGET?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
