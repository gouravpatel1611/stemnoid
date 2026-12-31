import { useState } from "react";
import { useAuth } from "./AuthProvider";

const REASONS = {
  "auth/invalid-credential": "The email or password is wrong.", "auth/user-not-found": "The email or password is wrong.", "auth/wrong-password": "The email or password is wrong.",
  "auth/invalid-email": "Write a full email address.", "auth/user-disabled": "This account is turned off in Firebase.",
  "auth/too-many-requests": "Too many tries. Wait a few minutes, then try again.", "auth/network-request-failed": "Firebase could not be reached. Check the internet connection.",
  "auth/operation-not-allowed": "Turn on Email/Password in Firebase: Authentication, Sign-in method.", "auth/configuration-not-found": "Turn on Email/Password in Firebase: Authentication, Sign-in method."
};

export function LoginPage() {
  const { signIn, resetPassword } = useAuth(), [email, setEmail] = useState(""), [message, setMessage] = useState(null), [busy, setBusy] = useState(false);
  const run = async (work, done) => {
    setBusy(true); setMessage(null);
    try { await work(); if (done) setMessage({ text: done }); }
    catch (e) { console.error(e); setMessage({ error: true, text: REASONS[e.code] || "Sign-in did not work. Try again." }); }
    setBusy(false);
  };
  const submit = e => { e.preventDefault(); const password = new FormData(e.target).get("password"); run(() => signIn(email.trim(), password)); };
  const forgot = () => (email.trim() ? run(() => resetPassword(email.trim()), "If this email has an account, a link to set a new password is on its way.") : setMessage({ error: true, text: "Write your email first, then choose Forgot password." }));

  return <form className="login" onSubmit={submit}>
    <label className="field"><span className="lab">Email</span><input className="input" type="email" name="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} /></label>
    <label className="field"><span className="lab">Password</span><input className="input" type="password" name="password" autoComplete="current-password" required /></label>
    <p className={message?.error ? "err" : "dim"} role="status">{message?.text}</p>
    <div className="row"><button className="btn" disabled={busy}>Sign in</button><button type="button" className="text" disabled={busy} onClick={forgot}>Forgot password</button></div>
  </form>;
}
