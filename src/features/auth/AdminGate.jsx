import { useEffect } from "react";
import { useAuth } from "./AuthProvider";
import { LoginPage } from "./LoginPage";
import { ThemeSwitch } from "@/features/theme/ThemeToggle";
import { Logo } from "@/shared/ui/Logo";
import "./auth.css";

const Card = ({ title, children }) => <div className="gate"><div className="gate-top"><Logo to="/" label="STEMNOID home" /><ThemeSwitch /></div><main className="box" id="main" tabIndex={-1}><h1>{title}</h1>{children}</main></div>;

// Shows the admin only to the admin
export function AdminGate({ children }) {
  const { state, email, uid, check, signOut } = useAuth();
  useEffect(() => { check(); }, [check]);
  if (state === "admin") return children;
  if (state === "out") return <Card title="Admin sign in"><LoginPage /></Card>;
  if (state === "denied") return <Card title="This account is not the admin"><p>You are signed in as {email}. If this should be the admin, put this User UID in the Firestore rules, publish them, then reload this page.</p><input className="input mono uid" readOnly value={uid} aria-label="Your User UID" onFocus={e => e.target.select()} /><button type="button" className="btn" onClick={signOut}>Use another account</button></Card>;
  if (state === "setup") return <Card title="Firebase is not connected"><p>Fill src/data/firebase-config.js and publish the site again. Until then the admin only opens on your own computer.</p></Card>;
  if (state instanceof Error) return <Card title="Sign-in did not load"><p>Check the internet connection and the values in firebase-config.js, then reload this page.</p><button type="button" className="btn" onClick={() => location.reload()}>Reload</button></Card>;
  return null;
}
