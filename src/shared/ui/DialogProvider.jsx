import { createContext, useCallback, useContext, useLayoutEffect, useRef, useState } from "react";

const DialogContext = createContext(null);
// ask({ title, body, ok, cancel, danger, check }) resolves with the form's values, or null when cancelled.
// check(values) may return an error text.
export const useDialog = () => useContext(DialogContext);

export function DialogProvider({ children }) {
  const [box, setBox] = useState(null), count = useRef(0);
  const ask = useCallback(options => new Promise(resolve => setBox({ ...options, resolve, id: ++count.current })), []);
  const finish = values => { setBox(now => (now === box ? null : now)); box.resolve(values); };
  return <DialogContext value={ask}>{children}{box && <Dialog key={box.id} {...box} onFinish={finish} />}</DialogContext>;
}

function Dialog({ title, body, ok = "Save", cancel = "Cancel", danger, check, onFinish }) {
  const ref = useRef(null), done = useRef(false), [error, setError] = useState("");
  useLayoutEffect(() => { ref.current.showModal(); }, []);
  // Closing first gives focus back to the box or button that opened this dialog
  const end = values => { if (done.current) return; done.current = true; ref.current.close(); onFinish(values); };
  const submit = e => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.target)), problem = check?.(values);
    problem ? setError(problem) : end(values);
  };
  return <dialog ref={ref} onClose={() => end(null)} aria-label={title}>
    <form onSubmit={submit}>
      <h2>{title}</h2>{body}{error && <p className="err" role="alert">{error}</p>}
      <div className="row"><button className={danger ? "btn danger" : "btn"}>{ok}</button><button type="button" className="text" onClick={() => end(null)}>{cancel}</button></div>
    </form>
  </dialog>;
}
