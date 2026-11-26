// The logged-in traveller is remembered on this device until they log out.
const KEY = "wayfarer_auth_v1";

export function getSession() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    return s && s.name && s.pass ? s : null;
  } catch {
    return null;
  }
}
export function saveSession(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}
// log out: forget the login and everything stored for that traveller on this device
export function clearSession() {
  try {
    ["wayfarer_auth_v1", "wayfarer_cache_v1", "wayfarer_outbox_v1", "wayfarer_people", "wayfarer_people_hidden"].forEach((k) => localStorage.removeItem(k));
  } catch {
    /* ignore */
  }
}
