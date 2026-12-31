import { useEffect, useRef } from "react";
import { Icon } from "./Icon";

// A "more" button that opens a small list. items: [{ icon, label, run }]
export function Menu({ label, items }) {
  const ref = useRef(null);
  useEffect(() => {
    const outside = e => { if (ref.current.open && !ref.current.contains(e.target)) ref.current.open = false; };
    document.addEventListener("click", outside);
    return () => document.removeEventListener("click", outside);
  }, []);
  const close = () => { ref.current.open = false; };
  return <details className="menu" ref={ref} onKeyDown={e => { if (e.key === "Escape") { close(); ref.current.firstChild.focus(); } }}>
    <summary title="More" aria-label={label}><Icon name="more_vert" /></summary>
    <div>{items.map(i => <button type="button" key={i.label} onClick={() => { close(); i.run(); }}><Icon name={i.icon} />{i.label}</button>)}</div>
  </details>;
}
