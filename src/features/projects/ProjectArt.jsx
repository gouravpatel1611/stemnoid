import { trace } from "@/features/wiring/diagram";
import { cut } from "@/shared/lib/text";
import "./projects.css";

// Drawings for projects without a photo. at = height where each wire meets the drawing.
const DRAWINGS = {
  led: { at: [88, 122], svg: <><path className="lit red" d="M228 70h38a35 35 0 0 1 0 70h-38z" /><path className="ink" d="M218 62h10v86h-10z" /></> },
  button: { at: [80, 130], svg: <><rect className="ink" x="218" y="55" width="100" height="100" rx="8" /><circle className="lit yellow" cx="268" cy="105" r="31" /></> },
  sonar: { at: [60, 90, 120, 150], svg: <><rect className="ink" x="218" y="34" width="88" height="142" rx="6" /><circle className="lit pale" cx="262" cy="72" r="28" /><circle className="lit pale" cx="262" cy="138" r="28" /><circle className="ink" cx="262" cy="72" r="16" /><circle className="ink" cx="262" cy="138" r="16" /></> },
  traffic: { at: [55, 105, 155, 180], svg: <><rect className="ink" x="218" y="22" width="76" height="168" rx="10" /><circle className="lit red" cx="256" cy="55" r="20" /><circle className="lit yellow" cx="256" cy="105" r="20" /><circle className="lit green" cx="256" cy="155" r="20" /></> },
  servo: { at: [88, 105, 122], svg: <><rect className="ink" x="218" y="70" width="104" height="70" rx="5" /><path className="lit pale" d="M239 42h26l-4 63a9 9 0 0 1-18 0z" /><circle className="ink" cx="252" cy="105" r="5" /></> },
  plant: { at: [142, 170], svg: <><path className="ink" d="M218 122h92l-12 66h-68z" /><path className="lit green" d="M264 122C262 78 232 66 216 66c2 34 20 54 48 56zM264 122c0-52 24-74 52-78 2 44-18 74-52 78z" /></> },
  digits: { at: [80, 97, 113, 130], svg: <><rect className="ink" x="218" y="66" width="120" height="78" rx="6" /><path className="seg" d="M234 82h14v22h-14v24h14M262 82h14v46h-14zM290 82v22h14M304 82v46M328 82h-10v46h12v-24h-12" /></> },
  lcd: { at: [75, 95, 115, 135], svg: <><rect className="ink" x="218" y="58" width="126" height="94" rx="6" /><rect className="lit green" x="230" y="76" width="102" height="58" rx="3" /><path className="mark" d="M242 94h52M242 116h34" /></> },
  keypad: { at: [57, 89, 121, 153], svg: <><rect className="ink" x="218" y="38" width="112" height="134" rx="8" />{[0, 1, 2, 3].flatMap(r => [0, 1, 2, 3].map(c => <rect key={r + "" + c} className={c === 3 ? "lit red thin" : "lit pale thin"} x={229 + c * 24} y={51 + r * 29} width="17" height="20" rx="3" />))}</> },
  matrix: { at: [57, 89, 121, 153], svg: <><rect className="ink" x="218" y="40" width="130" height="130" rx="6" />{[0, 1, 2, 3, 4, 5].flatMap(r => [0, 1, 2, 3, 4, 5].map(c => <circle key={r + "" + c} className={["21", "22", "23", "33", "43"].includes(r + "" + c) ? "lit green thin" : r + c === 1 && r ? "lit red thin" : "off"} cx={234 + c * 20} cy={55 + r * 20} r="6" />))}</> },
  buzzer: { at: [94, 105, 116], svg: <><circle className="ink" cx="262" cy="105" r="46" /><circle className="lit yellow" cx="262" cy="105" r="13" /><path className="trace" d="M320 78a40 40 0 0 1 0 54M334 64a60 60 0 0 1 0 82" /></> },
  ir: { at: [66, 92, 118, 144], svg: <><rect className="ink" x="218" y="50" width="72" height="110" rx="6" /><circle className="lit pale" cx="290" cy="80" r="15" /><circle className="lit red" cx="290" cy="130" r="15" /><path className="trace" d="M318 80h22M318 130h22" /></> },
  joystick: { at: [75, 105, 135], svg: <><rect className="ink" x="218" y="52" width="108" height="108" rx="8" /><circle className="lit pale" cx="272" cy="106" r="37" /><circle className="lit red" cx="280" cy="98" r="21" /></> },
  card: { at: [60, 90, 120, 150], svg: <><rect className="ink" x="218" y="40" width="82" height="130" rx="8" /><path className="trace" d="M242 82a32 32 0 0 1 0 46M258 70a50 50 0 0 1 0 70" /><rect className="lit yellow" x="286" y="76" width="60" height="42" rx="5" /></> },
  bin: { at: [100, 125, 150], svg: <><path className="ink" d="M218 80h100l-9 96h-82z" /><path className="lit green" d="M216 66l96-36 6 15-96 36z" /></> },
  arm: { at: [120, 136, 152, 168], svg: <><rect className="ink" x="218" y="112" width="72" height="64" rx="6" /><path className="lit yellow" d="M240 112l18-62 16 5-16 57zM260 48l56 14-4 15-56-13z" /><path className="lit pale" d="M306 60h30l-6 34h-22z" /></> },
  car: { at: [70, 90, 110, 130], svg: <><rect className="ink" x="218" y="58" width="118" height="84" rx="12" /><path className="lit yellow" d="M264 70h38v60h-38z" /><rect className="lit pale" x="232" y="38" width="32" height="20" rx="4" /><rect className="lit pale" x="292" y="38" width="32" height="20" rx="4" /><rect className="lit pale" x="232" y="142" width="32" height="20" rx="4" /><rect className="lit pale" x="292" y="142" width="32" height="20" rx="4" /></> },
  chip: { at: [66, 92, 118, 144], svg: <><rect className="ink" x="218" y="42" width="96" height="126" rx="6" /><circle className="lit pale" cx="240" cy="64" r="8" /><path className="trace" d="M318 72h14M318 105h14M318 138h14" /></> }
};

export function ProjectArt({ project: p }) {
  let [kind, pins] = p.art && DRAWINGS[p.art[0]] ? p.art : ["chip", [...new Set(p.tables.flatMap(t => t.rows.map(r => r[0])).filter(Boolean))].slice(0, 4)];
  if (!pins.length) pins = ["5V", "GND"];
  const { at, svg } = DRAWINGS[kind], gap = Math.min(44, 150 / pins.length), top = 105 - gap * (pins.length - 1) / 2;
  return <svg className="art" viewBox="0 0 360 210" aria-hidden="true">
    {pins.map((pin, i) => { const y = top + i * gap; return <g key={i}><path className="trace" d={trace(76, y, 96, 218, at[i])} /><circle className="pad" cx="70" cy={y} r="7" /><text x="56" y={y + 6} textAnchor="end">{cut(pin, 5)}</text></g>; })}
    {svg}
  </svg>;
}
// Online, cards use the small thumbnail and never download the full photo
const coverOf = p => p.thumb || [p.photo, p.circuit].find(a => a && !a.startsWith("img:"));
export const ProjectCover = ({ project: p }) => (coverOf(p) ? <img className="art photo" src={coverOf(p)} alt="" loading="lazy" /> : <ProjectArt project={p} />);
