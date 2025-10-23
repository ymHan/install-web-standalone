/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BULLMQ_API_URL: string;
  readonly VITE_CAMERA_API_URL: string;
  readonly VITE_WS_URL: string;
  readonly VITE_WHEP_BASE_URL: string;
  readonly VITE_STUN_SERVER_URL: string;
  readonly VITE_TURN_SERVER_URL: string;
  readonly VITE_TURN_USERNAME: string;
  readonly VITE_TURN_CREDENTIAL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
