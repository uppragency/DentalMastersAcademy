// Alegerea vizitatorului din bannerul de cookies, păstrată în localStorage și partajată între componente.
export const CONSENT_KEY = "dma-cookies";
export type Consent = "all" | "necessary";

const listeners = new Set<() => void>();

export const subscribeConsent = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};

/** "all", "necessary" sau null când nu a ales încă. "x" înseamnă stocare indisponibilă (nu afișăm bannerul și nu măsurăm). */
export const readConsent = (): string | null => {
  try {
    return localStorage.getItem(CONSENT_KEY);
  } catch {
    return "x";
  }
};

export function saveConsent(v: Consent) {
  try {
    localStorage.setItem(CONSENT_KEY, v);
  } catch {
    /* storage unavailable */
  }
  listeners.forEach((l) => l());
}
