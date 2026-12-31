import { useRef, useState } from "react";
import { Icon } from "@/shared/ui/Icon";

// comment | text | word | number or constant
const TOKENS = /(\/\/.*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*")|(#include|\b(?:void|const|int|long|float|bool|char|byte|String|if|else|for|while|return|Servo)\b)|\b(\d[\d.]*|HIGH|LOW|OUTPUT|INPUT_PULLUP|INPUT|A[0-5])\b/g;
function colour(code) {
  const out = []; let last = 0;
  for (const m of code.matchAll(TOKENS)) {
    out.push(code.slice(last, m.index), <span key={m.index} className={m[1] ? "c" : m[2] ? "s" : m[3] ? "k" : "n"}>{m[0]}</span>);
    last = m.index + m[0].length;
  }
  return [...out, code.slice(last)];
}

export function CodeBlock({ code }) {
  const [state, setState] = useState("ready"), pre = useRef(null);
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setState("copied"); }
    catch { getSelection().selectAllChildren(pre.current); setState("manual"); }
    setTimeout(() => setState("ready"), 2500);
  };
  return <div className="code">
    <div className="code-bar"><span>sketch.ino</span><button type="button" onClick={copy} aria-live="polite">{state === "manual" ? "Press Ctrl+C to copy" : <><Icon name={state === "copied" ? "check_circle" : "content_copy"} /> {state === "copied" ? "Copied" : "Copy code"}</>}</button></div>
    <pre tabIndex={0} ref={pre}><code>{colour(code)}</code></pre>
  </div>;
}
