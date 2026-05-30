/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ZWITCH_ACCESS_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare global {
  interface Window {
    Layer?: {
      // CRITICAL: callbacks are POSITIONAL (2nd and 3rd args) — never inside config
      checkout: (
        config: {
          token: string;
          accesskey: string;
          theme?: { logo?: string; color?: string };
        },
        onSuccess: (response: {
          status: "captured" | "authorized" | string;
          payment_token?: string;
          payment_id?: string;
        }) => void,
        onFailure: (error: { message: string }) => void
      ) => void;
    };
  }
}

export {};
