import { useState } from "react";
import { Logo } from "./Icons.jsx";
import { login, register } from "../lib/api.js";
import { normPerson } from "../lib/person.js";

const FIELD = "h-11 w-full rounded-xl border border-line bg-night/60 px-3 text-base text-white outline-none placeholder:text-mist/50 focus:border-sky";
const LABEL = "mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-mist";

// Opening screen: log in, or register as a new traveller (the traveller name is the username).
export default function Login({ onDone }) {
  const [mode, setMode] = useState("login"); // login | register
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [pass2, setPass2] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const isReg = mode === "register";

  const switchMode = (m) => {
    setMode(m);
    setErr("");
    setPass("");
    setPass2("");
  };

  const submit = async (e) => {
    e.preventDefault();
    const name = normPerson(user);
    if (!name || !pass) return setErr(isReg ? "Enter your name and a password." : "Enter your username and password.");
    if (isReg) {
      if (pass.length < 4) return setErr("Password needs at least 4 characters.");
      if (pass !== pass2) return setErr("The two passwords do not match.");
    }
    setBusy(true);
    setErr("");
    try {
      if (isReg) await register(name, pass);
      // one request checks the login AND brings back this traveller's data
      const out = await login(name, pass);
      onDone({ name: out.people?.[0]?.Name || name, pass }, out);
    } catch (ex) {
      setErr(ex.server ? ex.message : "Could not reach the server. Check your internet and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-5">
      <div className="mb-5 flex items-center gap-3">
        <Logo />
        <span className="display text-2xl font-bold tracking-wide text-white">TripLog</span>
      </div>
      <main className="w-full max-w-[320px]">
        <form onSubmit={submit} className="rise rounded-2xl border border-line bg-deck p-4 shadow-2xl shadow-black/40">
          <h2 className="display mb-3 text-center text-lg font-bold">{isReg ? "New to TripLog?" : "Already user on TripLog?"}</h2>

          <label className={LABEL} htmlFor="u">
            {isReg ? "Traveller name (your username)" : "Username"}
          </label>
          <input
            id="u"
            value={user}
            onChange={(e) => setUser(e.target.value)}
            className={FIELD}
            placeholder={isReg ? "Traveller name" : "Username"}
            autoComplete="username"
            autoCapitalize="words"
            autoCorrect="off"
            spellCheck={false}
            autoFocus
          />

          <label className={`${LABEL} mt-3`} htmlFor="p">
            Password
          </label>
          <div className="relative">
            <input
              id="p"
              type={show ? "text" : "password"}
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              className={`${FIELD} pr-16`}
              placeholder="Password"
              autoComplete={isReg ? "new-password" : "current-password"}
            />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-mist">
              {show ? "Hide" : "Show"}
            </button>
          </div>

          {isReg && (
            <>
              <label className={`${LABEL} mt-3`} htmlFor="p2">
                Confirm password
              </label>
              <input id="p2" type={show ? "text" : "password"} value={pass2} onChange={(e) => setPass2(e.target.value)} className={FIELD} placeholder="Confirm password" autoComplete="new-password" />
            </>
          )}

          {err && <p className="mt-3 rounded-xl border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">{err}</p>}

          <button
            type="submit"
            disabled={busy}
            className="display mt-3 h-11 w-full rounded-xl text-base font-bold text-night disabled:opacity-50 active:scale-[0.98]"
            style={{ background: "linear-gradient(90deg,#ff7a59,#ffc46b)" }}
          >
            {busy ? "Please wait…" : isReg ? "Register" : "Login"}
          </button>

          <div className="mt-3 border-t border-line pt-3 text-center text-sm text-mist">
            {isReg ? "Already a user? " : "New to TripLog? "}
            <button type="button" onClick={() => switchMode(isReg ? "login" : "register")} className="font-bold text-dawn">
              {isReg ? "Login" : "Register"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
