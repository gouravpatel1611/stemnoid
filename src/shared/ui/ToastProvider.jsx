import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

const ToastContext = createContext(null);
// toast(text, undo?) shows a message; attempt(work) runs work and shows its error, if any
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [message, setMessage] = useState(null);
  const timer = useRef();
  const toast = useCallback((text, undo) => {
    clearTimeout(timer.current); setMessage({ text, undo });
    timer.current = setTimeout(() => setMessage(null), undo ? 9000 : 4000);
  }, []);
  const attempt = useCallback(async work => {
    try { return await work(); }
    catch (e) { console.error(e); toast(e?.message || "That did not work. Try again."); }
  }, [toast]);
  const value = useMemo(() => ({ toast, attempt }), [toast, attempt]);
  const undo = () => attempt(async () => { const run = message.undo; setMessage(null); await run(); toast("Undone."); });

  return (
    <ToastContext value={value}>
      {children}
      <div className={message ? "toast on" : "toast"} role="status" aria-live="polite">
        <span>{message?.text}</span>{message?.undo && <button type="button" onClick={undo}>Undo</button>}
      </div>
    </ToastContext>
  );
}
