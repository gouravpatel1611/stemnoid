import { useEffect, useState } from "react";
import { Icon } from "@/shared/ui/Icon";

// The LED in the drawing follows the code next to it
export function BlinkDemo() {
  const [on, setOn] = useState(true), [ms, setMs] = useState(1000);
  const [running, setRunning] = useState(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setOn(v => !v), ms);
    return () => clearTimeout(timer);
  }, [on, ms, running]);

  const high = on ? "l now" : "l", low = on ? "l" : "l now", delay = <>{"  delay("}<span className="ms">{ms}</span>{");"}</>;
  return <div className={on ? "demo on" : "demo"}>
    <svg viewBox="0 0 560 210" aria-hidden="true">
      <defs><radialGradient id="glow"><stop offset=".25" stopColor="#ff8a80" stopOpacity=".85" /><stop offset="1" stopColor="#ff8a80" stopOpacity="0" /></radialGradient></defs>
      <circle className="glow" cx="440" cy="105" r="118" />
      <path className="trace live" d="M78 50H190L220 80H384" /><path className="flow" d="M78 50H190L220 80H384" /><path className="trace" d="M78 160H190L220 130H384" />
      <rect className="res" x="262" y="69" width="62" height="22" rx="5" />
      <circle className="pad" cx="70" cy="50" r="9" /><circle className="pad" cx="70" cy="160" r="9" />
      <text x="50" y="56" textAnchor="end">D13</text><text x="50" y="166" textAnchor="end">GND</text>
      <path className="dome" d="M396 57h50a48 48 0 0 1 0 96h-50z" /><path className="dome" d="M384 47h12v116h-12z" />
    </svg>
    <div className="panel">
      <pre aria-label="Arduino blink code"><span className="l">{"void loop() {"}</span><span className={high}>{"  digitalWrite(13, HIGH);"}</span><span className={high}>{delay}</span><span className={low}>{"  digitalWrite(13, LOW);"}</span><span className={low}>{delay}</span><span className="l">{"}"}</span></pre>
      <div className="controls">
        <label>Change the delay <input type="range" min="200" max="2000" step="100" value={ms} onChange={e => setMs(+e.target.value)} aria-valuetext={`${ms} milliseconds`} /></label>
        <output>{(ms / 1000).toFixed(1)} s</output>
        <button type="button" onClick={() => setRunning(!running)}><Icon name={running ? "pause" : "play_arrow"} /> {running ? "Pause" : "Run"}</button>
      </div>
    </div>
  </div>;
}
