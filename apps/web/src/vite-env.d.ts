/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** API origin for `vite dev` only; the container sets it at run time. Not a secret. */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module '*.svg' {
  const url: string;
  export default url;
}
