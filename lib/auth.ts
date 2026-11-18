import { authApi } from "./api-client";

export const SESSION_COOKIE = "access_token";

export async function clearSession() {
  try {
    await authApi.logout();
  } catch {
    // ignore network errors on signout
  }
}
