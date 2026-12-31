import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { online } from "@/data/db";

const HINT = "stemnoid-admin"; // set in the admin's own browser, so visitors never download the sign-in code
const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const hinted = () => { try { return localStorage.getItem(HINT) === "1"; } catch { return false; } };
const remember = on => { try { on ? localStorage.setItem(HINT, "1") : localStorage.removeItem(HINT); } catch { /* only costs a short wait */ } };
const onThisComputer = ["localhost", "127.0.0.1"].includes(location.hostname);

// state: visitor (nobody asked), checking, out, denied, admin, setup (online without Firebase) or an Error.
// Without Firebase the admin is open, but only on this computer.
export function AuthProvider({ children }) {
  const started = useRef(false), [state, setState] = useState(() => (!online ? (onThisComputer ? "admin" : "setup") : hinted() || location.pathname.startsWith("/admin") ? "checking" : "visitor")), [email, setEmail] = useState(""), [uid, setUid] = useState("");

  const check = useCallback(async () => {
    if (!online || started.current) return;
    started.current = true; setState("checking");
    try {
      const [{ loadAuth }, { isAdmin }] = await Promise.all([import("@/data/firebase"), import("@/data/cloud-db")]), { lib, auth } = await loadAuth();
      lib.onAuthStateChanged(auth, async user => {
        setEmail(user?.email || ""); setUid(user?.uid || "");
        if (!user) { remember(false); return setState("out"); }
        try { const ok = await isAdmin(); if (auth.currentUser?.uid !== user.uid) return; remember(ok); setState(ok ? "admin" : "denied"); }
        catch (e) { setState(e); }
      });
    } catch (e) { started.current = false; setState(e); }
  }, []);
  useEffect(() => { if (state === "checking") check(); }, [state, check]);

  const value = useMemo(() => {
    const run = async work => { const { lib, auth } = await (await import("@/data/firebase")).loadAuth(); return work(lib, auth); };
    return {
      state, email, uid, check,
      signIn: (address, password) => run((lib, auth) => lib.signInWithEmailAndPassword(auth, address, password)),
      signOut: () => run((lib, auth) => lib.signOut(auth)),
      resetPassword: address => run((lib, auth) => lib.sendPasswordResetEmail(auth, address))
    };
  }, [state, email, uid, check]);
  return <AuthContext value={value}>{children}</AuthContext>;
}
