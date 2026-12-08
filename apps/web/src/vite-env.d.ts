/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Public API origin, baked in at build time. Not a secret. */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module '*.svg' {
  const url: string;
  export default url;
}
