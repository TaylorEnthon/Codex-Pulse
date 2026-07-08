import { CodexPulseApi } from "../preload/preload.js";

declare global {
  interface Window {
    codexPulse: CodexPulseApi;
  }
}

export {};
