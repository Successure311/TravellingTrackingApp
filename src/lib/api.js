import { WEBAPP_URL, HAS_BACKEND } from "../config.js";
import { getSession } from "./auth.js";

async function readJson(res) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error("Unexpected response from Google Sheet script");
  }
}

// text/plain keeps this a CORS "simple request": no preflight, so Apps Script answers fast.
// Every request carries the login, so the script only ever touches that traveller's rows.
export async function sheetPost(payload) {
  if (!HAS_BACKEND) throw new Error("Apps Script URL not set in src/config.js");
  const s = getSession();
  const res = await fetch(WEBAPP_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ ...payload, user: payload.user ?? s?.name, pass: payload.pass ?? s?.pass }),
  });
  const out = await readJson(res);
  if (out && out.error) {
    const e = new Error(out.error);
    e.server = true; // the script answered with an error (not a network problem)
    e.auth = !!out.auth; // wrong username / password
    throw e;
  }
  return out;
}

// The signed-in traveller's rows, in one round trip.
export async function fetchAll(fresh = false) {
  return sheetPost({ action: "load", fresh });
}

export const login = (user, pass) => sheetPost({ action: "load", fresh: true, user, pass });
export const register = (user, pass) => sheetPost({ action: "register", user, pass });
