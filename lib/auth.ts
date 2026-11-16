// Simple demo auth (no DB): a single cookie marks the user as logged in.
export const SESSION_COOKIE = "session_auth";

export function setSession() {
  document.cookie = `${SESSION_COOKIE}=true; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax`;
}

export function clearSession() {
  document.cookie = `${SESSION_COOKIE}=; path=/; max-age=0`;
}
