import { cut } from "@/shared/lib/text";
import { boardsIn, layoutDiagram, trace } from "./diagram";
import "./wiring.css";

export function WiringDiagram({ tables }) {
  const drawings = boardsIn(tables).map(b => layoutDiagram(tables, b)).filter(Boolean);
  if (!drawings.length) return null;
  return <div className="diagram-box">
    {drawings.map(g => <Drawing key={g.board} g={g} />)}
    {drawings.some(g => g.wires.some(w => w.resistor)) && <p className="key">The gold block on a wire is a resistor.</p>}
  </div>;
}

// Long names get smaller letters so that they stay inside the box
const fit = (name, most, size) => (name.length > most ? { fontSize: Math.max(10.5, size * most / name.length) } : undefined);

function Drawing({ g }) {
  return <svg className="diagram" viewBox={`0 0 420 ${g.height}`} role="img" aria-label={"Wiring: " + g.wires.map(w => `${w.pin} to ${w.label}`).join(", ")}>
      <rect className="uno" x="4" y={g.top} width="116" height={g.bottom - g.top} rx="6" /><text className="uno-name" style={fit(g.board, 12, 15)} x="16" y={g.top + 22}>{g.board}</text>
      {g.supplies.map((w, i) => <rect key={i} className="supply" x="4" y={w.y1 - 16} width="116" height="32" rx="6" />)}
      {g.parts.map((p, i) => <g key={i}><rect className="comp" x="240" y={p.y} width="172" height={p.height} rx="6" /><text className="name" style={fit(p.name, 17, 16)} x="256" y={p.y + 22}>{p.name}</text></g>)}
      {g.wires.map((w, i) => <g key={i}>
        <path className={`wire ${w.kind}`} d={trace(120, w.y1, 132, 240, w.y2, 58)} />{w.resistor && <rect className="res" x="198" y={w.y2 - 6} width="28" height="12" rx="3" />}
        <circle className="pad" cx="120" cy={w.y1} r="5" /><circle className="pad" cx="240" cy={w.y2} r="5" />
        <text className={w.supply ? undefined : "uno-pin"} x="108" y={w.y1 + 5} textAnchor="end">{cut(w.pin, 12)}</text><text x="256" y={w.y2 + 5}>{cut(w.label, 19)}</text>
      </g>)}
    </svg>;
}
