/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Release version (`vYYYY.MM.MICRO`), set by the release workflow at build time. */
  readonly VITE_APP_VERSION?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
