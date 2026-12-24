/// <reference types="vite/client" />

interface ImportMetaEnv {
  // The API's address, including /api/v1 (see .env.example)
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
